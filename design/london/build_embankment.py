#!/usr/bin/env python3
"""The Thames's banks (v1357): OpenStreetMap's outline of the river, Kew to the Barrier, as lines to stand an embankment on.
The drawn water's edge is the ground grid's, 0.75" a cell, in steps; this is the edge itself. Land on the left of each line.
  build_embankment.py RIVER.geojson   (Overpass: natural=water water=river in 51.455,-0.32,51.515,0.06, ogr2ogr multipolygons)
-> www/data/rivers/london-banks.json {credit, lines: [{k: 'w' walled | 'b' a sloped bank, h: tops in dm, d: metres the walk must reach inland, the ground grid being under the water there, p: [[lon, lat]...]}]}"""
import json, math, os, subprocess, sys
from shapely.geometry import shape, box, LineString, Polygon
from shapely.ops import transform, unary_union, substring
from shapely.geometry.polygon import orient
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../www/data/')
KX, KY = 111320 * math.cos(math.radians(51.5)), 111260; M = lambda x, y, z=None: (x * KX, y * KY)
G = []
for f in json.load(open(sys.argv[1]))['features']:
    g = shape(f['geometry']); p = f['properties']
    if p.get('name') or g.area * 1e6 < 60 and p.get('osm_way_id') != '30917227': continue   # (that one the river off Greenwich, a short piece: left out, a wall stood across the Thames)
    # (the river's own long pieces: not its islands, creeks and ponds)
    G.append(transform(M, g).buffer(0.5))
river = unary_union(G); a, b = -0.300, 0.045
clip = box(a * KX, 51.44 * KY, b * KX, 51.53 * KY); R = river.intersection(clip); out = []
polys = [q for q in getattr(R, 'geoms', [R]) if q.area > 20000]
def runs(ring):
    """the ring's shore: not where the box cut it"""
    P = list(ring.coords); cut = lambda p: min(abs(p[0] - a * KX), abs(p[0] - b * KX)) < 1; cur = []
    for p, q in zip(P, P[1:]):
        if cut(p) and cut(q):
            if len(cur) > 1: yield cur
            cur = []
        else: cur = (cur or [p]) + [q]
    if len(cur) > 1: yield cur
for q in polys:
    q = orient(q)   # (outer ring anticlockwise: water on its left; turned about below)
    for ring in [q.exterior, *q.interiors]:
        if Polygon(ring).area < 1500: continue
        for r in runs(ring):
            L = LineString(r[::-1]).simplify(0.8)
            if L.length < 40: continue
            n = max(1, round(L.length / 450))
            for i in range(n):
                s = substring(L, L.length * i / n, L.length * (i + 1) / n); pts = []
                for c, d in zip(s.coords, s.coords[1:]):   # no gap over 25 m, for the ground's rise and fall
                    m = max(1, math.ceil(math.dist(c, d) / 25)); pts += [(c[0] + (d[0] - c[0]) * k / m, c[1] + (d[1] - c[1]) * k / m) for k in range(m)]
                pts.append(s.coords[-1]); mid = s.interpolate(0.5, normalized=True).x / KX; out.append(['w' if mid > -0.2160 else 'b', pts])
# the ground just inland, to stand the walk a little over it
ask = []; OFF = (3, 9, 16, 24, 30, 36, 42, 48, 54, 60); NO = len(OFF)
for k, P in out:
    for i, p in enumerate(P):
        c, d = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]; l = math.dist(c, d) or 1; nx, ny = -(d[1] - c[1]) / l, (d[0] - c[0]) / l
        ask += [(p[0] + nx * o, p[1] + ny * o) for o in OFF]
def dem(name): return subprocess.run(['gdallocationinfo', '-valonly', '-wgs84', W + 'dem/london/' + name], input='\n'.join(f'{x / KX:.7f} {y / KY:.7f}' for x, y in ask), capture_output=True, text=True).stdout.split('\n')
names = sorted(f for f in os.listdir(W + 'dem/london') if f.endswith('.tif')); E, Z = dem(next(f for f in names if 'n52w000' in f)), dem(next(f for f in names if 'n52w001' in f))
V = [float(e or z or 'nan') if (e or z) else float('nan') for e, z in zip(E, Z)]; J, o = [], 0
for k, P in out:
    H, D = [], []
    for i in range(len(P)):
        r = V[o + i * NO:o + i * NO + NO]; v = [x for x in r[:4] if x == x and x > 0]; wet = [k for k in range(NO) if not r[k] >= 0.5]; D.append(0 if not wet or wet[-1] == NO - 1 and len(wet) > 6 else min(60, OFF[wet[-1]] + 8)); H.append(min(7.5, max(4.2 if k == 'w' else 3.0, (max(v) if v else 4) + 0.35)))
    o += len(P) * NO; D = [max(D[max(0, i - 1):i + 2]) for i in range(len(D))]; S = [max(H[max(0, i - 1):i + 2]) for i in range(len(H))]; S = [sum(S[max(0, i - 1):i + 2]) / len(S[max(0, i - 1):i + 2]) for i in range(len(S))]
    J.append({'k': k, 'd': D, 'h': [round(max(s, h) * 10) for s, h in zip(S, H)], 'p': [[round(x / KX, 6), round(y / KY, 6)] for x, y in P]})
json.dump({'credit': '© OpenStreetMap contributors', 'lines': J}, open(W + 'rivers/london-banks.json', 'w'), separators=(',', ':'))
print(len(J), 'pieces', sum(len(j['p']) for j in J), 'points', sum(j['k'] == 'w' for j in J), 'walled', 'tops', min(min(j['h']) for j in J), max(max(j['h']) for j in J))
