#!/usr/bin/env python3
# The ⛏ Underground view's tunnels and stations, for the 🗺 Map (map2d.js).
#
# New York (v1223, asked about an underground subway map, then: "build something for Bird's-eye"). From data already
# in the app, nothing fetched:
#   www/data/rail/new-york-harbor.json   OSM's railway tracks, with which are tunnels (design/rail/build_rail.py)
#   www/data/rail/nyc-subway.json        the subway's GTFS shapes (which lines run where) and stations
#   www/data/rail/path.json              PATH's lines
# Boston (v1227, asked: "track all the subway lines of the MBTA ... produce an underground mode for Boston, just like
# the one for New York City"):
#   www/data/rail/boston-harbor.json     OSM's railway tracks, tunnels marked
#   MBTA_GTFS.zip                        the MBTA's static GTFS (https://cdn.mbta.com/MBTA_GTFS.zip; not kept in the repo):
#                                        the T's shapes and stations, and the Silver Line's (SL1-3, SLW, SL4-5)
#   www/data/buses/boston-road-tunnels.json   its busways (design/buses/build_road_tunnels.py boston): the Silver
#                                        Line's Transitway, drawn as the Silver Line's when its shapes run through them
# Each tunnel track is given the lines whose shapes run along it (within 25 m, at most of its points), so it can be
# drawn in their colours; a station is underground when a tunnel track passes within 40 m of it.
#
#   python3 design/rail/build_underground.py                      →  www/data/rail/nyc-underground.json
#   python3 design/rail/build_underground.py boston MBTA_GTFS.zip →  www/data/rail/boston-underground.json
#   (Boston's: where two lines tie for a stacked track (Government Center, Haymarket) the pick is by order; the
#   shipped file, v1227's, has the right ones)
#   python3 design/rail/build_underground.py sf muni_gtfs-current.zip  →  www/data/rail/sf-underground.json
# San Francisco (v1228, asked: "Let's do the same sort of thing for San Francisco region, and BART"): sf-bay.json's
# tunnels, BART's lines from www/data/rail/bart.json (design/rail/build_bart.py: Yellow, Orange, Green, Red, Blue) and
# Muni Metro's (J K L M N T) from SFMTA's GTFS (https://muni-gtfs.apps.sfmta.com/data/muni_gtfs-current.zip); BART
# runs under Muni on Market Street, so a track is one system's. A station both have (Embarcadero...) is one.
#   { credit, tracks: [{ r: 'A C E' | 'PATH' | '', p: [[lon, lat], ...] }], stations: [[lon, lat, name, 'A C E'], ...] }
#   (Boston's lines: Red, M (Mattapan), Orange, Blue, B C D E (the Green Line's branches), SL1 SL2 SL3 SLW SL4 SL5)
import csv, io, json, math, os, re, sys, zipfile
from collections import defaultdict, Counter

REGION = sys.argv[1] if len(sys.argv) > 1 else 'nyc'
D = os.path.join(os.path.dirname(__file__), '../../www/data/rail')
CELL = 50

if REGION == 'nyc':
    rail = json.load(open(f'{D}/new-york-harbor.json'))
    LAT0 = 40.72
elif REGION == 'sf':
    rail = json.load(open(f'{D}/sf-bay.json'))
    LAT0 = 37.78
else:
    rail = json.load(open(f'{D}/boston-harbor.json'))
    LAT0 = 42.35
KX = 111320 * math.cos(math.radians(LAT0)); KY = 111120
xy = lambda p: (p[0] * KX, p[1] * KY)

