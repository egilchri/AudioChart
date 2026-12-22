# The Thames's bridges for London's Bird's-eye (v1316). build_bridges.py takes its clearances from NOAA's charts, which
# stop at the US coast; here every road, rail and foot bridge OpenStreetMap has across the Thames gets a deck on piers
# at a typical Thames height (about 9 m over the water), its arches' piers spaced along it, and Tower Bridge its two
# Gothic towers and the chains of its side spans. Writes www/data/bridges/london.json in bridges3d.js's form.
#   python3 build_bridges.py WATER.geojson BRIDGES.json   (Overpass: way[bridge][highway|railway], out geom tags)
import json, math, os, sys, time
from shapely.geometry import LineString, Point, shape
from shapely.ops import unary_union
from shapely.strtree import STRtree
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
W, S, E, N = -0.33, 51.44, 0.03, 51.52
polys = []
for f in json.load(open(sys.argv[1]))['features']:
    ot = (f['properties'].get('other_tags') or '')
    if '"water"=>"river"' not in ot and '"waterway"=>"riverbank"' not in ot and '"water"=>"tidal' not in ot: continue
    g = shape(f['geometry'])
    if g.bounds[2] < W or g.bounds[0] > E or g.bounds[3] < S or g.bounds[1] > N or g.area < 2e-6: continue
    polys.append(g.buffer(0))
river = unary_union(polys); print('river pieces', len(polys))
KM = 111320; cosl = math.cos(math.radians(51.5))
def m(g):
    if hasattr(g, 'geoms'): return sum(m(x) for x in g.geoms)
    if g.geom_type != 'LineString': return 0
    return LineString([(x * KM * cosl, y * KM) for x, y in g.coords]).length
COLOR = {'Westminster Bridge': 0x3f6f52, 'Lambeth Bridge': 0x9a3a32, 'Blackfriars Bridge': 0x9a3a32, 'Albert Bridge': 0xc9a3b0,
         'Chelsea Bridge': 0xb23a3a, 'Vauxhall Bridge': 0x8a2f2f, 'Southwark Bridge': 0x6c8a6a, 'Hammersmith Bridge': 0x6f8f6a, 'Tower Bridge': 0x6a8fb3}
groups = {}
for el in json.load(open(sys.argv[2]))['elements']:
    t = el.get('tags', {}); g = el.get('geometry')
    if not g or len(g) < 2: continue
    ls = LineString([(p['lon'], p['lat']) for p in g])
    inside = ls.intersection(river)
    if inside.is_empty or m(inside) < 100: continue
    rail = 'railway' in t; foot = t.get('highway') in ('footway', 'pedestrian', 'path', 'cycleway')
    name = t.get('bridge:name') or t.get('name') or ('Railway bridge' if rail else 'Bridge')
    if rail and not t.get('bridge:name'): name = t.get('bridge:name') or (t.get('name') or 'Railway bridge')
    key = (name, rail)
    if key not in groups or ls.length > groups[key][0].length: groups[key] = (ls, t, rail, foot)
# (one bridge, one deck: a railway's line name, a station's platforms over the river (Blackfriars) and a bridge's own
# name can all be on the same crossing; the one named a Bridge is kept, else the longest, and the rail ones widened)
def mid(ls):
    g = ls.intersection(river); return g.centroid
items = sorted(groups.items(), key=lambda kv: (('Bridge' not in kv[0][0]), -m(kv[1][0])))
kept = []
for kv in items:
    c = mid(kv[1][0])
    if any(math.hypot((c.x - k[2].x) * cosl, c.y - k[2].y) * KM < 45 for k in kept): continue
    kept.append((kv[0], kv[1], c))
