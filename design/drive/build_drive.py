# The Quality Patrol truck's round: design/drive/<region>.json → www/data/drive/<region>.json (patroltruck3d.js).
#
#   python3 design/drive/build_drive.py piscataqua
#
# (2026-12-30, asked: "an approach video coming from the kittery side of the memorial bridge, I need a road-based Quality Patrol vehicle")
# One loop on real streets (www/data/streets/) and over the bridges (www/data/bridges/), the shortest legal way through each `via` in turn:
# one-way streets only their own way, no U-turns. In its lane, as streets3d.js paints them, its corners rounded, at each street's `pace`
# (m/s), slower round corners. `bridges`: the width between each one's kerbs (0: a one-way ramp). Fails if a street doesn't join up.
import heapq, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'www', 'data'); rid = sys.argv[1]
L = json.load(open(os.path.join(HERE, rid + '.json'))); load = lambda *a: json.load(open(os.path.join(D, *a))); STEP = 2.0
O = L['via'][0]; my = 110574.0; mx = 111320 * math.cos(math.radians(O[1])); X = lambda p: ((p[0] - O[0]) * mx, (p[1] - O[1]) * my); dist = lambda a, b: math.dist(X(a), X(b))
G, seen = {}, set()   # point -> [(next, m, street, lane offset, bridge)]
def lane(w):   # its right-hand lane's middle, m right of the street's
    n = w.get('l') or 1; travel = min(w['w'] - 1, n * 3.2); lw = travel / n
    if w.get('o'): return 0.0 if n < 2 else travel / 2 - lw / 2
    return max(1.5, (n // 2 - 0.5) * lw) if n > 1 else 1.5
def add(p, name, off, one, br=None):
    for a, b in zip(p, p[1:]):
        G.setdefault(a, []).append((b, dist(a, b), name, off, br)); G.setdefault(b, [])
        if not one: G[b].append((a, dist(a, b), name, off, br))
for f in L['streets']:
    for w in load('streets', f + '.json')['ways']:
        k = (*w['p'][0], *w['p'][-1], len(w['p']))
        if w['c'] == 'ser' or k in seen: continue
        seen.add(k); add([tuple(p) for p in w['p']], w.get('n') or '', lane(w), w.get('o'))
near = lambda p: min(G, key=lambda q: dist(p, q))
for b in load('bridges', rid + '.json')['bridges']:
    if b['name'] not in L['bridges'] or b['name'] in seen: continue
    seen.add(b['name']); p = [tuple(q[:2]) for q in b['pts']]; w = L['bridges'][b['name']]
    for e in (0, -1):
        q = near(p[e])
        if 0 < dist(q, p[e]) < 1.5: p[e] = q
    own = [q for q in p if q not in G]; i0 = p.index(own[0]); i1 = len(p) - 1 - p[::-1].index(own[-1]); p = p[max(0, i0 - 1):i1 + 2]   # (its ends that lie along a street: the street's own)
    if b['name'].startswith('Scott'): p = p[::-1] if dist(p[0], (-70.753977, 43.077898)) < 5 else p   # (off the bridge)
    if b['name'].startswith('Dutton'): p = p if dist(p[0], (-70.75351, 43.077725)) < 5 else p[::-1]   # (onto it)
    add(p, b['name'], min(1.75, w / 4), not w, b['name'])
def way(a, b, was):
    far, back, h = {(a, was): 0}, {}, [(0, a, was)]
    while h:
        c, p, fr = heapq.heappop(h)
        if p == b: break
        if c > far[(p, fr)]: continue
        for q, l, *how in G[p]:
            if q == fr: continue   # (no U-turns)
            if c + l < far.get((q, p), 1e9): far[(q, p)] = c + l; back[(q, p)] = (p, fr, how); heapq.heappush(h, (c + l, q, p))
    else: raise SystemExit(f'no way from {a} to {b}')
    out = []; k = (p, fr)
    while k in back: u, v, how = back[k]; out.append((k[0], *how)); k = (u, v)
    return out[::-1]
V = [near(p) for p in L['via']]
for p, q in zip(L['via'], V):
    if dist(p, q) > 3: raise SystemExit(f'nothing at {p}: nearest {q}, {dist(p, q):.0f} m')
R, was = [(V[0], None, None, None)], None
for a, b in zip(V, V[1:]):
    if a != b: s = way(a, b, was); was = R[-1][0] if len(s) < 2 else s[-2][0]; R += s
# the middle of the road every metre, then its lane off it, rounded
Q, m = [], []
for (a, *_), (b, *how) in zip(R, R[1:]):
    n = max(1, round(dist(a, b))); A, B = X(a), X(b)
    for i in range(n): Q.append((A[0] + (B[0] - A[0]) * i / n, A[1] + (B[1] - A[1]) * i / n)); m.append(how)
N = len(Q); av = lambda F, r, i: sum(F((i + d) % N) for d in range(-r, r + 1)) / (2 * r + 1)
C = [(av(lambda k: Q[k][0], 4, i), av(lambda k: Q[k][1], 4, i)) for i in range(N)]; off = [av(lambda k: m[k][1], 12, i) for i in range(N)]
def side(i): a, b = C[i - 2], C[(i + 2) % N]; l = math.dist(a, b) or 1; return (C[i][0] + (b[1] - a[1]) / l * off[i], C[i][1] - (b[0] - a[0]) / l * off[i])
E = [side(i) for i in range(N)]
for _ in range(2): E = [(av(lambda k: E[k][0], 3, i), av(lambda k: E[k][1], 3, i)) for i in range(N)]
S = [0.0]
for i in range(N): S.append(S[-1] + math.dist(E[i], E[(i + 1) % N]))
n = round(S[-1] / STEP); step = S[-1] / n; pts, who, k = [], [], 0
for i in range(n):
    s = i * step
    while S[k + 1] < s: k += 1
    f = (s - S[k]) / max(1e-9, S[k + 1] - S[k]); a, b = E[k], E[(k + 1) % N]; pts.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)); who.append(m[k])
