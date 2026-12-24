# San Francisco's shore, for the helicopter's tours: run after design/buildings/build_buildings.py and tag_landmarks.py.
#   python3 design/sf/tag_shore.py
# 1. Takes the plain blocks out from under the landmarks of www/js/sfshore3d.js (lm 'by', as tag_landmarks.py).
# 2. Downtown's towers in glass, stone and granite (design/buildings/tower_palette.py): they had the Victorians' yellows, greens
#    and pinks. The best-known ones by name, as they are.
# 3. Heights the lidar got from the tower next door (published figures, or floors x 4 m), and flat tops for tall buildings that had
#    been given a gable.
import json, math, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '../../www/data/buildings')
load = lambda f: json.load(open(os.path.join(D, f)))
def save(f, d): json.dump(d, open(os.path.join(D, f), 'w'), separators=(',', ':'))
def mid(b): return sum(p[0] for p in b['p']) / len(b['p']), sum(p[1] for p in b['p']) / len(b['p'])
def near(b, lon, lat): x, y = mid(b); return math.hypot((x - lon) * 88000, (y - lat) * 111120)

TOWNS = {'sf-downtown.json': 35, 'sf-mission-bay.json': 35, 'sf-nob-hill.json': 40, 'sf-pacific-heights.json': 40}
LOW = {'Hobart Building': 87, 'Salesforce Transit Center': 24, 'Golden Gateway Garage': 11, 'Hallidie Building': 30, 'Crocker Galleria': 22, 'Aronson Building': 47, 'SFMOMA Garage': 28}
TERRA = [216, 205, 184]; GREY = [176, 178, 176]; WHITE = [214, 212, 204]
NAMED = {'555 California Street': ([112, 74, 66], 0), **{n: (TERRA, 0) for n in ('Hobart Building', 'Russ Building', 'Shell Building', 'Hunter-Dulin Building', '140 New Montgomery', 'Pacific Gas & Electric Building',
           'Mills Tower', 'Central Tower', 'Southern Pacific Building', 'Alexander Building', 'Aronson Building')}, **{f'Embarcadero Center {i}': (WHITE, 0) for i in (1, 2, 3, 4)},
         'One Rincon Hill': ([120, 146, 164], 1), 'Millennium Tower': ([138, 158, 170], 1), '181 Fremont Tower': ([132, 150, 162], 1), 'Salesforce Transit Center': ([226, 228, 226], 0)}
for f, tall in TOWNS.items():
    if not os.path.exists(os.path.join(D, f)): continue
    subprocess.run([sys.executable, os.path.join(H, '../buildings/tower_palette.py'), str(tall), os.path.join(D, f)], check=True)
    d = load(f)
    for b in d['buildings']:
        if b.get('lm'): continue
        n = b.get('n')
        if n in LOW: b['e'] = b['r'] = LOW[n]; b['s'] = 'flat'; b.pop('ax', None)
        if n in NAMED:
            b['wc'] = NAMED[n][0]; b['cw'] = 1
            if not NAMED[n][1]: b.pop('cw')
        if b['r'] > 35 and b['s'] == 'gable': b['s'] = 'flat'; b.pop('ax', None); b['e'] = b['r'] = round(min(b['r'], b['e'] + 6) if b['e'] > 0.6 * b['r'] else b['r'], 1)
    save(f, d)

def hide(f, test, want):
    if not os.path.exists(os.path.join(D, f)): return
    d = load(f); n = 0
    for b in d['buildings']:
        if test(b): b['lm'] = 'by'; n += 1
    print(f, n, 'blocks hidden'); assert n >= want, (f, n); save(f, d)
hide('alcatraz.json', lambda b: b.get('n') in ('Alcatraz Island Lighthouse', 'Water Tower'), 2)
# the Palace: its rotunda, colonnades and urns, not the long exhibition hall behind them
hide('sf-presidio.json', lambda b: near(b, -122.4484, 37.80291) < 125 and mid(b)[0] > -122.44885 and max(p[0] for p in b['p']) - min(p[0] for p in b['p']) < 0.0012, 3)
hide('sf-marina.json', lambda b: near(b, -122.4484, 37.80291) < 125 and mid(b)[0] < -122.4474 and b['e'] > 8, 0)
