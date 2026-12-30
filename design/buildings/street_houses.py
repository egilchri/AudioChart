# Some streets' houses and shops, each as it looks: www/data/landmarks/portsmouth-houses.json, for www/js/portsmouthhouses3d.js.
#
#   python street_houses.py <pts.npy>       (run last, after downtown_brick.py; safe to run again)
#   TOWN=kittery python street_houses.py <pts.npy>      (Kittery's Foreside: kittery_houses.json, before fit_houses.py there)
#
# Where each house stands, its size and its roof's heights are the outline's (OpenStreetMap) and the lidar's (USGS, 2019). What it looks
# like is in street_houses.json, written by eye from the City of Portsmouth assessor's photographs (no photograph is kept or published):
# its colours, doors, windows, bays, porches, dormers. Its stock block is marked lm: 'by', left undrawn.
# A house (houses): at, the middle of its outline, or box, its corners where the map had none; s, the street it fronts on (Lincoln Avenue
# unless told); turn l/r, its long front along the drive to that side; ell, more boxes of it; dp, its front part's depth, an ell behind it; over, other outlines it takes in.
# own, a drawing of its own in portsmouthhouses3d.js (cape), from pictures of it, none kept; add, a part built since the map was made.
# A block downtown (blocks): its whole outline raised, its walls sorted here into fronts (a street within sight, by name), plain sides and
# party walls; parts, one outline as two buildings of two heights; own, a drawing of its own in portsmouthown3d.js, ax the two ends of its
# front, left then right as you face it; tall, its eaves and ridge where the lidar can't say; hi, the height over which it is another, narrower one standing in it.
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); WWW = os.path.join(HERE, '..', '..', 'www', 'data'); R = 6378137.0
TOWN = os.environ.get('TOWN', 'portsmouth'); PM = TOWN == 'portsmouth'; f = os.path.join(WWW, 'buildings', TOWN + '.json'); T = json.load(open(f)); SPEC = json.load(open(os.path.join(HERE, 'street_houses.json' if PM else TOWN + '_houses.json')))
LAT = SPEC.get('origin', [0, 43.068])[1]; STREETS = json.load(open(os.path.join(WWW, 'streets', TOWN + '.json')))['ways']; my = 111132.0; mx = 111320 * math.cos(math.radians(LAT)); O = (SPEC.get('origin', [-70.7605])[0], LAT)
xy = lambda p: np.array([(p[0] - O[0]) * mx, (p[1] - O[1]) * my]); ll = lambda q: [round(O[0] + float(q[0]) / mx, 7), round(O[1] + float(q[1]) / my, 7)]
P = np.load(sys.argv[1], mmap_mode='r'); m = np.isin(np.asarray(P[:, 3]), (1, 2)); cl = np.asarray(P[:, 3])[m]; lon = np.degrees(np.asarray(P[:, 0])[m] / R); lat = np.degrees(2 * np.arctan(np.exp(np.asarray(P[:, 1])[m] / R)) - math.pi / 2)
X = np.stack([(lon - O[0]) * mx, (lat - O[1]) * my, np.asarray(P[:, 2])[m]], 1); GR = X[cl == 2]; X = X[cl == 1]; X = X[(np.abs(X[:, 0]) < 800) & (X[:, 1] > -450) & (X[:, 1] < 1250)]
WAY = [xy(p) for p in json.load(open(os.path.join(WWW, 'drone', 'piscataqua.json')))['pts']] if PM else []
LINES = {}
for w in STREETS: LINES.setdefault(w.get('n'), []).append([xy(p) for p in w['p']])
def toway(p, street=None):   # how far to its street, and which way
    best = (1e9, None)
    for way in LINES[street] if street else [WAY]:
        for a, b in zip(way, way[1:]):
            d = b - a; L = np.hypot(*d)
            if L < 0.01: continue
            t = np.clip((p - a) @ d / L / L, 0, 1); q = a + d * t - p; h = np.hypot(*q)
            if h < best[0]: best = (h, q / h)
    return best
