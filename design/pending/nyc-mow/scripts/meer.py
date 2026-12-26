import json,math
from PIL import Image,ImageDraw
J=json.load(open('/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/central-park-rocks/www/data/parkwater/central-park.json'))
S=Image.new('RGB',(1500,620),'white');d=ImageDraw.Draw(S)
for k,name in enumerate(['Harlem Meer','The Lake']):
    W=next(w for w in J['waters'] if w['name']==name);P=[p for r in W['outer'] for p in r];x0=min(p[0] for p in P);y1=max(p[1] for p in P);s=1.5e5 if k==0 else 1.1e5
    f=lambda p:((p[0]-x0)*s*.757+20+k*750,(y1-p[1])*s+20)
    for r in W['outer']+W['inner']: d.line([f(p) for p in r+r[:1]],fill='blue' if r in W['outer'] else 'red',width=2)
S.save('meer.png')
