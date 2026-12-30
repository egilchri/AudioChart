# One building on Kittery's Government Street whose single outline is three roofs in the lidar: a gabled main house (11 m), a wing and a
# low shed. Once, between street_houses.py and fit_houses.py (README.md). Run from the repo's root.
import json,math
f='www/data/buildings/kittery.json'; D=json.load(open(f)); B=D['buildings']; mx,my=111320*math.cos(math.radians(43.085)),111132; X,Y=-70.7448527,43.0854167
i=[k for k,b in enumerate(B) if abs(sum(p[0] for p in b['p'])/len(b['p'])-X)<1e-6 and abs(sum(p[1] for p in b['p'])/len(b['p'])-Y)<1e-6]; assert len(i)==1
o=B.pop(i[0]); n=(.14,.99); e=(.99,-.14)
def part(cx,cy,a,b,**k): return {**o,**k,'p':[[round(X+(cx+u*a*e[0]+v*b*n[0])/mx,7),round(Y+(cy+u*a*e[1]+v*b*n[1])/my,7)] for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]}
B+=[part(3.2,-2.5,4.2,10,s='gable',e=8.4,r=11,ax=[-.14,-.99]),part(-6.8,3,5.6,5.8,s='flat',e=6.2,r=6.4),part(10.8,8,4.2,5.4,s='flat',e=3.6,r=3.8)]
json.dump(D,open(f,'w'),separators=(',',':'),ensure_ascii=False)
