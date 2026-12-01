#!/usr/bin/env python3
# Water for a poster's base, from OpenStreetMap (v1227, the Boston poster: the region's NOAA chart land only knows the
# harbor, and calls Cambridge water and the Charles River basin land). The sea from the coastline (OSM draws it with
# the land on its left), cut against the poster's box; the rivers and ponds from natural=water / waterway=riverbank.
#
#   python3 -I design/poster/build_water.py water.json W S E N > water.geojson
#   water.json: an Overpass `out geom tags` of natural=coastline ways (over a box a little bigger than W S E N),
#               natural=water and waterway=riverbank ways and relations
import json, sys
from shapely.geometry import LineString, Polygon, box, mapping, Point
from shapely.ops import linemerge, polygonize, unary_union

src = json.load(open(sys.argv[1])); W, S, E, N = map(float, sys.argv[2:6])
frame = box(W, S, E, N)
coast, water = [], []
for el in src['elements']:
    t = el.get('tags', {})
    if el['type'] == 'way' and t.get('natural') == 'coastline':
        coast.append(LineString([(p['lon'], p['lat']) for p in el['geometry']]))
    elif el['type'] == 'way' and len(el.get('geometry', [])) >= 4:
        pts = [(p['lon'], p['lat']) for p in el['geometry']]
        if pts[0] == pts[-1]: water.append(Polygon(pts).buffer(0))
    elif el['type'] == 'relation':   # (multipolygons: their outer rings joined up, the inner ones cut out)
        outer = linemerge([LineString([(p['lon'], p['lat']) for p in m['geometry']]) for m in el.get('members', []) if m.get('role') == 'outer' and m.get('geometry')])
        inner = linemerge([LineString([(p['lon'], p['lat']) for p in m['geometry']]) for m in el.get('members', []) if m.get('role') == 'inner' and m.get('geometry')])
        o = unary_union(list(polygonize(outer))); i = unary_union(list(polygonize(inner)))
        if not o.is_empty: water.append(o.difference(i).buffer(0))

# the sea: the faces the coastline (and the box's edge) make, kept when they're on the coastline's right
merged = linemerge(unary_union(coast))
lines = list(merged.geoms) if hasattr(merged, 'geoms') else [merged]
segs = []
for ln in lines:
    c = list(ln.coords)
    segs += [((ax, ay), (bx, by)) for (ax, ay), (bx, by) in zip(c, c[1:])]
faces = polygonize(unary_union([ln.intersection(frame) for ln in lines] + [frame.exterior]))
def is_water(face):
    p = face.representative_point(); best, side = 1e9, 0
    for (ax, ay), (bx, by) in segs:
        dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy or 1e-18
        u = max(0, min(1, ((p.x - ax) * dx + (p.y - ay) * dy) / L2))
        d = (p.x - ax - u * dx) ** 2 + (p.y - ay - u * dy) ** 2
        if d < best: best, side = d, dx * (p.y - ay) - dy * (p.x - ax)
    return side < 0   # (right of the coastline: the water)
sea = [f for f in faces if is_water(f)]
allw = unary_union(sea + [w.intersection(frame) for w in water if not w.is_empty]).intersection(frame)
print(json.dumps({'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {}, 'geometry': mapping(allw)}]}))
print(f'sea faces {len(sea)}, inland waters {len(water)}, area {allw.area:.6f} of {frame.area:.6f}', file=sys.stderr)
