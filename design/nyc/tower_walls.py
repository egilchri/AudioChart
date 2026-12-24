#!/usr/bin/env python3
r"""New York's tall buildings' walls, by when each was built and what for, in place of a colour picked by its id (which made a
third of Midtown's towers red brick). Run after design/buildings/build_buildings.py, which rewrites the tiles.
City data (NYC Open Data): Building Footprints (5zhs-2jue: year, lot) and PLUTO (64uk-42ks: class of building).
  curl -G https://data.cityofnewyork.us/resource/5zhs-2jue.json --data-urlencode '$limit=50000' --data-urlencode '$select=bin,base_bbl,mappluto_bbl,construction_year,height_roof,the_geom' --data-urlencode '$where=height_roof > 90 AND within_box(the_geom, 40.88, -74.03, 40.65, -73.89)' -o foot.json
  curl -G https://data.cityofnewyork.us/resource/64uk-42ks.json --data-urlencode '$limit=50000' --data-urlencode '$select=bbl,bldgclass,yearbuilt,numfloors,landuse,address' --data-urlencode "\$where=numfloors >= 7 AND borough in('MN','BK','QN','BX') AND latitude > 40.65 AND longitude < -73.89" -o pluto.json
  tower_walls.py foot.json pluto.json
The year and the use are facts; the wall each gets is the usual one for its time, chosen by its id from a few: a guess for any one
building, right for the skyline. And their shapes: from 1916 to 1961 the law made a tall building step back from the street as it rose, a
tower over a quarter of its lot as high as it liked; each such block is stepped in like that, where it had filled its lot to the
top. How high it steps is a rule of thumb too, not measured. NAMED ones have their own. New Jersey's have no such data: the usual mix of its new waterfront."""
import collections, hashlib, json, os, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../www/data/buildings')
LIME, CREAM, GREY, BUFF, TAN, RED, BROWN = (208, 200, 182), (222, 214, 196), (184, 181, 174), (196, 178, 148), (184, 160, 130), (168, 114, 94), (152, 126, 106)
WHITE, CONC = (220, 219, 212), (178, 173, 162)
BLUE, SLATE, PALE, GREEN, DARK, BRONZE, STEEL = (112, 134, 154), (82, 98, 116), (158, 176, 188), (108, 136, 130), (78, 86, 96), (110, 96, 80), (168, 174, 178)
G = True
# (years up to, offices and the like, homes): (colour, weight, glass)
RULES = [(1945, [(LIME, 34), (CREAM, 18), (GREY, 18), (BUFF, 18), (TAN, 12)], [(BUFF, 24), (TAN, 24), (RED, 20), (LIME, 18), (BROWN, 14)]),
         (1965, [(GREEN, 24, G), (STEEL, 22, G), (SLATE, 16, G), (WHITE, 20), (GREY, 18)], [(RED, 36), (WHITE, 34), (TAN, 16), (GREY, 14)]),
         (1985, [(DARK, 28, G), (BRONZE, 20, G), (SLATE, 16, G), (CONC, 20), (GREY, 16)], [(BROWN, 26), (TAN, 24), (CONC, 24), (RED, 14), (WHITE, 12)]),
         (2004, [(SLATE, 24, G), (BLUE, 24, G), (GREEN, 10, G), (GREY, 24), (LIME, 18)], [(TAN, 24), (RED, 18), (BUFF, 18), (BLUE, 22, G), (GREY, 18)]),
         (9999, [(BLUE, 38, G), (PALE, 24, G), (SLATE, 26, G), (STEEL, 12, G)], [(BLUE, 30, G), (PALE, 22, G), (SLATE, 20, G), (GREY, 14), (LIME, 14)])]
NJ = [(BLUE, 30, G), (PALE, 16, G), (SLATE, 14, G), (TAN, 14), (RED, 12), (GREY, 14)]
NAMED = {'Empire State Building': (LIME,), 'Chrysler Building': (WHITE,), 'Woolworth Building': (CREAM,), 'Seagram Building': (BRONZE, G), 'Lever House': (GREEN, G), 'MetLife Building': (CONC,), 'Citigroup Center': (STEEL, G),
         'United Nations Secretariat Building': ((120, 152, 146), G), 'One World Trade Center': ((132, 154, 172), G), '432 Park Avenue': ((226, 226, 220),), '30 Hudson Yards': (BLUE, G), '35 Hudson Yards': (LIME, G),
         '30 Hudson Street': (PALE, G), '30 Rockefeller Plaza': (LIME,), 'The Refinery at Domino': (RED,), 'Waldorf Astoria': (LIME,), 'River House': (GREY,), 'Trump World Tower': (BRONZE, G), 'One United Nations Plaza': (GREEN, G), 'Deutsche Bank Center': (SLATE, G), 'Random House Tower': (SLATE, G),
         'Four Seasons Hotel': (LIME,), "Saint Peter's Lutheran Church": (STEEL, G), '55 Hudson Yards': (DARK, G), 'Exxon Building': (GREY,), 'One New York Plaza': (DARK, G), '450 Lexington Avenue': (LIME,), 'The Torch': (SLATE, G), '262 Fifth Avenue': (STEEL, G)}   # (the rest are by their year, a likely wall for it and not a record of the real one)
NOSTEP = {'Empire State Building', 'Chrysler Building'}   # (modelled by hand: www/js/nyclandmarks3d.js)
def pick(rule, seed):
    t = int(hashlib.md5(str(seed).encode()).hexdigest()[:8], 16) % sum(r[1] for r in rule)
    for r in rule:
        if t < r[1]: return r[0], len(r) > 2
        t -= r[1]
