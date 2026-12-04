# The cutaway poster's page: bay-cutaway-render.jpg (10800 x 7200, from bay-cutaway.html, 36 tiles joined) full bleed,
# its title, labels and notes over it. 36 x 24 in landscape.
#   python3 compose_bay_cutaway.py labels.json > bay-cutaway.html.page   (labels.json: window.labelPts() from the page)
# then headless Chrome --print-to-pdf (the page sets @page 36in 24in).
import json, sys
LB = json.load(open(sys.argv[1]))
import os
SIZEK = os.environ.get('SIZE', '36x24')   # (36x24; 24x16: the same shape, smaller; 24x18: a taller render, the scene shifted down by DY)
H0 = 609.6
W, H = 914.4, (685.8 if SIZEK == '24x18' else H0)
IMG = os.environ.get('IMG', 'bay-cutaway-render.jpg')
DY = (H - H0) * float(os.environ.get('HV', 1.12)) / 2   # (the lens's rising front HV = 1 + 2 * shift: where the scene sits in a taller frame)
SAFE = 19.05 if SIZEK == '24x18' else 0   # (½ in kept clear on every side for a frame's lip: the labels, captions and notes inside it)
F = "font-family=\"'Avenir Next','Helvetica Neue',Helvetica,Arial,sans-serif\""
def at(p): return p[0] * W, p[1] * H
o = []
import os, textwrap
SMALL = SIZEK in ('24x16', '24x18')   # (SIZE=24x16: the 24 x 16 in print, its small text 30% larger, the notes reflowed)
ST = 1.3 if SMALL else 1.0
PW, PH = {'24x16': ('24in', '16in'), '24x18': ('24in', '18in')}.get(SIZEK, ('36in', '24in'))
def text(x, y, t, size, col='#f4f1ea', weight=400, anchor='start', halo='#0b1016', hw=1.1, ls=0):
    size = round(size * ST, 2) if size < 6 else size
    o.append(f'<text x="{x:.1f}" y="{y:.1f}" {F} font-size="{size}" font-weight="{weight}" fill="{col}" text-anchor="{anchor}" letter-spacing="{ls}" stroke="{halo}" stroke-opacity="0.55" stroke-width="{hw}" paint-order="stroke">{t}</text>')
def label(target, tx, ty, head, sub=(), anchor='start', dot=True):
    if os.environ.get('NOLABELS'): return   # (NOLABELS=1: the picture with its close-ups, title and notes, no labels)
    x0, y0 = at(target); ty += DY
    if SAFE:   # (inside the frame's lip)
        wm = max([len(head) * 6.2 * 0.52] + [len(t) * 4.6 * ST * 0.5 for t in sub])
        tx = max(min(tx, W - SAFE), SAFE + wm) if anchor == 'end' else max(SAFE, min(tx, W - SAFE - wm))
    tw = len(head) * 6.2 * 0.52   # (the heading's width, near enough)
    ex, ey = (tx + tw + 2, ty - 2) if x0 > tx + tw else (tx, ty + (2 if ty > y0 else -8))   # (the leader meets the heading's end when its target is off to the right)
    o.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="#f4f1ea" stroke-width="0.45" stroke-opacity="0.9"/>')
    if dot: o.append(f'<circle cx="{x0:.1f}" cy="{y0:.1f}" r="1.3" fill="#f4f1ea" stroke="#0b1016" stroke-width="0.3"/>')
    text(tx, ty, head, 6.2, weight=700, anchor=anchor)
    for i, s in enumerate(sub): text(tx, ty + 6.6 * (1 + (ST - 1) * 0.6) + i * 5.4 * ST, s, 4.6, col='#e6dfcf', anchor=anchor)

