#!/usr/bin/env python3
"""The Birdseye helicopter's course over San Francisco's water (v1347): Mission Bay, the Embarcadero, round Alcatraz, the Golden
Gate, Lands End, Ocean Beach. Laid out by hand, off the piers and the shore; smoothed, set down every 40 m, with the height of
the cables where it crosses the Bay Bridge and the Golden Gate, each at the middle of a span.
  python3 design/sf/build_course.py   → www/data/rivers/sf-bay.json   (bay3d.js, tours3d.js)"""
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
KX, KY = 111320 * math.cos(math.radians(37.8)), 111320
M = lambda lon, lat: (lon * KX, lat * KY)
dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
SIDE = 180   # (as far off its line as she may be steered: bay3d.js, `side`)
LINE = [(-122.3795, 37.7655), (-122.3800, 37.7730), (-122.3812, 37.7800), (-122.3795, 37.7888), (-122.3833, 37.79308), (-122.3880, 37.7972), (-122.3922, 37.8020),
        (-122.3955, 37.8065), (-122.4010, 37.8113), (-122.4080, 37.8142), (-122.4145, 37.8155), (-122.4168, 37.8200), (-122.4160, 37.8260), (-122.4185, 37.8310), (-122.4240, 37.8322),
        (-122.4295, 37.8290), (-122.4325, 37.8220), (-122.4365, 37.8145), (-122.4440, 37.8113), (-122.4540, 37.8112), (-122.4640, 37.8135), (-122.4715, 37.8190),
        (-122.47856, 37.81973), (-122.4855, 37.8185), (-122.4895, 37.8110), (-122.4900, 37.8010), (-122.4960, 37.7955), (-122.5050, 37.7950), (-122.5130, 37.7955),
        (-122.5185, 37.7905), (-122.5195, 37.7820), (-122.5190, 37.7690)]
def every(P, step):
    out, need = [P[0]], step
    for a, b in zip(P, P[1:]):
        L = dist(a, b); t = need
        while t <= L: out.append((a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L)); t += step
        need = t - L
    return out
def curve(P, n=60):   # (centripetal Catmull-Rom, through every point)
    P = [(2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1])] + P + [(2 * P[-1][0] - P[-2][0], 2 * P[-1][1] - P[-2][1])]; out = []
    for p in zip(P, P[1:], P[2:], P[3:]):
        t = [0]
        for a, b in zip(p, p[1:]): t.append(t[-1] + dist(a, b) ** 0.5)
        for k in range(n):
            u = t[1] + (t[2] - t[1]) * k / n; mix = lambda a, b, i, j: tuple((a[c] * (t[j] - u) + b[c] * (u - t[i])) / (t[j] - t[i]) for c in (0, 1))
            A = [mix(p[i], p[i + 1], i, i + 1) for i in range(3)]; B = [mix(A[0], A[1], 0, 2), mix(A[1], A[2], 1, 3)]; out.append(mix(B[0], B[1], 1, 2))
    return out + [P[-2]]
P = every(curve([M(*q) for q in LINE]), 10); W = 24; wt = [math.exp(-(k / 12) ** 2 / 2) for k in range(-W, W + 1)]; S = []
for i in range(len(P)):
    w = min(W, i, len(P) - 1 - i); ks = range(-w, w + 1); s = sum(wt[k + W] for k in ks); S.append(tuple(sum(P[i + k][c] * wt[k + W] for k in ks) / s for c in (0, 1)))
S = every(S, 40); br = []
for b in json.load(open(os.path.join(ROOT, 'www/data/bridges/sf-bay.json')))['bridges']:
    if b['name'] not in ('Golden Gate Bridge', 'Bay Bridge (west spans)'): continue
    pts = [M(p[0], p[1]) for p in b['pts']]; hits = []
    for i, (a, c) in enumerate(zip(S, S[1:])):
        for p, q in zip(pts, pts[1:]):
            r, s = (c[0] - a[0], c[1] - a[1]), (q[0] - p[0], q[1] - p[1]); den = r[0] * s[1] - r[1] * s[0]
            if abs(den) < 1e-9: continue
            t = ((p[0] - a[0]) * s[1] - (p[1] - a[1]) * s[0]) / den; u = ((p[0] - a[0]) * r[1] - (p[1] - a[1]) * r[0]) / den
            if 0 <= t < 1 and 0 <= u < 1: hits.append(((i + t) * 40, (a[0] + r[0] * t, a[1] + r[1] * t)))
    assert len(hits) == 1, (b['name'], len(hits)); at, h = hits[0]
    top = max(c[2] for L in b['cables'] for c in L if dist(M(c[0], c[1]), h) < SIDE + 40); tw = min(dist(M(t['lon'], t['lat']), h) for t in b['towers'])
    print(b['short'], 'at', round(at), 'm; cables to', top, 'm within reach; nearest tower', round(tw), 'm off'); br.append([round(at), round(top), b['short']])
json.dump({'name': 'San Francisco Bay', 'credit': '', 'side': SIDE, 'step': 40, 'pts': [[round(x / KX, 6), round(y / KY, 6)] for x, y in S], 'bridges': sorted(br)}, open(os.path.join(ROOT, 'www/data/rivers/sf-bay.json'), 'w'), separators=(',', ':'))
bend = max(abs((math.degrees(math.atan2(c[0] - b[0], c[1] - b[1]) - math.atan2(b[0] - a[0], b[1] - a[1])) + 180) % 360 - 180) for a, b, c in zip(S, S[1:], S[2:]))
print(len(S), 'points', len(S) * 40 / 1000, 'km; tightest bend', round(bend, 1), 'degrees in 40 m, radius', round(40 / math.radians(bend)), 'm')
