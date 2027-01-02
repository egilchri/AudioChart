# What the jogger hits: python design/jog/check_jog.py <obs.json from obstacles.mjs> [half his width in m]
import json, math, sys
import numpy as np
from scipy.spatial import cKDTree
J = json.load(open(sys.argv[1])); R = float(sys.argv[2]) if len(sys.argv) > 2 else 0.3; skip = ('/streets/M:',)   # (the paving itself)
C = [(J['o'][0] + x * .1, J['o'][1] + z * .1, i) for x, z, i in J['cells'] if not any(k in J['src'][i] for k in skip)]
T = cKDTree(np.array([c[:2] for c in C])); P = J['P']; n = len(P); d, j = T.query(np.array(P)); hit = [i for i in range(n) if d[i] < R]; runs = []
for i in hit:
    if runs and i - runs[-1][-1] <= 2: runs[-1].append(i)
    else: runs.append([i])
print(f'{len(hit)} of {n} m touch something, in {len(runs)} places; clearance: least {d.min():.2f}, 5% {np.percentile(d, 5):.2f}, middle {np.median(d):.2f} m')
for r in runs: k = min(r, key=lambda i: d[i]); print(f'  {r[0]:5d}-{r[-1]:<5d} {d[k]:.2f} m  {J["src"][C[j[k]][2]]}')
