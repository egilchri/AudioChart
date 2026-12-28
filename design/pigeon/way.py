# The Quality Patrol pigeon's round of Portsmouth: the street corners in route.json, joined along the streets' middles → way.json (a point a metre:
# lon, lat, and which street). Then lights.mjs reads the ground and the street lights off the page, and build_pigeon.mjs finds its way through.
#   python3 design/pigeon/way.py
#   (a second bird's: python3 design/pigeon/way.py -downtown, from route-downtown.json, and so on)
import json, math, heapq, os, sys
X_ = sys.argv[1] if len(sys.argv) > 1 else ''
H = os.path.dirname(os.path.abspath(__file__)); W = [w for f in ('portsmouth', 'portsmouth-south-end') for w in json.load(open(f'{H}/../../www/data/streets/{f}.json'))['ways']]
LON, LAT = -70.7605, 43.068; my = 111132; mx = 111320 * math.cos(math.radians(LAT)); xy = lambda p: ((p[0] - LON) * mx, (LAT - p[1]) * my)
G, N = {}, {}
for w in W:
    for p in w['p']: N.setdefault(tuple(p), set()).add(w.get('n', ''))
    for a, b in zip(w['p'], w['p'][1:]):
        a, b = tuple(a), tuple(b); d = math.dist(xy(a), xy(b)); G.setdefault(a, []).append((b, d, w.get('n', ''))); G.setdefault(b, []).append((a, d, w.get('n', '')))
def corner(a, b, near=None):
    c = [p for p, s in N.items() if a in s and b in s]
    if not c: raise SystemExit(f'{a} and {b} never meet')
    return min(c, key=lambda p: math.dist(xy(p), near) if near else 0)
def link(a, b, along):
    D, F, Q = {a: 0}, {}, [(0, a)]
    while Q:
        d, p = heapq.heappop(Q)
        if p == b: break
        if d > D[p]: continue
        for q, l, n in G[p]:
            e = d + l * (1 if n == along else 6)
            if e < D.get(q, 1e9): D[q] = e; F[q] = (p, n); heapq.heappush(Q, (e, q))
    out = []
    while b != a: p, n = F[b]; out.append((b, n)); b = p
    return out[::-1]
R = json.load(open(f'{H}/route{X_}.json')); at = None; pts = []; prev = None
OPEN = R.get('open')   # (one way, not a round)
for a, b in R['corners'] + ([] if OPEN else [R['corners'][0]]):
    c = corner(a, b, at)
    if prev: pts += link(prev, c, a) if prev != c else []
    if not prev: first = c
    prev = c; at = xy(c)
X = [xy(p) for p, _ in pts]; S = [n for _, n in pts]; X = [xy(first) if OPEN else X[-1]] + X; S = [S[0]] + S
out, k, left = [], 0, 0.0
for i in range(1, len(X)):
    a, b = X[i - 1], X[i]; L = math.dist(a, b); d = left
    while d < L: out.append([a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L, S[i]]); d += 1
    left = d - L
n = len(out)
for _ in range(26):   # its corners rounded, about as a bird would take them
    out = [[(out[i - 1][0] + out[i][0] * 2 + out[(i + 1) % n][0]) / 4, (out[i - 1][1] + out[i][1] * 2 + out[(i + 1) % n][1]) / 4, out[i][2]] if not OPEN or 0 < i < n - 1 else out[i] for i in range(n)]
names = []
json.dump({'pts': [[round(LON + x / mx, 7), round(LAT - z / my, 7), (names.index(s) if s in names else (names.append(s), len(names) - 1)[1])] for x, z, s in out], 'names': names}, open(f'{H}/way{X_}.json', 'w'), separators=(',', ':'))
runs = []
for x, z, s in out:
    if runs and runs[-1][0] == s: runs[-1][1] += 1
    else: runs.append([s, 1])
print(n, 'm:', ' > '.join(f'{s or "(no name)"} {m}' for s, m in runs))
