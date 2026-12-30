# Puts the Portsmouth video together: the two shots from record.mjs (a dissolve between), the narration, titles.
#   python3 build.py WORKDIR out.mp4     (WORKDIR has shot0/ shot1/ and narr/; run with a Python that has Pillow)
import json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
W, OUT = sys.argv[1], sys.argv[2]; here = os.path.dirname(os.path.abspath(__file__)); FPS = 24
def run(*a): subprocess.run(a, check=True, capture_output=True)
P = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import {{plan, FADE}} from '{here}/plan.mjs'; import fs from 'fs'; const p = plan(JSON.parse(fs.readFileSync('{W}/narr/durations.json', 'utf8'))); console.log(JSON.stringify({{ marks: p.marks, n: p.shots.map(o => o.s.length), fade: FADE }}))"]))
A, B = [[f'{W}/shot{i}/{k:05d}.jpg' for k in range(n)] for i, n in enumerate(P['n'])]; N = P['fade']
for f in A + B: assert os.path.exists(f), f
seq = f'{W}/seq'; shutil.rmtree(seq, ignore_errors=True); os.makedirs(seq); mixed = []
for k in range(N): f = f'{W}/seq/mix{k:02d}.jpg'; Image.blend(Image.open(A[k - N]), Image.open(B[k]), (k + 1) / (N + 1)).save(f, quality=94); mixed.append(f)
files = A[:-N] + mixed + B[N:]; dur = len(files) / FPS
for k, f in enumerate(files): os.symlink(os.path.abspath(f), f'{seq}/{k:05d}.jpg')
F = '/System/Library/Fonts/Supplemental/'
def card(name, big, small, tiny=''):
    im = Image.new('RGBA', (1280, 720), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.rectangle([0, 520, 1280, 640], fill=(12, 20, 28, 170)); d.rectangle([0, 520, 1280, 523], fill=(224, 168, 67, 255))
    font = lambda f, s: ImageFont.truetype(F + f, s); d.text((60, 534), big, font=font('Georgia Bold.ttf', 44), fill=(246, 240, 226, 255)); d.text((62, 594), small, font=font('Georgia Italic.ttf', 24), fill=(224, 168, 67, 255))
    if tiny: d.text((62, 652), tiny, font=font('Georgia.ttf', 15), fill=(255, 255, 255, 235), stroke_width=1, stroke_fill=(0, 0, 0, 160))
    im.save(name)
card(f'{W}/title.png', 'High over Portsmouth', 'New Hampshire, by drone  ·  Ted’s Birdseye')
card(f'{W}/end.png', 'Ted’s Birdseye', 'egilchri.github.io/birdseye  ·  Portsmouth', 'Map data © OpenStreetMap contributors  ·  Heights: USGS 3DEP  ·  Photos: USDA NAIP, USGS, Maine GeoLibrary')
inp, filt = [], []
for j, m in enumerate(P['marks']):
    w = f"{W}/norm-{m['name']}.wav"; run('ffmpeg', '-y', '-i', f"{W}/narr/{m['name']}.wav", '-af', 'loudnorm=I=-16:TP=-2:LRA=7', '-ar', '44100', '-ac', '1', w); inp += ['-i', w]; ms = int(m['t'] * 1000); filt.append(f'[{j + 3}:a]adelay={ms}|{ms}[a{j}]')
k = len(P['marks']); filt.append(''.join(f'[a{j}]' for j in range(k)) + f'amix=inputs={k}:normalize=0:dropout_transition=0,apad,atrim=0:{dur:.3f}[aout]')
filt += ['[1:v]format=rgba,fade=in:st=0.8:d=0.6:alpha=1,fade=out:st=7:d=0.7:alpha=1[t1]', f'[2:v]format=rgba,fade=in:st={dur - 5.5:.2f}:d=0.7:alpha=1[t2]', f"[0:v][t1]overlay=0:0:enable='lt(t,7.8)'[v1];[v1][t2]overlay=0:0:enable='gt(t,{dur - 5.6:.2f})',format=yuv420p,fade=in:st=0:d=0.5,fade=out:st={dur - 0.7:.2f}:d=0.7[vout]"]
still = lambda f: ['-loop', '1', '-framerate', str(FPS), '-t', f'{dur:.3f}', '-i', f]
run('ffmpeg', '-y', '-framerate', str(FPS), '-i', f'{seq}/%05d.jpg', *still(f'{W}/title.png'), *still(f'{W}/end.png'), *inp, '-filter_complex', ';'.join(filt), '-map', '[vout]', '-map', '[aout]', '-c:v', 'libx264', '-crf', '29', '-preset', 'medium', '-c:a', 'aac', '-b:a', '128k', '-t', f'{dur:.3f}', '-movflags', '+faststart', OUT)
print(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'csv=p=0', OUT]).decode())
