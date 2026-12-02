# The East River cutaway poster's page: the render (from nyc-cutaway.html) full bleed, its title and the notes over
# it, as on the Bay poster (compose_bay_cutaway.py). 36 x 24 in landscape.
#   python3 compose_nyc_cutaway.py [render.jpg] [labels.json] > nyc-cutaway-page.html
# then headless Chrome --print-to-pdf (the page sets @page 36in 24in). labels.json (window.labelPts() from the page)
# is optional: without it the page has the title and notes only.
import json, sys
IMG = sys.argv[1] if len(sys.argv) > 1 else 'nyc-cutaway-render.jpg'
LB = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None
W, H = 914.4, 609.6
F = "font-family=\"'Avenir Next','Helvetica Neue',Helvetica,Arial,sans-serif\""
o = []
def text(x, y, t, size, col='#f4f1ea', weight=400, anchor='start', halo='#0b1016', hw=1.1, ls=0):
    o.append(f'<text x="{x:.1f}" y="{y:.1f}" {F} font-size="{size}" font-weight="{weight}" fill="{col}" text-anchor="{anchor}" letter-spacing="{ls}" stroke="{halo}" stroke-opacity="0.55" stroke-width="{hw}" paint-order="stroke">{t}</text>')

# ── title, and the notes, in the rock ──
o.append(f'<rect x="0" y="{H - 92}" width="{W}" height="92" fill="#0b0a08" fill-opacity="0.35"/>')
text(24, H - 58, 'Over and Under the East River', 26, weight=700, hw=0, ls=0.6)
text(25, H - 44, 'The A train in the Cranberry Street Tunnel, a ferry and the Brooklyn Bridge, all to one scale', 7.4, col='#e3cfa0', hw=0)
o.append(f'<rect x="25" y="{H - 39}" width="70" height="0.8" fill="#d9a55b"/>')
text(25, H - 28, 'Seen from just above the water, 280 yards south-west of the tunnel, looking north-east to the bridge and DUMBO on a summer midday.', 4.6, col='#d8d2c4', hw=0)
text(25, H - 22, 'The river is cut away along the tunnel’s line; everything else is where it would be and as big as it would look, through one lens.', 4.6, col='#d8d2c4', hw=0)
NX = 560
NOTES = [('ABOUT THIS PICTURE', 'h'),
         ('True: the river bed and the shores (NOAA NCEI topobathy), the tunnel’s route (OpenStreetMap), the Brooklyn Bridge from its', ''),
         ('published figures (towers 276½ ft over high water, main span 1,595½ ft), its caissons’ size and depth, the buildings’ places and', ''),
         ('heights (OpenStreetMap; USGS lidar). The A train: eight R46 cars of 75 ft; the ferry an NYC Ferry boat, Pier 11 to DUMBO.', ''),
         ('Drawn approximate: the tunnel’s depth (no published figure found: drawn under the deepest bed, its floor about 105 ft down)', ''),
         ('and its tubes’ size; where the rock begins; the buildings’ faces (by kind, not each one’s own); the water far clearer than the river’s.', ''),
         ('', ''),
         ('Edgar Gilchrist · a byproduct of the Ted’s Birdseye project, built with Claude Code (Anthropic)', 's'),
         ('© OpenStreetMap contributors (ODbL) · NOAA NCEI · USGS 3DEP · USDA NAIP', 's')]
y = H - 70
for t, k in NOTES:
    if t: text(NX, y, t, 4.4 if k == 'h' else 3.7 if k == '' else 3.3, col='#f4f1ea' if k == 'h' else '#cfc8b8' if k == '' else '#a59f92', weight=700 if k == 'h' else 400, hw=0, ls=0.7 if k == 'h' else 0)
    y += 6.2 if k == 'h' else 5.0

print(f'''<!doctype html><html><head><meta charset="utf-8"><style>@page {{ size: 36in 24in; margin: 0 }} html,body {{ margin: 0; padding: 0 }}
.p {{ position: relative; width: 36in; height: 24in; overflow: hidden }} .p img, .p svg {{ position: absolute; left: 0; top: 0; width: 36in; height: 24in }}</style></head>
<body><div class="p"><img src="{IMG}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{''.join(o)}</svg></div></body></html>''')
