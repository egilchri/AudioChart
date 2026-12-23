# The Thames's bridges for London's Bird's-eye (v1316, rebuilt v1318). build_bridges.py takes its clearances from NOAA's
# charts, which stop at the US coast; here each bridge's line is OpenStreetMap's (the carriageway's, its pieces joined, the
# middle of a pair), its width and kind from WIDTH and SUSP below (published figures, rounded), its deck about 9 m over
# the water. Tower Bridge's towers and walkways are among the buildings (OpenStreetMap's parts); here are its deck and the
# chains of its side spans. Writes www/data/bridges/london.json in bridges3d.js's form.
#   python3 build_bridges.py WATER.geojson BRIDGES.json   (Overpass: way[bridge][highway|railway], out geom tags)
import json, math, os, sys, time
import numpy as np
from shapely.geometry import LineString, Point, shape
from shapely.ops import transform, unary_union
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
KY = 111320; KX = KY * math.cos(math.radians(51.5)); LAT0 = 51.5
M = lambda x, y, z=None: (x * KX, (y - LAT0) * KY)
ll = lambda x, y: [round(x / KX, 6), round(y / KY + LAT0, 6)]
polys = []
for f in json.load(open(sys.argv[1]))['features']:
    if '"water"=>"river"' not in (f['properties'].get('other_tags') or ''): continue
    g = shape(f['geometry']); b = g.bounds
    if b[2] < -0.33 or b[0] > 0.03 or b[3] < 51.44 or b[1] > 51.52 or g.area < 2e-6: continue
    polys.append(transform(lambda x, y, z=None: M(x, y), g).buffer(0))
river = unary_union(polys)
WIDTH = {'Westminster Bridge': 26, 'Tower Bridge': 18, 'London Bridge': 32, 'Waterloo Bridge': 25, 'Blackfriars Bridge': 32, 'Southwark Bridge': 17, 'Lambeth Bridge': 18, 'Vauxhall Bridge': 24,
         'Chelsea Bridge': 25, 'Albert Bridge': 12, 'Battersea Bridge': 13, 'Wandsworth Bridge': 18, 'Putney Bridge': 23, 'Hammersmith Bridge': 13, 'Chiswick Bridge': 21, 'Kew Bridge': 17, 'Millennium Bridge': 4,
         'Hungerford Bridge': 16, 'Cannon Street Railway Bridge': 24, 'Blackfriars Railway Bridge': 25, 'Grosvenor Bridge': 50}
COLOR = {'Westminster Bridge': 0x4f7f62, 'Lambeth Bridge': 0xa5473c, 'Blackfriars Bridge': 0xb0574a, 'Albert Bridge': 0xe6d3cf, 'Chelsea Bridge': 0xd8d4cc, 'Vauxhall Bridge': 0xa8693c, 'Southwark Bridge': 0x7f9a72,
         'Hammersmith Bridge': 0x5f7d5a, 'Tower Bridge': 0x7fa6c4, 'Waterloo Bridge': 0xd6d2c6, 'London Bridge': 0xc4bfb2, 'Millennium Bridge': 0xb9bfc4, 'Blackfriars Railway Bridge': 0xa5473c}
SUSP = {'Hammersmith Bridge': (122, 25), 'Chelsea Bridge': (107, 26), 'Albert Bridge': (117, 30)}   # main span, towers' tops over the water, m
RAILNAME = [((-0.1032, 51.5085), 'Blackfriars Railway Bridge'), ((-0.1202, 51.5061), 'Hungerford Bridge'), ((-0.0921, 51.5079), 'Cannon Street Railway Bridge'), ((-0.1477, 51.4845), 'Grosvenor Bridge'),
            ((-0.1791, 51.4731), 'Battersea Railway Bridge'), ((-0.2096, 51.4658), 'Fulham Railway Bridge'), ((-0.2538, 51.4727), 'Barnes Railway Bridge'), ((-0.2793, 51.4841), 'Kew Railway Bridge')]
FOOT = {'footway', 'pedestrian', 'path', 'cycleway', 'steps'}
G = {}
for el in json.load(open(sys.argv[2]))['elements']:
    t, g = el['tags'], el.get('geometry') or []
    if len(g) < 2: continue
    ls = LineString([M(p['lon'], p['lat']) for p in g])
    if ls.intersection(river).length < 15: continue
    rail = 'railway' in t and t['railway'] in ('rail', 'subway', 'light_rail')
    if rail:
        c = ls.intersection(river).centroid; d, name = min((c.distance(Point(M(*p))), n) for p, n in RAILNAME)
        if d > 150: continue
    elif t.get('highway'):
        name = t.get('bridge:name') or t.get('name') or ''
        if 'Bridge' not in name or name == 'Bridge': continue
    else: continue
    G.setdefault(name, []).append((ls, rail, t.get('highway') in FOOT))
