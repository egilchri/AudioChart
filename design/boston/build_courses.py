#!/usr/bin/env python3
"""Boston's two helicopter courses (tours3d.js; v1367, asked: "Start the tours"), laid out by hand off the chart, smoothed, set
down every 40 m:
  the harbor: over the water, from off Castle Island up the main channel to downtown,
    in over the end of the Navy Yard by the Constitution, and on to the Tobin
  the Charles: from the Charlestown Bridge over the Zakim, up the basin to the Harvard Bridge, then south, close by Fenway Park and over the Fens
    With the land's height along it (from the foot of each building near, off the lidar; 0 over the river), which her height is
    measured from, and the least she may fly at: 35 m over the roofs and bridge towers within reach of her (SIDE either way)
  python3 design/boston/build_courses.py   → www/data/rivers/boston-harbor.json, boston-charles.json
After the building tiles are rebuilt, run it again."""
import glob, json, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); KX, KY = 111320 * math.cos(math.radians(42.36)), 111132
SIDE, STEP, UP = 90, 40, 35
HARBOR = [(-71.0040, 42.3375), (-71.0120, 42.3425), (-71.0215, 42.3478), (-71.0320, 42.3535), (-71.0400, 42.3563), (-71.0442, 42.3588), (-71.0452, 42.3622), (-71.0453, 42.3650), (-71.0475, 42.3675), (-71.0510, 42.3692), (-71.0531, 42.3706), (-71.0532, 42.3728), (-71.0500, 42.3746), (-71.0470, 42.3766), (-71.0464, 42.3798), (-71.0470, 42.3820)]
CHARLES = [(-71.0545, 42.3702), (-71.0600, 42.3692), (-71.0632, 42.36875), (-71.0680, 42.3694), (-71.0725, 42.3680), (-71.0757, 42.3645), (-71.0772, 42.3610), (-71.0800, 42.3575), (-71.0850, 42.3550), (-71.0910, 42.3536), (-71.0970, 42.3535), (-71.1000, 42.3532), (-71.1010, 42.3516),
           (-71.0999, 42.3490), (-71.0980, 42.3447), (-71.0965, 42.3425), (-71.0935, 42.3411), (-71.0905, 42.3400)]
M = lambda p: (p[0] * KX, p[1] * KY); dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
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
def lay(line): f = every([M(q) for q in line], 10); return every(list(zip(soft([p[0] for p in f], 30, 13), soft([p[1] for p in f], 30, 13))), STEP)
def bend(S): return min(STEP / max(1e-6, abs((math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi) % (2 * math.pi) - math.pi)) for a, b, c in zip(S, S[1:], S[2:]))
def save(name, d, S): json.dump({**d, 'side': SIDE, 'step': STEP, 'pts': [[round(x / KX, 6), round(y / KY, 6)] for x, y in S], 'bridges': []}, open(os.path.join(ROOT, f'www/data/rivers/{name}.json'), 'w'), separators=(',', ':'))
def seg(p, a, b): L = dist(a, b) or 1; t = max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L / L)); return dist(p, (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
E = []
for f in json.load(open(os.path.join(ROOT, 'www/data/regions/boston-harbor/land.geojson')))['features']:
    g = f['geometry']
    if 'Polygon' in g['type']:
        for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            for r in p: E += [(M(a), M(b)) for a, b in zip(r, r[1:]) if -71.13 < a[0] < -70.98 and 42.32 < a[1] < 42.40]
B = []   # (every building's walls, a point every 15 m: x, y, its foot, its top)
for f in glob.glob(os.path.join(ROOT, 'www/data/buildings/bos-*.json')):
    for b in json.load(open(f))['buildings']:
        if not (-71.115 < b['p'][0][0] < -70.99 and 42.33 < b['p'][0][1] < 42.40): continue
        g = b.get('g') or 0; t = g + max(b.get('r') or 0, b.get('e') or 0); P = [M(q) for q in b['p']]
        for a, c in zip(P, P[1:] + P[:1]):
            k = max(1, int(dist(a, c) / 15)); B += [(a[0] + (c[0] - a[0]) * j / k, a[1] + (c[1] - a[1]) * j / k, g, t) for j in range(k)]
for q in json.load(open(os.path.join(ROOT, 'www/data/landmarks/boston.json'))): x, y = M((q['lon'], q['lat'])); B.append((x, y, q['g'], q['g'] + q['y']))
for b in json.load(open(os.path.join(ROOT, 'www/data/bridges/boston-harbor.json')))['bridges']:
    for t in b.get('towers') or []: x, y = M((t['lon'], t['lat'])); B.append((x, y, 0, t['top']))

def tops(S):
    top, foot = [0] * len(S), [None] * len(S)
    for i, p in enumerate(S):
        n = [(math.hypot(q[0] - p[0], q[1] - p[1]), q) for q in B if abs(q[0] - p[0]) < 150 and abs(q[1] - p[1]) < 150]
        top[i] = max([q[3] for d, q in n if d < SIDE + 40], default=0); near = sorted(n)[:12]; foot[i] = sorted(q[2] for d, q in near)[len(near) // 2] if near and near[0][0] < 90 else 0
    return top, foot
S = lay(HARBOR); top, _ = tops(S); sh = [min(seg(p, a, b) for a, b in E) for p in S]; save('boston-harbor', {'name': 'Boston Harbor', 'credit': 'NOAA charts'}, S)
print('harbor', (len(S) - 1) * STEP, 'm; tightest bend', round(bend(S)), 'm; nearest a shore', round(min(sh)), 'm; tallest within reach', round(max(top)), 'm')
S = lay(CHARLES); top, foot = tops(S); want = [t + UP if t else 0 for t in top]
for r in (range(1, len(want)), range(len(want) - 2, -1, -1)):   # (no steeper than she climbs: 1 in 6)
    for i in r: want[i] = max(want[i], want[i - 1 if r.step > 0 else i + 1] - STEP / 6)
foot = soft(soft(foot, 12, 6), 12, 6)
save('boston-charles', {'name': 'The Charles', 'credit': 'Heights USGS 3DEP lidar', 'ground': [round(g, 1) for g in foot], 'clear': [round(w) for w in want]}, S)
print('Charles', (len(S) - 1) * STEP, 'm; tightest bend', round(bend(S)), 'm')
for i in range(0, len(S), 5): print(f'{i * STEP:6d} m  {S[i][0] / KX:.4f},{S[i][1] / KY:.4f}  ground {foot[i]:4.1f}  tops {top[i]:4.0f}  least {want[i]:4.0f}')
