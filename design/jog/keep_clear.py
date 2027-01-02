# The jogger's way taken round everything that's drawn (build_jog.py): the obstacles are what obstacles.mjs found in the scene, packed by pack().
#   python design/jog/keep_clear.py <obs.json> piscataqua     -> design/jog/<region>_obstacles.npz (10 cm grid, metres east and north of the first `via`)
import heapq, json, math, os, sys
import numpy as np, shapely
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); CELL = 0.1; BODY = 0.38   # half his width and his elbows, with a little over

def pack(obs, rid):
    J = json.load(open(obs)); L = json.load(open(os.path.join(HERE, rid + '.json'))); R = json.load(open(os.path.join(HERE, '..', '..', 'www', 'data', 'jog', rid + '.json')))
    O = L['via'][0]; my = 110574.0; mx = 111320 * math.cos(math.radians(O[1])); ll = np.array(R['pts']); P = np.array(J['P'])
    E, N = (ll[:, 0] - O[0]) * mx, (ll[:, 1] - O[1]) * my; ax, bx = np.polyfit(P[:, 0], E, 1); az, bz = np.polyfit(P[:, 1], N, 1)
    print('fit, m:', np.abs(ax * P[:, 0] + bx - E).max().round(3), np.abs(az * P[:, 1] + bz - N).max().round(3))
    C = np.array([[x, z] for x, z, i in J['cells'] if '/streets/M:' not in J['src'][i]]) * CELL + J['o']   # (not the paving itself)
    XY = np.round(np.column_stack([ax * C[:, 0] + bx, az * C[:, 1] + bz]) / CELL).astype(np.int32); f = os.path.join(HERE, rid + '_obstacles.npz')
    if '--add' in sys.argv: XY = np.vstack([XY, np.load(f)['xy']])
    XY = np.unique(XY, axis=0); np.savez_compressed(f, xy=XY); print(len(XY), 'cells,', os.path.getsize(f) // 1024, 'KB')

def around(Q, rid, walls, roads, WIDE=7.0):   # Q: the loop, a point a metre; roads: one shape
    xy = np.load(os.path.join(HERE, rid + '_obstacles.npz'))['xy'] * CELL; Q = np.array(Q); S = 0.2; lo = Q.min(0) - 12; nx, ny = np.ceil((Q.max(0) + 12 - lo) / S).astype(int)
    hit = np.zeros((nx * 2, ny * 2), bool); k = np.round((xy - lo) / CELL).astype(int); ok = (k >= 0).all(1) & (k[:, 0] < nx * 2) & (k[:, 1] < ny * 2); hit[k[ok, 0], k[ok, 1]] = True
    shapely.prepare(walls); shapely.prepare(roads); near = np.ones((nx, ny), bool); q = np.round((Q - lo) / S).astype(int); near[q[:, 0], q[:, 1]] = False; off = ndimage.distance_transform_edt(near) * S
    gx, gy = np.nonzero(off < WIDE + 2); inside = shapely.contains_xy(walls, lo[0] + gx * S, lo[1] + gy * S)
    for a in (0, 1):
        for b in (0, 1): hit[gx[inside] * 2 + a, gy[inside] * 2 + b] = True
    far = ndimage.distance_transform_edt(~hit) * CELL; free = lambda p: ndimage.map_coordinates(far, ((np.asarray(p) - lo) / CELL).T, order=1)
    D = far[::2, ::2]; road = np.zeros((nx, ny), bool); road[gx, gy] = shapely.contains_xy(roads, lo[0] + gx * S, lo[1] + gy * S)
    cost = 1 + 5 * np.clip(0.9 - D, 0, None) + 0.9 * road + 0.1 * off; cost[(D < BODY + 0.1) | (off > WIDE)] = np.inf
    n = len(Q); f = free(Q); good = [i for i in range(n) if f[i] > 0.9]; A = [good[0]]
    for i in good:
        if i - A[-1] >= 45 and all(f[j % n] > 0.7 for j in range(i - 3, i + 4)): A.append(i)
    nb = [(a, b, math.hypot(a, b) * S) for a in (-2, -1, 0, 1, 2) for b in (-2, -1, 0, 1, 2) if math.gcd(a, b) == 1]; path = []
    for a, b in zip(A, A[1:] + [A[0] + n]):
        s, e = tuple(q[a % n]), tuple(q[b % n]); dist, back, h = {s: 0.0}, {}, [(0.0, s)]
        while h:
            c, p = heapq.heappop(h)
            if p == e: break
            if c > dist[p]: continue
            for i, j, l in nb:
                r = (p[0] + i, p[1] + j)
                if not (0 <= r[0] < nx and 0 <= r[1] < ny): continue
                w = cost[r]
                if w == np.inf: continue
                w = c + l * (w + cost[p]) / 2
                if w < dist.get(r, 1e9): dist[r] = w; back[r] = p; heapq.heappush(h, (w, r))
        else: raise SystemExit(f'no way clear from {a} to {b}')
        leg = [e]
        while leg[-1] != s: leg.append(back[leg[-1]])
        if dist[e] > 4 * (b - a) + 40: bad = np.array(leg); raise SystemExit(f'blocked between {a} and {b} of {n} m: {dist[e]:.0f} the other way')
        path += leg[::-1][:-1]
    P = np.array(path) * S + lo; ring = shapely.LineString(np.vstack([P, P[:1]])); m = round(ring.length / 0.5); P = np.array([ring.interpolate(i * ring.length / m).coords[0] for i in range(m)])
    for _ in range(160):   # its corners eased, wherever that leaves him room
        T = P * 0.4 + (np.roll(P, 1, 0) + np.roll(P, -1, 0)) * 0.3; f0, f1 = free(P), free(T); ok = (f1 >= BODY + 0.1) | (f1 >= f0); P = np.where(ok[:, None], T, P)
    big, k = ndimage.label(hit, np.ones((3, 3))); box = ndimage.find_objects(big); wide = np.array([False] + [max(b[0].stop - b[0].start, b[1].stop - b[1].start) * CELL > 2.5 for b in box]); wall = ndimage.distance_transform_edt(~wide[big]) * CELL
    def reach(pts, most=7.0):   # how far back from him, every 15 degrees round from north, before a wall: for the eye that follows him (36ths in 0.2 m)
        pts = np.asarray(pts); out = np.full((len(pts), 24), most); a = np.radians(np.arange(24) * 15)
        for d in np.arange(most, 0.3, -0.1):
            at = pts[:, None, :] + d * np.column_stack([np.sin(a), np.cos(a)])[None]; out[ndimage.map_coordinates(wall, ((at - lo) / CELL).reshape(-1, 2).T, order=0, cval=9).reshape(len(pts), 24) < 0.3] = d
        return ''.join('0123456789abcdefghijklmnopqrstuvwxyz'[int(v / 0.2)] for v in out.ravel())
    return [tuple(p) for p in P], free, reach

if __name__ == '__main__': pack(sys.argv[1], sys.argv[2])
