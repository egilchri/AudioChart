# The clapboard houses among the Exeter campus's halls, whose L and T outlines the town's own roofs leave flat: each outline cut into up to four
# rectangles in the house's own frame, each rectangle's roof (its height, which way its ridge goes) off the lidar. Its front is its side nearest a street.
#   python exeter_houses.py <work folder's pts.npy>      (after exeter_tile.py after, and exeter.py)
# In: the building tile. Out: the tile, those houses marked 'by' (drawn by hand), and "houses" in www/data/landmarks/exeter.json for exetercampus3d.js
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'www', 'data'); TF, LF = os.path.join(D, 'buildings', 'exeter.json'), os.path.join(D, 'landmarks', 'exeter.json')
T, L = json.load(open(TF)), json.load(open(LF)); B = T['buildings']; ways = json.load(open(os.path.join(D, 'streets', 'exeter.json')))['ways']
BOX = (-70.9546, 42.9746, -70.9460, 42.9823); R = 6378137.0; KY = 111132.0
ctr = lambda p: [sum(q[i] for q in p) / len(p) for i in (0, 1)]
P = np.load(sys.argv[1], mmap_mode='r'); X, Y = np.asarray(P[:, 0]), np.asarray(P[:, 1]); mx = lambda o: math.radians(o) * R; my = lambda a: math.log(math.tan(math.pi / 4 + math.radians(a) / 2)) * R
k = (X > mx(BOX[0]) - 50) & (X < mx(BOX[2]) + 50) & (Y > my(BOX[1]) - 50) & (Y < my(BOX[3]) + 50) & (np.asarray(P[:, 4]) == np.asarray(P[:, 5])); P = np.asarray(P[k]); X, Y = P[:, 0], P[:, 1]; print(len(P), 'points')
CELL = 0.5
def biggest(M, todo):   # the rectangle inside the outline that covers the most of what's left
    best = (0,); h = np.zeros(M.shape[1], int); S = np.pad(todo.astype(int).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    for r in range(M.shape[0]):
        h = np.where(M[r], h + 1, 0); st = []
        for c in range(M.shape[1] + 1):
            v, s = (h[c] if c < M.shape[1] else 0), c
            while st and st[-1][1] >= v:
                s, w = st.pop(); r0 = r - w + 1
                if w * (c - s) > best[0]:
                    n = S[r + 1, c] - S[r0, c] - S[r + 1, s] + S[r0, s]
                    if n > best[0]: best = (n, s, c, r0, r + 1)
            st.append((s, v))
    return best
out = []
for b in B:
    c = ctr(b['p']); kx = 111320 * math.cos(math.radians(c[1]))
    if not (BOX[0] < c[0] < BOX[2] and BOX[1] < c[1] < BOX[3]) or b.get('po') or b.get('bk') or (b.get('lm') and not b.get('hb')): continue
    Q = np.array([[(q[0] - c[0]) * kx, (q[1] - c[1]) * KY] for q in b['p']]); Q = Q[:-1] if np.hypot(*(Q[0] - Q[-1])) < .05 else Q; N = np.roll(Q, -1, 0); E = N - Q; A = abs((Q[:, 0] * N[:, 1] - N[:, 0] * Q[:, 1]).sum()) / 2
    if A < 75 or A > 560 or b['r'] < 4: continue
    a0 = math.atan2(*E[np.hypot(*E.T).argmax()][::-1])   # its long side's way
    st = min(((math.hypot((x[0] + y[0]) / 2 * 1 - c[0], ((x[1] + y[1]) / 2 - c[1]) * KY / kx), (x, y)) for w in ways for x, y in zip(w['p'], w['p'][1:])), key=lambda s: s[0])[1]
    s0, s1 = [np.array([(q[0] - c[0]) * kx, (q[1] - c[1]) * KY]) for q in st]; t = np.clip(-(s0 @ (s1 - s0)) / max(1e-6, (s1 - s0) @ (s1 - s0)), 0, 1); to = s0 + (s1 - s0) * t
    f = max((a0 + i * math.pi / 2 for i in range(4)), key=lambda a: math.cos(a) * to[0] + math.sin(a) * to[1]); o = np.array([math.cos(f), math.sin(f)]); r = np.array([-o[1], o[0]])   # out of the front, and right as you face it
    U = np.stack([Q @ r, Q @ o], 1); lo, hi = U.min(0), U.max(0); mid = (lo + hi) / 2; U -= mid; lo, hi = lo - mid, hi - mid; n = np.maximum(1, np.round((hi - lo) / CELL).astype(int)); cs = (hi - lo) / n
    gx, gz = lo[0] + (np.arange(n[0]) + .5) * cs[0], lo[1] + (np.arange(n[1]) + .5) * cs[1]; M = np.zeros((n[1], n[0]), bool); V = np.roll(U, -1, 0)
    for j, z in enumerate(gz):
        for p, q in zip(U, V):
            if (p[1] > z) != (q[1] > z): M[j] ^= gx < p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1])
    near = (abs(X - mx(c[0])) < 45) & (abs(Y - my(c[1])) < 45); pl = np.degrees(X[near] / R), np.degrees(2 * np.arctan(np.exp(Y[near] / R)) - math.pi / 2); W = np.stack([(pl[0] - c[0]) * kx, (pl[1] - c[1]) * KY], 1); W = np.stack([W @ r, W @ o], 1) - mid; H = P[near, 2] - b['g']
    todo, wings = M.copy(), []
    while len(wings) < 4 and todo.sum() > max(8 / cs.prod(), M.sum() * .04):
        z = biggest(M, todo)
        if len(z) < 2: break
        _, x0, x1, z0, z1 = z; w, d = (x1 - x0) * cs[0], (z1 - z0) * cs[1]; new = todo[z0:z1, x0:x1].sum() * cs.prod(); todo[z0:z1, x0:x1] = False
        if min(w, d) < 1.6 or new < 6: continue
        bx = [lo[0] + x0 * cs[0], lo[0] + x1 * cs[0], lo[1] + z0 * cs[1], lo[1] + z1 * cs[1]]; I = (W[:, 0] > bx[0] + .4) & (W[:, 0] < bx[1] - .4) & (W[:, 1] > bx[2] + .4) & (W[:, 1] < bx[3] - .4) & (H > 2)
        for v in wings: I &= ~((W[:, 0] > v[0]) & (W[:, 0] < v[1]) & (W[:, 1] > v[2]) & (W[:, 1] < v[3]))
        h, q = H[I], W[I]; top = b['r'] * 1.02
        h = np.where(h > top, np.nan, h); ok = np.isfinite(h); h, q = h[ok], q[ok]
        half = min(w, d) / 2
        if len(h) < 12: rg = (wings[0][5] * .6 if wings else b['r']); f2 = 'x' if w > d else 'z'; flat = False
        else:
            rg = float(np.percentile(h, 96)); flat = rg - np.percentile(h, 25) < .55 or half < 1.4
            ex = h[np.minimum(q[:, 0] - bx[0], bx[1] - q[:, 0]) < 1.6]; ez = h[np.minimum(q[:, 1] - bx[2], bx[3] - q[:, 1]) < 1.6]; hx, hz = [float(np.percentile(v, 88)) if len(v) > 5 else 0 for v in (ex, ez)]
            f2 = 'x' if hx > hz else 'z'
            if abs(hx - hz) < .5: f2 = 'x' if w > d else 'z'
            if max(hx, hz) < rg - 2 and half > 3: f2 = 'hip'
        half = (d if f2 == 'x' else w if f2 == 'z' else min(w, d)) / 2; rise = min(half * .85, 5.2 if rg > 9 else 3.6, rg * .5); e = rg if flat else max(2.5, rg - rise)
        if wings and rg < 2.5: continue
        wings.append([*[round(float(v), 2) for v in bx], round(e, 1), round(rg, 1), 'flat' if flat else f2])
    if not wings or wings[0][6] == 'flat' and A > 250: continue
    m = r * mid[0] + o * mid[1]; out.append({'at': [round(c[0] + m[0] / kx, 7), round(c[1] + m[1] / KY, 7)], 'faces': round(math.degrees(math.atan2(o[0], o[1])) % 360, 1), 'g': b['g'], 'c': '#%02x%02x%02x' % tuple(b['wc']), 'rc': '#%02x%02x%02x' % tuple(b['rc']), 'w': wings}); b['lm'], b['hb'] = 'by', 1
out.sort(key=lambda h: (int((h['at'][0] - BOX[0]) / .0018), h['at'][1])); L['houses'] = out
json.dump(T, open(TF, 'w'), separators=(',', ':')); json.dump(L, open(LF, 'w'), separators=(',', ':')); print(len(out), 'houses,', sum(len(h['w']) for h in out), 'wings'); print(out[3])
