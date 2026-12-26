import sys,json,glob
from PIL import Image,ImageDraw
o,run,d,a,b=sys.argv[1:];a,b=int(a),int(b);R=json.load(open('nyroute.json'))[d];c=5;b=min(b,len(R));ns=[i for i in range(a,b) if glob.glob(f'mow/{run}/{d}_{i:03d}.jpg')];I=Image.new('RGB',(c*394,((len(ns)+c-1)//c)*237))
for k,i in enumerate(ns):
    try: I.paste(Image.open(f'mow/{run}/{d}_{i:03d}.jpg').resize((390,234)),(k%c*394,k//c*237))
    except FileNotFoundError: pass
    ImageDraw.Draw(I).text((k%c*394+4,k//c*237+216),f'{i} {R[i][0]}',fill='yellow',font_size=13)
I.save(f'mow/{o}.jpg',quality=82)
