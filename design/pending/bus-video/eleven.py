# ElevenLabs voices for the tour videos (2026-11-22, asked: "try generating the video with one of their voices").
# The key is read from ~/.config/elevenlabs/key (the user saves it there; never in chat or the repo) and never printed.
#   python3 eleven.py voices                       the account's voices: id, name, labels (free)
#   python3 eleven.py draft narr.json DIR          the free voice on this Mac (Piper), for a tour still being worked on
#   python3 eleven.py cost VOICE_ID narr.json      what voicing it would cost now (free, nothing sent)
#   python3 eleven.py narr VOICE_ID narr.json DIR  every line of narr.json → DIR/<key>.wav (+ durations.json)
#   python3 eleven.py say VOICE_ID out.mp3 "text"  one clip
# (2026-12-30, asked: "I'd like to be careful about wasting credits on tours I'm going to keep refining")
# Nothing is spent unless it's allowed: narr and say print the cost and stop (exit 3) unless --spend N, or EL_SPEND=N for
# the recorders that call this, covers it. N is what the user has said yes to, never a number picked to get past this.
# Every clip paid for is kept in ~/.local/share/elevenlabs (outside the repo; spent.tsv there is the record), so a line is
# paid for once per voice, whichever tour uses it: change one and only that one is charged. A line is a key of narr.json,
# read in one breath so it sounds natural; for the least waste keep each to a sentence or two.
import hashlib, json, os, re, shutil, subprocess, sys, tempfile, time, urllib.request, urllib.error

KEYFILE = os.path.expanduser('~/.config/elevenlabs/key')
STORE = os.path.expanduser('~/.local/share/elevenlabs')
API = 'https://api.elevenlabs.io/v1'
MODEL = os.environ.get('EL_MODEL', 'eleven_multilingual_v2')
FORMAT, SETTINGS = 'mp3_44100_128', {'stability': 0.5, 'similarity_boost': 0.75}

def call(path, body=None):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None,
                                 headers={'xi-api-key': open(KEYFILE).read().strip(), 'Content-Type': 'application/json', 'Accept': '*/*'})
    try:
        with urllib.request.urlopen(req, timeout=120) as r: return r.read()
    except urllib.error.HTTPError as e:   # (the body says why; the key isn't in it)
        sys.exit(f'ElevenLabs {e.code}: {e.read()[:400].decode(errors="replace")}')

# what ElevenLabs should say for what's written (it reads "M104" and "MTA" its own way)
SPEAK = [('M T A', 'M.T.A.'), ("Ted's Birdseye", "Ted's Birds-eye")]
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def words(n): return ONES[n] if n < 20 else TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
def spoken(t):
    for a, b in SPEAK: t = t.replace(a, b)
    # "1,500" as "fifteen hundred" (Eric read it "one fifth hundred")
    t = re.sub(r'\b(\d),(\d)00\b', lambda m: f'{words(int(m[1] + m[2]))} hundred', t)
    return t

def kept(voice, text):   # where this clip is kept: the same words, voice, model and settings are the same clip
    h = hashlib.sha256(json.dumps([voice, MODEL, FORMAT, SETTINGS, spoken(text)], sort_keys=True).encode()).hexdigest()
    return f'{STORE}/{h[:32]}.mp3'

def owed(voice, texts):   # the clips not paid for yet, each once, and their credits (one a character, at most, for speech)
    new = {kept(voice, t): t for t in texts if not os.path.exists(kept(voice, t))}
    return new, sum(len(spoken(t)) for t in new.values())

