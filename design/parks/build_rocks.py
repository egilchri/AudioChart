# A park's bedrock (asked of Central Park: "make it super realistic. Let's start with the rock formations"): each real
# outcrop, for www/js/parkrocks3d.js. Nothing is made up: where a rock is comes from OpenStreetMap (natural=bare_rock), its
# shape from USGS 3DEP's 1 m lidar ground, its colours from New York State's leaf-off orthophotos.
#
#   python3 build_rocks.py            (needs numpy, scipy, pillow, tifffile, imagecodecs)
#
# writes ../../www/data/rocks/central-park.json + .bin, and central-park/<n>.jpg. Downloads are kept in work/.
# Each patch (outcrops within reach of each other, and MARGIN m of ground round them) is a grid of R-degree cells:
# int16 height (cm), int8 distance inside (+) or outside (-) the rock (SDQ m), uint8 openness to the sky (255 = open).
import concurrent.futures as cf, io, json, math, os, time, urllib.parse, urllib.request
import numpy as np, tifffile
from PIL import Image, ImageDraw
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.path.join(HERE, 'work'); os.makedirs(WORK, exist_ok=True)
OUT = os.path.join(HERE, '..', '..', 'www', 'data', 'rocks'); NAME = 'central-park'; os.makedirs(os.path.join(OUT, NAME), exist_ok=True)
W, S, E, N = -73.9825, 40.7638, -73.9488, 40.8010
R = 0.9e-5                      # degrees a cell: 1.0 m north-south, 0.76 m east-west (the services want square degrees)
LAT = (S + N) / 2; MX = 111320 * math.cos(math.radians(LAT)); MY = 111120
MARGIN = 14.0; PX = 0.12; SDQ = 0.15   # m of ground round a rock; the photo's metres a pixel
NX, NY = round((E - W) / R), round((N - S) / R)
UA = {'User-Agent': 'AudioChart park build (github.com/egilchri/AudioChart)'}
def get(url, name):
    p = os.path.join(WORK, name)
    if not os.path.exists(p):
        for k in range(4):
            try: b = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read(); break
            except Exception as err: print('retry', name, err); time.sleep(3 * (k + 1))
        else: raise SystemExit('failed: ' + name)
        with open(p + '.part', 'wb') as f: f.write(b)
        os.replace(p + '.part', p)
    return open(p, 'rb').read()

# ── the outcrops ──
nodes, ways, rels = {}, {}, {}
def osm(ij):
    i, j = ij; a, b = W + (E - W) * i / 4, S + (N - S) * j / 5
    return json.loads(get(f'https://api.openstreetmap.org/api/0.6/map.json?bbox={a:.5f},{b:.5f},{a + (E - W) / 4:.5f},{b + (N - S) / 5:.5f}', f'osm_{i}_{j}.json'))
with cf.ThreadPoolExecutor(2) as ex:
    for J in ex.map(osm, [(i, j) for i in range(4) for j in range(5)]):
        for e in J['elements']: {'node': nodes, 'way': ways, 'relation': rels}[e['type']][e['id']] = e
ring = lambda w: [(nodes[n]['lon'], nodes[n]['lat']) for n in ways[w]['nodes'] if n in nodes]
isrock = lambda e: e.get('tags', {}).get('natural') == 'bare_rock'
park = next(k for k, w in ways.items() if w.get('tags', {}).get('name') == 'Central Park' and w['tags'].get('leisure') == 'park')
SS = 4
def raster(outer, inner=()):    # signed distance (m, + inside) wants a smoother edge than one cell: drawn 4x, averaged
    im = Image.new('L', (NX, NY)); d = ImageDraw.Draw(im)
    for rs, v in ((outer, 255), (inner, 0)):
        for r in rs:
            if len(r) > 2: d.polygon([((x - W) / R - 0.5, (N - y) / R - 0.5) for x, y in r], fill=v)
    return np.asarray(im) > 127
outer = [ring(k) for k, w in ways.items() if isrock(w)]; inner = []
for r in rels.values():
    if isrock(r):
        for m in r['members']:
            if m['type'] == 'way' and m['ref'] in ways: (inner if m['role'] == 'inner' else outer).append(ring(m['ref']))
rock = raster(outer, inner) & raster([ring(park)])
cell = (MY * R, MX * R)
sd = nd.distance_transform_edt(rock, sampling=cell) - nd.distance_transform_edt(~rock, sampling=cell)
named = [(w['tags']['name'], ring(k)) for k, w in ways.items() if isrock(w) and w['tags'].get('name')]

# ── the lidar ground ──
def dem(ij):
    i, j = ij; x0, x1, y0, y1 = NX * i // 3, NX * (i + 1) // 3, NY * j // 3, NY * (j + 1) // 3
    q = urllib.parse.urlencode({'bbox': f'{W + x0 * R:.7f},{N - y1 * R:.7f},{W + x1 * R:.7f},{N - y0 * R:.7f}', 'bboxSR': 4326, 'imageSR': 4326, 'size': f'{x1 - x0},{y1 - y0}',
        'format': 'tiff', 'pixelType': 'F32', 'interpolation': 'RSP_BilinearInterpolation', 'f': 'image'})
    return x0, y0, tifffile.imread(io.BytesIO(get('https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?' + q, f'dem_{i}_{j}.tif')))
G = np.zeros((NY, NX), np.float32)
with cf.ThreadPoolExecutor(3) as ex:
    for x0, y0, a in ex.map(dem, [(i, j) for i in range(3) for j in range(3)]): G[y0:y0 + a.shape[0], x0:x0 + a.shape[1]] = a

