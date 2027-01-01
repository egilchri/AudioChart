# Phillips Exeter Academy's grounds: www/data/landmarks/exeter.json, for www/js/exetercampus3d.js.
#
#   python exeter.py <osm.json>      (Overpass's `out geom` of the ways and nodes round the campus; after design/streets/build_streets.py exeter; safe to run again)
#
# Walks, steps, lawns, playing fields, courts, the track, benches, lamps and fences are where OpenStreetMap has them; a walk's width is
# by its kind, not surveyed. Sidewalks along a street are the street's own (streets3d.js), so they're left out here.
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'www', 'data')
E = json.load(open(sys.argv[1]))['elements']
BOX = (-70.9545, 42.9735, -70.9385, 42.9832)
O = (-70.9505, 42.9795); mx = 111320 * math.cos(math.radians(O[1])); my = 111120.0
XY = lambda p: np.array([(p[0] - O[0]) * mx, (p[1] - O[1]) * my])
LL = lambda q: [round(float(O[0] + q[0] / mx), 6), round(float(O[1] + q[1] / my), 6)]
inbox = lambda p: BOX[0] < p[0] < BOX[2] and BOX[1] < p[1] < BOX[3]
def simplify(q, tol=0.12):   # Douglas-Peucker
    if len(q) < 3: return q
    a, b = q[0], q[-1]; v = b - a; L = np.hypot(*v)
    d = [abs(v[0] * (p - a)[1] - v[1] * (p - a)[0]) / L if L > 1e-6 else np.hypot(*(p - a)) for p in q[1:-1]]; i = int(np.argmax(d))
    return [a, b] if d[i] < tol else simplify(q[:i + 2], tol)[:-1] + simplify(q[i + 1:], tol)
ST = json.load(open(os.path.join(D, 'streets', 'exeter.json')))
roads = []
for w in ST['ways']:
    h = w['w'] / 2 + (w.get('k', 4.2) if w.get('sw') else 0.3); P = [XY(p) for p in w['p']]; roads += [(*a, *b, h) for a, b in zip(P, P[1:])]
roads = np.array(roads)
def onroad(p):
    a, b = roads[:, :2], roads[:, 2:4]; d = b - a; t = np.clip(((p - a) * d).sum(1) / np.maximum((d * d).sum(1), 1e-9), 0, 1); return bool((np.hypot(*(a + d * t[:, None] - p).T) < roads[:, 4]).any())
KIND = {'asphalt': 'a', 'concrete': 'c', 'paving_stones': 'p', 'brick': 'p', 'sett': 'p', 'stone': 's', 'rock': 's', 'paved': 'a', 'fine_gravel': 'g', 'gravel': 'g', 'compacted': 'g', 'ground': 'g', 'wood': 'w'}
out = {k: [] for k in ('paths', 'steps', 'lawns', 'pitches', 'beds', 'hedges', 'fences', 'walls', 'benches', 'lamps', 'trees', 'seats')}
for e in E:
    t = e.get('tags', {}); hw = t.get('highway')
    if e['type'] == 'node':
        p = (e['lon'], e['lat'])
        if not inbox(p): continue
        if t.get('amenity') == 'bench': out['benches'].append(LL(XY(p)) + ([float(t['direction'])] if t.get('direction', '').replace('.', '').isdigit() else []))
        elif hw == 'street_lamp': out['lamps'].append(LL(XY(p)))
        elif t.get('natural') == 'tree': out['trees'].append(LL(XY(p)) + [1 if t.get('leaf_type') == 'needleleaved' else 0])
        continue
    if e['type'] != 'way' or not e.get('geometry'): continue
    g = [(p['lon'], p['lat']) for p in e['geometry']]; c = np.mean(g, 0)
    if not inbox(c): continue
    q = [XY(p) for p in g]; closed = g[0] == g[-1] and len(g) > 3
    if hw in ('footway', 'path', 'pedestrian', 'cycleway', 'steps'):
        if t.get('footway') in ('sidewalk', 'crossing', 'access_aisle') or t.get('surface') == 'grass' or t.get('bridge') not in (None, 'no') or t.get('indoor') == 'yes' or t.get('tunnel') not in (None, 'no') or t.get('area') == 'yes': continue
        k = KIND.get(t.get('surface'), 'a')
        if hw == 'steps': out['steps'].append({'p': [LL(a) for a in simplify(q)], 'up': 0 if t.get('incline') == 'down' else 1, **({'n': int(t['step_count'])} if t.get('step_count', '').isdigit() else {})}); continue
        try: w = float(t.get('width', '0'))
        except ValueError: w = 0
        w = w if 1 <= w <= 6 else 1.5 if hw == 'path' else 2.0
        run, runs = [], []   # (cut where it runs over a street or its sidewalk)
        for a, b in zip(q, q[1:]):
            n = max(1, int(np.hypot(*(b - a)) / 1.0))
            for i in range(n):
                p = a + (b - a) * i / n
                if onroad(p): runs.append(run); run = []
                else: run.append(p)
        if not onroad(q[-1]): run.append(q[-1])
        runs.append(run)
        for r in runs:
            if len(r) > 2: out['paths'].append({'p': [LL(a) for a in simplify(r)], 'w': w, 'k': k})
    elif closed and t.get('leisure') == 'pitch': out['pitches'].append({'p': [LL(a) for a in simplify(q)[:-1]], 's': t.get('sport', '').split(';')[0]})
    elif closed and t.get('leisure') == 'bleachers': out['seats'].append([LL(a) for a in simplify(q)[:-1]])
    elif closed and (t.get('landuse') == 'grass' or t.get('leisure') in ('park',)): out['lawns'].append([LL(a) for a in simplify(q, .2)[:-1]])
    elif closed and (t.get('landuse') == 'flowerbed' or t.get('natural') == 'shrubbery' or t.get('leisure') == 'garden'): out['beds'].append({'p': [LL(a) for a in simplify(q)[:-1]], 'k': 's' if t.get('natural') else 'f'})
    elif t.get('barrier') == 'hedge': out['hedges'].append([LL(a) for a in simplify(q)])
    elif t.get('barrier') in ('fence', 'guard_rail'): out['fences'].append({'p': [LL(a) for a in simplify(q)], 'k': t.get('fence_type', ''), 'h': t.get('height', ''), 'm': t.get('material', '')})
    elif t.get('barrier') in ('wall', 'retaining_wall'): out['walls'].append({'p': [LL(a) for a in simplify(q)], 'k': t['barrier'][:1], 'h': t.get('height', ''), 'm': t.get('material', '')})
