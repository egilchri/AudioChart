# The Piscataqua cutaway poster's page (Portsmouth NH): the render (from portsmouth-cutaway.html) full bleed, its title and the notes over
# it, as on the Bay poster (compose_bay_cutaway.py). 36 x 24 in landscape.
#   python3 compose_nyc_cutaway.py [render.jpg] [labels.json] > nyc-cutaway-page.html
# then headless Chrome --print-to-pdf (the page sets @page 36in 24in). labels.json (window.labelPts() from the page)
# is optional: without it the page has the title and notes only.
import json, sys
IMG = sys.argv[1] if len(sys.argv) > 1 else 'pm-cutaway-render.jpg'
LB = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None
INS = sys.argv[3] if len(sys.argv) > 3 else 'pm-cutaway-inset'   # (the close-ups: <INS>-bridge.jpg, -tug.jpg)
import math
import os
SIZEK = os.environ.get('SIZE', '36x24')   # (36x24; 24x16: the same shape, smaller; 24x18: a taller render, the scene shifted down by DY)
H0 = 609.6
W, H = 914.4, (685.8 if SIZEK == '24x18' else H0)
DY = (H - H0) * float(os.environ.get('HV', 1.12)) / 2   # (the lens's rising front HV = 1 + 2 * shift: where the scene sits in a taller frame)
SAFE = 19.05 if SIZEK == '24x18' else 0   # (½ in kept clear on every side for a frame's lip: the labels, captions and notes inside it)
F = "font-family=\"'Avenir Next','Helvetica Neue',Helvetica,Arial,sans-serif\""
o = []
import os, textwrap
SMALL = SIZEK in ('24x16', '24x18')   # (SIZE=24x16: the 24 x 16 in print, its small text 30% larger, the notes reflowed)
ST = 1.3 if SMALL else 1.0
PW, PH = {'24x16': ('24in', '16in'), '24x18': ('24in', '18in')}.get(SIZEK, ('36in', '24in'))
def text(x, y, t, size, col='#f4f1ea', weight=400, anchor='start', halo=None, hw=1.1, ls=0):
    size = round(size * ST, 2) if size < 6 else size
    st = f' stroke="{halo}" stroke-opacity="0.6" stroke-width="{hw}" paint-order="stroke"' if halo else ''
    o.append(f'<text x="{x:.1f}" y="{y:.1f}" {F} font-size="{size}" font-weight="{weight}" fill="{col}" text-anchor="{anchor}" letter-spacing="{ls}"{st}>{t}</text>')
def at(p): return p[0] * W, p[1] * H
def label(target, tx, ty, head, sub=(), anchor='start', dot=True):   # (as on the Bay poster: a leader to the heading)
    x0, y0 = at(target); ty += DY
    if SAFE:   # (inside the frame's lip)
        wm = max([len(head) * 6.2 * 0.52] + [len(t) * 4.6 * ST * 0.5 for t in sub])
        tx = max(min(tx, W - SAFE), SAFE + wm) if anchor == 'end' else max(SAFE, min(tx, W - SAFE - wm))
    tw = len(head) * 6.2 * 0.52
    hx0 = tx - tw if anchor == 'end' else tx
    ex, ey = (hx0 + tw + 2, ty - 2) if x0 > hx0 + tw else (hx0 - 2, ty - 2) if x0 < hx0 else (tx, ty + (2 if ty > y0 else -8))
    if dot:
        o.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="#f4f1ea" stroke-width="0.45" stroke-opacity="0.9"/>')
        o.append(f'<circle cx="{x0:.1f}" cy="{y0:.1f}" r="1.3" fill="#f4f1ea" stroke="#0b1016" stroke-width="0.3"/>')
    text(tx, ty, head, 6.2, weight=700, anchor=anchor, halo='#0b1016')
    for i, t in enumerate(sub): text(tx, ty + 6.6 * (1 + (ST - 1) * 0.6) + i * 5.4 * ST, t, 4.6, col='#e6dfcf', anchor=anchor, halo='#0b1016')
