# Under New York, landscape: 36 x 24 in, 1:7300, north up, framed as the app's ⛏ Underground map
# (centred on Lower Manhattan, Jersey City left, downtown Brooklyn right).
# usage: python3 render2.py <repo> <osm.json> > poster2.svg
import json, math, sys
REPO, OSM = sys.argv[1], sys.argv[2]
W, H = 914.4, 609.6                     # mm
SCALE = 7800
import os
PANELS = float(os.environ.get('PANELS', 0))       # (PANELS=1.3: only the legend's panel, its text 1.3 times, opaque: to lay over a smaller print)
PRINT = float(os.environ.get('PRINTSCALE', 1))    # (the print's reduction: 1.5 for 24 x 16; the scale's figure follows it)
MPM = SCALE / 1000                      # metres per mm
cx, cy = -74.0010, 40.7150              # as the app's view in the screenshot
KX, KY = math.cos(math.radians(cy)) * 111320, 110540

def P(lo, la):
    return W / 2 + (lo - cx) * KX / MPM, H / 2 - (la - cy) * KY / MPM

def path(coords, close=False):
    pts = [P(*c[:2]) for c in coords]
    if not any(-20 < x < W + 20 and -20 < y < H + 20 for x, y in pts): return None
    return 'M' + 'L'.join(f'{x:.2f},{y:.2f}' for x, y in pts) + ('Z' if close else '')

LINE = {'1':'#EE352E','2':'#EE352E','3':'#EE352E','4':'#00933C','5':'#00933C','6':'#00933C','7':'#B933AD',
        'A':'#0039A6','C':'#0039A6','E':'#0039A6','B':'#FF6319','D':'#FF6319','F':'#FF6319','M':'#FF6319',
        'G':'#6CBE45','J':'#996633','Z':'#996633','L':'#A7A9AC','N':'#FCCC0A','Q':'#FCCC0A','R':'#FCCC0A',
        'W':'#FCCC0A','S':'#808183'}
PATHC = '#4a9fd8'
def colour(r):
    if not r: return '#9a9ea4'
    if r == 'PATH': return PATHC
    if r == 'SIR': return '#0039A6'
    return LINE.get(r.split()[0], '#808183')

# the app's look: the street map greyed and darkened (land mid-grey, streets darker, water a shade under)
LAND, WATER, PARK = '#3b3c3e', '#2a3a44', '#38403a'   # (water blue as the app's Underground, v1225)
F = "font-family=\"'Avenir Next','Helvetica Neue',Helvetica,Arial,sans-serif\""
out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">',
       '<defs><clipPath id="frame"><rect width="100%" height="100%"/></clipPath></defs>',
       f'<rect width="{W}" height="{H}" fill="{WATER}"/>', '<g clip-path="url(#frame)">']

land = json.load(open(f'{REPO}/www/data/regions/new-york-harbor/land.geojson'))
ds = []
for f in land['features']:
    g = f['geometry']
    for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
        rings = [path(r, True) for r in poly]
        if rings[0]: ds.append(''.join(x for x in rings if x))
out.append(f'<path d="{" ".join(ds)}" fill="{LAND}" fill-rule="evenodd"/>')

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
        if d: (motor if hw.startswith(('motorway', 'trunk')) else major if hw.startswith(('primary', 'secondary')) else minor).append(d)
    elif t.get('natural') == 'water':
        d = path(c, True); d and ponds.append(d)
    else:
        d = path(c, True); d and parks.append(d)
out.append(f'<path d="{" ".join(parks)}" fill="{PARK}"/>')
out.append(f'<path d="{" ".join(ponds)}" fill="{WATER}"/>')
st = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
out.append(f'<path d="{" ".join(minor)}" {st} stroke="#2a2b2d" stroke-width="0.42"/>')
out.append(f'<path d="{" ".join(major)}" {st} stroke="#454749" stroke-width="0.95"/><path d="{" ".join(major)}" {st} stroke="#27282a" stroke-width="0.7"/>')
out.append(f'<path d="{" ".join(motor)}" {st} stroke="#4a4c4f" stroke-width="1.2"/><path d="{" ".join(motor)}" {st} stroke="#242527" stroke-width="0.9"/>')

# place names (OpenStreetMap place nodes), under the tunnels
def label(lo, la, text, size=4.2, fill='#8e9297', italic=False, spacing=0.6, weight=500):
    x, y = P(lo, la)
    return (f'<text x="{x:.1f}" y="{y:.1f}" {F} font-size="{size}" fill="{fill}" text-anchor="middle" '
            f'letter-spacing="{spacing}" font-weight="{weight}"{" font-style=\"italic\"" if italic else ""}>{text}</text>')
