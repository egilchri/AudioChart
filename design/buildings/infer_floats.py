#!/usr/bin/env python3
"""Infer floats where OpenStreetMap doesn't tag them (v1247, for Camden: none of its 86 piers carry floating=yes).

  python3 design/buildings/infer_floats.py camden [region]

A line pier (not an area) is marked "fl":1 when either
  - its lidar deck height d is under 1.5 m NAVD88: it rides at the water (tagged floats elsewhere read -2..1 m;
    fixed wharves 2..6 m), or
  - it is out in the water, touching neither the chart's land (within 4 m) nor, through other piers (within 3 m),
    anything that does: a float moored in the harbor (Camden's town floats; their d is mostly the build's 3.0 default).
The JSON is rewritten compactly, as the build writes it; only "fl" tags are added.
"""
import json, sys
from shapely.geometry import shape, LineString, box
from shapely.ops import unary_union

town = sys.argv[1]; region = sys.argv[2] if len(sys.argv) > 2 else 'penobscot-bay'
path = f'www/data/buildings/{town}.json'
raw = open(path).read(); T = json.loads(raw)
assert json.dumps(T, separators=(',', ':')) == raw, 'not in the compact form the build writes: refusing to reformat'
w, s, e, n = T['bbox']
bb = box(w - 0.01, s - 0.01, e + 0.01, n + 0.01)
L = json.load(open(f'www/data/regions/{region}/land.geojson'))
land = unary_union([shape(f['geometry']).intersection(bb) for f in L['features'] if shape(f['geometry']).intersects(bb)])
M = 1 / 111000   # about a metre, in degrees
P = T['piers']; lines = [LineString(p['p']) for p in P]
conn = [ln.distance(land) < 4 * M for ln in lines]
grew = True
while grew:
    grew = False
    for i, ln in enumerate(lines):
        if not conn[i] and any(conn[j] and ln.distance(lines[j]) < 3 * M for j in range(len(P))): conn[i] = grew = True
low = out = 0
for i, p in enumerate(P):
    if p.get('fl') or p.get('area') or p.get('kind') != 'pier': continue
    if p.get('d') is not None and p['d'] < 1.5: p['fl'] = 1; low += 1
    elif not conn[i]: p['fl'] = 1; out += 1
open(path, 'w').write(json.dumps(T, separators=(',', ':')))
print(f'{town}: {low} low-deck + {out} out-in-the-water piers marked as floats')
