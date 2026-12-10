# The San Francisco Bay cutaway as a 16 x 9 in landscape poster: bay-cutaway-render-16x9.jpg (4800 x 2700, from
# bay-cutaway.html with work/bay-Q-16x9.txt: the 24 x 18's view, the frame lowered a little) full bleed. The close-ups
# in the sky, the labels over the picture, the title and notes on a base at the foot. Units as on the 24 x 18's page
# (a unit 2/3 mm), so its text prints the same size.
#   python3 compose_bay_cutaway_16x9.py bay-cutaway-labels-16x9.json > bay-cutaway-page-16x9.html
# then headless Chrome --print-to-pdf (the page sets @page 16in 9in).
# SIZE=12x6.75: the same page at 12 x 6.75 in (everything 3/4 size), the small text under the title, the notes and the
# credits 1.2 x larger in units (so 0.9 of the 16 x 9's printed size), the notes reflowed.
import json, sys, math, textwrap, os
SIZE = os.environ.get('SIZE', '16x9')
PW, PH = {'16x9': ('16in', '9in'), '12x6.75': ('12in', '6.75in')}[SIZE]
B = 1.2 if SIZE == '12x6.75' else 1.0   # (the small text's boost)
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
HS, SS = 6.2, 6.0   # (a label's heading and the lines under it: the 24 x 18's)
def label(target, tx, ty, head, sub=(), anchor='start', dot=True):
    tw = len(head) * HS * 0.52
    hx0 = tx - tw if anchor == 'end' else tx
    if dot:
        x0, y0 = at(target)
        ex, ey = (hx0 + tw + 2, ty - 2) if x0 > hx0 + tw else (hx0 - 2, ty - 2) if x0 < hx0 else (x0, ty + (2.5 if ty > y0 else -HS - 1) if ty < y0 else ty - HS - 1)
        if hx0 <= x0 <= hx0 + tw and ty < y0: ey = ty + 7.4 * len(sub) + 2.5   # (a target under the label: the leader from under its last line)
        o.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="#f4f1ea" stroke-width="0.45" stroke-opacity="0.9"/>')
        o.append(f'<circle cx="{x0:.1f}" cy="{y0:.1f}" r="1.3" fill="#f4f1ea" stroke="#0b1016" stroke-width="0.3"/>')
    text(tx, ty, head, HS, weight=700, anchor=anchor)
    for i, s in enumerate(sub): text(tx, ty + 7.4 + i * 6.6, s, SS * 0.77, col='#e6dfcf', anchor=anchor)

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
    bw = max(len(t0) * 5.6 * 0.58, len(t1) * 4.6 * 0.52) + 6; ty = cy - cr - 10
    o.append(f'<rect x="{cx - bw / 2:.1f}" y="{ty - 6.3:.1f}" width="{bw:.1f}" height="14.6" rx="2" fill="#0b1016" fill-opacity="0.42"/>')
    text(cx, ty, t0, 5.6, weight=700, anchor='middle', hw=0); text(cx, ty + 6.2, t1, 4.6, col='#e6dfcf', anchor='middle', hw=0)
CR = 33
closeup('bay-cutaway-inset-tug.jpg', 285, 66, CR, LB['tug'][0], 6, [('Closer: Rachael Allen at the ship’s quarter', 1), ('her skeg forward, her two Z-drives aft, 19½ ft down', 0)])
closeup('bay-cutaway-inset.jpg', 480, 66, CR, LB['lead'][0], 7, [('Closer: the train’s leading cars', 1), ('BART’s Fleet of the Future, in the tube’s northern bore', 0)])

# ── the sky and the skyline ──
label(LB['jet'][0], 76, 32, 'A Boeing 777 coming down the bay for SFO', ['3,600 ft up, 3 miles off: as small as it would look'])
label(LB['tower'][0], 60, 90, 'The Bay Bridge’s west spans, 1936', ['steel towers about 520 ft (158 m) over the water,', 'two decks of traffic in its truss'])
label(LB['salesforce'][0], 392, 104, 'Salesforce Tower, 2018', ['1,070 ft (326 m), the city’s tallest'])
label(LB['pyramid'][0], W - SAFE, 104, 'The Transamerica Pyramid, 1972', ['853 ft (260 m), by William Pereira'], 'end')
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
label(L4[0], 330, 203, 'Young Bay Mud', ['soft, under 10,000 years old: the tube’s trench was dug in it'])
label(L4[1], 330, 220, 'Old Bay Clay', ['stiff: an earlier, deeper bay’s, about 100,000 years old'])
label(L4[2], 330, 237, 'The Alameda Formation', ['sands and clays'])
label([0.46, 0.75], 330, 255, 'The Franciscan Complex', ['the bedrock, a mélange: blocks of sandstone, greenstone, chert and serpentinite', 'in sheared shale; its depth drawn approximate'])

