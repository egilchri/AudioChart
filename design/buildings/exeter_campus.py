# The Exeter Bird's-eye is the Academy's campus and nothing round it: everything drawn there cut to the Academy's own grounds.
#   python exeter_campus.py <the OSM relation 16473964, api/0.6/relation/16473964/full.json>      (last but for campus_trees.py; safe to run again)
# In and out: exeter.json in www/data/{buildings,streets,landmarks,trees}. Out: www/data/landmarks/exeter-campus.png, white where the ground is the campus's
# (the grounds and the streets between their parts), for the ground's shader (bay3d.js campusGround); its box is "box" in landmarks/exeter.json.
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'data'); F = lambda k, n='exeter.json': os.path.join(D, k, n)
E = json.load(open(sys.argv[1]))['elements']; N = {e['id']: (e['lon'], e['lat']) for e in E if e['type'] == 'node'}; W = {e['id']: e['nodes'] for e in E if e['type'] == 'way'}
rings = {'outer': [], 'inner': []}
for role, out in rings.items():
    segs = [list(W[m['ref']]) for m in next(e for e in E if e['type'] == 'relation' and e['id'] == 16473964)['members'] if m['type'] == 'way' and (m['role'] or 'outer') == role]
    while segs:
        r = segs.pop(0)
        while r[0] != r[-1]:
            i = next(i for i, s in enumerate(segs) if r[-1] in (s[0], s[-1])); s = segs.pop(i); r += (s if s[0] == r[-1] else s[::-1])[1:]
        out.append([N[n] for n in r])
pts = [p for r in rings['outer'] for p in r]; BOX = [min(p[0] for p in pts) - .0006, min(p[1] for p in pts) - .0005, max(p[0] for p in pts) + .0006, max(p[1] for p in pts) + .0005]
KX, KY = 111320 * math.cos(math.radians(42.978)), 111132.0; w, h = round((BOX[2] - BOX[0]) * KX), round((BOX[3] - BOX[1]) * KY)   # (a metre a pixel)
px = lambda p: ((p[0] - BOX[0]) / (BOX[2] - BOX[0]) * w, (BOX[3] - p[1]) / (BOX[3] - BOX[1]) * h)
own = Image.new('L', (w, h)); d = ImageDraw.Draw(own)
for r in rings['outer']: d.polygon([px(p) for p in r], fill=255)
for r in rings['inner']: d.polygon([px(p) for p in r], fill=0)
grow = lambda im, m: im.filter(ImageFilter.MaxFilter(2 * m + 1))
OWN, NEAR = np.asarray(grow(own, 2)) > 0, np.asarray(grow(own, 16)) > 0
def inside(M, p): x, y = (int(v) for v in px(p)); return 0 <= x < w and 0 <= y < h and bool(M[y, x])
mid = lambda q: [sum(p[i] for p in q) / len(q) for i in (0, 1)]
def cut(M, q, step=2.0):   # the stretches of a line inside, each as its points and, for each, its number in the whole line (or None)
    runs, run = [], []
    for i, p in enumerate(q):
        if i:
            a = q[i - 1]; n = max(1, int(math.hypot((p[0] - a[0]) * KX, (p[1] - a[1]) * KY) / step)); was = inside(M, a)
            for k in range(1, n + 1):
                c = [a[j] + (p[j] - a[j]) * k / n for j in (0, 1)]; now = inside(M, c)
                if now != was: run.append(([round(v, 7) for v in c], None)); (runs.append(run), run := []) if not now else None
                was = now
        if inside(M, p): run.append((p, i))
    runs.append(run); out = []
    for r in runs:
        r = [x for i, x in enumerate(r) if not i or x[0] != r[i - 1][0]]
        if len(r) > 1 and sum(math.hypot((a[0][0] - b[0][0]) * KX, (a[0][1] - b[0][1]) * KY) for a, b in zip(r, r[1:])) > 5: out.append(r)
    return out
S = json.load(open(F('streets'))); ways = []; road = Image.new('L', (w, h)); d = ImageDraw.Draw(road)
for o in S['ways']:
    for r in cut(NEAR, o['p']):
        if sum(inside(OWN, p) for p, _ in r) == 0 and sum(math.hypot((a[0][0] - b[0][0]) * KX, (a[0][1] - b[0][1]) * KY) for a, b in zip(r, r[1:])) < 40: continue   # (the mouth of a side street)
        at = {i: k for k, (_, i) in enumerate(r) if i is not None}; n = {**o, 'p': [p for p, _ in r]}
        if 'j' in o: n['j'] = [[at[j[0]], *j[1:]] for j in o['j'] if j[0] in at]
        ways.append(n); d.line([px(p) for p in n['p']], fill=255, width=round(o['w'] + 2 * (o.get('k', 0) if o.get('sw') else 0) + 5), joint='curve')
S['ways'] = ways; mask = Image.fromarray(np.maximum(np.asarray(grow(own, 4)), np.asarray(road))); ALL = np.asarray(mask) > 0
B = json.load(open(F('buildings'))); nb = len(B['buildings']); B['buildings'] = [b for b in B['buildings'] if inside(OWN, mid(b['p'])) or b.get('lm') and not b.get('hb') and inside(NEAR, mid(b['p']))]; B['name'] = 'Phillips Exeter Academy'
L = json.load(open(F('landmarks'))); was = {k: len(v) for k, v in L.items() if isinstance(v, list)}; L['box'] = [round(v, 6) for v in BOX]
L['houses'] = [o for o in L['houses'] if inside(OWN, o['at'])]
for k in ('paths', 'fences', 'walls'): L[k] = [{**o, 'p': [p for p, _ in r]} for o in L[k] for r in cut(ALL, o['p'])]
for k in ('hedges', 'steps'): L[k] = [o for o in L[k] if inside(ALL, mid(o['p'] if isinstance(o, dict) else o))]
for k in ('lawns', 'pitches', 'beds', 'seats'): L[k] = [o for o in L[k] if inside(ALL, mid(o['p'] if isinstance(o, dict) else o)) and np.mean([inside(ALL, p) for p in (o['p'] if isinstance(o, dict) else o)]) > .6]
pt = lambda o: o if not isinstance(o, dict) else o.get('p') or o.get('at') or o.get('h')
for k in ('benches', 'lamps', 'trees', 'diamonds'): L[k] = [o for o in L[k] if inside(ALL, pt(o)[:2])]
T = json.load(open(F('trees'))); w0, s0 = T['boxes'][0][:2]; q = T['trees']; keep = [i for i in range(0, len(q), 4) if inside(ALL, (w0 + q[i] / 1e6, s0 + q[i + 1] / 1e6))]; nt = len(q) // 4; T['trees'] = [v for i in keep for v in q[i:i + 4]]
if os.environ.get('CUT'):      # (v1396's, the campus and nothing round it; since v1401 it stands in its town, and only the mask is made)
  for k, o in (('streets', S), ('buildings', B), ('landmarks', L), ('trees', T)): json.dump(o, open(F(k), 'w'), separators=(',', ':'), ensure_ascii=False)
mask.filter(ImageFilter.GaussianBlur(1.6)).save(F('landmarks', 'exeter-campus.png'), optimize=True)
print(w, h, 'buildings', nb, len(B['buildings']), 'trees', nt, len(keep), 'ways', len(ways), {k: (v, len(L[k])) for k, v in was.items()}, os.path.getsize(F('landmarks', 'exeter-campus.png')))
