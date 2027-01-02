# What footing.mjs measured, put into the jogger's route, so his shoes are on the pavement where a banked road is drawn higher than its middle line.
#   python design/jog/set_footing.py <up.json> piscataqua        (after build_jog.py; again whenever the route changes)
import json, os, sys
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'data', 'jog', sys.argv[2] + '.json'); J = json.load(open(f)); U = json.load(open(sys.argv[1])); was = J.get('up') or [0] * len(U)
if len(U) != len(J['pts']): raise SystemExit('measured on another route')
J['up'] = [w + (round(u * 100) if abs(u) > 0.012 and u > -1 else 0) for u, w in zip(U, was)]; json.dump(J, open(f, 'w'), separators=(',', ':')); print('most', max(J['up']), 'least', min(J['up']), 'cm')