def ground(c, r=9):   # what's under it: the lower ground points round it
    while True:
        d = np.hypot(GR[:, 0] - c[0], GR[:, 1] - c[1]) < r
        if d.sum() > 5: return round(float(np.percentile(GR[d, 2], 25)), 2)
        r += 5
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
    if 'box' in s:   # no outline of it on the map: its own box, kept with the others so that trees and birds know of it
        c0 = np.mean([xy(p) for p in s['box']], 0); s['at'] = ll(c0)
        if not any(near(b, s['at']) < .5 for b in T['buildings']): T['buildings'].append(dict(p=s['box'], e=s.get('e', 6), r=s.get('r', 9), s='gable', rc=[105, 102, 104], wc=[236, 234, 226], g=ground(c0), bx=1))
    i = min(range(len(T['buildings'])), key=lambda i: near(T['buildings'][i], s['at']) + (1e6 if 'po' in T['buildings'][i] else 0)); b = T['buildings'][i]
    if near(b, s['at']) > 2: print('NO HOUSE at', s['at']); continue
    q = np.array([xy(p) for p in b['p']]); c = q.mean(0); dist, n = toway(c, s.get('s')); best = None
    for a, e in zip(q, np.roll(q, -1, 0)):   # its front: the side of its own outline nearest to facing the street
        v = e - a; L = np.hypot(*v)
        if L < 2: continue
        for r in (np.array([v[1], -v[0]]) / L, np.array([-v[1], v[0]]) / L):
            if best is None or r @ n + L * 0.004 > best[0]: best = (r @ n + L * 0.004, r)
    n = best[1]; n = np.array([-n[1], n[0]]) if s.get('turn') == 'l' else np.array([n[1], -n[0]]) if s.get('turn') == 'r' else n; rt = np.array([-n[1], n[0]])   # n out of its front, rt to the right as you face it
    loc = np.stack([(q - c) @ rt, (q - c) @ n], 1); B = [[*map(float, (loc[:, 0].min(), loc[:, 0].max(), loc[:, 1].min(), loc[:, 1].max()))]] if s.get('whole') else biggest(loc); B = [[float(loc[:, 0].min()), float(loc[:, 0].max()), float(loc[:, 1].max()) - s['dp'], float(loc[:, 1].max())], [float((k := loc[loc[:, 1] < loc[:, 1].max() - s['dp'] - .6])[:, 0].min()), float(k[:, 0].max()), float(k[:, 1].min()), float(loc[:, 1].max()) - s['dp']]] if 'dp' in s else B; form = s['f']; near_ = X[np.hypot(X[:, 0] - c[0], X[:, 1] - c[1]) < 26]; px, pz = (near_[:, :2] - c) @ rt, (near_[:, :2] - c) @ n; h = near_[:, 2] - b['g']; masses = []
    for k, bx in enumerate(B):
        i0 = (px > bx[0] + .3) & (px < bx[1] - .3) & (pz > bx[2] + .3) & (pz < bx[3] - .3) & (h > 1.8) & (h < 19)
        if i0.sum() < 12 and (k or 'e' not in s): continue
        fm = form if k == 0 else ('gs' if bx[1] - bx[0] > bx[3] - bx[2] else 'gf'); e, r = fit(fm, px[i0], pz[i0], h[i0], bx) if i0.sum() >= 12 else (s['e'], s['r']); med = float(np.median(h[i0])) if i0.any() else e
        if k == 0:
            if 'e' in s: e = s['e']
            if 'r' in s: r = s['r']
            if form not in ('flat', 'mans') and not 0.8 < r - e < 7: e, r = max(b['e'], b['r'] - 4.5), b['r']
            e = min(max(e, 2.7), 14 if 'e' in s else 10.5)
        elif form in ('flat',) or r - e < 0.9 or e < 2.0: fm, e, r = 'shed', max(2.3, med - .3), max(2.6, med + .3)
        if k: r = min(r, masses[0]['r'] - 0.3); e = min(e, masses[0]['e'], r)
        masses.append(dict(b=[round(v, 2) for v in bx], f=fm, e=round(e, 2), r=round(r, 2)))
    for Q in s.get('ell', []): L = np.array([[(xy(p) - c) @ rt, (xy(p) - c) @ n] for p in Q]); bx = [*map(float, (L[:, 0].min(), L[:, 0].max(), L[:, 1].min(), L[:, 1].max()))]; masses.append(dict(b=bx, f='gs' if bx[1] - bx[0] > bx[3] - bx[2] else 'gf', e=round(masses[0]['e'] * .86, 2), r=round(masses[0]['e'] * .86 + 1.7, 2)))
    x0, x1, z0, z1 = masses[0]['b']; o = c + rt * (x0 + x1) / 2 + n * z1
    for M in masses: M['b'] = [round(M['b'][0] - (x0 + x1) / 2, 2), round(M['b'][1] - (x0 + x1) / 2, 2), round(M['b'][2] - z1, 2), round(M['b'][3] - z1, 2)]
    d, _ = toway(o, s.get('s')); ax = math.degrees(math.atan2(n[0], n[1])) % 360
    out.append({**{k: v for k, v in s.items() if k not in ('at', 'e', 'r', 'f', 's', 'turn', 'box', 'ell', 'over', 'whole', 'add', 'dp')}, 'at': ll(o), 'g': b['g'], 'faces': round(ax, 1), 'to': round(d, 1), 'm': masses, 'rc': b['rc']})
    gone.add(i)
    for a in s.get('over', []): gone.update(j for j, b in enumerate(T['buildings']) if near(b, a) < 1)
    for A in s.get('add', []):   # a part newer than the map: its outline kept with the others, for trees, birds and walkers
        c1 = ll(np.mean([xy(p) for p in A['p']], 0)); j = next((j for j, o in enumerate(T['buildings']) if near(o, c1) < .5), None)
        if j is None: T['buildings'].append(dict(p=A['p'], e=A['e'], r=A['r'], s='flat', rc=b['rc'], wc=[236, 234, 226], g=b['g'], bx=1)); j = len(T['buildings']) - 1
        gone.add(j)
    for j, t in enumerate(T['buildings']):   # the porch, the ell cut off it before, and what's left of it: part of this house now
        if j != i and (near(t, ll(o)) < 14) and ('po' in t or (len(t['p']) == 4 and t['s'] == 'flat')):
            Q = np.array([xy(p) for p in t['p']]); L = np.stack([(Q - o) @ rt, (Q - o) @ n], 1); mid = L.mean(0); w = (x1 - x0) / 2
            if 'po' in t and abs(mid[0]) < w + 2.5 and -4 < mid[1] < 4: gone.add(j)
