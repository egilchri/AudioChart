# Under New York postcard: the landscape poster's whole area (36 x 24 in at 1:7800) on a 6 x 4 in card (1:46,800),
# redrawn for the small size: the track bundles as bold strands, a few big labels, the same moment's trains.
# Pages are 6.25 x 4.25 in (1/8 in bleed all round); keep text 1/4 in inside the trim.
# usage: python3 render_postcard.py <repo> <osm.json> <trains.json> <front.svg> <back.svg>
import json, math, sys, re, datetime, zoneinfo
REPO, OSM, TRAINS, FRONT, BACK = sys.argv[1:6]
IN = 25.4
BLEED = IN / 8
TW, TH = 6 * IN, 4 * IN                       # trim
W, H = TW + 2 * BLEED, TH + 2 * BLEED         # page
SAFE = BLEED + IN / 4
SCALE = 7800 * 6                              # the poster's 36 in on 6 in
MPM = SCALE / 1000
cx, cy = -74.0010, 40.7150                    # as the poster
KX, KY = math.cos(math.radians(cy)) * 111320, 110540
P = lambda lo, la: (W / 2 + (lo - cx) * KX / MPM, H / 2 - (la - cy) * KY / MPM)
def path(coords, close=False):
    pts = [P(*c[:2]) for c in coords]
    if not any(-5 < x < W + 5 and -5 < y < H + 5 for x, y in pts): return None
    return 'M' + 'L'.join(f'{x:.3f},{y:.3f}' for x, y in pts) + ('Z' if close else '')

LINE = {'1':'#EE352E','2':'#EE352E','3':'#EE352E','4':'#00933C','5':'#00933C','6':'#00933C','7':'#B933AD',
        'A':'#0039A6','C':'#0039A6','E':'#0039A6','B':'#FF6319','D':'#FF6319','F':'#FF6319','M':'#FF6319',
        'G':'#6CBE45','J':'#996633','Z':'#996633','L':'#A7A9AC','N':'#FCCC0A','Q':'#FCCC0A','R':'#FCCC0A',
        'W':'#FCCC0A','S':'#808183'}
PATHC = '#4a9fd8'
colour = lambda r: '#9a9ea4' if not r else PATHC if r == 'PATH' else LINE.get(r.split()[0], '#808183')
LAND, WATER, PARK = '#3b3c3e', '#2a3a44', '#38403a'   # (water blue as the app's Underground, v1225)
F = "font-family=\"'Avenir Next','Helvetica Neue',Helvetica,Arial,sans-serif\""
st = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'

# ---------------- front ----------------
o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.3f}mm" height="{H:.3f}mm" viewBox="0 0 {W:.3f} {H:.3f}">',
     f'<rect width="{W:.3f}" height="{H:.3f}" fill="{WATER}"/>']
land = json.load(open(f'{REPO}/www/data/regions/new-york-harbor/land.geojson'))
ds = []
for f in land['features']:
    g = f['geometry']
    for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
        rings = [path(r, True) for r in poly]
        if rings[0]: ds.append(''.join(x for x in rings if x))
o.append(f'<path d="{" ".join(ds)}" fill="{LAND}" fill-rule="evenodd"/>')
parks, minor, major = [], [], []
for e in json.load(open(OSM))['elements']:
    t, g = e.get('tags', {}), e.get('geometry')
    if not g: continue
    c = [(p['lon'], p['lat']) for p in g]
    hw = t.get('highway')
    if hw:
        if t.get('tunnel') in ('yes', 'building_passage') or t.get('layer', '0').startswith('-'): continue
        d = path(c)
        if d: (major if hw.startswith(('motorway', 'trunk', 'primary', 'secondary')) else minor).append(d)
    elif t.get('natural') != 'water':
        d = path(c, True); d and parks.append(d)
o.append(f'<path d="{" ".join(parks)}" fill="{PARK}"/>')
o.append(f'<path d="{" ".join(minor)}" {st} stroke="#323336" stroke-width="0.07"/>')
o.append(f'<path d="{" ".join(major)}" {st} stroke="#28292b" stroke-width="0.17"/>')

