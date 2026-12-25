"""The park's canopy from New York City's lidar (USGS 3DEP, entwine: NY_NewYorkCity): gridded as it downloads, so the
points themselves are never all held. -> work/canopy.npz: top (highest non-ground, non-building return), gnd (lowest
ground return), n (vegetation returns), all on a PX-metre web-mercator grid.
  python ../buildings/ept_hier.py ept.json nodes.json   (EPT, BBOX in the environment) first; then this, in work/"""
import json, sys, io, math, time, urllib.request, concurrent.futures as cf, collections
import numpy as np, laspy
BASE = 'https://s3-us-west-2.amazonaws.com/usgs-lidar-public/NY_NewYorkCity/'
# (its classes 17 and 18 are the overlapping flight lines: 17 as 1, unclassified; 18 as 2, ground)
R = 6378137.0; W, S, E, N = -73.9825, 40.7638, -73.9488, 40.8010; K = math.cos(math.radians(40.782))
merc = lambda lo, la: (math.radians(lo) * R, math.log(math.tan(math.pi / 4 + math.radians(la) / 2)) * R)
x0, y0 = merc(W, S); x1, y1 = merc(E, N); PX = 0.6 / K   # 0.6 m on the ground
w, h = int((x1 - x0) / PX) + 1, int((y1 - y0) / PX) + 1; D = int(sys.argv[1]) if len(sys.argv) > 1 else 8
nodes = [k for k, n in json.load(open('nodes.json')) if n > 0 and int(k.split('-')[0]) <= D]
top = np.full(h * w, -99., np.float32); gnd = np.full(h * w, 999., np.float32); cnt = np.zeros(h * w, np.uint16); cls = collections.Counter()
def one(k):
    for t in range(5):
        try: d = urllib.request.urlopen(BASE + f'ept-data/{k}.laz', timeout=60).read(); break
        except Exception:
            if t == 4: raise
            time.sleep(2 * (t + 1))
    l = laspy.read(io.BytesIO(d)); x, y = np.asarray(l.x), np.asarray(l.y); m = (x >= x0) & (x < x1) & (y >= y0) & (y < y1)
    i = ((y1 - y[m]) / PX).astype(int) * w + ((x[m] - x0) / PX).astype(int)
    return i, np.asarray(l.z)[m].astype(np.float32), np.asarray(l.classification)[m], np.asarray(l.number_of_returns)[m]
t0 = time.time()
with cf.ThreadPoolExecutor(10) as ex:
    for i, z, c, nr in ex.map(one, nodes):
        cls.update(dict(zip(*[a.tolist() for a in np.unique(c, return_counts=True)])))
        g = (c == 2) | (c == 18); np.minimum.at(gnd, i[g], z[g])
        v = ~np.isin(c, [2, 6, 7, 9, 18]); np.maximum.at(top, i[v], z[v]); np.add.at(cnt, i[v], 1)
np.savez_compressed('canopy.npz', top=top.reshape(h, w), gnd=gnd.reshape(h, w), n=cnt.reshape(h, w), px=PX, x0=x0, y1=y1)
print(w, h, len(nodes), dict(cls), round(time.time() - t0), 's')
