# A town's trees, each where the lidar has it and as tall (Portsmouth): www/data/trees/<out>.json, for bay3d.js (regions3d.js treesAt).
#
#   python lidar_trees.py <out> <building tile id>=<pts.npy>[@w,s,e,n] ...      (@: only that part of the tile)
#   ADD=1: put in with the trees already in the file, its other boxes left as they are (Kittery's Foreside, after Portsmouth's)
#
# The tops of the canopy, off the buildings; one over a roadway or its sidewalk is moved to the back of them. Wires and poles have too little round them to count.
#   { credit, boxes: [[w, s, e, n], ...], trees: [dlon 1e-6, dlat 1e-6, height dm, crown radius dm, ... from boxes[0]'s corner] }
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); WWW = os.path.join(HERE, '..', '..', 'www', 'data'); R = 6378137.0; boxes, trees = [], []
ALL = [json.load(open(os.path.join(WWW, 'buildings', x + '.json'))) for x in ('portsmouth', 'portsmouth-south-end', 'kittery', 'new-castle', 'exeter')] if 'portsmouth' in sys.argv[1] else []
def blur(g, s):
    n = int(s * 3); w = np.exp(-np.arange(-n, n + 1) ** 2 / (2 * s * s)); w /= w.sum()
    for ax in (0, 1): g = np.apply_along_axis(lambda v: np.convolve(v, w, 'same'), ax, g)
    return g
