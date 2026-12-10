# The San Francisco Bay cutaway as an 8 x 4.5 in print: the 16 x 9's picture and layout at half size, for a matted
# 8 x 10 frame. At half size the 16 x 9's text would print 3-4 pt, so here (units still the 16 x 9's 609.6 x 342.9):
# the labels' headings 1.2 x and their lines 1.25 x (about 7 and 6 pt printed), a few labels moved apart, and on the
# base a shorter description, shorter notes and a one-line credit (about 5 pt).
#   python3 compose_bay_cutaway_8x4.5.py bay-cutaway-labels-16x9.json > bay-cutaway-page-8x4.5.html
# then headless Chrome --print-to-pdf (the page sets @page 8in 4.5in) and sips -s format jpeg -Z 2400.
import json, sys, math, textwrap, os
PW, PH = '8in', '4.5in'
LB = json.load(open(sys.argv[1]))
IMG = 'bay-cutaway-render-16x9.jpg'
W, H = 609.6, 342.9
SAFE = 19.05   # (½ in kept clear on every side for a frame's lip)
F = "font-family=\"'Avenir Next','Helvetica Neue',Helvetica,Arial,sans-serif\""
o = []
def at(p): return p[0] * W, p[1] * H
def text(x, y, t, size, col='#f4f1ea', weight=400, anchor='start', halo='#0b1016', hw=1.1, ls=0):
    st = f' stroke="{halo}" stroke-opacity="0.55" stroke-width="{hw}" paint-order="stroke"' if hw else ''
    o.append(f'<text x="{x:.1f}" y="{y:.1f}" {F} font-size="{size}" font-weight="{weight}" fill="{col}" text-anchor="{anchor}" letter-spacing="{ls}"{st}>{t}</text>')
HS, SS = 7.4, 7.5   # (the 16 x 9's 6.2 and 6.0, x 1.2 and x 1.25)
def label(target, tx, ty, head, sub=(), anchor='start', dot=True):
    tw = len(head) * HS * 0.52
    hx0 = tx - tw if anchor == 'end' else tx
    if dot:
        x0, y0 = at(target)
        ex, ey = (hx0 + tw + 2, ty - 2) if x0 > hx0 + tw else (hx0 - 2, ty - 2) if x0 < hx0 else (x0, ty + (2.5 if ty > y0 else -HS - 1) if ty < y0 else ty - HS - 1)
        if hx0 <= x0 <= hx0 + tw and ty < y0: ey = ty + 7.8 * len(sub) + 2.5   # (a target under the label: the leader from under its last line)
        o.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="#f4f1ea" stroke-width="0.45" stroke-opacity="0.9"/>')
        o.append(f'<circle cx="{x0:.1f}" cy="{y0:.1f}" r="1.3" fill="#f4f1ea" stroke="#0b1016" stroke-width="0.3"/>')
    text(tx, ty, head, HS, weight=700, anchor=anchor)
    for i, s in enumerate(sub): text(tx, ty + 7.8 + i * 7.4, s, SS * 0.77, col='#e6dfcf', anchor=anchor)

# ── the close-ups in the sky: each a circle, a ring round its subject and a line between, its caption over it ──
def closeup(img, cx, cy, cr, target, lr, cap):
    lx, ly = at(target); dx, dy = cx - lx, cy - ly; d = math.hypot(dx, dy); ux, uy = dx / d, dy / d
    o.append(f'<line x1="{lx + ux * lr:.1f}" y1="{ly + uy * lr:.1f}" x2="{cx - ux * cr:.1f}" y2="{cy - uy * cr:.1f}" stroke="#f4f1ea" stroke-width="0.6" stroke-opacity="0.9"/>')
    o.append(f'<circle cx="{lx:.1f}" cy="{ly:.1f}" r="{lr}" fill="none" stroke="#f4f1ea" stroke-width="0.8"/>')
    cid = img.split('.')[0]
    o.append(f'<defs><clipPath id="{cid}"><circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr:.1f}"/></clipPath></defs>')
    o.append(f'<image href="{img}" x="{cx - cr:.1f}" y="{cy - cr:.1f}" width="{2 * cr:.1f}" height="{2 * cr:.1f}" clip-path="url(#{cid})" preserveAspectRatio="xMidYMid slice"/>')
    o.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr:.1f}" fill="none" stroke="#f4f1ea" stroke-width="1.4"/><circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr + 1.4:.1f}" fill="none" stroke="#0b1016" stroke-opacity="0.35" stroke-width="1"/>')
    (t0, _), (t1, _) = cap
    bw = max(len(t0) * 7.0 * 0.58, len(t1) * 5.8 * 0.52) + 6; ty = cy - cr - 12
    o.append(f'<rect x="{cx - bw / 2:.1f}" y="{ty - 7.6:.1f}" width="{bw:.1f}" height="17.6" rx="2" fill="#0b1016" fill-opacity="0.42"/>')
    text(cx, ty, t0, 7.0, weight=700, anchor='middle', hw=0); text(cx, ty + 7.6, t1, 5.8, col='#e6dfcf', anchor='middle', hw=0)
CR = 33
closeup('bay-cutaway-inset-tug.jpg', 285, 66, CR, LB['tug'][0], 6, [('Closer: Rachael Allen at the ship’s quarter', 1), ('her skeg forward, her two Z-drives aft, 19½ ft down', 0)])
closeup('bay-cutaway-inset.jpg', 480, 66, CR, LB['lead'][0], 7, [('Closer: the train’s leading cars', 1), ('BART’s Fleet of the Future, in the tube’s northern bore', 0)])

