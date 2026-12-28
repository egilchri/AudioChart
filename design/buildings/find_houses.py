# Houses OpenStreetMap doesn't have, found in the lidar (Portsmouth, 2026-12-27: the Quality Patrol pigeon found hardly a house on South Street).
#
#   python find_houses.py <building tile id> <pts.npy> <out.json>     (BOX="west,south,east,north": only there)
#
# A roof is a smooth plane 2.3 to 14 m up; a tree's crown is not. The points a laser pulse met first go on a half-metre grid, a plane is
# fitted round each cell, and the patches that lie flat to it, wide enough and with no building drawn there yet, are roofs. Each gets
# one or two right-angled outlines (a house, its wing), turned as its walls run. Written as OpenStreetMap's answers are, for build_buildings.py to measure.
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); WWW = os.path.join(HERE, '..', '..', 'www', 'data'); tid, ptsf, out = sys.argv[1:4]; R = 6378137.0; C = 0.5
J = json.load(open(os.path.join(WWW, 'buildings', tid + '.json'))); W, S, E, N = map(float, os.environ['BOX'].split(',')) if os.environ.get('BOX') else J['bbox']; k = math.cos(math.radians((S + N) / 2))
my = lambda la: math.log(math.tan(math.pi / 4 + math.radians(la) / 2)) * R; O = (math.radians(W) * R, my(S)); xy = lambda p: ((math.radians(p[0]) * R - O[0]) * k, (my(p[1]) - O[1]) * k)
ll = lambda x, y: (math.degrees((x / k + O[0]) / R), math.degrees(2 * math.atan(math.exp((y / k + O[1]) / R)) - math.pi / 2)); w, h = xy((E, N)); P = np.load(ptsf, mmap_mode='r')
OLD = [np.array([xy(p) for p in b['p']]) for f in os.listdir(os.path.join(WWW, 'buildings')) if f.startswith(('portsmouth', 'new-castle', 'kittery')) and f.endswith('.json') for b in json.load(open(os.path.join(WWW, 'buildings', f)))['buildings']]
OLD = [o for o in OLD if o[:, 0].max() > 0 and o[:, 1].max() > 0 and o[:, 0].min() < w and o[:, 1].min() < h]
ROADS = np.array([(*xy(a), *xy(b)) for f in ('portsmouth', 'portsmouth-south-end') for q in json.load(open(os.path.join(WWW, 'streets', f + '.json')))['ways'] if q['c'] != 'ser' for a, b in zip(q['p'], q['p'][1:])])
def road(x, y):   # metres to the nearest street's middle
    a, b = ROADS[:, :2], ROADS[:, 2:]; d = b - a; t = np.clip(((x - a[:, 0]) * d[:, 0] + (y - a[:, 1]) * d[:, 1]) / np.maximum((d ** 2).sum(1), 1e-9), 0, 1); return np.hypot(a[:, 0] + d[:, 0] * t - x, a[:, 1] + d[:, 1] * t - y).min()
def box(A, r):   # sums over a (2r+1) square
    B = np.pad(A, ((r + 1, r), (r + 1, r))).cumsum(0).cumsum(1); d = 2 * r + 1; return B[d:, d:] - B[:-d, d:] - B[d:, :-d] + B[:-d, :-d]
grow = lambda M, r: box(M.astype(np.int32), r) > 0; shrink = lambda M, r: box(M.astype(np.int32), r) == (2 * r + 1) ** 2
def groups(M):   # connected patches, as lists of cells
    lab = np.zeros(M.shape, np.int32); n = 0; out = []
    for a, b in zip(*np.nonzero(M)):
        if lab[a, b]: continue
        n += 1; st = [(a, b)]; lab[a, b] = n; cells = []
        while st:
            c = st.pop(); cells.append(c)
            for q in ((c[0] + 1, c[1]), (c[0] - 1, c[1]), (c[0], c[1] + 1), (c[0], c[1] - 1)):
                if 0 <= q[0] < M.shape[0] and 0 <= q[1] < M.shape[1] and M[q] and not lab[q]: lab[q] = n; st.append(q)
        out.append(np.array(cells))
    return out
