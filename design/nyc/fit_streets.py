# Manhattan's streets fitted to their buildings (the "mowing the lawn" pass), after design/streets/build_streets.py:
#   python3 fit_streets.py [--write] [nyc|bk|qn|nj ...]     (needs numpy, shapely; no downloads; nyc, Manhattan, if none is given)
# adds to each road of ../../www/data/streets/*.json, for nycstreets3d.js:
#   ap: [left, right] metres of paving past the sidewalk, out to the building fronts (measured, wall by wall)
#   pk: 1 where cars park along its kerbs (by its class and width: a guess)
#   bl: 1 a bus lane on its right, 2 on both sides (the avenues and streets that have them, by name: from memory, whole length)
# and "style": "nyc"
import glob, json, math, os, re, sys
import numpy as np, shapely
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'data'); KX, KY = 111320 * math.cos(math.radians(40.75)), 110540
xy = lambda p: ((p[0] + 73.97) * KX, (p[1] - 40.75) * KY)
AREA = {'nyc': r'nyc-', 'bk': r'bk-', 'qn': r'qn-', 'nj': r'(nj-|jc-|hoboken|jersey-city)'}; AREAS = [a for a in sys.argv[1:] if a in AREA] or ['nyc']
mine = lambda f: any(re.match(AREA[a], os.path.basename(f)) for a in AREAS)
# (how far a sidewalk is paved toward the fronts, metres: to the wall in Manhattan and the brownstone and factory districts; a house with a front garden keeps it)
PAVE = {'nj-fort-lee': 1.2, 'nj-weehawken': 2, 'bk-sunset-park': 2.5, 'qn-long-island-city': 4, 'jc-west': 3, 'bk-bed-stuy': 5, 'bk-downtown': 6}
P = [shapely.make_valid(shapely.Polygon([xy(q) for q in b['p']])) for f in filter(mine, glob.glob(f'{W}/buildings/*.json')) for b in json.load(open(f))['buildings'] if len(b.get('p') or []) > 2 and not b.get('mh')]
P = np.array(P); T = shapely.STRtree(P); BUS = re.compile(r'^(1st|2nd|5th|Madison|Lexington) Avenue$'); BUS2 = re.compile(r'^(East|West) (34|125)th Street$')
key = lambda w: (tuple(w['p'][0]), tuple(w['p'][-1]))
ELSE = {g: {key(w) for w in json.load(open(g))['ways']} for g in glob.glob(f'{W}/streets/*.json') if re.match(r'(nyc|bk|qn|jc|nj|hoboken|jersey)', os.path.basename(g))}
ALL = shapely.STRtree([shapely.Polygon([xy(q) for q in b['p']]) for g in glob.glob(f'{W}/buildings/*.json') if re.match(r'(nyc|bk|qn|jc|nj|hoboken|jersey)', os.path.basename(g)) for b in json.load(open(g))['buildings'] if len(b.get('p') or []) > 2]) if AREAS != ['nyc'] else None
def trim(w, box):
    """a street's end cut off where it runs on out of the district (box) over land with none of our buildings (Crown Heights', Bushwick's); None if that's all of it"""
    if w['c'] == 'mot' or w.get('b') or w.get('g'): return w
    P = w['p']; q = [xy(p) for p in P]; at = [0]
    for a, b in zip(q, q[1:]): at.append(at[-1] + math.dist(a, b))
    L = at[-1]; n = max(1, int(L // 10)); S = [L * i / n for i in range(n + 1)]; pts = []; k = 0
    for u in S:
        while k < len(P) - 2 and u > at[k + 1]: k += 1
        t = (u - at[k]) / ((at[k + 1] - at[k]) or 1); pts.append((P[k][0] + (P[k + 1][0] - P[k][0]) * t, P[k][1] + (P[k + 1][1] - P[k][1]) * t))
    out = [i for i, p in enumerate(pts) if not (box[0] <= p[0] <= box[2] and box[1] <= p[1] <= box[3])]
    if not out: return w
    ok = np.ones(len(pts), bool); g = shapely.points([xy(pts[i]) for i in out]); hit = np.zeros(len(out), bool); hit[ALL.query(g, predicate='dwithin', distance=60)[0]] = True; ok[out] = hit
    if not ok.any(): return None
    a, b = np.flatnonzero(ok)[[0, -1]]; a = 0 if S[a] < 60 else a; b = len(S) - 1 if L - S[b] < 60 else b
    if a == 0 and b == len(S) - 1: return w
    keep = [i for i in range(len(P)) if S[a] < at[i] < S[b] or (a == 0 and i == 0) or (b == len(S) - 1 and i == len(P) - 1)]
    head = [] if a == 0 else [[round(v, 6) for v in pts[a]]]; tail = [] if b == len(S) - 1 else [[round(v, 6) for v in pts[b]]]; at_ = {i: m + len(head) for m, i in enumerate(keep)}
    w['p'] = head + [P[i] for i in keep] + tail
    if 'j' in w: w['j'] = [[at_[i], v] for i, v in w['j'] if i in at_]
    return w if len(w['p']) > 1 else None
for f in sorted(filter(mine, glob.glob(f'{W}/streets/*.json'))):
    CAP = PAVE.get(os.path.basename(f)[:-5], 9)
    D = json.load(open(f)); o, r, who = [], [], []
    # a road of the next district's, across the river or the line (its own file has it), or a street of houses we don't have (the Bronx's), with no building of ours by it: left out
    own = shapely.STRtree([shapely.Polygon([xy(q) for q in b['p']]) for b in json.load(open(f"{W}/buildings/{os.path.basename(f)}"))['buildings'] if len(b.get('p') or []) > 2])
    near = lambda w: len(own.query(shapely.LineString([xy(q) for q in w['p']]), predicate='dwithin', distance=60)) > 0
    n0 = len(D['ways']); D['ways'] = [w for w in D['ways'] if len(w['p']) > 1 and (near(w) or not (w['c'] == 'res' or any(key(w) in s for g, s in ELSE.items() if os.path.basename(g) != os.path.basename(f) and (AREAS != ['nyc'] or not os.path.basename(g).startswith('nyc-')))))]; dropped = n0 - len(D['ways'])
    if ALL is not None:
        box = json.load(open(f"{W}/buildings/{os.path.basename(f)}"))['bbox']; n1 = len(D['ways']); m1 = sum(len(w['p']) for w in D['ways']); D['ways'] = [w for w in (trim(w, box) for w in D['ways']) if w]; print('  over the edge:', n1 - len(D['ways']), 'left out, points', m1, 'to', sum(len(w['p']) for w in D['ways']))
    for k, w in enumerate(D['ways']):
        for t in ('ap', 'pk', 'bl'): w.pop(t, None)
        if w['c'] in ('mot', 'ser', 'tru'): continue
        q = [xy(p) for p in w['p']]
        for a, b in zip(q, q[1:]):
            L = math.dist(a, b)
            if L < 4: continue
            n = ((b[1] - a[1]) / L, -(b[0] - a[0]) / L); m = max(1, int(L // 12))
            for i in range(m):
                c = (a[0] + (b[0] - a[0]) * (i + .5) / m, a[1] + (b[1] - a[1]) * (i + .5) / m)
                for s in (-1, 1): o.append(c); r.append((c[0] + n[0] * 32 * s, c[1] + n[1] * 32 * s)); who.append(k)
    o, r = np.array(o), np.array(r); G = np.full(len(o), 99.); i, j = T.query(shapely.linestrings(np.stack([o, r], 1)), predicate='intersects'); np.minimum.at(G, i, shapely.distance(shapely.points(o[i]), P[j]))
    # (nor past another roadway: a divided avenue's other half, a street alongside)
    RL, RW, RK = [], [], []
    for k, w in enumerate(D['ways']):
        if len(w['p']) > 1: RL.append(shapely.LineString([xy(p) for p in w['p']])); RW.append(w['w'] / 2); RK.append(k)
    RL, RW, RK = np.array(RL), np.array(RW), np.array(RK); nmz = [w.get('n') or f'#{k}' for k, w in enumerate(D['ways'])]; RD = np.full(len(o), 99.)
    st = o + (r - o) * (1.5 / 32); i, j = shapely.STRtree(RL).query(shapely.linestrings(np.stack([st, r], 1)), predicate='intersects'); d = shapely.distance(shapely.points(o[i]), shapely.intersection(shapely.linestrings(np.stack([st[i], r[i]], 1)), RL[j])) - RW[j]
    np.minimum.at(RD, i, d); G[RD < G] = 98.   # (98: no wall before the next road)
    S = {}
    for k, a, b in zip(who[::2], G[::2], G[1::2]): S.setdefault(k, []).append((a, b))
    na = np_ = nb = 0
    for k, g in S.items():
        w = D['ways'][k]; g = np.array(g); ap = []
        for s in (0, 1):
            h = g[g[:, s] < 90, s]; e = np.percentile(h, 65) - w['w'] / 2 - 4.2 if len(h) >= 0.45 * len(g) else 0; ap.append(round(float(min(e + .4, CAP)), 1) if e > .3 else 0)
        if any(ap): w['ap'] = ap; na += 1
        built = (g < 90).mean() > .25; nm = w.get('n', '')
        if built and w['w'] > 7.4 and w['c'] in ('pri', 'sec', 'ter', 'res', 'unc') and nm != 'FDR Drive': w['pk'] = 1; np_ += 1
        if AREAS == ['nyc'] and built and w['w'] > 9 and (BUS.match(nm) or BUS2.match(nm)): w['bl'] = 1 if w.get('o') else 2; nb += 1
    D['style'] = 'nyc'
    if AREAS != ['nyc']: D['cabs'] = 0.012   # (few yellow cabs park out here)
    print(os.path.basename(f), len(D['ways']), 'roads;', dropped, 'left out; paved out', na, 'parking', np_, 'bus lanes', nb)
    if '--write' in sys.argv: json.dump(D, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
