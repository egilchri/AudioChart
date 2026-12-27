# One street's houses, each as it looks: www/data/landmarks/portsmouth-houses.json, for www/js/portsmouthhouses3d.js.
#
#   python street_houses.py <pts.npy>       (run last, after downtown_brick.py; safe to run again)
#
# Where each house stands, its size and its roof's heights are the outline's (OpenStreetMap) and the lidar's (USGS, 2019). What it looks
# like is in street_houses.json, written by eye from the City of Portsmouth assessor's photographs (no photograph is kept or published):
# its colours, doors, windows, bays, porches, dormers. Its stock block is marked lm: 'by', left undrawn.
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); WWW = os.path.join(HERE, '..', '..', 'www', 'data'); R = 6378137.0
f = os.path.join(WWW, 'buildings', 'portsmouth.json'); T = json.load(open(f)); SPEC = json.load(open(os.path.join(HERE, 'street_houses.json')))
LAT = 43.068; my = 111132.0; mx = 111320 * math.cos(math.radians(LAT)); O = (-70.7605, LAT)
xy = lambda p: np.array([(p[0] - O[0]) * mx, (p[1] - O[1]) * my]); ll = lambda q: [round(O[0] + float(q[0]) / mx, 7), round(O[1] + float(q[1]) / my, 7)]
P = np.load(sys.argv[1], mmap_mode='r'); m = np.asarray(P[:, 3]) == 1; lon = np.degrees(np.asarray(P[:, 0])[m] / R); lat = np.degrees(2 * np.arctan(np.exp(np.asarray(P[:, 1])[m] / R)) - math.pi / 2)
X = np.stack([(lon - O[0]) * mx, (lat - O[1]) * my, np.asarray(P[:, 2])[m]], 1); X = X[(np.abs(X[:, 0]) < 700) & (np.abs(X[:, 1]) < 400)]
WAY = [xy(p) for p in json.load(open(os.path.join(WWW, 'drone', 'piscataqua.json')))['pts']]
def toway(p):
    best = (1e9, None)
    for a, b in zip(WAY, WAY[1:]):
        d = b - a; L = np.hypot(*d)
        if L < 0.01: continue
        t = np.clip((p - a) @ d / L / L, 0, 1); q = a + d * t - p; h = np.hypot(*q)
        if h < best[0]: best = (h, q / h)
    return best
def biggest(q):   # the largest upright box inside an outline (its corners in the house's own frame): the main house, without its ells
    st = 0.4; x0, z0 = q.min(0); x1, z1 = q.max(0); nx, nz = int((x1 - x0) / st), int((z1 - z0) / st)
    gx, gz = np.meshgrid(x0 + (np.arange(nx) + .5) * st, z0 + (np.arange(nz) + .5) * st); In = np.zeros(gx.shape, bool)
    for (ax, az), (bx, bz) in zip(q, np.roll(q, -1, 0)):
        c = ((az > gz) != (bz > gz)); In ^= c & (gx < (bx - ax) * (gz - az) / (bz - az + 1e-12) + ax)
    def best(M):
        H = np.zeros(nx, int); B = (0, 0, 0, 0, 0)
        for r in range(nz):
            H = np.where(M[r], H + 1, 0)
            for i in range(nx):
                h = 10 ** 6
                for j in range(i, nx):
                    h = min(h, H[j])
                    if not h: break
                    if h * (j - i + 1) > B[0]: B = (h * (j - i + 1), i, j + 1, r - h + 1, r + 1)
        return B
    out = []
    for k in range(3):
        n, i, j, r0, r1 = best(In)
        w, d = (j - i) * st, (r1 - r0) * st
        if n * st * st < (20 if k == 0 else 7) or min(w, d) < (1.6 if k else 3): break
        In[r0:r1, i:j] = False; out.append([x0 + i * st, x0 + j * st, z0 + r0 * st, z0 + r1 * st])
    return out
def fit(form, x, z, h, b):   # its eaves and ridge, through the points on that shape of roof; the tree over it and the porch below it left out
    x0, x1, z0, z1 = b; w, d = (x1 - x0) / 2, (z1 - z0) / 2; u, v = np.abs(x - (x0 + x1) / 2) / w, np.abs(z - (z0 + z1) / 2) / d
    if form == 'flat': return [float(np.median(h))] * 2
    k = 1 - (u if form == 'gf' else v if form in ('gs', 'gamb') else np.maximum(u - max(0, 1 - d / w), 0) / min(1, d / w) if w > d else np.maximum(v - max(0, 1 - w / d), 0) / min(1, w / d))
    if form in ('hip', 'mans'): k = 1 - np.clip(np.maximum(1 - np.minimum((1 - u) * w, (1 - v) * d) / min(w, d), 0), 0, 1)
    A = np.stack([1 - k, k], 1); wt = np.ones(len(h)); s = [np.percentile(h, 20), np.percentile(h, 90)]
    for _ in range(25): s = np.linalg.lstsq(A * wt[:, None], h * wt, rcond=None)[0]; wt = 1 / np.sqrt(np.maximum(np.abs(A @ s - h), 0.08))
    return [float(s[0]), float(s[1])]
