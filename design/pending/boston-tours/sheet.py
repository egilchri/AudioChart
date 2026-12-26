import sys; from PIL import Image
ns=sys.argv[2:]; ims=[Image.open(f'shots/{n}.jpg').resize((1280,760)) for n in ns]; s=Image.new('RGB',(2560,760*((len(ns)+1)//2)))
for k,i in enumerate(ims): s.paste(i,(k%2*1280,k//2*760))
s.save('shots/'+sys.argv[1])
