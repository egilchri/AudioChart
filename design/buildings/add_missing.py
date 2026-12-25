# The buildings build_town.py used to leave out (2026-12-25, Boston): multipolygons whose outer ring is mapped in several
# pieces. Finds those no building in the given files covers, fetches the lidar round them alone (not whole towns), has
# build_buildings.py measure them, and adds them to the files. Run with the venv's python (laspy[lazrs] numpy pillow):
#   WORK=<scratch dir> MAXH=260 PALETTE=nyc python add_missing.py <EPT project> [DEPTH, 9] -- ../../www/data/buildings/bos-*.json
# Scratch files are kept in WORK and used again; the towns' files are changed only at the end.
import collections, concurrent.futures as cf, io, json, math, os, subprocess, sys, time, urllib.parse, urllib.request
import numpy as np, laspy
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ['WORK']; os.makedirs(WORK, exist_ok=True)
k = sys.argv.index('--'); ept, depth, files = sys.argv[1], int(sys.argv[2]) if k > 2 else 9, sys.argv[k + 1:]
BASE = f'https://s3-us-west-2.amazonaws.com/usgs-lidar-public/{ept}/'; R = 6378137.0; at = lambda n: os.path.join(WORK, n)
mx = lambda lo: math.radians(lo) * R
my = lambda la: math.log(math.tan(math.pi / 4 + math.radians(la) / 2)) * R
def get(url, data=None):
    for t in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(url, data=data, headers={'User-Agent': 'building-footprint-build/1.0'}), timeout=120).read()
        except Exception as e:
            if t == 4: raise
            time.sleep(3 * (t + 1))
def inside(r, x, y):
    c = False
    for i in range(len(r)):
        (a, b), (d, e) = r[i], r[i - 1]
        if (b > y) != (e > y) and x < (d - a) * (y - b) / (e - b) + a: c = not c
    return c
def rings(ways):
    ways, out = [list(w) for w in ways], []
    while ways:
        r = ways.pop(0)
        while r[0] != r[-1]:
            for i, w in enumerate(ways):
                if w[0] == r[-1]: r += w[1:]; ways.pop(i); break
                if w[-1] == r[-1]: r += w[::-1][1:]; ways.pop(i); break
            else: break
        if len(r) >= 4 and r[0] == r[-1]: out.append(r)
    return out
F = {f: json.load(open(f)) for f in files}
if not os.path.exists(at('rel.json')):
    q = '[out:json][timeout:90];(' + ''.join(f'relation["building"]["type"="multipolygon"]({d["bbox"][1]},{d["bbox"][0]},{d["bbox"][3]},{d["bbox"][2]});' for d in F.values()) + ');out geom;'
    open(at('rel.json'), 'wb').write(get(os.environ.get('OVERPASS_URL', 'https://overpass-api.de/api/interpreter'), urllib.parse.urlencode({'data': q}).encode()))
# what stands already, by 1/500 degree squares
grid = collections.defaultdict(list)
def add(p):
    xs, ys = [q[0] for q in p], [q[1] for q in p]
    for i in range(math.floor(min(xs) * 500), math.floor(max(xs) * 500) + 1):
        for j in range(math.floor(min(ys) * 500), math.floor(max(ys) * 500) + 1): grid[i, j].append(p)
for d in F.values():
    for b in d['buildings']: add(b['p'])
new = collections.defaultdict(list)
for e in json.load(open(at('rel.json')))['elements']:
    inner = [[{'lon': x, 'lat': y} for x, y in g] for g in rings([(p['lon'], p['lat']) for p in m['geometry']] for m in e['members'] if m.get('role') == 'inner' and m.get('geometry'))]
    for n, g in enumerate(rings([(p['lon'], p['lat']) for p in m['geometry']] for m in e['members'] if m.get('role') == 'outer' and m.get('geometry'))):
        xs, ys = [q[0] for q in g], [q[1] for q in g]; cx, cy = sum(xs[:-1]) / (len(g) - 1), sum(ys[:-1]) / (len(g) - 1)
        f = next((f for f, d in F.items() if d['bbox'][0] <= cx <= d['bbox'][2] and d['bbox'][1] <= cy <= d['bbox'][3]), None)
        if not f: continue
        pts = [(x, y) for x in np.linspace(min(xs), max(xs), 12)[1:-1] for y in np.linspace(min(ys), max(ys), 12)[1:-1] if inside(g, x, y)]
        if not pts or sum(any(inside(p, x, y) for p in grid[math.floor(x * 500), math.floor(y * 500)]) for x, y in pts) > 0.3 * len(pts): continue
        add(g[:-1]); new[f].append({'type': 'way', 'id': f"r{e['id']}_{n}", 'tags': e.get('tags', {}), 'geometry': [{'lon': x, 'lat': y} for x, y in g], 'inner': inner})
print({os.path.basename(f): len(v) for f, v in new.items()}, sum(map(len, new.values())), flush=True)
# the lidar's pieces that touch them, each cut to 12 m round them as it comes
C = 30.0; mask = set(); PAD = 16
for v in new.values():
    for e in v:
        x, y = [mx(p['lon']) for p in e['geometry']], [my(p['lat']) for p in e['geometry']]
        for i in range(math.floor((min(x) - PAD) / C), math.floor((max(x) + PAD) / C) + 1):
            for j in range(math.floor((min(y) - PAD) / C), math.floor((max(y) + PAD) / C) + 1): mask.add((i, j))
