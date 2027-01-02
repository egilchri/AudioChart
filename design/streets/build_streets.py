# A building area's streets (v1193, asked riding an M5 bus: "recursively improve the various views of the bus. Like how
# the roads look"): OpenStreetMap's roads in the area's box, for bay3d.js to lay on the ground as asphalt, with their
# sidewalks and markings (streets3d.js). Tunnels are left out, and bridges but a village's short ones (b: 1), as are
# parking aisles, driveways, footways and paths.
#
#   python3 build_streets.py <building tile id> ...      (ids from ../../www/data/buildings/index.json)
#
# writes ../../www/data/streets/<id>.json:
#   { credit, ways: [{ p: [[lon, lat], ...], w: roadway width m, l: lanes, o: 1 if one-way, c: class, j: [[index of a
#     point that's a junction with another street, the widest other street's roadway width there], ...], n: name }] }
# A junction is where streets of different names meet (a street split in pieces along its length, and the driveways and
# service roads off it, aren't: no crosswalk mid-block).
import re, json, math, os, sys, time, urllib.error, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
IDX = json.load(open(os.path.join(HERE, '..', '..', 'www', 'data', 'buildings', 'index.json')))
UA = {'User-Agent': 'streets-build/1.0'}
ROADS = 'motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|busway|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|service'
# a class's lanes when OSM doesn't say, and whether it has parking along both kerbs (a city street's)
DEF = {'motorway': (3, 0), 'trunk': (3, 0), 'primary': (4, 1), 'secondary': (3, 1), 'tertiary': (2, 1), 'unclassified': (2, 1),
       'residential': (1, 1), 'living_street': (1, 0), 'busway': (2, 0), 'service': (1, 0)}

def fetch(q, tries=5):
    for k in range(tries):
        try:
            return json.loads(urllib.request.urlopen(urllib.request.Request('https://overpass-api.de/api/interpreter',
                urllib.parse.urlencode({'data': q}).encode(), UA), timeout=240).read())
        except Exception as e:
            print('  retry', k + 1, e); time.sleep(20 * (k + 1))
    raise SystemExit('Overpass failed')

# (v1263) Overpass now refuses us: OSMAPI=1 reads a small box from the OpenStreetMap API's map call instead (at most
# 0.25 square degrees and 50,000 nodes), built into the same shape as Overpass's `out geom`.
def fetch_osmapi(S, W, N, E):
    import re
    u = f'https://api.openstreetmap.org/api/0.6/map.json?bbox={W},{S},{E},{N}'
    try: d = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=240).read())
    except urllib.error.HTTPError as err:   # (400: more than 50,000 nodes: in quarters)
        if err.code != 400 or N - S < 0.003: raise
        y, x = (S + N) / 2, (W + E) / 2; time.sleep(2)
        return {'elements': list({e['id']: e for q in ((S, W, y, x), (S, x, y, E), (y, W, N, x), (y, x, N, E)) for e in fetch_osmapi(*q)['elements']}.values())}
    nodes = {e['id']: e for e in d['elements'] if e['type'] == 'node'}
    out = []
    for e in d['elements']:
        if e['type'] != 'way' or not re.fullmatch(ROADS, e.get('tags', {}).get('highway', '')): continue
        g = [{'lat': nodes[n]['lat'], 'lon': nodes[n]['lon']} for n in e['nodes'] if n in nodes]
        if len(g) == len(e['nodes']) and len(g) > 1: out.append({**e, 'geometry': g})
    return {'elements': out}

# OSMFILE=<osm.json>: from an `out geom` already on disk; where it has no node numbers, a point's place is its number
def offline(f):
    J = json.load(open(f)); J['elements'] = [e for e in J['elements'] if e['type'] == 'way' and e.get('geometry') and re.fullmatch(ROADS, e.get('tags', {}).get('highway', ''))]
    for e in J['elements']: e.setdefault('nodes', [(p['lon'], p['lat']) for p in e['geometry']])
    return J

