# stops that show each new thing
import json,math
R=json.load(open('/private/tmp/claude-501/s/712512866041/scratchpad/mow/route.json'));o={}
D='/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/museum-galleries/www/data/streets/ldn-%s.json'
for d in ('westminster','chelsea','lewisham','fulham'):
    L=[]
    for r in json.load(open(D%d))['ways']:
        q=r['p'];l=0
        for a,b in zip(q,q[1:]): l+=math.hypot((b[0]-a[0])*69290,(b[1]-a[1])*111260)
        if l<60: continue
        for t,v in (('zebra',any(k==1 and 15<s<l-15 for s,k in r.get('x',[]))),('bus',r.get('bl') and r.get('n')),('sig',any(k==2 and 15<s<l-15 for s,k in r.get('x',[])))):
            if v and sum(x[4]==t for x in L)<2: 
                m=len(q)//2;a,b=q[m-1],q[m];L.append([r.get('n',''),(a[0]+b[0])/2,(a[1]+b[1])/2,math.degrees(math.atan2((b[0]-a[0])*69290,(b[1]-a[1])*111260)),t])
    o[d]=L
json.dump(o,open('/private/tmp/claude-501/s/712512866041/scratchpad/mow/things.json','w'));print({k:[(x[0],x[4]) for x in v] for k,v in o.items()})
