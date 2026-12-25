#!/usr/bin/env python3
"""The green helicopter's course straight over San Francisco (v1355, asked: "a new helicopter from the Bay bridge area straight back over
the city to that beach on the west side"): the Bay Bridge, downtown south of Salesforce Tower, City Hall, Alamo Square, the Panhandle,
Golden Gate Park, Ocean Beach. Laid out by hand, set down every 40 m, with the land's height along it (her height is measured from
that) and the least she may fly at: 35 m over the ground's and the buildings' tops within reach of her (SIDE either way).
  python3 design/sf/build_city_course.py points   → city_points.json, where the land's height is wanted
  (heights: the page's own, USGS 3DEP: await Promise over __bay3d.heightAt, saved as design/sf/city_heights.json)
  python3 design/sf/build_city_course.py          → www/data/rivers/sf-bay-city.json"""
import json, math, os, sys, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
KX, KY = 111320 * math.cos(math.radians(37.8)), 111320
SIDE, STEP, UP = 90, 40, 35
LINE = [(-122.3800, 37.7905), (-122.3865, 37.7885), (-122.3930, 37.7858), (-122.4010, 37.7828), (-122.4100, 37.7800), (-122.4193, 37.7778), (-122.4270, 37.7765), (-122.4346, 37.7752),
        (-122.4440, 37.7731), (-122.4540, 37.7716), (-122.4685, 37.7708), (-122.4830, 37.7703), (-122.4980, 37.7700), (-122.5095, 37.7698), (-122.5165, 37.7697)]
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
if sys.argv[1:] == ['points']: json.dump(pts, open(os.path.join(HERE, 'city_points.json'), 'w')); print(len(S), 'points along it,', len(pts), 'in all'); sys.exit()
H = json.load(open(os.path.join(HERE, 'city_heights.json'))); assert len(H) == len(pts); n = len(OFF)
ground = [max(0, H[i * n + n // 2]) for i in range(len(S))]; top = [max(0, *H[i * n:(i + 1) * n]) for i in range(len(S))]
for f in sorted(os.listdir(os.path.join(ROOT, 'www/data/buildings'))):
    if not f.startswith('sf-'): continue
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
json.dump({'name': 'San Francisco', 'credit': 'Ground USGS 3DEP', 'side': SIDE, 'step': STEP, 'pts': [[round(x / KX, 6), round(y / KY, 6)] for x, y in S], 'bridges': [], 'ground': [round(g, 1) for g in ground], 'clear': [round(w) for w in want]},
          open(os.path.join(ROOT, 'www/data/rivers/sf-bay-city.json'), 'w'), separators=(',', ':'))
for i in range(0, len(S), 8): print(f'{i * STEP:6d} m  {S[i][0] / KX:.4f},{S[i][1] / KY:.4f}  ground {ground[i]:4.0f}  tops {top[i]:4.0f}  least {want[i]:4.0f}')
