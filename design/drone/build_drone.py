# The Quality Patrol drone's round: design/drone/<region>.json → www/data/drone/<region>.json (drone3d.js).
#
#   python3 design/drone/build_drone.py piscataqua
#
# One line past every place improved, there and back. Each leg is a place: its way is streets followed one after another, each as far as
# the next one named (or its own far end), along their middles (www/data/streets/); line, before that, is points of its own, and then, after it. `start` is where it sets out. It flies `h` metres up, higher
# where it must be clear of a crown under or beside it (half its span and half a metre to spare: www/data/trees/) or of a roof (3 m), rising
# and coming down gently on either side. `look` (lon, lat, metres up), where a place has one, is what its camera turns to as it goes by. It fails if a street or a corner isn't there, or it would fly below the street lamps.
import heapq, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', '..', 'www', 'data'); rid = sys.argv[1]; L = json.load(open(os.path.join(HERE, rid + '.json')))
load = lambda *a: json.load(open(os.path.join(W, *a))); STEP, HALF, LAMP, RISE = 3.0, 0.82, 10.0, 0.4
O = L['from']; my = 110574.0; mx = 111320 * math.cos(math.radians(O[1])); X = lambda p: ((p[0] - O[0]) * mx, (p[1] - O[1]) * my)
near, on = {}, {}   # each street's points and what they join; the streets at each point
for w in load('streets', L['streets'] + '.json')['ways']:
    q = [tuple(p) for p in w['p']]
    for p in q: on.setdefault(p, set()).add(w.get('n'))
    for a, b in zip(q, q[1:]): d = math.dist(X(a), X(b)); near.setdefault((w.get('n'), a), []).append((b, d)); near.setdefault((w.get('n'), b), []).append((a, d))
def follow(at, street, to):   # along one street to where it meets the next, or to its end furthest off
    far, back, heap = {at: 0}, {}, [(0, at)]
    while heap:
        d, p = heapq.heappop(heap)
        if d > far[p]: continue
        if to != 'end' and p != at and to in on[p]: break
        for q, l in near.get((street, p), []):
            if d + l < far.get(q, 1e9): far[q] = d + l; back[q] = p; heapq.heappush(heap, (d + l, q))
    else:
        if to != 'end' or len(far) < 2: raise SystemExit(f'{street} does not reach {to}')
        p = max(far, key=far.get)
    out = [p]
    while out[-1] != at: out.append(back[out[-1]])
    return out[::-1]
line, ends = [], []; at = min((p for p in on if L['legs'][0]['way'][0][0] in on[p]), key=lambda p: math.dist(X(p), X(O))) if 'way' in L['legs'][0] else None
for leg in L['legs']:
    if 'line' in leg: line += [tuple(p) for p in leg['line']]; at = line[-1]
    for street, to in leg.get('way', []):
        if street not in on.get(at, ()):
            p = min((p for p in on if street in on[p]), key=lambda p: math.dist(X(p), X(at)))
            if math.dist(X(p), X(at)) > 15: raise SystemExit(f'{street} is not at the corner before it')
            at = p
        s = follow(at, street, to); line += s; at = s[-1]
    if 'then' in leg: line += [tuple(p) for p in leg['then']]; at = line[-1]
    ends.append(len(line) - 1)
P = [X(line[0])]; D = [0.0]; S = [0.0]
for p in line[1:]: q = X(p); D.append(D[-1] + math.dist(P[-1], q)); P.append(q)
pts, xy, base, stops, s = [], [], [], [], 0; n = int((D[-1] - 16) / STEP) + 1; cuts = [D[e] for e in ends]
for i in range(n):
    s = 8 + i * STEP; k = max(j for j in range(len(D) - 1) if D[j] <= s); f = (s - D[k]) / max(1e-9, D[k + 1] - D[k]); x, y = (P[k][c] + (P[k + 1][c] - P[k][c]) * f for c in (0, 1)); g = next(j for j, c in enumerate(cuts) if s <= c + 1e-6)
    xy.append((x, y)); pts.append([round(O[0] + x / mx, 7), round(O[1] + y / my, 7)]); base.append((L['legs'][g]['h'], g))
sm = lambda i: tuple(sum(xy[max(0, min(n - 1, i + d))][c] for d in (-2, -1, 0, 1, 2)) / 5 for c in (0, 1))   # (it cuts its corners a little, as drone3d.js flies it)
T = load('trees', L['streets'] + '.json'); w0, s0 = T['boxes'][0][:2]; t = T['trees']; cell = {}
for i in range(0, len(t), 4): x, y = X((w0 + t[i] / 1e6, s0 + t[i + 1] / 1e6)); cell.setdefault((int(x // 20), int(y // 20)), []).append((x, y, t[i + 2] / 10, t[i + 3] / 10))
roofs = [([X(p) for p in b['p']], b['r']) for f in L.get('buildings', ['portsmouth', 'portsmouth-south-end', 'kittery']) for b in load('buildings', f + '.json')['buildings']]
def edge(q, x, y):   # how far from an outline; 0 inside it
    I, m = False, 1e9
    for (a, b), (c, d) in zip(q, q[1:] + q[:1]):
        if (b > y) != (d > y) and x < (c - a) * (y - b) / (d - b) + a: I = not I
        u, v = c - a, d - b; k = max(0, min(1, ((x - a) * u + (y - b) * v) / max(u * u + v * v, 1e-9))); m = min(m, math.hypot(a + u * k - x, b + v * k - y))
    return 0 if I else m
hs, why = [], []
for i in range(n):
    x, y = sm(i); h = base[i][0]
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for tx, ty, H, r in cell.get((int(x // 20) + a, int(y // 20) + b), ()):
                if H > h - 1.5 and math.hypot(tx - x, ty - y) - r < HALF + 0.5: h = H + 1.8; why.append(('crown', round(i * STEP)))
    for q, r in roofs:
        if r + 3 > h and abs(q[0][0] - x) < 70 and abs(q[0][1] - y) < 70 and edge(q, x, y) < 3: h = r + 3; why.append(('roof', round(i * STEP)))
    hs.append(h)
for i in range(1, n): hs[i] = max(hs[i], hs[i - 1] - RISE * STEP)
for i in range(n - 2, -1, -1): hs[i] = max(hs[i], hs[i + 1] - RISE * STEP)
if min(hs) < LAMP: raise SystemExit('among the lamps')
for g, leg in enumerate(L['legs']):
    I = [i for i in range(n) if base[i][1] == g]; stops.append({'name': leg['name'], 'what': leg['what'], 'at': pts[I[len(I) // 2]], 's0': I[0] * STEP, 's1': (I[-1] + 1) * STEP if g < len(L['legs']) - 1 else I[-1] * STEP} | ({'look': leg['look']} if 'look' in leg else {})); print(leg['name'], len(I) * 3, 'm; as high as', round(max(hs[i] for i in I), 1))
os.makedirs(os.path.join(W, 'drone'), exist_ok=True); json.dump({'name': L['name'], 'pace': L['pace'], 'step': STEP, 'start': next((s['s0'] for s in stops if s['name'] == L.get('start')), 0), 'pts': pts, 'h': [round(h, 1) for h in hs], 'stops': stops}, open(os.path.join(W, 'drone', rid + '.json'), 'w'), separators=(',', ':')); print(n, 'points;', round(2 * n * STEP / L['pace'] / 60, 1), 'min there and back; climbed over', len(set(why)), 'spots')
