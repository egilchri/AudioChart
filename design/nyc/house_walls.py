# New York's walls (the "mowing the lawn" pass): which of each Manhattan building's walls faces a street, a yard or its
# neighbour, for terrain3d.js; after design/sf/house_walls.py, with the shopping streets told apart from the quiet ones.
#
#   python3 house_walls.py [--write] [nyc|bk|qn|nj ...]     (needs shapely, numpy; no downloads: www/data/streets/)
# (nyc Manhattan, bk Brooklyn, qn Long Island City, nj Hoboken, Jersey City, Weehawken and Fort Lee: nyc if none is given)
#
# "w", one digit for each side of the outline p, in order: 0 a yard  1 a street  2 a neighbour (no windows)  3 a street of
# shops (which streets are is by name, below: a judgement). Mapped tower pieces (pt, mh, z, st) and landmarks are left out.
import glob, json, math, os, re, sys
import numpy as np, shapely
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'www', 'data', 'buildings')
KX, KY = 111320 * math.cos(math.radians(40.75)), 110540
xy = lambda p: ((p[0] + 73.97) * KX, (p[1] - 40.75) * KY)
QUIET = re.compile(r'Park Avenue$|Central Park West|West End Avenue|Riverside|Sutton|Beekman|East End|Convent|Edgecombe|St.? Nicholas Terrace|Drive|Fort Washington|Cabrini|Haven|Pinehurst|Parkway|Highway', re.I)
SHOPS = re.compile(r'Avenue|Broadway|Bowery|Canal Street|Delancey|Grand Street|Houston|Spring Street|Prince Street|Bleecker|Mott|Mulberry|Orchard|Chambers|Fulton Street|Nassau|^(West|East) (4|8|14|23|34|42|57|72|79|86|96|106|116|125|135|145|155|181|207)(st|nd|rd|th) Street')
# (the other boroughs' and New Jersey's shopping streets, by name, from memory)
OUT = {'bk': re.compile(r'^(Fulton Street|Atlantic Avenue|Flatbush Avenue|Smith Street|Court Street|Montague Street|Henry Street|Bedford Avenue|Manhattan Avenue|Grand Street|Graham Avenue|Broadway|Myrtle Avenue|DeKalb Avenue|Nostrand Avenue|Knickerbocker Avenue|Wyckoff Avenue|Vanderbilt Avenue|Franklin Avenue|Franklin Street|Utica Avenue|Marcus Garvey Boulevard|Malcolm X Boulevard|Tompkins Avenue|Lafayette Avenue|Van Brunt Street|Columbia Street|Metropolitan Avenue|Nassau Avenue|Lee Avenue|Washington Avenue|(3rd|4th|5th|7th|8th|11th|13th) Avenue|(9th|86th|39th) Street|Fort Hamilton Parkway|New Utrecht Avenue)$', re.I),
  'qn': re.compile(r'^(Steinway Street|(30|31|36|23|28)(st|nd|rd|th) Avenue|Broadway|Ditmars Boulevard|31st Street|Jackson Avenue|Queens Boulevard|Vernon Boulevard|Astoria Boulevard.*|Northern Boulevard|Greenpoint Avenue|Skillman Avenue|21st Street|Roosevelt Avenue|37th Avenue|Woodside Avenue)$', re.I),
  'nj': re.compile(r'^(Washington Street|Newark Avenue|Grove Street|Central Avenue|Bergenline Avenue|Main Street|Palisade Avenue|Anderson Avenue|Broad Avenue|Lemoine Avenue|Monticello Avenue|Communipaw Avenue|Grand Street|River Road|(John F\.? )?Kennedy Boulevard.*|1st Street|14th Street|48th Street|60th Street|Jersey Avenue|Bergen Avenue|Martin Luther King.*|Summit Avenue|Broadway|Fairview Avenue|Park Avenue)$', re.I)}
WHERE = {'nyc': 'nyc-', 'bk': 'bk-', 'qn': 'qn-', 'nj': ('nj-', 'jc-', 'jersey-city', 'hoboken')}; AREAS = [a for a in sys.argv[1:] if a in WHERE] or ['nyc']
mine = lambda sub: sorted(f for f in glob.glob(os.path.join(D, sub, '*.json')) if any(os.path.basename(f).startswith(WHERE[a]) for a in AREAS))
of = lambda f: next(a for a in WHERE if os.path.basename(f).startswith(WHERE[a]))
lines = []; shop = []
for f in mine('../streets'):
    isShop = (lambda n: SHOPS.search(n) and not QUIET.search(n)) if of(f) == 'nyc' else OUT[of(f)].search
    for r in json.load(open(f))['ways']:
        if r['c'] in ('mot', 'ser') and not r.get('n'): continue
        if r['c'] == 'mot': continue
        lines.append([xy(p) for p in r['p']]); shop.append(bool(isShop(r.get('n', ''))))
