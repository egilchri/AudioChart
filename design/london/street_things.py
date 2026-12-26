# What stands on London's streets (v1366): run after fit_streets.py, on the tiles as they are.
#   python3 street_things.py trees.csv cross.json shops.json bus.json
# trees.csv: the GLA's "Public Realm Trees" list, Nov 2025 (data.london.gov.uk/dataset/2r45m, OGL v3; no boroughs but those
#   that sent one: Camden, Islington, Hackney are nearly empty). The rest is OpenStreetMap by Overpass, bbox 51.455,-0.26,51.523,0.08:
#   cross: node[highway=crossing]; shops: node[shop] and pubs, cafés, banks...; bus: ways with busway / lanes:psv / bus:lanes tags.
# www/data/streets/ldn-*.json: `trees` [lon, lat, kind, height dm, ...] flat, from the corner `o`, in millionths of a degree (kinds:
#   sfstreets3d.js); a way's `x` crossings [[metres along, 1 a zebra | 2 at signals]], `bl` bus lane: 1 its left, 2 its right, 3 both.
# www/data/buildings/ldn-*.json: `w` 3, a shopfront, where a shop is on the map, not all along every main road.
import csv, glob, json, math, os, re, sys, collections
import numpy as np, shapely
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'www', 'data')
KX, KY = 69290, 111260; xy = lambda p: (p[0] * KX, (p[1] - 51.5) * KY)
load = lambda f: json.load(open(f))['elements']
def save(f, t): u = '\\u' in open(f).read(); json.dump(t, open(f, 'w'), separators=(',', ':'), ensure_ascii=u)
BF = sorted(glob.glob(f'{D}/buildings/ldn-*.json')); SF = [f.replace('buildings', 'streets') for f in BF]
BT = [json.load(open(f)) for f in BF]; ST = [json.load(open(f)) for f in SF]
box = [t['bbox'] if 'bbox' in t else None for t in BT]
B = [b for t in BT for b in t['buildings'] if b.get('p') and len(b['p']) > 2 and not b.get('mh')]
BG = np.array([shapely.make_valid(shapely.Polygon([xy(p) for p in b['p']])) for b in B]); BTREE = shapely.STRtree(BG)
W = [(k, r) for k, t in enumerate(ST) for r in t['ways']]
for t in ST: t.pop('trees', None); t.pop('o', None)
for _, r in W: r.pop('x', None); r.pop('bl', None)
LN = np.array([shapely.LineString([xy(p) for p in r['p']]) for _, r in W]); svc = np.array([r['c'] in ('ser', 'mot') or 'g' in r for _, r in W]); LT = shapely.STRtree(LN)
wide = np.array([r['w'] / 2 for _, r in W])

# crossings
n = collections.Counter()
for e in load(sys.argv[2]):
    t = e['tags']; ref, mk, c = t.get('crossing_ref', ''), t.get('crossing:markings', ''), t.get('crossing', '')
    k = 1 if 'zebra' in ref or 'zebra' in mk or c == 'zebra' else 2 if c == 'traffic_signals' or ref in ('pelican', 'puffin', 'toucan', 'pegasus') or t.get('crossing:signals') == 'yes' else 0
    if not k: continue
    p = shapely.Point(*xy((e['lon'], e['lat'])))
    for i in LT.query(p, predicate='dwithin', distance=1.5):
        if svc[i]: continue
        r = W[i][1]; s = LN[i].project(p); L = LN[i].length; X = r.setdefault('x', [])
        if 3 < s < L - 3 and all(abs(s - a) > 5 for a, _ in X): X.append([round(s, 1), k]); n[k] += 1
for _, r in W:
    if 'x' in r: r['x'].sort(); r['x'] or r.pop('x')
print('zebras', n[1], 'at signals', n[2])

