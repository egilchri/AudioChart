#!/usr/bin/env python3
"""Midtown's towers in their own shapes, in place of one plain block to each outline: the pieces OpenStreetMap's mappers drew them
in (building:part: each with its top, its underside, its roof, often its colour and what it's made of). Run last, after
tag_landmarks.py and tower_walls.py. The blocks replaced are kept in midtown_plain.json, so it can be run again.
  curl -A birdseye-build --data-urlencode 'data=[out:json][timeout:90];wr["building:part"](40.7445,-74.0065,40.7735,-73.9605);out geom;' https://overpass-api.de/api/interpreter -o parts.json
  tower_parts.py parts.json
A tower is replaced only where its pieces cover most of its outline and reach its measured height (or pass it: a spire, a mast).
A piece with no colour of its own keeps the wall its block had (tower_walls.py's: the usual one for its year). SHAPED are the ones
nobody has mapped in pieces: by eye, from photographs, to their published heights."""
import json, math, os, re, sys
from shapely.geometry import Point, Polygon, LineString
from shapely.geometry.polygon import orient
from shapely.ops import polygonize, unary_union
from shapely.strtree import STRtree
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '../../www/data/buildings'); PLAIN = os.path.join(H, 'midtown_plain.json')
FILES = ['nyc-midtown.json', 'nyc-chelsea-village.json']; LON, LAT = -73.98, 40.76; KX, KY = 111320 * math.cos(math.radians(LAT)), 111132
BOX = (-74.0065, 40.7445, -73.9605, 40.7735)
xy = lambda lo, la: ((lo - LON) * KX, (la - LAT) * KY); ll = lambda x, y: [round(LON + x / KX, 6), round(LAT + y / KY, 6)]
NAMED = dict(white=(228, 227, 221), brown=(124, 92, 72), lightbrown=(172, 142, 110), lightgrey=(198, 198, 196), lightgray=(198, 198, 196), grey=(142, 144, 146), gray=(142, 144, 146), darkgrey=(88, 92, 98), darkgray=(88, 92, 98), dimgray=(100, 104, 108),
  silver=(184, 190, 194), black=(62, 66, 72), yellow=(206, 184, 124), blue=(84, 112, 146), lightblue=(150, 178, 198), darkblue=(54, 70, 96), red=(150, 78, 62), darkred=(116, 52, 44), tan=(198, 174, 138), cream=(226, 216, 192), beige=(212, 200, 174),
  orange=(186, 122, 80), green=(94, 124, 108), darkgreen=(60, 84, 74), gold=(196, 166, 92), khaki=(184, 170, 128), maroon=(108, 50, 44), wheat=(218, 198, 160), sandybrown=(204, 164, 116), pink=(206, 172, 160))
def colour(v):
    v = (v or '').strip().lower().replace(' ', '').replace('_', ''); m = re.match(r'#([0-9a-f]{6}|[0-9a-f]{3})$', v)
    if m: h = m[1] if len(m[1]) == 6 else ''.join(c * 2 for c in m[1]); return [max(58, int(h[i:i + 2], 16)) for i in (0, 2, 4)]
    return list(NAMED[v]) if v in NAMED else None
def calm(c, k):   # no more colour in it than k of its brightness: mappers' greens and blues are a swatch's, not a wall's in daylight
    hi, lo = max(c), min(c); return c if hi - lo <= k * hi else [round(hi - (hi - v) * k * hi / (hi - lo)) for v in c]
def metres(v): m = re.match(r"\s*(-?\d*\.?\d+)\s*(m|ft|')?", v or ''); return float(m[1]) * (0.3048 if m[2] in ('ft', "'") else 1) if m else None
def polys(e):
    if e['type'] == 'way': g = [xy(p['lon'], p['lat']) for p in e.get('geometry') or []]; P = [Polygon(g)] if len(g) > 3 and g[0] == g[-1] else []
    else:
        ring = lambda r: list(polygonize(unary_union([LineString([xy(p['lon'], p['lat']) for p in m['geometry']]) for m in e.get('members', []) if m.get('role') == r and len(m.get('geometry') or []) > 1] or [LineString()])))
        o, i = ring('outer'), ring('inner'); P = [unary_union(o).difference(unary_union(i))] if o else []
    return [q for p in P for q in getattr(p.buffer(0), 'geoms', [p.buffer(0)]) if q.geom_type == 'Polygon' and q.area > 1]
def corners(p):   # in one ring, each courtyard joined on by a cut
    p = orient(p.simplify(0.12), 1); R = list(p.exterior.coords)[:-1]
    for h in p.interiors:
        if Polygon(h).area < 30: continue
        Q = list(h.coords)[:-1]; i, j = min(((i, j) for i in range(len(R)) for j in range(len(Q))), key=lambda k: math.dist(R[k[0]], Q[k[1]])); R = R[:i + 1] + Q[j:] + Q[:j + 1] + R[i:]
    return R
