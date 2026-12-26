import json,math,collections
import numpy as np
W='/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/central-park-rocks/www/data/';KX,KY=111320*math.cos(math.radians(40.75)),110540
I=[t for t in json.load(open(W+'buildings/index.json')) if __import__('os').path.exists(W+'streets/'+t['file']) and (t['file'][:3] in('nyc','bk-','qn-','jc-','nj-') or t['file'] in('jersey-city.json','hoboken.json'))];out={};tot=0;km=0
for t in I:
    d=t['file'][:-5];N=collections.defaultdict(list)
    for r in json.load(open(W+'streets/'+t['file']))['ways']:
        if r.get('n') and r['c'] not in('ser','mot') and not r.get('nw'):
            q=[((a+73.97)*KX,(b-40.75)*KY) for a,b in r['p']]
            for a,b in zip(q,q[1:]):
                L=math.dist(a,b);km+=L/1000;n=max(1,int(L//20))
                for i in range(n): N[r['n']].append((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))
    S=[]
    for n,p in N.items():
        p=np.array(p)
        if len(p)<6: continue
        c=p.mean(0);u,s,v=np.linalg.svd(p-c,full_matrices=False);ax=v[0];ang=math.degrees(math.atan2(ax[0],ax[1]))%180;a=np.array([math.sin(math.radians(ang)),math.cos(math.radians(ang))]);tt=p@a;L=tt.max()-tt.min()
        if L<150: continue
        fam=0 if (ang<30 or ang>150) else 1 if ang<75 else 2 if ang<115 else 3
        S.append((fam,float(c@np.array([a[1],-a[0]])),n,ang,p,tt,L))
    S.sort(key=lambda x:x[:2]);R=[];back=False
    for fam,off,n,ang,p,tt,L in S:
        k=max(1,round(L/650));st=[tt.min()+L*(i+.35)/k for i in range(k)]
        pts=[p[np.argmin(abs(tt-x))] for x in st];h=ang
        if back: pts=pts[::-1];h=ang+180
        back=not back
        R+=[[n,float(q[0]/KX-73.97),float(q[1]/KY+40.75),h%360] for q in pts]
    out[d]=R;tot+=len(R);print(d,len(S),'streets',len(R),'stops')
json.dump(out,open('nyroute.json','w'));print(tot,'stops; %.0f km of street'%km)
