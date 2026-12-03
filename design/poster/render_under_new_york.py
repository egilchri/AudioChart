# Under New York poster: 24 x 36 in, 1:9000, rotated so Manhattan's grid runs up the page.
# usage: python3 render.py <repo> <osm.json> > poster.svg
import json, math, sys
REPO, OSM = sys.argv[1], sys.argv[2]
W, H = 609.6, 914.4                     # mm
SCALE = 9000
import os
PANELS = float(os.environ.get('PANELS', 0))       # (PANELS=1.3: only the legend, scale and credit, their text 1.3 times, opaque: to lay over a smaller print)
PRINT = float(os.environ.get('PRINTSCALE', 1))    # (the print's reduction: 1.5 for 16 x 24; the scale's figure follows it)
MPM = SCALE / 1000                      # metres per mm
ROT = math.radians(29)                  # Manhattan grid bearing
BAT = (-74.0153, 40.7016)               # the Battery
LAT0 = 40.73
KX, KY = math.cos(math.radians(LAT0)) * 111320, 110540
# centre: 0.6 km of harbour below the Battery
along = H * MPM / 2 - 650
cx = BAT[0] + along * math.sin(ROT) / KX
cy = BAT[1] + along * math.cos(ROT) / KY

def P(lo, la):
    e, n = (lo - cx) * KX, (la - cy) * KY
    r = e * math.cos(ROT) - n * math.sin(ROT)
    u = e * math.sin(ROT) + n * math.cos(ROT)
    return W / 2 + r / MPM, H / 2 - u / MPM

def inside(pts, pad=20):
    return any(-pad < x < W + pad and -pad < y < H + pad for x, y in pts)

def path(coords, close=False):
    pts = [P(*c[:2]) for c in coords]
    if not inside(pts): return None
    s = 'M' + 'L'.join(f'{x:.2f},{y:.2f}' for x, y in pts)
    return s + ('Z' if close else '')

LINE = {'1':'#EE352E','2':'#EE352E','3':'#EE352E','4':'#00933C','5':'#00933C','6':'#00933C','7':'#B933AD',
        'A':'#0039A6','C':'#0039A6','E':'#0039A6','B':'#FF6319','D':'#FF6319','F':'#FF6319','M':'#FF6319',
        'G':'#6CBE45','J':'#996633','Z':'#996633','L':'#A7A9AC','N':'#FCCC0A','Q':'#FCCC0A','R':'#FCCC0A',
        'W':'#FCCC0A','S':'#808183'}
def colour(r):
    if not r: return '#8a8f96'
    if r == 'PATH': return '#3d8fc4'
    if r == 'SIR': return '#0039A6'
    return LINE.get(r.split()[0], '#808183')

BG, LAND, WATER, PARK = '#15181c', '#1d2126', '#0b0f14', '#1b241e'
out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">',
       '<defs><clipPath id="frame"><rect width="100%" height="100%"/></clipPath></defs>',
       f'<rect width="{W}" height="{H}" fill="{WATER}"/>', '<g clip-path="url(#frame)">']

# land (NOAA chart shoreline)
land = json.load(open(f'{REPO}/www/data/regions/new-york-harbor/land.geojson'))
ds = []
for f in land['features']:
    g = f['geometry']
    polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    for poly in polys:
        rings = [path(r, True) for r in poly]
        if rings[0]: ds.append(''.join(x for x in rings if x))
out.append(f'<path d="{" ".join(ds)}" fill="{LAND}" fill-rule="evenodd"/>')

# parks, ponds, streets (OpenStreetMap)
osm = json.load(open(OSM))['elements']
parks, ponds, minor, major, motor = [], [], [], [], []
for e in osm:
    t, g = e.get('tags', {}), e.get('geometry')
    if not g: continue
    c = [(p['lon'], p['lat']) for p in g]
    hw = t.get('highway')
    if hw:
        if t.get('tunnel') in ('yes', 'building_passage') or t.get('layer', '0').startswith('-'): continue
        d = path(c)
        if not d: continue
        (motor if hw.startswith(('motorway', 'trunk')) else major if hw.startswith(('primary', 'secondary')) else minor).append(d)
    elif t.get('natural') == 'water':
        d = path(c, True); d and ponds.append(d)
    else:
        d = path(c, True); d and parks.append(d)