# ── the sky ──
label(LB['jet'][0], 200, 60, 'A Boeing 777 coming down the bay for SFO', ['about 3,600 ft up and 3 miles off: as small as it would look'])
label(LB['tower'][0], 40, 118, 'The Bay Bridge’s west spans, 1936', ['steel towers about 520 ft (158 m) over the water;', 'two decks of traffic in its truss'], 'start')
# ── the water ──
sx, sy = LB['ship'][0]
label([sx - 0.12, LB['ship'][1][1] - 0.01], 30, 405, 'A container ship bound for Oakland', ['860 ft (262 m) long, her keel 38 ft (11.5 m) down'])
label([0.70, LB['surface'][0][1] + 0.05], 700, 420, 'San Francisco Bay', ['89 ft (27 m) deep here'], 'start', dot=False)
if LB.get('salesforce') and 0 < LB['salesforce'][0][0] < 1: label(LB['salesforce'][0], W * 0.585, 0.405 * H - DY, 'Salesforce Tower, 2018', ['1,070 ft (326 m), the city’s tallest'], 'end')
if LB.get('pyramid') and 0 < LB['pyramid'][0][0] < 1: label(LB['pyramid'][0], W * 0.895, 0.415 * H - DY, 'The Transamerica Pyramid, 1972', ['853 ft (260 m), by William Pereira'], 'end')
if LB.get('ferry') and 0 < LB['ferry'][0][0] < 1: label(LB['ferry'][0], W * 0.97, 0.62 * H - DY, 'The Ferry Building, 1898', ['its clock tower 245 ft (75 m)'], 'end')
if LB.get('tug'): label(LB['tug'][0], 300, 372, 'Rachael Allen, a Foss Maritime ship-assist tug', ['104 ft (31.6 m), two Z-drives under her stern, at the ship’s quarter'])
# ── the tube ──
label(LB['train'][0], 440, 498, 'A ten-car BART train, bound for Embarcadero', ['about 700 ft (213 m) long, in the Transbay Tube’s northern bore'], 'start')
if LB.get('layers'):   # (the bay's deposits and the bedrock under the tube)
    L4 = LB['layers']
    label(L4[0], 30, 450, 'Young Bay Mud', ['soft, under 10,000 years old: the tube’s trench was dug in it'])
    label(L4[1], 30, 470, 'Old Bay Clay', ['stiff: an earlier, deeper bay’s, about 100,000 years old'])
    label(L4[2], 30, 490, 'The Alameda Formation', ['sands and clays'])
    label(L4[3], 700, 505, 'The Franciscan Complex', ['the bedrock, a mélange: blocks of sandstone, greenstone,', 'chert and serpentinite in sheared shale; its depth approximate'])
label(LB['tubeTop'][0], 760, 480, 'The Transbay Tube', ['its floor 126 ft (38 m) under the surface here'], 'start')

# ── the close-ups, side by side in the open sky (bay-cutaway.html?inset=1 the train's leading cars from 13 m off the
# cut; ?inset=tug the tug from off her bow at the waterline): each in a circle, a ring round its subject in the
# picture and a line between ──
import math
def closeup(img, cx, cy, cr, target, lr, cap, cap_at):
    if os.environ.get('NOCIRCLES'): return   # (NOCIRCLES=1: without the close-ups)
    lx, ly = at(target)
    dx, dy = cx - lx, cy - ly; d = math.hypot(dx, dy); ux, uy = dx / d, dy / d
    o.append(f'<line x1="{lx + ux * lr:.1f}" y1="{ly + uy * lr:.1f}" x2="{cx - ux * cr:.1f}" y2="{cy - uy * cr:.1f}" stroke="#f4f1ea" stroke-width="0.6" stroke-opacity="0.9"/>')
    o.append(f'<circle cx="{lx:.1f}" cy="{ly:.1f}" r="{lr}" fill="none" stroke="#f4f1ea" stroke-width="0.8"/>')
    cid = img.split('.')[0]
    o.append(f'<defs><clipPath id="{cid}"><circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr:.1f}"/></clipPath></defs>')
    o.append(f'<image href="{img}" x="{cx - cr:.1f}" y="{cy - cr:.1f}" width="{2 * cr:.1f}" height="{2 * cr:.1f}" clip-path="url(#{cid})" preserveAspectRatio="xMidYMid slice"/>')
    o.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr:.1f}" fill="none" stroke="#f4f1ea" stroke-width="1.6"/><circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr + 1.6:.1f}" fill="none" stroke="#0b1016" stroke-opacity="0.35" stroke-width="1"/>')
    (tx, ty, anchor) = cap_at
    bw = max(len(t) * (5.6 * 0.58 if k else 4.4 * ST * 0.5) for t, k in cap) + 6; bh = sum(6.4 if k else 5.4 * ST for _, k in cap) + 4   # (bold runs wider)
    ccx = min(max(cx, SAFE + bw / 2), W - SAFE - bw / 2) if SAFE else cx   # (the caption kept inside the frame's lip)
    bx = tx - bw + 3 if anchor == 'end' else tx - bw / 2 if anchor == 'middle' else tx - 3
    o.append(f'<rect x="{bx:.1f}" y="{ty - 6.5:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="2" fill="#0b1016" fill-opacity="0.42"/>')
    for i, (t, k) in enumerate(cap): text(tx, ty + i * (6.4 if k else 5.4 * ST), t, 5.6 if k else 4.4, col='#f4f1ea' if k else '#e6dfcf', weight=700 if k else 400, anchor=anchor)
