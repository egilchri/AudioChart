# Under Boston (v1227, asked: "Let's make a poster out of the Boston underground, like we did for New York City"):
# 36 x 24 in, 1:8500, north up, the T's tunnels from Harvard to East Boston and the Seaport, as the app's ⛏ Underground
# draws them, over a street base; the T's trains at one moment (snapshot_trains.mjs boston-harbor 42.3565 -71.077).
# The land and water come from OpenStreetMap (build_water.py: the chart's land only knows the harbor).
# usage: python3 render_under_boston.py <repo> <osm.json> <water.geojson> <trains.json> > boston.svg
import json, math, sys
REPO, OSM, WATERF = sys.argv[1], sys.argv[2], sys.argv[3]
sys.argv = sys.argv[:3] + sys.argv[4:]   # (the trains as argv[3], as below)
W, H = 914.4, 609.6                     # mm
SCALE = 8500
MPM = SCALE / 1000                      # metres per mm
cx, cy = -71.0770, 42.3565              # Harvard to East Boston, Charlestown to South Boston
KX, KY = math.cos(math.radians(cy)) * 111320, 110540

def P(lo, la):
    return W / 2 + (lo - cx) * KX / MPM, H / 2 - (la - cy) * KY / MPM

def path(coords, close=False):
    pts = [P(*c[:2]) for c in coords]
    if not any(-20 < x < W + 20 and -20 < y < H + 20 for x, y in pts): return None
    return 'M' + 'L'.join(f'{x:.2f},{y:.2f}' for x, y in pts) + ('Z' if close else '')

LINE = {'Red': '#DA291C', 'M': '#DA291C', 'Orange': '#ED8B00', 'Blue': '#003DA5', 'B': '#00843D', 'C': '#00843D', 'D': '#00843D', 'E': '#00843D'}
SILVER = '#9aa3ab'
def colour(r):
    if not r: return '#8a8f96'
    r0 = r.split()[0]
    return SILVER if r0.startswith('SL') else LINE.get(r0, '#808183')

# the app's look: the street map greyed and darkened (land mid-grey, streets darker, water a shade under)
LAND, WATER, PARK = '#3b3c3e', '#2a3a44', '#38403a'   # (water blue as the app's Underground, v1225)
F = "font-family=\"'Avenir Next','Helvetica Neue',Helvetica,Arial,sans-serif\""
out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">',
       '<defs><clipPath id="frame"><rect width="100%" height="100%"/></clipPath></defs>',
       f'<rect width="{W}" height="{H}" fill="{WATER}"/>', '<g clip-path="url(#frame)">']

out.append(f'<rect width="{W}" height="{H}" fill="{LAND}"/>')   # (land, and the water over it)
wat = json.load(open(WATERF))
ds = []
for f in wat['features']:
    g = f['geometry']
    for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'] if g['type'] == 'MultiPolygon' else []):
        rings = [path(r, True) for r in poly]
        if rings[0]: ds.append(''.join(x for x in rings if x))
out.append(f'<path d="{" ".join(ds)}" fill="{WATER}" fill-rule="evenodd"/>')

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
PL = [(-71.0797, 42.3507, 'BACK BAY'), (-71.0679, 42.3492, 'BAY VILLAGE'), (-71.0678, 42.3587, 'BEACON HILL'),
      (-71.1067, 42.3596, 'CAMBRIDGEPORT'), (-71.0620, 42.3779, 'CHARLESTOWN'), (-71.0626, 42.3513, 'CHINATOWN'),
      (-71.0556, 42.3558, 'DOWNTOWN'), (-71.0392, 42.3751, 'EAST BOSTON'), (-71.0799, 42.3710, 'EAST CAMBRIDGE'),
      (-71.0972, 42.3488, 'FENWAY–KENMORE'), (-71.0574, 42.3511, 'LEATHER DISTRICT'),
      (-71.0901, 42.3601, 'MIT'), (-71.1053, 42.3727, 'MID-CAMBRIDGE'), (-71.0545, 42.3651, 'NORTH END'),
      (-71.0422, 42.3463, 'SEAPORT'), (-71.0738, 42.3428, 'SOUTH END'),
      (-71.0639, 42.3639, 'WEST END'), (-71.1020, 42.3345, 'MISSION HILL'), (-71.0964, 42.3646, 'THE PORT'),
      (-71.0328, 42.3654, 'JEFFRIES POINT')]
out += [label(lo, la, n) for lo, la, n in PL]
WL = [(-71.0950, 42.3545, 'Charles River', 7), (-71.0420, 42.3600, 'Boston Harbor', 7),
      (-71.0525, 42.3480, 'Fort Point Channel', 3.6), (-71.0365, 42.3420, 'Reserved Channel', 3.6)]