# ── openness: how much sky each cell sees, over 16 directions out to 14 m (a ledge's foot and a cleft are dark) ──
sky = np.zeros_like(G)
for k in range(16):
    th = 2 * math.pi * k / 16; hor = np.zeros_like(G)
    for d in (1, 1.8, 3, 5, 8, 14):
        sh = nd.shift(G, (d * math.cos(th) / cell[0], d * math.sin(th) / cell[1]), order=1, mode='nearest', prefilter=False)
        hor = np.maximum(hor, (sh - G) / d)
    sky += 1 - hor / np.sqrt(1 + hor * hor)
sky /= 16

# ── patches ──
lab, n = nd.label(sd > -MARGIN); blob = bytearray(); patches = []
for k, sl in enumerate(nd.find_objects(lab)):
    y0, y1, x0, x1 = max(0, sl[0].start - 2), min(NY, sl[0].stop + 2), max(0, sl[1].start - 2), min(NX, sl[1].stop + 2)
    s_ = np.where(lab[y0:y1, x0:x1] == k + 1, sd[y0:y1, x0:x1], -127 * SDQ)
    if (s_ > 0).sum() * cell[0] * cell[1] < 6: continue          # (a stone or two: under the ground's own grain)
    w, h = x1 - x0, y1 - y0; q = len(patches)
    names = [nm for nm, r in named if x0 <= (sum(p[0] for p in r) / len(r) - W) / R < x1 and y0 <= (N - sum(p[1] for p in r) / len(r)) / R < y1]
    patches.append(dict(x=x0, y=y0, w=w, h=h, at=len(blob), m2=round((s_ > 0).sum() * cell[0] * cell[1]), **({'name': names[0]} if names else {})))
    blob += np.round(G[y0:y1, x0:x1] * 100).astype('<i2').tobytes() + np.clip(np.round(s_ / SDQ), -127, 127).astype('i1').tobytes() + np.clip(np.round(sky[y0:y1, x0:x1] * 255), 0, 255).astype('u1').tobytes()
    if len(blob) % 2: blob += b'\0'
def photo(q):
    p = patches[q]; pw, ph = round(p['w'] * cell[1] / PX), round(p['h'] * cell[0] / PX)
    a, b = W + p['x'] * R, N - (p['y'] + p['h']) * R; rw = min(4096, round(p['w'] * cell[0] / PX)); rh = round(rw * p['h'] / p['w'])
    u = urllib.parse.urlencode({'bbox': f"{a:.7f},{b:.7f},{a + p['w'] * R:.7f},{b + p['h'] * R:.7f}", 'bboxSR': 4326, 'imageSR': 4326, 'size': f'{rw},{rh}', 'format': 'png24', 'f': 'image'})
    im = Image.open(io.BytesIO(get('https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer/export?' + u, f"photo_{p['x']}_{p['y']}_{rw}.png"))).convert('RGB')
    im = im.resize((pw, ph), Image.LANCZOS); a = np.asarray(im).astype(np.float32)
    # the way the rock's grain (its foliation) runs: a structure tensor of its brightness, well inside the outline
    s = np.asarray(Image.fromarray(np.where(lab[p['y']:p['y'] + p['h'], p['x']:p['x'] + p['w']] > 0, sd[p['y']:p['y'] + p['h'], p['x']:p['x'] + p['w']], -99).astype(np.float32)).resize((pw, ph), Image.BILINEAR))
    g = nd.gaussian_filter(a.mean(2), 1.2); gy, gx = np.gradient(g); m = (s > 1.5) & (np.hypot(gx, gy) < 25)
    J = (float((gx * gx)[m].sum()), float((gy * gy)[m].sum()), float((gx * gy)[m].sum()))
    # off the rock only the strip beside it is ever shown: the rest a flat colour, for a smaller file
    far = s < -5; a[far] = a[~far].mean(0) if (~far).any() else 0
    Image.fromarray(a.astype('u1')).save(os.path.join(OUT, NAME, f'{q}.jpg'), quality=80, optimize=True); return J
with cf.ThreadPoolExecutor(4) as ex: Js = list(ex.map(photo, range(len(patches))))
def strikeOf(js):               # radians, from east towards south (the picture's own way: +x east, +z south), and how marked it is
    a, b, c = (sum(j[k] for j in js) for k in range(3)); return round(0.5 * math.atan2(2 * c, a - b) + math.pi / 2, 3), round(math.hypot(a - b, 2 * c) / (a + b + 1e-9), 3)
strike = strikeOf(Js)[0]
for q, p in enumerate(patches):
    if p['m2'] > 900: print(p.get('name'), p['m2'], strikeOf([Js[q]]))
print('strike, all', strikeOf(Js))
open(os.path.join(OUT, NAME + '.bin'), 'wb').write(blob)
json.dump({'credit': 'Central Park rock: outlines © OpenStreetMap contributors (ODbL), lidar USGS 3DEP, photos NYS ITS', 'west': W, 'north': N, 'r': R, 'nx': NX, 'ny': NY, 'margin': MARGIN, 'sdq': SDQ, 'strike': strike, 'patches': patches},
    open(os.path.join(OUT, NAME + '.json'), 'w'), separators=(',', ':'))
print(len(patches), 'patches,', sum(p['m2'] for p in patches), 'm2 of rock,', sum(p['w'] * p['h'] for p in patches), 'cells,', len(blob) // 1024, 'KB')
print(sorted([(p['w'] * p['h'], p['m2'], p.get('name')) for p in patches], key=lambda t: -t[0])[:8])