PL = [(-74.0093, 40.7154, 'TRIBECA'), (-73.9988, 40.7229, 'SOHO'), (-73.9963, 40.7165, 'CHINATOWN'),
      (-73.9868, 40.7159, 'LOWER EAST SIDE'), (-74.0093, 40.7077, 'FINANCIAL DISTRICT'), (-74.0169, 40.7110, 'BATTERY PARK CITY'),
      (-73.9922, 40.7113, 'TWO BRIDGES'), (-74.0024, 40.7137, 'CIVIC CENTER'), (-73.9982, 40.7193, 'LITTLE ITALY'),
      (-73.9874, 40.7293, 'EAST VILLAGE'), (-73.9796, 40.7251, 'ALPHABET CITY'), (-73.9940, 40.7259, 'NOHO'),
      (-74.0080, 40.7268, 'HUDSON SQUARE'), (-74.0027, 40.7072, 'SEAPORT'), (-73.9901, 40.7029, 'DUMBO'),
      (-73.9947, 40.6959, 'BROOKLYN HEIGHTS'), (-73.9749, 40.6993, 'BROOKLYN NAVY YARD'), (-74.0359, 40.7150, 'DOWNTOWN JERSEY CITY'),
      (-74.0360, 40.7255, 'NEWPORT'), (-74.0453, 40.7263, 'HAMILTON PARK'), (-73.9966, 40.7320, 'GREENWICH VILLAGE')]
out += [label(lo, la, n) for lo, la, n in PL]
WL = [(-74.0230, 40.7210, 'Hudson River', 7), (-73.9770, 40.7090, 'East River', 7), 
      (-73.9725, 40.7040, 'Wallabout Bay', 4.2)]
out += [label(lo, la, n, s, '#7f98a6', True, 1.2 if s > 5 else 0.4, 400) for lo, la, n, s in WL]

# road tunnels
road = json.load(open(f'{REPO}/www/data/buses/nyc-road-tunnels.json'))
rt = [d for d in (path(w['p']) for w in road['ways']) if d]
out.append(f'<path d="{" ".join(rt)}" {st} stroke="#3b2a12" stroke-width="1.5"/><path d="{" ".join(rt)}" {st} stroke="#d9a55b" stroke-width="0.85"/>')

# rail tunnels: railroads, then PATH, then the subway
rail = json.load(open(f'{REPO}/www/data/rail/nyc-underground.json'))
groups, seen = {}, set()
for t in rail['tracks']:
    d = path(t['p'])
    if not d: continue
    groups.setdefault((0 if not t['r'] else 1 if t['r'] == 'PATH' else 2, colour(t['r'])), []).append(d)
    if t['r']: seen.update(t['r'].split())
for (k, col), ds in sorted(groups.items(), key=lambda kv: kv[0][0]):
    out.append(f'<path d="{" ".join(ds)}" {st} stroke="{col}" stroke-width="{0.36 if k else 0.26}" stroke-opacity="{1 if k else 0.85}"/>')
nst = 0
for lo, la, n, r in rail['stations']:
    x, y = P(lo, la)
    if 0 < x < W and 0 < y < H:
        nst += 1
        out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="0.75" fill="#fff" stroke="#111" stroke-width="0.28"/>')

# the trains (and the buses in road tunnels) at one moment, as the app's ⛏ Underground drew them (snapshot_trains.mjs)
import re, datetime, zoneinfo
TR = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {'movers': [], 'at': None}
WHEN = datetime.datetime.fromisoformat(TR['at'].replace('Z', '+00:00')).astimezone(zoneinfo.ZoneInfo('America/New_York')) if TR['at'] else None
def sun(x, y, col, r=1.7):
    return (f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r*2.1:.2f}" fill="url(#halo)"/>'
            f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r:.2f}" fill="{col}" stroke="#fff6dc" stroke-width="0.35"/>'
            f'<circle cx="{x-r*0.32:.2f}" cy="{y-r*0.38:.2f}" r="{r*0.45:.2f}" fill="#fffbe6" fill-opacity="0.85"/>')
def tdot(x, y, col, r=1.7):
    return f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r:.2f}" fill="{col}" stroke="#fff" stroke-width="0.45"/>'
def bdot(x, y, r=1.1):
    return f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r:.2f}" fill="#2A5DB0" stroke="#fff" stroke-width="0.35"/>'
