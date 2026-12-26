import sys,glob,os
from PIL import Image,ImageDraw
S=os.path.dirname(os.path.abspath(__file__));pre,out,cols,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);F=sorted(sum([glob.glob(f'{S}/shots/{pre}_{d}_*.jpg') for d in sys.argv[5:]] or [glob.glob(f'{S}/shots/{pre}_*.jpg')],[]))
im=[Image.open(f) for f in F];h=int(w*im[0].height/im[0].width);O=Image.new('RGB',(cols*w,-(-len(F)//cols)*h));D=ImageDraw.Draw(O)
for i,(f,m) in enumerate(zip(F,im)): p=(i%cols*w,i//cols*h);O.paste(m.resize((w,h)),p);D.text((p[0]+4,p[1]+3),os.path.basename(f)[len(pre)+1:-4],fill='yellow')
O.save(f'{S}/{out}',quality=82);print(len(F),O.size)
