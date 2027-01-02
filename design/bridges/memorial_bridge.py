# Portsmouth's Memorial Bridge (2013), whole: run after build_bridges.py piscataqua and build_streets.py, the first of which draws OpenStreetMap's five
# pieces of it each as a bridge of its own, down to the ground at both ends.
#
#   python3 design/bridges/memorial_bridge.py
#
# The deck, the trusses' tops and the towers' as the 2019 USGS lidar has them (NAVD88, m; the last 40 m, past the lidar in hand, at the
# same slope). Its Portsmouth end forks over State Street's foot: Dutton Avenue coming on, Scott Avenue going off, a lane each.
import json, math, os
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'data', 'bridges', 'piscataqua.json'); J = json.load(open(f))
LINE = [(-70.753141, 43.078116), (-70.753097, 43.078171), (-70.753069, 43.078215), (-70.753017, 43.07832), (-70.752967, 43.078457), (-70.752805, 43.078896), (-70.752718, 43.079126), (-70.75243, 43.079918), (-70.752138, 43.080717), (-70.752097, 43.080824), (-70.751856, 43.081482)]
DECK = [(43.07812, 7.9), (43.07832, 8.2), (43.07861, 8.5), (43.07891, 8.8), (43.07913, 9.1), (43.07949, 9.35), (43.07992, 9.0), (43.08035, 8.55), (43.08072, 8.1), (43.081, 7.8), (43.08113, 7.6), (43.08149, 7.1)]
def at(la):
    for (a, h), (b, k) in zip(DECK, DECK[1:]):
        if la <= b: return round(h + (k - h) * max(0, la - a) / (b - a), 2)
    return DECK[-1][1]
SPANS = [(43.07832, 43.079126), (43.079126, 43.079918), (43.079918, 43.080717)]; KNOTS = [s for q in SPANS for s in q]; pts = []
for (x0, y0), (x1, y1) in zip(LINE, LINE[1:]):
    n = max(1, round(math.hypot((x1 - x0) * 81300, (y1 - y0) * 111000) / 8)); pts += [[round(x0 + (x1 - x0) * i / n, 6), round(y0 + (y1 - y0) * i / n, 6)] for i in range(n)]
pts.append([*LINE[-1]]); pts = [[lo, la, at(la)] for lo, la in pts]; pts += [[-70.751782, 43.081688, 7.3], [-70.751627, 43.082091, 7.0]]   # (its Kittery end carried on along Route 1 to firm ground: the 10 m ground falls away to the river under the approach)
near = lambda la: min(range(len(pts)), key=lambda i: abs(pts[i][1] - la)); truss = []
for a, b in SPANS:
    i0, i1 = near(a), near(b); truss.append({'i0': i0, 'i1': i1, 'above': [1.5 if i in (i0, i1) else 6.1 for i in range(i0, i1 + 1)], 'below': 0})
pier = lambda la: [*pts[near(la)][:2], round(at(la) - 1.6, 1), 15]; tower = lambda lo, la: {'lon': lo, 'lat': la, 'top': 57.0, 'az': 15, 'kind': 'lift', 'w': 14.6, 'deck': at(la)}
base = {'kind': 'girder', 'color': 0x8f9aa0, 'depth': 1.3, 'road': 1, 'towers': [], 'cables': [], 'truss': [], 'blocks': [], 'piers': []}
main = {'name': 'Memorial Bridge', 'short': 'Memorial Bridge', **base, 'kind': 'truss', 'w': 14.4, 'pts': pts, 'piers': [pier(la) for la in (43.07832, 43.080717, 43.081)], 'towers': [tower(-70.752718, 43.079126), tower(-70.75243, 43.079918)], 'truss': truss}
def opened(pts, at, thin=0.5, thick=3.5):   # (2027-01-01) Harbour Place and State Street go round under the ramps' ends: solid to `at` metres along, a thin deck from there to the bridge ([lon, lat, height, depth])
    mx = 111320 * math.cos(math.radians(pts[0][1])); s = 0; out = []
    for a, b in zip(pts, pts[1:]):
        l = math.hypot((b[0] - a[0]) * mx, (b[1] - a[1]) * 110574); out.append([*a[:3], thick if s < at else thin])
        if s < at <= s + l: out += [[round(a[0] + (b[0] - a[0]) * k, 7), round(a[1] + (b[1] - a[1]) * k, 7), round(a[2] + (b[2] - a[2]) * k, 2), d] for k, d in (((at - s) / l, thick), ((at - s + 0.03) / l, thin))]
        s += l
    return out + [[*pts[-1][:3], thin]]
