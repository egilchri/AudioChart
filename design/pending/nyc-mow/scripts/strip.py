import sys; from PIL import Image
o,*f=sys.argv[1:]; a=[Image.open(x).convert('RGB').resize((1200,650)) for x in f]; b=Image.new('RGB',(1200,650*len(a))); [b.paste(i,(0,650*k)) for k,i in enumerate(a)]; b.save(o)
