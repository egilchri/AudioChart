# Strawbery Banke's and Prescott Park's grounds: www/data/landmarks/strawbery-banke.json, for www/js/strawberybanke3d.js.
#
#   python strawbery.py <osm.json>       (OpenStreetMap's ways round there, tagged: [{ t: tags, g: [[lon, lat], ...] }, ...]; safe to run again)
#
# Walks, flower beds, gardens and the burial ground are where OpenStreetMap has them; what's in them (which flowers, each stone) is not surveyed.
# Marks the buildings drawn by hand there (Sheafe Warehouse, the South Ward Meetinghouse, the museum's greenhouse), and lays the museum's lanes in gravel, not asphalt.
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'www', 'data'); O = json.load(open(sys.argv[1]))
load = lambda *p: json.load(open(os.path.join(D, *p)))
def save(o, *p): json.dump(o, open(os.path.join(D, *p), 'w'), separators=(',', ':'), ensure_ascii=False)
mx = 111320 * math.cos(math.radians(43.0765)); my = 111132.0; O0 = (-70.752, 43.0765); XY = lambda p: np.array([(p[0] - O0[0]) * mx, (p[1] - O0[1]) * my]); R6 = lambda g: [[round(a, 6), round(b, 6)] for a, b in g]
X2 = lambda a, b: a[0] * b[1] - a[1] * b[0]
def dist(p, line):
    b = 1e9
    for a, c in zip(line, line[1:]): v = c - a; t = np.clip((p - a) @ v / max(v @ v, 1e-9), 0, 1); b = min(b, float(np.hypot(*(a + v * t - p))))
    return b
ST = load('streets', 'portsmouth.json'); LANES = ('Puddle Lane', 'Jefferson Street', 'Mast Lane', 'Horse Lane', 'Whidden Place', 'Atkinson Street')
for w in ST['ways']:
    if w['c'] == 'ser' and (w.get('n') in LANES or (not w.get('n') and -70.7524 < w['p'][0][0] < -70.7521 and 43.0760 < w['p'][0][1] < 43.0765)): w['u'] = 1   # (unpaved)
save(ST, 'streets', 'portsmouth.json')
roads = [([XY(p) for p in w['p']], w['w'] / 2 + (w.get('k', 0) if w.get('sw') else 0)) for w in ST['ways'] if w['c'] != 'ser']
near = lambda p, r: any(dist(p, q) < h + r for q, h in roads)
paths, beds, rings, gardens, yard = [], [], [], {}, None
for o in O:
    t, g = o['t'], o['g']; q = [XY(p) for p in g]; c = np.mean(q[:-1] if len(q) > 1 else q, 0); lon, lat = np.mean(g, 0)
    park = lon > -70.7527 and 43.0753 < lat < 43.0777; mus = -70.7541 < lon < -70.7520 and 43.0749 < lat < 43.0769
    if t.get('landuse') == 'flowerbed' and lon > -70.752: beds.append(R6(g[:-1]))
    if t.get('leisure') == 'garden': gardens[t['name']] = R6(g[:-1])
    if t.get('landuse') == 'cemetery': yard = R6(g[:-1])
    if t.get('highway') != 'footway' or not (park or mus) or t.get('footway') in ('crossing', 'sidewalk'): continue
    if g[0] == g[-1] and len(g) > 9:
        r = float(np.mean([np.hypot(*(p - c)) for p in q[:-1]]))
        if r < 9: rings.append([round(O0[0] + c[0] / mx, 7), round(O0[1] + c[1] / my, 7), round(r, 1)])
        if r > 9: continue
    keep = []; runs = []   # (cut where it runs along or over a street)
    for a, b in zip(q, q[1:]):
        n = max(1, int(np.hypot(*(b - a)) / 2))
        for k in range(n + (b is q[-1])): p = a + (b - a) * k / n; keep.append((p, near(p, .4)))
    run = []
    for p, bad in keep + [(None, True)]:
        if bad:
            if len(run) > 2: runs.append(run)
            run = []
        else: run.append(p)
    def thin(r): return [r[0]] + [r[i] for i in range(1, len(r) - 1) if abs(X2(r[i] - r[i - 1], r[i + 1] - r[i])) > .004] + [r[-1]]
    m = 'b' if 'paving' in t.get('surface', '') or t.get('surface') == 'brick' or (park and lat > 43.0766) else 'g'
    for r in runs: paths.append({'p': R6([(O0[0] + p[0] / mx, O0[1] + p[1] / my) for p in thin(r)]), 'w': 2.2 if park else 1.5, 'm': m})
def box(f, name, bearing):   # a building's own box: its middle, which way its front looks, its size
    T = load('buildings', f); b = next(b for b in T['buildings'] if b.get('n') == name) if isinstance(name, str) else min(T['buildings'], key=lambda b: float(np.hypot(*(np.mean([XY(p) for p in b['p']], 0) - XY(name))))); a = math.radians(bearing); n = np.array([math.sin(a), math.cos(a)]); q = np.array([XY(p) for p in b['p']])
    v = q[1:] - q[:-1]; k = max(v, key=lambda e: np.hypot(*e) * (abs(e @ n) / np.hypot(*e) > .7)); n = k / np.hypot(*k) * np.sign(k @ n); rt = np.array([-n[1], n[0]]); u, w = q @ rt, q @ n
    c = rt * (u.min() + u.max()) / 2 + n * w.max(); b['lm'] = 'by'; save(T, 'buildings', f); return {'at': [round(O0[0] + c[0] / mx, 7), round(O0[1] + c[1] / my, 7)], 'g': b['g'], 'faces': round(math.degrees(math.atan2(n[0], n[1])) % 360, 1), 'w': round(float(np.ptp(u)), 1), 'd': round(float(np.ptp(w)), 1)}
out = {'credit': 'Walks and gardens © OpenStreetMap contributors (ODbL)', 'paths': paths, 'beds': beds, 'rings': rings, 'formal': gardens['Presscott Park Formal Garden'], 'veg': gardens['Community Gardens'], 'graves': yard,
       'sheafe': box('kittery.json', 'Sheafe Warehouse', 63), 'glass': box('portsmouth.json', (-70.7534258, 43.0753839), 157), 'meeting': box('portsmouth-south-end.json', 'South Ward Meetinghouse', 80)}
save(out, 'landmarks', 'strawbery-banke.json'); print(len(paths), 'walks', len(beds), 'beds', rings, out['sheafe'], out['meeting'])
