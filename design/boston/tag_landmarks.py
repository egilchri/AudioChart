#!/usr/bin/env python3
"""Boston's landmarks modelled by hand (www/js/bostonlandmarks3d.js): run after design/buildings/build_buildings.py or
add_missing.py, which rewrite the tiles. Marks each one's plain block lm 'by': not drawn, still there for the roofs a drone or a
walker keeps off. Writes the models' places, and the State House's outlines in its own frame (x along ang, z to its right), to
www/data/landmarks/boston.json. Takes OpenStreetMap's answer to a query for those ways, `out geom`, saved as JSON.
python3 design/boston/tag_landmarks.py osm.json"""
import json, math, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../www/data'); KY = 111120
ways = {e['id']: e for e in json.load(open(sys.argv[1]))['elements'] if e['type'] == 'way'}
def frame(way, lon, lat, ang):
    a, KX, out = math.radians(ang), 111320 * math.cos(math.radians(lat)), []
    for p in ways[way]['geometry'][:-1]: e, n = (p['lon'] - lon) * KX, (p['lat'] - lat) * KY; out.append([round(e * math.cos(a) + n * math.sin(a), 1), round(e * math.sin(a) - n * math.cos(a), 1)])
    return out
def hide(f, name, e):   # (e: the height a drone keeps off)
    p = os.path.join(R, 'buildings', f); d = json.load(open(p)); r = [b for b in d['buildings'] if b.get('n') == name]; assert len(r) == 1, (name, len(r))
    r[0].update(lm='by', e=e, r=e); json.dump(d, open(p, 'w'), separators=(',', ':')); return r[0]
def block(f, lon, lat, e):   # a plain block with no name of its own, by where it stands
    p = os.path.join(R, 'buildings', f); d = json.load(open(p)); r = [b for b in d['buildings'] if math.hypot(sum(q[0] for q in b['p']) / len(b['p']) - lon, sum(q[1] for q in b['p']) / len(b['p']) - lat) < 3e-5]; assert len(r) == 1, (lon, lat, len(r))
    r[0].update(lm='by', e=e, r=e); json.dump(d, open(p, 'w'), separators=(',', ':'))
SH = (-71.0636865, 42.3581719, 9.2)
hide('bos-downtown.json', 'Massachusetts State House', 30.3); g = hide('bos-downtown.json', 'Custom House Tower', 132)['g']; hide('bos-charlestown.json', 'USS Constitution', 9)
HK, FW = (-71.0750689, 42.349283, 136.4), (-71.09713, 42.346458, 0)
hk = hide('bos-back-bay.json', '200 Clarendon', 243.7)['g']; on = hide('bos-downtown.json', 'Old North Church', 29)['g']; hide('bos-fenway.json', 'Fenway Park', 17)
for q in ((-71.074943, 42.361669), (-71.074993, 42.361307), (-71.075882, 42.361375), (-71.07583, 42.361736)): block('bos-back-bay.json', *q, 27.9)   # (the Longfellow's towers, then her ends' small ones)
for q in ((-71.072097, 42.361083), (-71.072047, 42.361452), (-71.078778, 42.361592), (-71.078726, 42.36196)): block('bos-back-bay.json', *q, 8)
fw = lambda **k: {n: frame(w, *FW) for n, w in k.items()}
out = [dict(id='statehouse', name='Massachusetts State House', lon=SH[0], lat=SH[1], ang=SH[2], g=29.8, y=54, p=dict(annex=frame(822603180, *SH), west=frame(240316612, *SH), east=frame(240316624, *SH))),
       dict(id='customhouse', name='Custom House Tower', lon=-71.0535733, lat=42.3590468, ang=14.7, g=g, y=158),
       dict(id='constitution', name='USS Constitution', lon=-71.056545, lat=42.372445, ang=-32.8, g=0, y=60, reach=9000),
       dict(id='hancock', name='John Hancock Tower', lon=HK[0], lat=HK[1], ang=HK[2], g=hk, y=266, p=dict(tower=frame(29623484, *HK), low=frame(236608503, *HK))),
       dict(id='oldnorth', name='Old North Church', lon=-71.0544308, lat=42.3663108, ang=149.5, g=on, y=57),
       dict(id='longfellow', name='Longfellow Bridge', lon=-71.0793, lat=42.36185, ang=-5.713, g=0, y=36, at=322),
       dict(id='fenway', name='Fenway Park', lon=FW[0], lat=FW[1], ang=0, g=0, y=50, p={**fw(press=813683143, roof3=813683142, roof1=813683144, lfdeck=813683149, lfdeck2=813739687, farm=813683147, club=813683148, rfbox=813710192, stairs=814442744, grass=813683133, infield=813683131), 'west': [[-76, -73], [-114, -71], [-136, -44], [-138, -38], [-118, 15], [-93, 82]]})]
json.dump(out, open(os.path.join(R, 'landmarks/boston.json'), 'w'), separators=(',', ':')); print(len(out), 'landmarks')
