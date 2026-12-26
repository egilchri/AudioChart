# streets with houses that no stop of nyroute.json looks along: python3 uncovered.py [--write] adds stops for them, and drops stops listed twice (as null: the numbers stay)
import json,math,sys,collections,os
H=os.path.dirname(os.path.abspath(__file__));W=H+'/../../../../www/data/';KX,KY=84400,111000;R=json.load(open(H+'/../nyroute.json'));T=0;dup=0
for d in ['jersey-city','hoboken','jc-west','nj-weehawken','nj-fort-lee','bk-heights-dumbo','bk-red-hook','bk-downtown','bk-sunset-park','bk-bed-stuy','bk-williamsburg','qn-long-island-city']:
    L=R[d];seen=set();n0=len(L)
    for i,s in enumerate(L):
        if s is None: continue
        k=(round(s[1],5),round(s[2],5),round(s[3]))
        if k in seen: L[i]=None;dup+=1
        seen.add(k)
    # what a stop sees: ground from the drone's place to 260 m ahead, widening as the picture does (about 30 degrees each side)
    C=collections.defaultdict(set)
    def see(s):
        a=math.radians(s[3]);dx,dy=math.sin(a),math.cos(a);x,y=s[1]*KX,s[2]*KY
        for u in range(-40,260,15):
            for v in range(-40-max(0,u//2),41+max(0,u//2),15): C[(int((x+dx*u+dy*v)//25),int((y+dy*u-dx*v)//25))].add(1)
    for s in L:
        if s: see(s)
    add=[]
    for w in json.load(open(W+f'streets/{d}.json'))['ways']:
        if w['c'] in('ser','mot') or not w.get('ap') and not w.get('pk'): continue
        for a,b in zip(w['p'],w['p'][1:]):
            l=math.hypot((b[0]-a[0])*KX,(b[1]-a[1])*KY);m=int(l//40)
            for i in range(max(1,m)):
                t=(i+.5)/max(1,m);x=a[0]+(b[0]-a[0])*t;y=a[1]+(b[1]-a[1])*t
                if l<15 or (int(x*KX//25),int(y*KY//25)) in C: continue
                s=[w.get('n') or w['c'],round(x,6),round(y,6),round(math.degrees(math.atan2((b[0]-a[0])*KX,(b[1]-a[1])*KY))%360)];add.append(s);see(s)
    L+=add;T+=len(add);print(d,n0,'stops, new',len(add),'from',n0)
print('new',T,'listed twice',dup)
if '--write' in sys.argv: json.dump(R,open(H+'/../nyroute.json','w'),separators=(',',':'),ensure_ascii=False)
