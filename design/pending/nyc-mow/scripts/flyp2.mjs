// the full phase 2 flight, a turn at a time, picking up where the last stopped; two minutes between turns for the other cities
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const R = JSON.parse(fs.readFileSync('nyroute.json')); let L = [['bk-sunset-park', 224], ['bk-bed-stuy', 0], ['bk-williamsburg', 0], ['qn-long-island-city', 0]];   // (what is left)
// (all of them, from the start: jersey-city hoboken jc-west nj-weehawken nj-fort-lee bk-heights-dumbo bk-red-hook bk-downtown, then those)
 let bad = 0;
while (L.length && bad < 6) {
  const take = []; let n = 0; for (const [d, a] of L) { take.push(`${d}:${a}:${R[d].length}`); n += R[d].length - a; if (n > 420) break; }
  const o = spawnSync('bash', ['nymow.sh', 'p2full', ...take], { encoding: 'utf8' }).stdout || ''; process.stdout.write(o);
  const m = o.match(/(?:TIME UP|FROZEN) at (\S+) (\d+)/), done = o.split('\n').map(l => l.match(/^(\S+) \d+ stops,/)?.[1]).filter(Boolean); if (!m && done.length < take.length) bad++;
  L = L.filter(([d]) => !done.includes(d)); if (m && L[0]?.[0] === m[1]) L[0][1] = +m[2]; if (L.length) await new Promise(r => setTimeout(r, 120e3));
}
console.log(L.length ? 'LEFT ' + JSON.stringify(L) : 'ALL FLOWN');