def parts(cells):   # two houses that touch, told apart: worn down until they part, each cell then to the nearer one
    if len(cells) * C * C < 110: return [cells]
    lo = cells.min(0) - 4; M = np.zeros(cells.max(0) - lo + 5, bool); M[tuple((cells - lo).T)] = True
    for r in (1, 2, 3, 4):
        g = [q for q in groups(shrink(M, r)) if len(q) * C * C > (22 if r < 3 else 14)]
        if len(g) > 1:
            q = cells - lo; d = np.stack([np.min(((q[:, None] - a[None, ::3]) ** 2).sum(2), 1) for a in g]); i = d.argmin(0); return [z for n in range(len(g)) for z in parts(cells[i == n]) if len(z)]
    return [cells]
def ring(cells):   # its outline: a rectangle turned to its walls, or two for an L or a T
    q = cells[:, ::-1] * C; best = None
    for a in np.radians(np.arange(0, 90, 1.5)):
        u = q @ np.array([math.cos(a), math.sin(a)]); v = q @ np.array([-math.sin(a), math.cos(a)]); lo, hi = np.percentile(u, [2, 98]); lv, hv = np.percentile(v, [2, 98]); A = (hi - lo) * (hv - lv)
        if best is None or A < best[0]: best = (A, a, lo, hi, lv, hv)
    A, a, lo, hi, lv, hv = best; ca, sa = math.cos(a), math.sin(a); u, v = q @ np.array([ca, sa]), q @ np.array([-sa, ca]); back = lambda pts: [(x * ca - y * sa + C / 2, x * sa + y * ca + C / 2) for x, y in pts]; full = min(1, len(cells) * C * C / A)
    if full > 0.86 or hi - lo < 7 or hv - lv < 5: return [back([(lo, lv), (hi, lv), (hi, hv), (lo, hv)])], full, A
    # an L or a T: the body, the whole width where it's fullest, and the narrower piece beside it
    best = None
    for ax in (0, 1):
        s, t, s0, s1, t0, t1 = (u, v, lo, hi, lv, hv) if ax == 0 else (v, u, lv, hv, lo, hi)
        for cut in np.arange(s0 + 2.5, s1 - 2.4, 0.5):
            m = s < cut
            if m.sum() < 20 or (~m).sum() < 20: continue
            r = [(np.percentile(t[z], 3), np.percentile(t[z], 97)) for z in (m, ~m)]; area = (cut - s0) * (r[0][1] - r[0][0]) + (s1 - cut) * (r[1][1] - r[1][0])
            if best is None or area < best[0]: best = (area, ax, cut, r, s0, s1)
    if best is None or best[0] > 0.93 * A: return [back([(lo, lv), (hi, lv), (hi, hv), (lo, hv)])], full, A
    area, ax, cut, r, s0, s1 = best; (a0, a1), (b0, b1) = r
    two = [[(s0, a0), (cut, a0), (cut, a1), (s0, a1)], [(cut, b0), (s1, b0), (s1, b1), (cut, b1)]]; two = [[(y, x) for x, y in q][::-1] if ax else q for q in two]   # (the house and its wing, each to have a roof of its own)
    return [back(q) for q in two], min(1, len(cells) * C * C / area), area
