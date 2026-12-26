// what is left to fly (../todo.json: stops by district), a turn at a time, two minutes between turns for the other cities; picks up where it stopped, by the pictures there
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const S = '/private/tmp/claude-501/s/618649730987/scratchpad', OUT = S + '/mow/p2full2'; fs.mkdirSync(OUT, { recursive: true });
const T = JSON.parse(fs.readFileSync(S + '/todo.json')), left = () => Object.entries(T).map(([d, L]) => [d, L.filter(i => !fs.existsSync(`${OUT}/${d}_${String(i).padStart(3, '0')}.jpg`))]).filter(x => x[1].length);
for (let bad = 0, L; (L = left()).length && bad < 6;) {
  const n0 = L.reduce((a, x) => a + x[1].length, 0); let room = 330; const args = []; for (const [d, l] of L) { if (room < 1) break; const p = l.slice(0, room); room -= p.length; args.push(d + ':' + p.join() + ','); }
  const r = spawnSync('bash', ['nymow.sh', 'p2full2', ...args], { cwd: S, encoding: 'utf8', maxBuffer: 1e8 }); console.log(r.stdout.slice(-3000), r.stderr.slice(-500));
  const n1 = left().reduce((a, x) => a + x[1].length, 0); console.log(n1, 'left', new Date().toTimeString().slice(0, 8)); bad = n1 < n0 ? 0 : bad + 1; if (n1) await new Promise(ok => setTimeout(ok, 120e3));
}
console.log(left().length ? 'LEFT ' + JSON.stringify(left()).slice(0, 300) : 'ALL FLOWN');
