"""Central Park's trees, one by one -> www/data/trees/central-park.json/.bin
Each crown measured in New York City's lidar (fetch_canopy.py): where it stands, how high, how wide. Evergreens told by
their green in the State's leaf-off photo. Kinds: the city's Forestry Tree Points and OpenStreetMap where they name one; the Mall's
are its American elms; the rest are the renderer's guess (by size), not surveyed.
  venv: numpy scipy pillow scikit-image. Needs work/canopy.npz, work/osm_*.json (build_rocks.py), work/nyctrees.json:
  https://data.cityofnewyork.us/resource/hn5i-inap.json within_box(location,40.8010,-73.9825,40.7638,-73.9488)"""
import json, glob, math, os, time, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from skimage.segmentation import watershed
MALL = ((-73.97251, 40.77001), (-73.97117, 40.77342))   # OpenStreetMap way 1315433305: its middle walk
R = 6378137.0; K = math.cos(math.radians(40.782)); PARK = 427818536
d = np.load('work/canopy.npz'); top, gnd, n, PX, X0, Y1 = d['top'], d['gnd'], d['n'], float(d['px']), float(d['x0']), float(d['y1'])
h, w = top.shape; M = PX * K   # metres a cell
def cell(lo, la): return (math.radians(lo) * R - X0) / PX, (Y1 - math.log(math.tan(math.pi / 4 + math.radians(la) / 2)) * R) / PX
def lonlat(c, r): return math.degrees((X0 + c * PX) / R), math.degrees(2 * math.atan(math.exp((Y1 - r * PX) / R)) - math.pi / 2)
N, WY, RL = {}, {}, {}
for f in glob.glob('work/osm_*.json'):
    for e in json.load(open(f))['elements']: {'node': N, 'way': WY, 'relation': RL}[e['type']][e['id']] = e
ring = lambda e: [cell(N[i]['lon'], N[i]['lat']) for i in e.get('nodes', []) if i in N]
def rings(ways):   # a relation's outer (or inner) ways joined end to end
    P = [list(WY[i]['nodes']) for i in ways if i in WY]; out = []
    while P:
        a = P.pop()
        go = True
        while go and a[0] != a[-1]:
            go = False
            for k, b in enumerate(P):
                if b[0] == a[-1]: a += b[1:]
                elif b[-1] == a[-1]: a += b[::-1][1:]
                elif b[-1] == a[0]: a = b + a[1:]
                elif b[0] == a[0]: a = b[::-1] + a[1:]
                else: continue
                P.pop(k); go = True; break
        out.append([cell(N[i]['lon'], N[i]['lat']) for i in a if i in N])
    return out
def mask(test):
    im = Image.new('L', (w, h)); g = ImageDraw.Draw(im)
    for e in WY.values():
        if test(e.get('tags', {})) and len(e['nodes']) > 3 and e['nodes'][0] == e['nodes'][-1]: 
            p = ring(e)
            if len(p) > 2: g.polygon(p, fill=1)
    for e in RL.values():
        if not test(e.get('tags', {})): continue
        for role, v in (('outer', 1), ('inner', 0)):
            for p in rings([m['ref'] for m in e['members'] if m['type'] == 'way' and m['role'] == role]):
                if len(p) > 2: g.polygon(p, fill=v)
    return np.array(im) > 0
im = Image.new('L', (w, h)); ImageDraw.Draw(im).polygon(ring(WY[PARK]), fill=1); park = nd.binary_dilation(np.array(im) > 0, iterations=int(9 / M))   # (and its wall's sidewalk trees)
water = mask(lambda t: t.get('natural') == 'water'); bld = nd.binary_dilation(mask(lambda t: 'building' in t or 'building:part' in t), iterations=3)
rock = mask(lambda t: t.get('natural') == 'bare_rock')
# the canopy's height over the ground
ok = gnd < 900; i = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); G = nd.gaussian_filter(nd.minimum_filter(gnd[i[0], i[1]], 3), 1.5)
H = np.where((n > 0) & park & ~bld, top - G, 0); H[(H > 42) | (H < 0)] = 0
F = nd.grey_closing(H, 3); F = np.where(F > 2, F, 0); Sm = nd.gaussian_filter(F, 0.9 / M)
# a treetop: the highest within its crown's likely radius (more for a taller tree)
mk = np.zeros((h, w), bool)
for lo, hi, rad in ((3, 8, 1.7), (8, 13, 2.5), (13, 19, 3.2), (19, 45, 4.0)):
    q = int(rad / M); yy, xx = np.mgrid[-q:q + 1, -q:q + 1]
    mk |= (nd.maximum_filter(Sm, footprint=xx * xx + yy * yy <= q * q) == Sm) & (Sm >= lo) & (Sm < hi)