# bus lanes: which side, going the way the mappers drew it; then laid against our own ways, whichever way those run
hit = collections.defaultdict(lambda: [0.0, 0.0]); lane = lambda v: v in ('lane', 'opposite_lane')
def lanes(v): return any('designated' in q for q in (v or '').split('|'))
for e in load(sys.argv[4]):
    t = e['tags']; one = t.get('oneway') == 'yes' or t.get('junction') == 'roundabout'; num = lambda k: t.get(k, '0') not in ('0', '')
    l = lane(t.get('busway:left')) or lane(t.get('busway:both')) or lane(t.get('busway')) or num('lanes:psv:forward') or num('lanes:bus:forward') or lanes(t.get('bus:lanes:forward')) or one and (num('lanes:psv') or num('lanes:bus') or lanes(t.get('bus:lanes')))
    r = lane(t.get('busway:right')) or lane(t.get('busway:both')) or lane(t.get('busway')) and not one or num('lanes:psv:backward') or num('lanes:bus:backward') or lanes(t.get('bus:lanes:backward'))
    if not (l or r): continue
    q = [xy((g['lon'], g['lat'])) for g in e['geometry']]
    for a, b in zip(q, q[1:]):
        m = shapely.Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); d = math.dist(a, b)
        best = min((i for i in LT.query(m, predicate='dwithin', distance=2.5) if not svc[i]), key=lambda i: LN[i].distance(m), default=None)
        if best is None or d < .5: continue
        s = LN[best].project(m); u, v = LN[best].interpolate(max(0, s - 2)), LN[best].interpolate(s + 2); c = ((v.x - u.x) * (b[0] - a[0]) + (v.y - u.y) * (b[1] - a[1])) / d / (u.distance(v) or 1)
        if abs(c) < .8: continue
        if l: hit[best][0 if c > 0 else 1] += d
        if r: hit[best][1 if c > 0 else 0] += d
nb = 0
for i, h in hit.items():
    v = sum(1 << s for s in (0, 1) if h[s] > .5 * LN[i].length)
    if v and wide[i] > 3.2: W[i][1]['bl'] = v; nb += 1
print('bus lanes on', nb, 'ways')

# shops: the street front nearest to each, and only as many metres of it as there are shops for
front = collections.Counter(); edges = [[xy(p) for p in b['p']] for b in B]
pts = [xy((e['lon'], e['lat'])) for e in load(sys.argv[3])]
a, j = BTREE.query(shapely.points(pts), predicate='dwithin', distance=3.0); best = {}
for q, i in zip(a, j):
    d = shapely.distance(BG[i], shapely.Point(pts[q]))
    if q not in best or d < best[q][0]: best[q] = (d, i)
for q, (_, i) in best.items():
    w, P = B[i].get('w', ''), edges[i]; c = [(shapely.LineString([P[k], P[(k + 1) % len(P)]]).distance(shapely.Point(pts[q])), k) for k in range(len(P)) if k < len(w) and w[k] in '13' and math.dist(P[k], P[(k + 1) % len(P)]) > 3]
    if c: front[(i, min(c)[1])] += 1
ns = 0; SP = shapely.STRtree(shapely.points(pts)); MAIN = shapely.STRtree([LN[i] for i, (_, r) in enumerate(W) if r.get('m')])
def row(p, q):   # on a main road with two shops or more within 14 m: taken for one of the row (a guess: a shop mapped as a building isn't in the list)
    l = shapely.LineString([p, q]); return len(SP.query(l, predicate='dwithin', distance=14)) > 1 and len(MAIN.query(l.centroid, predicate='dwithin', distance=18)) > 0
for i, b in enumerate(B):
    if 'w' not in b: continue
    P = edges[i]; o = ''
    for k, v in enumerate(b['w']):
        if v in '13': q = P[(k + 1) % len(P)]; L = math.dist(P[k], q); v = '3' if front[(i, k)] and front[(i, k)] * 8 >= .35 * L or 3 < L < 40 and row(P[k], q) else '1'; ns += v == '3'
        o += v
    b['w'] = o
print(len(best), 'shops in', len({i for _, i in best.values()}), 'buildings;', ns, 'shopfronts')

