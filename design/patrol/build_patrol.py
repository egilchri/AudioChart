#!/usr/bin/env python3
"""The Quality Patrol helicopter's round (www/js/patrol3d.js), asked: "Let's have special helicopters, labelled 'Quality Patrol',
who's job is to survey improved scenes". One script for every region. To add a place, add its line to design/patrol/<region>.json:
  {"name": "Van Ness Avenue", "at": [lon, lat], "what": "red bus lanes", "v": 1364, "linger": 45, "up": 80}
  or, for somewhere best seen from one side, instead of circling it she stops and hovers, facing it:
  {"name": "Custom House Tower", "at": [lon, lat], "what": "the tower and its four clocks", "v": 1362, "linger": 20, "up": 120, "from": 65, "dist": 330}
    from: which side of it she stands on, a bearing (90: she's east of it, looking west); dist: how far off, metres
  "hold": true on a line leaves that place out for now
    what: what was improved, as it's to be read and spoken; v: the version it came in; linger: seconds spent circling it;
    up: metres over the ground there. If wanted: "r": how wide she circles, metres (120); "say": the name spelled for the voice
  "tall", if wanted: [name, lon, lat, top in metres above the sea] of anything high that's in none of the data files read below
then run it, and give the region `patrol: true` in www/js/regions3d.js:
  python3 design/patrol/build_patrol.py [region ...]   → www/data/patrol/<region>.json   (all of them, with no region)
She goes round the places in the order listed and back to the first. Each is circled to the left, so it's at the passenger's
window, and she goes from circle to circle along the straight line that touches both. tops: the least height that keeps her UP
clear of the roofs, landmarks and bridge towers within REACH of her. The ground's own height is added by the page, off its terrain.
Run it again after a region's building tiles are rebuilt."""
import glob, itertools, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, '..', '..', 'www/data')
SIDE, REACH, STEP, UP, CRUISE, R0, PACE, BEND = 40, 80, 40, 30, 110, 120, 13.4, 60
TAU = 2 * math.pi

