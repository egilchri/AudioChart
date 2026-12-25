# London's buildings for Bird's-eye (v1314, rebuilt v1318): no USGS lidar here, so shapes and heights are OpenStreetMap's.
# Where it has a building in parts (building:part: the Shard's leaning faces, Big Ben's stages, the London Eye), the parts
# are drawn instead of its outline. Heights: height, else storeys x 3.2 m, else a guess by kind (about 60% of them).
#   python3 build_osm_buildings.py WAYS.json... PARTS.json RELATIONS.json     (Overpass answers; see README)
# Written per building, beyond build_buildings.py's fields: mh (its underside, m above g), z (its top at each corner: a
# single slope), s 'pyr' / 'dome' (from e up to r), nw (no windows). terrain3d.js buildTown.
import hashlib, json, math, os, re, sys
import numpy as np
from osgeo import gdal
from shapely.geometry import LineString, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import polygonize, unary_union
from shapely.strtree import STRtree
gdal.UseExceptions()
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../www/data/buildings')
LAT0 = 51.5; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111320   # (shapes worked in metres from 0, 51.5)
xy = lambda p: (p['lon'] * KX, (p['lat'] - LAT0) * KY)
ll = lambda x, y: [round(x / KX, 7), round(y / KY + LAT0, 7)]
DEMA = []
for c in ('n52w001', 'n52w000'):
    d = gdal.Open(os.path.join(HERE, '../../www/data/dem/london', f'USGS_13_{c}.tif')); DEMA.append((d.GetGeoTransform(), d.GetRasterBand(1).ReadAsArray()))
def dem(x, y):
    lon, lat = ll(x, y); gt, a = DEMA[0 if lon < 0 else 1]
    return float(a[min(a.shape[0] - 1, max(0, int((lat - gt[3]) / gt[5]))), min(a.shape[1] - 1, max(0, int((lon - gt[0]) / gt[1])))])
def ground(poly):   # the land's height under it (its corners' median, the water left out)
    v = [z for z in (dem(x, y) for x, y in list(poly.exterior.coords)[:40]) if z > 0.5]
    return round(float(np.median(v)), 1) if v else 0.8
KIND_H = {'house': 8, 'detached': 8, 'semidetached_house': 8, 'terrace': 9.5, 'residential': 12, 'apartments': 15, 'flats': 15, 'commercial': 13, 'retail': 9,
          'office': 22, 'hotel': 22, 'industrial': 9, 'warehouse': 10, 'garage': 3, 'garages': 3, 'shed': 3, 'hut': 3, 'roof': 5, 'church': 14, 'cathedral': 30,
          'school': 11, 'university': 16, 'college': 14, 'hospital': 20, 'train_station': 14, 'civic': 15, 'public': 15, 'government': 18, 'service': 4, 'kiosk': 3, 'yes': 11, 'palace': 20}
PITCHED = {'house', 'detached', 'semidetached_house', 'terrace', 'church', 'bungalow'}
OLD = {'church', 'cathedral', 'palace', 'castle', 'chapel', 'museum', 'monastery', 'temple', 'mosque', 'synagogue'}
STOCK = [((182, 160, 118), 40), ((164, 140, 104), 25), ((146, 96, 76), 16), ((118, 84, 70), 8)]   # yellow London stock, dark stock, red, brown
STONE = [((214, 206, 188), 40), ((226, 222, 212), 35), ((176, 170, 158), 25)]   # Portland stone, white stucco, grey
GLASS = [((112, 130, 148), 30), ((78, 92, 108), 18), ((150, 168, 180), 14)]
FLAT = [((118, 116, 112), 1), ((96, 98, 100), 1), ((138, 132, 122), 1)]
NAMED = dict(white=(236, 234, 228), brown=(128, 90, 66), light_brown=(172, 138, 104), lightgrey=(200, 200, 198), grey=(140, 142, 144), gray=(140, 142, 144), darkgrey=(92, 94, 98),
             black=(48, 48, 52), yellow=(206, 178, 104), blue=(74, 106, 150), lightblue=(150, 186, 210), red=(158, 66, 52), darkred=(116, 40, 36), tan=(198, 172, 132), cream=(232, 220, 190),
             beige=(214, 200, 170), orange=(200, 122, 64), green=(86, 120, 86), gold=(206, 168, 72), khaki=(184, 170, 120), darkbrown=(88, 60, 46), lightcyan=(206, 226, 228), pink=(214, 170, 166))
