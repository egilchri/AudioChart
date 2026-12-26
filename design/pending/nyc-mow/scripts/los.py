import json,math,glob
c=json.load(open('www/data/rivers/new-york-harbor.json'));P=c['pts'];KX,KY=84343,111132
T={'ESB':(-73.985659,40.748443,14.7,[(200),(260),(320),(375)]),'Chrysler':(-73.975356,40.751627,12.3,[150,205,240,290]),'WTC':(-74.013189,40.713,1.6,[100,200,300,400]),'UN':(-73.9682,40.7489,8,[40,80,120,150])}
B=[]
for f in glob.glob('www/data/buildings/*.json'):
    d=json.load(open(f))
    if not isinstance(d,dict): continue
    for b in d['buildings']:
        if b['r']<70: continue
        x=sum(p[0] for p in b['p'])/len(b['p']);y=sum(p[1] for p in b['p'])/len(b['p']);B.append(([((p[0])*KX,(p[1])*KY) for p in b['p']],x*KX,y*KY,b.get('g',0)+b['r']))
def cross(p,q,a,b):
    d=(q[0]-p[0])*(b[1]-a[1])-(q[1]-p[1])*(b[0]-a[0])
    if abs(d)<1e-9: return None
    t=((a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0]))/d;u=((a[0]-p[0])*(q[1]-p[1])-(a[1]-p[1])*(q[0]-p[0]))/d
    return t if 0<t<1 and 0<=u<=1 else None
def pt(s): i=int(s//40);return (P[i][0]*KX,P[i][1]*KY)
def run(n,s0,s1,dr):
    lo,la,g,H=T[n];q=(lo*KX,la*KY)
    for s in range(s0,s1,dr*200):
        p=pt(s);r=pt(s+dr*80);h=math.atan2(r[0]-p[0],r[1]-p[1]);b=math.atan2(q[0]-p[0],q[1]-p[1]);off=(math.degrees(b-h)+180)%360-180;D=math.dist(p,q);need=0;who=None
        for R,x,y,top in B:
            if math.hypot(x-q[0],y-q[1])<60: continue
            # near the line?
            t=((x-p[0])*(q[0]-p[0])+(y-p[1])*(q[1]-p[1]))/D/D
            if not 0<t<1 or abs((x-p[0])*(q[1]-p[1])-(y-p[1])*(q[0]-p[0]))/D>120: continue
            for i in range(len(R)):
                k=cross(p,q,R[i],R[(i+1)%len(R)])
                if k:
                    z=125+(top-125)/k
                    if z>need: need=z;who=(round(x/KX,4),round(y/KY,4),round(top))
        print(n,s,'off %.0f°'%off,'%.0f m'%D,'seen above %.0f m'%max(0,need-g),who)
import sys;run(sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]))
