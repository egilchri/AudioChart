# London's landmarks modelled by hand (v1332): run after build_osm_buildings.py, which rewrites the tiles. Finds each one's
# footprints by place, gives the main one `lm` (landmarks3d.js BUILDERS) and copies of all of them (`parts`, k = what it is),
# and marks the rest lm 'by': not drawn as plain blocks, still there for the roofs a drone or a walker keeps off.
#   python3 design/london/tag_landmarks.py
import json, math, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../www/data/buildings')
KX = 111320 * math.cos(math.radians(51.5)); KY = 111320
def mid(b): return sum(p[0] for p in b['p']) / len(b['p']), sum(p[1] for p in b['p']) / len(b['p'])
def near(L, lon, lat, r): return [b for b in L if math.hypot((mid(b)[0] - lon) * KX, (mid(b)[1] - lat) * KY) < r]
def save(f, d): json.dump(d, open(os.path.join(D, f), 'w'), separators=(',', ':'))

f = 'ldn-westminster.json'; d = json.load(open(os.path.join(D, f))); L = d['buildings']
# Buckingham Palace: all of its parts share one wall colour; the Memorial is the 41-cornered one in front
P = [b for b in near(L, -0.1424, 51.5010, 110) if b['wc'] == [231, 227, 217]]; assert len(P) == 19, len(P)
V = [b for b in near(L, -0.14059, 51.50184, 24) if b['r'] in (26, 3)]; assert len(V) == 3   # (it, and its two fountains)
# the kind of each, by where its middle is (metres from the first survey point) and its height
def kind(b):
    x, y = (mid(b)[0] + 0.1419) * KX, (mid(b)[1] - 51.501) * KY
    if b['s'] == 'dome': return 'bow'
    if b['s'] == 'gable': return 'portico'
    if len(b['p']) == 34: return 'east'
    if b['e'] == 24 and y < -50: return 'ball'
    if b['e'] == 23.4: return 'slate'
    return ''
main = next(b for b in P if len(b['p']) == 34)
parts = [{'p': b['p'], 'e': b['e'], **({'k': kind(b)} if kind(b) else {})} for b in P]
for b in P + V: b.pop('parts', None); b['lm'] = 'by'
main.update(lm='buckingham', n='Buckingham Palace', lbl=1, parts=parts)
save(f, d); print('Buckingham Palace:', len(P), 'parts', [p.get('k') for p in parts])

# The British Museum: everything touching the Reading Room's building, and the columns standing in its porches (v1334)
f = 'ldn-westminster.json'; d = json.load(open(os.path.join(D, f))); L = d['buildings']
N = near(L, -0.1270, 51.5194, 190); A = math.radians(55); U0 = (-0.12636624, 51.51892749); KM = 111320 * math.cos(math.radians(51.519))
def fr(p): x, y = (p[0] - U0[0]) * KM, (p[1] - U0[1]) * KY; return x * math.sin(A) + y * math.cos(A), x * math.cos(A) - y * math.sin(A)   # along its front, out from it
S = [b for b in N if b['s'] == 'dome']; assert len(S) == 1; key = lambda p: (round(p[0], 6), round(p[1], 6))
seen = {id(S[0])}; pts = set(map(key, S[0]['p'])); ring = [b for b in N if id(b) not in seen]
def inside(b, u0, u1, w0, w1): u, w = fr(mid(b)); return u0 < u < u1 and w0 < w < w1
M = [b for b in ring if inside(b, -97, 97, -182, 0) or inside(b, -90, 90, 0, 38)] + S
M = [b for b in M if b['e'] not in (14.3, 11.9, 11.0, 0.5)]   # (Montague Street's houses, behind it)
gap = lambda b: len(b['p']) == 3 and 21 <= b['e'] < 29 and inside(b, -37.5, 37.5, -118.5, -20)   # the court's glass, pane by pane: drawn as one roof
col = lambda b: b['e'] == 17 and b.get('mh') == 2 or (b['e'] == 17 and max(fr(p)[0] for p in b['p']) - min(fr(p)[0] for p in b['p']) < 2)
main = max((b for b in M if b['e'] == 20 and len(b['p']) == 50), key=lambda b: len(b['p']))
parts = [{'p': b['p'], 'e': b['e'], **({'mh': b['mh']} if b.get('mh') else {})} for b in M if not col(b) and not gap(b) and b['s'] != 'dome']
for b in M: b.pop('parts', None); b.pop('lbl', None); b['lm'] = 'by'
main.update(lm='britishmuseum', n='British Museum', lbl=1, parts=parts)
save(f, d); print('British Museum:', len(M), 'buildings,', sum(map(col, M)), 'columns,', len(parts), 'parts')

