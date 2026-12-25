# A park's lakes and ponds (asked of Central Park: "start on the Lake"), for www/js/parkwater3d.js. Nothing is made up: their
# shores and islands are OpenStreetMap's (natural=water), how high each stands is USGS 3DEP's 1 m lidar, and the water's own
# colour is the USDA's summer photo of it (NAIP: its middle, away from the banks' shade).
#
#   python3 build_waters.py      (needs numpy, pillow, scipy, tifffile, imagecodecs; after build_rocks.py and build_trees.py,
#                                 whose downloads in work/ it reads)
# writes ../../www/data/parkwater/central-park.json
import glob, json, math, os
import numpy as np, tifffile
from PIL import Image, ImageDraw
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__)))
NAMES = ['The Lake', 'Jacqueline Kennedy Onassis Reservoir', 'Turtle Pond', 'Harlem Meer', 'The Pond', 'Conservatory Water', 'The Pool', 'Azalea Pond']
nodes, ways, rels = {}, {}, {}
for f in glob.glob('work/osm_*.json'):
    for e in json.load(open(f))['elements']: {'node': nodes, 'way': ways, 'relation': rels}[e['type']][e['id']] = e
W, S, E, N, R = -73.9825, 40.7638, -73.9488, 40.8010, 0.9e-5; NX, NY = round((E - W) / R), round((N - S) / R)
G = np.zeros((NY, NX), np.float32)
for i in range(3):
    for j in range(3): a = tifffile.imread(f'work/dem_{i}_{j}.tif'); y, x = NY * j // 3, NX * i // 3; G[y:y + a.shape[0], x:x + a.shape[1]] = a
T = json.load(open('../../www/data/trees/central-park.json'))   # (the photo's box: build_trees.py's grid)
pw = max(int(f.split('_')[2][:-4]) + Image.open(f).size[0] for f in glob.glob('work/naip_*.jpg')); ph = max(int(f.split('_')[1]) + Image.open(f).size[1] for f in glob.glob('work/naip_*.jpg'))
P = Image.new('RGB', (pw, ph))
for f in glob.glob('work/naip_*.jpg'): a = f[:-4].split('_'); P.paste(Image.open(f), (int(a[2]), int(a[1])))
P = np.asarray(P).astype(float); my = lambda a: math.log(math.tan(math.pi / 4 + a * math.pi / 360))
def join(ids):   # ways end to end, into closed rings
    segs = [list(ways[i]['nodes']) for i in ids if i in ways]; out = []
    while segs:
        r = segs.pop(0)
        while r[0] != r[-1]:
            k = next((k for k, s in enumerate(segs) if s[0] == r[-1] or s[-1] == r[-1]), None)
            if k is None: raise SystemExit('ring not closed')
            s = segs.pop(k); r += (s if s[0] == r[-1] else s[::-1])[1:]
        out.append([(nodes[n]['lon'], nodes[n]['lat']) for n in r[:-1]])
    return out
lin = lambda v: v / 12.92 if v < .04045 else ((v + .055) / 1.055) ** 2.4
out = []
for name in NAMES:
    e = next(e for e in [*rels.values(), *ways.values()] if e.get('tags', {}).get('name') == name and e['tags'].get('natural') == 'water')
    if e['type'] == 'way': outer, inner = join([e['id']]), []
    else: outer, inner = (join([m['ref'] for m in e['members'] if m['type'] == 'way' and (m['role'] == 'inner') == want]) for want in (False, True))
    im = Image.new('L', (NX, NY)); d = ImageDraw.Draw(im); px = Image.new('L', (pw, ph)); dp = ImageDraw.Draw(px)
    for rs, v in ((outer, 1), (inner, 0)):
        for r in rs:
            d.polygon([((x - W) / R - .5, (N - y) / R - .5) for x, y in r], fill=v)
            dp.polygon([((x - T['west']) / (T['east'] - T['west']) * pw, (my(T['north']) - my(y)) / (my(T['north']) - my(T['south'])) * ph) for x, y in r], fill=v)
    m = np.asarray(im) > 0; h = G[m]; level = float(np.median(h[h <= np.percentile(h, 60)]))
    q = np.asarray(px) > 0; dq = nd.distance_transform_edt(q); mid = q & (dq > min(12, dq.max() * .5)); c = np.median(P[mid], 0)
    out.append(dict(name=name.replace('Jacqueline Kennedy Onassis ', ''), level=round(level, 2), rgb=[round(lin(v / 255), 4) for v in c], outer=[[[round(x, 6), round(y, 6)] for x, y in r] for r in outer], inner=[[[round(x, 6), round(y, 6)] for x, y in r] for r in inner]))
    print(f'{name}: {m.sum() * .76 / 4047:.1f} acres, {level:.2f} m, photo {c.astype(int)}, {sum(map(len, outer))} points, {len(inner)} islands')
os.makedirs('../../www/data/parkwater', exist_ok=True)

