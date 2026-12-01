#!/usr/bin/env python3
# BART for Bird's-eye's live trains (v1228, asked: "Let's do the same sort of thing for San Francisco region, and BART").
# BART publishes no train positions, only GTFS-realtime trip updates (each trip's stops still ahead, and when it's due
# at them); the relay (relay/ais/core.mjs trimBart) puts each train between the stop she last left and the one she's
# due at next, by how soon she's due there. This is what it needs from BART's static GTFS
# (https://www.bart.gov/dev/schedules/google_transit.zip; not kept in the repo):
#   python3 -I design/rail/build_bart.py google_transit.zip   →   www/data/rail/bart.json
#   { credit, routes: {route_id: [name, colour]}, stops: {stop_id: [lon, lat, name]},
#     patterns: [{ r: route_id, p: [[lon, lat], ...], s: [[stop_id, metres along p, scheduled seconds from the stop before]] }],
#     trips: {trip_id: [pattern index, headsign]} }
# A pattern is a stop sequence (and its route); its line from a trip's shape_id, or (a quarter of BART's trips have
# none) stitched from the other patterns' shapes between the same two stops, else straight between them.
import csv, io, json, math, os, sys, zipfile
from collections import defaultdict

z = zipfile.ZipFile(sys.argv[1])
rows = lambda f: list(csv.DictReader(io.TextIOWrapper(z.open(f), encoding='utf-8-sig')))
OUT = os.path.join(os.path.dirname(__file__), '../../www/data/rail/bart.json')
KX = 111320 * math.cos(math.radians(37.8)); KY = 110540
def dist(a, b):   # (as the relay's metres(), so its distances along a pattern agree with these)
    k = math.cos((a[1] + b[1]) / 2 * math.pi / 180); return math.hypot((b[0] - a[0]) * 111320 * k, (b[1] - a[1]) * 110540)

routes = {r['route_id']: [r['route_short_name'].split('-')[0], '#' + r['route_color']] for r in rows('routes.txt') if r['route_type'] == '1'}
stops = {s['stop_id']: [round(float(s['stop_lon']), 6), round(float(s['stop_lat']), 6), s['stop_name']] for s in rows('stops.txt') if s['stop_lat']}
shapes = defaultdict(list)
for p in rows('shapes.txt'): shapes[p['shape_id']].append((int(p['shape_pt_sequence']), float(p['shape_pt_lon']), float(p['shape_pt_lat'])))
shapes = {k: [(lo, la) for _, lo, la in sorted(v)] for k, v in shapes.items()}
trips = {t['trip_id']: t for t in rows('trips.txt') if t['route_id'] in routes}
seq = defaultdict(list)
for st in rows('stop_times.txt'):
    if st['trip_id'] in trips: seq[st['trip_id']].append((int(st['stop_sequence']), st['stop_id'], st['arrival_time'], st['departure_time']))
secs = lambda h: (lambda a, b, c: a * 3600 + b * 60 + c)(*map(int, h.split(':')))

def project(line, cum, pt, start):   # (the nearest place on the line to pt, at or after `start` metres along it)
    best, bd = start, 1e18
    for i in range(1, len(line)):
        if cum[i] < start: continue
        a, b = line[i - 1], line[i]; dx, dy = (b[0] - a[0]) * KX, (b[1] - a[1]) * KY; L2 = dx * dx + dy * dy or 1e-9
        u = max(0, min(1, ((pt[0] - a[0]) * KX * dx + (pt[1] - a[1]) * KY * dy) / L2)); px, py = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u
        d = dist((px, py), pt)
        if d < bd: bd, best = d, cum[i - 1] + math.sqrt(L2) * u
    return best, bd
def rdp(P, eps=3.0):   # (simplified to ~3 m: BART's shapes have a point every few metres)
    if len(P) < 3: return P
    A, B = P[0], P[-1]; dx, dy = (B[0] - A[0]) * KX, (B[1] - A[1]) * KY; L = math.hypot(dx, dy) or 1e-9
    i, dm = 0, 0
    for k in range(1, len(P) - 1):
        d = abs(dx * (A[1] - P[k][1]) * KY - dy * (A[0] - P[k][0]) * KX) / L
        if d > dm: i, dm = k, d
    if dm <= eps: return [A, B]
    return rdp(P[:i + 1], eps)[:-1] + rdp(P[i:], eps)
def cumul(line):
    c = [0.0]
    for i in range(1, len(line)): c.append(c[-1] + dist(line[i - 1], line[i]))
    return c
def sub(line, cum, d0, d1):   # (the line between d0 and d1 metres along it)
    out = []
    for i in range(len(line)):
        if d0 <= cum[i] <= d1: out.append(line[i])
    return out

# the patterns, by route and stop sequence
pat_of, patterns = {}, []
for tid, ss in seq.items():
    ss.sort(); key = (trips[tid]['route_id'], tuple(s[1] for s in ss))
    if key not in pat_of:
        pat_of[key] = len(patterns)
        patterns.append({'r': key[0], 'stops': key[1], 'shape': trips[tid]['shape_id'] or None, 'times': [secs(s[2]) for s in ss]})
    elif not patterns[pat_of[key]]['shape'] and trips[tid]['shape_id']: patterns[pat_of[key]]['shape'] = trips[tid]['shape_id']

# each stop pair's piece of line, from the patterns that have a shape
pieces = {}
for P in patterns:
    if not P['shape']: continue
    line = shapes[P['shape']]; cum = cumul(line); d = 0; ds = []
    for sid in P['stops']: d, _ = project(line, cum, stops[sid][:2], d); ds.append(d)
    for i in range(1, len(ds)): pieces.setdefault((P['stops'][i - 1], P['stops'][i]), sub(line, cum, ds[i - 1], ds[i]))

out_p, stitched = [], 0
for P in patterns:
    if P['shape']: line = shapes[P['shape']]
    else:   # (stitched: each stop pair's piece, or straight between them)
        stitched += 1; line = []
        for a, b in zip(P['stops'], P['stops'][1:]):
            pc = pieces.get((a, b)) or [tuple(stops[a][:2]), tuple(stops[b][:2])]
            line += [tuple(stops[a][:2])] + list(pc) + [tuple(stops[b][:2])]
    line = [(round(x, 6), round(y, 6)) for x, y in line]
    line = rdp([p for i, p in enumerate(line) if i == 0 or p != line[i - 1]])
    cum = cumul(line); d = 0; s = []
    for i, sid in enumerate(P['stops']):
        d, _ = project(line, cum, stops[sid][:2], d)
        s.append([sid, round(d), (P['times'][i] - P['times'][i - 1]) if i else 0])
    out_p.append({'r': P['r'], 'p': [list(p) for p in line], 's': s})

trip_map = {}
for tid, ss in seq.items():
    trip_map[tid] = [pat_of[(trips[tid]['route_id'], tuple(s[1] for s in ss))], trips[tid]['trip_headsign']]
used = {s[0] for P in out_p for s in P['s']}
json.dump({'credit': 'BART GTFS (bart.gov)', 'routes': routes, 'stops': {k: v for k, v in stops.items() if k in used},
           'patterns': out_p, 'trips': trip_map}, open(OUT, 'w'), separators=(',', ':'))
print(len(out_p), 'patterns,', stitched, 'stitched;', len(trip_map), 'trips;', len(used), 'stops →', OUT)
