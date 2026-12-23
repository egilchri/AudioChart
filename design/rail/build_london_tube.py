#!/usr/bin/env python3
"""London's Underground, for placing its live trains (v1322): www/data/rail/london-tube.json, which tube3d.js reads.

TfL's live feed says when each train is due at each stop ahead and, in words, about where she is; no position. So each
service's path and its stops along it are kept here: the path from OpenStreetMap's route relations (one for each way, so
each on its own track), the stations' names and ids from TfL.

  python3 build_london_tube.py <folder>
<folder>: osm_rel.json  Overpass `relation["route"="subway"](51.35,-0.7,51.75,0.35); out geom;`
          seq_<line>_<inbound|outbound>.json  https://api.tfl.gov.uk/Line/<line>/Route/Sequence/<way>?serviceTypes=Regular

  python3 build_london_tube.py <folder> london-rail   (v1324: the Elizabeth line and the Overground's six, the same way:
          route=train relations by ref, seq files of their lines; also "alias": {line: {id: id}}, a station's second id,
          as Paddington's two, to the one on the paths)

Output: {"stops": {"940GZZLUVIC": [lon, lat, "Victoria"]},
         "shapes": [{"l": "victoria", "p": [[lon, lat], ...], "s": [["940GZZLUBXN", metres along], ...]}, ...]}
OSM data © OpenStreetMap contributors (ODbL). Powered by TfL Open Data; contains OS data © Crown copyright and database rights.
"""
import glob, json, math, os, re, sys
src = sys.argv[1]; name = sys.argv[2] if len(sys.argv) > 2 else 'london-tube'; here = os.path.dirname(os.path.abspath(__file__)); KX = 111320 * math.cos(math.radians(51.5)); KY = 111120
D = lambda a, b: math.hypot((a[0] - b[0]) * KX, (a[1] - b[1]) * KY)
def rdp(P, eps):
    keep = {0, len(P) - 1}; st = [(0, len(P) - 1)]
    while st:
        i, j = st.pop(); dx, dy = (P[j][0] - P[i][0]) * KX, (P[j][1] - P[i][1]) * KY; L = math.hypot(dx, dy); b, bi = eps, None
        for m in range(i + 1, j):
            ex, ey = (P[m][0] - P[i][0]) * KX, (P[m][1] - P[i][1]) * KY; d = abs(dy * ex - dx * ey) / L if L > 1 else math.hypot(ex, ey)
            if d > b: b, bi = d, m
        if bi: keep.add(bi); st += [(i, bi), (bi, j)]
    return [P[i] for i in sorted(keep)]
clean = lambda n: re.sub(r'\s+', ' ', re.sub(r'\s*\((?!Olympia)[^)]*\)|\s+(Underground|Rail|DLR)\s+Station\b.*|-Underground|\bUnderground\b', ' ', n)).strip()
stops, online = {}, {}
for f in glob.glob(os.path.join(src, 'seq_*.json')):
    d = json.load(open(f)); l = d['lineId']
    for q in d['stopPointSequences']:
        for s in q['stopPoint']:
            i = s.get('stationId') or s['id']; i = s['id'] if not i.startswith('940G') else i
            stops[i] = [round(s['lon'], 6), round(s['lat'], 6), clean(s['name'])]; online.setdefault(l, set()).add(i)