# ── the sky and the skyline ──
label(LB['jet'][0], 40, 44, 'A Boeing 777 coming down the bay for SFO', ['3,600 ft up, 3 miles off: as small as it would look'])
label(LB['tower'][0], 60, 90, 'The Bay Bridge’s west spans, 1936', ['steel towers about 520 ft (158 m) over the water,', 'two decks of traffic in its truss'])
label(LB['salesforce'][0], 388, 128, 'Salesforce Tower, 2018', ['1,070 ft (326 m), the city’s tallest'])
label(LB['pyramid'][0], W - SAFE, 110, 'The Transamerica Pyramid, 1972', ['853 ft (260 m), by William Pereira'], 'end')
# ── the water ──
sx = LB['ship'][0][0]
label([sx - 0.06, LB['ship'][1][1] - 0.012], SAFE, 158, 'A container ship bound for Oakland', ['860 ft (262 m) long, her keel 38 ft (11.5 m) down'])
label(LB['tug'][0], SAFE, 180, 'Rachael Allen, a Foss ship-assist tug', ['104 ft (31.6 m), at the ship’s quarter'])
label([0, 0], W - SAFE, 176, 'San Francisco Bay', ['89 ft (27 m) deep here'], 'end', dot=False)
label(LB['ferry'][0], W - SAFE, 196, 'The Ferry Building, 1898', ['its clock tower 245 ft (75 m)'], 'end')
# ── under it ──
label(LB['tubeTop'][0], SAFE, 236, 'The Transbay Tube', ['its floor 126 ft (38 m) under the surface here'])
label(LB['train'][0], SAFE, 256, 'A ten-car BART train, bound for Embarcadero', ['about 700 ft (213 m) long, in the northern bore'])
L4 = LB['layers']
label(L4[0], 330, 200, 'Young Bay Mud', ['soft, under 10,000 years old: the tube’s trench was dug in it'])
label(L4[1], 330, 218, 'Old Bay Clay', ['stiff: an earlier, deeper bay’s, about 100,000 years old'])
label(L4[2], 330, 236, 'The Alameda Formation', ['sands and clays'])
label([0.46, 0.75], 330, 254, 'The Franciscan Complex', ['the bedrock, a mélange: blocks of sandstone, greenstone, chert and serpentinite', 'in sheared shale; its depth drawn approximate'])

# ── the title and the notes, on a base at the foot ──
BT = 276
o.append(f'<rect x="0" y="{BT}" width="{W}" height="{H - BT}" fill="#0b0a08"/><rect x="0" y="{BT - 1}" width="{W}" height="1" fill="#d9a55b" fill-opacity="0.85"/>')
text(SAFE, BT + 20, 'Over and Under the San Francisco Bay', 16.5, weight=700, hw=0, ls=0.4)
text(SAFE + 0.5, BT + 28.8, 'The Transbay Tube, a ship bound for Oakland and the Bay Bridge, all to one scale', 6.4, col='#e3cfa0', hw=0)
o.append(f'<rect x="{SAFE + 0.5}" y="{BT + 31.8}" width="56" height="0.7" fill="#d9a55b"/>')
DESC = ('Seen from just above the water, 300 yards north of the tube, looking south-west to San Francisco. The bay is cut away '
        'along the tube’s line; everything else is where it would be and as big as it would look.')
for i, l in enumerate(textwrap.wrap(DESC, 118)): text(SAFE + 0.5, BT + 38.3 + i * 6.0, l, 5.3, col='#d8d2c4', hw=0)
text(SAFE + 0.5, BT + 50.6, 'Edgar Gilchrist · built with Claude Code (Anthropic) · © OpenStreetMap contributors (ODbL) · NOAA NCEI · USGS 3DEP · USDA NAIP', 4.6, col='#a59f92', hw=0)
NX = 372
NOTES = ('True: the bay floor and shores (NOAA); the tube’s route, the bridge and the city’s buildings and heights (OpenStreetMap, '
         'USGS lidar). Drawn approximate: the layers’ thicknesses, the bedrock’s depth, most buildings’ faces, the water’s clearness. '
         'The ship, the train and the jet are models; the tug is Foss’s Rachael Allen.')
text(NX, BT + 10, 'ABOUT THIS PICTURE', 5.0, weight=700, hw=0, ls=0.6)
y = BT + 17
for l in textwrap.wrap(NOTES, 84): text(NX, y, l, 5.0, col='#cfc8b8', hw=0); y += 6.2
assert y - 6.2 < H - SAFE + 2.4, y

if os.environ.get('MAT'):   # (MAT=1: the print centred on a 10 x 8 in sheet, a printed mat round it, for any plain 8 x 10 frame)
    print(f'''<!doctype html><html><head><meta charset="utf-8"><style>@page {{ size: 10in 8in; margin: 0 }} html,body {{ margin: 0; padding: 0 }}
.m {{ position: relative; width: 10in; height: 8in; overflow: hidden; background: #f2eee5 }}
.p {{ position: absolute; left: 1in; top: 1.75in; width: {PW}; height: {PH}; overflow: hidden; box-shadow: 0 0 0 0.02in #b9b2a3 }} .p img, .p svg {{ position: absolute; left: 0; top: 0; width: {PW}; height: {PH} }}</style></head>
<body><div class="m"><div class="p"><img src="{IMG}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{''.join(o)}</svg></div></div></body></html>''')
    sys.exit()
print(f'''<!doctype html><html><head><meta charset="utf-8"><style>@page {{ size: {PW} {PH}; margin: 0 }} html,body {{ margin: 0; padding: 0 }}
.p {{ position: relative; width: {PW}; height: {PH}; overflow: hidden }} .p img, .p svg {{ position: absolute; left: 0; top: 0; width: {PW}; height: {PH} }}</style></head>
<body><div class="p"><img src="{IMG}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{''.join(o)}</svg></div></body></html>''')