# (v1263) STYLE=village: a Maine town's streets, not New York's: two lanes and no parking lanes by default, sidewalks
# only where OpenStreetMap says so (sidewalk=both/left/right) or the road's middle is in a DOWNTOWN box (w,s,e,n;
# several split by ';'), where they have parking too; the drawer (streets3d.js) leaves out the rest of the city kit.
VILLAGE = os.environ.get('STYLE') == 'village'
# (v1318) STYLE=uk: London's: two lanes unless OpenStreetMap says otherwise, a pavement both sides unless it says none;
# streets3d.js draws the centre line in white dashes and zebra-less junctions
UK = os.environ.get('STYLE') == 'uk'
if UK: DEF.update({**{k: (2, 0) for k in ('primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'trunk')}, 'living_street': (2, 0)})
ADD_BRIDGES = os.environ.get('ADD_BRIDGES') == '1'
if ADD_BRIDGES: VILLAGE = True
def seglen(tg):   # a way's length (m)
    return sum(math.hypot((b['lon'] - a['lon']) * 111320 * math.cos(math.radians(a['lat'])), (b['lat'] - a['lat']) * 110540) for a, b in zip(tg, tg[1:]))
DOWNTOWN = [tuple(map(float, b.split(','))) for b in os.environ.get('DOWNTOWN', '').split(';') if b.strip()]
if VILLAGE: DEF.update({k: (2, 0) for k in ('primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'trunk')})

for tid in sys.argv[1:]:
    t = next(x for x in IDX if x['file'] == tid + '.json'); W, S, E, N = t['bbox']
    M = 0.002   # (a little past the box: the junctions at its edge; each road kept whole, drawn by whichever area has its middle)
    J = offline(os.environ['OSMFILE']) if os.environ.get('OSMFILE') else fetch_osmapi(S - M, W - M, N + M, E + M) if os.environ.get('OSMAPI') else fetch(f'[out:json][timeout:200];way["highway"~"^({ROADS})$"]({S - M},{W - M},{N + M},{E + M});out geom;')
    ways = [e for e in J['elements'] if e['type'] == 'way' and e.get('geometry')]
    def downtown(g):
        if not DOWNTOWN or 'geometry' not in g: return False
        mx = sum(p['lon'] for p in g['geometry']) / len(g['geometry']); my = sum(p['lat'] for p in g['geometry']) / len(g['geometry'])
        return any(b[0] <= mx <= b[2] and b[1] <= my <= b[3] for b in DOWNTOWN)
    def width(g, e=None):
        hw = g['highway'].replace('_link', ''); lanes0, park = DEF.get(hw, (1, 0))
        if VILLAGE and e is not None and downtown(e) and hw != 'service': park = 1
        try: lanes = max(1, min(8, int(str(g.get('lanes', '')).split(';')[0])))
        except ValueError: lanes = lanes0
        oneway = g.get('oneway') in ('yes', '1', '-1') or hw in ('motorway',) or g.get('junction') == 'roundabout'
        if not oneway and 'lanes' not in g and hw in ('primary', 'secondary'): lanes = max(lanes, 4 if hw == 'primary' and not UK else 2)
        try: w = float(str(g.get('width', '')).replace('m', '').strip())
        except ValueError: w = 0
        if not (4 <= w <= 40): w = lanes * 3.2 + (4.6 if park else 0.8) + (0 if oneway or lanes < 2 else 0.4)
        if hw == 'service': w = min(w, 5.5)
        return w, lanes, oneway
    # a big bridge mapped in short pieces (Memorial Bridge, Portsmouth) isn't a village's short one: pieces touching are measured together
    br = [e for e in ways if e['tags'].get('bridge') not in (None, 'no')]; group = {id(e): {id(e)} for e in br}
    for a in br:
        for b in br:
            if a is not b and {a['nodes'][0], a['nodes'][-1]} & {b['nodes'][0], b['nodes'][-1]} and group[id(a)] is not group[id(b)]:
                g = group[id(a)] | group[id(b)]
                for m in g: group[m] = g
    LONG = {id(e): seglen(e['geometry']) for e in br}; spanOf = lambda e: sum(LONG[m] for m in group[id(e)])
    at = {}   # node -> {street key: its width}
    for e in ways:
        if e['tags']['highway'] == 'service': continue
        key = e['tags'].get('name') or e['tags'].get('ref') or e['id']
        for nd in e.get('nodes', []): d = at.setdefault(nd, {}); d[key] = max(d.get(key, 0), width(e['tags'], e)[0])
    # (v1269) ADD_BRIDGES=1: only the bridges, added to the area's file as built (its DOWNTOWN boxes not needed again):
    # a bridge's sidewalks and width those of the same street at either end
    OLD = []
    if ADD_BRIDGES:
        OLD = [r for r in json.load(open(os.path.join(HERE, '..', '..', 'www', 'data', 'streets', tid + '.json')))['ways'] if not r.get('b')]
    def swOf(rec):
        ends = {tuple(rec['p'][0]), tuple(rec['p'][-1])}
        for r in OLD:
            if r.get('n') == rec.get('n') and ({tuple(r['p'][0]), tuple(r['p'][-1])} & ends): return {'w': r['w'], **({'sw': r['sw']} if r.get('sw') else {})}
        return {}
    out = []
    for e in ways:
        g, tg = e['tags'], e['geometry']
        hw = g['highway'].replace('_link', '')
        if g.get('tunnel') not in (None, 'no') or g.get('covered') == 'yes': continue
        bridge = g.get('bridge') not in (None, 'no')
        # (v1269) a village's short road bridge (a river crossing, 150 m at most) is kept, marked b: streets3d.js lays it
        # level from bank to bank, not down into the gorge (before, the road stopped at the bank: Pascal Avenue, Rockport)
        if bridge and not (VILLAGE and hw != 'service' and spanOf(e) <= 150): continue
        if not bridge and g.get('layer', '0') not in ('0', '') and not g.get('layer', '0').startswith('-0'): continue
        if ADD_BRIDGES and not bridge: continue
        if hw == 'service' and (g.get('service') in ('parking_aisle', 'driveway', 'drive-through') or g.get('access') == 'private'): continue
        if g.get('area') == 'yes': continue
        mx = sum(p['lon'] for p in tg) / len(tg); my = sum(p['lat'] for p in tg) / len(tg)
        if not (W <= mx < E and S <= my < N): continue   # (its middle in this area: drawn once)
        w, lanes, oneway = width(g, e)
        nodes, key = e.get('nodes', []), g.get('name') or g.get('ref') or e['id']
        jx = []
        for i, nd in enumerate(nodes):
            other = [v for k, v in at.get(nd, {}).items() if k != key]
            if other: jx.append([i, round(max(other), 1)])
        rec = {'p': [[round(p['lon'], 6), round(p['lat'], 6)] for p in tg], 'w': round(w, 1), 'l': lanes, 'c': hw[:3]}
        if oneway: rec['o'] = 1
        if jx: rec['j'] = jx
        if g.get('name'): rec['n'] = g['name']
        if bridge: rec['b'] = 1
        if VILLAGE and hw != 'service':   # its sidewalks: as tagged, else the downtown's both sides
            sw = g.get('sidewalk') or g.get('sidewalk:both') or ('left' if g.get('sidewalk:left') in ('yes', 'separate') else 'right' if g.get('sidewalk:right') in ('yes', 'separate') else None)
            code = {'both': 'b', 'left': 'l', 'right': 'r', 'yes': 'b', 'separate': 'b'}.get(sw or '', '')
            minor = re.search(r'\b(Lane|Place|Court|Way|Terrace|Wharf|Slip|Crossing|Plaza|Meadows|Field|Square)$', g.get('name', '')) or hw == 'unclassified'
            if not code and sw != 'no' and downtown(e) and not minor: code = 'b'   # (the downtown's streets, not its lanes and wharf roads)
            if code: rec['sw'] = code
            if code and os.environ.get('WALK'): rec['k'] = 2.8 if downtown(e) and hw not in ('residential', 'unclassified') else 1.8   # (WALK=1: its sidewalks' width, m, not a city's 4.2)
            if bridge and ADD_BRIDGES: rec.pop('sw', None); rec.update(swOf(rec))
        if UK and hw not in ('service', 'motorway') and g.get('sidewalk') not in ('no', 'none'): rec['sw'] = {'left': 'l', 'right': 'r'}.get(g.get('sidewalk'), 'b')
        out.append(rec)
    have = {(tuple(r['p'][0]), tuple(r['p'][-1])) for o in os.environ.get('NOT_IN', '').split(',') if o for r in json.load(open(os.path.join(HERE, '..', '..', 'www', 'data', 'streets', o + '.json')))['ways']}
    out = [r for r in out if (tuple(r['p'][0]), tuple(r['p'][-1])) not in have]   # (NOT_IN=portsmouth,portsmouth-south-end: streets those already draw)
    dst = os.path.join(HERE, '..', '..', 'www', 'data', 'streets', tid + '.json'); os.makedirs(os.path.dirname(dst), exist_ok=True)
    if ADD_BRIDGES: out = OLD + out   # (the area's other streets as they were, its bridges after them)
    # (kittery: OSMAPI=1 STYLE=village WALK=1 NOT_IN=portsmouth,portsmouth-south-end)
    LOOK = {'portsmouth': {'brick': ['Congress Street', 'State Street/pri', 'State Street/ter'], 'lantern': ['Congress Street', 'Daniel Street', 'State Street/pri', 'State Street/ter'], 'seen': [[[-70.759959, 43.076064], {'w': 8.0, 'l': 2, 'k': 3.0}]]}}   # (v1387: brick sidewalks and black lantern posts, by street, seen there (/pri: only where it's that class of road); seen: a street's own width, by its first point)
    for at, to in LOOK.get(os.path.splitext(os.path.basename(dst))[0], {}).pop('seen', []): [r.update(to) for r in out if r['p'][0] == at and r.get('n')]
    json.dump({'credit': 'Streets © OpenStreetMap contributors (ODbL)', **({'style': 'village'} if VILLAGE else {'style': 'uk'} if UK else {}), **LOOK.get(os.path.splitext(os.path.basename(dst))[0], {}), 'ways': out}, open(dst, 'w'), separators=(',', ':'))
    print(tid, len(out), 'roads', round(os.path.getsize(dst) / 1024), 'KB'); time.sleep(5)
