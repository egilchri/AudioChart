import json,glob,math,numpy as np,tifffile
n,w={},{}
for f in glob.glob('design/parks/work/osm_*.json'):
    for e in json.load(open(f))['elements']:
        if e['type']=='node': n[e['id']]=e
        elif e['type']=='way': w[e['id']]=e
K=math.cos(math.radians(40.7758));o=(-73.9718,40.7757)
xy=lambda i:((n[i]['lon']-o[0])*111320*K,(n[i]['lat']-o[1])*111120)
for k in (580516390,306771373):
    print(k,w[k]['tags']);P=[xy(i) for i in w[k]['nodes']];print([(round(a,1),round(b,1)) for a,b in P])
P=np.array([xy(i) for i in w[306771373]['nodes']]);print('len',np.hypot(*(P[-1]-P[0])),'az',math.degrees(math.atan2(*(P[-1]-P[0])))); ends=[(n[i]['lon'],n[i]['lat']) for i in (w[306771373]['nodes'][0],w[306771373]['nodes'][-1])];print(ends)
C=np.load('design/parks/work/canopy.npz');px,x0,y1=float(C['px']),float(C['x0']),float(C['y1']);Q=6378137.0
W,N,R=-73.9825,40.8010,.9e-5;G=tifffile
def dem(lo,la):
    NX,NY=round((-73.9488+73.9825)/R),round((40.8010-40.7638)/R);x=int((lo-W)/R);y=int((N-la)/R);i=min(2,x*3//NX);j=min(2,y*3//NY)
    a=tifffile.imread(f'design/parks/work/dem_{i}_{j}.tif');return a[y-NY*j//3,x-NX*i//3]
for t in np.linspace(-.35,1.35,35):
    lo=ends[0][0]+(ends[1][0]-ends[0][0])*t;la=ends[0][1]+(ends[1][1]-ends[0][1])*t
    c=int((math.radians(lo)*Q-x0)/px);r=int((y1-math.log(math.tan(math.pi/4+math.radians(la)/2))*Q)/px)
    print(f'{t:.2f}',np.round(C['top'][r-1:r+2,c-1:c+2].max(),2),np.round(C['gnd'][r,c],2),round(float(dem(lo,la)),2))