part = []
for e in json.load(open(sys.argv[1]))['elements']:
    t = e['tags']; h = metres(t.get('height')) or (metres(t.get('building:levels')) or 0) * 3.6; m = metres(t.get('min_height'))
    if m is None: m = (metres(t.get('building:min_level')) or 0) * 3.6
    if t['building:part'] in ('no', 'construction', 'balcony') or h <= m: continue
    for p in polys(e): part.append(dict(g=p, h=h, m=m, t=t, at=p.representative_point()))
tree = STRtree([q['at'] for q in part]); k = len(part)   # (a whole outline marked as a piece too, at its tallest height, would swallow the towers standing in it: the Deutsche Bank Center)
def whole(q): I = [part[int(i)] for i in tree.query(q['g']) if q['g'].contains(part[int(i)]['at'])]; I = [o for o in I if o is not q and o['g'].area < 0.97 * q['g'].area]; return q['t'].get('building', 'no') != 'no' and q['m'] == 0 and len(I) >= 2 and max(o['h'] for o in I) >= q['h'] * 0.9 and unary_union([o['g'] for o in I if o['m'] < 45]).intersection(q['g']).area > 0.75 * q['g'].area
part = [q for q in part if not whole(q)]; tree = STRtree([q['at'] for q in part]); print(k - len(part), 'outlines left out;', end=' '); print(len(part), 'pieces')
def piece(q, wc, cw, rc, g):   # → a tile's building
    t, p, h, m = q['t'], q['g'], q['h'], q['m']; shape = t.get('roof:shape'); rh = metres(t.get('roof:height')); C = corners(p); s, z = 'flat', None
    if rh is None: rh = {'pyramidal': 3, 'hipped': 3, 'gabled': 3, 'dome': math.sqrt(p.area / math.pi), 'round': 3, 'mansard': 3}.get(shape, 0)
    rh = max(0, min(rh, h - m)); simple = not p.interiors
    if rh > 0.4 and simple:
        if shape == 'dome': s = 'dome'
        elif shape == 'pyramidal' or shape == 'hipped' and p.area < 900: s = 'pyr'
        elif shape == 'skillion' and metres(t.get('roof:direction')) is not None:
            a = math.radians(metres(t['roof:direction'])); d = [x * math.sin(a) + y * math.cos(a) for x, y in C]; lo, hi = min(d), max(d); z = [round(h - rh * (v - lo) / max(0.1, hi - lo), 1) for v in d]
        elif shape in ('gabled', 'round', 'mansard') and m == 0 and p.area > 0.75 * p.minimum_rotated_rectangle.area: s = 'gable'
    mat = (t.get('building:material') or '').split(';')[0]; own = colour(t.get('building:colour'))
    glass = mat in ('glass', 'mirror') or (cw and mat in ('', 'metal') and not (own and min(own) > 205)); w = own or wc
    if mat == 'copper' and not own: w = [112, 152, 134]
    if glass and min(w) > 190: w = [round(v * 0.8) for v in w]   # (glass is never so pale as its frames)
    w = calm(w, 0.13 if w[1] > w[0] and w[1] >= w[2] else 0.24 if glass or w[1] > w[0] else 0.42); top = colour(t.get('roof:colour')); rc = calm(rc, 0.05)
    b = {'p': [ll(*c) for c in C], 'e': round(h - rh if s != 'flat' else h, 1), 'r': round(h, 1), 's': s, 'rc': w if z and rh > 10 else top and calm(top, 0.32 if s in ('pyr', 'dome') else 0.1) or (w if (z and rh > 10) or s in ('pyr', 'dome') else rc), 'wc': w, 'g': g, 'tw': 1, 'pt': 1}
    if m > 0: b['mh'] = round(m, 1)
    if z: b['z'] = z
    if glass: b['cw'] = 1
    if h - m < 2.6 or p.area < 16: b['nw'] = 1   # (a cornice, a mast: no windows)
    return b
# ── the ones with no pieces: shares of their own outline along and across it, by eye ──
def bars(P, spec):   # spec: (u0, u1, v0, v1, top[, sloping top at (u0v0, u1v0, u1v1, u0v1)]) in the frame of its smallest rectangle
    R = list(orient(P.minimum_rotated_rectangle, 1).exterior.coords)[:4]; k = max(range(4), key=lambda i: R[i][0] - R[i][1])   # (its south-east corner first)
    o, a, c = R[k], R[(k + 1) % 4], R[(k - 1) % 4]; at = lambda u, v: (o[0] + (a[0] - o[0]) * u + (c[0] - o[0]) * v, o[1] + (a[1] - o[1]) * u + (c[1] - o[1]) * v)
    return [dict(C=[at(s[0], s[2]), at(s[1], s[2]), at(s[1], s[3]), at(s[0], s[3])], h=max(s[5]) if len(s) > 5 else s[4], z=list(s[5]) if len(s) > 5 else None) for s in spec]
