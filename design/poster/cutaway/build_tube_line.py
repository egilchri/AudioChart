# The tube's line for the 3D cutaway (bay-cutaway.html): [lon, lat, s, seabed, tube bottom] every 40 m, the tube's
# depth worked out exactly as render_tube.py's profile A does (its first 45 lines, run here).
#   python3 build_tube_line.py tube_profile.json > tube_line.json
import json, sys
src = open(__file__.replace('build_tube_line.py', 'render_tube.py')).read().split("out = [f'<svg")[0]
sys.argv = [sys.argv[0], sys.argv[1]]; ns = {}; exec(src, ns)
print(json.dumps({'cover': round(ns['COVER'], 2), 'th': ns['TH'], 'pts': [[p[0], p[1], p[2], round(g, 2), round(b, 2)] for p, g, b in zip(ns['PRO'], ns['G'], ns['B'])]}))
