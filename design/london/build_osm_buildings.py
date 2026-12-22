# London's buildings for Bird's-eye (v1314): no lidar or NAIP outside the United States, so footprints and heights come
# from OpenStreetMap alone (height, else building:levels x 3.2 m, else a height by kind), the ground under each from
# London's DEM (www/data/dem/london), walls in London's own colours (yellow stock brick, red brick, Portland stone,
# white stucco), slate on the pitched roofs of houses and terraces. Writes tiles in build_buildings.py's compact form
# and their index entries.
#   python3 build_osm_buildings.py OVERPASS.json [...]   (Overpass "out geom tags" answers; see README)
import hashlib, json, math, os, re, sys
import numpy as np
from osgeo import gdal
gdal.UseExceptions()
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..', 'www')
OUT = os.path.join(ROOT, 'data', 'buildings')
DEMS = [gdal.Open(os.path.join(ROOT, 'data', 'dem', 'london', f'USGS_13_{c}.tif')) for c in ('n52w001', 'n52w000')]
DEMA = [(d.GetGeoTransform(), d.GetRasterBand(1).ReadAsArray()) for d in DEMS]
def ground(lon, lat):
    gt, a = DEMA[0 if lon < 0 else 1]; c = int((lon - gt[0]) / gt[1]); r = int((lat - gt[3]) / gt[5])
    v = a[max(0, min(a.shape[0] - 1, r)), max(0, min(a.shape[1] - 1, c))]
    return round(float(max(v, 0.8)), 1)
KIND_H = {'house': 8, 'detached': 8, 'semidetached_house': 8, 'terrace': 9.5, 'residential': 12, 'apartments': 15, 'flats': 15,
          'commercial': 13, 'retail': 9, 'office': 22, 'hotel': 22, 'industrial': 9, 'warehouse': 10, 'garage': 3, 'garages': 3,
          'shed': 3, 'hut': 3, 'roof': 5, 'church': 16, 'cathedral': 30, 'school': 11, 'university': 16, 'college': 14,
          'hospital': 20, 'train_station': 14, 'civic': 15, 'public': 15, 'government': 18, 'service': 4, 'kiosk': 3, 'yes': 11}
PITCHED = {'house', 'detached', 'semidetached_house', 'terrace', 'church', 'bungalow'}
STOCK = [((182, 160, 118), 40), ((164, 140, 104), 25), ((150, 86, 64), 20), ((122, 76, 60), 8)]   # yellow London stock, dark stock, red, brown
STONE = [((214, 206, 188), 40), ((226, 222, 212), 35), ((176, 170, 158), 25)]   # Portland stone, white stucco, grey
def pick(pal, seed):
    t = int(hashlib.md5(seed.encode()).hexdigest()[:8], 16) % sum(w for _, w in pal)
    for c, w in pal:
        if t < w: return list(c)
        t -= w
def metres(v):
    m = re.match(r'\s*([\d.]+)\s*(m|ft|\')?', v or '')
    if not m: return None
    x = float(m.group(1)); return x * 0.3048 if m.group(2) in ('ft', "'") else x
def rings(el):
    if el['type'] == 'way': return [el.get('geometry') or []]
    return [m.get('geometry') or [] for m in el.get('members', []) if m.get('role') == 'outer']
B = {}
for f in sys.argv[1:]:
    for el in json.load(open(f))['elements']:
        t = el.get('tags', {}); k = t.get('building')
        if not k or k in ('no', 'construction', 'demolished', 'proposed') or t.get('location') == 'underground': continue
        if t.get('building:part') or t.get('layer', '0').startswith('-'): continue
        for i, ring in enumerate(rings(el)):
            if len(ring) < 4: continue
            P = [[round(p['lon'], 7), round(p['lat'], 7)] for p in ring]
            if P[0] == P[-1]: P = P[:-1]
            if len(P) < 3: continue
            lat0 = P[0][1]; A = 0
            for (x1, y1), (x2, y2) in zip(P, P[1:] + P[:1]): A += (x1 * y2 - x2 * y1)
            area = abs(A) / 2 * (111320 ** 2) * math.cos(math.radians(lat0))
            if area < 12: continue
            h = metres(t.get('height')); lv = t.get('building:levels'); minh = metres(t.get('min_height'))
            try: lv = float(lv) if lv else None
            except ValueError: lv = None
            roof = metres(t.get('roof:height')) or 0
            if h is None and lv: h = lv * 3.2 + (1.5 if k in PITCHED else 0.5) + roof
            if h is None: h = KIND_H.get(k, 11) if area > 40 else 3
            h = max(2.5, min(h, 330))
            gable = (t.get('roof:shape') in ('gabled', 'hipped', 'pitched') or (k in PITCHED and not t.get('roof:shape'))) and area < 600 and h < 25
            seed = f"{el['id']}{i}"
            stone = k in ('office', 'government', 'civic', 'public', 'hotel', 'cathedral', 'university', 'museum', 'bank') or h > 24 or 'stucco' in t.get('building:material', '')
            mat = t.get('building:material', '')
            wc = (pick(STOCK, seed) if mat == 'brick' else pick(STONE, seed)) if mat in ('brick', 'stone', 'plaster', 'stucco') else pick(STONE if stone else STOCK, seed)
            if 'building:colour' in t and re.match(r'#[0-9a-fA-F]{6}$', t['building:colour']): wc = [int(t['building:colour'][j:j + 2], 16) for j in (1, 3, 5)]
            e = round(h - 2.4, 1) if gable else round(h, 1)
            b = {'p': P, 'e': e, 'r': round(h, 1), 's': 'gable' if gable else 'flat', 'rc': [86, 88, 94] if gable else pick([((118, 116, 112), 1), ((96, 98, 100), 1), ((138, 132, 122), 1)], seed + 'r'), 'wc': wc,
                 'g': ground(*P[0])}
            B[seed] = b
