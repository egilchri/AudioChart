# A wooden town's houses fitted to the lidar, after build_town.py and cap_trees.py (Portsmouth): the porch, the back ell and
# the main house told apart, the main roof's eaves, ridge and which way it runs.
#
#   KEEP="west,south,east,north;..." python fit_houses.py <building tile id> <pts.npy>      (KEEP: boxes left alone)
#
# build_buildings.py takes the 12th percentile of the points in an outline as its eaves: a porch's roof, where there is one, so
# a two-storey house was drawn with 3-4 m walls under a barn's roof. Here each outline close to a rectangle has the low strip
# at any of its sides cut off (a porch if it's on the street, else an ell), and a gable each way and a hip tried on the rest.
# Writes in place: the house { p, e, r, s, rx: 1 if its ridge runs across its longer side }, its porch { ..., po: 1, p's first edge the open one }.
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); WWW = os.path.join(HERE, '..', '..', 'www', 'data'); tid = sys.argv[1]
f = os.path.join(WWW, 'buildings', tid + '.json'); J = json.load(open(f)); P = np.load(sys.argv[2], mmap_mode='r'); R = 6378137.0
KEEP = [tuple(map(float, b.split(','))) for b in os.environ.get('KEEP', '').split(';') if b.strip()]
W, S, E, N = J['bbox']; k = math.cos(math.radians((S + N) / 2)); O = (math.radians(W) * R, math.log(math.tan(math.pi / 4 + math.radians(S) / 2)) * R)
def xy(lo, la): return ((math.radians(lo) * R - O[0]) * k, (math.log(math.tan(math.pi / 4 + math.radians(la) / 2)) * R - O[1]) * k)
def ll(x, y): return [round(math.degrees((x / k + O[0]) / R), 7), round(math.degrees(2 * math.atan(math.exp((y / k + O[1]) / R)) - math.pi / 2), 7)]
X = np.stack([(np.asarray(P[:, 0]) - O[0]) * k, (np.asarray(P[:, 1]) - O[1]) * k, np.asarray(P[:, 2])], 1)[np.asarray(P[:, 3]) == 1]
key = np.floor(X[:, 0] / 8).astype(int) * 100000 + np.floor(X[:, 1] / 8).astype(int); o = np.argsort(key, kind='stable'); X, key = X[o], key[o]
def near(x0, y0, x1, y1):
    out = []
    for i in range(int(x0 // 8), int(x1 // 8) + 1):
        a, b = np.searchsorted(key, [i * 100000 + int(y0 // 8), i * 100000 + int(y1 // 8) + 1]); out.append(X[a:b])
    return np.concatenate(out)
ROADS = []
for r in json.load(open(os.path.join(WWW, 'streets', tid + '.json')))['ways']:
    if r['c'] != 'ser':
        q = [xy(*p) for p in r['p']]; ROADS += [(*a, *b) for a, b in zip(q, q[1:])]
ROADS = np.array(ROADS)
def street(p):   # the way to the nearest street, and how far
    a, b = ROADS[:, :2], ROADS[:, 2:]; d = b - a; t = np.clip(((p - a) * d).sum(1) / np.maximum((d * d).sum(1), 1e-9), 0, 1); q = a + d * t[:, None] - p; h = np.hypot(*q.T); i = h.argmin(); return q[i] / max(h[i], 1e-6), h[i]
def rect(q):
    best = None
    for i in range(len(q)):
        v = q[(i + 1) % len(q)] - q[i]; L = math.hypot(*v)
        if L < 1: continue
        u = v / L; w = np.array([-u[1], u[0]]); a, c = q @ u, q @ w; A = (a.max() - a.min()) * (c.max() - c.min())
        if best is None or A < best[0]: best = (A, u, w, [a.min(), a.max(), c.min(), c.max()])
    return best
def roof(a, c, z, B):   # the best of a gable along a, one along c, and a hip: (error, kind, ridge, eave)
    am, cm, ha, hc = (B[0] + B[1]) / 2, (B[2] + B[3]) / 2, (B[1] - B[0]) / 2, (B[3] - B[2]) / 2; da, dc = np.abs(a - am), np.abs(c - cm); out = []
    lo = min(ha, hc)
    for kind, d, half in (('a', dc, hc), ('c', da, ha), ('hip', np.maximum(dc - (hc - lo), da - (ha - lo)).clip(0), lo)):
        for s in np.arange(0.3, 1.45, 0.07):
            h = z + s * d; r = float(np.median(h)); v = np.sort(np.abs(h - r)); out.append((float(v[:max(8, len(v) * 3 // 4)].mean()) + (0.05 if kind == 'hip' else 0), kind, r, r - s * half))
    return min(out)
new, fit, porch, ell, bad = [], 0, 0, 0, 0
for b in J['buildings']:
    new.append(b)
    if 'n' in b or 'g' not in b or b.get('lm') == 'by': continue   # (by: drawn by itself, street_houses.py)
    cx, cy = (sum(p[i] for p in b['p']) / len(b['p']) for i in (0, 1))
    if any(w <= cx <= e and s <= cy <= n for w, s, e, n in KEEP): continue
    q = np.array([xy(*p) for p in b['p']]); area = abs(sum(q[i - 1][0] * q[i][1] - q[i][0] * q[i - 1][1] for i in range(len(q)))) / 2
    if not 45 < area < 330: continue
    A, u, w, B = rect(q)
    if area < 0.78 * A: continue
    pts = near(*q.min(0), *q.max(0)); a, c, z = pts[:, :2] @ u, pts[:, :2] @ w, pts[:, 2] - b['g']
    i = (a > B[0] + .2) & (a < B[1] - .2) & (c > B[2] + .2) & (c < B[3] - .2) & (z > 1.8) & (z < 16); a, c, z = a[i], c[i], z[i]
    if len(z) < 30 or np.percentile(z, 90) < 5.5: continue
    toS, dS = street(q.mean(0)); parts = []; B0 = list(B)
    for side in range(4):   # a low strip along a side: as deep as the points stay low
        t, sg = (a, 1) if side < 2 else (c, 1); lo = side % 2 == 0; edge = B0[side]; dep = lambda v: (v - edge) if lo else (edge - v)
        D = dep(t); across = B[1] - B[0] if side < 2 else B[3] - B[2]; best = 0
        inn = np.median(z[(D > across * 0.45) & (D < across * 0.7)]) if ((D > across * 0.45) & (D < across * 0.7)).sum() > 3 else 0
        for d in np.arange(1.5, min(5.6, across * 0.42), 0.5):
            m = (D > d - 1.0) & (D <= d)
            if m.sum() < 3 or np.median(z[m]) > min(5.0, inn - 2.0) or np.percentile(z[m], 80) > 5.8: break
            best = d
        if best:
            m = D <= best; parts.append((side, best, float(np.median(z[m])))); B[side] = edge + best * (1 if lo else -1)
            keep = ~m; a, c, z = a[keep], c[keep], z[keep]
    if len(z) < 20 or min(B[1] - B[0], B[3] - B[2]) < 4: bad += 1; continue
    err, kind, r, e = roof(a, c, z, B); r = min(r, float(np.percentile(z, 97)) + 0.4)
    if err > 0.75 or r < 4.5 or e < 2.2 or r - e < 0.8:   # (no clear roof, for the branches over it: under an even gable, half the points are above its middle)
        r = float(np.percentile(z, 93)); half = min(B[1] - B[0], B[3] - B[2]) / 2; e = max(2 * float(np.median(z)) - r, r - half * 1.15, 2.4); bad += 1
        if r - e < 0.8 or r > 15: continue
        kind = 'a' if B[1] - B[0] >= B[3] - B[2] else 'c'
    else: fit += 1
    at = lambda s, t: ll(*(u * s + w * t)); longA = B[1] - B[0] >= B[3] - B[2]
    b['p'] = [at(B[0], B[2]), at(B[1], B[2]), at(B[1], B[3]), at(B[0], B[3])]; b['e'] = round(e, 1); b['r'] = round(r, 1); b.pop('ax', None); b.pop('rx', None)
    b['s'] = 'flat' if kind == 'hip' else 'gable'   # (a "flat" one with its ridge well over its eaves is drawn hipped: terrain3d.js)
    if kind == 'hip': b['hp'] = 1
    elif (kind == 'a') != longA: b['rx'] = 1
    for side, d, h in parts:
        C = [B0[0], B0[1], B0[2], B0[3]]; o1 = B0[side]; o2 = o1 + d * (1 if side % 2 == 0 else -1); y0, y1 = (B[2], B[3]) if side < 2 else (B[0], B[1])
        P4 = [(o1, y0), (o1, y1), (o2, y1), (o2, y0)] if side < 2 else [(y0, o1), (y1, o1), (y1, o2), (y0, o2)]
        out = (u if side < 2 else w) * (-1 if side % 2 == 0 else 1); front = float(out @ toS) > 0.7 and dS < 45 and d <= 3.6
        x = {'p': [at(*p) for p in P4], 'e': round(min(max(h, 2.6), 3.6 if front else 4.6), 1), 's': 'flat', 'rc': b['rc'], 'wc': b['wc'], 'g': b['g']}; x['r'] = x['e']
        if front: x['po'] = 1; porch += 1
        else: ell += 1
        new.append(x)
J['buildings'] = new; json.dump(J, open(f, 'w'), separators=(',', ':'))
print(tid, fit, 'houses fitted,', porch, 'porches,', ell, 'ells;', bad, 'by the simpler rule (no clear roof in the points)')