def bend(i, r=2):
    a, b, c = pts[i - r], pts[i], pts[(i + r) % n]; return abs((math.atan2(c[0] - b[0], c[1] - b[1]) - math.atan2(b[0] - a[0], b[1] - a[1]) + math.pi) % (2 * math.pi) - math.pi) / (r * step)
v = [min(L['pace'].get(who[i][0], L['pace']['']), math.sqrt(1.9 / max(1e-6, bend(i)))) for i in range(n)]; v = [max(2.6, x) for x in v]
for i in range(3 * n): v[i % n] = min(v[i % n], math.sqrt(v[i % n - 1] ** 2 + 2 * 1.1 * step))
for i in range(3 * n, 0, -1): v[i % n] = min(v[i % n], math.sqrt(v[(i + 1) % n] ** 2 + 2 * 1.4 * step))
def over(i):   # the bridge it's on: its own, or one whose deck carries on over the street's end
    if who[i][2]: return who[i][2]
    for b in decks:
        for a, c in zip(b[1], b[1][1:]):
            u, w = c[0] - a[0], c[1] - a[1]; t = ((pts[i][0] - a[0]) * u + (pts[i][1] - a[1]) * w) / (u * u + w * w or 1)
            if 0 <= t <= 1 and math.dist(pts[i], (a[0] + u * t, a[1] + w * t)) < 4 and (who[i][0] or '') not in b[2]: return b[0]
decks = [(b['name'], [X(p[:2]) for p in b['pts']], ('Harbour Place', 'State Street', 'Daniel Street', 'Scott Avenue', 'Dutton Avenue')) for b in load('bridges', rid + '.json')['bridges'] if L['bridges'].get(b['name'])]
on = []
for i in range(n):
    b = over(i)
    if b and on and on[-1][0] == b and on[-1][2] == i - 1: on[-1][2] = i
    elif b: on.append([b, i, i])
stops, frm = [], 0
for q in L['stops']:
    if 's' in q: s0, s1 = q['s']
    else:
        i0 = min(range(frm, n), key=lambda i: math.dist(pts[i], X(q['near'][0])) + (0 if i < frm + n * 0.55 else 50)); i1 = min(range(i0, n), key=lambda i: math.dist(pts[i], X(q['near'][1])) + (0 if i < i0 + n * 0.3 else 50)); s0, s1 = i0 * step, i1 * step; frm = i0
    stops.append({'name': q['name'], 'what': q['what'], 'at': q['at'], 's0': round(s0, 1), 's1': round(s1, 1)}); print(' ', q['name'], stops[-1]['s0'], stops[-1]['s1'])
names, last = [], None
for i in range(n):
    if who[i][0] != last: last = who[i][0]; names.append(f'{last or "(unnamed)"} {i * step:.0f}')
print(f'{n * step:.0f} m, {sum(step / x for x in v) / 60:.1f} min; tightest corner {1 / max(bend(i) for i in range(n)):.1f} m;', ' > '.join(names))
if 1 / max(bend(i) for i in range(n)) < 3.5: raise SystemExit('a corner too tight to drive')
os.makedirs(os.path.join(D, 'drive'), exist_ok=True)
json.dump({'name': L['name'], 'step': step, 'pts': [[round(O[0] + x / mx, 7), round(O[1] + y / my, 7)] for x, y in pts], 'v': [round(x, 1) for x in v], 'on': on, 'stops': stops}, open(os.path.join(D, 'drive', rid + '.json'), 'w'), separators=(',', ':'))