road = json.load(open(f'{REPO}/www/data/buses/nyc-road-tunnels.json'))
rt = [d for d in (path(w['p']) for w in road['ways']) if d]
o.append(f'<path d="{" ".join(rt)}" {st} stroke="#3b2a12" stroke-width="0.5"/><path d="{" ".join(rt)}" {st} stroke="#d9a55b" stroke-width="0.28"/>')
rail = json.load(open(f'{REPO}/www/data/rail/nyc-underground.json'))
groups = {}
for t in rail['tracks']:
    d = path(t['p'])
    if d: groups.setdefault((0 if not t['r'] else 1 if t['r'] == 'PATH' else 2, colour(t['r'])), []).append(d)
for (k, col), ds in sorted(groups.items(), key=lambda kv: kv[0][0]):
    o.append(f'<path d="{" ".join(ds)}" {st} stroke="{col}" stroke-width="{[0.13, 0.22, 0.26][k]}"/>')
for lo, la, n, r in rail['stations']:
    x, y = P(lo, la)
    if 0 < x < W and 0 < y < H: o.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="0.3" fill="#fff" stroke="#111" stroke-width="0.08"/>')

TR = json.load(open(TRAINS))
WHEN = datetime.datetime.fromisoformat(TR['at'].replace('Z', '+00:00')).astimezone(zoneinfo.ZoneInfo('America/New_York'))
ntr = 0
for m in sorted(TR['movers'], key=lambda m: m['kind'] == 'dot' and m['color'] != '#2A5DB0'):
    x, y = P(m['lon'], m['lat'])
    if not (BLEED < x < W - BLEED and BLEED < y < H - BLEED): continue   # (the poster's trains: those inside its edge)
    if m['kind'] != 'dot': continue
    if m['color'] == '#2A5DB0':
        o.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="0.38" fill="#2A5DB0" stroke="#fff" stroke-width="0.1"/>')
    else:
        ntr += 1; o.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="0.62" fill="{m["color"]}" stroke="#fff" stroke-width="0.15"/>')

def label(lo, la, text, size, fill, italic=False, spacing=0.15, weight=500):
    x, y = P(lo, la)
    return (f'<text x="{x:.2f}" y="{y:.2f}" {F} font-size="{size}" fill="{fill}" text-anchor="middle" letter-spacing="{spacing}" '
            f'font-weight="{weight}"{" font-style=\"italic\"" if italic else ""}>{text}</text>')
for lo, la, n in [(-74.0093, 40.7154, 'TRIBECA'), (-73.9988, 40.7229, 'SOHO'), (-73.9963, 40.7165, 'CHINATOWN'),
                  (-73.9868, 40.7159, 'LOWER EAST SIDE'), (-74.0093, 40.7077, 'FINANCIAL DISTRICT'), (-73.9874, 40.7293, 'EAST VILLAGE'),
                  (-73.9901, 40.7029, 'DUMBO'), (-73.9947, 40.6959, 'BROOKLYN HEIGHTS'), (-74.0359, 40.7150, 'JERSEY CITY'),
                  (-73.9749, 40.6993, 'NAVY YARD')]:
    o.append(label(lo, la, n, 1.45, '#a3a7ac'))
for lo, la, n in [(-74.0230, 40.7210, 'Hudson River'), (-73.9770, 40.7090, 'East River')]:
    o.append(label(lo, la, n, 2.1, '#7f98a6', True, 0.3, 400))
# title, and the moment
X0, Y0 = SAFE, SAFE
o.append(f'<rect x="{X0-2.5:.2f}" y="{Y0-2.5:.2f}" width="52" height="15.2" rx="0.8" fill="#16181b" fill-opacity="0.9"/>'
         f'<g {F}><text x="{X0:.2f}" y="{Y0+4.6:.2f}" font-size="5.6" font-weight="700" fill="#efece5" letter-spacing="0.2">UNDER NEW YORK</text>'
         f'<rect x="{X0:.2f}" y="{Y0+6.4:.2f}" width="12" height="0.25" fill="#d9a55b"/>'
         f'<text x="{X0:.2f}" y="{Y0+10.6:.2f}" font-size="1.75" fill="#d9c9a3" font-style="italic">'
         f'{ntr} trains in the tunnels at {WHEN.strftime("%-I:%M %p").lower().replace(" ", "")}, {WHEN.strftime("%-d %B %Y")}</text></g>')
o.append('</svg>')
open(FRONT, 'w').write('\n'.join(o))

# ---------------- back ----------------
b = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.3f}mm" height="{H:.3f}mm" viewBox="0 0 {W:.3f} {H:.3f}">',
     f'<rect width="{W:.3f}" height="{H:.3f}" fill="#fbfaf7"/><g {F}>']
