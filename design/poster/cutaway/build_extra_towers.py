# The tall buildings in the East River cutaway's view that Bird's-eye's building files lack or keep too low (One
# Manhattan Square; the Municipal Building; towers that OpenStreetMap draws as parts over a lower base): taken from
# OpenStreetMap (work/osm-tall-sites.json: an Overpass fetch of the buildings and building parts round each such site)
# and written as one more "town" for nyc-cutaway.html (hdtown.js draws it).
#   python3 build_extra_towers.py work/osm-tall-sites.json > nyc-extra-towers.json
import json, sys, math, re, glob
J = json.load(open(sys.argv[1]))
def num(v):
    m = re.match(r'-?[\d.]+', (v or '').strip()); return float(m.group()) if m else None
# ours: every building in the region's files, for what is already there and the ground's height
ours = []
for f in glob.glob('../../../www/data/buildings/*.json'):
    try: T = json.load(open(f))
    except Exception: continue
    if not isinstance(T, dict): continue
    for b in T.get('buildings', []):
        lo = sum(p[0] for p in b['p']) / len(b['p']); la = sum(p[1] for p in b['p']) / len(b['p'])
        ours.append((lo, la, b['e'], b.get('g', 2.5), b['p']))
def inside(p, x, y):
    c = False
    for i in range(len(p)):
        xi, yi = p[i]; xj, yj = p[i - 1]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
    return c
def there(lo, la):   # (the tallest of ours at this point, and the ground under it)
    best, g, gd = 0, None, 1e9
    for (olo, ola, e, og, p) in ours:
        if abs(olo - lo) > 0.002 or abs(ola - la) > 0.002: continue
        d = math.hypot((olo - lo) * 84300, (ola - la) * 111000)
        if inside(p, lo, la) or d < 15: best = max(best, e)
        if d < gd: gd, g = d, og
    return best, (g if g is not None else 3.0)
# skip: the towers hdtown.js shapes by hand, and the Manhattan Bridge's towers (tagged as buildings)
SHAPED = ['Empire State Building', 'Chrysler Building', 'One Vanderbilt', '270 Park Avenue', 'Central Park Tower', '432 Park Avenue', 'Bank of America Tower', 'One World Trade Center', 'Clocktower Building']
SKIP = [(-73.98944, 40.70511, 40), (-73.99149, 40.70881, 40)]   # (the Manhattan Bridge's towers)
for f in glob.glob('../../../www/data/buildings/*.json'):
    try: T = json.load(open(f))
    except Exception: continue
    if isinstance(T, dict):
        for b in T.get('buildings', []):
            if b.get('n') in SHAPED: SKIP.append((sum(p[0] for p in b['p']) / len(b['p']), sum(p[1] for p in b['p']) / len(b['p']), 90))
GLASS = {'blue-grey glass': '#5a7384', 'green-grey glass': '#5d756f', 'dark glass': '#46586a', 'silver glass': '#8b98a2'}
MASON = {'limestone': '#c4b9a2', 'buff brick': '#b39a76', 'red brick': '#8b4a35', 'white brick': '#d2ccbf', 'grey concrete': '#9a978f', 'brown brick': '#6f4c3c'}
NAMED = {'white': '#eeeeee', 'beige': '#d8c8a8', 'gold': '#c9a43a', 'lightgray': '#c8c8c8', 'grey': '#909090', 'gray': '#909090', 'brown': '#7a5a40', 'black': '#202020', 'red': '#9a3a2a', 'tan': '#c8ab80'}
def rgb(h): h = NAMED.get(h.lower(), h) if h else None; return [int(h[i:i + 2], 16) for i in (1, 3, 5)] if h and re.match(r'#[0-9a-fA-F]{6}$', h) else None
def nearest(c, pal): return min(pal, key=lambda n: sum((a - b) ** 2 for a, b in zip(c, rgb(pal[n]))))
# (a building with parts: its parts stand for it, its outline is left out)
partC = [(sum(p['lon'] for p in el['geometry']) / len(el['geometry']), sum(p['lat'] for p in el['geometry']) / len(el['geometry'])) for el in J['elements'] if el.get('geometry') and 'building:part' in el.get('tags', {})]
out, seen = [], set()
for el in J['elements']:
    t = el.get('tags', {}); g = el.get('geometry')
    if el['type'] != 'way' or not g or len(g) < 4: continue
    h = num(t.get('height')) or (num(t.get('building:levels')) * 3.5 if t.get('building:levels') else None)
    if not h or h < 40: continue
    lo = sum(p['lon'] for p in g) / len(g); la = sum(p['lat'] for p in g) / len(g)
    if 'building:part' not in t and any(inside([[p['lon'], p['lat']] for p in g], x, y) for x, y in partC): continue
    if any(math.hypot((lo - a) * 84300, (la - b) * 111000) < r for a, b, r in SKIP): continue
    best, ground = there(lo, la)
    if best >= 0.8 * h: continue   # (already tall enough in ours)
    key = (round(lo, 6), round(la, 6), h)
    if key in seen: continue
    seen.add(key)
    mat, col = (t.get('building:material') or t.get('facade:material') or '').lower(), rgb(t.get('building:colour'))
    if (t.get('building:colour') or '').lower() == 'gold': fac = 'gold'
    elif mat in ('glass', 'mirror') or (not col and h > 180): fac = nearest(col, GLASS) if col else 'blue-grey glass'
    else: fac = nearest(col, MASON) if col else 'limestone'
    out.append({'p': [[round(p['lon'], 7), round(p['lat'], 7)] for p in g[:-1]], 'e': round(h, 1), 'r': round(h, 1), 'g': round(ground, 2), 'mh': round(num(t.get('min_height')) or 0, 1),
                's': 'flat', 'rs': t.get('roof:shape', 'flat'), 'fac': fac, 'n': t.get('name', ''), 'osm': el['id']})
print(json.dumps({'name': 'Tall buildings added (OpenStreetMap)', 'credit': '© OpenStreetMap contributors (ODbL)', 'buildings': out, 'piers': []}))
print(len(out), 'parts', file=sys.stderr)
