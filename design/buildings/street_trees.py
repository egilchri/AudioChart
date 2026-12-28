# The trees round Lincoln Avenue, for parktrees3d.js: www/data/trees/lincoln-avenue.json/.bin
#   python street_trees.py <naip.jpg of the building tile's box>      (after lidar_trees.py)
# Where each stands, how high and how wide is lidar_trees.py's; its green is the summer photo's (USDA NAIP). Its kind is a guess: an
# evergreen if it's dark and blue-green in the photo, else by its size, mostly maples and other round crowns; the rest is not surveyed.
import json, math, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); WWW = os.path.join(HERE, '..', '..', 'www', 'data'); REACH = 230
T = json.load(open(os.path.join(WWW, 'trees', 'portsmouth.json'))); t = np.array(T['trees'], float).reshape(-1, 4); w0, s0 = T['boxes'][0][:2]; lon, lat = w0 + t[:, 0] / 1e6, s0 + t[:, 1] / 1e6
W, S, E, N = T['boxes'][0]; img = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); IH, IW = img.shape[:2]
mx, my = 111320 * math.cos(math.radians(43.068)), 111132.0; way = np.array(json.load(open(os.path.join(WWW, 'drone', 'piscataqua.json')))['pts']) * [mx, my]
# the ground that's theirs: a strip each side of the street and round its ends
d = way[-1] - way[0]; d = d / np.hypot(*d); n = np.array([-d[1], d[0]]); a = (way - way[0]) @ d; c = (way - way[0]) @ n; a0, a1, c0, c1 = a.min() - REACH / 2, a.max() + REACH / 2, c.min() - REACH, c.max() + REACH
q = np.stack([lon * mx, lat * my], 1) - way[0]; k = (q @ d > a0) & (q @ d < a1) & (q @ n > c0) & (q @ n < c1) & (lon > W) & (lon < E) & (lat > S) & (lat < N); lon, lat, h, r = lon[k], lat[k], t[k, 2] / 10, t[k, 3] / 10
GONE = [(-70.761375, 43.067656), (-70.761461, 43.067646)]   # (standing in the 2019 lidar, not there in December 2026)
k = np.all([np.hypot((lon - x) * mx, (lat - y) * my) > 1.5 for x, y in GONE], 0); lon, lat, h, r = lon[k], lat[k], h[k], r[k]
box = [way[0] + d * x + n * y for x, y in ((a0, c0), (a1, c0), (a1, c1), (a0, c1))]; park = [[round(p[0] / mx, 7), round(p[1] / my, 7)] for p in box]
lo0, lo1, la0, la1 = min(p[0] for p in park) - 1e-3, max(p[0] for p in park) + 1e-3, min(p[1] for p in park) - 1e-3, max(p[1] for p in park) + 1e-3
merc = lambda y: np.log(np.tan(np.pi / 4 + np.radians(y) / 2)); NX = NY = 60000; out = bytearray(); kinds = [0] * 6; rnd = np.random.default_rng(7)
for x, y, H, R in zip(lon, lat, h, r):
    i, j = int((x - W) / (E - W) * IW), int((N - y) / (N - S) * IH); p = img[max(0, j - 1):j + 2, max(0, i - 1):i + 2].reshape(-1, 3).mean(0) if 0 <= i < IW and 0 <= j < IH else np.array([70, 90, 55.])
    lum = p @ [.3, .59, .11]; ev = lum < 62 and p[1] > p[0] + 4 and H > 6 and rnd.random() < .5
    if p[1] < p[0] * 1.02 or lum > 125: p = np.array([84, 104, 66.])      # (a roof, a street or a shadow showed there, not a leaf)
    g = rnd.random(); kd = 3 if ev else 4 if H < 7 else (0 if g < .62 else 1 if g < .78 else 5) if H < 15 else (0 if g < .55 else 1 if g < .8 else 5); kinds[kd] += 1
    near = np.hypot(*(way - [x * mx, y * my]).T).min()   # (a tree by the street: its limbs climbing, its crown kept up off the sidewalk and in from the houses)
    if near < 15: kinds[kd] -= 1; kd = 1 if H > 8 else 4; kinds[kd] += 1; R *= .72
    R = min(R * (1.25 if not ev else .85), H * .5, 6.8); X = round((x - lo0) / (lo1 - lo0) * NX); Y = round((merc(la1) - merc(y)) / (merc(la1) - merc(la0)) * NY)
    out += X.to_bytes(2, 'little') + Y.to_bytes(2, 'little') + bytes([min(255, round(H * 5)), min(255, round(R * 10)), kd, int(rnd.integers(256)), *[int(min(255, max(0, v))) for v in p]])
dst = os.path.join(WWW, 'trees', 'lincoln-avenue'); open(dst + '.bin', 'wb').write(out)
json.dump(dict(credit='Trees: lidar USGS 3DEP, colours USDA NAIP', west=lo0, north=la1, east=lo1, south=la0, nx=NX, ny=NY, stride=11, count=len(lon), kinds=['round', 'elm', 'plane', 'conifer', 'blossom', 'pinoak'], park=park), open(dst + '.json', 'w'), separators=(',', ':'))
print(len(lon), 'trees', dict(zip(['round', 'elm', 'plane', 'conifer', 'blossom', 'pinoak'], kinds)), len(out) // 1024, 'KB; median', np.median(h), np.median(r))
