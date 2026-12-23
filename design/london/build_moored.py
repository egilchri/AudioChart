# London's moored ships and houseboats (v1321), from OpenStreetMap's outlines: where each lies, her heading, length and
# beam, and which of mooredships3d.js's models draws her. Writes www/data/moored/london.json and takes them (and their
# parts: HMS Belfast's turrets, the Cutty Sark's masts) out of the building tiles, so run it after build_osm_buildings.py.
#   python3 build_moored.py WAYS.json... RELATIONS.json     (from the folder with the Overpass answers)
import glob, hashlib, json, math, os, sys
from shapely import affinity
from shapely.geometry import Point, Polygon, box
from shapely.strtree import STRtree
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '../../www/data'); LAT0 = 51.5; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111320
# the ones with a model of their own: kind, and her bow's heading where the outline's ends don't settle it (from photographs)
OWN = {'HMS Belfast': ('belfast', 287.6), 'HMS Wellington': ('wellington', 263.9), 'Cutty Sark': ('cuttysark', None), 'The Tattershall Castle': ('tattershall', None), 'Golden Hinde': ('hinde', None),
       'Sunborn Hotel': ('sunborn', None), 'Good Hotel London': ('goodhotel', None), 'Light Ship 95': ('lightship', None), 'SS Robin': ('robin', None), 'Knocker White': ('tug', None), 'Suncrest': ('tug', None), 'Resourceful': ('tug', None),
       'Tamesis Dock': ('barge', None), "St Peter's Church": ('barge', None), 'MV Dana': ('barge', None), 'Spes Secunda': ('barge', None)}
SAY = {'The Tattershall Castle': 'Tattershall Castle', 'Sunborn Hotel': 'Sunborn London', 'Light Ship 95': 'Lightship 95', "St Peter's Church": "St Peter's Barge"}
seen = {}
for f in sys.argv[1:]:
    for e in json.load(open(f))['elements']: seen.setdefault((e['type'], e['id']), e)
out, foot = [], []
for e in seen.values():
    t = e.get('tags', {}); n = t.get('name', ''); g = e.get('geometry') or []; b = t.get('building')
    if len(g) < 4 or not (n in OWN or b in ('ship', 'boat', 'houseboat')) or t.get('building:part'): continue
    P = Polygon([(p['lon'] * KX, (p['lat'] - LAT0) * KY) for p in g]).buffer(0)
    if P.is_empty or P.area < 12: continue
    r = P.minimum_rotated_rectangle; R = list(r.exterior.coords); d = max(((R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]) for i in range(2)), key=lambda v: math.hypot(*v)); h = math.degrees(math.atan2(*d)) % 360
    Q = affinity.rotate(P, h, origin=(0, 0)); x0, y0, x1, y1 = Q.bounds; L, B = y1 - y0, x1 - x0
    w = lambda a, z: Q.intersection(box(x0 - 1, y0 + L * a, x1 + 1, y0 + L * z)).area   # (the finer end's her bow)
    if w(0, .15) < w(.85, 1): h = (h + 180) % 360
    kind, own = OWN.get(n, (None, None)); h = own if own is not None else h; c = int(hashlib.md5(str(e['id']).encode()).hexdigest()[:6], 16)
    if not kind: kind = 'narrow' if B < 3 and L / B > 4.5 else 'barge' if L > 17 and L / B > 3.6 and c % 4 else 'houseboat'
    if t.get('amenity') in ('pub', 'bar') and kind == 'houseboat' and L > 20: kind = 'barge'
    cx, cy = r.centroid.x, r.centroid.y; o = {'k': kind, 'p': [round(cx / KX, 6), round(cy / KY + LAT0, 6)], 'h': round(h, 1), 'L': round(L, 1), 'B': round(B, 1), 'c': c % 997}
    if n: o['n'] = SAY.get(n, n)
    out.append(o); foot.append(P.buffer(2.5))
os.makedirs(os.path.join(D, 'moored'), exist_ok=True)
json.dump({'credit': 'Moored ships © OpenStreetMap contributors', 'ships': out}, open(os.path.join(D, 'moored/london.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
T = STRtree(foot); gone = 0
for f in sorted(glob.glob(os.path.join(D, 'buildings/ldn-*.json'))):
    d = json.load(open(f)); keep = []
    for b in d['buildings']:
        p = Polygon([(x * KX, (y - LAT0) * KY) for x, y in b['p']]).buffer(0); c = p.representative_point()
        (keep.append(b) if not any(foot[i].contains(c) and p.intersection(foot[i]).area > 0.5 * p.area for i in T.query(c)) else None)
    if len(keep) < len(d['buildings']): gone += len(d['buildings']) - len(keep); d['buildings'] = keep; json.dump(d, open(f, 'w'), separators=(',', ':'))
from collections import Counter
print(Counter(o['k'] for o in out), 'taken out of the tiles:', gone)
