#!/usr/bin/env python3
"""New York's landmarks modelled by hand (www/js/nyclandmarks3d.js): run after design/buildings/build_buildings.py, which rewrites
the tiles, and before tower_walls.py. Marks each one's plain block lm 'by': not drawn, still there for the roofs a drone or a
walker keeps off; and lays the United Nations' campus, a single outline 150 m tall, down to its Conference Building's height.
Writes the models' places and outlines, each in its own frame, to www/data/landmarks/new-york.json.   python3 design/nyc/tag_landmarks.py"""
import json, math, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../www/data'); KY = 111132
def load(f): return json.load(open(os.path.join(R, 'buildings', f)))
def save(f, d): json.dump(d, open(os.path.join(R, 'buildings', f), 'w'), separators=(',', ':'))
def one(L, n): r = [b for b in L if b.get('n') == n and not b.get('st')]; assert len(r) == 1, (n, len(r)); return r[0]
def frame(P, lon, lat, ang):   # an outline in the model's frame: x along ang, z to its right
    a, KX = math.radians(ang), 111320 * math.cos(math.radians(lat)); out = []
    for p in P: e, n = (p[0] - lon) * KX, (p[1] - lat) * KY; out.append([round(e * math.cos(a) + n * math.sin(a), 2), round(e * math.sin(a) - n * math.cos(a), 2)])
    return out
out = []
f = 'nyc-midtown.json'; d = load(f); L = d['buildings']
s = one(L, 'USS Intrepid'); lon, lat, ang = -74.0008058, 40.7647547, -25.6
out.append(dict(id='intrepid', name='USS Intrepid', lon=lon, lat=lat, ang=ang, g=0, y=62, reach=9000, p=frame(s['p'], lon, lat, ang)))
hid = 0
for b in L:
    x, z = frame([[sum(p[0] for p in b['p']) / len(b['p']), sum(p[1] for p in b['p']) / len(b['p'])]], lon, lat, ang)[0]
    if b.get('n') in ('USS Intrepid', 'USS Growler') or (b.get('n') == 'Space Shuttle Pavilion') or (abs(x) < 138 and -24 < z < 30 and b.get('n') != 'Intrepid Museum'): b['lm'] = 'by'; hid += 1
s.update(e=16.6, r=16.6); one(L, 'Space Shuttle Pavilion').update(e=31, r=31); save(f, d); print('Intrepid: blocks not drawn', hid)
f = 'nyc-chelsea-village.json'; d = load(f); L = d['buildings']
b = one(L, 'Empire State Building'); b.update(lm='by', e=320, r=320); out.append(dict(id='esb', name='Empire State Building', lon=-73.985659, lat=40.748443, ang=-29.05, g=b['g'], y=452))
b = one(L, 'Chrysler Building'); b.update(lm='by', e=208, r=208); lon, lat = -73.975356, 40.751627; out.append(dict(id='chrysler', name='Chrysler Building', lon=lon, lat=lat, ang=-29, g=b['g'], y=328, p=frame(b['p'], lon, lat, -29)))
b = one(L, 'United Nations Headquarters'); b.update(e=11, r=11); KX = 111320 * math.cos(math.radians(40.7496)); x, y = -73.967707, 40.749626
G = [(-4.1, 116.7), (56.5, 83.6), (49.4, 75.2), (34.4, 57.6), (23.5, 42.5), (12.7, 25.7), (8.5, 18.3), (-8.7, -13.5), (-52.0, 10.4), (-41.6, 28.8), (-31.2, 48.7), (-24.4, 62.6), (-17.3, 79.7), (-11.3, 95.5)]   # (the General Assembly's part of that outline: metres east and north of its middle)
lon, lat, ang = x - 2 / KX, y + 52 / KY, 61.2
out.append(dict(id='un', name='United Nations', lon=round(lon, 6), lat=round(lat, 6), ang=ang, g=b['g'], y=40, reach=9000, p=frame([(x + e / KX, y + n / KY) for e, n in G], lon, lat, ang))); save(f, d)
f = 'nyc-lower-manhattan.json'; d = load(f); b = one(d['buildings'], 'One World Trade Center'); b.update(lm='by', e=417, r=417); save(f, d)
out.append(dict(id='wtc', name='One World Trade Center', lon=-74.013189, lat=40.713, ang=17.5, g=b['g'], y=550))
f = 'liberty-ellis.json'; d = load(f); L = d['buildings']   # (v1356)
b = one(L, 'Statue of Liberty'); b.update(lm='by', e=8.7, r=8.7); lon, lat, ang = -74.04452, 40.68926, -57.5
out.append(dict(id='liberty', name='Statue of Liberty', lon=lon, lat=lat, ang=ang, g=b['g'], y=103, p=frame(b['p'], lon, lat, ang)))
b = one(L, 'Ellis Island Immigration Museum'); b['lm'] = 'by'; out.append(dict(id='ellis', name='Ellis Island', lon=-74.03944, lat=40.6991, ang=-43, g=b['g'], y=50, reach=9000))
for b in L:   # (the rest of Ellis Island: brick under terracotta tile, as in the State's aerial photograph; its lidar roofs were read near black)
    if any(k in (b.get('n') or '') for k in ('Ward', 'Hospital', 'Staff House', 'Laboratory', 'Mortuary', 'Kitchen', 'Recreation Building', 'Powerhouse', 'Ferry Building')): b['rc'] = [172, 96, 72]; b['wc'] = [170, 104, 84]
save(f, d)
f = 'nyc-harlem.json'; d = load(f)   # (Riverside Church, v1356: tower and nave are one outline in the city's buildings, unnamed)
lon, lat, ang = -73.963172, 40.811778, 60.4; b = [b for b in d['buildings'] if (b['r'] > 90 or b.get('lm')) and all(abs(v) < 80 for v in frame(b['p'][:1], lon, lat, ang)[0])]; assert len(b) == 1, len(b)
b = b[0]; b.update(lm='by', e=36, r=36); save(f, d); out.append(dict(id='riverside', name='Riverside Church', lon=lon, lat=lat, ang=ang, g=b['g'], y=120))
os.makedirs(os.path.join(R, 'landmarks'), exist_ok=True); json.dump(out, open(os.path.join(R, 'landmarks/new-york.json'), 'w'), separators=(',', ':')); print(len(out), 'landmarks')
