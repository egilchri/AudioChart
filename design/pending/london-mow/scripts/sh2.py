import glob
from PIL import Image,ImageDraw
F=sorted(glob.glob('shots/full_*.jpg'));N=len(F);sel=F[::4];w,h=300,194
for s in range(0,len(sel),120):
    P=sel[s:s+120];O=Image.new('RGB',(8*w,-(-len(P)//8)*h));D=ImageDraw.Draw(O)
    for i,f in enumerate(P):
        p=(i%8*w,i//8*h);O.paste(Image.open(f).resize((w,h)),p);D.text((p[0]+3,p[1]+2),f[11:-4],fill='yellow')
    O.save(f'f{s//120}.jpg',quality=80);print(s//120,len(P),O.size)
