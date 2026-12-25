# San Francisco's streets and street trees (v1364's "mowing the lawn"): www/data/streets/sf-*.json, one for each of its
# building districts, in the shape design/streets/build_streets.py makes, with style 'sf' and its trees.
#
#   python3 build_sf_streets.py OSM.json TREES.csv      (needs numpy, shapely)
#
# OSM.json: Overpass's `out geom` of the city's highway ways, 37.755,-122.518,37.814,-122.383 (© OpenStreetMap contributors).
# TREES.csv: data.sf.gov tkzw-k3nq "Street Tree List" (public domain): latitude, longitude, species, mapdbh (trunk, inches).
#
#   ways: as build_streets.py; w fitted between the buildings either side; pk: 1 where cars park along both kerbs
#   trees: [lon, lat, kind, height dm, ...] flat; kind 0 round evergreen, 1 plane or other tall tree, 2 palm, 3 conifer,
#          4 small flowering tree; lon and lat in millionths of a degree from the district's west and south
# also writes LINES.json (beside OSM.json) for house_walls.py: the streets a house can front on
import csv, json, math, os, re, sys
import numpy as np, shapely
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', '..', 'www', 'data')
KX, KY = 111320 * math.cos(math.radians(37.77)), 110540; xy = lambda lo, la: ((lo + 122.45) * KX, (la - 37.77) * KY)
IDX = [t for t in json.load(open(f'{W}/buildings/index.json')) if t['file'].startswith('sf-')]
polys = []
for t in IDX:
    for b in json.load(open(f"{W}/buildings/{t['file']}"))['buildings']:
        if b.get('p') and len(b['p']) > 2: polys.append(shapely.make_valid(shapely.Polygon([xy(*p) for p in b['p']])))
P = np.array(polys); PT = shapely.STRtree(P)
def home(lo, la, slack):   # the district it's drawn with: the first that holds it, else the nearest within slack metres
    best, bd = None, slack
    for i, t in enumerate(IDX):
        w, s, e, n = t['bbox']; d = math.hypot(max(w - lo, 0, lo - e) * KX, max(s - la, 0, la - n) * KY)
        if d == 0: return i
        if d < bd: best, bd = i, d
    return best
DEF = {'motorway': (3, 0), 'trunk': (4, 0), 'primary': (4, 1), 'secondary': (2, 1), 'tertiary': (2, 1), 'unclassified': (2, 1), 'residential': (2, 1), 'living_street': (1, 0), 'busway': (2, 0), 'service': (1, 0)}
def width(g):
    hw = g['highway'].replace('_link', ''); L0, park = DEF.get(hw, (1, 0)); oneway = g.get('oneway') in ('yes', '1', '-1') or hw == 'motorway' or g.get('junction') == 'roundabout'
    try: lanes = max(1, min(8, int(str(g.get('lanes', '')).split(';')[0])))
    except ValueError: lanes = 1 if oneway and L0 == 2 else L0
    if '_link' in g['highway']: park = 0
    return lanes * 3.2 + (4.6 if park else 0.8) + (0 if oneway or lanes < 2 else 0.4), lanes, oneway, park