def build(region):
    L = json.load(open(os.path.join(HERE, f'{region}.json'))); Q = [q for q in L['places'] if not q.get('hold')]; n = len(Q); assert n > 1, 'she needs two places at least'
    KY = 111320; KX = KY * math.cos(math.radians(Q[0]['at'][1])); M = lambda lon, lat: (lon * KX, lat * KY)
    C = [M(*q['at']) for q in Q]; R = [q.get('r', R0) for q in Q]
    for i, q in enumerate(Q):   # (one she hovers at: her bend is round where she stands)
        if 'from' in q: a = math.radians(q['from']); C[i] = (C[i][0] + math.sin(a) * q['dist'], C[i][1] + math.cos(a) * q['dist']); R[i] = BEND
    for i in range(n):
        j = (i + 1) % n; assert math.dist(C[i], C[j]) > R[i] + R[j] + 100, f"{Q[i]['name']} and {Q[j]['name']} are too close together: make them one, or their circles (r) smaller"
    # from circle to circle by the line that touches both. W: which way she goes round each, 1 to the left (the middle on her left), -1 to
    # the right: always to the left round a place, whichever turns her least where she only stops
    def ways(W):
        out, back = [0] * n, [0] * n   # (out[i]: the angle on circle i she leaves it at; back[i]: where she joins it)
        for i in range(n):
            j = (i + 1) % n; dx, dy = C[j][0] - C[i][0], C[j][1] - C[i][1]; go = math.atan2(dy, dx) - math.asin((W[j] * R[j] - W[i] * R[i]) / math.hypot(dx, dy)); out[i] = go - W[i] * math.pi / 2; back[j] = go - W[j] * math.pi / 2
        return out, back, [W[i] * (out[i] - back[i]) % TAU for i in range(n)]
    pick = [(1, -1) if 'from' in q else (1,) for q in Q]; W = [p[0] for p in pick]
    for _ in range(4):   # (a few at a time, so a long list is no slower)
        for i in range(0, n, 6): W = min(([*W[:i], *w, *W[i + 6:]] for w in itertools.product(*pick[i:i + 6])), key=lambda w: sum(ways(w)[2]))
    out, back, turns = ways(W)
    P, stops, s = [], [], 0
    def put(p):
        nonlocal s
        if P: s += math.dist(P[-1], p)
        P.append(p)
    on = lambda i, a: (C[i][0] + math.cos(a) * R[i], C[i][1] + math.sin(a) * R[i]); a, b = on(-1, out[-1]), on(0, back[0]); put(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))   # (the round begins and ends half way from the last place to the first, so no place is cut in two)
    for i, q in enumerate(Q):
        turn = turns[i]; laps = 0 if 'from' in q else min(range(5), key=lambda k: abs((turn + TAU * k) * R[i] / PACE - q.get('linger', 45)) + (1e6 if turn + TAU * k < math.pi else 0)); turn += TAU * laps
        k = max(2, int(turn * R[i] / 8)); at = lambda a: (C[i][0] + math.cos(a) * R[i], C[i][1] + math.sin(a) * R[i]); put(at(back[i])); s0 = s
        for m in range(1, k + 1): put(at(back[i] + W[i] * turn * m / k))
        stops.append([q, s0, s, turn])
        if 'from' in q: mid = (s0 + s) / 2; stops[-1][1:3] = mid - 90, mid + 60   # (from as she comes up to it to as she goes)
    put(P[0]); N = round(s / STEP); step = s / N; S, a, t = [], 0, 0   # (evenly set down, the last point on the first)
    D = [0]
    for p, q in zip(P, P[1:]): D.append(D[-1] + math.dist(p, q))
    for i in range(N):
        w = i * step
        while D[a + 1] < w: a += 1
        f = (w - D[a]) / (D[a + 1] - D[a] or 1); S.append((P[a][0] + (P[a + 1][0] - P[a][0]) * f, P[a][1] + (P[a + 1][1] - P[a][1]) * f))
    S.append(S[0])
    # what stands near her way, looked up by squares 80 m on a side
    near = {}
    for i, p in enumerate(S):
        for x in (-1, 0, 1):
            for y in (-1, 0, 1): near.setdefault((int(p[0] // REACH) + x, int(p[1] // REACH) + y), []).append(i)
    top, what = [0] * len(S), [''] * len(S)
    def stand(x, y, t, name):
        for i in near.get((int(x // REACH), int(y // REACH)), ()):
            if t > top[i] and math.dist(S[i], (x, y)) < REACH: top[i], what[i] = t, name
    W, E = min(p[0] for p in S) / KX - .01, max(p[0] for p in S) / KX + .01; So, No = min(p[1] for p in S) / KY - .01, max(p[1] for p in S) / KY + .01; seen = 0
    for f in glob.glob(os.path.join(DATA, 'buildings/*.json')):
        J = json.load(open(f)); b = J.get('bbox') if isinstance(J, dict) else None
        if not b or b[2] < W or b[0] > E or b[3] < So or b[1] > No: continue
        for h in J['buildings']:
            t = (h.get('g') or 0) + max(h.get('r') or 0, h.get('e') or 0); ring = [M(*p) for p in h['p']]; seen += 1
            for a_, b_ in zip(ring, ring[1:] + ring[:1]):
                k = max(1, int(math.dist(a_, b_) / 15))
                for m in range(k): stand(a_[0] + (b_[0] - a_[0]) * m / k, a_[1] + (b_[1] - a_[1]) * m / k, t, os.path.basename(f))
    for f in glob.glob(os.path.join(DATA, 'landmarks/*.json')):
        J = json.load(open(f))
        for q in J if isinstance(J, list) else []:
            if 'lon' in q and 'y' in q: stand(*M(q['lon'], q['lat']), (q.get('g') or 0) + q['y'], q.get('name', 'a landmark'))
    for f in glob.glob(os.path.join(DATA, 'bridges/*.json')):
        for b in json.load(open(f)).get('bridges', []):
            for t in b.get('towers') or []: stand(*M(t['lon'], t['lat']), t['top'], b['name'])
            for a_, b_ in zip(b.get('pts') or [], (b.get('pts') or [])[1:]):   # (and the roadway)
                u, v = M(a_[0], a_[1]), M(b_[0], b_[1]); k = max(1, int(math.dist(u, v) / 15))
                for m in range(k): stand(u[0] + (v[0] - u[0]) * m / k, u[1] + (v[1] - u[1]) * m / k, (a_[2] or 0) + 10, b['name'])
    for name, lon, lat, t in L.get('tall', []): stand(*M(lon, lat), t, name)
    assert seen, 'no buildings read anywhere near: is the region right?'
    up = [CRUISE] * len(S)
    for q, s0, s1, _ in stops:
        for i in range(len(S)):
            if min((i * step - (s0 - 240)) % s, s) <= s1 - s0 + 360: up[i] = q['up']
    J = {'name': L['name'], 'side': SIDE, 'step': round(step, 4), 'pts': [[round(x / KX, 6), round(y / KY, 6)] for x, y in S], 'up': up, 'tops': [round(t + UP) if t else 0 for t in top],
         'stops': [{k: q[k] for k in ('name', 'at', 'what', 'v', 'say') if k in q} | {'s0': round(s0), 's1': round(s1), 'pace': round(max(10, min(19, (s1 - s0) / q.get('linger', 45))), 1)} | ({'wait': q.get('linger', 20), 'mid': round(s0 + 90)} if 'from' in q else {}) for q, s0, s1, _ in stops]}
    os.makedirs(os.path.join(DATA, 'patrol'), exist_ok=True); json.dump(J, open(os.path.join(DATA, 'patrol', f'{region}.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
    slow = sum((q['s1'] - q['s0']) / q['pace'] + q.get('wait', 0) for q in J['stops']); print(f"{region}: {s / 1000:.1f} km round, {len(Q)} places, about {(slow + (s - sum(q['s1'] - q['s0'] for q in J['stops'])) / 40) / 60:.0f} min")
    for q, (_, s0, s1, turn) in zip(J['stops'], stops):
        r = range(int(s0 / step), min(len(S) - 1, int(s1 / step) + 1)); i = max(r, key=lambda i: top[i])
        print(f"  {q['name']:32s} {'hovering' if 'wait' in q else f'{turn / TAU:4.1f} times round'} in {(s1 - s0) / q['pace'] + q.get('wait', 0):3.0f} s; tallest within reach {top[i]:4.0f} m above the sea ({what[i]})")

for r in sys.argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(os.path.join(HERE, '*.json'))): build(r)
