# The Transbay Tube's dive (asked: "try the transbay tube dive, and ... fit a tugboat on the surface of the water
# above"). 36 x 24 in landscape: the tube's profile from Embarcadero to its Oakland portal, heights exaggerated, and
# beneath it the deepest point at true scale, with a tug passing over.
#   python3 render_tube.py <tube_profile.json> > tube.svg
# tube_profile.json: [lon, lat, s, elevation] every 40 m along one of the tube's tracks (OpenStreetMap's, via
# www/data/rail/sf-bay.json), west to east, the elevation (m, NAVD 88) NOAA NCEI's topobathy (DEM_all) under it.
# True: the seabed and the ground (NOAA), the route and its length (OpenStreetMap), and from BART and the record:
# 3.6 miles of immersed tube in 57 sections, 48 ft by 24 ft, the deepest point 135 ft (41 m) below the surface.
# Approximate, and said so: the tube's line between those (drawn under the seabed in its trench, no steeper than
# 4 per cent, its depth set so its deepest point is BART's 135 ft), its depth under the land at each end.
import json, math, sys
PRO = json.load(open(sys.argv[1]))
S = [p[2] for p in PRO]; G = [p[3] if p[3] is not None else 0.0 for p in PRO]
N = len(S); SL = S[-1]
W, H = 914.4, 609.6
F = "font-family=\"'Avenir Next','Helvetica Neue',Helvetica,Arial,sans-serif\""
DEEP = -135 * 0.3048   # m: BART's deepest point
TH = 7.3               # m: a section's height (24 ft)
wet = [g < -1.0 for g in G]
w0 = next(i for i in range(N) if wet[i]); w1 = N - 1 - next(i for i in range(N) if wet[N - 1 - i])   # (the water's edges along the route)
GS = [sum(G[max(0, i - 7):i + 8]) / len(G[max(0, i - 7):i + 8]) for i in range(N)]   # (the bay floor smoothed over ~600 m: the tube is laid in long straight sections, not to every bump)
def profile(cover):
    ub = []
    for i in range(N):
        if w0 <= i <= w1: ub.append(min(GS[i], G[i] + 2.0) - cover - TH)                  # (in its trench, under the bay)
        elif i < w0: ub.append(GS[i] - 20.0)                              # (under San Francisco: approximate)
        else: ub.append(min(GS[i], G[i]) - (9.0 if i < N - 6 else 1.0))              # (under Oakland's port land, rising to the portal)
    # the highest line under every bound, no steeper than 4 per cent (the bounds' lower envelope, cones of slope 0.04)
    B = ub[:]
    for i in range(1, N): B[i] = min(B[i], B[i - 1] + 0.04 * (S[i] - S[i - 1]))
    for i in range(N - 2, -1, -1): B[i] = min(B[i], B[i + 1] + 0.04 * (S[i + 1] - S[i]))
    return B
lo, hi = 0.0, 15.0
for _ in range(40):
    c = (lo + hi) / 2
    if min(profile(c)) > DEEP: lo = c
    else: hi = c
COVER = (lo + hi) / 2; B = profile(COVER)
ideep = min(range(N), key=lambda i: B[i])
print(f'cover {COVER:.2f} m; deepest {B[ideep]:.1f} m at {S[ideep]:.0f} m; water from {S[w0]:.0f} to {S[w1]:.0f} m', file=sys.stderr)

out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">']
out.append('<defs>'
           '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1219"/><stop offset="1" stop-color="#2a3446"/></linearGradient>'
           '<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5d73"/><stop offset="1" stop-color="#0f2430"/></linearGradient>'
           '<linearGradient id="mud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4a36"/><stop offset="1" stop-color="#2a2219"/></linearGradient>'
           '<linearGradient id="land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b4236"/><stop offset="1" stop-color="#2a2219"/></linearGradient>'
           '<pattern id="silt" width="6" height="4" patternUnits="userSpaceOnUse"><path d="M0,2 Q1.5,1.3 3,2 T6,2" fill="none" stroke="#6b583f" stroke-width="0.25"/></pattern>'
           '<pattern id="gravel" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="0.8" cy="0.8" r="0.45" fill="#8a7a62"/><circle cx="2.2" cy="2.1" r="0.35" fill="#776852"/></pattern>'
           '</defs>')
