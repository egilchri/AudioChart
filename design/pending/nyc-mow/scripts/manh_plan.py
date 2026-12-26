import json,math,glob
W='/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/central-park-rocks/www/data/'
KX,KY=111320*math.cos(math.radians(40.76)),111132; SIDE,STEP,UP=90,40,35
LINE=[(-73.9975,40.7030),(-73.9990,40.7075),(-74.0010,40.7130),(-74.0008,40.7190),(-73.9990,40.7255),(-73.9973,40.7308),(-73.9935,40.7365),(-73.9905,40.7415),(-73.9889,40.7455),(-73.9886,40.7490),(-73.9868,40.7512),(-73.9835,40.7537),(-73.9800,40.7560),(-73.9766,40.7597),(-73.9738,40.7638),(-73.9728,40.7680),(-73.9722,40.7725),(-73.9715,40.7760),(-73.9690,40.7795),(-73.9650,40.7830),(-73.9620,40.7865),(-73.9590,40.7905),(-73.9555,40.7945),(-73.9530,40.7975)]
dist=lambda a,b: math.hypot(a[0]-b[0],a[1]-b[1])
def every(P,step):
    out,need=[P[0]],step
    for a,b in zip(P,P[1:]):
        L=dist(a,b);t=need
        while t<=L: out.append((a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L)); t+=step
        need=t-L
    return out
def soft(V,w,sd):
    out=[]
    for i in range(len(V)):
        n=min(w,i,len(V)-1-i);g=[math.exp(-(k/sd)**2/2) for k in range(-n,n+1)];out.append(sum(V[i+k]*q for k,q in zip(range(-n,n+1),g))/sum(g))
    return out
fine=every([(a*KX,b*KY) for a,b in LINE],10);S=every(list(zip(soft([p[0] for p in fine],40,20),soft([p[1] for p in fine],40,20))),STEP)
top=[0]*len(S);who=['']*len(S);land=json.load(open(W+'landmarks/new-york.json'));near={l['id']:min((dist(s,(l['lon']*KX,l['lat']*KY)),i) for i,s in enumerate(S)) for l in land}
for f in glob.glob(W+'buildings/nyc-*.json'):
    for b in json.load(open(f))['buildings']:
        t=b.get('g',0)+max(b.get('r') or 0,b.get('e') or 0)
        if t<40: continue
        P=[(a*KX,c*KY) for a,c in b['p']]
        for q in P:
            for i,s in enumerate(S):
                if abs(s[1]-q[1])<120 and dist(s,q)<SIDE+30 and t>top[i]: top[i]=t;who[i]=(b.get('n') or '%.4f,%.4f'%(q[1]/KY,q[0]/KX))
want=[t+UP for t in top]
for r in (range(1,len(want)),range(len(want)-2,-1,-1)):
    for i in r: want[i]=max(want[i],want[i-1 if r.step>0 else i+1]-STEP/6)
print(len(S)*STEP,'m',{k:(round(v[0]),v[1]*STEP) for k,v in near.items()})
for i in range(0,len(S),5): j=max(range(i,min(len(S),i+5)),key=lambda j:top[j]); print(i*STEP,'%.4f %.4f'%(S[i][1]/KY,S[i][0]/KX),'tops',round(top[j]),who[j],'least',round(max(want[i:i+5])))
