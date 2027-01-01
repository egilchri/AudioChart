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
out = {'credit': 'Campus walks, lawns and playing fields © OpenStreetMap contributors (ODbL)', **out}
f = os.path.join(D, 'landmarks', 'exeter.json'); json.dump(out, open(f, 'w'), separators=(',', ':'))
print({k: len(v) for k, v in out.items() if k != 'credit'}, round(os.path.getsize(f) / 1024), 'KB')
import collections; print(collections.Counter((x['k'], x['h'], x['m']) for x in out['fences'] + out['walls']).most_common(14)); print(collections.Counter(x['s'] for x in out['pitches']))
