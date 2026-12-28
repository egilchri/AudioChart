# Small streets narrowed to run between their houses (Portsmouth's South End: Pray, Salter, Gates; build_streets.py gives every street without a
# width of its own 11.4 m).   python3 fit_width.py west,south,east,north <building tile id> ...      (after build_streets.py and add_found.py; run again, it changes nothing)
# The room is twice the distance from the street's middle to the nearest walls, a tenth of the way up from the closest; sidewalks go where there's none for them.
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'www', 'data'); BOX = tuple(map(float, sys.argv[1].split(','))); ids = sys.argv[2:]
load = lambda k, i: json.load(open(os.path.join(D, k, i + '.json'))); my = 111120.0; mx = 111320 * math.cos(math.radians(BOX[1])); X = lambda p: ((p[0] - BOX[0]) * mx, (p[1] - BOX[1]) * my)
S = {i: load('streets', i) for i in ids}; grid = {}
for i in ids:
    for b in load('buildings', i)['buildings']:
        q = [X(p) for p in b['p']]
        for a, c in zip(q, q[1:] + q[:1]):
            n = max(1, int(math.dist(a, c) / 0.7))
            for t in range(n): p = (a[0] + (c[0] - a[0]) * t / n, a[1] + (c[1] - a[1]) * t / n); grid.setdefault((int(p[0] // 8), int(p[1] // 8)), []).append(p)
def room(p):
    i, j = int(p[0] // 8), int(p[1] // 8); return min((math.dist(p, q) for a in (-1, 0, 1) for b in (-1, 0, 1) for q in grid.get((i + a, j + b), ())), default=8.0)
n = 0
for i in ids:
    for w in S[i]['ways']:
        if w['c'] not in ('res', 'unc', 'liv') or w.get('n') in (None, 'Lincoln Avenue') or w.get('b'): continue
        q = [X(p) for p in w['p']]; m = q[len(q) // 2]
        if not (0 <= m[0] <= (BOX[2] - BOX[0]) * mx and 0 <= m[1] <= (BOX[3] - BOX[1]) * my): continue
        r = sorted(room((a[0] + (c[0] - a[0]) * t / k, a[1] + (c[1] - a[1]) * t / k)) for a, c in zip(q, q[1:]) for k in [max(1, int(math.dist(a, c) / 2))] for t in range(k))
        if len(r) < 4: continue
        half = r[len(r) // 10]; side = w.get('k', 0) if w.get('sw') else 0
        if half >= w['w'] / 2 + side + 0.3: continue
        new = 2 * (half - side - 0.3)
        if side and new < 5: w.pop('sw'); w.pop('k', None); new = 2 * (half - 0.4)
        new = round(max(6 if sum(map(math.dist, q, q[1:])) > 250 else 3.6, min(w['w'], new)), 1)   # (a long one's a through road)
        if new < 5: w['l'] = 1
        if new < w['w']: w['w'] = new; n += 1; print(w['n'], new, 'm', 'sidewalks' if w.get('sw') else 'no sidewalk')
at = {}
for s in S.values():
    for w in s['ways']:
        for p in w['p']: at.setdefault(tuple(p), []).append(w)
for s in S.values():   # the width of the street met at each corner
    for w in s['ways']:
        for j in w.get('j', []):
            o = [v['w'] for v in at[tuple(w['p'][j[0]])] if v is not w and v.get('n') != w.get('n')]
            if o: j[1] = max(o) if max(o) < j[1] else j[1]
for i in ids: json.dump(S[i], open(os.path.join(D, 'streets', i + '.json'), 'w'), separators=(',', ':'))
print(n, 'narrowed')
