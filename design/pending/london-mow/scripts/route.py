import json,glob,math,os,collections
import numpy as np
S=os.path.dirname(os.path.abspath(__file__)); KX,KY=69290,111260
R={}; tot=0; miss=0
for f in sorted(glob.glob('www/data/streets/ldn-*.json')):
    d=os.path.basename(f)[4:-5]; st=collections.defaultdict(list)
    for r in json.load(open(f))['ways']:
        if r['c'] in('ser','mot') or not r.get('n'): continue
        st[r['n']].append(np.array([[p[0]*KX,p[1]*KY] for p in r['p']]))
    pts=[];own=[];cand=[];names=[]
    for n,ws in st.items():
        L=sum(np.hypot(*np.diff(w,axis=0).T).sum() for w in ws)
        if L<60: continue
        k=len(names);names.append(n);tot+=1
        for w in ws:
            seg=np.hypot(*np.diff(w,axis=0).T);c=np.r_[0,np.cumsum(seg)]
            for s in np.arange(5,c[-1],15):
                i=min(len(seg)-1,np.searchsorted(c,s)-1);t=(s-c[i])/(seg[i] or 1);p=w[i]+(w[i+1]-w[i])*t;pts.append(p);own.append(k)
            u=(w[-1]-w[0]);l=np.hypot(*u)
            if l<40: continue
            u/=l
            for s in np.arange(0,max(1,c[-1]-60),70):
                i=min(len(seg)-1,max(0,np.searchsorted(c,s)-1));t=(s-c[i])/(seg[i] or 1);p=w[i]+(w[i+1]-w[i])*t;v=w[i+1]-w[i];v=v/(np.hypot(*v) or 1)
                cand+= [(k,p,v)] if s<c[-1]*.6 else [(k,p,-v)]
    pts=np.array(pts);own=np.array(own);need=np.minimum(8,np.maximum(3,np.bincount(own,minlength=len(names))*.35)) # points seen
    V=[]
    for k,p,v in cand:
        q=pts-p;a=q@v;b=np.abs(q@np.array([-v[1],v[0]]));V.append(np.flatnonzero((a>10)&(a<330)&(b<25+a*.5)))
    seen=np.zeros(len(names));got=np.zeros(len(pts),bool);out=[]
    G=np.array([len(x) for x in V],float);done=np.zeros(len(names),bool)
    while not done.all():
        # lazy greedy
        while True:
            i=int(np.argmax(G)); n=int((~got[V[i]]&~done[own[V[i]]]).sum())
            if n>=G[i]: break
            G[i]=n
        if G[i]<2: break
        got[V[i]]=True;np.add.at(seen,own[V[i]],0);seen=np.bincount(own[got],minlength=len(names));done=seen>=need;G[i]=-1
        k,p,v=cand[i];out.append([names[k],round(p[0]/KX,6),round(p[1]/KY,6),round(math.degrees(math.atan2(v[0],v[1]))%360,1)])
    miss+=(~done).sum();R[d]=out;print(d,len(names),'streets',len(out),'stops',(~done).sum(),'not')
json.dump(R,open(S+'/route.json','w'));print(tot,'streets',sum(map(len,R.values())),'stops',miss,'missed')