# Tate Modern's chimney (v1357): plain brick, no windows
f = 'ldn-city.json'; d = json.load(open(os.path.join(D, f))); T = [b for b in near(d['buildings'], -0.0993, 51.5079, 12) if b['e'] == 99]; assert len(T) == 1, len(T)
T[0]['nw'] = 1; T[0]['wc'] = T[0]['rc'] = [176, 138, 106]; save(f, d); print("Tate Modern's chimney")

# The O2 and the Thames Barrier (v1357), modelled in www/js/londondocks3d.js: their plain blocks not drawn, still there to keep clear of
f = 'ldn-canary-wharf.json'; d = json.load(open(os.path.join(D, f))); B = [b for b in near(d['buildings'], 0.0032, 51.5028, 60) if b['e'] == 50]; assert len(B) == 1, len(B)
B[0]['lm'] = 'by'; n = 0
for b in d['buildings']:   # (the twelve round service towers about it: no windows)
    x, y = (sum(p[0] for p in b['p']) / len(b['p']) - 0.0032) * 69290, (sum(p[1] for p in b['p']) / len(b['p']) - 51.50294) * 111260
    if 165 < math.hypot(x, y) < 180 and len(b['p']) > 8 and b['e'] in (20, 33.5): b['nw'] = 1; b['wc'] = [198, 204, 206]; b['rc'] = [150, 156, 160]; b.update(e=20, r=20); n += 1
assert n == 12, n; save(f, d); n = 0
PIERS = [(0.03663, 51.499343), (0.036682, 51.498999), (0.036701, 51.498643), (0.036816, 51.498275), (0.036922, 51.497632), (0.037018, 51.496986), (0.037119, 51.496341), (0.037205, 51.495696), (0.037204, 51.495326)]
for f in ('ldn-charlton.json', 'ldn-royal-docks.json'):
    d = json.load(open(os.path.join(D, f)))
    for q in PIERS:
        for b in near(d['buildings'], *q, 14):
            if b['g'] == 0.8: b['lm'] = 'by'; n += 1
    save(f, d)
print('The O2, and', n, 'piers of the Barrier')

# The Albert Memorial and Wellington Arch (v1361): modelled in www/js/londondocks3d.js too
for q, e in (((-0.1777, 51.5024, 12), 11), ((-0.1508, 51.5025, 12), 16)):
    n = 0
    for f in ('ldn-kensington.json', 'ldn-westminster.json', 'ldn-chelsea.json'):
        d = json.load(open(os.path.join(D, f))); H = [b for b in near(d['buildings'], *q) if b['e'] == e]
        if H: H[0]['lm'] = 'by'; save(f, d); n += len(H)
    assert n == 1, (q, n)
print('The Albert Memorial and Wellington Arch')

# The Royal Albert Hall in its red brick, not cream (v1361): its walls as OpenStreetMap leaves them have no colour
f = 'ldn-kensington.json'; d = json.load(open(os.path.join(D, f))); H = [b for b in near(d['buildings'], -0.1774, 51.50102, 60) if b['g'] == 15.8 and b['e'] < 31]; assert 8 <= len(H) <= 14, len(H)
for b in H: b['wc'] = [158, 86, 62]
save(f, d); print("The Royal Albert Hall's brick,", len(H), 'parts')

# Nelson's Column's stages (v1366): modelled whole in www/js/londondocks3d.js trafalgar()
f = 'ldn-westminster.json'; d = json.load(open(os.path.join(D, f))); H = [b for b in near(d['buildings'], -0.12793, 51.507757, 6)]; assert len(H) == 8, len(H)
for b in H: b['lm'] = 'by'
save(f, d); print("Nelson's Column,", len(H), 'parts')