# the blocks
nh = len(gone); rings = [np.array([xy(p) for p in b['p']]) for b in T['buildings']]; mids = np.array([q.mean(0) for q in rings]); blocks = []
def inside(q, p):
    I = False
    for a, b in zip(q, np.roll(q, -1, 0)):
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]: I = not I
    return I
SEG = [(n, a, b) for n, ws in LINES.items() if n for w in ws for a, b in zip(w, w[1:])]; SA = np.array([s[1] for s in SEG]); SV = np.array([s[2] for s in SEG]) - SA; SL = np.maximum((SV ** 2).sum(1), 1e-9)
def sight(i, p, n):   # what a wall looks out on: another building close against it, a street (its name), or neither
    nb = [j for j in np.flatnonzero(np.hypot(*(mids - p).T) < 60) if j != i and not T['buildings'][j].get('po') and not inside(rings[i], mids[j])]
    for d in np.arange(.5, 32, .5):
        q = p + n * d
        if any(inside(rings[j], q) for j in nb): return ('', d)
        h = np.hypot(*(SA + SV * np.clip(((q - SA) * SV).sum(1) / SL, 0, 1)[:, None] - q).T); m = int(h.argmin())
        if h[m] < 1.2: return (SEG[m][0], d)
    return (None, 99)
def runs(i, q, spec):
    q = q[[k for k in range(len(q)) if np.hypot(*(q[k] - q[k - 1])) > .25]]; ar = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(q, np.roll(q, -1, 0)))
    if ar > 0: q = q[::-1]   # clockwise on the map: out of the wall is on the left going round, on the right once north is away from you
    E = []
    for a, b in zip(q, np.roll(q, -1, 0)): v = b - a; L = np.hypot(*v); n = np.array([-v[1], v[0]]) / L; E.append((sight(i, (a + b) / 2, n), v / L, L))
    turn = lambda a, b: math.degrees(math.acos(np.clip(E[a][1] @ E[b][1], -1, 1))); N = len(E); R = []; k0 = next((k for k in range(N) if turn(k - 1, k) > 50), 0)
    for m in range(N):
        k = (k0 + m) % N; w, d = E[k][0]; kind = 'x' if w == '' and d < 1.6 else 's' if w in ('', None) else w
        if E[k][2] < 1.7 and R and turn(k - 1, k) < 50: kind = R[-1][0]   # (a rounded corner's little sides go with the front before)
        if m and kind == R[-1][0] and turn(k - 1, k) < 50: R[-1][1].append(k)
        else: R.append([kind, [k]])
    return [ll(p) for p in q], R
