#!/usr/bin/env python3
"""New York's dry banks: the low ground under our own buildings and streets that the app would draw as water.

The survey reads filled land by the creeks and rivers at sea level, and the chart's shoreline is up to ~100 m out there
(Newtown Creek), so houses, streets and parked cars stood in water. Our buildings carry their own lidar ground height and
the streets are streets, so where they stand is land.

  python3 design/nyc/dry_banks.py WETDIR [--write]
WETDIR: design/pending/nyc-mow/scripts/wet.mjs's reading of the ground, as the app has it, tile by tile
(0 water in the survey, 1 dry there but made water by the chart, 2 dry).
Writes www/data/dry/new-york-harbor.json: {pads: rings raised to 2 m, about their lidar ground, keep: rings the chart may not make water}."""
import json, glob, sys, os, math
import numpy as np
from shapely.geometry import Polygon, LineString, box
from shapely.ops import unary_union
from shapely.affinity import scale
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); W = ROOT + '/www/data/'
X0, Y0, KX, KY = -74.0, 40.75, 84300.0, 111050.0
to = lambda p: ((p[0] - X0) * KX, (p[1] - Y0) * KY); back = lambda p: [round(p[0] / KX + X0, 6), round(p[1] / KY + Y0, 6)]
tiles = []
for f in glob.glob(sys.argv[1] + '/*.json'):
    j = json.load(open(f)); o = np.empty(j['w'] * j['h'], np.uint8); i = 0
    for t in j['o'].split(','):
        if t: n = int(t[1:], 36); o[i:i + n] = int(t[0]); i += n
    assert i == o.size and not j['partial'], f
    tiles.append((j['west'], j['north'], j['dx'], j['dy'], o.reshape(j['h'], j['w'])))
def at(lon, lat):
    for w, n, dx, dy, o in tiles:
        c, r = int((lon - w) / dx), int((n - lat) / dy)
        if lon >= w and lat <= n and c < o.shape[1] and r < o.shape[0]: return int(o[r, c])
    return 2
names = [f.split('/')[-1] for f in glob.glob(W + 'buildings/*.json')]
names = [n for n in names if n[:3] in ('nyc', 'bk-', 'qn-', 'nj-', 'jc-') or n in ('hoboken.json', 'jersey-city.json')]
pads, near, count = [], [], {}
for n in sorted(names):
    nb = ns = pier = 0
    for b in json.load(open(W + 'buildings/' + n))['buildings']:
        P = b['p']; s = [at(*p) for p in P] + [at(sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P))]
        if min(s) == 2: continue
        g = Polygon([to(p) for p in P]).buffer(0)
        if g.is_empty: continue
        # a shed out on a pier: water in the survey under nearly all of it, with no dry ground beside it
        x, y = g.centroid.coords[0]; ring = [at(*back((x + r * math.cos(a), y + r * math.sin(a)))) for r in (30, 55) for a in np.arange(0, 6.28, 0.52)]
        creek = -73.955 < P[0][0] < -73.915 and 40.71 < P[0][1] < 40.745   # (along Newtown Creek the survey's water is far too wide: the treatment works' blocks are ashore, at 2 m and more)
        if not (creek and b.get('g', 0) > 1.8) and s.count(0) > 0.7 * len(s) and ring.count(0) > 0.5 * len(ring): pier += 1; continue
        nb += 1; pads.append(g.buffer(6, join_style=2)); near.append(g.buffer(35))
    f = W + 'streets/' + n
    if os.path.exists(f):
        for w in json.load(open(f))['ways']:
            for a, b in zip(w['p'], w['p'][1:]):
                k = max(1, int(math.hypot((b[0] - a[0]) * KX, (b[1] - a[1]) * KY) // 10)); q = [[a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k] for i in range(k + 1)]
                for c, d in zip(q, q[1:]):
                    if at(*c) < 2 or at(*d) < 2: ns += 1; L = LineString([to(c), to(d)]); pads.append(L.buffer(w['w'] / 2 + 7)); near.append(L.buffer(35))
    count[n[:-5]] = (nb, ns * 10, pier)
for k, v in count.items(): print(f'{k:24s} {v[0]:4d} buildings  {v[1]:6d} m of street   ({v[2]} on piers, left)')
rings = lambda G, tol: [[back(p) for p in q.exterior.coords[:-1]] for q in (G.geoms if hasattr(G, 'geoms') else [G]) if q.area > 30 for q in [q.simplify(tol)]]
pad = unary_union(pads).buffer(8).buffer(-8); out = {'pads': rings(pad, 1.5), 'keep': rings(unary_union(near), 4)}
s = json.dumps(out, separators=(',', ':')); print(len(out['pads']), 'pads', round(pad.area / 1e4, 1), 'ha;', len(out['keep']), 'keep;', len(s) // 1000, 'KB')
if '--write' in sys.argv: os.makedirs(W + 'dry', exist_ok=True); open(W + 'dry/new-york-harbor.json', 'w').write(s)