# the street trees: the list's own places, but never in the roadway or a house, nor wider than the room there is
TALL = {'Platanus', 'Populus', 'Aesculus', 'Fraxinus', 'Quercus', 'Ailanthus', 'Ulmus', 'Tilia', 'Robinia', 'Fagus', 'Juglans', 'Salix'}
SMALL = {'Prunus', 'Malus', 'Crataegus', 'Sorbus', 'Amelanchier', 'Lagerstroemia', 'Cercis', 'Photinia', 'Magnolia', 'Cotoneaster', 'Pyrus'}
CON = {'Cupressus', 'Pinus', 'Taxus', 'Chamaecyparis', 'Picea', 'Cedrus', 'Metasequoia', 'Taxodium', 'Thuja', 'Cupressocyparis', 'Larix', 'Abies', 'Sequoia', 'Sequoiadendron', 'Juniperus'}
def hgt(v):
    q = [float(x) for x in re.findall(r'[\d.]+', v or '')]; return (sum(q) / len(q) * (.75 if '<' in v else 1)) if q else None
R = []; seen = set()
for r in csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')):
    try: lo, la = float(r['lon']), float(r['lat'])
    except ValueError: continue
    if 51.455 < la < 51.523 and -.26 < lo < .08: R.append((lo, la, r['taxon_genus'], hgt(r['height_m'])))
P = np.array([xy(r[:2]) for r in R]); G = shapely.points(P); keep = np.flatnonzero(~svc)
LK = shapely.STRtree(LN[keep]); near, dist = LK.query_nearest(G, max_distance=22, return_distance=True, all_matches=False); print(len(R), 'trees listed,', near.shape[1], 'by a street')
T = [[] for _ in ST]; moved = nt = 0
for q, i, d in zip(near[0], keep[near[1]], dist):
    k, r = W[i]; hw = wide[i]
    if d > hw + 7: continue   # (a garden's or a park's: the photo's trees are there)
    x, y = P[q]
    if d < hw + .55:   # (in our roadway: out to its kerb)
        c = LN[i].interpolate(LN[i].project(G[q])); f = max(d, .01); ux, uy = (x - c.x) / f, (y - c.y) / f
        if d < .3 or d < hw - 2.5: continue
        x, y = c.x + ux * (hw + .7), c.y + uy * (hw + .7); moved += 1
    p = shapely.Point(x, y); cell = (round(x / 2.5), round(y / 2.5))
    if cell in seen: continue
    o = BTREE.query(p, predicate='dwithin', distance=8); wall = min((shapely.distance(BG[j], p) for j in o), default=9)
    if wall < .7 or any(d2 < hw2 + .3 for j in LK.query(p, predicate='dwithin', distance=6) for d2, hw2 in [(LN[keep[j]].distance(p), wide[keep[j]])]): continue
    g, h = R[q][2:]; kind = 3 if g in CON else 1 if g in TALL else 4 if g in SMALL else 0; h = h or {0: 7, 1: 11, 3: 7, 4: 5.5}[kind]
    h = min(max(h, 2.8), 18, (wall + 1.6) / .33); seen.add(cell); lo, la = x / KX, y / KY + 51.5
    if 'o' not in ST[k]: ST[k]['o'] = [round(min(p[0] for r in ST[k]['ways'] for p in r['p']), 4), round(min(p[1] for r in ST[k]['ways'] for p in r['p']), 4)]
    w, s = ST[k]['o']; T[k] += [round((lo - w) * 1e6), round((la - s) * 1e6), kind, round(h * 10)]; nt += 1
for t, l in zip(ST, T):
    if l: t['trees'] = l
    t['credit'] = 'Streets © OpenStreetMap contributors (ODbL); street trees: Greater London Authority (OGL v3)'
print(nt, 'planted,', moved, 'moved to the kerb;', [len(l) // 4 for l in T])
for f, t in zip(BF + SF, BT + ST): save(f, t)
