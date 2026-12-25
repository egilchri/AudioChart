# Carvers Harbor buildings for helm3d: OSM footprints + USGS 3DEP lidar heights + NAIP roof colours.
import json, math, sys, hashlib
import numpy as np
from PIL import Image
osm_p, pts_p, naip_p, out_p = sys.argv[1:5]
import os
W,S_,E,N = map(float, os.environ.get('BBOX', '-68.85,44.035,-68.82,44.06').split(','))   # town bbox: west,south,east,north
R = 6378137.0
def merc(lon, lat): return (np.radians(lon)*R, np.log(np.tan(np.pi/4+np.radians(lat)/2))*R)
P = np.load(pts_p)                   # x y z class return nret (web mercator)
k = 1/math.cos(math.radians((S_ + N) / 2)) # mercator metres per true metre here
CELL = 4.0*k
gx = np.floor(P[:,0]/CELL).astype(np.int64); gy = np.floor(P[:,1]/CELL).astype(np.int64)
order = np.lexsort((gy, gx)); gx, gy, P = gx[order], gy[order], P[order]
keys = gx*1000003 + gy
uk, start = np.unique(keys, return_index=True); end = np.append(start[1:], len(keys))
cell = dict(zip(uk.tolist(), zip(start.tolist(), end.tolist())))
def pts_in_box(x0, y0, x1, y1):
    out = []
    for cx in range(int(math.floor(x0/CELL)), int(math.floor(x1/CELL))+1):
        for cy in range(int(math.floor(y0/CELL)), int(math.floor(y1/CELL))+1):
            r = cell.get(cx*1000003+cy)
            if r: out.append(P[r[0]:r[1]])
    return np.concatenate(out) if out else np.zeros((0,6))
def inside(px, py, poly):
    c = np.zeros(len(px), bool); n = len(poly)
    for i in range(n):
        x1,y1 = poly[i-1]; x2,y2 = poly[i]
        m = (y1 > py) != (y2 > py)
        with np.errstate(divide='ignore', invalid='ignore'):
            xi = (x2-x1)*(py-y1)/(y2-y1)+x1
        c ^= m & (px < xi)
    return c
water = P[P[:,3]==9][:,2]; WATER_Z = float(np.median(water)) if len(water) else float('nan')
img = np.asarray(Image.open(naip_p).convert('RGB')); IH, IW = img.shape[:2]
def obb(xy):  # min-area rectangle in local metres: (area, ux, uy, len, wid)
    best = None
    for i in range(len(xy)):
        v = xy[(i+1)%len(xy)]-xy[i]; L = math.hypot(*v)
        if L < 1e-6: continue
        u = v/L; w = np.array([-u[1], u[0]]); a = xy@u; c = xy@w
        A = (a.max()-a.min())*(c.max()-c.min())
        if best is None or A < best[0]: best = (A, u, a.max()-a.min(), c.max()-c.min())
    return best
MAXH = float(os.environ.get('MAXH', '30'))   # tallest roof believed, m (Portland's towers: MAXH=70)
lat0 = (S_ + N) / 2; mx_lon = 111320*math.cos(math.radians(lat0)); my_lat = 110540
def local(ll): return np.array([[(lo-W)*mx_lon, (la-S_)*my_lat] for lo,la in ll])
PALETTES = {   # wall colours, weighted (v1028: PALETTE= picks one)
  'maine': [((236,234,226),45),((150,146,138),22),((228,214,160),8),((196,204,208),8),((140,52,40),7),((150,166,140),5),((206,190,160),5)],
  # San Francisco: white and cream stucco, pale pastels (the Victorians), concrete
  'sf': [((238,236,230),30),((228,220,200),18),((196,196,192),14),((232,222,170),8),((190,206,216),8),((222,190,180),6),((176,196,170),5),((168,164,156),11)],
  # New York: brick reds and browns, brownstone, limestone and grey
  'nyc': [((150,78,60),24),((120,84,66),14),((176,120,92),10),((214,206,190),16),((186,182,174),14),((96,80,70),8),((230,226,216),8),((132,136,140),6)],
  # an airport's terminals and hangars (v1111, SFO): white and light grey panels, blue-grey glass
  'airport': [((232,234,236),34),((206,211,216),26),((168,184,198),20),((240,238,232),12),((150,158,166),8)],
}
PALETTE = PALETTES[os.environ.get('PALETTE', 'maine')]
def wall_colour(seed, pal=None):
    pal = pal or PALETTE; t = int(hashlib.md5(str(seed).encode()).hexdigest()[:8],16) % 100
    for c,wgt in pal:
        if t < wgt: return c
        t -= wgt
    return PALETTE[0][0]
