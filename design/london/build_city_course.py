#!/usr/bin/env python3
"""The green helicopter's course over London itself (v1357), after San Francisco's (design/sf/build_city_course.py, v1355): Kensington
Gardens, the Albert Memorial, Hyde Park, Buckingham Palace, Trafalgar Square, the British Museum, St Paul's, the Tower. Laid out by
hand, set down every 40 m, with the land's height along it and the least she may fly at: 35 m over the ground and the buildings
within reach of her (SIDE either way).
  python3 design/london/build_city_course.py   → www/data/rivers/london-city.json"""
import json, math, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', '..', 'www/data')
KX, KY = 111320 * math.cos(math.radians(51.5)), 111260; SIDE, STEP, UP = 90, 40, 35
LINE = [(-0.1905, 51.5075), (-0.1835, 51.5053), (-0.1770, 51.5042), (-0.1690, 51.5046), (-0.1600, 51.5042), (-0.1525, 51.5026), (-0.1450, 51.5023), (-0.1385, 51.5033), (-0.1320, 51.5060), (-0.1282, 51.5090),
        (-0.1262, 51.5130), (-0.1258, 51.5165), (-0.1215, 51.5185), (-0.1150, 51.5170), (-0.1080, 51.5148), (-0.1000, 51.5126), (-0.0930, 51.5106), (-0.0860, 51.5092), (-0.0790, 51.5088), (-0.0725, 51.5078)]
M = lambda lon, lat: (lon * KX, lat * KY)
dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
def every(P, step):
    out, need = [P[0]], step
    for a, b in zip(P, P[1:]):
        L = dist(a, b); t = need
        while t <= L: out.append((a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L)); t += step
        need = t - L
    return out
def soft(V, w, sd):
    out = []
    for i in range(len(V)):
        n = min(w, i, len(V) - 1 - i); ks = range(-n, n + 1); g = [math.exp(-(k / sd) ** 2 / 2) for k in ks]; out.append(sum(V[i + k] * q for k, q in zip(ks, g)) / sum(g))
    return out
fine = every([M(*q) for q in LINE], 10); S = every(list(zip(soft([p[0] for p in fine], 40, 20), soft([p[1] for p in fine], 40, 20))), STEP)
ask = '\n'.join(f'{x / KX:.7f} {y / KY:.7f}' for x, y in S)
ground = [max(0, float(v or 0)) for v in subprocess.run(['gdallocationinfo', '-valonly', '-wgs84', f'{W}/dem/london/USGS_13_n52w001.tif'], input=ask, capture_output=True, text=True, check=True).stdout.split('\n')[:len(S)]]
top = ground[:]; who = [''] * len(S)
for f in sorted(os.listdir(f'{W}/buildings')):
    if not f.startswith('ldn-'): continue
    for b in json.load(open(f'{W}/buildings/{f}'))['buildings']:
        t = b.get('g', 0) + max(b.get('r') or 0, b.get('e') or 0)
        if t < 30: continue
        P = [M(*q) for q in b['p']]
        if min(dist(P[0], q) for q in S) > 600: continue
        for a, c in zip(P, P[1:] + P[:1]):
            k = max(1, int(dist(a, c) / 15))
            for j in range(k):
                q = (a[0] + (c[0] - a[0]) * j / k, a[1] + (c[1] - a[1]) * j / k)
                for m, p in enumerate(S):
                    if abs(p[0] - q[0]) < SIDE + 30 and dist(p, q) < SIDE + 30 and t > top[m]: top[m] = t; who[m] = b.get('n') or f
want = [t + UP for t in top]
for r in (range(1, len(want)), range(len(want) - 2, -1, -1)):
    for i in r: want[i] = max(want[i], want[i - 1 if r.step > 0 else i + 1] - STEP / 6)
ground = soft(soft(ground, 12, 6), 12, 6)
json.dump({'name': 'London', 'credit': 'Ground Ordnance Survey Terrain 50', 'side': SIDE, 'step': STEP, 'pts': [[round(x / KX, 6), round(y / KY, 6)] for x, y in S], 'bridges': [], 'ground': [round(g, 1) for g in ground], 'clear': [round(w) for w in want]}, open(f'{W}/rivers/london-city.json', 'w'), separators=(',', ':'))
for i in range(0, len(S), 8): print(f'{i * STEP:6d} m  {S[i][0] / KX:.4f},{S[i][1] / KY:.4f}  ground {ground[i]:4.0f}  tops {top[i]:4.0f}  least {want[i]:4.0f}  {who[i]}')