out += [label(lo, la, n, s, '#7f98a6', True, 1.2 if s > 5 else 0.4, 400) for lo, la, n, s in WL]

# road tunnels
road = json.load(open(f'{REPO}/www/data/buses/boston-road-tunnels.json'))
rt = [d for d in (path(w['p']) for w in road['ways']) if d]
out.append(f'<path d="{" ".join(rt)}" {st} stroke="#3b2a12" stroke-width="0.95" stroke-opacity="0.8"/><path d="{" ".join(rt)}" {st} stroke="#c9995a" stroke-width="0.5" stroke-opacity="0.75"/>')   # (quieter than New York's: Boston has more road tunnel than subway)

# rail tunnels: railroads, then the Silver Line's Transitway, then the T
rail = json.load(open(f'{REPO}/www/data/rail/boston-underground.json'))
groups, seen = {}, set()
for t in rail['tracks']:
    d = path(t['p'])
    if not d: continue
    groups.setdefault((0 if not t['r'] else 1 if t['r'].startswith('SL') else 2, colour(t['r'])), []).append(d)
    if t['r']: seen.update(t['r'].split())
for (k, col), ds in sorted(groups.items(), key=lambda kv: kv[0][0]):
    out.append(f'<path d="{" ".join(ds)}" {st} stroke="{col}" stroke-width="{[0.26, 0.9, 0.38][k]}" stroke-opacity="{1 if k else 0.85}"/>')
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
for lo, la, n in [(-71.0745, 42.3618, 'Longfellow Bridge'), (-71.0602, 42.3695, 'Zakim Bridge'), (-71.0912, 42.3542, 'Harvard Bridge'), (-71.1095, 42.3508, 'BU Bridge')]:
    x, y = P(lo, la)
    out.append(f'<text x="{x+4:.1f}" y="{y+1.5:.1f}" {F} font-size="4" fill="#b9bcc0" font-style="italic" stroke="#2a3a44" stroke-width="1.2" paint-order="stroke">{n}</text>')
out.append('</g>')
print(f'lines seen: {sorted(seen)}; stations: {nst}', file=sys.stderr)

# ---- title (top left, over Jersey City), legend + scale (bottom left, over the bay) ----
TBX = 90   # (the title over Somerville and East Cambridge, clear of the Red Line at Harvard)
out.append(f'<defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16181b" stop-opacity="0.95"/>'
           f'<stop offset="0.55" stop-color="#16181b" stop-opacity="0.75"/><stop offset="1" stop-color="#16181b" stop-opacity="0"/></linearGradient></defs>'
           f'<rect x="{TBX}" y="14" width="250" height="88" rx="3" fill="#16181b" fill-opacity="0.9" stroke="#4a4d52" stroke-width="0.4"/>')
TX, TY = TBX + 12, 46
out.append(f'<g {F} fill="#efece5"><text x="{TX}" y="{TY}" font-size="30" font-weight="700" letter-spacing="1.2">UNDER BOSTON</text>'
           f'<text x="{TX+0.5}" y="{TY+12}" font-size="7.6" fill="#b3b6bb" letter-spacing="0.3">The T’s tunnels beneath Boston and Cambridge</text>'
           f'<rect x="{TX+0.5}" y="{TY+18}" width="60" height="0.7" fill="#d9a55b"/>'
           + (f'<text x="{TX+0.5}" y="{TY+28}" font-size="5.4" fill="#d9c9a3" font-style="italic">{ntr} trains in these tunnels and {nsun} out in the open at {WHEN.strftime("%-I:%M %p").lower().replace(" ", "")} on {WHEN.strftime("%A, %-d %B %Y")}</text>' if WHEN else '') + '</g>')

LEG = [('#DA291C', 'Red', 'Alewife – Ashmont / Braintree'), ('#ED8B00', 'Orange', 'Oak Grove – Forest Hills'),
       ('#003DA5', 'Blue', 'Wonderland – Bowdoin'), ('#00843D', 'Green', 'B  C  D  E branches'),
       (SILVER, 'Silver', 'SL1  SL2  SL3 Transitway'), ('#8a8f96', 'Rail', 'Commuter rail, Amtrak'),
       ('#d9a55b', 'Road', 'The Big Dig, Ted Williams, Mass Pike')]
