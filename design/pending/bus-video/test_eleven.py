# eleven.py's cost check and kept clips, with ElevenLabs faked: nothing is sent or spent.  python3 test_eleven.py
import contextlib, importlib.util, io, json, os, subprocess, tempfile
os.environ.pop('EL_SPEND', None)
sp = importlib.util.spec_from_file_location('eleven', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'eleven.py'))
E = importlib.util.module_from_spec(sp); sp.loader.exec_module(E)
T = tempfile.mkdtemp(); E.STORE = T + '/store'; sent = []; broken = set()
subprocess.run(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'sine=d=0.5', T + '/a.mp3'], check=True); clip = open(T + '/a.mp3', 'rb').read()
def call(path, body=None):
    if body['text'] in broken: raise SystemExit('ElevenLabs 500')
    sent.append(body['text']); return clip
E.call = call
def run(*a):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        try: E.main(list(a)); code = 0
        except SystemExit as e: code = e.code
    return code, out.getvalue()
def write(d): json.dump(d, open(T + '/n.json', 'w'))
N = {'a': 'One two.', 'b': 'Three four five.', 'c': 'Six.'}; total = sum(map(len, N.values())); narr = ('narr', 'V', T + '/n.json', T + '/out')
write(N)
assert run(*narr)[0] == 3 and not sent and not os.path.exists(T + '/out'), 'no yes: nothing sent or written'
assert run(*narr, '--spend', str(total - 1))[0] == 3 and not sent, 'one credit short: nothing sent'
assert f'about {total} credits' in run('cost', 'V', T + '/n.json')[1] and not sent
broken.add('Six.'); assert run(*narr, '--spend', str(total))[0] == 'ElevenLabs 500' and len(sent) == 2
broken.clear(); assert run(*narr, '--spend', '4')[0] == 0 and sent[2:] == ['Six.'], 'after a failure only the missing line is paid for'
assert run(*narr)[0] == 0 and len(sent) == 3, 'unchanged: free, no yes needed'
write({**N, 'b': 'Three four.', 'd': 'One two.'})
assert run(*narr)[0] == 3 and run(*narr, '--spend', '11')[0] == 0 and sent[3:] == ['Three four.'], 'only the changed line'
assert set(json.load(open(T + '/out/durations.json'))) == set('abcd') and os.path.getsize(T + '/out/d.wav') > 1000
assert run('narr', 'W', T + '/n.json', T + '/w')[0] == 3, 'another voice is another charge'
assert run('say', 'V', T + '/s.mp3', 'New words.')[0] == 3 and run('music', T + '/m.mp3', '5', 'x')[0] == 3 and len(sent) == 4
os.environ['EL_SPEND'] = '10'; assert run('say', 'V', T + '/s.mp3', 'New words.')[0] == 0 and len(sent) == 5
assert sum(int(l.split('\t')[1]) for l in open(E.STORE + '/spent.tsv')) == sum(map(len, sent))
print('all passed; nothing sent to ElevenLabs')
