"""The South End and the town round Strawbery Banke, the detail for portsmouth-cutaway.html (work/pm-southend.json).

Input: an Overpass dump of the box 43.0660,-70.7720,43.0800,-70.7460 (2026-12-06):
  [out:json];(way["highway"](BOX);way["building"](BOX);way["natural"="water"](BOX);way["landuse"](BOX);
  way["leisure"](BOX);node["natural"="tree"](BOX);relation["natural"="water"](BOX););out tags geom;
Output: the streets work/pm-streets.json hasn't (by their points), the buildings OpenStreetMap has and the stock town
(www/data/buildings/portsmouth.json) hasn't (neither's centroid inside the other), the mapped trees, South Mill
Pond's bounds. usage: python3 build_southend.py overpass.json pm-southend.json
"""
import json, sys
D = json.load(open(sys.argv[1]))['elements']
ST = json.load(open('work/pm-streets.json'))['ways']
T = json.load(open('../../../www/data/buildings/portsmouth.json'))['buildings']
have = {(round(lo, 5), round(la, 5)) for w in ST for lo, la in w['p']}
def inp(P, x, y):
    c = False; j = len(P) - 1
    for i in range(len(P)):
        xi, yi = P[i]; xj, yj = P[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
        j = i
    return c
cen = lambda P: (sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P))
# the stock town's buildings on a 0.001° grid, to look up fast
grid = {}
for b in T:
    c = cen(b['p']); grid.setdefault((int(c[0] * 1000), int(c[1] * 1000)), []).append((b['p'], c))
def stock_near(c):
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1): yield from grid.get((int(c[0] * 1000) + dx, int(c[1] * 1000) + dy), [])
out = {'ways': [], 'bldgs': [], 'trees': [], 'pond': None}
KEEP = {'primary', 'primary_link', 'secondary', 'tertiary', 'residential', 'unclassified', 'service', 'living_street'}
for e in D:
    t = e.get('tags', {})
    if e['type'] == 'node' and t.get('natural') == 'tree': out['trees'].append([round(e['lon'], 7), round(e['lat'], 7)]); continue
    if e['type'] == 'relation' and t.get('name') == 'South Mill Pond': b = e['bounds']; out['pond'] = [b['minlon'], b['minlat'], b['maxlon'], b['maxlat']]; continue
    if e['type'] != 'way' or 'geometry' not in e: continue
    P = [[round(p['lon'], 7), round(p['lat'], 7)] for p in e['geometry']]
    if t.get('highway') in KEEP:
        hw = 'residential' if t['highway'] == 'living_street' else 'primary' if t['highway'] == 'primary_link' else t['highway']
        if sum((round(lo, 5), round(la, 5)) in have for lo, la in P) > len(P) / 2: continue
        out['ways'].append({'hw': hw, 'p': P}); continue
    if 'building' in t and len(P) > 3 and P[0] == P[-1]:
        c = cen(P[:-1])
        if any(inp(sp, *c) or inp(P, *sc) for sp, sc in stock_near(c)): continue
        a = 0
        for i in range(len(P) - 1): a += (P[i][0] * P[i + 1][1] - P[i + 1][0] * P[i][1]) * 81150 * 111100
        out['bldgs'].append({'p': P[:-1], 'a': round(abs(a) / 2), 'lv': t.get('building:levels'), 'k': t['building']})
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':'))
print({k: len(v) if isinstance(v, list) else v for k, v in out.items()})