NAMED.update({'yellow-brown': (182, 148, 96), 'light blue': (150, 186, 210), 'red-brown': (142, 78, 58)})
MAT = {'brick': STOCK, 'stone': STONE, 'sandstone': [((204, 184, 146), 1)], 'limestone': STONE, 'plaster': STONE, 'stucco': STONE, 'concrete': [((170, 168, 162), 1)], 'metal': [((150, 154, 158), 1)],
       'steel': [((150, 158, 166), 1)], 'glass': GLASS, 'wood': [((132, 100, 72), 1)], 'copper': [((112, 158, 138), 1)], 'timber_framed': [((214, 202, 180), 1)]}
def pick(pal, seed):
    t = int(hashlib.md5(seed.encode()).hexdigest()[:8], 16) % sum(w for _, w in pal)
    for c, w in pal:
        if t < w: return list(c)
        t -= w
def colour(v):
    v = (v or '').strip().lower(); m = re.match(r'#([0-9a-f]{6})$', v) or re.match(r'#([0-9a-f]{3})$', v)
    if m: h = m.group(1); h = h if len(h) == 6 else ''.join(c * 2 for c in h); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    return list(NAMED[v]) if v in NAMED else None
def metres(v):
    m = re.match(r"\s*(-?\d*\.?\d+)\s*(m|ft|')?", v or '')
    return None if not m else float(m.group(1)) * (0.3048 if m.group(2) in ('ft', "'") else 1)
def height(t):   # its top, if OpenStreetMap says
    h = metres(t.get('height'))
    if h is None and metres(t.get('building:levels')) is not None:
        h = metres(t['building:levels']) * 3.2 + (metres(t.get('roof:height')) or (1.5 if t.get('building') in PITCHED else 0.5))
    return h if h and h > 0 else None
def polys(e):
    if e['type'] == 'way':
        g = e.get('geometry') or []
        P = [Polygon([xy(p) for p in g])] if len(g) >= 4 and g[0] == g[-1] else []
    else:   # (an outer ring can be in several ways: joined up; the inner ones cut out, its courtyards)
        ring = lambda role: list(polygonize(unary_union([LineString([xy(p) for p in m['geometry']]) for m in e.get('members', []) if m.get('role') == role and len(m.get('geometry') or []) > 1] or [LineString()])))
        o, i = ring('outer'), ring('inner'); P = [unary_union(o).difference(unary_union(i))] if o else []
    out = []
    for p in P:
        p = p.buffer(0); out += [q for q in getattr(p, 'geoms', [p]) if q.geom_type == 'Polygon' and q.area > 0]
    return out
def corners(p):   # its corners in one ring, each courtyard joined on by a cut
    p = orient(p, 1); R = list(p.exterior.coords)[:-1]
    for h in p.interiors:
        if Polygon(h).area < 30: continue
        H = list(h.coords)[:-1]
        i, j = min(((i, j) for i in range(len(R)) for j in range(len(H))), key=lambda k: math.dist(R[k[0]], H[k[1]]))
        R = R[:i + 1] + H[j:] + H[:j + 1] + R[i:]
    return R
raw = {}
for f in sys.argv[1:]:
    for e in json.load(open(f))['elements']:
        k = (e['type'], e['id'])
        if k not in raw or 'members' in e: raw[k] = e
outl, parts = [], []
for k, e in raw.items():
    t = e.get('tags', {}); isp = t.get('building:part', 'no') != 'no'
    if t.get('location') == 'underground' or (metres(t.get('layer')) or 0) < 0: continue
    if isp and t['building:part'] in ('construction', 'balcony', 'elevator'): continue
    if not isp and t.get('building', 'no') in ('no', 'construction', 'demolished', 'proposed'): continue
    for i, p in enumerate(polys(e)): (parts if isp else outl).append((p, t, f'{e["id"]}{i}'))
