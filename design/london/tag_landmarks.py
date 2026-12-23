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