ways = []
for e in json.load(open(sys.argv[1]))['elements']:
    g = e.get('tags', {}); hw = g.get('highway', '').replace('_link', '')
    if e['type'] != 'way' or not e.get('geometry') or g.get('area') == 'yes' or g.get('tunnel') not in (None, 'no') or g.get('covered') == 'yes' or g.get('bridge') not in (None, 'no'): continue
    if g.get('layer', '0') not in ('0', '') and not g['layer'].startswith('-0'): continue
    if hw == 'service' and (g.get('service') in ('parking_aisle', 'driveway', 'drive-through') or g.get('access') == 'private'): continue
    tg = e['geometry']; m = tg[len(tg) // 2]; d = home(m['lon'], m['lat'], 900 if m['lon'] < -122.453 and 37.7638 < m['lat'] < 37.7745 else 60)   # (Golden Gate Park's roads too; elsewhere none past the houses)
    if d is not None: ways.append([e, g, hw, d, *width(g)])
# each roadway no wider than the buildings leave it: walls either side, 15 m apart along it, the middling gap less two sidewalks
o, r, who = [], [], []
for k, (e, g, hw, *_) in enumerate(ways):
    q = [xy(p['lon'], p['lat']) for p in e['geometry']]
    for a, b in zip(q, q[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 4: continue
        n = (-(b[1] - a[1]) / L, (b[0] - a[0]) / L)
        for i in range(max(1, int(L // 15))):
            f = (i + 0.5) / max(1, int(L // 15)); c = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
            for s in (-1, 1): o.append(c); r.append((c[0] + n[0] * 22 * s, c[1] + n[1] * 22 * s)); who.append(k)
o, r, who = np.array(o), np.array(r), np.array(who); rays = shapely.linestrings(np.stack([o, r], 1)); D = np.full(len(o), 99.0)
i, j = PT.query(rays, predicate='intersects'); np.minimum.at(D, i, shapely.distance(shapely.points(o[i]), P[j]))
gap = D.reshape(-1, 2); G = {}
for k, (a, b) in zip(who[::2], gap):
    if a < 90 and b < 90: G.setdefault(k, []).append((a + b, 2 * min(a, b)))
near = {}
for k, (a, b) in zip(who[::2], gap): near.setdefault(k, []).append(min(a, b) < 90)
narrowed = 0
for k, w in enumerate(ways):
    if k in G:
        room = float(np.median([x[0] for x in G[k]])); room2 = float(np.median([x[1] for x in G[k]])); lim = max(3.2, min(room, room2 + 3) - (3.6 if w[2] != 'service' else 1))
        if lim < w[4]: w[4] = lim; narrowed += 1; w[7] = w[7] if lim > 7.4 else 0
    if w[2] == 'service': w[4] = min(w[4], 5)
    w.append(k not in near or np.mean(near[k]) >= 0.12)   # (houses along it: else a park's road, no sidewalks, nobody parked)
    if not w[-1]: w[4] -= 3.8 if w[7] else 0; w[7] = 0
at = {}
for e, g, hw, d, w, *_ in ways:
    if hw == 'service': continue
    key = g.get('name') or g.get('ref') or e['id']
    for nd in e.get('nodes', []): q = at.setdefault(nd, {}); q[key] = max(q.get(key, 0), w)
out = [[] for _ in IDX]; lines = []
for e, g, hw, d, w, lanes, oneway, park, built in ways:
    tg, key = e['geometry'], g.get('name') or g.get('ref') or e['id']; name = g.get('name', '')
    if hw == 'trunk' and re.search(r'(Street|Avenue|Boulevard)$', name): hw = 'primary'   # (Van Ness, Lombard, 19th: city streets, not expressways)
    rec = {'p': [[round(p['lon'], 6), round(p['lat'], 6)] for p in tg], 'w': round(w, 1), 'l': lanes, 'c': hw[:3]}
    if oneway: rec['o'] = 1
    jx = [[i, round(max(v), 1)] for i, nd in enumerate(e.get('nodes', [])) if (v := [x for k, x in at.get(nd, {}).items() if k != key])]
    if jx: rec['j'] = jx
    if name: rec['n'] = name
    if not built and hw != 'service': rec['nw'] = 1
    if re.match(r'(Market Street|The Embarcadero|King Street)$', name): park = 0   # (no parking there)
    if park and hw not in ('service', 'motorway', 'trunk'): rec['pk'] = 1
    out[d].append(rec)
    if hw != 'motorway' and (hw != 'service' or g.get('service') == 'alley' or name): lines.append(rec['p'])
json.dump(lines, open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'LINES.json'), 'w'))
# the trees
PALM = re.compile(r'palm|Phoenix |Washingtonia|Cordyline|Syagrus|Yucca|Trachycarpus|Dracena', re.I); CON = re.compile(r'Pinus|Cupressus|Juniper|Cedrus|Sequoia|Araucaria|Podocarpus|Thuja|Picea|Abies|Calocedrus|Cypress', re.I)
TALL = re.compile(r'Platanus|Ulmus|Liquidambar|Eucalyptus|Corymbia|Populus|Ginkgo|Quercus|Tilia|Acer|Zelkova|Fraxinus|Liriodendron|Robinia|Acacia|Lophostemon', re.I); SMALL = re.compile(r'Prunus|Pyrus|Malus|Callistemon|Magnolia|Lagerstroemia|Crataegus|Cercis|Tristaniopsis|Arbutus|Olea|Metrosideros', re.I)
T = [[] for _ in IDX]; nt = moved = dropped = 0; seen = set()
RL, RW = [], []
for e, g, hw, d, w, *_ in ways:
    if hw != 'service': RL.append(shapely.LineString([xy(p['lon'], p['lat']) for p in e['geometry']])); RW.append(w)
RL = np.array(RL); RT = shapely.STRtree(RL)
def seat(lo, la):   # a tree the list puts in the roadway goes to the sidewalk beside it, one inside a building is left out
    x, y = xy(lo, la); mv = 0
    for _ in range(3):
        hit = [(shapely.distance(RL[i], shapely.Point(x, y)) - RW[i] / 2, i) for i in RT.query(shapely.Point(x, y).buffer(14))]; hit = [h for h in hit if h[0] < 0.6]
        if not hit: break
        c = shapely.get_coordinates(RL[min(hit)[1]].interpolate(RL[min(hit)[1]].project(shapely.Point(x, y))))[0]; dx, dy = x - c[0], y - c[1]; l = math.hypot(dx, dy)
        if l < 0.8: return None   # (on the centre line: a median's; no knowing which side)
        k = RW[min(hit)[1]] / 2 + 0.9; x, y, mv = c[0] + dx / l * k, c[1] + dy / l * k, 1
    else: return None
    if any(shapely.distance(P[i], shapely.Point(x, y)) < 0.3 for i in PT.query(shapely.Point(x, y).buffer(0.5))): return None
    return x / KX - 122.45, y / KY + 37.77, mv
for q in csv.DictReader(open(sys.argv[2])):
    sp = q['species']
    if re.search(r'Planting site|Asphalt|No Plant|Private shrub', sp, re.I): continue
    lo, la = float(q['longitude']), float(q['latitude']); k = (round(lo, 5), round(la, 5)); d = home(lo, la, 60)
    if d is None or k in seen: continue
    seen.add(k); q2 = seat(lo, la)
    if q2 is None: dropped += 1; continue
    lo, la, mv = q2; moved += mv; dbh = float(q['mapdbh'] or 4); dbh = min(dbh, 40)
    kind = 2 if PALM.search(sp) else 3 if CON.search(sp) else 1 if TALL.search(sp) else 4 if SMALL.search(sp) else 0
    h = {0: 3.2 + 2.0 * dbh ** 0.5, 1: 3.4 + 2.7 * dbh ** 0.5, 2: 4 + 1.9 * dbh ** 0.5, 3: 3 + 2.6 * dbh ** 0.5, 4: 2.8 + 1.4 * dbh ** 0.5}[kind]
    w, s = IDX[d]['bbox'][:2]; T[d] += [round((lo - w) * 1e6), round((la - s) * 1e6), kind, round(h * 10)]; nt += 1
for t, ws, tr in zip(IDX, out, T):
    f = f"{W}/streets/{t['file']}"; json.dump({'credit': 'Streets © OpenStreetMap contributors (ODbL) · Street trees: City and County of San Francisco', 'style': 'sf', 'o': t['bbox'][:2], 'ways': ws, 'trees': tr}, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
    print(t['file'], len(ws), 'roads', len(tr) // 4, 'trees', os.path.getsize(f) // 1024, 'KB')
print(len(ways), 'roads,', narrowed, 'fitted between walls;', nt, 'trees,', moved, 'moved to the kerb,', dropped, 'left out')
# the check: buildings standing in a roadway
bad = {}
for (e, g, hw, d, w, *_), L in zip([x for x in ways if x[2] != 'service'], RL):
    for i in PT.query(L.buffer(max(w / 2 - 0.5, 0.5), cap_style='flat'), predicate='intersects'):
        a = shapely.area(shapely.intersection(P[i], L.buffer(w / 2 - 0.5, cap_style='flat')))
        if a > 12: bad.setdefault((g.get('name', '?'), IDX[d]['file']), []).append((round(a), [round(v, 5) for v in (P[i].centroid.x / KX - 122.45, P[i].centroid.y / KY + 37.77)]))
print(sum(map(len, bad.values())), 'buildings in a roadway, on', len(bad), 'streets'); [print(' ', k, sorted(v, reverse=True)[:2]) for k, v in sorted(bad.items(), key=lambda q: -max(q[1])[0])[:25]]
