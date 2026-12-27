#!/usr/bin/env python3
# Portsmouth's downtown in brick, and its two hand-modelled churches' stock blocks set aside. Run after fit_houses.py:
#   python design/buildings/downtown_brick.py <pts.npy>
# Photographs of Market Square, Market, Congress, Bow and State Streets show brick rows of three and four storeys; which single
# building is brick is judged by where it stands and its height (flat-roofed over 7 m, or gabled over 8 m), not checked one
# by one. Flat roofs are set to the lidar's middle roof height: the first pass had many at their lowest edge.
import json, math, sys
import numpy as np
P = np.load(sys.argv[1], mmap_mode='r'); R = 6378137.; F = 'www/data/buildings/portsmouth.json'
T = json.load(open(F)); B = T['buildings']; X, Y, Z, C = (np.asarray(P[:, i]) for i in range(4))
STATE = [(-70.7605482, 43.074731), (-70.7575, 43.07595), (-70.753838, 43.0773466), (-70.753252, 43.0775836)]
OTHER = {'United States Custom House': 'st', 'TD Bank': None, 'M&T Bank': None, 'Temple Israel': None, 'Daily Times Building': None, 'McIntyre Federal Building': 'bk', 'Hanover Street Parking Garage': None,
         'South Church': 'st', 'Rockingham Hotel': 'plain', 'Moffatt-Ladd House': 'white', "MacPheadris–Warner House": 'plain', 'Treadwell Jenness House': None, 'Market Square Visitor Information Kiosk': None}   # (South Church, 1824: granite)
def state(lo, la):
    kx, ky, best = 81150, 111100, 1e9
    for (ax, ay), (bx, by) in zip(STATE, STATE[1:]):
        dx, dy, px, py = (bx-ax)*kx, (by-ay)*ky, (lo-ax)*kx, (la-ay)*ky; t = max(0, min(1, (px*dx+py*dy)/(dx*dx+dy*dy))); best = min(best, math.hypot(px-t*dx, py-t*dy))
    return best
def inside(q, x, y):
    c = np.zeros(len(x), bool)
    for (x1, y1), (x2, y2) in zip(q, q[1:]+q[:1]):
        if y1 != y2: c ^= ((y1 > y) != (y2 > y)) & (x < (x2-x1)*(y-y1)/(y2-y1)+x1)
    return c
order = np.argsort(X); SX = X[order]; brick = lifted = 0
for b in B:
    n = b.get('n', '')
    if n in ('North Church of Portsmouth', "Saint John's Episcopal Church"): b['lm'] = 'by'; continue
    if b.get('lm') or b.get('po'): continue
    lo, la = (sum(p[i] for p in b['p'])/len(b['p']) for i in (0, 1)); core = -70.7602 < lo < -70.7553 and 43.0755 < la < 43.0790
    onstate = -70.7608 < lo < -70.7525 and min(state(*p) for p in b['p']) < 13
    if not (core or onstate or n in OTHER): continue
    if b['s'] == 'flat':
        q = [(math.radians(a)*R, math.log(math.tan(math.pi/4+math.radians(d)/2))*R) for a, d in b['p']]; xs = [p[0] for p in q]
        i = order[np.searchsorted(SX, min(xs)):np.searchsorted(SX, max(xs))]; ys = [p[1] for p in q]; i = i[(Y[i] > min(ys)) & (Y[i] < max(ys)) & (C[i] == 1) & (Z[i] > b['g']+2.5)]; i = i[inside(q, X[i], Y[i])]
        if len(i) >= 8: b['e'] = round(float(np.median(Z[i])-b['g']), 1); b['r'] = max(b['e'], b['r']); lifted += 1
    if n in OTHER:
        for k in ('bk', 'st'): b.pop(k, None)
        if OTHER[n] == 'white': b['wc'] = [236, 234, 226]; continue
        if OTHER[n]: b['bk'] = 2 if OTHER[n] == 'bk' else 3; b['fl'] = max(2, round(b['e']/(5.5 if OTHER[n] == 'st' else 3.5)))
        if OTHER[n] == 'st': b['st'] = 1
        continue
    if b['e'] >= (7 if b['s'] == 'flat' else 8): b['bk'] = 3 if b['s'] == 'gable' and b['e'] < 9 else 2; b['fl'] = max(2, round(b['e']/3.5)); brick += 1
json.dump(T, open(F, 'w'), separators=(',', ':')); print('brick', brick, 'flat roofs measured again', lifted)
