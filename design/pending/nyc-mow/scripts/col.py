import urllib.request,urllib.parse,io,numpy as np
from PIL import Image
def g(lo,la,d=.0006):
    u='https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer/export?'+urllib.parse.urlencode(dict(bbox=f'{lo-d},{la-d},{lo+d},{la+d}',bboxSR=4326,imageSR=4326,size='500,500',format='jpg',f='image'))
    a=np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=40).read())).convert('RGB'))/255.
    a=.5*a+.5*(1-(1-a)**2); return a
for n,lo,la in(('ump',-73.97745,40.76865),('mall',-73.9720,40.7712)):
    a=g(lo,la);Image.fromarray((a*255).astype(np.uint8)).save(f'{n}_src.png')
    L=np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4);r,gg,b=L[...,0],L[...,1],L[...,2];l=.2126*r+.7152*gg+.0722*b;s=(b-r)/np.maximum(l,.004);gr=(gg-r)/np.maximum(l,.004)
    m=(s>.35);print(n,'bluish',m.mean())
    for lo_,hi in((0,.03),(.03,.06),(.06,.1),(.1,.15),(.15,.25)):
        q=m&(l>=lo_)&(l<hi)
        if q.sum()>50: print('  l',lo_,hi,q.sum(),'sat',np.percentile(s[q],[10,50,90,98]).round(2),'g-r',np.percentile(gr[q],[2,10,50,90,98]).round(2))
