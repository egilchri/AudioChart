# The drone's high tour of a whole city: design/drone/<region>-high.json → www/data/drone/<region>-high.json (drone3d.js).
#
#   python3 design/drone/build_high.py piscataqua
#
# (2026-12-30, asked: "a tour with the drone much higher up, to get more overall perspective of the city ... then dip down into specific
# areas of interest, like strawbery banke and prescott park")
# Each leg goes `round` a point, `r` metres off and `h` metres above the sea, from one bearing to another (clockwise as they rise), at `pace`
# metres a second, its camera on `look` (lon, lat, height). Between legs it eases down, or up, to the next, and after the last back to the
# first: one loop. It fails if it would pass within 15 m of a roof or of anything in `tall` (name, lon, lat, top, radius), climb or drop too
# steeply, or turn too sharply for its pace.
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', '..', 'www', 'data'); rid = sys.argv[1]
L = json.load(open(os.path.join(HERE, rid + '-high.json'))); O = L['legs'][0]['round']; STEP = 6.0
my = 110574.0; mx = 111320 * math.cos(math.radians(O[1])); X = lambda p: ((p[0] - O[0]) * mx, (p[1] - O[1]) * my)
ease = lambda u: u * u * u * (u * (u * 6 - 15) + 10)
P = []   # (x, y, h, pace, look x, y, h, leg)
def arc(g):
    c = X(g['round']); a0, a1 = g['from'], g['to']; n = max(2, round(math.radians(a1 - a0) * g['r'] / 4)); l = X(g['look']); out = []
    for i in range(n + 1): a = math.radians(a0 + (a1 - a0) * i / n); out.append((c[0] + g['r'] * math.sin(a), c[1] + g['r'] * math.cos(a), g['h'], g['pace'], *l, g['look'][2]))
    return out
A = [arc(g) for g in L['legs']]; N = len(A)
for g in range(N):
    P += [(*p, g) for p in A[g]]; q, r = A[g], A[(g + 1) % N]; a, b = q[-1], r[0]
    un = lambda u, v: (lambda d: ((v[0] - u[0]) / d, (v[1] - u[1]) / d))(math.dist(u[:2], v[:2])); ta, tb = un(q[-2], q[-1]), un(r[0], r[1]); D = math.dist(a[:2], b[:2]) * 1.15; m = max(8, round(D / 4))
    for i in range(1, m):
        u = i / m; f = (2*u**3 - 3*u*u + 1, u**3 - 2*u*u + u, 3*u*u - 2*u**3, u**3 - u*u); k = ease(u)
        P.append((*(f[0]*a[c] + f[1]*D*ta[c] + f[2]*b[c] + f[3]*D*tb[c] for c in (0, 1)), *(a[c] + (b[c] - a[c]) * k for c in range(2, 7)), g if u < 0.1 else (g + 1) % N if u > 0.55 else -1))   # (named only while it's what you're looking at)
P.append(P[0]); S = [0.0]
for a, b in zip(P, P[1:]): S.append(S[-1] + math.dist(a[:2], b[:2]))
n = round(S[-1] / STEP); step = S[-1] / n; Q, k = [], 0
for i in range(n + 1):
    s = min(S[-1], i * step)
    while k < len(S) - 2 and S[k + 1] < s: k += 1
    f = (s - S[k]) / max(1e-9, S[k + 1] - S[k]); Q.append([*(P[k][c] + (P[k + 1][c] - P[k][c]) * f for c in range(7)), P[k][7]])
def bend(i):   # degrees a metre
    a, b, c = Q[i - 1 if i else n - 1], Q[i], Q[i + 1 if i < n else 1]
    return math.degrees(abs((math.atan2(c[0] - b[0], c[1] - b[1]) - math.atan2(b[0] - a[0], b[1] - a[1]) + math.pi) % (2 * math.pi) - math.pi)) / step
for i in range(n + 1): Q[i][3] = min(Q[i][3], 14 / max(1e-6, bend(i)), 8 * step / max(1e-6, abs(Q[(i + 1) % n][2] - Q[i][2])))   # (slower where it turns or climbs hard, and easing to it)
for r in (range(2 * n), range(2 * n, 0, -1)):
    for i in r: b, a = Q[i % n], Q[(i - 1 if r.step > 0 else i + 1) % n]; b[3] = min(b[3], math.sqrt(a[3] ** 2 + 2 * 1.2 * step))
Q[n][3] = Q[0][3]
roofs = [([X(p) for p in b['p']], b['r'], b.get('g', 0) or 0) for f in L['buildings'] for b in json.load(open(os.path.join(W, 'buildings', f + '.json')))['buildings']]
bad, low, steep, turn = [], 1e9, 0, 0
for i in range(n):
    x, y, h = Q[i][:3]
    for name, lo, la, top, r in L['tall']:
        if math.dist((x, y), X((lo, la))) < r + 15 and h < top + 15: bad.append(name)
    for q, r, g in roofs:
        if abs(q[0][0] - x) < 60 and abs(q[0][1] - y) < 60: low = min(low, h - r - g - 10)   # (10: the highest ground downtown, near enough)
    a, b, c = Q[i - 1 if i else n - 1], Q[i], Q[i + 1]; steep = max(steep, abs(c[2] - b[2]) / step * b[3])
    turn = max(turn, bend(i) * b[3])
print(f'{n * step:.0f} m, {sum(step / q[3] for q in Q[:-1]) / 60:.1f} min; {low:.0f} m clear of the roofs; {steep:.1f} m/s up or down, {turn:.0f} degrees a second, at most')
if bad or low < 15 or steep > 11 or turn > 30: raise SystemExit(f'not flyable: {set(bad)}')
ll = lambda x, y: [round(O[0] + x / mx, 6), round(O[1] + y / my, 6)]; stops = []
for g, leg in enumerate(L['legs']):
    I = [i for i in range(n) if Q[i][7] == g]
    if g == 0: I = [i for i in I if i < n / 2]   # (not the last of the loop, on the way back up to it)
    stops.append({'name': leg['name'], 'what': leg['what'], 'at': leg['round'], 's0': round(I[0] * step, 1), 's1': round(I[-1] * step, 1)}); print(' ', leg['name'], stops[-1]['s0'], stops[-1]['s1'])
json.dump({'name': L['name'], 'high': True, 'pace': L['legs'][0]['pace'], 'step': step, 'start': 0, 'pts': [ll(*q[:2]) for q in Q], 'h': [round(q[2], 1) for q in Q], 'v': [round(q[3], 1) for q in Q],
    'look': [[*ll(*q[4:6]), round(q[6], 1)] for q in Q], 'stops': stops}, open(os.path.join(W, 'drone', rid + '-high.json'), 'w'), separators=(',', ':'))
