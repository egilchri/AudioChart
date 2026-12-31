# Puts the drive video together: record.mjs's shots with a dissolve between, the narration, titles.
#   python3 build.py WORKDIR out.mp4     (WORKDIR has film/<shot>/ and narr/; run with a Python that has Pillow)
import json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
W, OUT = sys.argv[1], sys.argv[2]; here = os.path.dirname(os.path.abspath(__file__)); FPS, FADE = 24, 14
SAY = {'a': (0, 3.2), 'a2': (1, 0.6), 'b': (2, 0.8), 'c': (3, 1.0), 'd': (4, 0.8), 'e': (6, 1.0), 'f': (7, 1.0), 'g': (8, 4), 'h': (8, 32)}   # line: (the shot, seconds into it)
def run(*a): subprocess.run(a, check=True, capture_output=True)
shots = json.load(open(f'{here}/shots.json'))['shots']; F = [[f'{W}/film/{i}/{f}' for f in sorted(os.listdir(f'{W}/film/{i}'))][:int(S.get('keep', 999) * FPS)] for i, S in enumerate(shots)]
seq = f'{W}/seq'; shutil.rmtree(seq, ignore_errors=True); os.makedirs(seq); files, start = list(F[0]), [0]
for i, B in enumerate(F[1:], 1):
    A = files[-FADE:]; files = files[:-FADE]; start.append(len(files) / FPS)
    for k in range(FADE): f = f'{seq}/mix{i}-{k:02d}.jpg'; Image.blend(Image.open(A[k]), Image.open(B[k]), (k + 1) / (FADE + 1)).save(f, quality=94); files.append(f)
    files += B[FADE:]
dur = len(files) / FPS
for k, f in enumerate(files): os.symlink(os.path.abspath(f), f'{seq}/{k:05d}.jpg')
D = json.load(open(f'{W}/narr/durations.json')); marks, free = [], 0
for n, (s, o) in SAY.items(): t = max(start[s] + o, free); marks.append((n, t)); free = t + D[n] + 0.5
for (n, t) in marks: print(n, round(t, 1), 'to', round(t + D[n], 1))
print('shots at', [round(x, 1) for x in start], 'all', round(dur, 1)); assert marks[-1][1] + D[marks[-1][0]] < dur - 1
T = '/System/Library/Fonts/Supplemental/'
def card(name, big, small, tiny=''):
    im = Image.new('RGBA', (1280, 720), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.rectangle([0, 520, 1280, 640], fill=(12, 20, 28, 170)); d.rectangle([0, 520, 1280, 523], fill=(224, 168, 67, 255))
    font = lambda f, s: ImageFont.truetype(T + f, s); d.text((60, 534), big, font=font('Georgia Bold.ttf', 44), fill=(246, 240, 226, 255)); d.text((62, 594), small, font=font('Georgia Italic.ttf', 24), fill=(224, 168, 67, 255))
    if tiny: d.text((62, 652), tiny, font=font('Georgia.ttf', 15), fill=(255, 255, 255, 235), stroke_width=1, stroke_fill=(0, 0, 0, 160))
    im.save(name)
card(f'{W}/title.png', 'Over the Memorial Bridge', 'Kittery, Maine, to Portsmouth, New Hampshire'); card(f'{W}/end.png', 'Ted’s Birdseye', 'egilchri.github.io/birdseye  ·  Portsmouth', 'Map data © OpenStreetMap contributors  ·  Heights: USGS 3DEP  ·  Photos: USDA NAIP, USGS, Maine GeoLibrary')
inp, filt = [], []
for j, (n, t) in enumerate(marks): w = f'{W}/norm-{n}.wav'; run('ffmpeg', '-y', '-i', f'{W}/narr/{n}.wav', '-af', 'loudnorm=I=-16:TP=-2:LRA=7', '-ar', '44100', '-ac', '1', w); inp += ['-i', w]; ms = int(t * 1000); filt.append(f'[{j + 3}:a]adelay={ms}|{ms}[a{j}]')
k = len(marks); filt.append(''.join(f'[a{j}]' for j in range(k)) + f'amix=inputs={k}:normalize=0:dropout_transition=0,apad,atrim=0:{dur:.3f}[aout]')
filt += ['[1:v]format=rgba,fade=in:st=0.4:d=0.5:alpha=1,fade=out:st=5:d=0.6:alpha=1[t1]', f'[2:v]format=rgba,fade=in:st={dur - 4.5:.2f}:d=0.6:alpha=1[t2]', f"[0:v][t1]overlay=0:0:enable='lt(t,5.7)'[v1];[v1][t2]overlay=0:0:enable='gt(t,{dur - 4.6:.2f})',format=yuv420p,fade=in:st=0:d=0.5,fade=out:st={dur - 0.7:.2f}:d=0.7[vout]"]
still = lambda f: ['-loop', '1', '-framerate', str(FPS), '-t', f'{dur:.3f}', '-i', f]
run('ffmpeg', '-y', '-framerate', str(FPS), '-i', f'{seq}/%05d.jpg', *still(f'{W}/title.png'), *still(f'{W}/end.png'), *inp, '-filter_complex', ';'.join(filt), '-map', '[vout]', '-map', '[aout]', '-c:v', 'libx264', '-crf', '27', '-preset', 'medium', '-c:a', 'aac', '-b:a', '128k', '-t', f'{dur:.3f}', '-movflags', '+faststart', OUT)
print(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'csv=p=0', OUT]).decode())
