# The Tower of London and Tower Bridge as models of their own (v1333; www/js/londonlandmarks3d.js), and London Bridge's
# three spans. The Tower's walls and towers keep OpenStreetMap's outlines and heights: they move from the City's tile to
# www/data/landmarks/tower-of-london.json, each with its kind (wall, tower, block of rooms, lead roof). Tower Bridge's parts
# come out of the tile altogether, and its cables and London Bridge's posts out of bridges/london.json.
# Run after build_osm_buildings.py and build_bridges.py; a second run finds nothing to move and stops.
import json, math, os, sys
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../www/data/'); T = W + 'buildings/ldn-city.json'
d = json.load(open(T)); LO, LA = -0.0761, 51.5081; KX, KY = 111320 * math.cos(math.radians(51.5)), 111260
CREAM = {(223, 216, 191), (226, 222, 212), (214, 206, 188), (214, 202, 180), (255, 253, 208), (176, 170, 158)}
keep, tower, bridge = [], [], 0; b0, s0 = math.radians(22.7), (2.35, 1.6)
for b in d['buildings']:
    P = [((x - LO) * KX, (y - LA) * KY) for x, y in b['p']]; x, y = (sum(p[i] for p in P) / len(P) for i in (0, 1))
    # Tower Bridge: in its own axes, across and along
    bx, by = (sum(p[0] for p in b['p']) / len(P) + 0.0754) * KX - s0[0], (sum(p[1] for p in b['p']) / len(P) - 51.5055) * KY - s0[1]
    a, s = bx * math.cos(b0) - by * math.sin(b0), bx * math.sin(b0) + by * math.cos(b0)
    if abs(s) < 60 and abs(a) < 30 or (abs(a) < 14.5 and 60 <= abs(s) < 143 and (b['e'] >= 11 or tuple(b['wc']) == (150, 158, 166))): bridge += 1; continue
    # the White Tower (drawn whole from its own outline), then the castle's stone
    if -19 < x < 22 and -25 < y < 18 and (b['e'] > 19): continue
    if -175 < x < 112 and -104 < y < 110 and b['s'] == 'flat' and (tuple(b['wc']) in CREAM or (b['e'] == 18 and tuple(b['wc']) == (146, 96, 76))) and b['e'] >= 4 and not (x < -135 and y > 10) and not (x < -100 and y < -46):
        w = max(p[0] for p in P) - min(p[0] for p in P); h = max(p[1] for p in P) - min(p[1] for p in P)
        area = abs(sum(P[i][0] * P[i - 1][1] - P[i - 1][0] * P[i][1] for i in range(len(P)))) / 2; peri = sum(math.dist(P[i], P[i - 1]) for i in range(len(P)))
        fresh = tuple(b['wc']) == (255, 253, 208)   # (the Waterloo Block, the Fusiliers' Museum, the chapel)
        k = 'lead' if b['e'] == 18 and w > 60 else 'gate' if b['e'] in (9, 10) and -66 < x < -52 and y < -70 else 'rooms' if fresh and area > 60 else 'tower' if b['e'] >= 8 and area / peri < 5 and max(w, h) < 22 else 'wall'
        tower.append({'p': [[round(p[0], 1), round(-p[1], 1)] for p in P], 'g': b['g'], 'e': b['e'], 'k': k}); continue
    if -100 < x < 100 and -90 < y < 80 and b['s'] == 'gable':   # (the ranges inside the walls: brick, or stone, not a street's)
        b['wc'] = [205, 188, 152] if tuple(b['wc']) == (255, 253, 208) else [122, 74, 58] if x > 45 else [150, 118, 92]
    keep.append(b)
if not tower: sys.exit('nothing to move: the tile has been done')
d['buildings'] = keep; json.dump(d, open(T, 'w'), separators=(',', ':'))
os.makedirs(W + 'landmarks', exist_ok=True); json.dump({'credit': 'Outlines © OpenStreetMap contributors', 'lon': LO, 'lat': LA, 'parts': tower}, open(W + 'landmarks/tower-of-london.json', 'w'), separators=(',', ':'))
F = W + 'bridges/london.json'; j = json.load(open(F))
for b in j['bridges']:
    if b['name'] == 'Tower Bridge': b['cables'] = []; b['depth'] = 1.2
    if b['name'] == 'London Bridge':   # (its crown 8.9 m clear, its roadway over that; it falls away a little to the banks)
        b['piers'] = []; b['depth'] = 1.2; n = len(b['pts'])
        for i, p in enumerate(b['pts']):
            if p[2] is None: continue
            m = math.dist((p[0] * KX, p[1] * KY), (-0.0877095 * KX, 51.507928 * KY)); p[2] = round(11.6 - 1.6 * min(1, m / 131) ** 2 if m < 131 else max(5, 10 - (m - 131) * 0.12), 2)
json.dump(j, open(F, 'w'), separators=(',', ':'))
from collections import Counter
print('Tower:', len(tower), Counter(t['k'] for t in tower), '· Tower Bridge parts out:', bridge)