foot, lots = json.load(open(sys.argv[1])), {p['bbl'].split('.')[0]: p for p in json.load(open(sys.argv[2]))}
CELL = 0.001; GRID = collections.defaultdict(list)
for f in foot:
    r = f['the_geom']['coordinates'][0][0]; xs, ys = [p[0] for p in r], [p[1] for p in r]; f['ring'] = r
    for i in range(int(min(xs) // CELL), int(max(xs) // CELL) + 1):
        for j in range(int(min(ys) // CELL), int(max(ys) // CELL) + 1): GRID[i, j].append(f)
def inside(x, y, r):
    c = False
    for (x0, y0), (x1, y1) in zip(r, r[1:]):
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0: c = not c
    return c
def middle(P):   # a point well inside: the centroid, or else a vertex drawn in toward it
    x, y = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P); return [(x, y)] + [(p[0] * 0.9 + x * 0.1, p[1] * 0.9 + y * 0.1) for p in P[:6]]
def area(P): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(P, P[1:] + P[:1]))) / 2 * 84400 * 111132
def drawn_in(P, k):   # its outline about its middle, k times the size; None where it's too odd a shape for that
    A = [0, 0, 0]
    for a, b in zip(P, P[1:] + P[:1]):
        w = (a[0] - P[0][0]) * (b[1] - P[0][1]) - (b[0] - P[0][0]) * (a[1] - P[0][1]); A[0] += w; A[1] += w * (a[0] + b[0] - 2 * P[0][0]); A[2] += w * (a[1] + b[1] - 2 * P[0][1])
    x, y = P[0][0] + A[1] / 3 / A[0], P[0][1] + A[2] / 3 / A[0]; R = P + P[:1]; Q = [[round(x + (p[0] - x) * k, 7), round(y + (p[1] - y) * k, 7)] for p in P]
    return Q if inside(x, y, R) and all(inside(*q, R) for q in Q) else None
def steps(b):   # → the blocks above its base, the base's own height changed
    h = b['r']; a = area(b['p']); out = []
    if h < 62 or a < 700 or h * h < a * 1.3: return out
    j = int(hashlib.md5(str(b['p'][0]).encode()).hexdigest()[:4], 16) / 65535
    tiers = [(0.80, 0.62 + j * 0.1), (0.56, 1)] if h < 120 else [(0.82, 0.5 + j * 0.06), (0.64, 0.74 + j * 0.08), (0.46, 1)]
    base = min(62, h * (0.36 + j * 0.08)) if h >= 120 else h * (0.44 + j * 0.08); T = [(drawn_in(b['p'], k), y) for k, y in tiers]
    if any(q is None for q, _ in T): return out
    b['full'] = [b['e'], b['r']]
    for q, y in T: z = round(h * y, 1); out.append({**{k: v for k, v in b.items() if k not in ('p', 'n', 'full', 'ax', 'gb')}, 'p': q, 'e': z, 'r': z, 's': 'flat', 'st': 1})
    b['e'] = b['r'] = round(base, 1); return out
tot = collections.Counter()
for a in json.load(open(os.path.join(D, 'index.json'))):
    f = a['file']; ny = f.startswith(('nyc-', 'bk-', 'qn-')); nj = f.startswith(('nj-', 'jersey-', 'jc-', 'hoboken'))
    if not (ny or nj): continue
    d = json.load(open(os.path.join(D, f))); n = m = 0; more = []
    d['buildings'] = [b for b in d['buildings'] if not b.get('st')]   # (run again: as they were)
    for b in d['buildings']:
        if 'full' in b: b['e'], b['r'] = b.pop('full')
    for b in d['buildings']:
        if b['r'] < 27: continue
        n += 1; hit = None
        if b.get('n') in NAMED: w = NAMED[b['n']]; c, glass = w[0], len(w) > 1; m += 1
        else:
            if ny:
                for x, y in middle(b['p']):
                    hit = next((q for q in GRID[int(x // CELL), int(y // CELL)] if inside(x, y, q['ring'])), None)
                    if hit: break
            if hit:
                lot = lots.get(hit.get('mappluto_bbl') or '') or lots.get(hit.get('base_bbl') or '') or {}; y = int(hit.get('construction_year') or lot.get('yearbuilt') or 0) or int(lot.get('yearbuilt') or 0) or 1960
                home = (lot.get('bldgclass') or 'O')[0] in 'CDRS'; rule = next(r for r in RULES if y <= r[0]); c, glass = pick(rule[2 if home else 1], hit['bin']); m += 1
            elif nj: c, glass = pick(NJ, b['p'][0])
            elif b['r'] >= 60: c, glass = pick(RULES[-1][1], b['p'][0])   # (a tower the city's file doesn't have yet: taken as new)
            else: continue   # (nothing known of it: as it was)
        b['wc'] = list(c); b['tw'] = 1; b.pop('cw', None)   # (tw: terrain3d.js's glass or masonry wall)
        if b.get('rc'): k = max(b['rc']) - min(b['rc']); q = sum(b['rc']) / 3; b['rc'] = [round(q + (v - q) * min(1, 14 / k)) for v in b['rc']] if k > 16 else b['rc']   # (a flat roof is gravel or membrane: the photograph's green or blue is its shade)
        if glass: b['cw'] = 1
        if hit and 1916 <= y <= 1961 and not glass and b.get('n') not in NOSTEP: more += steps(b)
        tot['glass' if glass else 'masonry'] += 1
    d['buildings'] += more; tot['steps'] += len(more)
    json.dump(d, open(os.path.join(D, f), 'w'), separators=(',', ':')); print(f, n, 'tall,', m, 'known')
print(dict(tot))
