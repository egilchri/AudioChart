#!/bin/zsh
# look.sh NAME view...  -> shots/NAME.png, the views one above another
cd /private/tmp/claude-501/s/618649730987/scratchpad; N=$1; shift; timeout 55 node tl.mjs $N "$@"
./venv/bin/python - $N "$@" <<'P'
import sys; from PIL import Image
n=sys.argv[1]; a=[Image.open(f'shots/{n}_{v.split(":")[0]}.png').resize((1200,720)) for v in sys.argv[2:]]; o=Image.new('RGB',(1200,720*len(a)))
[o.paste(i,(0,720*k)) for k,i in enumerate(a)]; o.save(f'shots/{n}.png')
P