for e in E:   # the running track, a ring of ways
    if e['type'] == 'relation' and 'members' in e and e.get('tags', {}).get('leisure') == 'track': out['track'] = {r: [[LL(XY((p['lon'], p['lat']))) for p in m['geometry']] for m in e['members'] if m.get('role') == r and m.get('geometry')] for r in ('outer', 'inner')}
# lawn the map leaves out, by eye from the summer photo (USDA NAIP), and what the photo has of the ball fields: home plate, second base, how long a side
out['lawns'].insert(0, [[-70.9507892,42.9806841],[-70.9505314,42.98077],[-70.9502613,42.9808604],[-70.9502244,42.9809056],[-70.9502981,42.9810142],[-70.9501999,42.9810775],[-70.9502858,42.9812131],[-70.9503104,42.9812855],[-70.95047,42.9812583],[-70.9506542,42.981394],[-70.9511085,42.9812312],[-70.9511699,42.9811769],[-70.9511085,42.9810775],[-70.9510103,42.9809689],[-70.9508752,42.9808061],[-70.9508138,42.9807067]])   # (the quad between Phillips and Langdell Halls, whole: the map's lawns leave gaps at its crossings)
out['lawns'] += [[[-70.9508,42.98115],[-70.9506,42.9813],[-70.9504,42.98128],[-70.95005,42.98105],[-70.9501,42.9809],[-70.95045,42.98085],[-70.95055,42.98095]],[[-70.95095,42.98142],[-70.9505,42.9816],[-70.95015,42.98168],[-70.95003,42.98152],[-70.95045,42.98137],[-70.95065,42.98142]],[[-70.94985,42.9812],[-70.94965,42.98105],[-70.9496,42.98092],[-70.94995,42.98085],[-70.95,42.98098]],[[-70.95248,42.9814],[-70.95165,42.98145],[-70.9514,42.9813],[-70.9518,42.98118],[-70.9524,42.981]],[[-70.95015,42.98055],[-70.9496,42.9805],[-70.94965,42.98015],[-70.95,42.98005],[-70.95015,42.9803]],[[-70.9529,42.9806],[-70.9526,42.98045],[-70.95235,42.9801],[-70.9526,42.9801],[-70.95285,42.9804]],[[-70.9529,42.97995],[-70.9524,42.97985],[-70.952,42.97975],[-70.9522,42.97965],[-70.9528,42.9797]],[[-70.95165,42.97945],[-70.95135,42.9796],[-70.95135,42.9793],[-70.9517,42.97905],[-70.9519,42.97915]],[[-70.953,42.979],[-70.9525,42.979],[-70.9524,42.9787],[-70.9527,42.9785],[-70.953,42.9786]],[[-70.94965,42.9792],[-70.94925,42.979],[-70.949,42.9785],[-70.9492,42.9783],[-70.94975,42.9784],[-70.9498,42.9787]],[[-70.9495,42.97765],[-70.9488,42.97785],[-70.9484,42.97755],[-70.94865,42.9773],[-70.949,42.9772],[-70.9492,42.9773]],[[-70.9486,42.97795],[-70.9483,42.9778],[-70.9482,42.9776],[-70.94835,42.97752]],[[-70.95,42.9776],[-70.9496,42.9776],[-70.9492,42.9772],[-70.9496,42.977],[-70.9499,42.9769]],[[-70.9482,42.9775],[-70.9477,42.9774],[-70.9474,42.977],[-70.9469,42.9765],[-70.9474,42.97635],[-70.9478,42.9765],[-70.9482,42.9768],[-70.9484,42.977]],[[-70.9489,42.977],[-70.9485,42.9771],[-70.9479,42.9765],[-70.9485,42.9764],[-70.9489,42.9767]],[[-70.9509,42.979],[-70.9505,42.979],[-70.9505,42.9786],[-70.9508,42.9784],[-70.9512,42.9787]]]
out['diamonds'] = [{"h":[-70.9459306,42.9754744],"s":[-70.9459819,42.9758143],"b":27.4},{"h":[-70.9438294,42.9760005],"s":[-70.9438806,42.9762293],"b":18.3},{"h":[-70.9399173,42.9774865],"s":[-70.940317,42.977664],"b":27.4}]
out = {'credit': 'Campus walks, lawns and playing fields © OpenStreetMap contributors (ODbL)', **out}
f = os.path.join(D, 'landmarks', 'exeter.json'); json.dump(out, open(f, 'w'), separators=(',', ':'))
print({k: len(v) for k, v in out.items() if k != 'credit'}, round(os.path.getsize(f) / 1024), 'KB')
import collections; print(collections.Counter((x['k'], x['h'], x['m']) for x in out['fences'] + out['walls']).most_common(14)); print(collections.Counter(x['s'] for x in out['pitches']))