def closeup(img, cx, cy, cr, target, lr, cap):   # a circle of a close-up, a ring round its subject, a line between; its caption under it
    cy += DY
    lx, ly = at(target); dx, dy = cx - lx, cy - ly; d = math.hypot(dx, dy); ux, uy = dx / d, dy / d
    o.append(f'<line x1="{lx + ux * lr:.1f}" y1="{ly + uy * lr:.1f}" x2="{cx - ux * cr:.1f}" y2="{cy - uy * cr:.1f}" stroke="#f4f1ea" stroke-width="0.6" stroke-opacity="0.9"/>')
    o.append(f'<circle cx="{lx:.1f}" cy="{ly:.1f}" r="{lr}" fill="none" stroke="#f4f1ea" stroke-width="0.8"/>')
    cid = 'c' + str(len(o))
    o.append(f'<defs><clipPath id="{cid}"><circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr:.1f}"/></clipPath></defs>')
    o.append(f'<image href="{img}" x="{cx - cr:.1f}" y="{cy - cr:.1f}" width="{2 * cr:.1f}" height="{2 * cr:.1f}" clip-path="url(#{cid})" preserveAspectRatio="xMidYMid slice"/>')
    o.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr:.1f}" fill="none" stroke="#f4f1ea" stroke-width="1.6"/><circle cx="{cx:.1f}" cy="{cy:.1f}" r="{cr + 1.6:.1f}" fill="none" stroke="#0b1016" stroke-opacity="0.35" stroke-width="1"/>')
    bw = max(len(t) * (5.6 if k else 4.4 * ST) * 0.5 for t, k in cap) + 6; bh = sum(6.4 if k else 5.4 * ST for _, k in cap) + 4; ty = cy + cr + 11
    ccx = min(max(cx, SAFE + bw / 2), W - SAFE - bw / 2) if SAFE else cx   # (the caption kept inside the frame's lip)
    o.append(f'<rect x="{ccx - bw / 2:.1f}" y="{ty - 6.5:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="2" fill="#0b1016" fill-opacity="0.45"/>')
    for i, (t, k) in enumerate(cap): text(ccx, ty + i * (6.4 if k else 5.4 * ST), t, 5.6 if k else 4.4, col='#f4f1ea' if k else '#e6dfcf', weight=700 if k else 400, anchor='middle')


if LB:
    P = lambda k: LB[k][0]
    # ── above the water ──
    label(LB['towers'][0], 100, 259, 'Memorial Bridge, 2013', ['a lift bridge: three 300 ft spans on the piers of 1923;', 'the middle one rises to give ships 150 ft'])
    label(LB['church'][0], 520, 259, 'North Church, 1855', ['its steeple 175 ft over Market Square'])
    label([0, 0], 330, 289, 'Downtown Portsmouth', [], dot=False)
    if LB.get('stjohn'): label(LB['stjohn'][0], 330, 232, 'St John’s Church, 1807', ['brick over the river, its belfry and dome'])
    # ── the water and under it ──
    label(LB['tugs'][0][0], 900, 359, 'Moran’s tugs at Ceres Street', ['Eugenia Moran, Mary M. Coppedge and a third: about 100 ft'], anchor='end')
    label([0.80, 0.600], 520, 384, 'The Piscataqua', ['42 ft deep at the left, 59 ft (18 m) at the right,', 'its channel scoured to cobbles by the tide'])
    label([0.25, 0.70], 60, 479, 'Glacial till', ['clay, sand and stones under the river’s cobbles'])
    label([0.42, 0.80], 470, 504, 'The Kittery Formation', ['the bedrock: tan metasandstone and green phyllite, steep and folded,', 'cut by a dark diabase dike; its top drawn approximate'])
    # ── the close-ups, in the sky ──
    CR = 82
    closeup(f'{INS}-bridge.jpg', 250, 112, CR, LB['towers'][0], 8, [('Closer: Memorial Bridge, side on', 1), ('the lift span between its towers, the piers to the bed', 0)])
    closeup(f'{INS}-tug.jpg', 610, 112, CR, LB['tugs'][0][0], 7, [('Closer: the tugs at their pier', 1), ('over and under the water: twin screws, rudders, a skeg', 0)])