# ── what grows on the banks ── the shrubs and sedge the city's lidar has within 5 m of the water (0.5 to 4.5 m high: the trees,
# higher, are build_trees.py's), each where it stands, as high, and as wide as its clump; its green from the summer photo
C = np.load('work/canopy.npz'); PXc, X0, Y1 = float(C['px']), float(C['x0']), float(C['y1']); T0 = C['top']; h_, w_ = T0.shape
Q = 20037508.342789244 / math.pi; M = PXc * math.cos(math.radians(40.782))
cell = lambda lo, la: ((math.radians(lo) * Q - X0) / PXc, (Y1 - math.log(math.tan(math.pi / 4 + math.radians(la) / 2)) * Q) / PXc)
gx, gy = np.clip(((np.degrees((X0 + (np.arange(w_) + .5) * PXc) / Q) - W) / R).astype(int), 0, NX - 1), np.clip(((N - np.degrees(2 * np.arctan(np.exp((Y1 - (np.arange(h_) + .5) * PXc) / Q)) - math.pi / 2)) / R).astype(int), 0, NY - 1)
H = np.where(T0 > -50, T0 - G[np.ix_(gy, gx)], 0)   # over the 1 m ground (under thick growth the city's own ground returns are few)
back = lambda c, r: (math.degrees((X0 + c * PXc) / Q), math.degrees(2 * math.atan(math.exp((Y1 - r * PXc) / Q)) - math.pi / 2))
im = Image.new('L', (w_, h_)); d = ImageDraw.Draw(im)
for W_ in out:
    for r in W_['outer']: d.polygon([cell(*p) for p in r], fill=1)
    for r in W_['inner']: d.polygon([cell(*p) for p in r], fill=0)
wet = np.asarray(im) > 0
no = Image.new('L', (w_, h_)); d = ImageDraw.Draw(no)   # not a bush: a wall, a bridge, a path, a rock
for e in ways.values():
    t = e.get('tags', {}); p = [cell(nodes[n]['lon'], nodes[n]['lat']) for n in e['nodes'] if n in nodes]
    if len(p) > 2 and e['nodes'][0] == e['nodes'][-1] and ('building' in t or t.get('man_made') in ('bridge', 'pier') or t.get('natural') == 'bare_rock'): d.polygon(p, fill=1)
    elif len(p) > 1 and 'highway' in t: d.line(p, fill=1, width=max(2, round(2.6 / M)))
hard = nd.binary_dilation(np.asarray(no) > 0, iterations=1)
by = nd.distance_transform_edt(~wet) * M; B = nd.median_filter(np.where((by < 6) & ~hard, H, 0), 3)
ok = (B > .5) & (B < 4.5) & (by < 5) & (by > .1); trees = nd.binary_dilation(H > 5.5, iterations=1); print('low growth by the water', int(ok.sum() * M * M), 'm2; of it under trees', int((ok & trees).sum() * M * M))
ok &= ~trees
bushes = []; order = np.argsort(-B[ok]); rr, cc = np.nonzero(ok); taken = np.zeros_like(ok); kx, ky = pw / w_, ph / h_
for i in order:
    r, c = rr[i], cc[i]
    if taken[r, c]: continue
    ht = float(B[r, c]); rad = min(1.9, max(.55, ht * .62)); n = max(1, int(rad * .95 / M)); a, b, e, f = max(0, r - n), r + n + 1, max(0, c - n), c + n + 1
    if ok[a:b, e:f].sum() * M * M < .5: continue
    taken[a:b, e:f] = True; lo, la = back(c + .5, r + .5); g = P[min(ph - 1, int(r * ky)), min(pw - 1, int(c * kx))]
    bushes.append([round((lo - W) * 1e6), round((la - S) * 1e6), round(ht * 10), round(rad * 10), *[int(v) for v in g]])
# the banks at Bow Bridge, whose ends stand 2 m higher than the 10 m survey has them: lidar's own heights, averaged over 6 m,
# out to 54 m; and behind each abutment (www/js/parkbridges3d.js) the path's height carried up to it
def bank(lon, lat, az, path, step=6, reach=54):
    import tifffile
    r_, w0, n0, e0, s0 = .9e-5, -73.9825, 40.8010, -73.9488, 40.7638; nx, ny = round((e0 - w0) / r_), round((n0 - s0) / r_); G = np.zeros((ny, nx), np.float32)
    for i in range(3):
        for j in range(3): G[ny * j // 3:ny * (j + 1) // 3, nx * i // 3:nx * (i + 1) // 3] = tifffile.imread(f'work/dem_{i}_{j}.tif')
    kx, ky = 111320 * math.cos(math.radians(lat)), 111120; A = math.radians(az); m = 2 * reach // step + 1; h = []
    for r in range(m):
        for c in range(m):
            x, y = -reach + c * step, reach - r * step; u, v = x * math.sin(A) + y * math.cos(A), x * math.cos(A) - y * math.sin(A)
            q, p = (lon + x / kx - w0) / r_, (n0 - lat - y / ky) / r_; g = float(G[int(p) - 3:int(p) + 4, int(q) - 3:int(q) + 4].mean())
            h.append(round(max(g, path) if 14 < abs(u) < 32 and abs(v) < 6 else g, 2))
    return dict(lon=lon, lat=lat, step=step, reach=reach, m=m, h=h)
banks = [bank(-73.9717707, 40.7757594, 148.77, 19.36)]; print('bank', min(banks[0]['h']), max(banks[0]['h']))
print(len(bushes), 'shrubs, heights', np.percentile([b[2] / 10 for b in bushes], [5, 50, 95]))
json.dump(dict(credit='Park waters © OpenStreetMap contributors, USGS 3DEP, USDA NAIP', waters=out, west=W, south=S, shrubs=bushes, banks=banks), open('../../www/data/parkwater/central-park.json', 'w'), separators=(',', ':'))
print(os.path.getsize('../../www/data/parkwater/central-park.json') // 1024, 'KB')
