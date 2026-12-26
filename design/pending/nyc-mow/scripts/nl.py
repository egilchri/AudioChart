import glob,numpy as np
from PIL import Image
D='/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/central-park-rocks/design/parks/work/'
f=sorted(glob.glob(D+'naip_*.jpg')); print([ (x.split('/')[-1],Image.open(x).size) for x in f[:3]])
xs=[0,700,1400,2100,2800]; ims={}
W=Image.new('RGB',(3500,2800))
for x in xs:
  for y in (0,700,1400,2100):
    try: W.paste(Image.open(D+f'naip_{x}_{y}.jpg').convert('RGB'),(y,x) if 0 else (y,x))
    except Exception as e: print(e)
W.thumbnail((1500,1500)); W.save('naipall.png')