out, gone = [], set()
near = lambda b, at: np.hypot(*(np.mean([xy(p) for p in b['p']], 0) - xy(at)))
for s in SPEC['houses']:
    i = min(range(len(T['buildings'])), key=lambda i: near(T['buildings'][i], s['at']) + (1e6 if 'po' in T['buildings'][i] else 0)); b = T['buildings'][i]
    if near(b, s['at']) > 2: print('NO HOUSE at', s['at']); continue
    q = np.array([xy(p) for p in b['p']]); c = q.mean(0); dist, n = toway(c); best = None
    for a, e in zip(q, np.roll(q, -1, 0)):   # its front: the side of its own outline nearest to facing the street
        v = e - a; L = np.hypot(*v)
        if L < 2: continue
        for r in (np.array([v[1], -v[0]]) / L, np.array([-v[1], v[0]]) / L):
            if best is None or r @ n + L * 0.004 > best[0]: best = (r @ n + L * 0.004, r)
    n = best[1]; rt = np.array([-n[1], n[0]])   # n out of its front, rt to the right as you face it
    loc = np.stack([(q - c) @ rt, (q - c) @ n], 1); B = biggest(loc); form = s['f']; near_ = X[np.hypot(X[:, 0] - c[0], X[:, 1] - c[1]) < 26]; px, pz = (near_[:, :2] - c) @ rt, (near_[:, :2] - c) @ n; h = near_[:, 2] - b['g']; masses = []
    for k, bx in enumerate(B):
        i0 = (px > bx[0] + .3) & (px < bx[1] - .3) & (pz > bx[2] + .3) & (pz < bx[3] - .3) & (h > 1.8) & (h < 19)
        if i0.sum() < 12: continue
        fm = form if k == 0 else ('gs' if bx[1] - bx[0] > bx[3] - bx[2] else 'gf'); e, r = fit(fm, px[i0], pz[i0], h[i0], bx); med = float(np.median(h[i0]))
        if k == 0:
            if 'e' in s: e = s['e']
            if 'r' in s: r = s['r']
            if form not in ('flat', 'mans') and not 0.8 < r - e < 7: e, r = max(b['e'], b['r'] - 4.5), b['r']
            e = min(max(e, 2.7), 10.5)
        elif form in ('flat',) or r - e < 0.9 or e < 2.0: fm, e, r = 'shed', max(2.3, med - .3), max(2.6, med + .3)
        if k: r = min(r, masses[0]['r'] - 0.3); e = min(e, masses[0]['e'], r)
        masses.append(dict(b=[round(v, 2) for v in bx], f=fm, e=round(e, 2), r=round(r, 2)))
    x0, x1, z0, z1 = masses[0]['b']; o = c + rt * (x0 + x1) / 2 + n * z1
    for M in masses: M['b'] = [round(M['b'][0] - (x0 + x1) / 2, 2), round(M['b'][1] - (x0 + x1) / 2, 2), round(M['b'][2] - z1, 2), round(M['b'][3] - z1, 2)]
    d, _ = toway(o); ax = math.degrees(math.atan2(n[0], n[1])) % 360
    out.append({**{k: v for k, v in s.items() if k not in ('at', 'e', 'r', 'f')}, 'at': ll(o), 'g': b['g'], 'faces': round(ax, 1), 'to': round(d, 1), 'm': masses, 'rc': b['rc']})
    gone.add(i)
    for j, t in enumerate(T['buildings']):   # the porch, the ell cut off it before, and what's left of it: part of this house now
        if j != i and (near(t, ll(o)) < 14) and ('po' in t or (len(t['p']) == 4 and t['s'] == 'flat')):
            Q = np.array([xy(p) for p in t['p']]); L = np.stack([(Q - o) @ rt, (Q - o) @ n], 1); mid = L.mean(0); w = (x1 - x0) / 2
            if 'po' in t and abs(mid[0]) < w + 2.5 and -4 < mid[1] < 4: gone.add(j)
for i, b in enumerate(T['buildings']):
    if i in gone: b['lm'] = 'by'
json.dump(T, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
# its utility poles, along the north side, clear of the crossings (by eye: every 38 m or so)
poles, run, nxt = [], 0.0, 12.0
for a, b in zip(WAY, WAY[1:]):
    d = b - a; L = float(np.hypot(*d))
    while L > .01 and run + L >= nxt: u = d / L; q = a + u * (nxt - run) + np.array([-u[1], u[0]]) * -SPEC['poles']; poles.append(ll(q)); nxt += 38
    run += L
dst = os.path.join(WWW, 'landmarks', 'portsmouth-houses.json'); json.dump({'credit': SPEC['credit'], 'houses': out, 'poles': poles}, open(dst, 'w'), separators=(',', ':'))
print(len(out), 'houses,', len(gone) - len(out), 'porches folded in,', len(poles), 'poles ->', os.path.getsize(dst) // 1024, 'KB')
for h in out: print(h['at'], h['faces'], 'to', h['to'], [(m_['f'], m_['e'], m_['r'], [round(m_['b'][1] - m_['b'][0], 1), round(m_['b'][3] - m_['b'][2], 1)]) for m_ in h['m']])
