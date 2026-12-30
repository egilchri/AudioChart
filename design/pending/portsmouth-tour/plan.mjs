// The Portsmouth video's flight (2026-12-30, asked: a narrated video of "High over Portsmouth"; "Yes, draft it"): the drone's high tour
// (www/data/drone/piscataqua-high.json) flown faster, in two shots with a dissolve between. Each frame is a place on the way, s metres round it.
//   node plan.mjs NARRDIR   prints when each line is said, and how long it runs
import fs from 'fs';
const here = new URL('.', import.meta.url).pathname, J = JSON.parse(fs.readFileSync(here + '../../../www/data/drone/piscataqua-high.json', 'utf8'));
export const FPS = 24, FADE = 20;   // (frames of the dissolve)
// [from s, metres a second]: quick between places, slow round them; slower still wherever the camera would swing faster than SWING degrees a second
const SHOTS = [{ from: 1400, to: 4800, v: [[0, 78], [3750, 48], [4330, 20]] }, { from: 5700, to: 8340, v: [[0, 26], [6330, 38], [6640, 20], [7430, 50]] }], SWING = 12;
const LINES = { a: ['t', 1.2], b: ['t', 10.4], c: ['s', 3830], d: ['s', 5745], e: ['s', 6540], f: ['s', 7080], g: ['s', 7820] };
const NAMES = [['Market Square', 4150, 4790], ['The Memorial Bridge', 5730, 6330], ['Prescott Park', 6640, 7010], ['Strawbery Banke', 7085, 7500]];
const mx = 111320 * Math.cos(43.0762 * Math.PI / 180), my = 110574, deg = 180 / Math.PI;
const view = i => { const [a, b] = J.pts[i], [c, d, h] = J.look[i], x = (c - a) * mx, y = (d - b) * my; return [Math.atan2(x, y) * deg, Math.atan2(h - J.h[i], Math.hypot(x, y)) * deg]; };
const swing = J.pts.map((_, i) => { const p = view(Math.max(0, i - 1)), q = view(Math.min(J.pts.length - 1, i + 1)), t = ((q[0] - p[0] + 540) % 360) - 180; return Math.hypot(t * Math.cos(q[1] / deg), q[1] - p[1]) / 2 / J.step; });
export function plan(D) {
  const out = []; let T = 0;
  for (const S of SHOTS) {
    const n = Math.round(S.to - S.from), V = []; for (let k = 0; k <= n; k++) { const s = S.from + k, i = Math.round(s / J.step); V.push(Math.min(S.v.filter(q => q[0] <= s).at(-1)[1], SWING / Math.max(1e-6, swing[i]))); }
    for (const [a, b, e] of [[1, n + 1, 1], [n - 1, -1, -1]]) for (let k = a; k !== b; k += e) V[k] = Math.min(V[k], Math.sqrt(V[k - e] ** 2 + 2 * 7 * 1));   // (easing: 7 m/s each second)
    const f = []; let s = 0; while (s < n) { f.push(S.from + s); s += V[Math.floor(s)] / FPS; }
    out.push({ s: f, t0: T }); T += (f.length - FADE) / FPS;
  }
  const len = T + FADE / FPS, when = s => { for (const o of out) { const k = o.s.findIndex(x => x >= s); if (k >= 0 && o.s[0] <= s) return o.t0 + k / FPS; } }, marks = Object.entries(LINES).map(([name, [k, v]]) => ({ name, t: k === 't' ? v : when(v), secs: D[name] }));
  for (let i = 1; i < marks.length; i++) if (marks[i].t < marks[i - 1].t + marks[i - 1].secs + 0.4) throw new Error(`${marks[i].name} would start over ${marks[i - 1].name}`);
  return { shots: out, len, marks, names: NAMES };
}
if (process.argv[1]?.endsWith('plan.mjs')) { const P = plan(JSON.parse(fs.readFileSync(process.argv[2] + '/durations.json', 'utf8'))); console.log('length', P.len.toFixed(1), 's; frames', P.shots.map(o => o.s.length).join(' + ')); for (const m of P.marks) console.log(m.name, m.t.toFixed(1), 'to', (m.t + m.secs).toFixed(1)); }