els = json.load(open(osm_p))['elements']
# Optional gap fill from Microsoft's ML building footprints (ODbL, same licence as OSM): one
# quadkey file (.csv.gz of GeoJSON lines) given as MS=<path>. A Microsoft footprint is used only
# where no OSM building covers its centre or sits within 8 m of it (Camden: OSM had 541 of ~2300).
if os.environ.get('MS'):
    import gzip
    osm_polys = []
    for e in els:
        if 'building' in e.get('tags', {}) and e.get('geometry'):
            g = e['geometry']; osm_polys.append(([(p['lon'], p['lat']) for p in g], sum(p['lon'] for p in g) / len(g), sum(p['lat'] for p in g) / len(g)))
    def covered(lo, la):
        for ring, cx, cy in osm_polys:
            if abs(cx - lo) * mx_lon < 8 and abs(cy - la) * my_lat < 8: return True
            if abs(cx - lo) * mx_lon > 300 or abs(cy - la) * my_lat > 300: continue
            if inside(np.array([lo]), np.array([la]), ring)[0]: return True
        return False
    added = 0
    for i, line in enumerate(gzip.open(os.environ['MS'], 'rt')):
        f = json.loads(line); ring = f['geometry']['coordinates'][0]
        lo = sum(p[0] for p in ring) / len(ring); la = sum(p[1] for p in ring) / len(ring)
        if not (W <= lo <= E and S_ <= la <= N) or covered(lo, la): continue
        els.append({'type': 'way', 'id': f'ms{i}', 'tags': {'building': 'yes'}, 'geometry': [{'lon': p[0], 'lat': p[1]} for p in ring]}); added += 1
    print('Microsoft footprints added:', added)
SKIP = {'Rockland Breakwater', 'Rockland Breakwater Lighthouse'}
# hand-fitted stand-ins (overrides.json) for named buildings whose OSM outline or roof the lidar contradicts
OVERRIDES = {k: v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'overrides.json'))).items() if not k.startswith('_')}
# (outlines as [{lon, lat}, ...]) each that lies inside a much bigger one isn't measured as its roof
STANDING = [[{'lon': q[0], 'lat': q[1]} for q in b['p']] for f in os.environ.get('STANDING', '').split(':') if f for b in json.load(open(f))['buildings']]
def within(o, ring):
    xs, ys = np.array([p['lon'] for p in o]), np.array([p['lat'] for p in o]); rx, ry = [p[0] for p in ring], [p[1] for p in ring]
    if xs.min() < min(rx) or xs.max() > max(rx) or ys.min() < min(ry) or ys.max() > max(ry): return False
    size = lambda x, y: (max(x) - min(x)) * (max(y) - min(y))
    return size(xs, ys) < 0.5 * size(rx, ry) and inside(np.array([xs.mean()]), np.array([ys.mean()]), ring)[0]