segs = np.array([[*a, *b, h] for l, h in zip(lines, shop) for a, b in zip(l, l[1:]) if a != b])
# (long lines cut in pieces of at most 60 m, so the index finds near ones quickly)
cut, HS = [], []
for x0, y0, x1, y1, h in segs:
    n = max(1, int(math.hypot(x1 - x0, y1 - y0) // 60) + 1); t = np.linspace(0, 1, n + 1)
    HS += [h] * n; cut += [[x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b] for a, b in zip(t, t[1:])]
S = np.array(cut); HS = np.array(HS) > 0; SG = shapely.linestrings(S.reshape(-1, 2, 2)); ST = shapely.STRtree(SG); SA = np.arctan2(S[:, 3] - S[:, 1], S[:, 2] - S[:, 0])

files = mine('.'); T = [json.load(open(f)) for f in files]
B, polys = [], []
for ti, t in enumerate(T):
    for b in t['buildings']:
        if not b.get('p') or b.get('lm') or b.get('pt') or b.get('mh') or b.get('z') or b.get('st') or len(b['p']) < 3: continue
        B.append(b); polys.append(shapely.make_valid(shapely.Polygon([xy(p) for p in b['p']])))
P = np.array(polys); PT = shapely.STRtree(P)
own, mid, out, ang, L = [], [], [], [], []
for i, b in enumerate(B):
    q = [xy(p) for p in b['p']]; A = sum(a[0] * c[1] - c[0] * a[1] for a, c in zip(q, q[1:] + q[:1])); s = 1 if A > 0 else -1
    for a, c in zip(q, q[1:] + q[:1]):
        dx, dy = c[0] - a[0], c[1] - a[1]; l = math.hypot(dx, dy) or 1e-6
        own.append(i); mid.append(((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)); out.append((dy / l * s, -dx / l * s)); ang.append(math.atan2(dy, dx)); L.append(l)
own, mid, out, ang, L = map(np.array, (own, mid, out, ang, L)); kind = np.zeros(len(own), int)
# the neighbours: another building 1.3 m out from the middle of the wall
pt = shapely.points(mid + out * 1.3); a, b2 = PT.query(pt, predicate='intersects'); TOP = np.array([b.get('g', 0) + b['e'] for b in B]); HT = np.array([b['e'] for b in B]); touch = (own[a] != b2) & (TOP[b2] > TOP[own[a]] - np.maximum(0.3 * HT[own[a]], 3.5));   # (a low neighbour doesn't blank a tall wall)
blank = np.zeros(len(own), bool); blank[a[touch]] = True
# the streets: the nearest line, in front of the wall, going its way, with no other building between
a, s = ST.query(shapely.points(mid), predicate='dwithin', distance=34.0)
c = shapely.get_coordinates(shapely.line_interpolate_point(SG[s], shapely.line_locate_point(SG[s], shapely.points(mid[a])))); v = c - mid[a]; d = np.hypot(*v.T) + 1e-6
para = np.abs(np.sin(ang[a] - SA[s])) < 0.42; front = (v * out[a]).sum(1) / d > 0.75; ok = para & front & ~blank[a] & (L[a] > 2)
a, c, s = a[ok], c[ok], s[ok]; ray = shapely.linestrings(np.stack([mid[a] + out[a] * 0.6, c], 1)); ri, bi = PT.query(ray, predicate='intersects'); hit = np.zeros(len(a), bool); hit[ri[own[a][ri] != bi]] = True
kind[a[~hit]] = 1; kind[a[~hit & HS[s]]] = 3; kind[blank] = 2
w = {}
for i, k in zip(own, kind): w.setdefault(i, []).append(str(k))
for i, b in enumerate(B): b['w'] = ''.join(w[i])
if '--write' in sys.argv:
  for f, t in zip(files, T):
    old = open(f).read(); json.dump(t, open(f, 'w'), separators=(',', ':'), ensure_ascii='\\u' in old)
    print(os.path.basename(f), len(old), '->', os.path.getsize(f))
n = len(B); print(n, 'buildings;', sum('1' in b['w'] or '3' in b['w'] for b in B), 'with a street wall; walls:', np.bincount(kind))