X, Y = SAFE, SAFE + 4
b.append(f'<text x="{X:.2f}" y="{Y:.2f}" font-size="4" font-weight="700" fill="#1d2024" letter-spacing="0.2">UNDER NEW YORK</text>'
         f'<text x="{X:.2f}" y="{Y+4.2:.2f}" font-size="1.9" fill="#55595f">The tunnels beneath Lower Manhattan,</text>'
         f'<text x="{X:.2f}" y="{Y+6.8:.2f}" font-size="1.9" fill="#55595f">Jersey City and Brooklyn, with the trains</text>'
         f'<text x="{X:.2f}" y="{Y+9.4:.2f}" font-size="1.9" fill="#55595f">in them at {WHEN.strftime("%-I:%M %p").lower().replace(" ", "")} on {WHEN.strftime("%-d %B %Y")}.</text>')
LEG = [('#EE352E', '1 2 3'), ('#00933C', '4 5 6'), ('#0039A6', 'A C E'), ('#FF6319', 'B D F M'), ('#FCCC0A', 'N Q R W'),
       ('#996633', 'J Z'), ('#A7A9AC', 'L'), (PATHC, 'PATH'), ('#9a9ea4', 'Railroads'), ('#d9a55b', 'Road tunnels')]
ly = Y + 16
for i, (col, name) in enumerate(LEG):
    x, y = X + (i // 5) * 26, ly + (i % 5) * 4.1
    if name == 'Road tunnels':
        b.append(f'<line x1="{x}" y1="{y}" x2="{x+7}" y2="{y}" stroke="#3b2a12" stroke-width="1.1" stroke-linecap="round"/><line x1="{x}" y1="{y}" x2="{x+7}" y2="{y}" stroke="{col}" stroke-width="0.6" stroke-linecap="round"/>')
    else:
        b += [f'<line x1="{x}" y1="{y-0.45+k*0.45:.2f}" x2="{x+7}" y2="{y-0.45+k*0.45:.2f}" stroke="{col}" stroke-width="0.28"/>' for k in range(3)]
    b.append(f'<text x="{x+9}" y="{y+0.7:.2f}" font-size="1.9" font-weight="600" fill="#1d2024">{name}</text>')
y = ly + 5 * 4.1 + 1.5
b.append(f'<circle cx="{X+3.5}" cy="{y}" r="0.9" fill="#EE352E" stroke="#fff" stroke-width="0.2"/><text x="{X+9}" y="{y+0.7:.2f}" font-size="1.9" font-weight="600" fill="#1d2024">Train</text>'
         f'<circle cx="{X+29.5}" cy="{y}" r="0.5" fill="#fff" stroke="#1d2024" stroke-width="0.15"/><text x="{X+35}" y="{y+0.7:.2f}" font-size="1.9" font-weight="600" fill="#1d2024">Station</text>')
b.append(f'<text x="{X:.2f}" y="{y+6:.2f}" font-size="1.55" fill="#55595f" font-style="italic">Each colored strand is one track, drawn where it really runs.</text>')
b.append(f'<text x="{X:.2f}" y="{H-SAFE:.2f}" font-size="1.3" fill="#8a8e94">Map data © OpenStreetMap contributors (Open Database License) · MTA and PATH · NOAA</text>')
# the address side
mx = W / 2 + 4
b.append(f'<line x1="{mx:.2f}" y1="{SAFE+4:.2f}" x2="{mx:.2f}" y2="{H-SAFE-2:.2f}" stroke="#c9c6bf" stroke-width="0.25"/>')
b.append(f'<rect x="{W-SAFE-19:.2f}" y="{SAFE:.2f}" width="19" height="22" fill="none" stroke="#c9c6bf" stroke-width="0.25" stroke-dasharray="1 0.8"/>'
         f'<text x="{W-SAFE-9.5:.2f}" y="{SAFE+12:.2f}" font-size="1.6" fill="#b0ada6" text-anchor="middle">STAMP</text>')
for k in range(4):
    yy = H / 2 + 6 + k * 8
    b.append(f'<line x1="{mx+6:.2f}" y1="{yy:.2f}" x2="{W-SAFE:.2f}" y2="{yy:.2f}" stroke="#c9c6bf" stroke-width="0.25"/>')
b.append('</g></svg>')
open(BACK, 'w').write('\n'.join(b))
print(f'postcard: 1:{SCALE:,}; {ntr} trains', file=sys.stderr)
