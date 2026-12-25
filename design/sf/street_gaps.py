# street centre lines from the gaps between houses: per district, best bearing, then empty strips each way
import json,glob,math,os,sys
import numpy as np
S=os.path.dirname(os.path.abspath(__file__));LA0=37.77;KX=111320*math.cos(math.radians(LA0));KY=110540;LO0=-122.45
out={}
for f in sorted(glob.glob('www/data/buildings/sf-*.json')):
    n=os.path.basename(f)[3:-5];T=json.load(open(f));P=[]
    for b in T['buildings']:
        p=b.get('p')
        if not p: continue
        q=np.array([( (x[0]-LO0)*KX,(x[1]-LA0)*KY) for x in p])
        for a,c in zip(q,np.roll(q,-1,0)):
            L=np.hypot(*(c-a));k=max(1,int(L//4))
            P.extend(a+(c-a)*i/k for i in range(k))
    P=np.array(P)
    best=None
    for d in np.arange(0,90,1.0):
        r=math.radians(d);sc=0
        for ax in ((math.cos(r),math.sin(r)),(-math.sin(r),math.cos(r))):
            u=P@np.array(ax);h=np.histogram(u,np.arange(u.min(),u.max()+3,3))[0];sc+=h.std()/h.mean()
        if best is None or sc>best[0]: best=(sc,d)
    r=math.radians(best[1]);D=[]
    for ax,al in (((math.cos(r),math.sin(r)),(-math.sin(r),math.cos(r))),((-math.sin(r),math.cos(r)),(math.cos(r),math.sin(r)))):
        u=P@np.array(ax);v=P@np.array(al);e=np.arange(u.min(),u.max()+2,2);h=np.convolve(np.histogram(u,e)[0],np.ones(3)/3,'same');lo=h<np.median(h)*.3
        i=0;L=[]
        while i<len(lo):
            j=i
            while j<len(lo) and lo[j]: j+=1
            w=(j-i)*2
            if 10<=w<=60 and i>0 and j<len(lo): L.append((e[i]+w/2,w))
            i=max(j,i+1)
        lines=[]
        for c,w in L:
            a=np.array(ax)*c;p0=a+np.array(al)*v.min();p1=a+np.array(al)*v.max()
            lines.append([[round(p[0]/KX+LO0,6),round(p[1]/KY+LA0,6)] for p in (p0,p1)]+[int(w)])
        D.append(lines)
    out[n]=D;km=sum(math.hypot((l[0][0]-l[1][0])*KX,(l[0][1]-l[1][1])*KY) for d in D for l in d)/1000
    print(n,'bearing',best[1],'score %.2f'%best[0],'lines',len(D[0]),len(D[1]),'km %.0f'%km)
json.dump(out,open(S+'/lines.json','w'))