ID = {'Hammersmith & City': 'hammersmith-city', 'Waterloo & City': 'waterloo-city'}
shapes, bad = [], []
for r in json.load(open(os.path.join(src, 'osm_rel.json')))['elements']:
    t = r['tags']; line = ID.get(t.get('ref'), (t.get('ref') or '').lower()); nodes = [(m['lon'], m['lat']) for m in r['members'] if m['type'] == 'node' and m['role'].startswith('stop')]
    if line not in online or len(nodes) < 2: continue
    ways = [[(round(g['lon'], 7), round(g['lat'], 7)) for g in m['geometry'] if g] for m in r['members'] if m['type'] == 'way' and m['role'] == '' and m.get('geometry')]
    # chained in order, each way turned to follow on from the last; a gap over 60 m breaks it
    P = None; gap = 0
    for i, w in enumerate(ways):
        if P is None:
            nx = ways[i + 1] if i + 1 < len(ways) else w; P = list(w if min(D(w[-1], nx[0]), D(w[-1], nx[-1])) <= min(D(w[0], nx[0]), D(w[0], nx[-1])) else w[::-1]); continue
        q = w if D(P[-1], w[0]) <= D(P[-1], w[-1]) else w[::-1]; gap = max(gap, D(P[-1], q[0])); P += q[1:] if q[0] == P[-1] else q
    if D(P[0], nodes[0]) > D(P[-1], nodes[0]) and D(nodes[0], nodes[-1]) > 500: P = P[::-1]
    P = rdp(P, 1.5); cum = [0.0]
    for a, b in zip(P, P[1:]): cum.append(cum[-1] + D(a, b))
    S, at, off = [], 0.0, 0
    for n in nodes:   # each stop: the first good place on the path past the last one, and TfL's nearest station of the line
        best = None
        for i in range(len(P) - 1):
            if cum[i + 1] < at: continue
            dx, dy = (P[i + 1][0] - P[i][0]) * KX, (P[i + 1][1] - P[i][1]) * KY; L2 = dx * dx + dy * dy or 1e-9
            u = max(0, min(1, ((n[0] - P[i][0]) * KX * dx + (n[1] - P[i][1]) * KY * dy) / L2)); s = cum[i] + u * (cum[i + 1] - cum[i])
            d = math.hypot((n[0] - P[i][0]) * KX - u * dx, (n[1] - P[i][1]) * KY - u * dy)
            if s >= at and (best is None or d < best[0] - 5): best = (d, s)
            if best and best[0] < 8 and s > best[1] + 400: break
        st = min(online[line], key=lambda i: D(stops[i], n)); far = D(stops[st], n)
        if not best or best[0] > 60 or far > 450: off += 1; continue
        if S and S[-1][0] == st: continue
        S.append([st, round(best[1], 1)]); at = best[1] + 1
    if gap > 60 or off: bad.append((t['name'], 'gap', round(gap), 'stops off', off))
    shapes.append({'l': line, 'n': t['name'].split(': ', 1)[-1], 'p': [[round(x, 6), round(y, 6)] for x, y in P], 's': S})
# (v1323) OSM's relations leave out a stop here and there (Bond Street, westbound; Blackfriars, eastbound): a stop between two
# others on another of the line's paths, and beside this path between them, is put in. Not the Northern line's: its Bank
# trains pass Mornington Crescent without stopping
for s in shapes:
    if s['l'] == 'northern': continue
    P = s['p']; cum = [0.0]
    for a, b in zip(P, P[1:]): cum.append(cum[-1] + D(a, b))
    S = s['s']; k = 0
    while k + 1 < len(S):
        a, b = S[k], S[k + 1]; add = []
        for o in shapes:
            ids = [i for i, _ in o['s']]
            if o['l'] != s['l'] or a[0] not in ids or b[0] not in ids: continue
            x, y = ids.index(a[0]), ids.index(b[0]); mid = ids[x + 1:y] if x < y else ids[y + 1:x][::-1]
            if not 0 < len(mid) < 3: continue
            got = []
            for m in mid:
                near = (9e9, 0)
                for i in range(len(P) - 1):   # (the point on the path beside her)
                    dx, dy = (P[i + 1][0] - P[i][0]) * KX, (P[i + 1][1] - P[i][1]) * KY; ex, ey = (stops[m][0] - P[i][0]) * KX, (stops[m][1] - P[i][1]) * KY
                    u = max(0, min(1, (ex * dx + ey * dy) / (dx * dx + dy * dy or 1e-9))); c = cum[i] + u * (cum[i + 1] - cum[i])
                    if a[1] < c < b[1]: near = min(near, (math.hypot(ex - u * dx, ey - u * dy), c))
                if near[0] < 200: got.append([m, round(near[1], 1)])
            if len(got) == len(mid): add = got; break
        if add: print('put in', s['l'], s['n'], [stops[i][2] for i, _ in add]); S[k + 1:k + 1] = add
        k += 1 + len(add)
extra = {}
if name != 'london-tube':
    runs = lambda s: '|' + '|'.join(i for i, _ in s['s']) + '|'   # a path that's only a part of another's is left out
    shapes = [s for k, s in enumerate(shapes) if not any(o['l'] == s['l'] and k != m and runs(s) in runs(o) and (runs(s) != runs(o) or m < k) for m, o in enumerate(shapes))]
    al = extra['alias'] = {}
    for l in online:
        used = {i for s in shapes if s['l'] == l for i, _ in s['s']}
        for i in online[l] - used:
            j = min(used, key=lambda u: D(stops[u], stops[i]))
            if D(stops[i], stops[j]) < 500: al.setdefault(l, {})[i] = j; print('second id', l, stops[i][2], i, '->', stops[j][2], j)
json.dump({'stops': stops, 'shapes': shapes, **extra}, open(os.path.join(here, f'../../www/data/rail/{name}.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(stops), 'stations', len(shapes), 'paths', sum(len(s['p']) for s in shapes), 'points'); print(*bad, sep='\n')
for l in sorted(online):
    miss = online[l] - {i for s in shapes if s['l'] == l for i, _ in s['s']}
    if miss: print(l, 'on no path:', [stops[i][2] for i in miss])
