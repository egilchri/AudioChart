# The town of Exeter past the lidar tile round the Academy (exeter.json), so the campus stands in its town (asked 2027-01-01), and the town's rivers.
#   python exeter_town.py <osm.json of buildings> <osm.json of everything> <naip.jpg> <dem.tif>      (photo and 3DEP ground of BB, both asked for with adjustAspectRatio=false)
# Out: www/data/buildings/exeter-town.json: outlines OpenStreetMap's, roof colours the photo's, ground 3DEP's. Their heights are NOT measured: by kind and size,
#      as the measured houses next door run. And www/data/parkwater/exeter.json: the Exeter River over the old dam's ledges, and the pools under String Bridge, for parkwater3d.js.
import json, math, os, sys, zlib
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'data'); BB = W, S, E, N = -70.9685, 42.9695, -70.9345, 42.9905; KX, KY = 111320 * math.cos(math.radians(42.98)), 111132.0
near = json.load(open(os.path.join(D, 'buildings', 'exeter.json'))); w, s, e, n = near['bbox']; inn = lambda x, y: w <= x < e and s <= y < n
img, dem = np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(float), np.asarray(Image.open(sys.argv[4])); px = lambda A, x, y: (min(A.shape[0] - 1, max(0, int((N - y) / (N - S) * A.shape[0]))), min(A.shape[1] - 1, max(0, int((x - W) / (E - W) * A.shape[1]))))
walls = [b['wc'] for b in near['buildings'] if not b.get('lm') and not b.get('bk')]; out, k = [], 0
for o in json.load(open(sys.argv[1]))['elements']:
    g, t = o.get('geometry'), o.get('tags') or {}; kind = t.get('building')
    if not g or not kind or kind in ('roof', 'no', 'construction') or t.get('location') == 'underground': continue
    P = [(q['lon'], q['lat']) for q in g]; P = P[:-1] if P[0] == P[-1] else P
    if len(P) < 3: continue
    x, y = (sum(q[i] for q in P) / len(P) for i in (0, 1))
    if inn(x, y) or not (W < x < E and S < y < N): continue
    Q = [((a - x) * KX, (b - y) * KY) for a, b in P]; A = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(Q, Q[1:] + Q[:1]))) / 2
    if A < 12: continue
    u = zlib.crc32(str(o['id']).encode()) % 1000 / 1000; small = A < 55 or kind in ('garage', 'garages', 'shed', 'carport'); big = A > 420 or kind in ('commercial', 'industrial', 'retail', 'school', 'warehouse')
    if kind == 'static_caravan': eave, top, form = 2.6, 3.4, 'gable'
    elif big: eave = (9.5 if kind == 'apartments' else 6 if A < 2500 else 7.5) + u; top, form = eave + (3 if kind == 'apartments' and A < 1500 else 0), 'flat'
    elif small: eave, top, form = 2.5, 3.9 + u * .6, 'gable'
    else: two = u < .68 and A < 260; eave = (5.3 if two else 3) + u * .5; top = eave + min(3.4, 1.9 + math.sqrt(A) * .11); form = 'gable'
    if form == 'gable' and len(P) != 4: form = 'flat'      # (an L or a T: hipped by terrain3d.js, the tile's `hip`)
    if form == 'flat' and small: top = eave
    i, j = px(img, x, y); c = np.median(img[max(0, i - 2):i + 3, max(0, j - 2):j + 3].reshape(-1, 3), 0)
    if c[1] > max(c[0], c[2]) + 5: c = np.array([104, 101, 97.]) + u * 30      # (a tree over it)
    b = {'p': [[round(a, 7), round(v, 7)] for a, v in P], 'e': round(eave, 1), 'r': round(top, 1), 's': form, 'rc': [int(v) for v in c.clip(50, 225)], 'wc': walls[zlib.crc32(b'w%d' % k) % len(walls)], 'g': round(float(min(dem[px(dem, *q)] for q in P)), 2)}
    if b['g'] < 0.3: continue
    out.append(b); k += 1
json.dump({'name': 'Exeter, New Hampshire', 'hip': 1, 'bbox': list(BB), 'credit': 'Buildings © OpenStreetMap contributors (ODbL); roof colours from USDA NAIP', 'datum': 'metres; g (ground) is NAVD88, from USGS 3DEP; heights by kind and size, not measured', 'piers': [], 'buildings': out}, open(os.path.join(D, 'buildings', 'exeter-town.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
ways = {o['id']: o for o in json.load(open(sys.argv[2]))['elements'] if o['type'] == 'way'}; ring = lambda i: [[round(q['lon'], 6), round(q['lat'], 6)] for q in ways[i]['geometry'][:-1]]
def clip(R, lat):      # (the south end of the box: what's past it is out of the picture)
    o = []
    for a, b in zip(R, R[1:] + R[:1]):
        if a[1] >= lat: o.append(a)
        if (a[1] >= lat) != (b[1] >= lat): o.append([round(a[0] + (b[0] - a[0]) * (lat - a[1]) / (b[1] - a[1]), 6), lat])
    return o
BROWN = [.055, .05, .03]; R = [('Exeter River', 6.06, 46908627), ('Exeter River at String Bridge', 3.5, 1280738843), ('Little River', 6.06, 1379193307)]
json.dump({'credit': 'River shores © OpenStreetMap contributors', 'west': W, 'south': S, 'shrubs': [], 'banks': [], 'waters': [{'name': a, 'level': l, 'rgb': BROWN, 'outer': [clip(ring(i), 42.965)], 'inner': []} for a, l, i in R]}, open(os.path.join(D, 'parkwater', 'exeter.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(out), 'buildings', os.path.getsize(os.path.join(D, 'buildings', 'exeter-town.json')) // 1024, 'KB')