def rounded(p, R, spec):   # an outline's corner made round: 'c' walls round it (block() draws them plain, with the cornice)
    for lo, la, r in spec.get('round', []):
        n = len(p); q = [xy(a) for a in p]; i = min(range(n), key=lambda k: np.hypot(*(q[k] - xy((lo, la))))); u = q[i - 1] - q[i]; v = q[(i + 1) % n] - q[i]; a, b = q[i] + u / np.hypot(*u) * r, q[i] + v / np.hypot(*v) * r; M = 6
        arc = [ll(a * (1 - t) ** 2 + 2 * q[i] * t * (1 - t) + b * t * t) for t in np.linspace(0, 1, M + 1)]; p = p[:i] + arc + p[i + 1:]
        R = [[w, [k + M if k >= i else k for k in ks]] for w, ks in R] + [['c', list(range(i, i + M))]]
    return p, R
def muralled(p, spec):   # which wall of its own a painting is on, and where along it
    if 'mural' not in spec: return {}
    k = min(range(len(p)), key=lambda k: np.hypot(*(xy(p[k]) - xy(spec['mural'][:2])))); return {'mural': [k, *spec['mural'][2:]]}
for a in SPEC.get('gone', []): gone.update(j for j, b in enumerate(T['buildings']) if near(b, a) < 2)   # (pulled down since the map was made)
for s in SPEC['blocks']:
    if 'arch' in s: blocks.append({'own': s['arch'], 'ax': s['ax'], 'p': [s['ax'][0]], 'g': round(ground(np.mean([xy(p) for p in s['ax']], 0)) + s['lift'], 2), 'w': [], 'rc': [110, 110, 110]}); continue
    i = min(range(len(T['buildings'])), key=lambda i: near(T['buildings'][i], s['at'])); b = T['buildings'][i]
    if near(b, s['at']) > 2: print('NO BLOCK at', s['at']); continue
    gone.update([i, *(j for a in s.get('over', []) for j, o in enumerate(T['buildings']) if near(o, a) < 1)]); g = ground(rings[i].mean(0), 30) or b['g']; g = round(min(g, b['g']) + s.get('sit', 0), 2); k = {a: v for a, v in s.items() if a not in ('at', 'hi', 'hc', 'over', 'parts', 'tall', 'lift', 'sit')};   # (sit: the walk before its front stands that much over the lowest ground round it)
    if 'tall' in s: b['e'], b['r'] = s['tall']   # (built since the lidar was flown, or its roof read wrong)
    if 'own' in s: blocks.append({**k, 'p': b['p'], 'g': round(b['g'] + s.get('lift', 0), 2), 'rc': b['rc']}); print('own', s['own']); continue
    if 'parts' in s:   # one outline, two heights: each part raised by itself
        for q in s['parts']: p, R = runs(i, np.array([xy(a) for a in q['q']]), s); blocks.append({**k, **{a: v for a, v in q.items() if a != 'q'}, 'p': p, 'g': g, 'w': R, 'rc': b['rc']}); print('part', q['e'], [(w, len(k)) for w, k in R])
        continue
    p, R = rounded(*runs(i, rings[i], s), s); blocks.append({**k, **muralled(p, s), 'p': p, 'g': g, 'w': R, 'rc': b['rc']})
    if 'hi' in s:
        c = rings[i].mean(0); H = X[(np.hypot(*(X[:, :2] - c).T) < 60)]; H = H[H[:, 2] - g > s['hi']]; H = H[[inside(rings[i], h[:2]) for h in H]]; best = None
        for a in np.radians(np.arange(0, 90, 1)): u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]]); U, V = H[:, :2] @ u, H[:, :2] @ v; lo, hi = np.percentile(U, [.5, 99.5]), np.percentile(V, [.5, 99.5]); A = (lo[1] - lo[0]) * (hi[1] - hi[0]); best = min(best or (1e9,), (A, a, lo, hi), key=lambda t: t[0])
        _, a, lo, hi = best; u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]]); q = np.array([u * x + v * y for x, y in ((lo[0], hi[0]), (lo[1], hi[0]), (lo[1], hi[1]), (lo[0], hi[1]))]); p, R = runs(i, q, s)
        blocks.append({**{'c': s['c'], 'e': round(float(np.median(H[:, 2])) - g, 2)}, **s['hc'], 'p': p, 'g': g, 'w': R, 'rc': b['rc']})
    print('block', s['at'], round(s['e'], 1), [(w, len(k)) for w, k in blocks[-1]['w']])
