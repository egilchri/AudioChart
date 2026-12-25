#!/usr/bin/env python3
"""The Thames's course for the drone to follow (v1341): OpenStreetMap's "River Thames" lines, Kew to Erith, joined, evened out
and set down every 40 m, with the bridges it passes and how high to be to clear each.
  build_river.py OVERPASS.json   ([out:json];way["waterway"="river"]["name"="River Thames"](51.36,-0.5,51.62,0.28);out geom;)
→ www/data/rivers/london.json"""
import json, math, sys, heapq, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
KX, KY = 111320 * math.cos(math.radians(51.5)), 111320
M = lambda lon, lat: (lon * KX, lat * KY)
dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
G = {}
for e in json.load(open(sys.argv[1]))['elements']:
    P = [M(round(p['lon'], 7), round(p['lat'], 7)) for p in e['geometry']]
    for a, b in zip(P, P[1:]):
        G.setdefault(a, []).append(b); G.setdefault(b, []).append(a)
near = lambda q: min(G, key=lambda p: dist(p, q))
A, B = near(M(-0.2880, 51.4873)), near(M(0.2050, 51.4850))   # Kew Bridge; Erith
D, prev, Q = {A: 0}, {}, [(0, A)]
while Q:
    d, p = heapq.heappop(Q)
    if p == B: break
    if d > D[p]: continue
    for q in G[p]:
        n = d + dist(p, q)
        if n < D.get(q, 1e18): D[q] = n; prev[q] = p; heapq.heappush(Q, (n, q))
P = [B]
while P[-1] != A: P.append(prev[P[-1]])
P.reverse()
def every(P, step):
    out, need = [P[0]], step
    for a, b in zip(P, P[1:]):
        L = dist(a, b); t = need
        while t <= L: out.append((a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L)); t += step
        need = t - L
    return out
P = every(P, 10); W = 12   # (evened over 120 m each way, so the camera swings round the bends)
wt = [math.exp(-(k / 6) ** 2 / 2) for k in range(-W, W + 1)]
S = []
for i in range(len(P)):
    w = min(W, i, len(P) - 1 - i); ks = range(-w, w + 1); s = sum(wt[k + W] for k in ks)
    S.append(tuple(sum(P[i + k][c] * wt[k + W] for k in ks) / s for c in (0, 1)))
S = every(S, 40)
br = []
for b in json.load(open(os.path.join(ROOT, 'www/data/bridges/london.json')))['bridges']:
    pts = [M(p[0], p[1]) for p in b['pts']]; deck = max([p[2] for p in b['pts'] if p[2]] or [9]); hit = None
    for i, (a, c) in enumerate(zip(S, S[1:])):
        for p, q in zip(pts, pts[1:]):
            r, s = (c[0] - a[0], c[1] - a[1]), (q[0] - p[0], q[1] - p[1]); den = r[0] * s[1] - r[1] * s[0]
            if abs(den) < 1e-9: continue
            t = ((p[0] - a[0]) * s[1] - (p[1] - a[1]) * s[0]) / den; u = ((p[0] - a[0]) * r[1] - (p[1] - a[1]) * r[0]) / den
            if 0 <= t <= 1 and 0 <= u <= 1: hit = round((i + t) * 40)
    if hit is not None: br.append({'name': b['name'], 'kind': b['kind'], 'deck': deck, 'at': hit})
clear = lambda b: 80 if b['name'] == 'Tower Bridge' else 50 if b['name'].startswith('Hungerford') or b['kind'] in ('suspension', 'cable', 'cable-stayed') else b['deck'] + 14
out = {'name': 'Thames', 'credit': '© OpenStreetMap contributors', 'step': 40, 'pts': [[round(x / KX, 6), round(y / KY, 6)] for x, y in S],
       'bridges': sorted([[b['at'], round(clear(b)), b['name']] for b in br])}
os.makedirs(os.path.join(ROOT, 'www/data/rivers'), exist_ok=True)
json.dump(out, open(os.path.join(ROOT, 'www/data/rivers/london.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(S), 'points,', len(S) * 40 / 1000, 'km;', out['bridges'])
