#!/usr/bin/env python3
"""New York's green helicopter, up the middle of Manhattan: the Brooklyn Bridge, City Hall, SoHo, Washington Square, the Flatiron,
by the Empire State Building, Bryant Park, Fifth Avenue past Rockefeller Center, and Central Park end to end. Laid out by hand, set
down every 40 m; the least she may fly at is 35 m over the tops within reach of her, as San Francisco's (design/sf/build_city_course.py).
  python3 design/nyc/build_manhattan_course.py points   → manhattan_points.json, where the land's height is wanted
  (heights: the page's own, USGS 3DEP, __bay3d.heightAt, saved as design/nyc/manhattan_heights.json)
  python3 design/nyc/build_manhattan_course.py          → www/data/rivers/nyc-manhattan.json"""
import json, math, os, sys, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
KX, KY = 111320 * math.cos(math.radians(40.76)), 111320
SIDE, STEP, UP = 90, 40, 35
LINE = [(-73.9975, 40.7030), (-73.9990, 40.7075), (-74.0010, 40.7130), (-74.0008, 40.7190), (-73.9990, 40.7255), (-73.9973, 40.7308), (-73.9935, 40.7365), (-73.9905, 40.7415), (-73.9889, 40.7455), (-73.9886, 40.7490), (-73.9868, 40.7512), (-73.9835, 40.7537), (-73.9800, 40.7560), (-73.9766, 40.7597), (-73.9738, 40.7638), (-73.9728, 40.7680), (-73.9722, 40.7725), (-73.9715, 40.7760), (-73.9690, 40.7795), (-73.9650, 40.7830), (-73.9620, 40.7865), (-73.9590, 40.7905), (-73.9555, 40.7945), (-73.9530, 40.7975)]
M = lambda lon, lat: (lon * KX, lat * KY)
dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
def every(P, step):
    out, need = [P[0]], step
    for a, b in zip(P, P[1:]):
        L = dist(a, b); t = need
        while t <= L: out.append((a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L)); t += step
        need = t - L
    return out
def soft(V, w, sd):   # (a running average, weighted toward the middle)
    out = []
    for i in range(len(V)):
        n = min(w, i, len(V) - 1 - i); ks = range(-n, n + 1); g = [math.exp(-(k / sd) ** 2 / 2) for k in ks]; out.append(sum(V[i + k] * q for k, q in zip(ks, g)) / sum(g))
    return out
fine = every([M(*q) for q in LINE], 10); S = every(list(zip(soft([p[0] for p in fine], 40, 20), soft([p[1] for p in fine], 40, 20))), STEP)
OFF = range(-SIDE - 30, SIDE + 31, 30); pts = []
for i, p in enumerate(S):
    a, b = S[max(0, i - 1)], S[min(len(S) - 1, i + 1)]; L = dist(a, b); r = ((b[1] - a[1]) / L, -(b[0] - a[0]) / L)
    pts += [(round((p[0] + r[0] * o) / KX, 6), round((p[1] + r[1] * o) / KY, 6)) for o in OFF]
if sys.argv[1:] == ['points']: json.dump(pts, open(os.path.join(HERE, 'manhattan_points.json'), 'w')); print(len(S), 'points along it,', len(pts), 'in all'); sys.exit()
H = json.load(open(os.path.join(HERE, 'manhattan_heights.json'))); assert len(H) == len(pts); n = len(OFF)
ground = [max(0, H[i * n + n // 2]) for i in range(len(S))]; top = [max(0, *H[i * n:(i + 1) * n]) for i in range(len(S))]
for f in sorted(os.listdir(os.path.join(ROOT, 'www/data/buildings'))):
    if not f.startswith('nyc-'): continue
    for b in json.load(open(os.path.join(ROOT, 'www/data/buildings', f)))['buildings']:
        t = b.get('g', 0) + max(b.get('r') or 0, b.get('e') or 0)
        if t < 30: continue
        P = [M(*q) for q in b['p']]
        for a, c in zip(P, P[1:] + P[:1]):   # (every 15 m along its walls)
            k = max(1, int(dist(a, c) / 15))
            for j in range(k):
                q = (a[0] + (c[0] - a[0]) * j / k, a[1] + (c[1] - a[1]) * j / k); i = min(range(len(S)), key=lambda i: dist(S[i], q)) if j == 0 else i
                near = [m for m in range(max(0, i - 4), min(len(S), i + 5)) if dist(S[m], q) < SIDE + 30]
                for m in near: top[m] = max(top[m], t)
want = [t + UP for t in top]
for r in (range(1, len(want)), range(len(want) - 2, -1, -1)):   # (no steeper than she climbs at 60 m/s: 1 in 6)
    for i in r: want[i] = max(want[i], want[i - 1 if r.step > 0 else i + 1] - STEP / 6)
ground = soft(soft(ground, 12, 6), 12, 6)
json.dump({'name': 'Manhattan', 'credit': 'Ground USGS 3DEP', 'side': SIDE, 'step': STEP, 'pts': [[round(x / KX, 6), round(y / KY, 6)] for x, y in S], 'bridges': [], 'ground': [round(g, 1) for g in ground], 'clear': [round(w) for w in want]},
          open(os.path.join(ROOT, 'www/data/rivers/nyc-manhattan.json'), 'w'), separators=(',', ':'))
for i in range(0, len(S), 8): print(f'{i * STEP:6d} m  {S[i][0] / KX:.4f},{S[i][1] / KY:.4f}  ground {ground[i]:4.0f}  tops {top[i]:4.0f}  least {want[i]:4.0f}')
