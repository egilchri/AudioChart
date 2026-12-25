# San Francisco's house walls (v1364, "mowing the lawn"): which of each building's walls faces a street, which a yard,
# and which is hard against its neighbour, for terrain3d.js to give each its own face (a garage, a door and bay windows on
# the street; plain windows on the yard; a blank wall where the next house touches).
#
#   python3 house_walls.py LINES.json        (needs shapely, numpy)
#
# LINES.json: street centre lines, { name: [[[lon, lat], ...], ...] } or a list of such lines. Writes into every
# ../../www/data/buildings/sf-*.json, building by building, "w": one letter for each side of its outline p, in order:
#   0 a yard or an alley   1 a street   2 a neighbour (no windows)
import glob, json, math, os, sys
import numpy as np, shapely
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'www', 'data', 'buildings')
KX, KY = 111320 * math.cos(math.radians(37.77)), 110540
xy = lambda p: ((p[0] + 122.45) * KX, (p[1] - 37.77) * KY)
raw = json.load(open(sys.argv[1])); lines = []
def walk(o):
    if isinstance(o, dict): [walk(v) for v in o.values()]
    elif o and isinstance(o[0], list) and len(o[0]) >= 2 and isinstance(o[0][0], (int, float)): lines.append([xy(p) for p in o if isinstance(p, list)])
    elif isinstance(o, list): [walk(v) for v in o if isinstance(v, (list, dict))]
walk(raw)
segs = np.array([[*a, *b] for l in lines for a, b in zip(l, l[1:]) if a != b])
# (long lines cut in pieces of at most 60 m, so the index finds near ones quickly)
cut = []
for x0, y0, x1, y1 in segs:
    n = max(1, int(math.hypot(x1 - x0, y1 - y0) // 60) + 1); t = np.linspace(0, 1, n + 1)
    cut += [[x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b] for a, b in zip(t, t[1:])]
S = np.array(cut); SG = shapely.linestrings(S.reshape(-1, 2, 2)); ST = shapely.STRtree(SG); SA = np.arctan2(S[:, 3] - S[:, 1], S[:, 2] - S[:, 0])

files = sorted(glob.glob(os.path.join(D, 'sf-*.json'))); T = [json.load(open(f)) for f in files]
B, polys = [], []
for ti, t in enumerate(T):
    for b in t['buildings']:
        if not b.get('p') or b.get('lm') or len(b['p']) < 3: continue
        B.append(b); polys.append(shapely.make_valid(shapely.Polygon([xy(p) for p in b['p']])))
P = np.array(polys); PT = shapely.STRtree(P)
own, mid, out, ang, L = [], [], [], [], []
for i, b in enumerate(B):
    q = [xy(p) for p in b['p']]; A = sum(a[0] * c[1] - c[0] * a[1] for a, c in zip(q, q[1:] + q[:1])); s = 1 if A > 0 else -1
    for a, c in zip(q, q[1:] + q[:1]):
        dx, dy = c[0] - a[0], c[1] - a[1]; l = math.hypot(dx, dy) or 1e-6
        own.append(i); mid.append(((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)); out.append((dy / l * s, -dx / l * s)); ang.append(math.atan2(dy, dx)); L.append(l)
own, mid, out, ang, L = map(np.array, (own, mid, out, ang, L)); kind = np.zeros(len(own), int)
# the neighbours: another building 1.3 m out from the middle of the wall
pt = shapely.points(mid + out * 1.3); a, b2 = PT.query(pt, predicate='intersects'); touch = own[a] != b2; blank = np.zeros(len(own), bool); blank[a[touch]] = True
# the streets: the nearest line, in front of the wall, going its way, with no other building between
a, s = ST.query(shapely.points(mid), predicate='dwithin', distance=26.0)
c = shapely.get_coordinates(shapely.line_interpolate_point(SG[s], shapely.line_locate_point(SG[s], shapely.points(mid[a])))); v = c - mid[a]; d = np.hypot(*v.T) + 1e-6
para = np.abs(np.sin(ang[a] - SA[s])) < 0.42; front = (v * out[a]).sum(1) / d > 0.75; ok = para & front & ~blank[a] & (L[a] > 2)
a, c = a[ok], c[ok]; ray = shapely.linestrings(np.stack([mid[a] + out[a] * 0.6, c], 1)); ri, bi = PT.query(ray, predicate='intersects'); hit = np.zeros(len(a), bool); hit[ri[own[a][ri] != bi]] = True
kind[a[~hit]] = 1; kind[blank] = 2
w = {}
for i, k in zip(own, kind): w.setdefault(i, []).append(str(k))
for i, b in enumerate(B): b['w'] = ''.join(w[i])
for f, t in zip(files, T):
    old = open(f).read(); json.dump(t, open(f, 'w'), separators=(',', ':'), ensure_ascii='\\u' in old)
    print(os.path.basename(f), len(old), '->', os.path.getsize(f))
n = len(B); print(n, 'buildings;', sum('1' in b['w'] for b in B), 'with a street wall; walls:', np.bincount(kind))
