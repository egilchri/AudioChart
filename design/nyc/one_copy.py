# A building near the river can be in two districts' files, Manhattan's and Brooklyn's (Queens', New Jersey's). Drawn in two
# styles, one through the other, its windows shimmer: this leaves it to the district it's nearest the middle of.
#   python3 one_copy.py [--write]      (after house_walls.py)
import glob, json, math, os, re, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'data', 'buildings')
F = {f: json.load(open(f)) for f in sorted(glob.glob(f'{D}/*.json')) if re.match(r'(nyc-|bk-|qn-|jc-|nj-|hoboken|jersey)', os.path.basename(f))}
key = lambda b: tuple(round(v, 5) for v in (sum(p[0] for p in b['p']) / len(b['p']), sum(p[1] for p in b['p']) / len(b['p']))) if b.get('p') else None
at = {}
for f, t in F.items():
    for i, b in enumerate(t['buildings']):
        if b.get('p') and not b.get('lm'): at.setdefault(key(b), []).append((f, i))
nyc = lambda f: os.path.basename(f).startswith('nyc-'); drop = {}
for k, L in at.items():
    if len({f for f, _ in L}) < 2 or len({nyc(f) for f, _ in L}) < 2: continue   # (two of Manhattan's draw it alike)
    far = lambda f: math.hypot((k[0] - (F[f]['bbox'][0] + F[f]['bbox'][2]) / 2) * 0.757, k[1] - (F[f]['bbox'][1] + F[f]['bbox'][3]) / 2)
    n = min((far(f), nyc(f)) for f, _ in L)[1]
    for f, i in L:
        if nyc(f) != n: drop.setdefault(f, set()).add(i)
for f, s in drop.items():
    print(os.path.basename(f), len(s), 'of', len(F[f]['buildings']), 'left to the other shore')
    if '--write' in sys.argv:
        raw = open(f).read(); F[f]['buildings'] = [b for i, b in enumerate(F[f]['buildings']) if i not in s]
        json.dump(F[f], open(f, 'w'), separators=(',', ':'), ensure_ascii='\\u' in raw)
