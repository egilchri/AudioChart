import json,glob,math,numpy as np,tifffile
from PIL import Image,ImageDraw
n,w,r={},{},{}
for f in glob.glob('work/osm_*.json'):
    for e in json.load(open(f))['elements']: {'node':n,'way':w,'relation':r}[e['type']][e['id']]=e
W,S,E,N=-73.9825,40.7638,-73.9488,40.8010;R=.9e-5;NX,NY=round((E-W)/R),round((N-S)/R)
G=np.zeros((NY,NX),'f4')
for i in range(3):
    for j in range(3):
        a=tifffile.imread(f'work/dem_{i}_{j}.tif');y=NY*j//3;x=NX*i//3;G[y:y+a.shape[0],x:x+a.shape[1]]=a
def rep(kind,id,e,outs):
    im=Image.new('L',(NX,NY));d=ImageDraw.Draw(im)
    for o in outs:
        p=[((n[k]['lon']-W)/R-.5,(N-n[k]['lat'])/R-.5) for k in w[o]['nodes'] if k in n] if o in w else []
        if len(p)>2:d.polygon(p,fill=1)
    m=np.asarray(im)>0
    if m.sum(): 
        ys,xs=np.nonzero(m);h=G[m];print(kind,id,e['tags'].get('name'),e['tags'].get('water'),e['tags'].get('intermittent'),'m2',int(m.sum()*.76),'lvl p5/50/95',np.percentile(h,[5,50,95]).round(2),'c',round(N-ys.mean()*R,4),round(W+xs.mean()*R,4))
for k,e in r.items():
    if e.get('tags',{}).get('natural')=='water': rep('rel',k,e,[m['ref'] for m in e['members'] if m['role']!='inner']); print('   inner',len([m for m in e['members'] if m['role']=='inner']),'missing',[m['ref'] for m in e['members'] if m['type']=='way' and m['ref'] not in w])
for k,e in w.items():
    if e.get('tags',{}).get('natural')=='water': rep('way',k,e,[k])
for k,e in w.items():
    t=e.get('tags',{})
    if 'waterway' in t or (t.get('bridge') and t.get('name')) or t.get('man_made') in('bridge','pier') or t.get('leisure')=='slipway': print(k,{a:t[a] for a in t if a in('waterway','bridge','name','man_made','highway','width','layer','tunnel','bridge:name','material')})
