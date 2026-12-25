# One town, end to end (v1028): OSM footprints from Overpass, the NAIP image, the lidar from the EPT, then
# build_buildings.py. The steps the README lists, in one go, for a batch of towns (SF Bay, Piscataqua, New York):
#
#   python build_town.py <id> "<display name>" west,south,east,north <EPT project> [MAXH] [PALETTE] [DEPTH]
#
# FOOTPRINTS=nyc takes New York City's own footprints and roof heights instead of OSM's (v1063).
# writes ../../www/data/buildings/<id>.json; scratch files go in $WORK (default ./work/<id>). Add the town to
# index.json yourself. Run it with the venv's python (laspy[lazrs] numpy pillow).
import json, os, subprocess, sys, time, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
tid, name, bbox, ept = sys.argv[1:5]
maxh = sys.argv[5] if len(sys.argv) > 5 else '30'
palette = sys.argv[6] if len(sys.argv) > 6 else 'maine'
depth = sys.argv[7] if len(sys.argv) > 7 else '9'
W, S, E, N = map(float, bbox.split(','))
work = os.environ.get('WORK') or os.path.join(HERE, 'work', tid); os.makedirs(work, exist_ok=True)
env = {**os.environ, 'BBOX': bbox, 'TOWN': name, 'EPT': ept, 'MAXH': maxh, 'PALETTE': palette}
UA = {'User-Agent': 'building-footprint-build/1.0'}

def fetch(url, data=None, tries=4):
    for k in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(url, data=data, headers=UA), timeout=240).read()
        except Exception as e:
            print('  retry', k + 1, e); time.sleep(20 * (k + 1))
    raise SystemExit('failed: ' + url)

osm = os.path.join(work, 'osm.json')
# New York City's own footprints (v1063, FOOTPRINTS=nyc): NYC Open Data's Building Footprints (5zhs-2jue), each with
# its measured roof height (height_roof, ft above the ground) — complete and surveyed where OSM's height tags are
# patchy (Overpass was down, too). As OSM-style ways, the roof height as `height` (m), so build_buildings.py uses it
# where it's well above the 2017 lidar's.
if not os.path.exists(osm) and os.environ.get('FOOTPRINTS') == 'nyc':
    els, off = [], 0
    while True:
        u = 'https://data.cityofnewyork.us/resource/5zhs-2jue.json?' + urllib.parse.urlencode({
            '$select': 'bin,height_roof,the_geom', '$where': f'within_box(the_geom, {N}, {W}, {S}, {E})', '$limit': 20000, '$offset': off, '$order': 'bin'})
        rows = json.loads(fetch(u))
        for r in rows:
            g = r.get('the_geom') or {}
            polys = g.get('coordinates', []) if g.get('type') == 'MultiPolygon' else [g.get('coordinates', [])] if g.get('type') == 'Polygon' else []
            for k, poly in enumerate(polys):
                ring = poly[0] if poly else []
                if len(ring) < 4: continue
                tags = {'building': 'yes'}
                try: tags['height'] = str(round(float(r['height_roof']) * 0.3048, 1))
                except (KeyError, TypeError, ValueError): pass
                els.append({'type': 'way', 'id': f"nyc{r.get('bin', off)}_{k}", 'tags': tags, 'geometry': [{'lon': x, 'lat': y} for x, y in ring]})
        off += len(rows)
        if len(rows) < 20000: break
    json.dump({'elements': els}, open(osm, 'w'))
if not os.path.exists(osm):
    q = (f'[out:json][timeout:180];(way["building"]({S},{W},{N},{E});relation["building"]["type"="multipolygon"]({S},{W},{N},{E});'
         f'way["man_made"~"pier|breakwater"]({S},{W},{N},{E}););out geom;')   # (not `out geom tags`: that leaves out a relation's members, and with them its outline)
    srv = os.environ.get('OVERPASS_URL', 'https://overpass-api.de/api/interpreter')
    J = json.loads(fetch(srv, urllib.parse.urlencode({'data': q}).encode()))
    # a multipolygon building (how most of a city's big ones are mapped): each outer ring as a way of its own, with the
    # relation's tags (courtyards are left roofed over). A ring is often mapped in pieces, end to end (a row of houses
    # sharing walls, Trinity Church, Logan's Terminal B): joined first. Until 2026-12-25 the
    # query left the pieces out, and some 3,200 buildings in Boston were dropped
    def rings(ways):
        ways, out = [list(w) for w in ways], []
        while ways:
            r = ways.pop(0)
            while r[0] != r[-1]:
                for i, w in enumerate(ways):
                    if w[0] == r[-1]: r += w[1:]; ways.pop(i); break
                    if w[-1] == r[-1]: r += w[::-1][1:]; ways.pop(i); break
                else: break
            if len(r) >= 4 and r[0] == r[-1]: out.append(r)
        return out
    els = [e for e in J['elements'] if e['type'] == 'way']
    for r in (e for e in J['elements'] if e['type'] == 'relation'):
        of = lambda role: rings(m['geometry'] for m in r.get('members', []) if m.get('role') == role and m.get('geometry'))
        for k, ring in enumerate(of('outer')):
            els.append({'type': 'way', 'id': f"r{r['id']}_{k}", 'tags': r.get('tags', {}), 'geometry': ring, 'inner': of('inner')})
    json.dump({'elements': els}, open(osm, 'w'))
print('osm', len(json.load(open(osm))['elements']), 'ways')

naip = os.path.join(work, 'naip.jpg')
if not os.path.exists(naip):
    import math
    asp = (E - W) * math.cos(math.radians((S + N) / 2)) / (N - S)
    w, h = (4000, max(200, round(4000 / asp))) if asp >= 1 else (max(200, round(4000 * asp)), 4000)
    qs = urllib.parse.urlencode({'bbox': bbox, 'bboxSR': 4326, 'imageSR': 4326, 'size': f'{w},{h}', 'format': 'jpg', 'compressionQuality': 85, 'f': 'image'})
    # (v1118: NAIP's export service was hanging; then The National Map's cached imagery basemap, the same photos)
    try: img = urllib.request.urlopen(urllib.request.Request('https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage?' + qs, headers=UA), timeout=60).read()
    except Exception as e:
        print('  NAIP failed (', e, '): USGS imagery instead'); img = fetch('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?' + qs)
    open(naip, 'wb').write(img)

eptj = os.path.join(work, 'ept.json')
if not os.path.exists(eptj): open(eptj, 'wb').write(fetch(f'https://s3-us-west-2.amazonaws.com/usgs-lidar-public/{ept}/ept.json'))
nodes, pts = os.path.join(work, 'nodes.json'), os.path.join(work, 'pts.npy')
run = lambda *a: subprocess.run([sys.executable, *a], env=env, cwd=HERE, check=True)
if not os.path.exists(nodes): run('ept_hier.py', eptj, nodes)
if not os.path.exists(pts): run('ept_fetch.py', nodes, pts, depth)
run('build_buildings.py', osm, pts, naip, os.path.join(HERE, '..', '..', 'www', 'data', 'buildings', tid + '.json'))