B, PIERS, stats = [], [], {'measured':0,'default':0}
AT_OVERRIDES = [v for v in OVERRIDES.values() if v.get('match_at')]   # (v1278) for an OSM way with no name: matched by place, its centre within 6 m
for e in els:
    tags = e.get('tags', {}); g = e.get('geometry')
    if not g: continue
    ll = [(p['lon'], p['lat']) for p in g]
    if tags.get('name') in SKIP: continue   # modelled by hand in helm3d.js (Rockland's breakwater and light)
    if 'building' in tags and not tags.get('name') and AT_OVERRIDES:
        ring = ll[:-1] if ll[0] == ll[-1] else ll; cx0, cy0 = sum(p[0] for p in ring) / len(ring), sum(p[1] for p in ring) / len(ring)
        hit = next((ov for ov in AT_OVERRIDES if math.hypot((cx0 - ov['match_at'][0]) * 111320 * math.cos(math.radians(cy0)), (cy0 - ov['match_at'][1]) * 111120) < 6), None)
        if hit: B.extend(hit['buildings']); continue
    if 'building' in tags and tags.get('name') in OVERRIDES:
        ov = OVERRIDES[tags['name']]
        # (v1275) 'near': [lon, lat]: only the way of that name within 300 m of it (a name like "Public Library" is in many towns)
        nr = ov.get('near')
        if not nr or math.hypot((ll[0][0] - nr[0]) * 111320 * math.cos(math.radians(nr[1])), (ll[0][1] - nr[1]) * 111120) < 300:
            B.extend(ov['buildings']); continue
    if 'building' in tags:
        # Underground (v1214): OSM maps some subway stations' whole concourses as buildings (34th St–Herald Square,
        # Powell Street under Market St); built, they stood as blocks across the street. Hand-removed from the
        # NYC/Brooklyn/SF files then, skipped here since.
        try: layer = float(tags.get('layer', '0').split(';')[0])
        except ValueError: layer = 0
        if (layer < 0 and tags.get('location') != 'surface') or tags.get('location') in ('underground', 'underwater') or tags.get('station') == 'subway' or tags.get('subway') == 'yes': continue
        if ll[0] == ll[-1]: ll = ll[:-1]
        if len(ll) < 3: continue
        cx, cy = sum(p[0] for p in ll) / len(ll), sum(p[1] for p in ll) / len(ll)
        if not (W <= cx <= E and S_ <= cy <= N): continue   # belongs to the neighbouring town's file
        mx, my = merc(np.array([p[0] for p in ll]), np.array([p[1] for p in ll]))
        poly = list(zip(mx, my)); pad = 8*k
        Q = pts_in_box(mx.min()-pad, my.min()-pad, mx.max()+pad, my.max()+pad)
        ins = inside(Q[:,0], Q[:,1], poly) if len(Q) else np.zeros(0,bool)
        # its courtyards aren't its roof: the Prudential's towers, standing in its mall's, had made the mall 114 m tall
        # (nor are the buildings standing up through it: STANDING, a file of the outlines already in the town)
        for hole in e.get('inner', []) + [o for o in STANDING if o is not g and len(ll) > 3 and mx.max()-mx.min() > 60*k and within(o, ll)] if len(Q) else []:
            hx, hy = merc(np.array([p['lon'] for p in hole]), np.array([p['lat'] for p in hole])); ins &= ~inside(Q[:,0], Q[:,1], list(zip(hx, hy)))
        gr = Q[(~ins) & (Q[:,3]==2)][:,2] if len(Q) else np.zeros(0)
        ground = float(np.percentile(gr, 30)) if len(gr) >= 3 else None
        # A Microsoft footprint with no ground anywhere around it is out on the water: the model
        # took a moored boat or a float for a building (Camden's mooring field, 2026-10-09).
        if ground is None and str(e.get('id', '')).startswith('ms'): stats['water'] = stats.get('water', 0) + 1; continue
        roof = Q[ins & (Q[:,3]!=2) & (Q[:,3]!=9)][:,2] if len(Q) else np.zeros(0)
        xy = local(ll); A = 0.5*abs(np.dot(xy[:,0],np.roll(xy[:,1],1))-np.dot(xy[:,1],np.roll(xy[:,0],1)))
        ob = obb(xy); rect = A/ob[0] if ob and ob[0] > 0 else 0
        wid = min(ob[2], ob[3]) if ob else 8
        base = ground if ground is not None else 2.5
        rel = roof - base if len(roof) else np.zeros(0)
        rel = rel[(rel > 1.5) & (rel < MAXH)]
        if len(rel) >= 4 and np.percentile(rel, 50) > 15:
            # a tall block (v1028, SF's towers came out at a third of their height): its roof is the top of the
            # points, setbacks and all, and no pitch cap (that's for trees over a house)
            eave = float(np.percentile(rel, 85)); ridge = float(np.percentile(rel, 98)); stats['measured'] += 1
        elif len(rel) >= 4:
            ridge = float(np.percentile(rel, 92)); eave = float(np.percentile(rel, 12))
            ridge = min(ridge, eave + math.tan(math.radians(50))*wid/2)   # trees over the roof
            eave = max(2.4, min(eave, ridge)); stats['measured'] += 1
        else:
            eave = 4.6 if A > 60 else 2.6; ridge = eave + (2.6 if A > 60 else 1.3); stats['default'] += 1
        # OSM's own height, where it's well above the lidar's (v1032): a tower built since the survey (New York's lidar
        # is from 2017: Central Park Tower, Hudson Yards, One Vanderbilt came out as building sites) or too slender
        # for its points (432 Park Avenue: 286 m measured, 426 m tall)
        osm_h = None
        try: osm_h = float(str(tags.get('height', '')).replace('m', '').strip())
        except ValueError: pass
        if osm_h and osm_h > 20 and osm_h > ridge * 1.2 + 5:
            ridge = min(osm_h, MAXH); eave = ridge * 0.97; stats['osm_height'] = stats.get('osm_height', 0) + 1
        shape = 'gable' if rect > 0.85 and ridge - eave > 0.8 and len(ll) <= 8 else 'flat'
        # (v1111, SFO: FLAT_OVER=<m²> keeps a big footprint flat-roofed: a terminal or a hangar is rectangular but not a
        # house, and its rooftop plant isn't a ridge)
        if os.environ.get('FLAT_OVER') and A > float(os.environ['FLAT_OVER']) and shape == 'gable': shape = 'flat'; eave = max(eave, ridge - 1.5)
        # (v1065: in New York the brownstones and apartment houses are flat-roofed: the rise the lidar sees on top is a
        # water tank or a bulkhead, not a ridge; a gable only on a house under 11 m)
        if PALETTE is PALETTES['nyc'] and shape == 'gable' and ridge > 11: shape = 'flat'; eave = max(eave, ridge - 1.5)
        if shape == 'flat': eave = max(eave, min(ridge, eave + 1.0))
        # roof colour: NAIP pixels inside the footprint
        cols = ((np.array([p[0] for p in ll]) - W)/(E-W)*IW).astype(int).clip(0, IW-1)
        rows = ((N - np.array([p[1] for p in ll]))/(N-S_)*IH).astype(int).clip(0, IH-1)
        sub = img[rows.min():rows.max()+1, cols.min():cols.max()+1].reshape(-1,3)
        rc = [int(v) for v in np.median(sub, 0)] if len(sub) else [110,110,110]
        b = {'p': [[round(lo,7), round(la,7)] for lo,la in ll], 'e': round(eave,1), 'r': round(ridge,1), 's': shape,
             'rc': rc, 'wc': list(wall_colour(e['id'], PALETTES.get(os.environ.get('PALETTE_BIG', '')) if os.environ.get('FLAT_OVER') and A > float(os.environ['FLAT_OVER']) else None))}   # (PALETTE_BIG: the big ones' own, v1111)
        if os.environ.get('PALETTE_BIG') and os.environ.get('FLAT_OVER') and A > float(os.environ['FLAT_OVER']): b['cw'] = 1   # (their walls a curtain wall: terrain3d.js)
        if ground is not None: b['g'] = round(ground, 2)
        if tags.get('name'): b['n'] = tags['name']
        if ob and shape == 'gable': b['ax'] = [round(float(ob[1][0]),4), round(float(ob[1][1]),4)] if ob[2] >= ob[3] else [round(float(-ob[1][1]),4), round(float(ob[1][0]),4)]
        B.append(b)
    elif tags.get('man_made') in ('pier', 'breakwater'):
        mx, my = merc(np.array([p[0] for p in ll]), np.array([p[1] for p in ll])); pad = 4*k
        Q = pts_in_box(mx.min()-pad, my.min()-pad, mx.max()+pad, my.max()+pad)
        deck = None
        if len(Q):
            # points on the structure: within ~2 m of its line (or inside it, for an area)
            d = np.full(len(Q), 1e9)
            for i in range(len(mx)-1):
                ax, ay, bx, by = mx[i], my[i], mx[i+1], my[i+1]; vx, vy = bx-ax, by-ay; L2 = vx*vx+vy*vy or 1e-9
                t = np.clip(((Q[:,0]-ax)*vx+(Q[:,1]-ay)*vy)/L2, 0, 1)
                d = np.minimum(d, np.hypot(Q[:,0]-(ax+t*vx), Q[:,1]-(ay+t*vy)))
            on = Q[(d < 2*k) & (Q[:,3]!=9)][:,2]
            if len(on) >= 3: deck = float(np.percentile(on, 60))
        closed = ll[0] == ll[-1] and len(ll) >= 4
        w = float(tags.get('width', '0').split()[0] or 0) if tags.get('width','').replace('.','',1).split(' ')[0].isdigit() else 0
        PIERS.append({'p': [[round(lo,7), round(la,7)] for lo,la in ll], 'kind': tags['man_made'], 'area': closed,
                      'w': w or (6 if tags['man_made']=='breakwater' else 3), 'd': round(deck if deck is not None else (1.5 if tags['man_made']=='breakwater' else 3.0), 2),
                      **({'n': tags['name']} if tags.get('name') else {}),
                      **({'fl': 1} if tags.get('floating') == 'yes' and tags['man_made'] == 'pier' else {})})   # a float (v1244): drawn at the water, gangway from its pier
