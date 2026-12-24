#!/usr/bin/env python3
"""The Birdseye helicopter's course round Manhattan (tours3d.js): down the Hudson from above the George Washington Bridge, some
400 m off Manhattan's shore, round the Battery, and up the East River, west of Roosevelt Island, through Hell Gate and out past
Wards Island. The East River's is the middle of the water between the chart's two shores; the Hudson's is drawn by eye, and its
distance from the shores checked. Set down every 40 m, with the bridges it passes and how high to be to clear each one.
  build_course.py   → www/data/rivers/new-york-harbor.json"""
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
KX, KY = 111320 * math.cos(math.radians(40.74)), 111320
M = lambda lon, lat: (lon * KX, lat * KY)
dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
# by eye; from the East River's mouth (EAST) on, the shores do the rest
ROUGH = [(-73.9375, 40.8740), (-73.9430, 40.8620), (-73.9520, 40.8518), (-73.9570, 40.8400), (-73.9615, 40.8300), (-73.9685, 40.8180), (-73.9775, 40.8050), (-73.9880, 40.7900), (-73.9985, 40.7750), (-74.0085, 40.7610),
         (-74.0150, 40.7480), (-74.0180, 40.7350), (-74.0205, 40.7200), (-74.0235, 40.7080), (-74.0235, 40.7010), (-74.0195, 40.6970), (-74.0130, 40.6975), (-74.0075, 40.7003), (-74.0010, 40.7045), (-73.9955, 40.7065), (-73.9880, 40.7072), (-73.9770, 40.7075), (-73.9715, 40.7110), (-73.9690, 40.7180),
         (-73.9675, 40.7270), (-73.9672, 40.7370), (-73.9660, 40.7450), (-73.9625, 40.7520), (-73.9575, 40.7580), (-73.9510, 40.7655), (-73.9440, 40.7715), (-73.9390, 40.7770), (-73.9330, 40.7795),
         (-73.9268, 40.7797), (-73.9220, 40.7826), (-73.9165, 40.7885), (-73.9080, 40.7935)]
EAST = -74.0060, 40.7030   # past here, coming round the Battery, the shores are used
E = []
def rings(g): return [r for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]) for r in p]
for f in json.load(open(os.path.join(ROOT, 'www/data/regions/new-york-harbor/land.geojson')))['features']:
    if 'Polygon' not in f['geometry']['type']: continue
    for r in rings(f['geometry']):
        for a, b in zip(r, r[1:]):
            if -74.06 < a[0] < -73.89 and 40.68 < a[1] < 40.89: E.append((M(*a[:2]), M(*b[:2])))
GRID = {}
for a, b in E:
    for i in range(int(min(a[0], b[0]) // 200), int(max(a[0], b[0]) // 200) + 1):
        for j in range(int(min(a[1], b[1]) // 200), int(max(a[1], b[1]) // 200) + 1): GRID.setdefault((i, j), []).append((a, b))
def cross(p, q, a, b):   # how far along p→q it meets a→b (0-1), or None
    r, s = (q[0] - p[0], q[1] - p[1]), (b[0] - a[0], b[1] - a[1]); d = r[0] * s[1] - r[1] * s[0]
    if abs(d) < 1e-9: return None
    t = ((a[0] - p[0]) * s[1] - (a[1] - p[1]) * s[0]) / d; u = ((a[0] - p[0]) * r[1] - (a[1] - p[1]) * r[0]) / d
    return t if 0 <= t <= 1 and 0 <= u <= 1 else None
def shore(p, d, far=700):   # metres to land from p in direction d
    q = (p[0] + d[0] * far, p[1] + d[1] * far); best = far; seen = set()
    for k in range(0, far + 100, 100):
        c = (int((p[0] + d[0] * k) // 200), int((p[1] + d[1] * k) // 200))
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                g = (c[0] + i, c[1] + j)
                if g in seen: continue
                seen.add(g)
                for a, b in GRID.get(g, []):
                    t = cross(p, q, a, b)
                    if t is not None: best = min(best, t * far)
    return best
def every(P, step):
    out, need = [P[0]], step
    for a, b in zip(P, P[1:]):
        L = dist(a, b); t = need
        while t <= L: out.append((a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L)); t += step
        need = t - L
    return out
def smooth(P, W, sd):
    wt = {k: math.exp(-(k / sd) ** 2 / 2) for k in range(-W, W + 1)}; S = []
    for i in range(len(P)):
        w = min(W, i, len(P) - 1 - i); ks = range(-w, w + 1); s = sum(wt[k] for k in ks); S.append(tuple(sum(P[i + k][c] * wt[k] for k in ks) / s for c in (0, 1)))
    return S
def normal(P, i):
    a, b = P[max(0, i - 3)], P[min(len(P) - 1, i + 3)]; L = dist(a, b) or 1; return ((b[1] - a[1]) / L, -(b[0] - a[0]) / L)
P = smooth(every([M(*p) for p in ROUGH], 20), 20, 8)
for turn in range(6):
    Q = []; mouth = min(i for i, p in enumerate(P) if p[0] > EAST[0] * KX and p[1] < EAST[1] * KY)
    for i, p in enumerate(P):
        n = normal(P, i); r, l = shore(p, n), shore(p, (-n[0], -n[1])); m = 0 if i < mouth else max(-60, min(60, (r - l) / 2)); Q.append((p[0] + n[0] * m, p[1] + n[1] * m))
    P = every(smooth(Q, 24, 9), 20)
S = every(P, 40)
br = []
def top(b, at):   # what there is to clear: the towers; of a span as wide as the George Washington's, its cables within 200 m
    if b['name'] == 'George Washington Bridge': return max(p[2] for c in b['cables'] for p in c if dist(M(p[0], p[1]), at) < 200)
    return max([k['top'] for k in b.get('towers', [])] or [max(p[2] or 0 for p in b['pts']) + 10])
NAMES = {'Robert F. Kennedy Bridge (suspension span)': 'Robert F. Kennedy (Triborough) Bridge'}
for b in json.load(open(os.path.join(ROOT, 'www/data/bridges/new-york-harbor.json')))['bridges']:
    for i, (a, c) in enumerate(zip(S, S[1:])):
        for p, q in zip(b['pts'], b['pts'][1:]):
            t = cross(a, c, M(*p[:2]), M(*q[:2]))
            if t is not None: br.append([round((i + t) * 40), round(top(b, a) + 4), NAMES.get(b['name'], b['name'])])
near = [min(shore(S[i], normal(S, i), 1500), shore(S[i], tuple(-v for v in normal(S, i)), 1500)) for i in range(len(S))]
turn = max(i for i, p in enumerate(S) if p[0] < -74.0170 * KX) * 40   # (off the Battery, where the one becomes the other)
out = {'name': 'Hudson and East Rivers', 'reaches': [[0, 'Hudson River'], [turn, 'East River']], 'side': 180, 'credit': 'NOAA charts', 'step': 40, 'pts': [[round(x / KX, 6), round(y / KY, 6)] for x, y in S], 'bridges': sorted(br)}
json.dump(out, open(os.path.join(ROOT, 'www/data/rivers/new-york-harbor.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
k = min(range(len(near)), key=lambda i: near[i])
h = [i for i in range(len(S)) if i * 40 < turn]; q = min(h, key=lambda i: near[i])
print('Hudson: closest', round(near[q]), 'm at', out['pts'][q], '; turn at', turn)
print(len(S), 'points,', (len(S) - 1) * 40 / 1000, 'km; closest to a shore', round(near[k]), 'm at', out['pts'][k], '\n', *out['bridges'], sep=' ')
