# The Piscataqua cutaway as a 16 x 9 in landscape poster: pm-cutaway-render-16x9.jpg (4800 x 2700, from
# portsmouth-cutaway.html with work/pm-Q-16x9.txt: the 24 x 18's view, its lens unshifted) full bleed. The close-ups
# in the sky, the labels over the picture, the title and notes on a base at the foot. Units as on the 24 x 18's page
# (a unit 2/3 mm), so its text prints the same size. (Laid out as compose_bay_cutaway_16x9.py.)
#   python3 compose_pm_cutaway_16x9.py pm-cutaway-labels-16x9.json > pm-cutaway-page-16x9.html
# then headless Chrome --print-to-pdf (the page sets @page 16in 9in).
import json, sys, math, textwrap
LB = json.load(open(sys.argv[1]))
IMG = 'pm-cutaway-render-16x9.jpg'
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
closeup('pm-cutaway-inset-bridge.jpg', 190, 66, CR, LB['towers'][0], 8, [('Closer: Memorial Bridge, side on', 1), ('the lift span between its towers, the piers to the bed', 0)])
closeup('pm-cutaway-inset-tug.jpg', 515, 66, CR, LB['tugs'][0][0], 7, [('Closer: the tugs at their pier', 1), ('over and under the water: twin screws, rudders, a skeg', 0)])

# ── the skyline ──
label(LB['towers'][0], 62, 112, 'Memorial Bridge, 2013', ['a lift bridge: three 300 ft spans on the piers of 1923;', 'the middle one rises to give ships 150 ft'])
label(LB['stjohn'][0], 236, 108, 'St John’s Church, 1807', ['brick over the river, its belfry and dome'])
label([0, 0], 368, 122, 'Downtown Portsmouth', [], dot=False)
label([0.816, 0.405], 478, 104, 'North Church, 1855', ['its steeple 175 ft over Market Square'], 'end')   # (the steeple itself: labelPts' church point sits beside it)
# ── the water and under it ──
label(LB['tugs'][0][0], W - SAFE, 196, 'Moran’s tugs at Ceres Street', ['Eugenia Moran, Mary M. Coppedge and a third: about 100 ft'], 'end')
label([0.62, 0.60], 60, 198, 'The Piscataqua', ['42 ft deep at the left, 59 ft (18 m) at the right,', 'its channel scoured to cobbles by the tide'])
label([0.25, 0.705], 230, 238, 'Glacial till', ['clay, sand and stones under the river’s cobbles'])
label([0.42, 0.775], 300, 256, 'The Kittery Formation', ['the bedrock: tan metasandstone and green phyllite, steep and folded,', 'cut by a dark diabase dike; its top drawn approximate'])

# ── the title and the notes, on a base at the foot ──
BT = 277
o.append(f'<rect x="0" y="{BT}" width="{W}" height="{H - BT}" fill="#0b0a08"/><rect x="0" y="{BT - 1}" width="{W}" height="1" fill="#d9a55b" fill-opacity="0.85"/>')
text(SAFE, BT + 22, 'Over and Under the Piscataqua', 16.5, weight=700, hw=0, ls=0.4)
text(SAFE + 0.5, BT + 32, 'Portsmouth’s waterfront from Badger’s Island: Memorial Bridge, the tugs and the river’s channel, all to one scale', 5.0, col='#e3cfa0', hw=0)
o.append(f'<rect x="{SAFE + 0.5}" y="{BT + 35}" width="56" height="0.7" fill="#d9a55b"/>')
text(SAFE + 0.5, BT + 41.5, 'Seen from just above the water off Badger’s Island’s west end, looking south to downtown on a June evening. The river', 3.7, col='#d8d2c4', hw=0)
text(SAFE + 0.5, BT + 46.5, 'is cut away along a line across its channel; everything else is where it would be and as big as it would look, through one lens.', 3.7, col='#d8d2c4', hw=0)
NX = 368
NOTES = ('True: the river’s bed and the shores (NOAA NCEI topobathy); Memorial Bridge’s line, spans and piers (OpenStreetMap; NHDOT: three 300 ft '
         'spans on the 1923 piers, 150 ft of clearance raised, 19 ft down); the buildings’ places and heights (OpenStreetMap; USGS lidar), downtown’s brick '
         'and the tugs’ colours (photographs); North Church’s steeple, 175 ft; the trees and car parks (OpenStreetMap); the wharves along the water, '
         'Harbour Place and the condo row beside it (photographs from Badger’s Island); the bedrock as the USGS and NH Geological Survey describe it. '
         'Drawn approximate: the bridge’s truss depth, its towers’ height and the piers’ footings; St John’s tower; the tugs’ hull lines; the rock’s top '
         'and the till; the other buildings’ faces (by kind, not each one’s own); the water far clearer than the river’s.')
text(NX, BT + 10, 'ABOUT THIS PICTURE', 3.8, weight=700, hw=0, ls=0.6)
y = BT + 15
for l in textwrap.wrap(NOTES, 124): text(NX, y, l, 3.15, col='#cfc8b8', hw=0); y += 4.0
y += 1.2
for l in ['Edgar Gilchrist · a byproduct of the Ted’s Birdseye project, built with Claude Code (Anthropic) · © OpenStreetMap contributors (ODbL) · NOAA NCEI · USGS 3DEP · USDA NAIP']:
    text(NX, y, l, 2.8, col='#a59f92', hw=0); y += 3.6
assert y < H - SAFE + 6, y

print(f'''<!doctype html><html><head><meta charset="utf-8"><style>@page {{ size: 16in 9in; margin: 0 }} html,body {{ margin: 0; padding: 0 }}
.p {{ position: relative; width: 16in; height: 9in; overflow: hidden }} .p img, .p svg {{ position: absolute; left: 0; top: 0; width: 16in; height: 9in }}</style></head>
<body><div class="p"><img src="{IMG}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{''.join(o)}</svg></div></body></html>''')