print(len(outl), 'outlines,', len(parts), 'parts')
B = []
def add(p, t, seed, g, par=None, cap=None):
    par = par or {}; k = t.get('building') or par.get('building', 'yes'); T = lambda key: t.get(key) or par.get(key); isp = bool(par) or 'building:part' in t
    if p.area < (1 if isp else 12): return
    h = height(t); mh = metres(t.get('min_height'))
    if mh is None: mh = (metres(t.get('building:min_level')) or 0) * 3.2
    boat = k in ('ship', 'boat', 'houseboat') and not isp and not t.get('building:levels') and k != t.get('amenity') and 'Church' not in t.get('name', '')
    if boat: h = min(h or 9, 5 if k == 'ship' else 3)   # (a moored ship drawn from its outline: a plain dark hull, no windows)
    # (v1320: afloat, every corner of it on the water, and no height given: a pier's pontoon, one storey, not a guessed three)
    if h is None and not cap and not isp and k == 'yes' and all(dem(x, y) < 0 for x, y in p.exterior.coords): h = 3.4
    if h is None: h = cap if cap and cap > mh + 1 else (KIND_H.get(k, 11) if p.area > 40 else 3) + mh
    h = min(330, max(h, mh + 0.4, 0 if isp else 2.5)); shape_ = t.get('roof:shape'); rh = metres(t.get('roof:height'))
    if rh is None: rh = {'pyramidal': 3, 'hipped': 2.4, 'gabled': 2.4, 'skillion': 2, 'dome': math.sqrt(p.area / math.pi), 'round': 2, 'mansard': 2.4}.get(shape_, 0)
    rh = max(0, min(rh, h - mh))
    s, z = 'flat', None; simple = not p.interiors; C = corners(p)
    if shape_ in ('pyramidal', 'dome') and simple and rh > 0.4: s = 'pyr' if shape_ == 'pyramidal' else 'dome'
    elif shape_ == 'skillion' and simple and rh > 0.4 and metres(t.get('roof:direction')) is not None:
        a = math.radians(metres(t['roof:direction'])); d = [x * math.sin(a) + y * math.cos(a) for x, y in C]; lo, hi = min(d), max(d)
        z = [round(h - rh * (v - lo) / max(0.1, hi - lo), 1) for v in d]   # (its low side the way it faces)
    elif simple and mh == 0 and (shape_ in ('gabled', 'hipped', 'round', 'mansard', 'half-hipped', 'gambrel') or (k in PITCHED and not shape_ and not isp)) and p.area < (1500 if shape_ else 600) and p.area > 0.62 * p.minimum_rotated_rectangle.area:
        s = 'gable'; rh = rh or 2.4
    own = colour(t.get('building:colour')) or colour(par.get('building:colour')); mat = (T('building:material') or '').split(';')[0]; tall = h >= 35 and k not in OLD and not T('historic')
    glass = mat == 'glass' or (tall and not own and not mat and int(hashlib.md5(seed.encode()).hexdigest()[:4], 16) % 100 < 58)
    if own: own = [max(56, v) for v in own]
    pal = GLASS if glass else MAT.get(mat) or (STONE if tall or k in OLD or k in ('office', 'government', 'civic', 'public', 'hotel', 'university', 'bank') or h > 24 else STOCK)
    wc = own or pick(pal, seed)
    roof = colour(t.get('roof:colour')) or (pick(MAT['copper'], seed) if t.get('roof:material') == 'copper' or mat == 'copper' else None)
    rc = roof or (wc if (z and rh > 12) or (s in ('pyr', 'dome') and isp) else [86, 88, 94] if s == 'gable' or z else pick(FLAT, seed + 'r'))
    b = {'p': [ll(x, y) for x, y in C], 'e': round(h - rh if s != 'flat' else h, 1), 'r': round(h, 1), 's': s, 'rc': rc, 'wc': wc, 'g': g}
    if mh > 0: b['mh'] = round(mh, 1)
    if z: b['z'] = z
    if glass: b['cw'] = 1
    if boat: b['nw'] = 1; b['wc'] = [62, 72, 88]; b['rc'] = [168, 150, 120]; b['g'] = 0.3
    if t.get('building:part') and par.get('name') == 'London Eye' or isp and (h - mh < 2.6 or p.area < 14): b['nw'] = 1   # (a cornice, a rim, a pinnacle: no windows)
    c = p.representative_point(); b['_c'] = ll(c.x, c.y); B.append(b)
tree = STRtree([p for p, _, _ in parts]); used = set(); parted = 0
for p, t, seed in outl:
    IN = [int(i) for i in tree.query(p.buffer(1)) if int(i) not in used and p.buffer(1).contains(parts[int(i)][0].representative_point())]
    g = ground(p); cap = height(t)
    if IN:
        cov = unary_union([parts[i][0] for i in IN]).intersection(p).area / p.area; used.update(IN)
        for i in IN: add(parts[i][0], parts[i][1], parts[i][2], g, t, cap)
        if cov > 0.6 or t.get('building:part') == 'no' and cov > 0.25 or t.get('name') == 'London Eye': parted += 1; continue
        hs = [height(parts[i][1]) for i in IN]; t = {**t, 'height': str(min([cap or 11] + [h for h in hs if h and h > 5]))}   # (part of it in parts: the rest no higher than the lowest)
    add(p, t, seed, g, None, cap)
for i, (p, t, seed) in enumerate(parts):   # (a part with no outline round it: Tower Bridge's walkways)
    if i not in used: add(p, t, seed, ground(p), {'building': 'yes'})