def pay(voice, texts, spend):
    new, n = owed(voice, texts)
    print(f'{len(new)} of {len(texts)} lines to voice: about {n:,} credits' + ('' if new else ' (all kept from before)'), flush=True)
    if n > spend:
        print(f'Not voiced, nothing spent: {spend:,} credits allowed. Ask first, then --spend {n} (or EL_SPEND={n}).'); sys.exit(3)
    os.makedirs(STORE, exist_ok=True)
    for f, t in new.items():   # (kept as each arrives: a failure halfway loses none already paid for)
        mp3 = call(f'/text-to-speech/{voice}?output_format={FORMAT}', {'text': spoken(t), 'model_id': MODEL, 'voice_settings': SETTINGS})
        if not mp3: sys.exit('ElevenLabs sent an empty clip')
        open(f + '.part', 'wb').write(mp3); os.replace(f + '.part', f)
        with open(f'{STORE}/spent.tsv', 'a') as log: log.write(f"{time.strftime('%Y-%m-%d %H:%M')}\t{len(spoken(t))}\t{voice}\t{os.path.basename(f)}\t{t}\n")

def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))

def narrate(voice, narr, out, spend):
    pay(voice, list(narr.values()), spend)
    os.makedirs(out, exist_ok=True); D = {}
    for k, t in narr.items():
        shutil.copyfile(kept(voice, t), f'{out}/{k}.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{out}/{k}.mp3', '-ar', '22050', '-ac', '1', f'{out}/{k}.wav'], check=True)
        D[k] = round(dur(f'{out}/{k}.wav'), 3); print(k, D[k])
    json.dump(D, open(f'{out}/durations.json', 'w'), indent=1)

def draft(narr, out, more):   # ../overview-demo/tts.py (it stops on a word not yet checked; --accept once they're right)
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    # (Piper and its voices aren't in git: a worktree uses the main checkout's, with its own lexicon)
    main = os.path.dirname(subprocess.check_output(['git', '-C', here, 'rev-parse', '--path-format=absolute', '--git-common-dir'], text=True).strip()) + '/design/pending'
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(d + '/overview-demo'); os.makedirs(d + '/voice')
        shutil.copy(main + '/overview-demo/tts.py', d + '/overview-demo/'); os.symlink(main + '/piper', d + '/piper')
        for x in ('.onnx', '.onnx.json'): os.symlink(f'{main}/voice/en_US-ryan-high{x}', f'{d}/voice/en_US-ryan-high{x}')
        os.symlink(here + '/voice/lexicon.json', d + '/voice/lexicon.json')
        sys.exit(subprocess.run([d + '/piper/bin/python', '-I', d + '/overview-demo/tts.py', narr, 'en_US-ryan-high', out, *more]).returncode)

def main(args):
    spend = int(os.environ.get('EL_SPEND') or 0)
    if '--spend' in args: i = args.index('--spend'); spend = int(args[i + 1]); del args[i:i + 2]
    cmd = args[0] if args else ''
    if cmd == 'voices':
        for v in json.loads(call('/voices'))['voices']:
            lb = v.get('labels') or {}
            print(v['voice_id'], '|', v['name'], '|', v.get('category', ''), '|', ', '.join(f'{k}: {x}' for k, x in lb.items()))
    elif cmd == 'draft': draft(args[1], args[2], args[3:])
    elif cmd == 'cost':
        new, n = owed(args[1], list(json.load(open(args[2])).values()))
        for t in new.values(): print(f'{len(spoken(t)):5}  {t}')
        print(f'about {n:,} credits for {len(new)} new lines')
    elif cmd == 'say':
        pay(args[1], [args[3]], spend); shutil.copyfile(kept(args[1], args[3]), args[2]); print(args[2], f'{dur(args[2]):.2f} s')
    elif cmd == 'narr': narrate(args[1], json.load(open(args[2])), args[3], spend)
    elif cmd == 'music':   # python3 eleven.py music out.mp3 SECONDS "prompt": an original track (Eleven Music)
        out, secs, prompt = args[1], float(args[2]), args[3]
        if not spend: print('Not made, nothing spent: music costs credits this can\'t work out beforehand. Ask first, then --spend N.'); sys.exit(3)
        open(out, 'wb').write(call('/music?output_format=mp3_44100_128', {'prompt': prompt, 'music_length_ms': int(secs * 1000), 'model_id': 'music_v1'}))
        print(out, f'{dur(out):.2f} s')
    else: sys.exit('voices | draft | cost | narr | say | music (see the top of this file)')

if __name__ == '__main__': main(sys.argv[1:])