# ── the title and the notes, on a base at the foot ──
BT = 276
o.append(f'<rect x="0" y="{BT}" width="{W}" height="{H - BT}" fill="#0b0a08"/><rect x="0" y="{BT - 1}" width="{W}" height="1" fill="#d9a55b" fill-opacity="0.85"/>')
text(SAFE, BT + 22, 'Over and Under the San Francisco Bay', 16.5, weight=700, hw=0, ls=0.4)
text(SAFE + 0.5, BT + 32, 'The Transbay Tube, a ship bound for Oakland and the Bay Bridge, all to one scale', 5.6, col='#e3cfa0', hw=0)
o.append(f'<rect x="{SAFE + 0.5}" y="{BT + 35}" width="56" height="0.7" fill="#d9a55b"/>')
DESC = ('Seen from just above the water, 300 yards north of the tube, looking south-west to San Francisco on a June morning. The bay '
        'is cut away along the tube’s line; everything else is where it would be and as big as it would look, through one lens.')
DY0, DDY = (41.5, 5.0) if B == 1 else (40.5, 5.2)
for i, l in enumerate(textwrap.wrap(DESC, 124 if B == 1 else 128)): text(SAFE + 0.5, BT + DY0 + i * DDY, l, 3.7 * B, col='#d8d2c4', hw=0)
NX = 368
NOTES = ('True: the bay floor and the shores (NOAA NCEI topobathy); the tube’s route and length (OpenStreetMap); the bridge’s line, towers and '
         'cables (OpenStreetMap, NOAA charts); the city’s buildings and their heights (OpenStreetMap; USGS lidar); the named towers’ glass and frames '
         '(photographs); the layers under the bay as the USGS describes them. Drawn approximate: their thicknesses and the bedrock’s depth; the other '
         'buildings’ faces (by kind, not each one’s own); the tube’s depth between BART’s figures; the water far clearer than the bay’s. The ship, the '
         'train’s cars and the jet are models, not particular ones; the tug is Foss’s Rachael Allen (2021), from her published figures and photographs.')
text(NX, BT + 10, 'ABOUT THIS PICTURE', 3.8 * B, weight=700, hw=0, ls=0.6)
y = BT + 10 + 5.0 * B
for l in textwrap.wrap(NOTES, round(120 / B * (W - SAFE - NX) / (W - SAFE - 368))): text(NX, y, l, 3.15 * B, col='#cfc8b8', hw=0); y += 4.0 * B
y += 1.2
CRED = 'Edgar Gilchrist · a byproduct of the Ted’s Birdseye project, built with Claude Code (Anthropic) · © OpenStreetMap contributors (ODbL) · NOAA NCEI · USGS 3DEP · USDA NAIP'
if B == 1:
    text(NX, y, CRED, 2.8, col='#a59f92', hw=0); y += 3.6
else:   # (no room under the bigger notes: the credits go under the title's lines, at left)
    y -= 1.2 + 4.0 * B - 3.6   # (y is then the last notes line's baseline + 3.6, as the 16 x 9's check expects)
    cy = BT + DY0 + DDY + 4.3
    text(SAFE + 0.5, cy, CRED, 2.8 * B, col='#a59f92', hw=0)
    assert cy + 3.6 < H - SAFE + 6, cy
assert y < H - SAFE + 6, y

print(f'''<!doctype html><html><head><meta charset="utf-8"><style>@page {{ size: {PW} {PH}; margin: 0 }} html,body {{ margin: 0; padding: 0 }}
.p {{ position: relative; width: {PW}; height: {PH}; overflow: hidden }} .p img, .p svg {{ position: absolute; left: 0; top: 0; width: {PW}; height: {PH} }}</style></head>
<body><div class="p"><img src="{IMG}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{''.join(o)}</svg></div></body></html>''')
