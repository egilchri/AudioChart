import json,collections,os
W='www/data/'
for d in 'bk-heights-dumbo bk-williamsburg bk-red-hook bk-downtown bk-sunset-park bk-bed-stuy qn-long-island-city jersey-city hoboken jc-west nj-weehawken nj-fort-lee nyc-harlem'.split():
    t=json.load(open(W+f'buildings/{d}.json'));B=t['buildings'];s=json.load(open(W+f'streets/{d}.json'))
    e=sorted(b['e'] for b in B);c=collections.Counter(k for b in B for k in b)
    print(d,len(B),'bldgs, h50/95/max',e[len(e)//2],e[int(len(e)*.95)],e[-1],'| keys',dict(c),'|',{k:v for k,v in s.items() if k!='ways'}.keys(),len(s['ways']),os.path.getsize(W+f'buildings/{d}.json')//1000,'KB',{k:(v if not isinstance(v,(list,dict)) else type(v).__name__) for k,v in t.items()})
    print('   ',[b for b in B if b['e']>8][:1].__str__()[:260])