L, nT = nd.label(mk, np.ones((3, 3))); W = watershed(-Sm, L, mask=F > 2.5)
ids = np.arange(1, nT + 1); area = np.bincount(W.ravel(), minlength=nT + 1)[1:] * M * M; c = np.array(nd.center_of_mass(F, W, ids)); ht = nd.maximum(F, W, ids)
# the leaf-off photo at 1 m or so (NYS ITS), for the evergreens
def ortho():
    out = Image.new('RGB', (w // 2, h // 2)); st = 1200
    for r in range(0, h // 2, st):
        for q in range(0, w // 2, st):
            ww, hh = min(st, w // 2 - q), min(st, h // 2 - r); fn = f'work/ot_{r}_{q}.jpg'
            if not os.path.exists(fn):
                x0, y1 = X0 + q * 2 * PX, Y1 - r * 2 * PX
                u = 'https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer/export?' + urllib.parse.urlencode(dict(bbox=f'{x0},{y1 - hh * 2 * PX},{x0 + ww * 2 * PX},{y1}', bboxSR=3857, imageSR=3857, size=f'{ww},{hh}', format='jpg', f='image'))
                open(fn, 'wb').write(urllib.request.urlopen(u, timeout=60).read())
            out.paste(Image.open(fn), (q, r))
    return np.asarray(out).astype(float)
O = ortho(); r_, g_, b_ = O[..., 0], O[..., 1], O[..., 2]; lum = .3 * r_ + .59 * g_ + .11 * b_
ev = np.kron((g_ > r_ + 3) & (b_ < g_ + 8) & (lum > 28) & (lum < 82), np.ones((2, 2)))
ev = np.pad(ev, ((0, h - ev.shape[0]), (0, w - ev.shape[1]))); evf = nd.mean(ev, W, ids)
np.savez('work/seg.npz', W=W, F=F, c=c, ht=ht, area=area, evf=evf)
rad = np.sqrt(area / math.pi)
keep = (area > 5) & (ht > 3) & ~((ht > 13) & (area < 14)) & ~np.isnan(c[:, 0])   # (a tall scrap is a big crown's edge)
# where a trunk can't be: in water, on a road, a path, bare rock: to the nearest ground beside it if that's close, else no tree
def lines(test, wide):
    im = Image.new('L', (w, h)); g = ImageDraw.Draw(im)
    for e in WY.values():
        t = e.get('tags', {})
        if test(t):
            p = ring(e)
            if len(p) > 1: g.line(p, fill=1, width=max(1, round(wide(t) / M)))
    return np.array(im) > 0
BIG = {'primary': 14, 'secondary': 12, 'tertiary': 11, 'residential': 10, 'unclassified': 10, 'service': 7, 'cycleway': 7, 'pedestrian': 5}
no = water | lines(lambda t: 'highway' in t and t.get('tunnel') != 'yes', lambda t: BIG.get(t['highway'], 3)) | nd.binary_dilation(rock, iterations=2)
span = lines(lambda t: t.get('bridge') not in (None, 'no'), lambda t: 9)
dist, ix = nd.distance_transform_edt(no, return_indices=True); dist = dist * M
cr = np.where(np.isnan(c), 0, c).astype(int); r0, c0 = cr[:, 0], cr[:, 1]
move = dist[r0, c0]; near = move <= np.minimum(6, np.maximum(2, rad * 0.8)); wet = water[r0, c0]
print('over water', int((wet & keep).sum()), 'of them kept on the bank', int((wet & keep & near).sum()), '| moved off paths', int((keep & near & (move > 0) & ~wet).sum()), '| dropped', int((keep & ~near).sum()))
keep &= near & ~(span[r0, c0] & (ht < 9))
r1, c1 = ix[0][r0, c0], ix[1][r0, c0]
# what kind
KINDS = ['round', 'elm', 'plane', 'conifer', 'blossom', 'pinoak']
def kind_of(s):
    s = s.lower()
    if any(k in s for k in ('elm', 'ulmus', 'zelkova', 'hackberry', 'honeylocust')): return 1
    if any(k in s for k in ('plane', 'platan', 'sycamore')): return 2
    if any(k in s for k in ('pine', 'pinus', 'spruce', 'fir', 'hemlock', 'arborvitae', 'cedar', 'needleleaved')): return 3
    if any(k in s for k in ('apple', 'malus', 'cherry', 'prunus', 'hawthorn', 'magnolia', 'syringa', 'lilac', 'serviceberry', 'redbud', 'dogwood', 'crataegus')): return 4
    if 'pin oak' in s or 'palustris' in s: return 5
    return 0
known = []
for t in json.load(open('work/nyctrees.json')):
    if t.get('location') and t.get('tpstructure') == 'Full' and t.get('genusspecies'): known.append((*cell(*t['location']['coordinates']), kind_of(t['genusspecies'])))
for e in N.values():
    t = e.get('tags', {})
    if t.get('natural') == 'tree':
        s = ' '.join(filter(None, (t.get('genus'), t.get('species'), t.get('genus:en'))))
        if s or t.get('leaf_type') == 'needleleaved': known.append((*cell(e['lon'], e['lat']), 3 if t.get('leaf_type') == 'needleleaved' else kind_of(s)))
from scipy.spatial import cKDTree
kn = np.array(known); dk, ik = cKDTree(kn[:, :2]).query(np.stack([c1, r1], 1)); told = dk * M < np.maximum(3, rad * .6)
# the Mall (and Literary Walk): four rows of American elms, 66th Street to the Terrace
A, B = np.array(cell(*MALL[0])), np.array(cell(*MALL[1])); u = (B - A) / np.hypot(*(B - A)); rel = np.stack([c1, r1], 1) - A
mall = (rel @ u > 0) & (rel @ u < np.hypot(*(B - A))) & (np.abs(rel @ np.array([-u[1], u[0]])) * M < 24)
rnd = np.random.default_rng(1857); q = rnd.random(len(ids)); kind = np.zeros(len(ids), int)
kind[q < .16] = 1; kind[(q >= .16) & (q < .27)] = 2; kind[(q >= .27) & (q < .40)] = 5; kind[(ht < 8.5) & (q < .5)] = 4
kind[mall] = 1; kind[np.nan_to_num(evf) > .45] = 3; kind[told] = kn[ik[told], 2]
# each crown's own colour, from the sunlit half of it in the USDA's summer photo (NAIP, public domain; leaves on)
def summer():   # (the photo is 0.6 m a pixel: two cells)
    out = Image.new('RGB', (w // 2, h // 2)); st = 700
    def piece(a):
        r, q = a; ww, hh = min(st, w // 2 - q), min(st, h // 2 - r); fn = f'work/naip_{r}_{q}.jpg'
        for go in range(8):
            if os.path.exists(fn) and os.path.getsize(fn) > 2000: return r, q, fn
            x0, y1 = X0 + q * 2 * PX, Y1 - r * 2 * PX
            u = 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage?' + urllib.parse.urlencode(dict(bbox=f'{x0},{y1 - hh * 2 * PX},{x0 + ww * 2 * PX},{y1}', bboxSR=3857, imageSR=3857, size=f'{ww},{hh}', format='jpg', f='image'))
            try: b = urllib.request.urlopen(u, timeout=60).read()
            except OSError as e: print('again', fn, e, flush=True); time.sleep(3); continue
            if b[:2] == b'\xff\xd8': open(fn, 'wb').write(b)
        raise SystemExit('no summer photo ' + fn)
    with ThreadPoolExecutor(4) as ex:
        for r, q, fn in ex.map(piece, [(r, q) for r in range(0, h // 2, st) for q in range(0, w // 2, st)]): out.paste(Image.open(fn), (q, r))
    return out.resize((w, h), Image.BILINEAR)
S_ = summer(); rgb = np.zeros((len(ids), 3)); V = np.asarray(S_.convert('L')).astype(float); mv = nd.mean(V, W, ids); lit = np.where(V >= np.append(0, mv)[W], W, 0)
for b in range(3): rgb[:, b] = np.nan_to_num(nd.mean(np.asarray(S_)[..., b].astype(float), lit, ids))
np.save('work/rgb.npy', rgb)
# pale olive crowns are the London planes, as a rule; (a guess still, but the photo's, not a throw of the dice)
sage = (rgb[:, 0] > 0.93 * rgb[:, 1]) & (rgb.mean(1) > 78) & (ht > 11); print('pale olive', int((sage & keep).sum()))
kind[(kind == 2) & ~told & ~mall] = 0; kind[sage & ~told & ~mall & (kind != 3)] = 2
k = np.flatnonzero(keep); k = k[np.lexsort((c1[k], r1[k] // 200))]
W0, N0 = lonlat(0, 0); E0, S0 = lonlat(w, h)
rec = np.zeros(len(k), dtype=[('x', '<u2'), ('y', '<u2'), ('h', 'u1'), ('r', 'u1'), ('k', 'u1'), ('s', 'u1'), ('c', 'u1', 3)])   # 11 bytes a tree
rec['x'] = c1[k] * 8 + rnd.integers(0, 8, len(k)); rec['y'] = r1[k] * 8 + rnd.integers(0, 8, len(k))
rec['h'] = np.clip(ht[k] * 5, 0, 255); rec['r'] = np.clip(rad[k] * 10, 12, 130); rec['k'] = kind[k]; rec['s'] = rnd.integers(0, 256, len(k)); rec['c'] = rgb[k]
out = '../../www/data/trees'; os.makedirs(out, exist_ok=True); rec.tofile(f'{out}/central-park.bin')
# the ground these stand for (no guessed trees there): the park, its outline thinned
P = [(N[i]['lon'], N[i]['lat']) for i in WY[PARK]['nodes']]; P = [[round(a, 6), round(b, 6)] for a, b in P[::max(1, len(P) // 120)]]
json.dump(dict(credit='Central Park trees: lidar USGS 3DEP / New York City, colours USDA NAIP, kinds NYC Parks, © OpenStreetMap contributors', west=W0, north=N0, east=E0, south=S0, nx=w * 8, ny=h * 8, stride=11, count=len(k), kinds=KINDS, park=P), open(f'{out}/central-park.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(k), 'trees', dict(zip(KINDS, np.bincount(kind[k], minlength=6).tolist())), 'named by a survey', int(told[k].sum()), 'Mall elms', int(mall[k].sum()))