# the lines' shapes, segment by segment, by 50 m cell
segs = defaultdict(list)
def add(route, pts):
    for a, b in zip(pts, pts[1:]):
        (ax, ay), (bx, by) = xy(a), xy(b)
        n = max(1, int(math.hypot(bx - ax, by - ay) / 25))
        cells = {(int((ax + (bx - ax) * k / n) // CELL), int((ay + (by - ay) * k / n) // CELL)) for k in range(n + 1)}
        for c in cells: segs[c].append((ax, ay, bx, by, route))

def near_along(x, y, R, ux, uy):   # (v1228: the lines within R that run along (ux, uy), within ~45°: not ones crossing it)
    out = {}
    cx, cy = int(x // CELL), int(y // CELL)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for ax, ay, bx, by, r in segs.get((cx + i, cy + j), ()):
                dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy or 1
                if abs(dx * ux + dy * uy) / math.sqrt(L2) < 0.7: continue
                u = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / L2))
                d = math.hypot(x - ax - dx * u, y - ay - dy * u)
                if d < R and d < out.get(r, 1e9): out[r] = d
    return out

def near(x, y, R):
    out = {}
    cx, cy = int(x // CELL), int(y // CELL)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for ax, ay, bx, by, r in segs.get((cx + i, cy + j), ()):
                dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy or 1
                u = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / L2))
                d = math.hypot(x - ax - dx * u, y - ay - dy * u)
                if d < R and d < out.get(r, 1e9): out[r] = d
    return out

if REGION == 'nyc':
    sub = json.load(open(f'{D}/nyc-subway.json'))
    path = json.load(open(f'{D}/path.json'))
    for s in sub['shapes'].values():
        if s['r'] not in ('GS', 'FS', 'H', 'SI'): add(s['r'].replace('X', ''), s['p'])   # (shuttles kept as 'S' below)
        else: add('S' if s['r'] != 'SI' else 'SIR', s['p'])
    for l in path['lines'].values(): add('PATH', l['p'])
    ORDER = '1234567ACEBDFMGJZLNQRWS'
    def key(r): return (0, ORDER.index(r)) if r in ORDER else (1, r)
    stops = [(lon, lat, name) for lon, lat, name in sub['stops'].values()]
    extra_tunnels = []
elif REGION == 'sf':
    bart = json.load(open(f'{D}/bart.json'))
    BART = ['Yellow', 'Orange', 'Green', 'Red', 'Blue']
    ORDER = BART + list('JKLMNT')
    def key(r): return (0, ORDER.index(r)) if r in ORDER else (1, r)
    for P in bart['patterns']:
        name = bart['routes'][P['r']][0]
        if name in BART: add(name, P['p'])
    z = zipfile.ZipFile(sys.argv[2] if len(sys.argv) > 2 else 'muni_gtfs-current.zip')
    rows = lambda f: csv.DictReader(io.TextIOWrapper(z.open(f), encoding='utf-8-sig'))
    shape_route = {t['shape_id']: t['route_id'] for t in rows('trips.txt') if t['route_id'] in 'JKLMNT' and len(t['route_id']) == 1 and t['shape_id']}
    pts = defaultdict(list)
    for p in rows('shapes.txt'):
        if p['shape_id'] in shape_route: pts[p['shape_id']].append((int(p['shape_pt_sequence']), float(p['shape_pt_lon']), float(p['shape_pt_lat'])))
    for sid, ps in pts.items(): add(shape_route[sid], [(lo, la) for _, lo, la in sorted(ps)])
    # the stations: BART's (one per name) and Muni's stops along its Metro lines
    stops, seen_names = [], set()
    for sid, (lon, lat, name) in bart['stops'].items():
        if name not in seen_names: seen_names.add(name); stops.append((lon, lat, name))
    NB = len(stops)   # (BART's stations first, then Muni's)
    for s in rows('stops.txt'):
        lon, lat = float(s['stop_lon']), float(s['stop_lat'])
        nm = s['stop_name']   # (Muni's subway stations only, named so: 'Metro Powell Station/Downtown', 'Chinatown - Rose Pak Station')
        if 'Station' not in nm or re.search(r'Caltrain|Bart|Glen Park', nm, re.I): continue
        if any(r in 'JKLMNT' for r in near(*xy((lon, lat)), 30)):
            stops.append((lon, lat, re.sub(r'\s*(/(Outbound|Outbd|Downtown|Downtn|Inbound)|(Outbound|Southbound|Northbound))$', '', nm.replace('Metro ', '')).replace(' Station', '').strip()))
    extra_tunnels = []
else:
    TOKEN = {'Red': 'Red', 'Mattapan': 'M', 'Orange': 'Orange', 'Blue': 'Blue', 'Green-B': 'B', 'Green-C': 'C', 'Green-D': 'D',
             'Green-E': 'E', '741': 'SL1', '742': 'SL2', '743': 'SL3', '746': 'SLW', '751': 'SL4', '749': 'SL5'}
    ORDER = ['Red', 'M', 'Orange', 'Blue', 'B', 'C', 'D', 'E', 'SL1', 'SL2', 'SL3', 'SLW', 'SL4', 'SL5']
    def key(r): return (0, ORDER.index(r)) if r in ORDER else (1, r)
    z = zipfile.ZipFile(sys.argv[2] if len(sys.argv) > 2 else 'MBTA_GTFS.zip')
    rows = lambda f: csv.DictReader(io.TextIOWrapper(z.open(f), encoding='utf-8-sig'))
    shape_route = {}
    for t in rows('trips.txt'):
        if t['route_id'] in TOKEN and t['shape_id']: shape_route[t['shape_id']] = TOKEN[t['route_id']]
    pts = defaultdict(list)
    for p in rows('shapes.txt'):
        if p['shape_id'] in shape_route: pts[p['shape_id']].append((int(p['shape_pt_sequence']), float(p['shape_pt_lon']), float(p['shape_pt_lat'])))
    for sid, ps in pts.items(): add(shape_route[sid], [(lo, la) for _, lo, la in sorted(ps)])
    # the stations: the parent stations near one of these lines (the T's, and the Silver Line's stops in its tunnel)
    stops = []
    for s in rows('stops.txt'):
        if s['location_type'] != '1': continue
        lon, lat = float(s['stop_lon']), float(s['stop_lat'])
        if near(*xy((lon, lat)), 80): stops.append((lon, lat, s['stop_name']))
    # the Silver Line's Transitway (a busway, not a railway): drawn as a tunnel where the SL shapes run through it
    roads = json.load(open(os.path.join(os.path.dirname(__file__), '../../www/data/buses/boston-road-tunnels.json')))
    extra_tunnels = [w['p'] for w in roads.get('busways', [])]

def sample(pts, dirs=False):   # (its points, and between them every 20 m; with dirs, each with the track's way there)
    samp = []
    for a, b in zip(pts, pts[1:]):
        dx, dy = (b[0] - a[0]) * KX, (b[1] - a[1]) * KY; L = math.hypot(dx, dy) or 1e-9
        n = max(1, int(L / 20))
        samp += [((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) + ((dx / L, dy / L) if dirs else ())) for k in range(n)]
    samp.append(tuple(pts[-1]) + (samp[-1][2:] if dirs and samp else ()))
    return samp

tracks, tunnel_pts = [], defaultdict(list)
LIGHT = set(rail.get('light', []))
for ti, pts in [(i, rail['lines'][i]) for i in rail['tunnel']] + [(-1, p) for p in extra_tunnels]:
    samp = sample(pts, dirs=REGION == 'sf')   # (direction-matched for San Francisco only; Boston's file, v1227's, was right as built)
    cnt, dsum = Counter(), Counter()
    for p in samp:
        nr = near(*xy(p[:2]), 25) if REGION != 'sf' else near_along(*xy(p[:2]), 25, p[2], p[3]); cnt.update(nr.keys()); dsum.update(nr)
    close = lambda r: -dsum[r] / max(1, cnt[r])   # (a tie in count broken by which runs nearer: Government Center's Green, not its Blue)
    rs = sorted([r for r, c in cnt.items() if c >= 0.5 * len(samp)], key=key)
    if REGION == 'sf':   # (one system to a track, by OSM's own word: light rail Muni's, the rest BART's; stacked under Market Street)
        rs = [r for r in rs if (r in BART) != (ti in LIGHT)]
    if REGION == 'boston':
        # (Boston: a railway tunnel is the T's, a busway the Silver Line's (SL4 and SL5 run on the streets over the subway);
        # and one line to a track: the Orange and Green Lines are stacked at Haymarket and North Station, not shared)
        bus = pts in extra_tunnels
        rs = [r for r in rs if r.startswith('SL') == bus]
        if bus and not rs: continue   # (a busway no Silver Line uses)
        fam = lambda r: 'G' if r in 'BCDE' else r
        if rs:
            best = max(sorted({fam(r) for r in rs}), key=lambda f: max((cnt[r], close(r)) for r in rs if fam(r) == f))
            rs = [r for r in rs if fam(r) == best] if not bus else rs
    tracks.append({'r': 'PATH' if 'PATH' in rs else ' '.join(r for r in rs if r != 'PATH'), 'p': pts})
    for p in samp: x, y = xy(p[:2]); tunnel_pts[(int(x // CELL), int(y // CELL))].append((x, y))

open_pts = defaultdict(list)   # (Boston: the open tracks too, to tell a station in a tunnel from one by a short underpass)
if REGION != 'nyc':
    tun = set(rail['tunnel'])
    for i, pts in enumerate(rail['lines']):
        if i in tun: continue
        for p in sample(pts): x, y = xy(p); open_pts[(int(x // CELL), int(y // CELL))].append((x, y))
def around(grid, x, y, R):
    cx, cy = int(x // CELL), int(y // CELL)
    return sum(1 for i in (-2, -1, 0, 1, 2) for j in (-2, -1, 0, 1, 2) for tx, ty in grid.get((cx + i, cy + j), ()) if math.hypot(x - tx, y - ty) < R)

stations = []
for si, (lon, lat, name) in enumerate(stops):
    x, y = xy((lon, lat)); cx, cy = int(x // CELL), int(y // CELL)
    if not any(math.hypot(x - tx, y - ty) < 40 for i in (-1, 0, 1) for j in (-1, 0, 1) for tx, ty in tunnel_pts.get((cx + i, cy + j), ())): continue
    if REGION != 'nyc' and around(tunnel_pts, x, y, 100) < around(open_pts, x, y, 100): continue
    rs = sorted(r for r in near(x, y, 60) if r not in ('PATH', 'SIR'))
    if REGION == 'sf': rs = [r for r in rs if (r in BART) == (si < NB)]
    if REGION == 'sf':   # (one station for a place: BART's and Muni's platforms at Embarcadero, Muni's two directions' stops)
        hit = next((st for st in stations if math.hypot(x - xy(st[:2])[0], y - xy(st[:2])[1]) < 120), None)
        if hit: hit[3] = ' '.join(sorted(set(hit[3].split()) | set(rs), key=key)); continue
    stations.append([lon, lat, name, ' '.join(sorted(rs, key=key))])
if REGION == 'nyc':
    for sid, (lon, lat, name) in path['stops'].items():
        stations.append([lon, lat, name, 'PATH'])

credit = {'nyc': 'OpenStreetMap contributors (ODbL); MTA and PATH GTFS', 'boston': 'OpenStreetMap contributors (ODbL); MBTA GTFS',
          'sf': 'OpenStreetMap contributors (ODbL); BART and SFMTA GTFS'}[REGION]
out = {'credit': credit, 'tracks': tracks, 'stations': stations}
json.dump(out, open(f'{D}/{REGION}-underground.json', 'w'), separators=(',', ':'))
print(len(tracks), 'tunnel tracks,', sum(1 for t in tracks if t['r']), 'matched to a line;', len(stations), 'underground stations')
print(Counter(t['r'] for t in tracks).most_common(30))
