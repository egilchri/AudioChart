# London's streets and house walls (the "mowing the lawn" round, after San Francisco's: design/sf/build_sf_streets.py and
# house_walls.py). Works on the tiles as they are, no download: run after build_osm_buildings.py, tag_landmarks.py and
# ../streets/build_streets.py (STYLE=uk).      python3 fit_streets.py            (needs numpy, shapely)
#
# www/data/streets/ldn-*.json, way by way:
#   w      the roadway, fitted between the walls either side
#   gl gr  metres from the kerb to the houses, on its left and right going along (left out: nothing within 22 m)
#   pk     cars parked: 2 along both kerbs, 1 along the left only (ours: where a side street has the width for them)
#   nw     1: no buildings by it (a park's road): no pavements, nobody parked
#   m      1: a main road (its houses have shops below, a guess unless OpenStreetMap's shops are given)
#   ct     1: the centre or Canary Wharf: paved to the walls, no front gardens
#   g      1: not drawn: past the last of the houses we have (build_osm_buildings.py's boxes), where a residential street stands bare
#   c      a trunk road between houses is a street ('pri'), not an expressway
# www/data/buildings/ldn-*.json, building by building:
#   w      one letter for each side of its outline p: 0 a yard, 1 a street, 2 a neighbour, 3 a main road
#   wc     only where build_osm_buildings.py guessed a stock brick: the district's own (stucco in Belgravia, Pimlico,
#          Kensington, Bayswater and Notting Hill; redder and sootier brick elsewhere). Still a guess, house by house
import glob, hashlib, json, math, os
import numpy as np, shapely
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'www', 'data')
KX, KY = 69290, 111260; xy = lambda p: (p[0] * KX, (p[1] - 51.5) * KY)
BF = sorted(glob.glob(f'{D}/buildings/ldn-*.json')); BT = [json.load(open(f)) for f in BF]
B, G = [], []
for t in BT:
    for b in t['buildings']:
        b.pop('w', None)
        if b.get('p') and len(b['p']) > 2 and not b.get('mh'): B.append(b); G.append(shapely.make_valid(shapely.Polygon([xy(p) for p in b['p']])))
P = np.array(G); T = shapely.STRtree(P); area = shapely.area(P)
SF = [f.replace('buildings', 'streets') for f in BF]; ST = [json.load(open(f)) for f in SF]
ways = [r for t in ST for r in t['ways']]
for r in ways:
    r['w0'] = r.get('w0', r['w']); r['c'] = r.pop('c0', r['c'])
    for k in ('gl', 'gr', 'pk', 'nw', 'm', 'ct', 'g'): r.pop(k, None)