out.append(f'<rect width="{W}" height="{H}" fill="#121519"/>')

# ════ the profile: 1 : 9,000 along, heights 36 times ════
PX0, PX1 = 20, 894
HX = (PX1 - PX0) / SL            # mm per m along
VZ = 4.0                         # mm per m of height (x 36)
ZT, ZB = 16, -50
PY0 = 92
def Q(s, z): return PX0 + s * HX, PY0 + (ZT - z) * VZ
py1 = Q(0, ZB)[1]
out.append(f'<defs><clipPath id="cpro"><rect x="{PX0}" y="{PY0}" width="{PX1-PX0}" height="{py1-PY0}" rx="2"/></clipPath></defs><g clip-path="url(#cpro)">')
out.append(f'<rect x="{PX0}" y="{PY0}" width="{PX1-PX0}" height="{py1-PY0}" fill="url(#sky)"/>')
# the water, then the ground and seabed over it
x0, y0 = Q(0, 0); x1, _ = Q(SL, 0)
out.append(f'<defs><linearGradient id="seaA" gradientUnits="userSpaceOnUse" x1="0" y1="{y0:.2f}" x2="0" y2="{py1:.2f}"><stop offset="0" stop-color="#2f5d73"/><stop offset="1" stop-color="#0f2430"/></linearGradient></defs>')
out.append(f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{x1-x0:.2f}" height="{py1-y0:.2f}" fill="url(#seaA)"/>')
gp = ' '.join(f'{Q(s, g)[0]:.2f},{Q(s, g)[1]:.2f}' for s, g in zip(S, G))
out.append(f'<polygon points="{Q(0, ZB-5)[0]:.2f},{Q(0, ZB-5)[1]:.2f} {gp} {Q(SL, ZB-5)[0]:.2f},{Q(SL, ZB-5)[1]:.2f}" fill="url(#mud)"/>')
out.append(f'<polygon points="{Q(0, ZB-5)[0]:.2f},{Q(0, ZB-5)[1]:.2f} {gp} {Q(SL, ZB-5)[0]:.2f},{Q(SL, ZB-5)[1]:.2f}" fill="url(#silt)" opacity="0.6"/>')
out.append(f'<polyline points="{gp}" fill="none" stroke="#a08b68" stroke-width="0.5"/>')
# the trench's backfill over the immersed part, then the tube: its two tracks' bore, lit
top = [b + TH for b in B]
bf = ' '.join(f'{Q(S[i], min(G[i], top[i] + COVER))[0]:.2f},{Q(S[i], min(G[i], top[i] + COVER))[1]:.2f}' for i in range(w0, w1 + 1))
tp = ' '.join(f'{Q(S[i], top[i])[0]:.2f},{Q(S[i], top[i])[1]:.2f}' for i in range(w1, w0 - 1, -1))
out.append(f'<polygon points="{bf} {tp}" fill="url(#gravel)" opacity="0.8"/>')
outer = ' '.join(f'{Q(s, t)[0]:.2f},{Q(s, t)[1]:.2f}' for s, t in zip(S, top)) + ' ' + ' '.join(f'{Q(s, b)[0]:.2f},{Q(s, b)[1]:.2f}' for s, b in zip(S[::-1], B[::-1]))
out.append(f'<polygon points="{outer}" fill="#3c4045" stroke="#15171a" stroke-width="0.35"/>')
inner = ' '.join(f'{Q(s, b + TH - 1.4)[0]:.2f},{Q(s, b + TH - 1.4)[1]:.2f}' for s, b in zip(S, B)) + ' ' + ' '.join(f'{Q(s, b + 0.9)[0]:.2f},{Q(s, b + 0.9)[1]:.2f}' for s, b in zip(S[::-1], B[::-1]))
out.append(f'<polygon points="{inner}" fill="#f3e3b8" fill-opacity="0.9"/>')
# the 57 sections' joints, along the immersed length (evenly: their lengths varied)
for k in range(1, 57):
    s = S[w0] + (S[w1] - S[w0]) * k / 57
    i = min(range(N), key=lambda j: abs(S[j] - s))
    (xa, ya), (xb, yb) = Q(s, top[i]), Q(s, B[i])
    out.append(f'<line x1="{xa:.2f}" y1="{ya:.2f}" x2="{xb:.2f}" y2="{yb:.2f}" stroke="#15171a" stroke-width="0.25"/>')
# (no train drawn here: at heights x 36 it would be a smear)
s0 = S[ideep] - 160
for k in range(0):
    a_, b_ = s0 + k * 22, s0 + k * 22 + 21
    ia = min(range(N), key=lambda j: abs(S[j] - a_)); ib = min(range(N), key=lambda j: abs(S[j] - b_))
    pts = [Q(a_, B[ia] + 1.0), Q(b_, B[ib] + 1.0), Q(b_, B[ib] + 4.2), Q(a_, B[ia] + 4.2)]
    out.append('<polygon points="' + ' '.join(f'{x:.2f},{y:.2f}' for x, y in pts) + '" fill="#e4e8ec" stroke="#3a3d40" stroke-width="0.15"/>')
# the water's surface, a little lively
out.append(f'<line x1="{x0:.2f}" y1="{y0:.2f}" x2="{x1:.2f}" y2="{y0:.2f}" stroke="#9cc3d4" stroke-width="0.5"/>')
out.append('</g>')
out.append(f'<rect x="{PX0}" y="{PY0}" width="{PX1-PX0}" height="{py1-PY0}" rx="2" fill="none" stroke="#d9a55b" stroke-width="0.6"/>')

# ── a tug (side view, bow to the right), in metres: 30 m long, drawn at any scale ──
def tug(x, y, k, flip=False):   # x, y: the waterline at its stern; k: mm per m
    sg = -1 if flip else 1
    def T(px, pz): return x + sg * px * k, y - pz * k
    def pl(pts, fill, extra=''): return '<polygon points="' + ' '.join(f'{T(*p)[0]:.2f},{T(*p)[1]:.2f}' for p in pts) + f'" fill="{fill}" {extra}/>'
    o = []
    hull = [(0, 2.4), (-0.2, 0.6), (0.8, -1.8), (3.5, -3.6), (8, -4.4), (21, -4.4), (25.5, -3.0), (28.6, -0.8), (30.2, 1.8), (30.6, 4.0), (26, 3.5), (14, 3.0), (6, 2.7)]
    o.append(pl(hull, '#1d1f22'))
    o.append(pl([(0, 2.4), (6, 2.7), (14, 3.0), (26, 3.5), (30.6, 4.0), (30.4, 3.1), (26, 2.6), (14, 2.1), (6, 1.8), (-0.1, 1.5)], '#b32a22'))   # (its bulwark band)
    o.append(pl([(-0.15, 1.5), (6, 1.8), (14, 2.1), (26, 2.6), (30.4, 3.1), (30.3, 2.7), (26, 2.2), (14, 1.7), (6, 1.4), (-0.2, 1.1)], '#0c0d0e'))   # (rub rail)
    o.append(pl([(5.5, 2.75), (20.5, 3.2), (20.5, 5.8), (5.5, 5.8)], '#e9e4d6', 'stroke="#2a2b2d" stroke-width="0.15"'))      # deckhouse
    o.append(pl([(11, 5.8), (19.5, 5.8), (20.2, 8.6), (10.6, 8.6)], '#f2eee3', 'stroke="#2a2b2d" stroke-width="0.15"'))       # wheelhouse
    o.append(pl([(10.2, 8.6), (20.6, 8.6), (20.6, 9.0), (10.2, 9.0)], '#2a2b2d'))
    for wx in (12.0, 14.3, 16.6, 18.6):
        o.append(pl([(wx, 6.9), (wx + 1.6, 6.9), (wx + 1.7, 8.1), (wx + 0.05, 8.1)], '#26303a'))
    for wx in (7.5, 10.0, 16.0):
        o.append(pl([(wx, 4.0), (wx + 1.0, 4.0), (wx + 1.0, 4.9), (wx, 4.9)], '#26303a'))
    o.append(pl([(7.2, 5.8), (9.4, 5.8), (9.6, 10.4), (7.4, 10.4)], '#d8d2c2', 'stroke="#2a2b2d" stroke-width="0.15"'))       # stack
    o.append(pl([(7.3, 9.0), (9.55, 9.0), (9.6, 9.8), (7.35, 9.8)], '#b32a22'))
    o.append(pl([(7.4, 10.4), (9.6, 10.4), (9.6, 10.9), (7.4, 10.9)], '#1d1f22'))
    o.append(pl([(15.2, 9.0), (15.6, 9.0), (15.6, 14.0), (15.2, 14.0)], '#d8d2c2'))                                         # mast
    o.append(pl([(14.0, 12.4), (16.8, 12.4), (16.8, 12.7), (14.0, 12.7)], '#d8d2c2'))
    for bx, bz in ((29.0, 3.0), (29.9, 1.6), (30.3, 0.2), (29.6, -1.2)):   # tyre fenders at the bow
        cx, cy = T(bx, bz); o.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{0.55*k:.2f}" fill="#111" stroke="#333" stroke-width="{0.08*k:.2f}"/>')
    hx, hy = T(16.4, 14.0); o.append(f'<circle cx="{hx:.2f}" cy="{hy:.2f}" r="{0.25*k:.2f}" fill="#fff6d0"/>')
    # its wake, a few white strokes at the stern
    for d in (1, 2.6, 4.4):
        (xa, ya), (xb, yb) = T(-d, 0.1), T(-d - 3.5, 0.1)
        out_w = f'<line x1="{xa:.2f}" y1="{ya:.2f}" x2="{xb:.2f}" y2="{yb:.2f}" stroke="#dfeef4" stroke-width="{0.35*k:.2f}" stroke-linecap="round" stroke-opacity="0.7"/>'
        o.append(out_w)
    return o
# Bird's-eye's own tug (tug-look.html: ships3d.js tugModel, abeam, 100 px a metre; the image 40 m by 30 m, her middle
# at its centre, the waterline 20 m from its top), the water drawn over her hull below the waterline
import base64, os
TUG = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tug-side.png'), 'rb').read()).decode()   # (inline: an SVG shown as an image loads no files)
def tug_img(cx, wl, k, sea='url(#sea)'):
    o = [f'<image href="{TUG}" x="{cx - 20 * k:.2f}" y="{wl - 20 * k:.2f}" width="{40 * k:.2f}" height="{30 * k:.2f}"/>']
    o.append(f'<rect x="{cx - 17 * k:.2f}" y="{wl:.2f}" width="{34 * k:.2f}" height="{7 * k:.2f}" fill="{sea}" fill-opacity="0.7"/>')
    for d, w in ((-13.5, 5), (-17, 7), (-21.5, 9), (14.6, 2.4)):   # (her wake astern, the wave at her bow)
        o.append(f'<line x1="{cx + d * k:.2f}" y1="{wl:.2f}" x2="{cx + (d - w if d < 0 else d + w) * k:.2f}" y2="{wl:.2f}" stroke="#e6f2f6" stroke-width="{max(0.3, 0.3 * k):.2f}" stroke-linecap="round" stroke-opacity="0.75"/>')
    return o
# on the profile, over the deepest point (not to scale: at the profile's own scale she would be 3 mm long)
xd, _ = Q(S[ideep], 0)
out += tug_img(xd, Q(0, 0)[1], 0.7, 'url(#seaA)')
# labels on the profile
def note(x, y, t, sub=None, anchor='middle', col='#efece5'):
    s = f'<text x="{x:.1f}" y="{y:.1f}" {F} font-size="5" font-weight="700" fill="{col}" text-anchor="{anchor}" stroke="#121519" stroke-width="1.2" paint-order="stroke">{t}</text>'
    if sub: s += f'<text x="{x:.1f}" y="{y+5.2:.1f}" {F} font-size="3.8" fill="#d9c9a3" text-anchor="{anchor}" stroke="#121519" stroke-width="1.1" paint-order="stroke">{sub}</text>'
    return s
xd, yd = Q(S[ideep], B[ideep])
out.append(f'<line x1="{xd:.2f}" y1="{yd:.2f}" x2="{xd:.2f}" y2="{yd+14:.2f}" stroke="#d9a55b" stroke-width="0.4"/>' + note(xd, yd + 19, 'The deepest point: 135 ft (41 m) below the surface', None))
out.append(note(Q(S[w0], 0)[0] - 4, Q(0, 0)[1] - 26, 'SAN FRANCISCO', 'Embarcadero, under Market Street ←', 'end'))
out.append(note(Q(SL, 0)[0] - 4, Q(0, 0)[1] - 26, 'OAKLAND', '→ the portal, and on to West Oakland', 'end'))
out.append(note((Q(S[w0], 0)[0] + Q(S[w1], 0)[0]) / 2 + 120, Q(0, -3)[1] + 2, 'San Francisco Bay', None, 'middle', '#9cc3d4'))
x_, y_ = Q(S[w0] + (S[w1] - S[w0]) * 0.62, -40)
out.append(note(x_, y_, '57 sections, laid in a trench dredged in the bay floor and covered over', None, 'start', '#d9c9a3'))
out.append(f'<text x="{PX0+5}" y="{PY0+9}" {F} font-size="6" font-weight="700" fill="#efece5"><tspan fill="#d9a55b">A</tspan>  West to east, Embarcadero to the Oakland portal</text>'
           f'<text x="{PX0+5}" y="{PY0+14.8}" {F} font-size="3.9" fill="#b3b6bb">1 : {round(1000 / HX):,} along; heights exaggerated {round(VZ / HX)} times · tug not to scale</text>')
bar = 1000 * HX
out.append(f'<rect x="{PX0+6}" y="{py1-8}" width="{bar:.2f}" height="1.4" fill="#efece5"/><text x="{PX0+8+bar:.2f}" y="{py1-6.5}" {F} font-size="3.4" fill="#e3e0d8">1 km</text>')
for zz in (0, -10, -20, -30, -40):   # (a depth scale at the right edge, in feet and metres)
    _, y = Q(SL, zz)
    out.append(f'<line x1="{PX1-10}" y1="{y:.2f}" x2="{PX1-6}" y2="{y:.2f}" stroke="#d9c9a3" stroke-width="0.3"/><text x="{PX1-11.5}" y="{y+1.2:.2f}" {F} font-size="3.2" fill="#d9c9a3" text-anchor="end">{-zz} m · {round(-zz / 0.3048)} ft</text>')

# ════ B: the deepest point, to scale (1 : 250), with a tug over it ════
K = 4.0                                   # mm per m
BX0, BY0, BW, BH = 20, py1 + 14, 520, H - 14 - (py1 + 14)
bz_top = 12                               # m above the surface shown
def R(e, z): return BX0 + BW / 2 + e * K, BY0 + (bz_top - z) * K
gz = G[ideep]
out.append(f'<defs><clipPath id="cb"><rect x="{BX0}" y="{BY0}" width="{BW}" height="{BH}" rx="2"/></clipPath></defs><g clip-path="url(#cb)">')
out.append(f'<rect x="{BX0}" y="{BY0}" width="{BW}" height="{BH}" fill="url(#sky)"/>')
_, ys = R(0, 0); _, yg = R(0, gz)
out.append(f'<defs><linearGradient id="seaB" gradientUnits="userSpaceOnUse" x1="0" y1="{ys:.2f}" x2="0" y2="{BY0+BH:.2f}"><stop offset="0" stop-color="#2f5d73"/><stop offset="1" stop-color="#0f2430"/></linearGradient></defs>')
out.append(f'<rect x="{BX0}" y="{ys:.2f}" width="{BW}" height="{BH:.2f}" fill="url(#seaB)"/>')
# the seabed, the trench (side slopes), its gravel bed and backfill
tb = B[ideep]; tt = tb + TH
half = 15 / 2   # (the section: 48 ft wide)
trench = [R(-90, gz), R(-half - 4 - (gz - (tb - 0.6)) * 1.5, gz), R(-half - 4, tb - 0.6), R(half + 4, tb - 0.6), R(half + 4 + (gz - (tb - 0.6)) * 1.5, gz), R(90, gz), R(90, gz - 30), R(-90, gz - 30)]
out.append('<polygon points="' + ' '.join(f'{x:.2f},{y:.2f}' for x, y in trench) + '" fill="url(#mud)"/>')
out.append('<polygon points="' + ' '.join(f'{x:.2f},{y:.2f}' for x, y in trench) + '" fill="url(#silt)" opacity="0.6"/>')
fill_ = [R(-half - 4 - (gz - (tb - 0.6)) * 1.5, gz), R(-half - 4, tb - 0.6), R(half + 4, tb - 0.6), R(half + 4 + (gz - (tb - 0.6)) * 1.5, gz)]
out.append('<polygon points="' + ' '.join(f'{x:.2f},{y:.2f}' for x, y in fill_) + '" fill="#6d5e48"/><polygon points="' + ' '.join(f'{x:.2f},{y:.2f}' for x, y in fill_) + '" fill="url(#gravel)"/>')
out.append(f'<line x1="{BX0}" y1="{yg:.2f}" x2="{BX0+BW}" y2="{yg:.2f}" stroke="#a08b68" stroke-width="0.5" stroke-dasharray="2 1.2" opacity="0.0"/>')
# the section: a steel shell 48 x 24 ft, flat sides, two bores and a gallery between
xa, ya = R(-half, tt); xb, yb = R(half, tb)
out.append(f'<rect x="{xa:.2f}" y="{ya:.2f}" width="{xb-xa:.2f}" height="{yb-ya:.2f}" rx="{1.6*K:.2f}" fill="#4a4f55" stroke="#15171a" stroke-width="0.5"/>')
for ec in (-4.1, 4.1):
    cx, cy = R(ec, tb + TH / 2)
    out.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{2.75*K:.2f}" fill="#f3e3b8" stroke="#2a2d30" stroke-width="0.4"/>')
    # a BART car, end on, in each bore
    fx, fy = R(ec - 1.6, tb + 1.2 + 3.1); gx, gy = R(ec + 1.6, tb + 1.2)
    out.append(f'<rect x="{fx:.2f}" y="{fy:.2f}" width="{gx-fx:.2f}" height="{gy-fy:.2f}" rx="{0.5*K:.2f}" fill="#e4e8ec" stroke="#3a3d40" stroke-width="0.3"/>'
               f'<rect x="{fx+0.35*K:.2f}" y="{fy+0.45*K:.2f}" width="{gx-fx-0.7*K:.2f}" height="{0.9*K:.2f}" rx="0.8" fill="#26303a"/>')
gx0, gy0 = R(-1.0, tb + TH - 1.6); gx1, gy1 = R(1.0, tb + 1.4)
out.append(f'<rect x="{gx0:.2f}" y="{gy0:.2f}" width="{gx1-gx0:.2f}" height="{gy1-gy0:.2f}" fill="#8c8f93" stroke="#2a2d30" stroke-width="0.3"/>')
# the tug on the surface, at true scale
out += tug_img(BX0 + BW / 2, ys, K, 'url(#seaB)')
out.append('</g>')
out.append(f'<rect x="{BX0}" y="{BY0}" width="{BW}" height="{BH}" rx="2" fill="none" stroke="#d9a55b" stroke-width="0.6"/>')
out.append(f'<text x="{BX0+5}" y="{BY0+9}" {F} font-size="6" font-weight="700" fill="#efece5"><tspan fill="#d9a55b">B</tspan>  At the deepest point, to scale</text>'
           f'<text x="{BX0+5}" y="{BY0+14.8}" {F} font-size="3.9" fill="#b3b6bb">Looking east · 1 : 250 · a 30 m harbor tug over 135 ft of water and tube</text>')
# its measures, down the right side
_, yt_ = R(0, 0); _, yb_ = R(0, tb)
xm = BX0 + BW - 40
out.append(f'<line x1="{xm}" y1="{yt_:.2f}" x2="{xm}" y2="{yb_:.2f}" stroke="#d9c9a3" stroke-width="0.4"/><line x1="{xm-2}" y1="{yt_:.2f}" x2="{xm+2}" y2="{yt_:.2f}" stroke="#d9c9a3" stroke-width="0.4"/><line x1="{xm-2}" y1="{yb_:.2f}" x2="{xm+2}" y2="{yb_:.2f}" stroke="#d9c9a3" stroke-width="0.4"/>'
           f'<text x="{xm+3}" y="{(yt_+yb_)/2:.2f}" {F} font-size="4.6" font-weight="700" fill="#efece5">135 ft</text><text x="{xm+3}" y="{(yt_+yb_)/2+5:.2f}" {F} font-size="3.8" fill="#d9c9a3">41 m</text>')
xl, yl = R(half + 1.2, tb + TH / 2)
out.append(f'<text x="{xl:.2f}" y="{yl:.2f}" {F} font-size="3.8" fill="#efece5">48 ft × 24 ft</text><text x="{xl:.2f}" y="{yl+4.6:.2f}" {F} font-size="3.4" fill="#d9c9a3">two bores, a gallery between</text>')
xl, yl = R(-half - 13, gz + 1.5)
out.append(f'<text x="{xl:.2f}" y="{yl:.2f}" {F} font-size="3.6" fill="#d9c9a3" text-anchor="end">the bay floor</text>')

# ════ title and notes ════
out.append(f'<g {F}><text x="20" y="40" font-size="22" font-weight="700" fill="#efece5" letter-spacing="0.8">The Transbay Tube</text>'
           f'<text x="22" y="53" font-size="7" fill="#d9c9a3">BART’s dive under San Francisco Bay</text><rect x="22" y="58" width="60" height="0.7" fill="#d9a55b"/></g>')
TX = BX0 + BW + 22
NOTE = [('FACTS', 'h'), ('3.6 miles (5.8 km) of immersed tube, in 57 steel sections,', ''), ('each about 48 ft wide and 24 ft high, floated out, sunk into', ''),
        ('a trench dredged in the bay floor and covered over with sand', ''), ('and gravel. Its deepest point is 135 ft (41 m) below the', ''),
        ('surface. Trains have run through it since 1974.', ''), ('', ''), ('ABOUT THIS DRAWING', 'h'), ('True: the bay floor and the ground along the route (NOAA', ''),
        ('NCEI topobathy), the route and its length (OpenStreetMap),', ''), ('the figures above (BART; Wikipedia). Drawn approximate:', ''),
        ('the tube’s line between them, set under the bay floor no', ''), ('steeper than 4 per cent, its deepest point at BART’s 135 ft;', ''),
        ('its depth under the land at each end; the joints evenly', ''), ('spaced (the sections’ lengths varied). The tug is Bird’s-eye’s', ''), ('own model of a harbor tug, not a particular boat.', ''), ('', ''),
        ('Edgar Gilchrist · a byproduct of the Ted’s Birdseye project,', 's'), ('built with Claude Code (Anthropic)', 's'),
        ('Route © OpenStreetMap contributors (ODbL) · NOAA NCEI', 's')]
ty = BY0 + 8
for t, k in NOTE:
    if t: out.append(f'<text x="{TX}" y="{ty:.1f}" {F} font-size="{4.4 if k == "h" else 3.9 if k == "" else 3.3}" font-weight="{700 if k == "h" else 400}" letter-spacing="{0.8 if k == "h" else 0}" fill="{"#efece5" if k == "h" else "#8e9399" if k == "s" else "#b3b6bb"}">{t}</text>')
    ty += 5.6
out.append('</svg>')
print('\n'.join(out))
