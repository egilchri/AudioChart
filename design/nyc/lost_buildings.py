"""Buildings an area's source has but no tile does: clip_to_older.py drops a new tile's buildings inside an older tile's box, and
Washington Heights' box runs over the Hudson into Fort Lee, whose middle was lost. Lists them, and with OUT writes what
design/buildings/build_buildings.py needs to build just those (osm.json, pts.npy; the same naip.jpg and BBOX go with them).
  python3 design/nyc/lost_buildings.py <work folder> [OUT]"""
import glob, json, math, os, sys, collections, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); W = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None; KX, KY = 84400, 111000
cells = collections.defaultdict(list)
for f in glob.glob(HERE + '/../../www/data/buildings/*.json'):
    if not f.split('/')[-1].startswith(('nyc', 'nj', 'jc', 'jersey', 'hoboken')): continue
    for b in json.load(open(f))['buildings']:
        x = sum(p[0] for p in b['p']) / len(b['p']) * KX; y = sum(p[1] for p in b['p']) / len(b['p']) * KY; cells[(int(x // 20), int(y // 20))].append((x, y))
B = json.load(open(f"{HERE}/../../www/data/buildings/{os.path.basename(W.rstrip('/'))}.json"))['bbox']
lost = []; have = []; D = json.load(open(W + '/osm.json'))
for e in D['elements']:
    g = e.get('geometry'); t = e.get('tags') or {}
    if not g or 'building' not in t: continue
    g = g[:-1] if g[0] == g[-1] else g; lo = sum(p['lon'] for p in g) / len(g); la = sum(p['lat'] for p in g) / len(g); x, y = lo * KX, la * KY
    if not (B[0] <= lo <= B[2] and B[1] <= la <= B[3]) or lo > -73.983 + (la - 40.80) * 0.031 / 0.055: continue   # (east of the middle of the Hudson: Manhattan's, in its own tiles)
    if not any(math.hypot(a - x, b - y) < 4 for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b in cells[(int(x // 20) + i, int(y // 20) + j)]): lost.append((lo, la, e))
    else: have.append((lo, la, e))
print(len(lost), 'lost; by lon, lat:', sorted(collections.Counter((round(l[0], 2), round(l[1], 2)) for l in lost).items(), key=lambda q: -q[1])[:12])
if OUT:
    lost += have[::len(have) // 60]   # (and 60 we have, to see that they come out the same)
    os.makedirs(OUT, exist_ok=True); D['elements'] = [l[2] for l in lost]; json.dump(D, open(OUT + '/osm.json', 'w'))
    R = 6378137.0; m = lambda lo, la: (math.radians(lo) * R, math.log(math.tan(math.pi / 4 + math.radians(la) / 2)) * R)
    keep = np.unique(np.array([(int(math.floor(m(p['lon'], p['lat'])[0] / 30)) + i) * 10 ** 7 + int(math.floor(m(p['lon'], p['lat'])[1] / 30)) + j for l in lost for p in l[2]['geometry'] for i in range(-2, 3) for j in range(-2, 3)]))
    P = np.load(W + '/pts.npy', mmap_mode='r'); out = []
    for k in range(0, len(P), 2_000_000):
        q = np.asarray(P[k:k + 2_000_000]); c = np.floor(q[:, 0] / 30).astype(np.int64) * 10 ** 7 + np.floor(q[:, 1] / 30).astype(np.int64); out.append(q[np.isin(c, keep)])
    out = np.concatenate(out); np.save(OUT + '/pts.npy', out); print(len(out), 'points')
