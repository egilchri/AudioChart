#!/usr/bin/env python3
# New York underground, for the 🗺 Map's Underground view (v1223, asked about an underground subway map, then: "build
# something for Bird's-eye"). From data already in the app, nothing fetched:
#   www/data/rail/new-york-harbor.json   OSM's railway tracks, with which are tunnels (design/rail/build_rail.py)
#   www/data/rail/nyc-subway.json        the subway's GTFS shapes (which lines run where) and stations
#   www/data/rail/path.json              PATH's lines
# Each tunnel track is given the lines whose shapes run along it (within 25 m, at most of its points), so it can be
# drawn in their colours; a subway station is underground when a tunnel track passes within 40 m of it.
#
#   python3 design/rail/build_underground.py  →  www/data/rail/nyc-underground.json
#   { credit, tracks: [{ r: 'A C E' | 'PATH' | '', p: [[lon, lat], ...] }], stations: [[lon, lat, name, 'A C E'], ...] }
import json, math, os
from collections import defaultdict, Counter

D = os.path.join(os.path.dirname(__file__), '../../www/data/rail')
rail = json.load(open(f'{D}/new-york-harbor.json'))
sub = json.load(open(f'{D}/nyc-subway.json'))
path = json.load(open(f'{D}/path.json'))

LAT0 = 40.72; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111120
xy = lambda p: (p[0] * KX, p[1] * KY)
CELL = 50

# the lines' shapes, segment by segment, by 50 m cell
segs = defaultdict(list)
def add(route, pts):
    for a, b in zip(pts, pts[1:]):
        (ax, ay), (bx, by) = xy(a), xy(b)
        n = max(1, int(math.hypot(bx - ax, by - ay) / 25))
        cells = {(int((ax + (bx - ax) * k / n) // CELL), int((ay + (by - ay) * k / n) // CELL)) for k in range(n + 1)}
        for c in cells: segs[c].append((ax, ay, bx, by, route))
for s in sub['shapes'].values():
    if s['r'] not in ('GS', 'FS', 'H', 'SI'): add(s['r'].replace('X', ''), s['p'])   # (shuttles kept as 'S' below)
    else: add('S' if s['r'] != 'SI' else 'SIR', s['p'])
for l in path['lines'].values(): add('PATH', l['p'])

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

ORDER = '1234567ACEBDFMGJZLNQRWS'
def key(r): return (0, ORDER.index(r)) if r in ORDER else (1, r)

tracks, tunnel_pts = [], defaultdict(list)
for i in rail['tunnel']:
    pts = rail['lines'][i]
    # (its points, and between them every 20 m)
    samp = []
    for a, b in zip(pts, pts[1:]):
        n = max(1, int(math.hypot((b[0] - a[0]) * KX, (b[1] - a[1]) * KY) / 20))
        samp += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(n)]
    samp.append(tuple(pts[-1]))
    cnt = Counter()
    for p in samp: cnt.update(near(*xy(p), 25).keys())
    rs = sorted([r for r, c in cnt.items() if c >= 0.5 * len(samp)], key=key)
    tracks.append({'r': 'PATH' if 'PATH' in rs else ' '.join(r for r in rs if r != 'PATH'), 'p': pts})
    for p in samp: x, y = xy(p); tunnel_pts[(int(x // CELL), int(y // CELL))].append((x, y))

stations = []
for sid, (lon, lat, name) in sub['stops'].items():
    x, y = xy((lon, lat)); cx, cy = int(x // CELL), int(y // CELL)
    if not any(math.hypot(x - tx, y - ty) < 40 for i in (-1, 0, 1) for j in (-1, 0, 1) for tx, ty in tunnel_pts.get((cx + i, cy + j), ())): continue
    rs = sorted(r for r in near(x, y, 60) if r not in ('PATH', 'SIR'))
    stations.append([lon, lat, name, ' '.join(sorted(rs, key=key))])
for sid, (lon, lat, name) in path['stops'].items():
    stations.append([lon, lat, name, 'PATH'])

out = {'credit': 'OpenStreetMap contributors (ODbL); MTA and PATH GTFS', 'tracks': tracks, 'stations': stations}
json.dump(out, open(f'{D}/nyc-underground.json', 'w'), separators=(',', ':'))
print(len(tracks), 'tunnel tracks,', sum(1 for t in tracks if t['r']), 'matched to a line;', len(stations), 'underground stations')
print(Counter(t['r'] for t in tracks).most_common(30))
