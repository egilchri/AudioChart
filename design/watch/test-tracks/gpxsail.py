# usage: gpxsail.py file.gpx step_nm steps  -> prints "lon lat" positions along the route
import re, sys, math
pts=[(float(a),float(b)) for a,b in re.findall(r'lat="([-0-9.]+)" lon="([-0-9.]+)"', open(sys.argv[1]).read())]
step=float(sys.argv[2]); n=int(sys.argv[3])
out=[]; la,lo=pts[0]; i=1
for _ in range(n):
    out.append((lo,la))
    rem=step
    while rem>0 and i<len(pts):
        tla,tlo=pts[i]; kx=60*math.cos(math.radians(la))
        d=math.hypot((tlo-lo)*kx,(tla-la)*60)
        if d<=rem: la,lo=tla,tlo; rem-=d; i+=1
        else: f=rem/d; la+= (tla-la)*f; lo+=(tlo-lo)*f; rem=0
for lo,la in out: print(f"{lo:.6f} {la:.6f}")
