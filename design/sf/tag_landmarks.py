# San Francisco's landmarks modelled by hand (www/js/sflandmarks3d.js): run after design/buildings/build_buildings.py, which
# rewrites the tiles. Marks each one's plain block lm 'by': not drawn, still there for the roofs a drone or a walker keeps
# off. The Ferry Building's block was as tall as its clock tower all along; its e and r are its halls' now, and its tower is
# a block of its own.
#   python3 design/sf/tag_landmarks.py
import json, math, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../www/data/buildings')
def load(f): return json.load(open(os.path.join(D, f)))
def save(f, d): json.dump(d, open(os.path.join(D, f), 'w'), separators=(',', ':'))
def one(L, n): r = [b for b in L if b.get('n') == n]; assert len(r) == 1, (n, len(r)); return r[0]

f = 'sf-downtown.json'; d = load(f); L = d['buildings'] = [b for b in d['buildings'] if b.get('n') != 'Ferry Building clock tower']
one(L, 'Transamerica Pyramid').update(lm='by', e=206, r=260)
one(L, 'Salesforce Tower').update(lm='by', e=308, r=326)
fb = one(L, 'San Francisco Ferry Building'); fb.update(lm='by', e=16, r=20)
lon, lat, out = -122.3936496, 37.7954155, math.radians(233.7); KX, KY = 111320 * math.cos(math.radians(lat)), 111120
def at(u, w): x, y = -math.cos(out) * u + math.sin(out) * w, math.sin(out) * u + math.cos(out) * w; return [round(lon + x / KX, 7), round(lat + y / KY, 7)]
# the gallery along its bay side, 3 m deep and as long as it is, is drawn with it
def mid(b): return sum(p[0] for p in b['p']) / len(b['p']), sum(p[1] for p in b['p']) / len(b['p'])
g = [b for b in L if len(b['p']) == 27 and math.hypot((mid(b)[0] - at(0, -48)[0]) * KX, (mid(b)[1] - at(0, -48)[1]) * KY) < 30]; assert len(g) == 1, len(g)
g[0]['lm'] = 'by'
L.append({**{k: fb[k] for k in ('s', 'rc', 'wc', 'g')}, 'p': [at(-4.75, 2.35), at(4.75, 2.35), at(4.75, -7.15), at(-4.75, -7.15)], 'e': 50, 'r': 67, 'n': 'Ferry Building clock tower', 'lm': 'by'})
# two pier decks whose lidar height was what stands over them: the Ferry Building's roof (17.6 m) and the Bay Bridge (58.9 m)
high = [p for p in d['piers'] if p['d'] > 10]; assert len(high) in (0, 2), len(high)
for p in high: p['d'] = 3.1
save(f, d)
f = 'sf-north-beach.json'; d = load(f); one(d['buildings'], 'Coit Tower').update(lm='by', e=64, r=64); save(f, d)
print('tagged: Transamerica Pyramid, Salesforce Tower, Ferry Building and its tower, Coit Tower;', len(high), 'pier decks lowered')
