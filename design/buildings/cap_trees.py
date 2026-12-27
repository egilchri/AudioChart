# Small buildings measured to the top of the trees over them (Portsmouth: garages 28 m tall). After build_town.py:
#
#   KEEP="west,south,east,north;..." python cap_trees.py <building tile id> <work folder's pts.npy>
#
# An unnamed building too tall for its size is measured again from the points under 11 m only, and failing that gets a
# usual height. KEEP: boxes left alone (a downtown's tall, narrow row houses).
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); f = os.path.join(HERE, '..', '..', 'www', 'data', 'buildings', sys.argv[1] + '.json')
J = json.load(open(f)); P = np.load(sys.argv[2], mmap_mode='r'); X, Y = np.asarray(P[:, 0]), np.asarray(P[:, 1]); R = 6378137.0
KEEP = [tuple(map(float, b.split(','))) for b in os.environ.get('KEEP', '').split(';') if b.strip()]
merc = lambda lo, la: (math.radians(lo) * R, math.log(math.tan(math.pi / 4 + math.radians(la) / 2)) * R)
CAP = [(60, 7.5), (150, 13.0), (300, 15.0)]   # (footprint under so many m², ridge believed up to so many m)
again = usual = 0
for b in J['buildings']:
    if 'n' in b or 'g' not in b: continue
    k = math.cos(math.radians(b['p'][0][1])); q = np.array([merc(*p) for p in b['p']]); lo, hi = q.min(0), q.max(0)
    a = abs(sum(q[i - 1][0] * q[i][1] - q[i][0] * q[i - 1][1] for i in range(len(q)))) / 2 * k * k
    cap = next((c for m, c in CAP if a < m), None)
    if cap is None or b['r'] <= cap: continue
    cx, cy = (sum(p[i] for p in b['p']) / len(b['p']) for i in (0, 1))
    if any(w <= cx <= e and s <= cy <= n for w, s, e, n in KEEP): continue
    pts = P[np.flatnonzero((X > lo[0]) & (X < hi[0]) & (Y > lo[1]) & (Y < hi[1]))]; z = pts[:, 2] - b['g']; z = z[(pts[:, 3] != 2) & (z > 1.8) & (z < min(cap, 11))]
    if len(z) >= 8: e, r = np.percentile(z, [12, 85]); again += 1
    else: e, r = (2.5, 4.0) if a < 60 else (5.0, 7.8); usual += 1
    b['e'] = round(float(max(2.2, e)), 1); b['r'] = round(float(max(b['e'] + (0.2 if b['s'] == 'flat' else 1.2), r)), 1)
json.dump(J, open(f, 'w'), separators=(',', ':'))
print(sys.argv[1], again, 'measured again under the trees,', usual, 'given a usual height')