M = np.array(sorted(mask)); X0, Y0 = M.min(0); on = np.zeros(M.max(0) - M.min(0) + 1, bool); on[M[:, 0] - X0, M[:, 1] - Y0] = True
if not os.path.exists(at('pts.npy')):
    info = json.loads(get(BASE + 'ept.json')); b = info['bounds']; hier = json.loads(get(BASE + 'ept-hierarchy/0-0-0-0.json')); st, nodes = ['0-0-0-0'], []
    ex = cf.ThreadPoolExecutor(12)
    while st:
        for h in ex.map(lambda q: json.loads(get(BASE + f'ept-hierarchy/{q}.json')), [q for q in st if hier.get(q) == -1]): hier.update(h)
        nx = []
        for q in st:
            if not hier.get(q): continue
            d, x, y, z = map(int, q.split('-')); s = (b[3] - b[0]) / 2 ** d
            i0, j0 = math.floor((b[0] + x * s) / C) - X0, math.floor((b[1] + y * s) / C) - Y0; i1, j1 = math.floor((b[0] + (x + 1) * s) / C) - X0, math.floor((b[1] + (y + 1) * s) / C) - Y0
            if i1 < 0 or j1 < 0 or not on[max(i0, 0):i1 + 1, max(j0, 0):j1 + 1].any(): continue
            nodes.append(q)
            if d < depth: nx += [f'{d + 1}-{2 * x + u}-{2 * y + v}-{2 * z + w}' for u in (0, 1) for v in (0, 1) for w in (0, 1)]
        st = nx
    print(len(nodes), 'pieces,', round(sum(hier[q] for q in nodes) / 1e6, 1), 'M points', flush=True)
    def one(q):
        raw = get(BASE + f'ept-data/{q}.laz'); las = laspy.read(io.BytesIO(raw)); x, y = np.asarray(las.x), np.asarray(las.y)
        i, j = np.floor(x / C).astype(int) - X0, np.floor(y / C).astype(int) - Y0; m = (i >= 0) & (j >= 0) & (i < on.shape[0]) & (j < on.shape[1]); m[m] = on[i[m], j[m]]
        return len(raw), np.stack([x[m], y[m], np.asarray(las.z)[m], np.asarray(las.classification)[m], np.asarray(las.return_number)[m], np.asarray(las.number_of_returns)[m]], 1).astype(np.float64)
    got, parts, t0 = 0, [], time.time()
    with cf.ThreadPoolExecutor(6) as ex:
        for n, (size, a) in enumerate(ex.map(one, nodes)):
            got += size; parts.append(a)
            if n % 150 == 149: print(n + 1, 'pieces', got // 10 ** 6, 'MB', round(time.time() - t0), 's', flush=True)
    np.save(at('pts.npy'), np.concatenate(parts)); print(got // 10 ** 6, 'MB', round(time.time() - t0), 's', flush=True); del parts
P = np.load(at('pts.npy'), mmap_mode='r'); print(len(P), 'points kept', flush=True)
for f, v in new.items():
    t = os.path.basename(f)[:-5]; W, S, E, N = F[f]['bbox']
    m = (P[:, 0] > mx(W) - 200) & (P[:, 0] < mx(E) + 200) & (P[:, 1] > my(S) - 200) & (P[:, 1] < my(N) + 200); np.save(at(t + '-pts.npy'), P[m])
    json.dump({'elements': v}, open(at(t + '-osm.json'), 'w')); jpg = at(t + '.jpg')
    if not os.path.exists(jpg):
        asp = (E - W) * math.cos(math.radians((S + N) / 2)) / (N - S); w, h = (2400, round(2400 / asp)) if asp >= 1 else (round(2400 * asp), 2400)
        q = urllib.parse.urlencode({'bbox': f'{W},{S},{E},{N}', 'bboxSR': 4326, 'imageSR': 4326, 'size': f'{w},{h}', 'format': 'jpg', 'f': 'image'})
        try: img = get('https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage?' + q)
        except Exception: img = get('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?' + q)
        open(jpg, 'wb').write(img)
    subprocess.run([sys.executable, 'build_buildings.py', at(t + '-osm.json'), at(t + '-pts.npy'), jpg, at(t + '-new.json')], cwd=HERE, check=True, stdout=subprocess.DEVNULL,
                   env={**os.environ, 'BBOX': f'{W},{S},{E},{N}', 'TOWN': F[f]['name'], 'STANDING': os.path.abspath(f)})
    os.remove(at(t + '-pts.npy')); got = json.load(open(at(t + '-new.json')))['buildings']; print(t, len(v), 'found', len(got), 'measured', sum('g' in q for q in got), 'with ground; tallest', max((q['r'], q.get('n')) for q in got if q.get('n') or True)[0] if got else '', flush=True)
if os.environ.get('MERGE'):
    for f in new:
        F[f]['buildings'] += json.load(open(at(os.path.basename(f)[:-5] + '-new.json')))['buildings']
        json.dump(F[f], open(f, 'w'), separators=(',', ':'))
