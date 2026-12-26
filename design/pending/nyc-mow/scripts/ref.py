import json,urllib.request,urllib.parse,concurrent.futures as cf,sys
U={'User-Agent':'park-build/1.0'}
def q(s):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'categorymembers','gcmtype':'file','gcmlimit':40,'gcmtitle':'Category:'+s,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':640})
    return [(p['title'],p['imageinfo'][0].get('thumburl'),p['imageinfo'][0]['extmetadata'].get('DateTimeOriginal',{}).get('value','')[:30]) for p in json.load(urllib.request.urlopen(urllib.request.Request(u,headers=U),timeout=30)).get('query',{}).get('pages',{}).values()]
seen={}
for s in ['The Lake (Central Park)','The Lake, Central Park','Bow Bridge (Central Park)','Bow Bridge, Central Park','Lake (Central Park)','Boating in Central Park']:
    for t,u,d in q(s): seen[t]=(u,d)
print(len(seen));L=[(t,)+v for t,v in seen.items() if v[0] and t.lower().endswith(('jpg','jpeg'))][:30]
def g(i):
    try: open(f'ref/{i:02d}.jpg','wb').write(urllib.request.urlopen(urllib.request.Request(L[i][1],headers=U),timeout=30).read())
    except Exception as e: print(i,e)
with cf.ThreadPoolExecutor(3) as ex: list(ex.map(g,range(len(L))))
for i,l in enumerate(L): print(i,l[0],l[2])
from PIL import Image,ImageDraw
S=Image.new('RGB',(6*330,5*225));d=ImageDraw.Draw(S)
for i in range(len(L)):
    try: im=Image.open(f'ref/{i:02d}.jpg').convert('RGB')
    except Exception: continue
    im.thumbnail((326,220)); S.paste(im,(i%6*330,i//6*225)); d.text((i%6*330+4,i//6*225+4),str(i),fill=(255,0,0))
S.save('ref/sheet.jpg')