out.append(f'<path d="{" ".join(parks)}" fill="{PARK}"/>')
out.append(f'<path d="{" ".join(ponds)}" fill="{WATER}"/>')
out.append(f'<path d="{" ".join(minor)}" fill="none" stroke="#343940" stroke-width="0.16" stroke-linecap="round" stroke-linejoin="round"/>')
out.append(f'<path d="{" ".join(major)}" fill="none" stroke="#3a4048" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"/>')
out.append(f'<path d="{" ".join(motor)}" fill="none" stroke="#424852" stroke-width="0.45" stroke-linecap="round" stroke-linejoin="round"/>')

# road tunnels
road = json.load(open(f'{REPO}/www/data/buses/nyc-road-tunnels.json'))
rt = [d for d in (path(w['p']) for w in road['ways']) if d]
out.append(f'<path d="{" ".join(rt)}" fill="none" stroke="#3b2a12" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>')
out.append(f'<path d="{" ".join(rt)}" fill="none" stroke="#d9a55b" stroke-width="0.45" stroke-linecap="round" stroke-linejoin="round"/>')

# rail tunnels: railroads under, subway over
rail = json.load(open(f'{REPO}/www/data/rail/nyc-underground.json'))
groups, seen = {}, set()
for t in sorted(rail['tracks'], key=lambda t: 1 if t['r'] else 0):
    d = path(t['p'])
    if not d: continue
    key = (bool(t['r']), colour(t['r']))
    groups.setdefault(key, []).append(d)
    if t['r']: seen.update(t['r'].split())
for (sub, col), ds in sorted(groups.items(), key=lambda kv: (kv[0][0], kv[0][1] != '#3d8fc4')):
    out.append(f'<path d="{" ".join(ds)}" fill="none" stroke="{col}" stroke-width="{0.26 if sub else 0.2}" '
               f'stroke-opacity="{0.95 if sub else 0.8}" stroke-linecap="round" stroke-linejoin="round"/>')
nst = 0
for lo, la, n, r in rail['stations']:
    x, y = P(lo, la)
    if 0 < x < W and 0 < y < H:
        nst += 1
        out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="0.5" fill="#fff" stroke="#111" stroke-width="0.18"/>')
out.append('</g>')
print(f'lines seen: {sorted(seen)}; stations: {nst}', file=sys.stderr)

# ---- title, legend, scale, north, credit ----
F = "font-family=\"'Avenir Next','Helvetica Neue',Helvetica,Arial,sans-serif\""
TX, TY = 30, 52
out.append(f'<defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0f14" stop-opacity="0.92"/><stop offset="0.6" stop-color="#0b0f14" stop-opacity="0.7"/><stop offset="1" stop-color="#0b0f14" stop-opacity="0"/></linearGradient></defs><rect width="{W}" height="105" fill="url(#tg)"/>')
out.append(f'<g {F} fill="#e9e6df">'
           f'<text x="{TX}" y="{TY}" font-size="30" font-weight="700" letter-spacing="1.2">UNDER NEW YORK</text>'
           f'<text x="{TX+0.5}" y="{TY+12}" font-size="8.2" fill="#a9adb3" letter-spacing="0.3">The tunnels beneath Lower and Midtown Manhattan</text>'
           f'<rect x="{TX+0.5}" y="{TY+18}" width="60" height="0.6" fill="#d9a55b"/>'
           '</g>')

LEG = [('#EE352E', '1  2  3', 'Broadway–Seventh Avenue'), ('#00933C', '4  5  6', 'Lexington Avenue'),
       ('#B933AD', '7', 'Flushing'), ('#0039A6', 'A  C  E', 'Eighth Avenue'), ('#FF6319', 'B  D  F  M', 'Sixth Avenue'),
       ('#FCCC0A', 'N  Q  R  W', 'Broadway'), ('#996633', 'J  Z', 'Nassau Street'), ('#A7A9AC', 'L', '14th Street–Canarsie'),
       ('#6CBE45', 'G', 'Crosstown'), ('#808183', 'S', '42nd Street Shuttle'), ('#3d8fc4', 'PATH', 'Port Authority Trans-Hudson'),
       ('#8a8f96', 'Rail', 'Amtrak, LIRR, NJ Transit, yards'), ('#d9a55b', 'Road', 'Holland, Lincoln, Battery, Midtown')]