print(len(B), 'buildings')
TILES = [('ldn-kensington', 'Kensington and Notting Hill', [-0.19, 51.4975, -0.15, 51.523]),
         ('ldn-chelsea', 'Chelsea and Earl\'s Court', [-0.19, 51.472, -0.15, 51.4975]),
         ('ldn-westminster', 'Westminster, Mayfair and Marylebone', [-0.15, 51.4975, -0.11, 51.523]),
         ('ldn-pimlico', 'Pimlico, Battersea and Vauxhall', [-0.15, 51.472, -0.11, 51.4975]),
         ('ldn-city', 'The City, Holborn and the South Bank', [-0.11, 51.4975, -0.07, 51.523]),
         ('ldn-kennington', 'Kennington and Walworth', [-0.11, 51.472, -0.07, 51.4975]),
         ('ldn-wapping', 'Whitechapel, Wapping and Bermondsey', [-0.07, 51.4975, -0.03, 51.523]),
         ('ldn-rotherhithe', 'Rotherhithe and Peckham', [-0.07, 51.472, -0.03, 51.4975]),
         ('ldn-canary-wharf', 'Limehouse, Poplar and Canary Wharf', [-0.03, 51.4975, 0.013, 51.523]),
         ('ldn-greenwich', 'The Isle of Dogs, Deptford and Greenwich', [-0.03, 51.472, 0.013, 51.4975]),
         # (v1317) west to Hammersmith, east to the Royal Docks, and south of Deptford
         ('ldn-hammersmith', "Hammersmith and Shepherd's Bush", [-0.26, 51.4975, -0.19, 51.523]),
         ('ldn-fulham', 'Fulham, Putney and Barnes', [-0.26, 51.472, -0.19, 51.4975]),
         ('ldn-royal-docks', 'Canning Town, Silvertown and the Royal Docks', [0.013, 51.4975, 0.08, 51.523]),
         ('ldn-charlton', 'The Greenwich Peninsula and Charlton', [0.013, 51.472, 0.08, 51.4975]),
         ('ldn-lewisham', 'New Cross, Brockley and Lewisham', [-0.06, 51.455, 0.013, 51.472])]
IP = os.path.join(OUT, 'index.json'); lines = [l for l in open(IP).read().rstrip().split('\n') if '"ldn-' not in l]; new = []
for fid, name, (w, s, e, n) in TILES:
    L = []
    for b in B.values():
        cx = sum(p[0] for p in b['p']) / len(b['p']); cy = sum(p[1] for p in b['p']) / len(b['p'])
        if w <= cx < e and s <= cy < n: L.append(b)
    json.dump({'name': name + ', London', 'bbox': [w, s, e, n], 'credit': 'Buildings © OpenStreetMap contributors (footprints, heights and storeys); ground Ordnance Survey Terrain 50',
               'datum': 'metres; g (ground) from OS Terrain 50 (ODN); e/r (eave/ridge) above g', 'buildings': L, 'piers': []},
              open(os.path.join(OUT, fid + '.json'), 'w'), separators=(',', ':'))
    new.append('  {"file": "%s.json", "name": %s, "bbox": %s}' % (fid, json.dumps(name + ', London'), json.dumps([w, s, e, n]))); print(fid, len(L))
# (index.json is laid out by hand, one town a line: the London lines go in before its closing bracket, the rest untouched)
assert lines[-1].strip() == ']'
body = lines[:-1]; body[-1] = body[-1].rstrip().rstrip(',') + ','
open(IP, 'w').write('\n'.join(body + [',\n'.join(new), ']']) + '\n')
