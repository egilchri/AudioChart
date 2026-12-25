# The houses under the helicopter from the Bay Bridge to Ocean Beach, from San Francisco's own building map: "Building Footprints"
# (data.sf.gov ynuv-fyni, public domain, PDDL), each outline with its heights from the city's 2010 lidar. No lidar download.
#   python3 design/sf/build_city_houses.py <district id | all> [--trial N]     (needs Pillow; WORK=<scratch folder>)
# One district at a time, a page of 1,000 outlines at a time, so it stays small in memory. Writes www/data/buildings/<id>.json in
# build_buildings.py's format and adds it to index.json. --trial N: the first N outlines only, no photo, written to WORK alone.
# Left out: what an older district's box already covers, and the landmarks modelled by hand (www/js/sfcity3d.js).
import gzip, json, math, os, sys, time, urllib.parse, urllib.request
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '../../www/data/buildings')
WORK = os.environ.get('WORK') or os.path.join(H, 'work'); os.makedirs(WORK, exist_ok=True)
D = {   # west, south, east, north
    'sf-soma-west': ('Western SoMa', (-122.409, 37.768, -122.400, 37.784)), 'sf-civic-center': ('Civic Center', (-122.425, 37.768, -122.409, 37.787)),
    'sf-hayes-valley': ('Hayes Valley and the Fillmore', (-122.4335, 37.7665, -122.425, 37.787)), 'sf-alamo-square': ('Alamo Square and the Lower Haight', (-122.442, 37.7665, -122.4335, 37.787)),
    'sf-haight': ('Haight-Ashbury and the Panhandle', (-122.455, 37.7655, -122.442, 37.787)),
    'sf-inner-richmond': ('Inner Richmond', (-122.4685, 37.7715, -122.455, 37.7800)), 'sf-central-richmond': ('Central Richmond', (-122.482, 37.7705, -122.4685, 37.7800)),
    'sf-outer-richmond': ('Outer Richmond, south side', (-122.514, 37.7690, -122.482, 37.7790)),
    'sf-inner-sunset': ('Inner Sunset', (-122.4745, 37.7605, -122.455, 37.7715)), 'sf-central-sunset': ('Central Sunset', (-122.4925, 37.7590, -122.4745, 37.7705)),
    'sf-outer-sunset': ('Outer Sunset', (-122.514, 37.7580, -122.4925, 37.7690)),
}
DONE_BY_HAND = [(-122.41924, 37.77927, 75), (-122.4687, 37.7715, 85), (-122.4661, 37.7699, 100), (-122.50940, 37.77044, 15)]
WALLS = [((238, 236, 230), 26), ((226, 214, 190), 16), ((206, 196, 178), 12), ((168, 164, 156), 10), ((214, 200, 160), 8), ((190, 204, 206), 8), ((200, 172, 150), 7), ((176, 188, 170), 6), ((222, 190, 180), 4), ((150, 162, 178), 3)]
UA = {'User-Agent': 'geodata-build/1.0', 'Accept-Encoding': 'gzip'}; KX, KY = 111320 * math.cos(math.radians(37.77)), 111120

def get(url):
    for k in range(4):
        try:
            d = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
            return gzip.decompress(d) if d[:2] == b'\x1f\x8b' else d
        except Exception as e: print('  retry', k + 1, e); time.sleep(5 * 2 ** k)
    raise SystemExit('failed: ' + url)

def thin(P, tol=0.9):   # Douglas-Peucker on a closed ring, metres (0.9: bay windows and light wells go, and half the corners: thousands are drawn at once)
    def dp(Q):
        (ax, ay), (bx, by) = Q[0], Q[-1]; L = math.hypot(bx - ax, by - ay) or 1e-9; far, at = 0, 0
        for i in range(1, len(Q) - 1):
            d = abs((Q[i][0] - ax) * (by - ay) - (Q[i][1] - ay) * (bx - ax)) / L if L > 1e-6 else math.hypot(Q[i][0] - ax, Q[i][1] - ay)
            if d > far: far, at = d, i
        return dp(Q[:at + 1])[:-1] + dp(Q[at:]) if far > tol else [Q[0], Q[-1]]
    m = max(range(len(P)), key=lambda i: math.hypot(P[i][0] - P[0][0], P[i][1] - P[0][1]))
    if not m: return P
    return dp(P[:m + 1])[:-1] + dp(P[m:] + P[:1])[:-1]

def shape_of(P):   # area, how much of its best rectangle it fills, that rectangle's long axis
    A = abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) / 2; best = None
    for i in range(len(P)):
        dx, dy = P[(i + 1) % len(P)][0] - P[i][0], P[(i + 1) % len(P)][1] - P[i][1]; L = math.hypot(dx, dy)
        if L < 0.5: continue
        c, s = dx / L, dy / L; u = [x * c + y * s for x, y in P]; v = [-x * s + y * c for x, y in P]; a, b = max(u) - min(u), max(v) - min(v)
        if best is None or a * b < best[0]: best = (a * b, (c, s) if a >= b else (-s, c))
    return A, (A / best[0] if best and best[0] else 0), best[1] if best else (1, 0)

