# The Quality Patrol drone's round: design/drone/<region>.json → www/data/drone/<region>.json (drone3d.js).
#
#   python3 design/drone/build_drone.py piscataqua
#
# Each leg follows one street's middle (www/data/streets/) `h` metres up. It fails if a tree, a building or a lamp is in the way:
# half its span and half a metre to spare of any crown (www/data/trees/), 3 m over or beside any roof.
import json, math, os, sys
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'data'); rid = sys.argv[1]; L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), rid + '.json')))
load = lambda *a: json.load(open(os.path.join(W, *a))); STEP, HALF, LAMP = 3.0, 0.82, 10.0; pts, hs, stops, bad = [], [], [], []
for leg in L['legs']:
    ways = [w['p'] for w in load('streets', leg['streets'] + '.json')['ways'] if w.get('n') == leg['street']]; line = ways.pop(0)
    while ways:   # its pieces, end to end
        for w in ways:
            if w[0] == line[-1]: line = line + w[1:]; break
            if w[-1] == line[0]: line = w[:-1] + line; break
        else: raise SystemExit('pieces that do not join: ' + leg['street'])
        ways.remove(w)
    my = 110574.0; mx = 111320 * math.cos(math.radians(line[0][1])); X = [((a - line[0][0]) * mx, (b - line[0][1]) * my) for a, b in line]; D = [0]
    for a, b in zip(X, X[1:]): D.append(D[-1] + math.dist(a, b))
    T = load('trees', leg['streets'] + '.json'); w0, s0 = T['boxes'][0][:2]; t = T['trees']; trees = [((w0 + t[i] / 1e6 - line[0][0]) * mx, (s0 + t[i + 1] / 1e6 - line[0][1]) * my, t[i + 2] / 10, t[i + 3] / 10) for i in range(0, len(t), 4)]
    roofs = [([((p[0] - line[0][0]) * mx, (p[1] - line[0][1]) * my) for p in b['p']], b['r']) for b in load('buildings', leg['streets'] + '.json')['buildings']]
    first, n, tight = len(pts), int((D[-1] - 16) / STEP), []
    for i in range(n + 1):
        s = 8 + i * STEP; k = max(j for j in range(len(D) - 1) if D[j] <= s); f = (s - D[k]) / (D[k + 1] - D[k]); x, y = (X[k][c] + (X[k + 1][c] - X[k][c]) * f for c in (0, 1))
        gap = min(math.hypot(a - x, b - y) - r for a, b, h, r in trees if h > leg['h'] - 1.5); tight.append(gap)
        if gap < HALF + 0.5: bad.append(('tree', round(s), round(gap, 2)))
        for q, r in roofs:
            if r + 3 > leg['h'] and min(math.hypot(a - x, b - y) for a, b in q) < 3: bad.append(('roof', round(s), r))
        pts.append([round(line[0][0] + x / mx, 7), round(line[0][1] + y / my, 7)]); hs.append(leg['h'])
    if leg['h'] < LAMP: bad.append(('lamps', leg['h']))
    mid = pts[(first + len(pts)) // 2]; stops.append({'name': leg['name'], 'what': leg['what'], 'at': mid, 's0': first * STEP, 's1': (len(pts) - 1) * STEP}); print(leg['name'], round(D[-1]), 'm; the nearest crown', round(min(tight), 2), 'm from its line')
if bad: raise SystemExit('in the way: ' + str(bad[:12]))
os.makedirs(os.path.join(W, 'drone'), exist_ok=True); json.dump({'name': L['name'], 'pace': L['pace'], 'step': STEP, 'pts': pts, 'h': hs, 'stops': stops}, open(os.path.join(W, 'drone', rid + '.json'), 'w'), separators=(',', ':')); print(len(pts), 'points;', round(2 * len(pts) * STEP / L['pace'] / 60, 1), 'min there and back')
