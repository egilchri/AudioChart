#!/usr/bin/env python3
# NYC road tunnels for Bird's-eye's live MTA buses (v1221): the streets data (design/streets) leaves tunnels out, so a
# bus in the Hugh L. Carey Tunnel was drawn on the ground at her GPS, inside the garage over the portal at Battery Pl.
# This keeps OSM's road tunnels (motor roads with tunnel=yes, and their ramps) in the New York overview, with names,
# so buses3d.js can put a bus that's on one underground.
#
#   python3 design/buses/build_road_tunnels.py [nyc|boston]   →   www/data/buses/<nyc|boston>-road-tunnels.json
#   { credit, ways: [{ n: name, p: [[lon, lat], ...] }], busways: [...] }
# (v1227, Boston's ⛏ Underground: the same for Boston Harbor's overview, and the bus-only tunnels (the Silver Line's
# Transitway: highway=busway, or service roads for buses) kept apart as busways, for design/rail/build_underground.py)
import json, os, sys, time, urllib.parse, urllib.request

REGION = (sys.argv[1] if len(sys.argv) > 1 else 'nyc')
BBOX = {'nyc': (-74.35, 40.4, -73.6, 41.0), 'boston': (-71.25, 42.17, -70.72, 42.52), 'sf': (-122.95, 37.22, -121.8, 38.7)}[REGION]   # (regions3d.js overviews)
UA = {'User-Agent': 'AudioChart road tunnels build (github.com/egilchri/AudioChart)'}
OUT = os.path.join(os.path.dirname(__file__), f'../../www/data/buses/{REGION}-road-tunnels.json')
ROADS = 'motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|unclassified|residential'

def fetch(q, tries=5):
    for k in range(tries):
        try:
            return json.loads(urllib.request.urlopen(urllib.request.Request('https://overpass-api.de/api/interpreter',
                urllib.parse.urlencode({'data': q}).encode(), UA), timeout=240).read())
        except Exception as e:
            print('overpass:', e, file=sys.stderr); time.sleep(10 * (k + 1))
    sys.exit('overpass failed')

w, s, e, n = BBOX
j = fetch(f'[out:json][timeout:200];(way["highway"~"^({ROADS}|busway)$"]["tunnel"~"^(yes|building_passage)$"]({s},{w},{n},{e});'
          f'way["highway"="service"]["tunnel"="yes"]["bus"~"^(yes|designated)$"]({s},{w},{n},{e}););out geom tags;')
ways, busways = [], []
for el in j['elements']:
    g = el.get('tags', {}); pts = [[round(p['lon'], 6), round(p['lat'], 6)] for p in el.get('geometry', [])]
    if len(pts) < 2: continue
    bus = g.get('highway') == 'busway' or g.get('highway') == 'service' or (g.get('access') == 'no' and g.get('bus') in ('yes', 'designated'))
    (busways if bus else ways).append({'n': g.get('tunnel:name') or g.get('name') or g.get('ref') or '', 'p': pts})
out = {'credit': 'OpenStreetMap contributors (ODbL)', 'ways': ways}
if busways: out['busways'] = busways
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
print(len(ways), 'tunnel ways,', len(busways), 'busways →', OUT)