out.append('<defs><radialGradient id="halo"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0.75"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>')
ntr = nbus = nsun = 0
for m in sorted(TR['movers'], key=lambda m: (m['kind'] == 'dot' and m['color'] != '#2A5DB0', m['kind'] == 'sun')):
    x, y = P(m['lon'], m['lat'])
    if not (2 < x < W - 2 and 2 < y < H - 2): continue
    if m['kind'] == 'sun':
        col = (re.findall(r'#[0-9A-Fa-f]{6}', m['html'] or '') or ['#888888'])[-1]
        out.append(sun(x, y, col)); nsun += 1
    elif m['color'] == '#2A5DB0':
        out.append(bdot(x, y)); nbus += 1
    else:
        out.append(tdot(x, y, m['color'])); ntr += 1
print(f'in frame: {ntr} trains under, {nsun} in the open, {nbus} buses in tunnels', file=sys.stderr)
# bridge names, over everything
for lo, la, n in [(-73.9964, 40.7057, 'Brooklyn Bridge'), (-73.9905, 40.7065, 'Manhattan Bridge'), (-73.9729, 40.7138, 'Williamsburg Bridge')]:
    x, y = P(lo, la)
    out.append(f'<text x="{x+4:.1f}" y="{y+1.5:.1f}" {F} font-size="4" fill="#b9bcc0" font-style="italic" stroke="#2a3a44" stroke-width="1.2" paint-order="stroke">{n}</text>')
out.append('</g>')
print(f'lines seen: {sorted(seen)}; stations: {nst}', file=sys.stderr)

# ---- title (top left, over Jersey City), legend + scale (bottom left, over the bay) ----
out.append(f'<defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16181b" stop-opacity="0.95"/>'
           f'<stop offset="0.55" stop-color="#16181b" stop-opacity="0.75"/><stop offset="1" stop-color="#16181b" stop-opacity="0"/></linearGradient></defs>'
           f'<rect x="14" y="14" width="304" height="88" rx="3" fill="#16181b" fill-opacity="0.9" stroke="#4a4d52" stroke-width="0.4"/>')
TX, TY = 26, 46
out.append(f'<g {F} fill="#efece5"><text x="{TX}" y="{TY}" font-size="30" font-weight="700" letter-spacing="1.2">UNDER NEW YORK</text>'
           f'<text x="{TX+0.5}" y="{TY+12}" font-size="7.6" fill="#b3b6bb" letter-spacing="0.3">The tunnels beneath Lower Manhattan, Jersey City and Brooklyn</text>'
           f'<rect x="{TX+0.5}" y="{TY+18}" width="60" height="0.7" fill="#d9a55b"/>'
           + (f'<text x="{TX+0.5}" y="{TY+28}" font-size="5.4" fill="#d9c9a3" font-style="italic">{ntr + nsun} trains in these tunnels at {WHEN.strftime("%-I:%M %p").lower().replace(" ", "")} on {WHEN.strftime("%A, %-d %B %Y")}</text>' if WHEN else '') + '</g>')

LEG = [('#EE352E', '1  2  3', 'Seventh Avenue'), ('#00933C', '4  5  6', 'Lexington Avenue'),
       ('#0039A6', 'A  C  E', 'Eighth Avenue'), ('#FF6319', 'B  D  F  M', 'Sixth Avenue'),
       ('#FCCC0A', 'N  Q  R  W', 'Broadway'), ('#996633', 'J  Z', 'Nassau Street'), ('#A7A9AC', 'L', '14th Street'),
       ('#B933AD', '7', 'Flushing'), ('#6CBE45', 'G', 'Crosstown'),
       (PATHC, 'PATH', 'Port Authority Trans-Hudson'), ('#9a9ea4', 'Rail', 'Amtrak, LIRR, NJ Transit'),
       ('#d9a55b', 'Road', 'Holland &amp; Brooklyn–Battery')]
