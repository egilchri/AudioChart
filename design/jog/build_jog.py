# The Quality Patrol jogger's round: design/jog/<region>.json -> www/data/jog/<region>.json (patroljogger3d.js).
#
#   python design/jog/build_jog.py piscataqua      (needs shapely 2, numpy, scipy)
#
# (2026-12-30, asked: "can we have a jogger with a Quality Patrol jersey?") One loop on foot, the shortest way through each `via` in turn (one-way
# streets either way), down the middle of the right-hand sidewalk as streets3d.js lays it (its roadway's edge out `k`); clockwise, so he keeps to
# his blocks and only crosses side streets. Kept off the buildings and the trees' trunks, then round all that's drawn (keep_clear.py, from obstacles.mjs). `w` is 1 on a sidewalk, 0 on a roadway. Fails if he'd run through a wall.
import heapq, json, math, os, sys
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from keep_clear import around
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'www', 'data'); rid = sys.argv[1]; STEP = 1.0
L = json.load(open(os.path.join(HERE, rid + '.json'))); load = lambda *a: json.load(open(os.path.join(D, *a)))
O = L['via'][0]; my = 110574.0; mx = 111320 * math.cos(math.radians(O[1])); X = lambda p: ((p[0] - O[0]) * mx, (p[1] - O[1]) * my); dist = lambda a, b: math.dist(X(a), X(b))
G, roads, seen = {}, [], set()
for f in L['streets']:
    for w in load('streets', f + '.json')['ways']:
        k = (*w['p'][0], *w['p'][-1], len(w['p']))
        if w['c'] == 'ser' or k in seen: continue
        seen.add(k); p = [tuple(q) for q in w['p']]; roads.append((LineString([X(q) for q in p]), w))
        for a, b in zip(p, p[1:]):
            for u, v, right in ((a, b, 1), (b, a, 0)): G.setdefault(u, []).append((v, dist(u, v), w, right))
near = lambda p: min(G, key=lambda q: dist(p, q))
def way(a, b):
    far, back, h = {a: 0}, {}, [(0, a)]
    while h:
        c, p = heapq.heappop(h)
        if p == b: break
        if c > far[p]: continue
        for q, l, w, r in G[p]:
            if c + l < far.get(q, 1e9): far[q] = c + l; back[q] = (p, w, r); heapq.heappush(h, (c + l, q))
    else: raise SystemExit(f'no way from {a} to {b}')
    out = []
    while b != a: p, w, r = back[b]; out.append((p, b, w, r)); b = p
    return out[::-1]
V = [near(p) for p in L['via']]
for p, q in zip(L['via'], V):
    if dist(p, q) > 3: raise SystemExit(f'nothing at {p}: nearest {q}, {dist(p, q):.0f} m')
legs = [e for a, b in zip(V, V[1:]) for e in way(a, b)]
# each street's own stretch, set off to the right by half its roadway and half its sidewalk (no sidewalk that side: just inside the road's edge)
runs = []
for a, b, w, r in legs:
    side = w.get('sw') or ''; has = side == 'b' or side == ('r' if r else 'l'); off = w['w'] / 2 + w['k'] / 2 if has and w.get('k') else w['w'] / 2 - 0.8
    if runs and runs[-1]['n'] == w.get('n') and abs(runs[-1]['off'] - off) < 0.05: runs[-1]['p'].append(b)
    else: runs.append({'n': w.get('n'), 'off': off, 'p': [a, b]})
lines = [LineString([X(q) for q in r['p']]).offset_curve(-r['off'], join_style='mitre') for r in runs]
path = []
for i, l in enumerate(lines):
    c = list(l.coords); nxt = lines[(i + 1) % len(lines)]; x = LineString(c).intersection(nxt); pts = [x] if x.geom_type == 'Point' else list(getattr(x, 'geoms', [])); r = runs[i]
    lines[i] = LineString(c)
    if pts and pts[0].geom_type == 'Point':   # (a right turn: the two sidewalks meet at the corner)
        q = max(pts, key=lambda p: l.project(p)); s = l.project(q); lines[i] = LineString([p for p in c if l.project(Point(p)) < s] + [(q.x, q.y)]); t = nxt.project(q); lines[(i + 1) % len(lines)] = LineString([(q.x, q.y)] + [p for p in nxt.coords if nxt.project(Point(p)) > t])