json.dump({'name': os.environ.get('TOWN', 'Carvers Harbor, Vinalhaven'), 'bbox': [W,S_,E,N],
  'credit': ('Buildings: NYC Open Data (Building Footprints, roof heights)' if os.environ.get('FOOTPRINTS') == 'nyc' else 'Buildings © OpenStreetMap contributors' + (' and Microsoft (ODbL)' if os.environ.get('MS') else ' (ODbL)')) + '; heights from USGS 3DEP lidar (' + os.environ.get('EPT', 'ME_MidCoast_2_2021').replace('_', ' ') + '); roof colours from USDA NAIP',
  'datum': 'metres; g (ground) and d (deck) are NAVD88 elevations from the lidar; e/r (eave/ridge) are above g',
  'buildings': B, 'piers': PIERS}, open(out_p, 'w'), separators=(',', ':'))
print(len(B), 'buildings', stats, len(PIERS), 'piers; water z', round(WATER_Z,2))
e_=np.array([b['e'] for b in B]); r_=np.array([b['r'] for b in B]); g_=np.array([b.get('g',np.nan) for b in B])
print('eave med', np.median(e_), 'ridge med', np.median(r_), 'p95 ridge', np.percentile(r_,95), 'gable', sum(b['s']=='gable' for b in B), 'ground rel water med', np.nanmedian(g_))
print('decks', [p['d'] for p in PIERS])
for b in B:
    if b.get('n') in ('Union Church of Vinalhaven','Vinalhaven Fishermans Co-op','Vinalhaven Public Library','Tidewater Motel','Vinalhaven Town Office'): print(b['n'], b['e'], b['r'], b['s'], b.get('g'), b['rc'])