groups = {k: v for k, v, _ in kept}
REN = {'Platform 1': 'Blackfriars Railway Bridge', 'Thameslink': 'Blackfriars Railway Bridge', 'Chatham Main Line': 'Grosvenor Bridge', 'West London line': 'Battersea Railway Bridge', 'South Eastern Main Line': 'Cannon Street Railway Bridge'}
out = []
for (name, rail), (ls, t, rail, foot) in sorted(groups.items()):
    name = REN.get(name, name)
    L = m(ls); n = max(2, int(L / 10)); deck = 10.0 if rail else 9.0
    pts = []; wet = []
    for i in range(n + 1):
        p = ls.interpolate(i / n, normalized=True); w_ = river.contains(p); wet.append(w_); pts.append([round(p.x, 6), round(p.y, 6), None])
    first = wet.index(True); last = len(wet) - 1 - wet[::-1].index(True)
    a0, a1 = max(0, first - 3), min(len(pts) - 1, last + 3)
    for i in range(a0, a1 + 1):
        if i < first: pts[i][2] = round(deck * (i - a0 + 1) / (first - a0 + 1), 1)
        elif i > last: pts[i][2] = round(deck * (a1 - i + 1) / (a1 - last + 1), 1)
        else: pts[i][2] = deck
    pts = pts[max(0, a0 - 1): a1 + 2]
    if pts[0][2] is not None: pts[0][2] = None
    if pts[-1][2] is not None: pts[-1][2] = None
    x0, y0 = ls.coords[0]; x1, y1 = ls.coords[-1]; az = round((math.degrees(math.atan2((x1 - x0) * cosl, y1 - y0)) + 90) % 360)
    wetpts = [p for p in pts if p[2] == deck]; span = 55 if not foot else 80
    piers = []
    if len(wetpts) > 2:
        k = max(1, round(len(wetpts) * 10 / span))
        for j in range(1, k):
            p = wetpts[int(j * len(wetpts) / k)]; piers.append([p[0], p[1], round(deck - 1.8, 1), az])
    B = {'name': name, 'short': name, 'kind': 'girder', 'color': COLOR.get(name, 0x9a9890 if not rail else 0x6d6a66),
         'w': 4.5 if foot else 12 if rail else 18, 'depth': 1.0 if foot else 1.8, 'pts': pts, 'piers': piers, 'towers': [], 'cables': [], 'truss': [], 'blocks': []}
    if name == 'Tower Bridge':
        # (its two towers 65 m high, 61 m apart across the bascules; the side spans hung from chains up to the towers'
        # walkway level, 44 m. The towers' places: the two piers OSM's line crosses, a third and two thirds across)
        cx = sum(p[0] for p in wetpts) / len(wetpts); cy = sum(p[1] for p in wetpts) / len(wetpts)
        ux, uy = (x1 - x0), (y1 - y0); d = math.hypot(ux * cosl, uy) * KM; ux /= d; uy /= d
        T = [[cx - ux * 30.5, cy - uy * 30.5], [cx + ux * 30.5, cy + uy * 30.5]]
        B['kind'] = 'suspension'; B['piers'] = []
        B['towers'] = [{'lon': round(x, 6), 'lat': round(y, 6), 'top': 65, 'az': az, 'kind': 'gothic', 'w': 20, 'deck': deck} for x, y in T]
        for (tx, ty), sgn in ((T[0], -1), (T[1], 1)):
            C = []
            for i in range(11):   # out from the tower to the shore, 82 m: down from 44 m to the deck
                f = i / 10; x = tx + sgn * ux * 82 * f; y = ty + sgn * uy * 82 * f; C.append([round(x, 6), round(y, 6), round(deck + 1 + (44 - deck - 1) * (1 - f) ** 2, 1), deck])
            B['cables'].append(C)
        B['color'] = 0x6a8fb3
    out.append(B)
print(len(out), 'bridges:', ', '.join(sorted(set(b['name'] for b in out))))
json.dump({'made': time.strftime('%Y-%m-%d'), 'credit': 'Bridges © OpenStreetMap contributors', 'bridges': out},
          open(os.path.join(ROOT, 'www/data/bridges/london.json'), 'w'), separators=(',', ':'))