for i, b in enumerate(T['buildings']):
    if i in gone: b['lm'] = 'by'
json.dump(T, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
# no lidar tree stands inside a building
ft = os.path.join(WWW, 'trees', 'portsmouth.json'); TR = json.load(open(ft)); q = np.array(TR['trees']).reshape(-1, 4); w0, s0 = TR['boxes'][0][:2]; at_ = np.array([xy([w0 + a / 1e6, s0 + b / 1e6]) for a, b in q[:, :2]]); keep = np.ones(len(q), bool)
for r in rings:
    for j in np.nonzero(np.all((at_ > r.min(0)) & (at_ < r.max(0)), 1))[0]: keep[j] &= not inside(r, at_[j])
if not keep.all(): TR['trees'] = q[keep].ravel().tolist(); json.dump(TR, open(ft, 'w'), separators=(',', ':')); print((~keep).sum(), 'trees inside buildings dropped')
# its utility poles, along the north side, clear of the crossings (by eye: every 38 m or so)
poles, run, nxt = [], 0.0, 12.0
for a, b in zip(WAY, WAY[1:]):
    d = b - a; L = float(np.hypot(*d))
    while L > .01 and run + L >= nxt: u = d / L; q = a + u * (nxt - run) + np.array([-u[1], u[0]]) * -SPEC.get('poles', 0); nxt += 38; poles += [ll(q)] if len(poles) < 28 else []   # (Lincoln Avenue's alone, the first 28: the drone's round goes on downtown)
    run += L
lines = []   # other streets' poles and wires: [street, metres to its right going east, from, to (metres along it from its west end), every so many]
for name, off, a0, a1, step in SPEC.get('lines', []):
    pts = sorted((p for w in LINES[name] for p in w), key=lambda p: p[0]); pts = [p for p, n in zip(pts, pts[1:] + [pts[-1] + 9]) if np.hypot(*(n - p)) > .3]; pts = [p for p in pts if p[0] > a0]; run, nxt, L_ = 0.0, 0.0, []
    for a, b in zip(pts, pts[1:]):
        d = b - a; L = float(np.hypot(*d))
        while run + L >= nxt and nxt <= a1: u = d / L; q = a + u * (nxt - run) + np.array([u[1], -u[0]]) * off; L_.append([*ll(q), ground(q, 4)]); nxt += step
        run += L
    lines.append(L_)
dst = os.path.join(WWW, 'landmarks', TOWN + '-houses.json'); json.dump({'credit': SPEC['credit'], 'houses': out, 'blocks': blocks, 'poles': poles, 'lines': lines}, open(dst, 'w'), separators=(',', ':'))
print(len(out), 'houses,', nh - len(out), 'porches folded in,', len(blocks), 'blocks,', len(poles), 'poles ->', os.path.getsize(dst) // 1024, 'KB')
for h in out: print(h['at'], h['faces'], 'to', h['to'], [(m_['f'], m_['e'], m_['r'], [round(m_['b'][1] - m_['b'][0], 1), round(m_['b'][3] - m_['b'][2], 1)]) for m_ in h['m']])
