"""Prescott Park and Strawbery Banke, the detail for portsmouth-cutaway.html (work/pm-banke.json).

Input: an Overpass dump of the box 43.0738,-70.7548,43.0790,-70.7488 (2026-12-06):
  [out:json];(way(BOX);node["natural"="tree"](BOX);node["historic"](BOX);node["tourism"](BOX);relation["leisure"](BOX););out tags geom;
Output: the ground's features (lawns, beds, gardens, the burying ground, paths and lanes, fences, walls, hedges),
the mapped trees, the museum's and the park's outlines, and the buildings OpenStreetMap names there.
usage: python3 build_banke.py overpass.json pm-banke.json
"""
import json, sys
D = json.load(open(sys.argv[1]))['elements']
R = lambda g: [[round(p['lon'], 7), round(p['lat'], 7)] for p in g]
out = {'polys': [], 'lines': [], 'trees': [], 'bldgs': [], 'museum': None, 'park': None}
for e in D:
    t = e.get('tags', {})
    if e['type'] == 'node':
        if t.get('natural') == 'tree': out['trees'].append([round(e['lon'], 7), round(e['lat'], 7)])
        continue
    if e['type'] != 'way' or 'geometry' not in e: continue
    g = R(e['geometry']); closed = len(g) > 3 and g[0] == g[-1]
    if t.get('tourism') == 'museum' and t.get('name') == 'Strawbery Banke Museum': out['museum'] = g
    if t.get('name') == 'Prescott Park' and t.get('leisure') == 'park': out['park'] = g
    if 'building' in t and closed:
        out['bldgs'].append({'n': t.get('name'), 'p': g, 'lv': t.get('building:levels')}); continue
    lu, le, am, na = t.get('landuse'), t.get('leisure'), t.get('amenity'), t.get('natural')
    k = None
    if closed:
        if lu == 'flowerbed': k = 'bed'
        elif lu == 'grass' or le in ('park',): k = 'lawn'
        elif le == 'garden': k = 'garden:' + (t.get('name') or '')
        elif lu == 'cemetery' or am == 'grave_yard': k = 'graves'
        elif am == 'fountain': k = 'fountain'
        elif le == 'outdoor_seating': k = 'paved'
        elif na == 'shrubbery': k = 'shrub'
        elif t.get('tourism') == 'museum': k = 'lawn'
    if k: out['polys'].append({'k': k, 'p': g}); continue
    hw, ba = t.get('highway'), t.get('barrier')
    if hw in ('footway', 'path', 'pedestrian', 'steps', 'service', 'track'):
        out['lines'].append({'k': hw, 's': t.get('surface') or t.get('footway') or '', 'p': g})
    elif ba in ('fence', 'wall', 'retaining_wall', 'hedge', 'chain', 'guard_rail'):
        out['lines'].append({'k': ba, 's': t.get('fence_type') or t.get('material') or '', 'p': g})
    elif na == 'tree_row': out['lines'].append({'k': 'tree_row', 's': '', 'p': g})
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':'))
print({k: len(v) if isinstance(v, list) else bool(v) for k, v in out.items()})
