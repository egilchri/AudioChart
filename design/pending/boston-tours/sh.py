__file__='design/boston/build_courses.py'; import sys; sys.argv=['x']; exec(open('design/boston/build_courses.py').read().split("S = lay(CHARLES)")[0])
import json
PL=[]
for f in json.load(open('www/data/regions/boston-harbor/land.geojson'))['features']:
    g=f['geometry']
    if 'Polygon' in g['type']:
        for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]): PL.append([[M(a) for a in r] for r in p])
def odd(p,r): return sum((a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0] for a,b in zip(r,r[1:]))%2
def inside(p): return any(odd(p,P[0]) and not any(odd(p,h) for h in P[1:]) for P in PL)
print('land pts',[(i*40,round(sh[i])) for i,p in enumerate(S) if inside(p)])
print('      '+''.join(f'{-71.060+i*.001:.3f}'[-2:] for i in range(0,28)))
for j in range(28):
    la=42.3840-j*.001; r=''
    for i in range(28):
        p=M((-71.060+i*.001,la)); d=min(seg(p,a,b) for a,b in E); r+=' #' if inside(p) else f'{min(99,int(d/10)):2d}'
    print(f'{la:.3f}',r)