OLD = json.load(open(os.path.join(WWW, 'trees', sys.argv[1] + '.json'))) if os.environ.get('ADD') else None
for arg in sys.argv[2:]:
    tid, npy = arg.split('='); npy, _, part = npy.partition('@'); T = json.load(open(os.path.join(WWW, 'buildings', tid + '.json'))); BB = [*map(float, part.split(','))] if part else T['bbox']; W, S, E, N = BB; boxes.append(BB)
    my = 110574.0; mx = 111320 * math.cos(math.radians((S + N) / 2)); w, h = int((E - W) * mx) + 1, int((N - S) * my) + 1
    P = np.load(npy, mmap_mode='r'); cl = np.asarray(P[:, 3]); lon = np.degrees(np.asarray(P[:, 0]) / R); lat = np.degrees(2 * np.arctan(np.exp(np.asarray(P[:, 1]) / R)) - math.pi / 2)
    x, y, z = ((lon - W) * mx).astype(int).clip(0, w - 1), ((lat - S) * my).astype(int).clip(0, h - 1), np.asarray(P[:, 2])
    G = 6; gw, gh = w // G + 1, h // G + 1; m = ((cl == 2) | (cl == 9)) & (lon >= W) & (lon < E) & (lat >= S) & (lat < N); s, n = np.zeros((gh, gw)), np.zeros((gh, gw)); np.add.at(s, (y[m] // G, x[m] // G), z[m]); np.add.at(n, (y[m] // G, x[m] // G), 1)
    ground = blur(s, 1.2) / np.maximum(blur(n, 1.2), 1e-6)
    IN = (lon >= W) & (lon < E) & (lat >= S) & (lat < N); m = (cl == 1) & IN; c = np.zeros((h, w)); np.maximum.at(c, (y[m], x[m]), (z[m] - ground[y[m] // G, x[m] // G]).clip(0, 32))
    im = Image.new('1', (w, h)); d = ImageDraw.Draw(im)
    for t in ALL or [T]:
        for b in t['buildings']:
            q = [((p[0] - W) * mx, (p[1] - S) * my) for p in b['p']]
            if any(0 <= a < w and 0 <= e < h for a, e in q): d.polygon(q, fill=1, outline=1)
        for b in t['piers']:
            for p in b['p']: a, e = (p[0] - W) * mx, (p[1] - S) * my; d.ellipse([a - 6, e - 6, a + 6, e + 6], fill=1)
    if ALL:
        for b in json.load(open(os.path.join(WWW, 'bridges', 'piscataqua.json')))['bridges']: d.line([((p[0] - W) * mx, (p[1] - S) * my) for p in b['pts']], fill=1, width=int(b['w']) + 7)   # (a bridge's steel is no tree)
    c[np.asarray(im)] = 0
    full = blur((c > 3).astype(float), 1.6); sm = blur(c, 1.1); sm[(full < 0.42) | (c < 1)] = 0
    ys, xs = np.nonzero(sm > 3); o = np.argsort(-sm[ys, xs]); ys, xs = ys[o], xs[o]; taken = np.zeros((h, w), bool); got = []
    for j, i in zip(ys, xs):
        if taken[j, i]: continue
        H = float(c[max(0, j - 1):j + 2, max(0, i - 1):i + 2].max()); H = max(4.0, H); r = min(6.5, 1.3 + H * 0.24); n = int(math.ceil(r)); taken[max(0, j - n):j + n + 1, max(0, i - n):i + n + 1] = True; got.append([i + .5, j + .5, H, r])
    roads = []
    for r in json.load(open(os.path.join(WWW, 'streets', tid + '.json')))['ways']:
        q = [((p[0] - W) * mx, (p[1] - S) * my) for p in r['p']]; roads += [(*a, *b, r['w'] / 2 + (r.get('k', 0) if r.get('sw') else 0)) for a, b in zip(q, q[1:])]   # (its sidewalk too)
    Q = np.array(roads); moved = 0
    for t in got:
        a, d2 = Q[:, :2], Q[:, 2:4] - Q[:, :2]; p = np.array(t[:2]); u = np.clip(((p - a) * d2).sum(1) / np.maximum((d2 * d2).sum(1), 1e-9), 0, 1); v = p - (a + d2 * u[:, None]); D = np.hypot(*v.T); k = (D - Q[:, 4]).argmin()
        if D[k] < Q[k, 4] + 0.9: nrm = v[k] / D[k] if D[k] > .05 else np.array([-d2[k][1], d2[k][0]]) / np.hypot(*d2[k]); t[:2] = p + nrm * (Q[k, 4] + 0.9 - D[k]); moved += 1
        t[3] = max(1.6, min(t[3], max(D[k], Q[k, 4] + 0.9) - 1.6))   # (its crown trimmed over the roadway, as a town's are: 3 m clear down the middle)
        trees.append((W + t[0] / mx, S + t[1] / my, t[2], t[3]))
    print(tid, len(got), 'trees,', moved, 'moved to the kerb; median height', round(float(np.median([t[2] for t in got])), 1))
GONE = [(-70.756407, 43.077266), (-70.756385, 43.077217)] if sys.argv[1] == 'portsmouth' else []   # (where Brick Market was built, after the 2019 lidar)
trees = [t for t in trees if all(math.hypot((t[0] - x) * 81300, (t[1] - y) * 111132) > 0.8 for x, y in GONE)]
if OLD:   # (this part done before: its old trees out first)
    new = [tuple(b) for b in boxes]; w0, s0 = OLD['boxes'][0][:2]; q = OLD['trees']; old = [(w0 + q[i] / 1e6, s0 + q[i + 1] / 1e6, q[i + 2] / 10, q[i + 3] / 10) for i in range(0, len(q), 4)]
    trees = [t for t in old if not any(w <= t[0] < e and s <= t[1] < n for w, s, e, n in new)] + trees; boxes = [b for b in OLD['boxes'] if tuple(b) not in new] + boxes
W, S = boxes[0][:2]; flat = [v for lo, la, h, r in trees for v in (round((lo - W) * 1e6), round((la - S) * 1e6), round(h * 10), round(r * 10))]
os.makedirs(os.path.join(WWW, 'trees'), exist_ok=True); dst = os.path.join(WWW, 'trees', sys.argv[1] + '.json')
json.dump({'credit': 'Trees from USGS 3DEP lidar', 'boxes': boxes, 'trees': flat}, open(dst, 'w'), separators=(',', ':')); print(len(trees), 'trees ->', os.path.getsize(dst) // 1024, 'KB')
