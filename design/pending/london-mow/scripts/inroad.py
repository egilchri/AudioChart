# buildings standing in a roadway, streets with no houses, and how wide the gap between walls is against the roadway drawn
import json,glob,math,os
import numpy as np, shapely
KX,KY=69290,111260; xy=lambda p:(p[0]*KX,(p[1]-51.5)*KY); P=[]
for f in glob.glob('www/data/buildings/ldn-*.json'):
    for b in json.load(open(f))['buildings']:
        if b.get('mh') or len(b['p'])<3: continue
        P.append(shapely.make_valid(shapely.Polygon([xy(p) for p in b['p']])))
P=np.array(P);T=shapely.STRtree(P);tot={}
for f in sorted(glob.glob('www/data/streets/ldn-*.json')):
    W=[r for r in json.load(open(f))['ways'] if r['c']!='ser'];L=shapely.linestrings
    ls=np.array([shapely.LineString([xy(p) for p in r['p']]) for r in W]);w=np.array([r['w'] for r in W])
    rd=shapely.buffer(ls,np.maximum(w/2-.3,.5),cap_style='flat');i,j=T.query(rd,predicate='intersects');a=shapely.area(shapely.intersection(rd[i],P[j]));bad=a>4
    pv=shapely.buffer(ls,w/2+3,cap_style='flat');i2,j2=T.query(pv,predicate='intersects');a2=shapely.area(shapely.intersection(pv[i2],P[j2]))>8
    d=T.query(shapely.line_interpolate_point(ls,shapely.length(ls)/2),predicate='dwithin',distance=30)[0]
    print(os.path.basename(f)[4:-5],len(W),'roads; building in roadway on',len(set(i[bad])),'; in pavement on',len(set(i2[a2])),'; no building within 30 m',len(W)-len(set(d)),'; no pk key',sum('pk' not in r for r in W))