print(len(B), 'drawn;', parted, 'buildings by their parts;', len(parts) - len(used), 'loose parts')
TILES = [('ldn-kensington', 'Kensington and Notting Hill', [-0.19, 51.4975, -0.15, 51.523]),
         ('ldn-chelsea', "Chelsea and Earl's Court", [-0.19, 51.472, -0.15, 51.4975]),
         ('ldn-westminster', 'Westminster, Mayfair and Marylebone', [-0.15, 51.4975, -0.11, 51.523]),
         ('ldn-pimlico', 'Pimlico, Battersea and Vauxhall', [-0.15, 51.472, -0.11, 51.4975]),
         ('ldn-city', 'The City, Holborn and the South Bank', [-0.11, 51.4975, -0.07, 51.523]),
         ('ldn-kennington', 'Kennington and Walworth', [-0.11, 51.472, -0.07, 51.4975]),
         ('ldn-wapping', 'Whitechapel, Wapping and Bermondsey', [-0.07, 51.4975, -0.03, 51.523]),
         ('ldn-rotherhithe', 'Rotherhithe and Peckham', [-0.07, 51.472, -0.03, 51.4975]),
         ('ldn-canary-wharf', 'Limehouse, Poplar and Canary Wharf', [-0.03, 51.4975, 0.013, 51.523]),
         ('ldn-greenwich', 'The Isle of Dogs, Deptford and Greenwich', [-0.03, 51.472, 0.013, 51.4975]),
         ('ldn-hammersmith', "Hammersmith and Shepherd's Bush", [-0.26, 51.4975, -0.19, 51.523]),
         ('ldn-fulham', 'Fulham, Putney and Barnes', [-0.26, 51.472, -0.19, 51.4975]),
         ('ldn-royal-docks', 'Canning Town, Silvertown and the Royal Docks', [0.013, 51.4975, 0.08, 51.523]),
         ('ldn-charlton', 'The Greenwich Peninsula and Charlton', [0.013, 51.472, 0.08, 51.4975]),
         ('ldn-lewisham', 'New Cross, Brockley and Lewisham', [-0.06, 51.455, 0.013, 51.472]),
         ('ldn-kew', 'Kew, Chiswick and Mortlake', [-0.316, 51.468, -0.26, 51.498]),   # (v1357: these two within 1.2 km of the river)
         ('ldn-wandsworth', 'Putney, Wandsworth and Battersea', [-0.24, 51.452, -0.15, 51.472])]
RIVER = {'ldn-kew', 'ldn-wandsworth'}; CP = np.array([xy({'lon': a, 'lat': b}) for a, b in json.load(open(os.path.join(HERE, '../../www/data/rivers/london.json')))['pts']])
B = [b for b in B if not any(w <= b['_c'][0] < e and s <= b['_c'][1] < n for f, _, (w, s, e, n) in TILES if f in RIVER) or np.min(np.hypot(*(CP - xy({'lon': b['_c'][0], 'lat': b['_c'][1]})).T)) < 1200]
# ONLY=ldn-kew,ldn-wandsworth: just those tiles written, the rest left as they are (tagged since by the scripts after this one)
ONLY = set(filter(None, os.environ.get('ONLY', '').split(',')))
IP = os.path.join(OUT, 'index.json'); lines = [l for l in open(IP).read().rstrip().split('\n') if '"ldn-' not in l]; new = []
for fid, name, (w, s, e, n) in TILES:
    new.append('  {"file": "%s.json", "name": %s, "bbox": %s}' % (fid, json.dumps(name + ', London'), json.dumps([w, s, e, n])))
    if ONLY and fid not in ONLY: continue
    L = [{k: v for k, v in b.items() if k != '_c'} for b in B if w <= b['_c'][0] < e and s <= b['_c'][1] < n]
    json.dump({'name': name + ', London', 'bbox': [w, s, e, n], 'credit': 'Buildings © OpenStreetMap contributors (footprints, parts, heights and storeys); ground Ordnance Survey Terrain 50',
               'datum': 'metres; g (ground) from OS Terrain 50 (ODN); e/r (eave/ridge), mh (underside) and z (top at each corner) above g', 'buildings': L, 'piers': []},
              open(os.path.join(OUT, fid + '.json'), 'w'), separators=(',', ':'))
    print(fid, len(L))
# (index.json is laid out by hand, one town a line: the London lines go in before its closing bracket, the rest untouched)
assert lines[-1].strip() == ']'
body = lines[:-1]; body[-1] = body[-1].rstrip().rstrip(',') + ','
open(IP, 'w').write('\n'.join(body + [',\n'.join(new), ']']) + '\n')