LEG = [l for l in LEG if l[1] not in ('G', 'S') or l[1] in seen]
LX, LY, ROW = 459, 238, 7.8
out.append(f'<g {F}>')
iLEG = len(out)
LEGXY = (LX - 12 + 150, LY - 16)   # (its top-right corner: it grows leftwards, inside the page)
out.append(f'<rect x="{LX-12}" y="{LY-16}" width="150" height="{(len(LEG)+2.4)*ROW+14}" rx="3" fill="#0b0f14" fill-opacity="0.82" stroke="#2c3138" stroke-width="0.4"/>')
for i, (col, lines, name) in enumerate(LEG):
    y = LY + i * ROW
    if name.startswith('Holland'):
        out.append(f'<line x1="{LX}" y1="{y}" x2="{LX+22}" y2="{y}" stroke="#3b2a12" stroke-width="2.6" stroke-linecap="round"/>')
        out.append(f'<line x1="{LX}" y1="{y}" x2="{LX+22}" y2="{y}" stroke="{col}" stroke-width="1.4" stroke-linecap="round"/>')
    else:
        for k in range(3):   # three tracks side by side, as on the map
            out.append(f'<line x1="{LX}" y1="{y-1.2+k*1.2:.2f}" x2="{LX+22}" y2="{y-1.2+k*1.2:.2f}" stroke="{col}" stroke-width="0.6"/>')
    out.append(f'<text x="{LX+28}" y="{y+2.2}" font-size="5.2" font-weight="700" fill="#e9e6df">{lines}</text>')
    out.append(f'<text x="{LX+60}" y="{y+2}" font-size="4.4" fill="#a9adb3">{name}</text>')
y = LY + len(LEG) * ROW
out.append(f'<circle cx="{LX+11}" cy="{y}" r="1.6" fill="#fff" stroke="#111" stroke-width="0.5"/>')
out.append(f'<text x="{LX+28}" y="{y+2.2}" font-size="5.2" font-weight="700" fill="#e9e6df">Station</text>')
out.append(f'<text x="{LX}" y="{y+ROW*1.3}" font-size="4" fill="#8d9197" font-style="italic">Each colored strand is one track, drawn where it really runs.</text>')
# scale bar: 1 km
sy, km = H - 30, 1000 / MPM / (PANELS or 1)
LX = 22
iSC = len(out)
out.append(f'<rect x="{LX-8}" y="{sy-20}" width="{km+60:.1f}" height="34" rx="3" fill="#0b0f14" fill-opacity="0.82" stroke="#2c3138" stroke-width="0.4"/>')
out.append(f'<rect x="{LX}" y="{sy-1}" width="{km/2:.2f}" height="2" fill="#e9e6df"/><rect x="{LX+km/2:.2f}" y="{sy-1}" width="{km/2:.2f}" height="2" fill="none" stroke="#e9e6df" stroke-width="0.4"/>')
out.append(f'<text x="{LX}" y="{sy+6.5}" font-size="4.4" fill="#a9adb3">0</text><text x="{LX+km:.2f}" y="{sy+6.5}" font-size="4.4" fill="#a9adb3" text-anchor="middle">1 km</text>')
out.append(f'<text x="{LX}" y="{sy-9}" font-size="4.4" fill="#a9adb3">Scale 1 : {round(SCALE * PRINT):,}</text>')
# north arrow (true north is rotated 29° left of up)
nx, ny = LX + km + 40, sy - 2
out.append(f'<g transform="translate({nx},{ny}) rotate({-math.degrees(ROT):.1f})"><path d="M0,-9 L3.2,4 L0,1.8 L-3.2,4Z" fill="#e9e6df"/>'
           f'<text y="-11" font-size="5" fill="#e9e6df" text-anchor="middle" font-weight="700">N</text></g>')
out.append('</g>')
iCR = len(out)
out.append(f'<text {F} x="{W-12}" y="{H-10}" font-size="3.8" fill="#6c7076" text-anchor="end">'
           'Tunnels and streets © OpenStreetMap contributors (ODbL) · Line assignments from MTA and PATH GTFS · Shoreline: NOAA charts</text>')
out.append('</svg>')
if PANELS:   # (the legend, the scale's panel and the credit alone, each grown about its own corner, made opaque)
    op = lambda xs: '\n'.join(xs).replace('fill-opacity="0.82"', 'fill-opacity="1"')
    g = lambda ax, ay, body: f'<g {F} transform="translate({ax},{ay}) scale({PANELS}) translate({-ax},{-ay})">{body}</g>'
    cw = 250   # (the credit's width, near enough: a dark strip behind it to hide the smaller one under it)
    out = [out[0], g(*LEGXY, op(out[iLEG:iSC])), g(14, H - 16, op(out[iSC:iCR - 1])),
           g(W - 12, H - 6, f'<rect x="{W - 12 - cw}" y="{H - 16}" width="{cw + 4}" height="9" fill="#0b0f14"/>' + out[iCR]), '</svg>']
print('\n'.join(out))
