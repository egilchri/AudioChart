# The Exeter tile's own passes round the usual ones (README.md): python exeter_tile.py before|after <osm.json>
#   before: the halls drawn by hand (www/js/exetercampus3d.js) marked 'by', and the named houses' names put by, since
#           cap_trees.py and fit_houses.py leave a named building alone
#   after:  brick where the map says so, or a downtown block of Water Street's; the roofs of bigger houses evened out
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(HERE, '..', '..', 'www', 'data', 'buildings', 'exeter.json'); J = json.load(open(F)); B = J['buildings']
HALLS = {'Academy Building', 'The Class of 1945 Library', 'Phillips Church', 'Phillips Hall', 'Jeremiah Smith Hall', 'Wheelwright Hall', 'Merrill Hall', 'Langdell Hall', 'Wetherell Dining Hall', 'Hoyt Hall', 'Soule Hall', 'Abbot Hall', 'Peabody Hall',
         'Elizabeth Phillips Academy Center', 'Phelps Science Center', 'Mayer Art Center', 'Music Center', 'Lamont Health Center', 'Dunbar Hall', 'Webster Hall', 'Wentworth Hall', 'Cilley Hall', 'Amen Hall', 'McConnell Hall', 'Elm Street Dining Hall', '43 Front Street', 'New Hall',
         'William Boyce Thompson Field House', 'Goel Center'}
AT = [(-70.94838, 42.97598), (-70.95022, 42.97767)]   # (the gymnasium and a dormitory, unnamed on the map)
ctr = lambda p: [sum(q[i] for q in p) / len(p) for i in (0, 1)]
def area(p):
    k = 111320 * math.cos(math.radians(p[0][1])); return abs(sum((p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1]) for i in range(len(p)))) * 0 + abs(sum(((p[i - 1][0] - p[0][0]) * (p[i][1] - p[0][1]) - (p[i][0] - p[0][0]) * (p[i - 1][1] - p[0][1])) for i in range(len(p)))) / 2 * k * 111132
far = lambda a, b: math.hypot((a[0] - b[0]) * 81440, (a[1] - b[1]) * 111132)
if sys.argv[1] == 'before':
    n = 0
    for b in B:
        if b.get('n') in HALLS or (area(b['p']) > 300 and any(far(ctr(b['p']), a) < 6 for a in AT)): b['lm'] = 'by'; n += 1
        b.pop('n', None) if b.get('lm') != 'by' else None
    print(n, 'halls by hand')
else:
    O = []
    for e in json.load(open(sys.argv[2]))['elements']:
        t, g = e.get('tags') or {}, e.get('geometry')
        if 'building' in t and g: O.append((ctr([(q['lon'], q['lat']) for q in g]), t))
    nb = nl = 0
    for b in B:
        if b.get('lm') or b.get('po'): continue
        c = ctr(b['p']); d, t = min(((far(c, o), t) for o, t in O), key=lambda r: r[0]); A = area(b['p'])
        if d > 8: continue
        mat, town = t.get('building:material'), -70.9497 < c[0] < -70.9440 and 42.9806 < c[1] < 42.9826
        if mat == 'brick' or (town and not mat and b['s'] == 'flat' and A > 90 and b['e'] > 6):
            b['bk'] = 2; b['fl'] = max(1, round(b['e'] / 3.6)); nb += 1
            if b['s'] == 'flat' and b['r'] - b['e'] < 6: b['e'] = b['r'] = round((b['e'] + b['r']) / 2, 1)
        elif A > 330 and A < 1300 and b['r'] - b['e'] > 2.5:   # (an eave read off the porch: no steeper than most roofs)
            w = [[q[0] * 81440, q[1] * 111132] for q in b['p']]; half = min(max(q[0] for q in w) - min(q[0] for q in w), max(q[1] for q in w) - min(q[1] for q in w)) / 2
            b['e'] = round(max(b['e'], b['r'] - min(4.5, half * 0.75)), 1); nl += 1
    print(nb, 'in brick,', nl, 'eaves raised')
J['hip'] = 1   # (its flat-marked roofs hipped where the lidar tops stand over the eaves, as Maine's are: terrain3d.js)
json.dump(J, open(F, 'w'), separators=(',', ':'))
