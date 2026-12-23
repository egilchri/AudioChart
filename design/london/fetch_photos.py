# London's aerial photos, kept with the site (v1328): the overview's pieces and every detail tile of regions3d.js 'london'
# (bay3d.js: OV_COLS x OV_ROWS pieces; tiles TW x TH), from EOX's Sentinel-2 cloudless 2024 (CC BY-NC-SA 4.0), at the mosaic's
# own 10 m or so. Resumes where it left off. python3 design/london/fetch_photos.py
import math,os,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
OUT='www/data/photos/london'; OV=(-0.85,51.2,0.65,51.8); BAY=(-0.5,51.36,0.28,51.62); TW,TH=0.07,0.045
jobs=[]; nc=math.ceil((OV[2]-OV[0])/0.7-1e-9); nr=math.ceil((OV[3]-OV[1])/0.7-1e-9)
for i in range(nc):
  for j in range(nr):
    w,e=(OV[0]+(OV[2]-OV[0])*(i+k)/nc for k in(0,1)); s,n=(OV[1]+(OV[3]-OV[1])*(j+k)/nr for k in(0,1)); jobs.append((w,s,e,n,2200))
x=math.floor(BAY[0]/TW)*TW
while x<BAY[2]:
  y=math.floor(BAY[1]/TH)*TH
  while y<BAY[3]: jobs.append((x,y,x+TW,y+TH,800)); y+=TH
  x+=TW
def get(b):
  w,s,e,n,px=b; f=f"{OUT}/{'_'.join(f'{v:.3f}' for v in(w,s,e,n))}.jpg"
  if os.path.exists(f): return 0
  r=max(e-w,n-s)/px; u=f"https://tiles.maps.eox.at/wms?service=WMS&version=1.1.1&request=GetMap&layers=s2cloudless-2024&styles=&srs=EPSG:4326&bbox={w:.4f},{s:.4f},{e:.4f},{n:.4f}&width={round((e-w)/r)}&height={round((n-s)/r)}&format=image/jpeg"
  for k in range(3):
    try:
      d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-build/1.0'}),timeout=60).read()
      if d[:2]==b'\xff\xd8': open(f,'wb').write(d); return 1
    except Exception as x: err=x
    time.sleep(3)
  print('failed',f); return 0
t=time.time()
with ThreadPoolExecutor(3) as p: got=sum(p.map(get,jobs))
F=os.listdir(OUT); print(len(jobs),'wanted',len(F),'here',got,'new',round(sum(os.path.getsize(f'{OUT}/{f}') for f in F)/1e6,1),'MB',round(time.time()-t),'s')