ramp = lambda name, ends: {'name': name, 'short': 'Memorial Bridge', **base, 'depth': 3.5, 'w': 7.6, 'minor': True, 'pts': ends, 'road': 2}   # (road 2: roadway from edge to edge)
# the two avenues' last blocks go up to it between walls: with it, at their measured heights, not draped on the 10 m ground, which has no such bank
DUTTON = [(-70.75351, 43.077725, None), (-70.753475, 43.077754, 6.95), (-70.75338, 43.077804, 7.15), (-70.753209, 43.077966, 7.55), (-70.753141, 43.078116, 7.85)]
SCOTT = [(-70.753977, 43.077898, None), (-70.75385, 43.07791, 6.7), (-70.75365, 43.077935, 6.9), (-70.75345, 43.07799, 7.3), (-70.753276, 43.078044, 7.55), (-70.753141, 43.078116, 7.85)]
J['bridges'] = [b for b in J['bridges'] if b['short'] != 'Memorial Bridge'] + [main, ramp('Dutton Avenue ramp', opened([list(p) for p in DUTTON], 34)), ramp('Scott Avenue ramp', opened([list(p) for p in SCOTT], 58.5))]
# Route 1 on into Kittery, over the back channel: asphalt between its walks as the big bridge's, near level from the island to where the avenues
# split, as the road is (the 10 m ground dips to the water at both its ends, and its builder's guess was a hump between)
for b in J['bridges']:
    if b['name'] == 'Badger Island Bridge':
        L = [(-70.750833, 43.084243), (-70.750897, 43.084084), (-70.751384, 43.082766), (-70.751436, 43.082613), (-70.751466, 43.082534), (-70.751525, 43.082371)]; q = []
        for (x0, y0), (x1, y1) in zip(L, L[1:]): n = max(1, round(math.hypot((x1 - x0) * 81300, (y1 - y0) * 111000) / 10)); q += [[round(x0 + (x1 - x0) * i / n, 6), round(y0 + (y1 - y0) * i / n, 6), 6.5] for i in range(n)]
        q.append([*L[-1], 6.95]); q[0][2] = 5.95; b.update(road=1, w=11.2, depth=1.3, pts=q); [p.__setitem__(2, 5.0) for p in b['piers']]
st = os.path.join(os.path.dirname(f), '..', 'streets', 'portsmouth.json'); W = json.load(open(st)); same = lambda p, q: abs(p[0] - q[0]) < 2e-6 and abs(p[1] - q[1]) < 2e-6
gone = [w for w in W['ways'] if (w.get('n'), True) in (('Dutton Avenue', any(same(w['p'][0], q) for q in DUTTON)), ('Scott Avenue', same(w['p'][0], SCOTT[4])))]
W['ways'] = [w for w in W['ways'] if w not in gone]; json.dump(W, open(st, 'w'), separators=(',', ':'), ensure_ascii=False); print(len(gone), 'streets now ramps:', [w['n'] for w in gone])
json.dump(J, open(f, 'w'), separators=(',', ':'))
# the buildings OpenStreetMap has standing on it (its lift's machinery and cabins) drawn as houses: not wanted there
t = os.path.join(os.path.dirname(f), '..', 'buildings', 'portsmouth.json'); T = json.load(open(t)); off = lambda b: min(math.hypot((sum(p[0] for p in b['p']) / len(b['p']) - x) * 81300, (sum(p[1] for p in b['p']) / len(b['p']) - y) * 111000) for x, y, _ in pts)
n = len(T['buildings']); T['buildings'] = [b for b in T['buildings'] if off(b) > 14]; json.dump(T, open(t, 'w'), separators=(',', ':')); print(n - len(T['buildings']), 'buildings taken off it')
print(len(J['bridges']), 'bridges; the deck', len(pts), 'points')
