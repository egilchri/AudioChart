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
SH = (-71.0636865, 42.3581719, 9.2)
hide('bos-downtown.json', 'Massachusetts State House', 30.3); g = hide('bos-downtown.json', 'Custom House Tower', 132)['g']; hide('bos-charlestown.json', 'USS Constitution', 9)
out = [dict(id='statehouse', name='Massachusetts State House', lon=SH[0], lat=SH[1], ang=SH[2], g=29.8, y=54, p=dict(annex=frame(822603180, *SH), west=frame(240316612, *SH), east=frame(240316624, *SH))),
       dict(id='customhouse', name='Custom House Tower', lon=-71.0535733, lat=42.3590468, ang=14.7, g=g, y=158),
       dict(id='constitution', name='USS Constitution', lon=-71.056545, lat=42.372445, ang=-32.8, g=0, y=60, reach=9000)]
json.dump(out, open(os.path.join(R, 'landmarks/boston.json'), 'w'), separators=(',', ':')); print(len(out), 'landmarks')