def build(tid, trial=0):
    name, (W, S, E, N) = D[tid]; index = json.load(open(os.path.join(OUT, 'index.json')))
    older = [t['bbox'] for t in index if t['file'].startswith('sf-') and t['file'][:-5] not in D]; img = None
    if not trial:
        from PIL import Image
        f = os.path.join(WORK, tid + '.jpg')
        if not os.path.exists(f):
            asp = (E - W) * KX / ((N - S) * KY); w, h = (2600, round(2600 / asp)) if asp > 1 else (round(2600 * asp), 2600)
            q = urllib.parse.urlencode({'bbox': f'{W},{S},{E},{N}', 'bboxSR': 4326, 'imageSR': 4326, 'size': f'{w},{h}', 'format': 'jpg', 'compressionQuality': 80, 'f': 'image'})
            open(f, 'wb').write(get('https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage?' + q))
        img = Image.open(f).convert('RGB'); px = img.load(); IW, IH = img.size
    B, off, got, tall = [], 0, 0, 0; page = trial or 1000
    while True:
        rows = json.loads(get('https://data.sf.gov/resource/ynuv-fyni.json?' + urllib.parse.urlencode({
            '$select': 'area_id,gnd_mediancm,hgt_mediancm,hgt_majoritycm,hgt_maxcm,hgt_stdcm,shape', '$where': f'within_box(shape,{N},{W},{S},{E})', '$order': 'area_id', '$limit': page, '$offset': off})))
        got += len(rows)
        for r in rows:
            num = lambda k: float(r.get(k) or 0) / 100
            med, top, std, g = num('hgt_mediancm'), num('hgt_maxcm'), num('hgt_stdcm'), num('gnd_mediancm')
            if med < 2.2: continue
            for poly in r['shape']['coordinates']:
                ll = poly[0][:-1] if poly[0][0] == poly[0][-1] else poly[0]
                if len(ll) < 3: continue
                cx, cy = sum(p[0] for p in ll) / len(ll), sum(p[1] for p in ll) / len(ll)
                if not (W <= cx < E and S <= cy < N) or any(b[0] <= cx <= b[2] and b[1] <= cy <= b[3] for b in older): continue
                if any(math.hypot((cx - x) * KX, (cy - y) * KY) < R for x, y, R in DONE_BY_HAND): continue
                P = thin([((x - cx) * KX, (y - cy) * KY) for x, y in ll])
                if len(P) < 3: continue
                A, fill, ax = shape_of(P)
                if A < 18: continue
                key = int(float(r['area_id'])); u = (key * 2654435761 % 2 ** 32) / 2 ** 32 * 100; wc = WALLS[0][0]
                for c, k in WALLS:
                    if u < k: wc = c; break
                    u -= k
                # a small, four-square house whose roof varies: a low gable about its middle height; the rest flat, as most here are
                gable = fill > 0.85 and len(P) <= 8 and med < 10 and A < 260 and 0.9 < std < 2.6 and top - med < 4.5
                e, rr = (med - 1.0, med + min(1.6, top - med)) if gable else (med, med)
                b = {'p': [[round(cx + x / KX, 6), round(cy + y / KY, 6)] for x, y in P], 'e': round(max(2.4, e), 1), 'r': round(max(2.4, rr), 1), 's': 'gable' if gable else 'flat'}
                if img:
                    pts = [(cx + x * t / KX, cy + y * t / KY) for x, y in P for t in (0.25, 0.6)] + [(cx, cy)]
                    s = [px[min(IW - 1, max(0, int((x - W) / (E - W) * IW))), min(IH - 1, max(0, int((N - y) / (N - S) * IH)))] for x, y in pts]; b['rc'] = [sorted(c[i] for c in s)[len(s) // 2] for i in range(3)]
                else: b['rc'] = [140, 138, 134]
                if med > 35: tall += 1; wc = (196, 192, 182)
                b['wc'] = list(wc); b['g'] = round(g, 2)
                if gable: b['ax'] = [round(ax[0], 3), round(ax[1], 3)]
                B.append(b)
        off += len(rows)
        if trial or len(rows) < page: break
    d = {'name': name, 'bbox': [W, S, E, N], 'credit': 'Buildings: City and County of San Francisco (Building Footprints, heights from 2010 lidar); roof colours from USDA NAIP', 'datum': 'metres; g (ground) is a NAVD88 elevation; e/r (eave/ridge) are above g', 'buildings': B, 'piers': []}
    f = os.path.join(WORK if trial else OUT, tid + '.json'); json.dump(d, open(f, 'w'), separators=(',', ':')); h = sorted(b['r'] for b in B) or [0]
    print(tid, got, 'outlines,', len(B), 'kept,', sum(b['s'] == 'gable' for b in B), 'gabled,', tall, 'over 35 m; heights', h[len(h) // 2], h[int(len(h) * .95)], h[-1], '; corners', sum(len(b['p']) for b in B), ';', os.path.getsize(f) // 1024, 'KB', flush=True)
    if not trial and not any(t['file'] == tid + '.json' for t in index):
        index.append({'file': tid + '.json', 'name': name, 'bbox': [W, S, E, N]}); json.dump(index, open(os.path.join(WORK, 'index.json'), 'w')); return index[-1]

if __name__ == '__main__':
    trial = int(sys.argv[sys.argv.index('--trial') + 1]) if '--trial' in sys.argv else 0
    for t in (D if sys.argv[1] == 'all' else [sys.argv[1]]): build(t, trial)