SHAPED = json.load(open(os.path.join(H, 'midtown_shaped.json'))) if os.path.exists(os.path.join(H, 'midtown_shaped.json')) else {}
KEEP = {"Saint Peter's Lutheran Church"}   # (its block's height is the tower's beside it: the pieces are right)
plain = json.load(open(PLAIN)) if os.path.exists(PLAIN) else {}; used = set(); total = [0, 0]; left = []; T = {}; ALL = []
for f in FILES:
    d = T[f] = json.load(open(os.path.join(D, f))); d['buildings'] = [b for b in d['buildings'] if not b.get('pt')] + plain.get(f, []); d['buildings'].sort(key=lambda b: json.dumps(b['p'])); plain[f] = []   # (always in the one order, so it comes out the same however often it's run)
    ALL += [(f, b, Polygon([xy(*p) for p in b['p']]).buffer(0)) for b in d['buildings']]
big = [(f, b, p) for f, b, p in ALL if not b.get('st') and BOX[0] < b['p'][0][0] < BOX[2] and BOX[1] < b['p'][0][1] < BOX[3]]
for f, b, p in sorted(big, key=lambda q: q[2].area):
    if b.get('lm') or p.area < 1: continue
    full = (b.get('full') or [b['r']])[-1]; IN = [int(i) for i in tree.query(p.buffer(0.5)) if int(i) not in used and p.buffer(0.5).contains(part[int(i)]['at'])]; Q = [part[i] for i in IN]
    if b.get('n') in SHAPED:
        S = SHAPED[b['n']]; new = []
        for q in bars(p, S['bars']):
            n = {'p': [ll(*c) for c in q['C']], 'e': q['h'], 'r': q['h'], 's': 'flat', 'rc': b['rc'], 'wc': S.get('wc', b['wc']), 'g': b['g'], 'tw': 1, 'pt': 1}
            if q['z']: n['z'] = q['z']; n['rc'] = n['wc']
            if S.get('cw', 1): n['cw'] = 1
            new.append(n)
    else:
        if not Q: continue
        top = max(q['h'] for q in Q)
        cov = unary_union([q['g'] for q in Q if q['m'] < 45]).intersection(p).area / p.area
        near = abs(top - full) < full * 0.12
        if max(full, top) < 75 and not (len(Q) >= 6 and cov > 0.9 and abs(top - full) < full * 0.25 + 3): continue   # (a low one only where it's drawn in detail: Grand Central, the Public Library)
        sure = b.get('n') in KEEP or cov > 0.95 and len(Q) >= 5   # (drawn in detail, all over: the block's height was a taller neighbour's)
        if not sure and (cov < (0.4 if near else 0.78) or top < full * 0.86 or len(Q) < 2 and cov > 0.78 and abs(top - full) < 8): left.append((round(full), b.get('n'), len(Q), round(cov, 2), round(top))); continue
        used.update(IN); new = [piece(q, b['wc'], b.get('cw'), b['rc'], b['g']) for q in Q]
        if cov < 0.78: y = round(min([20] + [q['h'] for q in Q if q['m'] < 1]), 1); new.append({**{k: v for k, v in b.items() if k not in ('n', 'full')}, 'e': y, 'r': y, 's': 'flat', 'pt': 1})   # (the rest of its outline: a base, its height a guess)
    if b.get('n'): max(new, key=lambda q: (q['r'] if not q.get('nw') else 0))['n'] = b['n']
    gone = [b] + [s for g, s, sp in ALL if g == f and s.get('st') and s['g'] == b['g'] and p.buffer(0.5).contains(sp.representative_point())]
    ids = {id(q) for q in gone}; T[f]['buildings'] = [q for q in T[f]['buildings'] if id(q) not in ids] + new; plain[f] += gone; total[0] += 1; total[1] += len(new)
# whole buildings our tiles never had (the New York Times, 550 Madison, the Plaza): the pieces nobody's outline holds, the next tile's included
other = [Polygon([xy(*p) for p in b['p']]).buffer(0) for f in ('nyc-upper-west-side.json', 'nyc-upper-east-side.json') for b in json.load(open(os.path.join(D, f)))['buildings']]
have = [p for _, _, p in ALL] + other; where = STRtree(have); lost = 0
for i, q in enumerate(part):
    if i in used or any(have[int(j)].intersection(q['g']).area > 0.3 * q['g'].area for j in where.query(q['g'])): continue
    f, b, _ = min(ALL, key=lambda a: a[2].distance(q['at'])); T[f]['buildings'].append(piece(q, [206, 200, 186], False, [120, 120, 116], b['g'])); lost += 1
for f in FILES: json.dump(T[f], open(os.path.join(D, f), 'w'), separators=(',', ':'))
json.dump(plain, open(PLAIN, 'w'), separators=(',', ':')); print(total[0], 'towers in', total[1], 'pieces;', lost, 'pieces of buildings the tiles never had'); print('left plain', len(left), sorted(left, key=lambda q: -q[0])[:45])
