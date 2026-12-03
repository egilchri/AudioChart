# The Park Street cutaway poster's page: the render (park-cutaway.html) full bleed, its title and notes over it, as on
# the other cutaways. 36 x 24 in landscape.
#   python3 compose_park_cutaway.py [render.jpg] > park-cutaway-page.html   then headless Chrome --print-to-pdf
import sys
IMG = sys.argv[1] if len(sys.argv) > 1 else 'park-cutaway-render.jpg'
import json, math
LB = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None   # (window.labelPts() from park-cutaway.html)
INS = sys.argv[3] if len(sys.argv) > 3 else 'park-cutaway-inset'   # (the close-ups: <INS>-green.jpg, -red.jpg, -head.jpg)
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
def text(x, y, t, size, col='#f4f1ea', weight=400, anchor='start', ls=0, halo=None, hw=1.1):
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
    # ── above ground ──
    label(LB['steeple'], 708, 26, 'Park Street Church, 1809', ['its steeple 217 ft (66 m)'])
    label(LB['dome'], 14, 238, 'The Massachusetts State House, 1798', ['Bulfinch’s; its dome 53 ft across, gilded'])
    label(LB['common'], 236, 300, 'Boston Common', [], dot=False)
    # ── below ──
    label(LB['greenLevel'], 175, 342, 'The Green Line: the Tremont Street subway, 1897', ['four tracks, two island platforms and a side platform, just under the street'])
    label(LB['redVault'], 60, 494, 'The Red Line: Park Street Under, 1912', ['two tracks, a centre island and side platforms under a double vault'])
    label(LB['stairDown'], 330, 494, 'Stairs between the levels', ['and up to the headhouses on the Common'])
    # ── the close-ups, in the sky ──
    CR = 62
    CX = 12 if SAFE else 0   # (the three circles moved right together, their captions then clear of the frame's lip)
    closeup(f'{INS}-red.jpg', 75 + CX, 73, CR, LB['redTrain'], 7, [('Closer: Park Street Under', 1), ('its island under the vault, a Red Line train', 0)])
    closeup(f'{INS}-head.jpg', 215 + CX, 73, CR, LB['headhouse'], 7, [('Closer: a headhouse of 1897', 1), ('Edmund Wheelwright’s granite, on the Common', 0)])
    closeup(f'{INS}-green.jpg', 355 + CX, 73, CR, LB['greenTrain'], 7, [('Closer: the Green Line’s platforms', 1), ('two-car trains at the islands', 0)])


o.append(f'<rect x="0" y="{H - 92}" width="{W}" height="92" fill="#0b0a08" fill-opacity="0.35"/>'.replace(f'y="{H - 92}" width="{W}" height="92"', f'y="{H - (112 if SMALL else 92)}" width="{W}" height="{112 if SMALL else 92}"'))
text(24, H - 58, 'Over and Under Park Street', 26, weight=700, ls=0.6)
text(25, H - 44, 'America’s first subway station (1897), the Red Line under it (1912), and Boston above, all to one scale', 7.4, col='#e3cfa0')
o.append(f'<rect x="25" y="{H - 39}" width="70" height="0.8" fill="#d9a55b"/>')
text(25, H - (30 if SMALL else 28), 'Seen from Boston Common at eye height, 160 ft from the cut, looking north-north-east to Tremont Street, Park Street Church and the State House.', 4.6, col='#d8d2c4')
text(25, H - 22, 'The ground is cut away along the Red Line’s line; everything else is where it would be and as big as it would look, through one lens.', 4.6, col='#d8d2c4')
NX = 560
NOTES = [('ABOUT THIS PICTURE', 'h'),
         ('True: the station’s plan (above, the Tremont Street subway’s four tracks, two island platforms and a side platform;', ''),
         ('below, Park Street Under’s two tracks, centre island and side platforms under a double vault); the lines’ routes and the', ''),
         ('entrances’ places (OpenStreetMap); the headhouses on the Common (Wheelwright’s granite, 1897, their roofs and signs as photographed); the streets,', ''),
         ('curbs and crosswalks (OpenStreetMap), the paving’s kinds (photographs); the ground and the buildings (USGS lidar; OpenStreetMap); Park Street Church’s steeple, 217 ft; the State House’s dome, 53 ft across.', ''),
         ('Drawn approximate: the two levels’ depths and widths (no published figures found), the stairs’ places, the steeple’s', ''),
         ('stages, the buildings’ faces, the plaza’s edges and its lamps’, bollards’ and planter’s places, the far sidewalk’s brick. The trains are models of the Red Line’s and the Green Line’s cars; the people are figures.', ''),
         ('', ''),
         ('Edgar Gilchrist · a byproduct of the Ted’s Birdseye project, built with Claude Code (Anthropic)', 's'),
         ('© OpenStreetMap contributors (ODbL) · USGS 3DEP · USDA NAIP', 's')]
if SMALL:   # (the notes' body reflowed to the column at the larger size)
    body = ' '.join(t for t, k in NOTES if k == '' and t); cred = [(t, k) for t, k in NOTES if k == 's']
    NOTES = [NOTES[0]] + [(l, '') for l in textwrap.wrap(body, int((W - NX - 8 - SAFE) / (3.7 * ST * 0.47)))] + [('', '')] + cred
y = (H - max(6, SAFE) - 6.2 - 5.0 * ST * (len(NOTES) - 2)) if SMALL else H - 72
for t, k in NOTES:
    if t: text(NX, y, t, 4.4 if k == 'h' else 3.7 if k == '' else 3.3, col='#f4f1ea' if k == 'h' else '#cfc8b8' if k == '' else '#a59f92', weight=700 if k == 'h' else 400, ls=0.7 if k == 'h' else 0)
    y += 6.2 if k == 'h' else 5.0 * ST
print(f'''<!doctype html><html><head><meta charset="utf-8"><style>@page {{ size: {PW} {PH}; margin: 0 }} html,body {{ margin: 0; padding: 0 }}
.p {{ position: relative; width: {PW}; height: {PH}; overflow: hidden }} .p img, .p svg {{ position: absolute; left: 0; top: 0; width: {PW}; height: {PH} }}</style></head>
<body><div class="p"><img src="{IMG}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{''.join(o)}</svg></div></body></html>''')