# rays from the middle to the walls either side, 12 m apart along each street
o, e, who = [], [], []
for k, r in enumerate(ways):
    q = [xy(p) for p in r['p']]
    for a, b in zip(q, q[1:]):
        L = math.dist(a, b)
        if L < 3: continue
        n = (-(b[1] - a[1]) / L, (b[0] - a[0]) / L); m = max(1, int(L // 12))
        for i in range(m):
            f = (i + .5) / m; c = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
            for s in (1, -1): o.append(c); e.append((c[0] + n[0] * 26 * s, c[1] + n[1] * 26 * s)); who.append(k)   # (left, right)
o, e, who = map(np.array, (o, e, who)); dist = np.full(len(o), 99.0); small = area > 25
i, j = T.query(shapely.linestrings(np.stack([o, e], 1)), predicate='intersects'); ok = small[j]; i, j = i[ok], j[ok]
np.minimum.at(dist, i, shapely.distance(shapely.points(o[i]), P[j]))
gap = dist.reshape(-1, 2); own = who[::2]; cut = np.flatnonzero(np.diff(own)) + 1
rows = {int(w[0]): g for w, g in zip(np.split(own, cut), np.split(gap, cut))}
stat = dict(narrowed=0, parked=0, park=0, trunk=0)
for k, r in enumerate(ways):
    g = rows.get(k); w = r['w0']; svc = r['c'] == 'ser'
    if g is None: r['w'] = min(w, 4.5) if svc else w; continue
    has = g < 90; near = has.any(1).mean(); med = [float(np.median(g[has[:, s], s])) if has[:, s].mean() > .3 else 99 for s in (0, 1)]
    if r['c'] == 'tru' and near > .45: r['c0'], r['c'] = 'tru', 'pri'; stat['trunk'] += 1
    side = r['c'] in ('res', 'unc', 'liv'); room = 2 * min(med) if min(med) < 90 else 99; both = sum(med) if max(med) < 90 else room
    lim = min(both, room + 3) - (1 if svc else 3)   # (a metre and a half of pavement a side, at the least)
    if near < .12 and not svc: r['nw'] = 1; stat['park'] += 1
    elif side and near >= .3 and r['c'] != 'liv':
        if lim >= 8: w, r['pk'] = max(w if r.get('o') else 0, min(8.6, lim)), 2
        elif lim >= 5.6: w, r['pk'] = min(6.6, lim), 1
        if 'pk' in r: stat['parked'] += 1
    if w > lim: w = max(2.8, lim); stat['narrowed'] += 1
    if svc: w = min(w, 4.5)
    r['w'] = round(w, 1)
    if not svc and not r.get('nw'):
        for key, v in zip(('gl', 'gr'), med):
            if v < 23 + w / 2: r[key] = round(max(0, v - w / 2), 1)
    if r['c'] in ('pri', 'sec', 'ter') and near > .4: r['m'] = 1
    x, y = r['p'][len(r['p']) // 2]
    if -.158 < x < -.068 and 51.4975 < y or -.022 < x < -.009 and 51.499 < y < 51.508: r['ct'] = 1
# (the gaps in our houses: where homes' own streets have none near. A road is in one if most of such streets about it are bare)
WL = [shapely.LineString([xy(p) for p in r['p']]) for r in ways]; res = [k for k, r in enumerate(ways) if r['c'] in ('res', 'liv')]
q, _ = T.query(np.array(WL), predicate='dwithin', distance=60); bare = np.ones(len(ways), bool); bare[q] = False
RP = np.array([shapely.get_coordinates(WL[k].centroid)[0] for k in res]); RT = shapely.STRtree(shapely.points(RP)); rb = bare[res]
for k in np.flatnonzero(bare):
    n = RT.query(WL[k], predicate='dwithin', distance=250)
    if len(n) >= 3 and rb[n].mean() > .6 or ways[k]['c'] in ('res', 'liv') and len(n) and rb[n].mean() > .6: ways[k]['g'] = 1; ways[k].pop('pk', None); stat['bare'] = stat.get('bare', 0) + 1
# (the crossing streets' widths at each junction, as they are now)
at = {}
for r in ways:
    if r['c'] != 'ser':
        for p in r['p']: q = at.setdefault(tuple(p), {}); key = r.get('n') or id(r); q[key] = max(q.get(key, 0), r['w'])
for r in ways:
    if 'j' in r: r['j'] = [[i, max([v for k, v in at.get(tuple(r['p'][i]), {}).items() if k != (r.get('n') or id(r))] or [w])] for i, w in r['j']]
for r in ways:
    if r['w0'] == r['w']: del r['w0']
for f, t in zip(SF, ST): json.dump(t, open(f, 'w'), separators=(',', ':'), ensure_ascii='\\u' in open(f).read())
print(len(ways), 'roads', stat)
# the walls
seg, main = [], []
for r in ways:
    if r['c'] in ('mot',) or (r['c'] == 'ser' and not r.get('n')): continue
    q = [xy(p) for p in r['p']]
    for a, b in zip(q, q[1:]):
        L = math.dist(a, b); n = int(L // 60) + 1
        if L > .5:
            for k in range(n): f = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); seg.append((*f(k / n), *f((k + 1) / n))); main.append(bool(r.get('m')))
S = np.array(seg); main = np.array(main); SG = shapely.linestrings(S.reshape(-1, 2, 2)); STR = shapely.STRtree(SG); SA = np.arctan2(S[:, 3] - S[:, 1], S[:, 2] - S[:, 0])
own, mid, out, ang, Ln = [], [], [], [], []
for i, b in enumerate(B):
    q = [xy(p) for p in b['p']]; A = sum(a[0] * c[1] - c[0] * a[1] for a, c in zip(q, q[1:] + q[:1])); s = 1 if A > 0 else -1
    for a, c in zip(q, q[1:] + q[:1]):
        dx, dy = c[0] - a[0], c[1] - a[1]; l = math.hypot(dx, dy) or 1e-6
        own.append(i); mid.append(((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)); out.append((dy / l * s, -dx / l * s)); ang.append(math.atan2(dy, dx)); Ln.append(l)
own, mid, out, ang, Ln = map(np.array, (own, mid, out, ang, Ln)); kind = np.zeros(len(own), int)
a, b2 = T.query(shapely.points(mid + out * 1.2), predicate='intersects'); hh = np.array([b['e'] for b in B]); t = (own[a] != b2) & (hh[b2] > .6 * hh[own[a]]); blank = np.zeros(len(own), bool); blank[a[t]] = True
a, s = STR.query(shapely.points(mid), predicate='dwithin', distance=30.0)
c = shapely.get_coordinates(shapely.line_interpolate_point(SG[s], shapely.line_locate_point(SG[s], shapely.points(mid[a])))); v = c - mid[a]; d = np.hypot(*v.T) + 1e-6
ok = (np.abs(np.sin(ang[a] - SA[s])) < .45) & ((v * out[a]).sum(1) / d > .75) & ~blank[a] & (Ln[a] > 1.5)
a, s, c = a[ok], s[ok], c[ok]; ri, bi = T.query(shapely.linestrings(np.stack([mid[a] + out[a] * .6, c], 1)), predicate='intersects'); hit = np.zeros(len(a), bool); hit[ri[own[a][ri] != bi]] = True
a, s = a[~hit], s[~hit]; kind[a] = 1; kind[a[main[s]]] = 3; kind[blank] = 2
w = {}
for i, k in zip(own, kind): w.setdefault(int(i), []).append(str(k))
STOCK = {(182, 160, 118), (164, 140, 104), (146, 96, 76), (118, 84, 70)} | {tuple(json.loads(x)) for x in ()}
STUCCO = [(-.2000, 51.4870, -.1490, 51.5170, .62), (-.1500, 51.4865, -.1330, 51.4965, .72), (-.2170, 51.5060, -.1900, 51.5190, .5), (-.1580, 51.5160, -.1380, 51.5230, .3)]   # (Kensington, Bayswater; Pimlico and Belgravia; Notting Hill; Marylebone)
WHITE = [(228, 224, 212), (222, 214, 196), (232, 229, 222), (214, 206, 190)]; PASTEL = [(222, 196, 190), (190, 206, 214), (226, 214, 170), (196, 210, 188)]
YEL = [(158, 142, 114), (146, 129, 101), (134, 120, 99), (168, 150, 118)]; RED = [(144, 92, 74), (132, 80, 66), (120, 78, 66), (152, 104, 84)]
mine = {tuple(x) for x in WHITE + PASTEL + YEL + RED}
for i, b in enumerate(B):
    if i in w: b['w'] = ''.join(w[i])
    c = tuple(b['wc'])
    if (c in STOCK or c in mine) and not b.get('lm') and not b.get('cw'):
        x, y = np.mean(np.array(b['p']), 0); h = int(hashlib.md5(f"{round(x / .0011)},{round(y / .0007)}".encode()).hexdigest()[:8], 16) / 2**32; h2 = int(hashlib.md5(str(b['p'][0]).encode()).hexdigest()[:8], 16)   # (h: a street's own, so a terrace is built alike)
        z = next((q[4] for q in STUCCO if q[0] <= x < q[2] and q[1] <= y < q[3]), 0); red = .72 if b['s'] == 'gable' and (x < -.19 or y < 51.472 or x > .013) else .3
        if h < z and '1' in b.get('w', '') + ('1' if '3' in b.get('w', '') else ''): pal = PASTEL if z == .5 and h2 % 7 < 3 else WHITE
        else: pal = RED if (h * 7.3) % 1 < red else YEL
        b['wc'] = list(pal[h2 % len(pal)] if pal is PASTEL else pal[int(h * 977) % len(pal)])
# (in neighbourhood order, 350 m squares along a Z: terrain3d.js cuts a district's mesh in pieces, and those out of view aren't drawn)
def z(b):
    x, y = b['p'][0]; i, j = int((x + .4) * KX / 350), int((y - 51.4) * KY / 350); return sum((i >> k & 1) << 2 * k | (j >> k & 1) << 2 * k + 1 for k in range(9))
for t in BT: t['buildings'].sort(key=lambda b: z(b) if b.get('p') else -1)
for f, t in zip(BF, BT): json.dump(t, open(f, 'w'), separators=(',', ':'), ensure_ascii='\\u' in open(f).read())
print(len(B), 'buildings;', sum('1' in b.get('w', '') or '3' in b.get('w', '') for b in B), 'with a street front; walls:', np.bincount(kind))