found = []; T, PAD = 400.0, 25.0
for i0 in np.arange(0, w, T):
    for j0 in np.arange(0, h, T):
        x0, y0 = i0 - PAD, j0 - PAD; n = int((T + 2 * PAD) / C); X = np.asarray(P[:, 0]); m = (X > x0 / k + O[0]) & (X < (x0 + n * C) / k + O[0]); Q = np.asarray(P[np.nonzero(m)[0]]); y = (Q[:, 1] - O[1]) * k - y0; m = (y > 0) & (y < n * C); Q, y = Q[m], y[m]; x = (Q[:, 0] - O[0]) * k - x0; z = Q[:, 2]
        if len(Q) < 500: continue
        i, j = np.minimum((x / C).astype(int), n - 1), np.minimum((y / C).astype(int), n - 1); c = Q[:, 3]; g = c == 2; at = j * n + i
        cnt = np.bincount(at[g], minlength=n * n).reshape(n, n).astype(float); s = np.bincount(at[g], z[g], n * n).reshape(n, n); G = np.full((n, n), np.nan)
        for r in (2, 6, 14, 30, 60): a, b = box(cnt, r), box(s, r); f = np.isnan(G) & (a > 0); G[f] = b[f] / a[f]
        G[np.isnan(G)] = 0; f = (c == 1) & (Q[:, 4] == 1) & (z - G[j, i] > 1.8) & (z - G[j, i] < 15); a, xx, yy, zz = at[f], x[f], y[f], z[f]; mid = (np.arange(n) + 0.5) * C; r = 2
        B = lambda v: box(np.bincount(a, v, n * n).reshape(n, n), r); one = B(np.ones(len(a))); zm = zz.mean() if len(zz) else 0; zz = zz - zm; Sx, Sy, Sz, xx2, yy2, xy2, xz, yz, z2 = map(B, (xx, yy, zz, xx * xx, yy * yy, xx * yy, xx * zz, yy * zz, zz * zz)); one1 = np.maximum(one, 1)
        Cxx, Cyy, Cxy, Cxz, Cyz, Czz = xx2 / one1 - (Sx / one1) ** 2, yy2 / one1 - (Sy / one1) ** 2, xy2 / one1 - Sx * Sy / one1 ** 2, xz / one1 - Sx * Sz / one1 ** 2, yz / one1 - Sy * Sz / one1 ** 2, z2 / one1 - (Sz / one1) ** 2
        det = np.maximum(Cxx * Cyy - Cxy ** 2, 1e-6); p, q = (Cxz * Cyy - Cyz * Cxy) / det, (Cyz * Cxx - Cxz * Cxy) / det; res = np.sqrt(np.maximum(Czz - p * Cxz - q * Cyz, 0)); allp = box(np.bincount(at[(c == 1) & (z - G[j, i] > 1.8)], minlength=n * n).reshape(n, n), r)
        flat = (one >= 5) & (res < 0.2) & (np.hypot(p, q) < 1.6) & (Sz / one1 + zm - G > 2.3) & (one > 0.7 * allp)
        on = np.bincount(a, minlength=n * n).reshape(n, n) > 0; roof = grow(flat, 2) & grow(on, 1); roof = shrink(grow(roof, 1), 1); roof = grow(shrink(roof, 2), 2)   # (each flat cell stands for its window; then gaps closed, whiskers off)
        im = Image.new('1', (n, n)); d = ImageDraw.Draw(im)
        for o in OLD:
            if o[:, 0].max() > x0 and o[:, 1].max() > y0 and o[:, 0].min() < x0 + n * C and o[:, 1].min() < y0 + n * C: d.polygon([((a - x0) / C, (b - y0) / C) for a, b in o], fill=1)
        old = np.array(im, bool)
        for cells in (q for g in groups(roof) for q in parts(g)):
            if len(cells) * C * C < 22: continue
            cy, cx = cells.mean(0) * C; over = old[cells[:, 0], cells[:, 1]].mean()
            if not (PAD <= cx < PAD + T and PAD <= cy < PAD + T) or over > 0.12: continue
            sure = flat[cells[:, 0], cells[:, 1]].mean(); cells = cells[~grow(old, 1)[cells[:, 0], cells[:, 1]]]
            if len(cells) * C * C < 20: continue
            o, full, A = ring(cells); tall = float(np.median((Sz / one1 + zm - G)[cells[:, 0], cells[:, 1]]))
            if os.environ.get('WHY'): print(round(cx + x0), round(cy + y0), len(cells) * C * C, round(A), round(full, 2), round(float(sure), 2), round(tall, 1))
            if A < 22 or full < 0.6 or sure < (0.1 if A > 45 else 0.22) or road(cx + x0, cy + y0) < (5.5 if A > 45 else 8): continue
            for o in o: found.append({'p': [ll(a + x0, b + y0) for a, b in o], 'full': round(full, 2), 'sure': round(float(sure), 2), 'A': round(A), 'h': round(tall, 1)})
print(len(found), 'found;', sum(f['A'] > 60 for f in found), 'over 60 square metres; typical height', np.median([f['h'] for f in found]) if found else '')
json.dump({'elements': [{'type': 'way', 'id': f'lidar{i}', 'tags': {'building': 'yes'}, 'geometry': [{'lon': round(a, 7), 'lat': round(b, 7)} for a, b in f['p'] + f['p'][:1]], 'found': {q: f[q] for q in ('full', 'sure', 'A', 'h')}} for i, f in enumerate(found)]}, open(out, 'w'))