LEG = [l for l in LEG if l[1] in ('PATH', 'Rail', 'Road') or l[1].split()[0] in seen]
ROW = 7.6
ABOUT = [('ABOUT THIS MAP', 'h'), ('Each colored strand is one real track, drawn where it runs beneath', ''), ('the streets. The tunnels are as OpenStreetMap’s volunteers mapped them;', ''), ('each is matched to its line using the MTA’s route data, and the trains', ''), ('are where the MTA’s live feeds placed them at the moment shown above.', ''), ('', ''), ('Author: Edgar Gilchrist', 'b'), ('A byproduct of the Ted’s Birdseye project, built with Claude Code (Anthropic).', ''), ('Map data © OpenStreetMap contributors, shared under the Open', 's'), ('Database License · MTA and PATH schedules and live train feeds ·', 's'), ('NOAA nautical charts (shoreline)', 's')]   # (asked: 'some explanatory text including "Author: Edgar Gilchrist"; built using Claude Code, Open Street Maps')
EXTRA = len(ABOUT) * 5.2 + 8
LX, LY = 132, H - 22 - (len(LEG) + 6.6 + (1 if nsun else 0)) * ROW - EXTRA
iLEG = len(out)
out.append(f'<g {F}><rect x="{LX-11}" y="{LY-14}" width="158" height="{(len(LEG)+6.6+(1 if nsun else 0))*ROW+14+EXTRA}" rx="3" fill="#16181b" fill-opacity="0.9" stroke="#4a4d52" stroke-width="0.4"/>')
for i, (col, lines, name) in enumerate(LEG):
    y = LY + i * ROW
    if lines == 'Road':
        out.append(f'<line x1="{LX}" y1="{y}" x2="{LX+22}" y2="{y}" stroke="#3b2a12" stroke-width="2.6" stroke-linecap="round"/>'
                   f'<line x1="{LX}" y1="{y}" x2="{LX+22}" y2="{y}" stroke="{col}" stroke-width="1.4" stroke-linecap="round"/>')
    else:
        for k in range(3):
            out.append(f'<line x1="{LX}" y1="{y-1.3+k*1.3:.2f}" x2="{LX+22}" y2="{y-1.3+k*1.3:.2f}" stroke="{col}" stroke-width="0.7"/>')
    out.append(f'<text x="{LX+28}" y="{y+1.9}" font-size="5.2" font-weight="700" fill="#efece5">{lines}</text>'
               f'<text x="{LX+62}" y="{y+1.8}" font-size="4.4" fill="#b3b6bb">{name}</text>')
y = LY + len(LEG) * ROW
out.append(f'<circle cx="{LX+11}" cy="{y}" r="1.7" fill="#fff" stroke="#111" stroke-width="0.5"/>'
           f'<text x="{LX+28}" y="{y+1.9}" font-size="5.2" font-weight="700" fill="#efece5">Station</text>')
for j, (fn, txt) in enumerate([(lambda x, y: tdot(x, y, '#EE352E', 2), 'Train in a tunnel'), *([(lambda x, y: sun(x, y, '#FCCC0A', 2), 'Train out in the open')] if nsun else []), (lambda x, y: bdot(x, y, 1.4), 'Bus in a road tunnel')]):
    y += ROW
    out.append(fn(LX + 11, y) + f'<text x="{LX+28}" y="{y+1.9}" font-size="5.2" font-weight="700" fill="#efece5">{txt}</text>')
sy, km = y + ROW * 2.0, 500 / MPM / (PANELS or 1)
out.append(f'<rect x="{LX}" y="{sy-1}" width="{km/2:.2f}" height="2" fill="#efece5"/><rect x="{LX+km/2:.2f}" y="{sy-1}" width="{km/2:.2f}" height="2" fill="none" stroke="#efece5" stroke-width="0.4"/>'
           f'<text x="{LX}" y="{sy+6}" font-size="4" fill="#b3b6bb">0</text><text x="{LX+km:.2f}" y="{sy+6}" font-size="4" fill="#b3b6bb" text-anchor="middle">500 m</text>'
           f'<text x="{LX+km+12:.2f}" y="{sy+1.5}" font-size="4" fill="#b3b6bb">Scale 1 : {round(SCALE * PRINT):,}</text>')
out.append(f'<g transform="translate({LX+138},{sy-1})"><path d="M0,-8 L3,4 L0,2 L-3,4Z" fill="#efece5"/><text y="-10" font-size="4.6" fill="#efece5" text-anchor="middle" font-weight="700">N</text></g></g>')
ay = sy + 16
out.append(f'<line x1="{LX}" y1="{ay-7}" x2="{LX+136}" y2="{ay-7}" stroke="#4a4d52" stroke-width="0.3"/>')
for txt, kind in ABOUT:
    if txt: out.append(f'<text {F} x="{LX}" y="{ay}" font-size="{4.2 if kind == "h" else 3.7}" '
                      f'font-weight="{700 if kind in "hb" and kind else 400}" letter-spacing="{0.8 if kind == "h" else 0}" '
                      f'fill="{"#efece5" if kind in "hb" and kind else "#8e9399" if kind == "s" else "#b3b6bb"}">{txt}</text>')
    ay += 5.2
out.append('</svg>')
if PANELS:   # (the legend's panel alone, grown about its bottom-left corner, made opaque)
    ax, ay = LX - 11, LY - 14 + (len(LEG) + 6.6 + (1 if nsun else 0)) * ROW + 14 + EXTRA
    body = '\n'.join(out[iLEG:-1]).replace('fill-opacity="0.9"', 'fill-opacity="1"')
    out = [out[0], f'<g transform="translate({ax},{ay}) scale({PANELS}) translate({-ax},{-ay})">', body, '</g>', '</svg>']
print('\n'.join(out))
