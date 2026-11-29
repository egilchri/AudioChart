#!/usr/bin/env python3
# NYC road tunnels for Bird's-eye's live MTA buses (v1221): the streets data (design/streets) leaves tunnels out, so a
# bus in the Hugh L. Carey Tunnel was drawn on the ground at her GPS, inside the garage over the portal at Battery Pl.
# This keeps OSM's road tunnels (motor roads with tunnel=yes, and their ramps) in the New York overview, with names,
# so buses3d.js can put a bus that's on one underground.
#
#   python3 design/buses/build_road_tunnels.py   →   www/data/buses/nyc-road-tunnels.json
#   { credit, ways: [{ n: name, p: [[lon, lat], ...] }] }
import json, os, sys, time, urllib.parse, urllib.request

BBOX = (-74.35, 40.4, -73.6, 41.0)   # (regions3d.js new-york-harbor overview)
UA = {'User-Agent': 'AudioChart road tunnels build (github.com/egilchri/AudioChart)'}
OUT = os.path.join(os.path.dirname(__file__), '../../www/data/buses/nyc-road-tunnels.json')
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
j = fetch(f'[out:json][timeout:200];way["highway"~"^({ROADS})$"]["tunnel"~"^(yes|building_passage)$"]({s},{w},{n},{e});out geom tags;')
ways = []
for el in j['elements']:
    g = el.get('tags', {}); pts = [[round(p['lon'], 6), round(p['lat'], 6)] for p in el.get('geometry', [])]
    if len(pts) < 2: continue
    ways.append({'n': g.get('tunnel:name') or g.get('name') or g.get('ref') or '', 'p': pts})
json.dump({'credit': 'OpenStreetMap contributors (ODbL)', 'ways': ways}, open(OUT, 'w'), separators=(',', ':'))
print(len(ways), 'tunnel ways →', OUT)