out = []
for name, W in sorted(G.items()):
    rail = W[0][1]; road = [w[0] for w in W if not w[2]] or [w[0] for w in W]
    if not any(not w[2] for w in W) and name not in WIDTH: continue   # (a footbridge beside a railway's)
    # its centreline: all its lines' points over the river and its banks, along their common axis, the middle of each 8 m
    near = river.buffer(45); S = [l.interpolate(d) for l in road for d in np.arange(0, l.length, 3)] + [Point(l.coords[-1]) for l in road]
    S = np.array([(q.x, q.y) for q in S if near.contains(q)]); wetS = np.array([river.contains(Point(q)) for q in S])
    if wetS.sum() < 10: print('  short', name); continue
    c0 = S[wetS].mean(axis=0); ux = np.linalg.svd(S[wetS] - c0, full_matrices=False)[2][0]; s_, o_ = (S - c0) @ ux, (S - c0) @ np.array([-ux[1], ux[0]])
    bins = {}
    for v, q in zip(s_, o_): bins.setdefault(int(v // 8), []).append(q)
    main = LineString([tuple(c0 + ux * (k * 8 + 4) + np.array([-ux[1], ux[0]]) * (min(v) + max(v)) / 2) for k, v in sorted(bins.items())]).simplify(1.5)
    L = road
    w = WIDTH.get(name, 12 if rail else 14); deck = 10.0 if rail else 9.0
    wet = [main.project(Point(p)) for s_ in getattr(main.intersection(river), 'geoms', [main.intersection(river)]) if s_.geom_type == 'LineString' for p in (s_.coords[0], s_.coords[-1])]
    s0, s1 = min(wet), max(wet); a0, a1 = max(0, s0 - 45), min(main.length, s1 + 45); n = max(6, round((a1 - a0) / 9)); pts = []
    at = lambda s_: ll(*main.interpolate(s_).coords[0])
    for i in range(n + 1):
        s_ = a0 + (a1 - a0) * i / n; f = min(1, (s_ - a0) / max(1, s0 - a0), (a1 - s_) / max(1, a1 - s1)); pts.append(at(s_) + [None if i in (0, n) else round(6 + (deck - 6) * max(0, f), 1)])
    p0, p1 = main.interpolate(s0).coords[0], main.interpolate(s1).coords[0]
    az = round((math.degrees(math.atan2(p1[0] - p0[0], p1[1] - p0[1]))) % 360, 1)   # (the way it runs)
    foot = name == 'Millennium Bridge'; depth = 1.0 if foot else 2.2
    B = {'name': name if not rail or 'Railway' in name else name.replace('Bridge', 'Railway Bridge'), 'short': name,   # (bridges3d.js: 'rail' in a name keeps the cars off)
         'kind': 'girder', 'color': COLOR.get(name, 0x7d7a74 if rail else 0xb8b2a4), 'w': w, 'depth': depth, 'pts': pts, 'piers': [], 'towers': [], 'cables': [], 'truss': [], 'blocks': []}
    side = lambda s_, k: ll(*(lambda c: (c.x + math.cos(math.radians(az)) * k, c.y - math.sin(math.radians(az)) * k))(main.interpolate(s_)))
    def cable(A, za, C, zc, sag):   # from A up at za to C at zc, sagging to `sag` between (None: a straight-ish side span)
        for k in (-w / 2, w / 2):
            K = []
            for i in range(17):
                f = i / 16; h = (sag + (za - sag) * (2 * f - 1) ** 2) if sag is not None else za + (zc - za) * f - 4 * 2.2 * f * (1 - f); K.append(side(A + (C - A) * f, k) + [round(h, 1), deck])
            B['cables'].append(K)
    c = (s0 + s1) / 2
    if name in SUSP:
        span, top = SUSP[name]; t0, t1 = c - span / 2, c + span / 2; B['kind'] = 'suspension'; B['cable_r'] = 0.35
        B['towers'] = [dict(zip(('lon', 'lat'), at(s_)), top=top, az=az, kind='portal', w=w, deck=deck) for s_ in (t0, t1)]
        cable(t0, top - 1, t1, top - 1, deck + 2); cable(t0, top - 1, max(a0, s0 - 5), deck + 1, None); cable(t1, top - 1, min(a1, s1 + 5), deck + 1, None)
    elif name == 'Tower Bridge':   # (its towers, OpenStreetMap's: 0.0756 W and 0.07513 W)
        T = sorted(main.project(Point(M(*p))) for p in ((-0.0756, 51.50518), (-0.07514, 51.50585))); B['cable_r'] = 0.6
        cable(T[0] - 9, 40, max(a0, s0 - 5), deck + 3, None); cable(T[1] + 9, 40, min(a1, s1 + 5), deck + 3, None)
    else:
        k = max(2, round((s1 - s0) / (110 if foot else 52)))
        B['piers'] = [at(s0 + (s1 - s0) * i / k) + [round(deck - depth, 1), az] for i in range(1, k)]
    out.append(B); print(f'{name}: {round(s1 - s0)} m over the water, {w} wide, {len(L)} lines, az {az}')
json.dump({'made': time.strftime('%Y-%m-%d'), 'credit': 'Bridges © OpenStreetMap contributors', 'bridges': out}, open(os.path.join(ROOT, 'www/data/bridges/london.json'), 'w'), separators=(',', ':'))
print(len(out), 'bridges')
