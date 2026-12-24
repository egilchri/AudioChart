// node tasks.mjs X.cpuprofile [minMs=300] : each callback on the main thread over minMs (split where the outermost function changes), and the functions it was in (inclusive, then self)
import fs from 'fs';
const P = JSON.parse(fs.readFileSync(process.argv[2])), min = +(process.argv[3] || 300), N = new Map(P.nodes.map(n => [n.id, n])), par = new Map();
for (const n of P.nodes) for (const c of n.children || []) par.set(c, n.id);
const name = n => `${n.callFrame.functionName || '(anon)'}@${n.callFrame.url.split('/').pop().split('?')[0]}:${n.callFrame.lineNumber + 1}`;
const outer = id => { let k = id, was = id; while (par.has(k)) { was = k; k = par.get(k); } return name(N.get(was)); };
let t = P.startTime, cur = null; const out = [];
for (let i = 0; i < P.samples.length; i++) {
  t += P.timeDeltas[i]; const n = N.get(P.samples[i]), f = n.callFrame.functionName, dt = (P.timeDeltas[i + 1] || 0) / 1000;
  const o = outer(n.id); if (f === '(idle)' || (cur && f !== '(garbage collector)' && f !== '(program)' && cur.o && o !== cur.o)) { if (cur) { out.push(cur); cur = null; } if (f === '(idle)') continue; }
  cur ||= { o: f[0] === '(' && f !== '(anon)' ? '' : o, at: (t - P.startTime) / 1000, ms: 0, inc: {}, self: {} }; cur.o ||= f[0] === '(' ? '' : o; cur.ms += dt; cur.self[name(n)] = (cur.self[name(n)] || 0) + dt;
  const seen = new Set(); for (let k = n.id; k; k = par.get(k)) { const q = name(N.get(k)); if (!seen.has(q)) { seen.add(q); cur.inc[q] = (cur.inc[q] || 0) + dt; } }
}
if (cur) out.push(cur);
const top = (o, k) => Object.entries(o).filter(([q]) => !q.startsWith('(root)')).sort((a, b) => b[1] - a[1]).slice(0, k).map(([q, v]) => `${q} ${Math.round(v)}`).join('\n      ');
for (const c of out.filter(c => c.ms >= min)) console.log(`${Math.round(c.at)} +${Math.round(c.ms)} ms\n   in ${top(c.inc, 9)}\n   self ${top(c.self, 5)}`);