# ── title, and the notes, in the rock ──
o.append(f'<rect x="0" y="{H - 92}" width="{W}" height="92" fill="#0b0a08" fill-opacity="0.35"/>'.replace(f'y="{H - 92}" width="{W}" height="92"', f'y="{H - (112 if SMALL else 92)}" width="{W}" height="{112 if SMALL else 92}"'))
text(24, H - 58, 'Over and Under the Piscataqua', 26, weight=700, ls=0.6)
text(25, H - 44, 'Portsmouth’s waterfront from Badger’s Island: Memorial Bridge, the tugs and the river’s channel, all to one scale', 7.4, col='#e3cfa0')
o.append(f'<rect x="25" y="{H - 39}" width="70" height="0.8" fill="#d9a55b"/>')
text(25, H - (30 if SMALL else 28), 'Seen from just above the water off Badger’s Island’s west end, looking south across the river to downtown on a June evening.', 4.6, col='#d8d2c4')
text(25, H - 22, 'The river is cut away along a line across its channel; everything else is where it would be and as big as it would look, through one lens.', 4.6, col='#d8d2c4')
NX = 560
NOTES = [('ABOUT THIS PICTURE', 'h'),
         ('True: the river’s bed and the shores (NOAA NCEI topobathy); Memorial Bridge’s line, spans and piers (OpenStreetMap; NHDOT:', ''),
         ('three 300 ft spans on the 1923 piers, 150 ft of clearance raised, 19 ft down); the buildings’ places and heights (OpenStreetMap;', ''),
         ('USGS lidar), downtown’s brick and the tugs’ colours (photographs); North Church’s steeple, 175 ft (its restorer’s figure); the trees and', ''),
         ('car parks (OpenStreetMap); the wharves along the water at about 2.6 m, the buildings standing on them (photographs from Badger’s Island); the bedrock as the USGS and NH Geological Survey describe it.', ''),
         ('Drawn approximate: the bridge’s truss depth, its towers’ height (62 m, enough for its 150 ft lift) and the piers’ footings; St John’s tower; the', ''),
         ('tugs’ hull lines; the rock’s top and the till; the buildings’ faces (by kind, not each one’s own); the water far clearer than the river’s.', ''),
         ('', ''),
         ('Edgar Gilchrist · a byproduct of the Ted’s Birdseye project, built with Claude Code (Anthropic)', 's'),
         ('© OpenStreetMap contributors (ODbL) · NOAA NCEI · USGS 3DEP · USDA NAIP', 's')]
if SMALL:   # (the notes' body reflowed to the column at the larger size)
    body = ' '.join(t for t, k in NOTES if k == '' and t); cred = [(t, k) for t, k in NOTES if k == 's']
    NOTES = [NOTES[0]] + [(l, '') for l in textwrap.wrap(body, int((W - NX - 8 - SAFE) / (3.7 * ST * 0.47)))] + [('', '')] + cred
y = (H - max(6, SAFE) - 6.2 - 5.0 * ST * (len(NOTES) - 2)) if SMALL else H - 70
for t, k in NOTES:
    if t: text(NX, y, t, 4.4 if k == 'h' else 3.7 if k == '' else 3.3, col='#f4f1ea' if k == 'h' else '#cfc8b8' if k == '' else '#a59f92', weight=700 if k == 'h' else 400, ls=0.7 if k == 'h' else 0)
    y += 6.2 if k == 'h' else 5.0 * ST

print(f'''<!doctype html><html><head><meta charset="utf-8"><style>@page {{ size: {PW} {PH}; margin: 0 }} html,body {{ margin: 0; padding: 0 }}
.p {{ position: relative; width: {PW}; height: {PH}; overflow: hidden }} .p img, .p svg {{ position: absolute; left: 0; top: 0; width: {PW}; height: {PH} }}</style></head>
<body><div class="p"><img src="{IMG}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{''.join(o)}</svg></div></body></html>''')
