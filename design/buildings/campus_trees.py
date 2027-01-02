# The trees of the Exeter campus, grown branch by branch as Central Park's and Lincoln Avenue's are: www/data/trees/exeter-campus.json/.bin for parktrees3d.js
#   python campus_trees.py <naip.jpg of the Exeter tile's box>      (after lidar_trees.py; as street_trees.py, whose kinds and colours these are)
import json, math, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); WWW = os.path.join(HERE, '..', '..', 'www', 'data'); W, S, E, N = -70.958, 42.9725, -70.9375, 42.985
PARK = [[-70.9543, 42.9806], [-70.9530, 42.9817], [-70.9490, 42.9820], [-70.9466, 42.9790], [-70.9462, 42.9772], [-70.9462, 42.9752], [-70.9500, 42.9749], [-70.9520, 42.9770], [-70.9542, 42.9782]]
ALL = [[-70.9547, 42.9728], [-70.9547, 42.9846], [-70.9376, 42.9846], [-70.9376, 42.9728]]   # (the fields' and the stadium's trees too, after those among the halls: the drone goes by them)
T = json.load(open(os.path.join(WWW, 'trees', 'exeter.json'))); t = np.array(T['trees'], float).reshape(-1, 4); w0, s0 = T['boxes'][0][:2]; lon, lat = w0 + t[:, 0] / 1e6, s0 + t[:, 1] / 1e6
def inside(P, x, y):
    c = np.zeros(len(x), bool); P = np.array(P); Q = np.roll(P, 1, 0)
    for (a, b), (d, e) in zip(P, Q):
        if b != e: c ^= ((b > y) != (e > y)) & (x < (d - a) * (y - b) / (e - b) + a)
    return c
k = inside(PARK, lon, lat); k = np.r_[np.flatnonzero(k), np.flatnonzero(~k & inside(ALL, lon, lat))]; lon, lat, h, r = lon[k], lat[k], t[k, 2] / 10, t[k, 3] / 10; PARK = ALL; n0 = len(lon)
for b in json.load(open(os.path.join(WWW, 'buildings', 'exeter.json')))['buildings']:
    k = ~inside(b['p'], lon, lat); lon, lat, h, r = lon[k], lat[k], h[k], r[k]      # (none growing through a roof)
img = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); IH, IW = img.shape[:2]; mx, my = 111320 * math.cos(math.radians(42.979)), 111132.0
L = json.load(open(os.path.join(WWW, 'landmarks', 'exeter.json'))); seg = np.array([[*a, *b] for o in L['paths'] for a, b in zip(o['p'], o['p'][1:])]) * [mx, my, mx, my]
# (the town's streets and short bridges, each with half its width, and its rivers: no tree stands in those)
road = np.array([[*s, *e, w['w'] / 2 + (4 if w.get('b') else .6)] for f in ('exeter', 'exeter-town') for w in json.load(open(os.path.join(WWW, 'streets', f + '.json')))['ways'] for s, e in zip(w['p'], w['p'][1:])]) * [mx, my, mx, my, 1]
wet = np.zeros(len(lon), bool)
for o in json.load(open(os.path.join(WWW, 'parkwater', 'exeter.json')))['waters']:
    for P in o['outer']: wet |= inside(P, lon, lat)
lon, lat, h, r = lon[~wet], lat[~wet], h[~wet], r[~wet]
def inroad(q): d = road[:, 2:4] - road[:, :2]; u = np.clip(((q - road[:, :2]) * d).sum(1) / np.maximum(1e-9, (d * d).sum(1)), 0, 1); return (np.hypot(*(road[:, :2] + d * u[:, None] - q).T) < road[:, 4]).any()
merc = lambda y: np.log(np.tan(np.pi / 4 + np.radians(y) / 2)); NX = NY = 60000; lo0, lo1, la0, la1 = min(p[0] for p in PARK) - 1e-3, max(p[0] for p in PARK) + 1e-3, min(p[1] for p in PARK) - 1e-3, max(p[1] for p in PARK) + 1e-3
K = ['round', 'elm', 'plane', 'conifer', 'blossom', 'pinoak']; kinds = [0] * 6; out = bytearray(); rnd = np.random.default_rng(7); n = 0
for x, y, H, R in zip(lon, lat, h, r):
    i, j = int((x - W) / (E - W) * IW), int((N - y) / (N - S) * IH); p = img[max(0, j - 1):j + 2, max(0, i - 1):i + 2].reshape(-1, 3).mean(0); lum = p @ [.3, .59, .11]; ev = lum < 62 and p[1] > p[0] + 4 and H > 6 and rnd.random() < .5
    if p[1] < p[0] * 1.02 or lum > 125: p = np.array([84, 104, 66.])
    q = np.array([x * mx, y * my]); d = seg[:, 2:] - seg[:, :2]; u = np.clip(((q - seg[:, :2]) * d).sum(1) / np.maximum(1e-9, (d * d).sum(1)), 0, 1); near = np.hypot(*(seg[:, :2] + d * u[:, None] - q).T).min()
    if near < .9 or inroad(q): continue      # (not in the middle of a walk)
    g = rnd.random(); kd = 3 if ev else 4 if H < 7 else 1 if near < 8 and H > 9 else (0 if g < .62 else 1 if g < .78 else 5) if H < 15 else (0 if g < .5 else 1 if g < .8 else 5); kinds[kd] += 1; n += 1
    if near < 8: R *= .85
    R = min(R * (1.25 if not ev else .85), H * .5, 7.5); X = round((x - lo0) / (lo1 - lo0) * NX); Y = round((merc(la1) - merc(y)) / (merc(la1) - merc(la0)) * NY)
    out += X.to_bytes(2, 'little') + Y.to_bytes(2, 'little') + bytes([min(255, round(H * 5)), min(255, round(R * 10)), kd, int(rnd.integers(256)), *[int(min(255, max(0, v))) for v in p]])
dst = os.path.join(WWW, 'trees', 'exeter-campus'); open(dst + '.bin', 'wb').write(out)
json.dump(dict(credit='Trees: lidar USGS 3DEP, colours USDA NAIP', west=lo0, north=la1, east=lo1, south=la0, nx=NX, ny=NY, stride=11, count=n, kinds=K, park=PARK), open(dst + '.json', 'w'), separators=(',', ':'))
print(n0, 'in the box,', n, 'kept', dict(zip(K, kinds)), len(out) // 1024, 'KB')