ROW = 7.6
ABOUT = [('ABOUT THIS MAP', 'h'), ('Each colored strand is one real track, drawn where it runs beneath', ''), ('the streets. The tunnels are as OpenStreetMap’s volunteers mapped them;', ''), ('each is matched to its line using the MBTA’s route data, and the trains', ''), ('are where the MBTA’s live feed placed them at the moment shown above.', ''), ('', ''), ('Author: Edgar Gilchrist', 'b'), ('A byproduct of the Ted’s Birdseye project, built with Claude Code (Anthropic).', ''), ('Map data © OpenStreetMap contributors (tunnels, streets, water,', 's'), ('names), shared under the Open Database License · MBTA schedules', 's'), ('and live train feed', 's')]   # (asked: 'some explanatory text including "Author: Edgar Gilchrist"; built using Claude Code, Open Street Maps')
EXTRA = 0   # (Boston: the about text in its own panel, bottom left over Longwood, clear of the Seaport's tunnels)
LX, LY = W - 190, H - 22 - (len(LEG) + 5.6 + (1 if nsun else 0)) * ROW - EXTRA   # (over South Boston and the harbor)
out.append(f'<g {F}><rect x="{LX-11}" y="{LY-14}" width="158" height="{(len(LEG)+5.6+(1 if nsun else 0))*ROW+14+EXTRA}" rx="3" fill="#16181b" fill-opacity="0.9" stroke="#4a4d52" stroke-width="0.4"/>')
for i, (col, lines, name) in enumerate(LEG):
    y = LY + i * ROW
    if lines == 'Road':
        out.append(f'<line x1="{LX}" y1="{y}" x2="{LX+22}" y2="{y}" stroke="#3b2a12" stroke-width="2.6" stroke-linecap="round"/>'
                   f'<line x1="{LX}" y1="{y}" x2="{LX+22}" y2="{y}" stroke="{col}" stroke-width="1.4" stroke-linecap="round"/>')
    else:
        for k in range(3):
            out.append(f'<line x1="{LX}" y1="{y-1.3+k*1.3:.2f}" x2="{LX+22}" y2="{y-1.3+k*1.3:.2f}" stroke="{col}" stroke-width="0.7"/>')
    out.append(f'<text x="{LX+28}" y="{y+1.9}" font-size="5.2" font-weight="700" fill="#efece5">{lines}</text>'
               f'<text x="{LX+52}" y="{y+1.8}" font-size="4.4" fill="#b3b6bb">{name}</text>')
y = LY + len(LEG) * ROW
out.append(f'<circle cx="{LX+11}" cy="{y}" r="1.7" fill="#fff" stroke="#111" stroke-width="0.5"/>'
           f'<text x="{LX+28}" y="{y+1.9}" font-size="5.2" font-weight="700" fill="#efece5">Station</text>')
for j, (fn, txt) in enumerate([(lambda x, y: tdot(x, y, '#DA291C', 2), 'Train in a tunnel'), *([(lambda x, y: sun(x, y, '#00843D', 2), 'Train out in the open')] if nsun else [])]):
    y += ROW
    out.append(fn(LX + 11, y) + f'<text x="{LX+28}" y="{y+1.9}" font-size="5.2" font-weight="700" fill="#efece5">{txt}</text>')
sy, km = y + ROW * 2.0, 500 / MPM
out.append(f'<rect x="{LX}" y="{sy-1}" width="{km/2:.2f}" height="2" fill="#efece5"/><rect x="{LX+km/2:.2f}" y="{sy-1}" width="{km/2:.2f}" height="2" fill="none" stroke="#efece5" stroke-width="0.4"/>'
           f'<text x="{LX}" y="{sy+6}" font-size="4" fill="#b3b6bb">0</text><text x="{LX+km:.2f}" y="{sy+6}" font-size="4" fill="#b3b6bb" text-anchor="middle">500 m</text>'
           f'<text x="{LX+km+12:.2f}" y="{sy+1.5}" font-size="4" fill="#b3b6bb">Scale 1 : {SCALE:,}</text>')
out.append(f'<g transform="translate({LX+138},{sy-1})"><path d="M0,-8 L3,4 L0,2 L-3,4Z" fill="#efece5"/><text y="-10" font-size="4.6" fill="#efece5" text-anchor="middle" font-weight="700">N</text></g></g>')
LX = 24; AH = len(ABOUT) * 5.2 + 12; ay = H - 22 - AH + 13
out.append(f'<rect x="{LX-11}" y="{H-22-AH}" width="158" height="{AH+8}" rx="3" fill="#16181b" fill-opacity="0.9" stroke="#4a4d52" stroke-width="0.4"/>')
for txt, kind in ABOUT:
    if txt: out.append(f'<text {F} x="{LX}" y="{ay}" font-size="{4.2 if kind == "h" else 3.7}" '
                      f'font-weight="{700 if kind in "hb" and kind else 400}" letter-spacing="{0.8 if kind == "h" else 0}" '
                      f'fill="{"#efece5" if kind in "hb" and kind else "#8e9399" if kind == "s" else "#b3b6bb"}">{txt}</text>')
    ay += 5.2
out.append('</svg>')
print('\n'.join(out))