CR = H0 * 0.155
TCX, TCY = W * 0.615, H0 * 0.215 + DY
closeup('bay-cutaway-inset-tug.jpg', TCX, TCY, CR, LB['tug'][0], 6, [('Closer: Rachael Allen', 1), ('at the ship’s quarter, over and under the water:', 0), ('her skeg forward, her two Z-drives aft, 19½ ft down', 0)], (TCX - CR - 8, TCY - CR * 0.45, 'end'))
RCX, RCY = W * 0.855, H0 * 0.215 + DY
closeup('bay-cutaway-inset.jpg', RCX, RCY, CR, LB['lead'][0], 7, [('Closer: the train’s leading cars,', 1), ('in the tube’s northern bore', 1), ('BART’s Fleet of the Future: ten cars of 70 ft', 0)], (RCX, RCY - CR - 21, 'middle'))   # (its caption over it: under it is Salesforce Tower)

# ── title, and the notes, in the mud ──
o.append(f'<rect x="0" y="{H - 92}" width="{W}" height="92" fill="#0b0a08" fill-opacity="{1 if os.environ.get("PANEL") else 0.35}"/>'.replace(f'y="{H - 92}" width="{W}" height="92"', f'y="{H - (112 if SMALL else 92)}" width="{W}" height="{112 if SMALL else 92}"'))
if os.environ.get('PANEL'):   # (PANEL=1: the section squared off over a solid base for the title and notes, a rule along its top)
    BT = H - (112 if SMALL else 92); o.append(f'<rect x="0" y="{BT - 1.2:.1f}" width="{W}" height="1.2" fill="#d9a55b" fill-opacity="0.85"/>')
text(24, H - 58, 'Over and Under the San Francisco Bay', 26, weight=700, hw=0, ls=0.6)
text(25, H - 44, 'The Transbay Tube, a ship bound for Oakland and the Bay Bridge, all to one scale', 7.4, col='#e3cfa0', hw=0)
o.append(f'<rect x="25" y="{H - 39}" width="70" height="0.8" fill="#d9a55b"/>')
text(25, H - (30 if SMALL else 28), 'Seen from just above the water, 300 yards north of the tube, looking south-west to San Francisco on a June morning.', 4.6, col='#d8d2c4', hw=0)
text(25, H - 22, 'The bay is cut away along the tube’s line; everything else is where it would be and as big as it would look, through one lens.', 4.6, col='#d8d2c4', hw=0)
NX = 560
NOTES = [('ABOUT THIS PICTURE', 'h'),
         ('True: the bay floor and the shores (NOAA NCEI topobathy), the tube’s route and length (OpenStreetMap), the bridge’s line,', ''),
         ('towers and cables (OpenStreetMap, NOAA charts), the city’s buildings and their heights (OpenStreetMap; USGS lidar), the', ''),
         ('named towers’ glass and frames and the pier sheds’ stucco (photographs).', ''),
         ('The layers under the bay as the USGS describes them. Drawn approximate: their thicknesses and the bedrock’s depth, the other buildings’ faces (by kind, not each one’s own), the tube’s depth between BART’s figures (57 sections, 135 ft down at its deepest, east of here), the', ''),
         ('water far clearer than the bay’s. The ship, the train’s cars and the jet are models, not particular ones; the tug is', ''),
         ('Foss’s Rachael Allen (ASD-90, 2021), from her published figures and photographs.', ''),
         ('', ''),
         ('Edgar Gilchrist · a byproduct of the Ted’s Birdseye project, built with Claude Code (Anthropic)', 's'),
         ('© OpenStreetMap contributors (ODbL) · NOAA NCEI · USGS 3DEP · USDA NAIP', 's')]
if SMALL:   # (the notes' body reflowed to the column at the larger size)
    body = ' '.join(t for t, k in NOTES if k == '' and t); cred = [(t, k) for t, k in NOTES if k == 's']
    NOTES = [NOTES[0]] + [(l, '') for l in textwrap.wrap(body, int((W - NX - 8 - SAFE) / (3.7 * ST * 0.47)))] + [('', '')] + cred
y = (H - max(6, SAFE) - 6.2 - 5.0 * ST * (len(NOTES) - 2)) if SMALL else H - 70
for t, k in NOTES:
    if t: text(NX, y, t, 4.4 if k == 'h' else 3.7 if k == '' else 3.3, col='#f4f1ea' if k == 'h' else '#cfc8b8' if k == '' else '#a59f92', weight=700 if k == 'h' else 400, hw=0, ls=0.7 if k == 'h' else 0)
    y += 6.2 if k == 'h' else 5.0 * ST

print(f'''<!doctype html><html><head><meta charset="utf-8"><style>@page {{ size: {PW} {PH}; margin: 0 }} html,body {{ margin: 0; padding: 0 }}
.p {{ position: relative; width: {PW}; height: {PH}; overflow: hidden }} .p img, .p svg {{ position: absolute; left: 0; top: 0; width: {PW}; height: {PH} }}</style></head>
<body><div class="p"><img src="{IMG}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{''.join(o)}</svg></div></body></html>''')
