# The London Eye (v1331) is a model of its own (www/js/londoneye3d.js), so OpenStreetMap's parts of it (the rim in stepped
# slabs, the legs, the platforms) come out of the Westminster tile. Run after build_osm_buildings.py and build_moored.py.
import json, math, os
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../www/data/buildings/ldn-westminster.json')
LON, LAT, BRG = -0.119677, 51.503342, math.radians(7.3)   # its middle, and the way its rim runs
d = json.load(open(F)); keep = []; gone = 0
for b in d['buildings']:
    e = sum(p[0] for p in b['p']) / len(b['p']); n = sum(p[1] for p in b['p']) / len(b['p'])
    x, y = (e - LON) * 111320 * math.cos(math.radians(LAT)), (n - LAT) * 111260
    s, w = x * math.sin(BRG) + y * math.cos(BRG), x * math.cos(BRG) - y * math.sin(BRG)   # along the rim, and inland of it
    rim = abs(s) < 70 and abs(w) < 9.5 and (b.get('mh') or b.get('nw')); leg = b['wc'] == [236, 234, 228] and abs(s) < 16 and 5 < w < 42
    deck = abs(s) < 32 and 9 < w < 14 and b['r'] < 5 and b.get('nw')
    if rim or leg or deck: gone += 1
    else: keep.append(b)
d['buildings'] = keep; json.dump(d, open(F, 'w'), separators=(',', ':')); print('taken out:', gone, 'left:', len(keep))
