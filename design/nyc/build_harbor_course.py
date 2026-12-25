#!/usr/bin/env python3
"""The harbor helicopter's own course (tours3d.js, `courses`), over the water from off the Battery: past Governors Island, down
the harbor and up again straight at the Statue of Liberty's face, close by her and behind, round Ellis Island, by the old railroad terminal in Jersey City, and across to
the foot of Manhattan again. By eye off the chart, smoothed; its distances from the shores and from her are printed.
  build_harbor_course.py   → www/data/rivers/nyc-harbor.json"""
import json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); KX, KY = 111320 * math.cos(math.radians(40.70)), 111132
ROUGH = [(-74.0150, 40.6962), (-74.0235, 40.6945), (-74.0300, 40.6893), (-74.0322, 40.6835), (-74.0333, 40.6800), (-74.0362, 40.6787), (-74.0388, 40.6808), (-74.0412, 40.6843), (-74.0432, 40.6866), (-74.0465, 40.6875), (-74.0492, 40.6893),
         (-74.0500, 40.6918), (-74.0475, 40.6940), (-74.0425, 40.6945), (-74.0372, 40.6955), (-74.0345, 40.6983), (-74.0345, 40.7015), (-74.0338, 40.7045), (-74.0300, 40.7080), (-74.0255, 40.7100), (-74.0212, 40.7085), (-74.0208, 40.7050), (-74.0208, 40.7010), (-74.0195, 40.6985)]
M = lambda p: (p[0] * KX, p[1] * KY); dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
def every(P, step):
    out, need = [P[0]], step
    for a, b in zip(P, P[1:]):
        L = dist(a, b); t = need
        while t <= L: out.append((a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L)); t += step
        need = t - L
    return out
def smooth(P, W, sd):
    S = []
    for i in range(len(P)):
        w = min(W, i, len(P) - 1 - i); k = {j: math.exp(-(j / sd) ** 2 / 2) for j in range(-w, w + 1)}; s = sum(k.values()); S.append(tuple(sum(P[i + j][c] * v for j, v in k.items()) / s for c in (0, 1)))
    return S
S = every(smooth(every([M(p) for p in ROUGH], 20), 24, 9), 40)
E = []
for f in json.load(open(os.path.join(ROOT, 'www/data/regions/new-york-harbor/land.geojson')))['features']:
    g = f['geometry']
    if 'Polygon' in g['type']:
        for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            for r in p: E += [(M(a), M(b)) for a, b in zip(r, r[1:]) if -74.07 < a[0] < -74.0 and 40.675 < a[1] < 40.72]
def seg(p, a, b): L = dist(a, b) or 1; t = max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L / L)); return dist(p, (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
sh = [min(seg(p, a, b) for a, b in E) for p in S]; L = M((-74.04452, 40.68926)); d = [dist(p, L) for p in S]
bend = min(40 / max(1e-6, abs((math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi) % (2 * math.pi) - math.pi)) for a, b, c in zip(S, S[1:], S[2:]))
json.dump({'name': 'New York Harbor', 'side': 120, 'credit': 'NOAA charts', 'step': 40, 'pts': [[round(x / KX, 6), round(y / KY, 6)] for x, y in S], 'bridges': []}, open(os.path.join(ROOT, 'www/data/rivers/nyc-harbor.json'), 'w'), separators=(',', ':'))
i = min(range(len(S)), key=lambda i: sh[i]); print(len(S), 'points,', (len(S) - 1) * .04, 'km; nearest a shore', round(sh[i]), 'm at', i * 40, '; nearest Liberty', round(min(d)), 'm at', d.index(min(d)) * 40, '; tightest bend', round(bend), 'm')
