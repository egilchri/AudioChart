#!/usr/bin/env python3
"""Mark the floats among a town's piers (v1244, asked: floats and gangways for the Fox Islands Thorofare).

OpenStreetMap tags a float as man_made=pier + floating=yes. build_buildings.py now keeps that as "fl": 1, but towns built
before v1244 don't have it; this adds it to a built town's JSON without rebuilding it (no lidar). Each of the town's
piers is matched to a floating way by its coordinates (as build_buildings.py rounds them, 7 places).

  python3 design/buildings/tag_floats.py www/data/buildings/north-haven.json [more.json ...]
"""
import json, sys, time, urllib.parse, urllib.request

OVERPASS = 'https://overpass-api.de/api/interpreter'

def floating_ways(bbox):
    w, s, e, n = bbox
    q = f'[out:json][timeout:60];way["man_made"="pier"]["floating"="yes"]({s},{w},{n},{e});out geom;'
    req = urllib.request.Request(OVERPASS, data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'AudioChart-build/1.0'})
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.load(r)['elements']

def key(pts):
    return tuple((round(lo, 7), round(la, 7)) for lo, la in pts)

for path in sys.argv[1:]:
    T = json.load(open(path))
    ways = floating_ways(T['bbox'])
    keys = set()
    for wy in ways:
        k = key([(g['lon'], g['lat']) for g in wy['geometry']]); keys.add(k); keys.add(tuple(reversed(k)))
    n = 0
    for pr in T['piers']:
        fl = key(pr['p']) in keys and pr.get('kind') == 'pier'
        if fl: pr['fl'] = 1; n += 1
        else: pr.pop('fl', None)
    # written as build_buildings.py writes it (compact), so the diff is only the new tags
    json.dump(T, open(path, 'w'), separators=(',', ':'))
    print(f'{path}: {n} of {len(T["piers"])} piers are floats ({len(ways)} floating ways in OSM)')
    time.sleep(2)