for l in lines: path += list(l.coords)
ring = LineString(path + path[:1]); n = round(ring.length); Q = [ring.interpolate(i * ring.length / n).coords[0] for i in range(n)]
walls = [Polygon([X(q) for q in b['p']]).buffer(0) for f in L['streets'] for b in load('buildings', f + '.json')['buildings'] if len(b['p']) > 3 and not b.get('po')]; WT = STRtree(walls)
J = load('trees', 'portsmouth.json'); (w0, s0, *_), t = J['boxes'][0], J['trees']; trees = [X((w0 + t[i] / 1e6, s0 + t[i + 1] / 1e6)) for i in range(0, len(t), 4)]; TT = STRtree([Point(p) for p in trees])
def push(p, wall=0.75, tree=0.85):   # out of the way of what's nearest
    P = Point(p); x, y = p
    for i in WT.query(P, 'dwithin', wall):
        g = walls[i]; b = g.exterior; q = b.interpolate(b.project(P)); d = P.distance(q); k = (wall - d if not g.contains(P) else -(wall + d)) / (d or 1); x += (x - q.x) * k; y += (y - q.y) * k; P = Point(x, y)
    for i in TT.query(P, 'dwithin', tree):
        q = trees[i]; d = math.dist((x, y), q) or 0.01; x, y = q[0] + (x - q[0]) * tree / d, q[1] + (y - q[1]) * tree / d; P = Point(x, y)
    return x, y
for k in range(150):   # smoothed (a corner rounded, a pace or two round a tree), then put clear again
    Q = [tuple(sum(Q[(i + d) % len(Q)][j] * w for d, w in ((-2, .15), (-1, .2), (0, .3), (1, .2), (2, .15))) for j in (0, 1)) if k < 6 or k % 3 == 0 else Q[i] for i in range(len(Q))]; Q = [push(q) for q in Q]
# (2027-01-01: "the man runs through walls and objects like fire hydrants": that kept him off the plain buildings' outlines and no more. Now round everything as it's drawn.)
Q, free, reach = around(Q, rid, unary_union(walls), unary_union([r.buffer(w['w'] / 2) for r, w in roads]))
ring = LineString(Q + Q[:1]); n = round(ring.length / STEP); step = ring.length / n; pts = [ring.interpolate(i * step).coords[0] for i in range(n)]
room = free(pts); bad = [i for i in range(n) if room[i] < 0.34]   # (and halfway to the next:)
mid = free([((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(pts, pts[1:] + pts[:1])]); bad += [i for i in range(n) if mid[i] < 0.32]; print(f'least room {min(room.min(), mid.min()):.2f} m')
if bad: raise SystemExit(f'into something at {[(i, round(O[0] + pts[i][0] / mx, 6), round(O[1] + pts[i][1] / my, 6)) for i in bad]}')
RT = STRtree([r[0] for r in roads]); on = []
for q in pts: on.append(0 if any(roads[i][0].distance(Point(q)) < roads[i][1]['w'] / 2 for i in RT.query(Point(q), 'dwithin', 12)) else 1)
flips = [[0, on[0]]] + [[i, on[i]] for i in range(1, n) if on[i] != on[i - 1]]
cross = []   # the roads he crosses (where he looks for cars first), not those he only steps into the edge of
for (i, k), (j, _) in zip(flips, flips[1:] + [[n, 0]]):
    if not k and j - i > 1 and any(roads[r][0].crosses(LineString(pts[max(0, i - 1):j + 1])) for r in RT.query(LineString(pts[i:j + 1]), 'dwithin', 1)): cross.append(i)
stops, frm = [], 0
for q in L['stops']:
    i0 = min(range(frm, n), key=lambda i: math.dist(pts[i], X(q['near'][0]))); i1 = min(range(i0, n), key=lambda i: math.dist(pts[i], X(q['near'][1]))); frm = i0; stops.append({'name': q['name'], 'what': q['what'], 'at': q['at'], 's0': round(i0 * step, 1), 's1': round(i1 * step, 1)})
    print(' ', q['name'], stops[-1]['s0'], stops[-1]['s1'])
turn = lambda i, r=2: abs((math.atan2(pts[(i + r) % n][0] - pts[i][0], pts[(i + r) % n][1] - pts[i][1]) - math.atan2(pts[i][0] - pts[i - r][0], pts[i][1] - pts[i - r][1]) + math.pi) % (2 * math.pi) - math.pi) * 57.3
worst = sorted(range(n), key=turn)[-1]
print(f'{n * step:.0f} m, {n * step / 2.5 / 60:.1f} min at 2.5 m/s; {sum(on) / n:.0%} on a sidewalk; sharpest turn {turn(worst):.0f} deg in 4 m at {worst}; streets:', ' > '.join(str(r['n']) for r in runs))
os.makedirs(os.path.join(D, 'jog'), exist_ok=True)
old = os.path.join(D, 'jog', rid + '.json'); old = json.load(open(old)) if os.path.exists(old) else {}; P7 = [[round(O[0] + x / mx, 7), round(O[1] + y / my, 7)] for x, y in pts]; same = {'up': old['up']} if old.get('pts') == P7 and 'up' in old else {}   # (set_footing.py's, kept while the route's the same)
if not same: print('now footing.mjs and set_footing.py')
json.dump({'name': L['name'], 'step': step, 'pts': [[round(O[0] + x / mx, 7), round(O[1] + y / my, 7)] for x, y in pts], 'walk': flips, 'cross': cross, 'stops': stops, 'back': reach(pts), **same}, open(os.path.join(D, 'jog', rid + '.json'), 'w'), separators=(',', ':'))
