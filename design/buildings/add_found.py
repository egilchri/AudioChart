# The houses find_houses.py found, measured by build_buildings.py and fit_houses.py in a scratch copy, added to the town's file (each marked ld: 1,
# from the lidar alone; run again, it replaces them):   python3 add_found.py <building tile id> <scratch copy's tile.json>
import json, math, os, sys
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'data', 'buildings', sys.argv[1] + '.json'); J = json.load(open(f)); new = json.load(open(sys.argv[2]))['buildings']; out, drop = [], 0
for b in new:
    q = [((x - b['p'][0][0]) * 81321, (y - b['p'][0][1]) * 111120) for x, y in b['p']]; a, c = math.dist(q[0], q[1]), math.dist(q[1], q[2])
    if not b.get('po') and (min(a, c) < 2.4 or max(a, c) > 5 * min(a, c)) or b.get('g', 9) < 1.3: drop += 1; continue   # a dock, a hedge
    out.append({**b, 'ld': 1})
J['buildings'] = [b for b in J['buildings'] if 'ld' not in b] + out
if 'outlines missing there' not in J['credit']: J['credit'] = J['credit'].replace('; heights', '; outlines missing there, and heights,', 1)
json.dump(J, open(f, 'w'), separators=(',', ':')); print(sys.argv[1], len(out), 'added,', drop, 'dropped;', len(J['buildings']), 'in all;', J['credit'])
