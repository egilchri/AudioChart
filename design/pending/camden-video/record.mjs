// Records "Camden, Maine" (v1250, asked: "after you are done, please make a tour video" of the hyper-real Camden):
// Bird's-eye on a summer day (?date=2026-07-20: the moorings and floats full), each shot a slow drift, on a stopped
// clock stepped one frame at a time (shim.js, from the bus video).
//   node record.mjs [outdir] [fps]     needs headless Chrome on :9571 (--use-angle=metal --enable-gpu) and the repo
//   served on :8765 (python3 -m http.server 8765 at the repo root)
// The narration is narr.json, voiced first into narr/ by ../overview-demo/tts.py (it checks every word); the shots
// are timed to its durations. Writes <outdir>/NNNNN.jpg and <outdir>/meta.json; build.py makes the video.
import fs from 'fs';
import { connect, sleep } from '../live-tour/cdp.mjs';
const OUT = process.argv[2] || 'rec', FPS = +(process.argv[3] || 24);
const c = await connect(9571);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await c.cmd('Network.enable'); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync('shim.js', 'utf8') });
await c.cmd('Page.navigate', { url: 'http://localhost:8765/www/bay3d.html?date=2026-07-20' });
for (let i = 0; i < 90; i++) { await sleep(1000); if (await c.ev(`!!window.__bay3d?.setView`) === true) break; }
await sleep(10000);
await c.ev(`(()=>{ const st=document.createElement('style'); st.textContent='#loading,#loadlist,#help,#panel,#scale,#rose,#ovmap,#campad{display:none!important}'; document.head.appendChild(st); })()`);

// each shot: from view A to view B (lat, lon, dist, az, tilt) over its time
const SH = {
  over:    [{ lat: 44.1985, lon: -69.0420, dist: 1500, az: 300, tilt: 68 }, { lat: 44.2005, lon: -69.0450, dist: 1300, az: 304, tilt: 68 }],
  curtis:  [{ lat: 44.20138, lon: -69.04889, dist: 85, az: 278, tilt: 73 }, { lat: 44.20138, lon: -69.04889, dist: 75, az: 318, tilt: 72 }],   // (on the light)
  moor:    [{ lat: 44.2074, lon: -69.0538, dist: 340, az: 296, tilt: 70 }, { lat: 44.2082, lon: -69.0550, dist: 310, az: 306, tilt: 70 }],
  floats:  [{ lat: 44.2108, lon: -69.0626, dist: 125, az: 244, tilt: 74 }, { lat: 44.2111, lon: -69.0632, dist: 112, az: 258, tilt: 74 }],
  steeple: [{ lat: 44.2089, lon: -69.0649, dist: 105, az: 240, tilt: 74 }, { lat: 44.2089, lon: -69.0649, dist: 95, az: 272, tilt: 72 }],
  end:     [{ lat: 44.2080, lon: -69.0580, dist: 1500, az: 292, tilt: 64 }, { lat: 44.2080, lon: -69.0580, dist: 1750, az: 288, tilt: 64 }],
};
const ease = u => u * u * (3 - 2 * u);
const viewAt = (s, u) => { const [A, B] = SH[s], e = ease(u), o = {}; for (const k of Object.keys(A)) o[k] = A[k] + (B[k] - A[k]) * e; return o; };
const tilesBusy = `__bay3d.tiles.some(T=>T.state==='loading'||(T.state==='ready'&&T.photo==='pending')||(T.patches||[]).some(P=>P.state==='loading'))`;   // (v1253: and the 3 m shore pieces)
// a look at each shot first, so its ground, buildings, moorings and berths are in
for (const s of Object.keys(SH)) for (const u of [0, 1]) {
  await c.ev(`__bay3d.setView(${JSON.stringify(viewAt(s, u))})`);
  for (let w = 0; w < 80; w++) { await sleep(500); if (w > 6 && !(await c.ev(tilesBusy))) break; }
  await sleep(4000); log('looked', s, u);
}
await c.ev(`__freeze()`);

const D = JSON.parse(fs.readFileSync('narr/durations.json', 'utf8'));
// [narration, shot, seconds more after it]; steeple carries e and f
const SHOTS = [['a', 'over', 1.6], ['b', 'curtis', 1.4], ['c', 'moor', 1.4], ['d', 'floats', 2.4], ['e', 'steeple', 0.6], ['f', 'steeple', 1.8], ['h', 'end', 3.0]];
let T = 0; const segs = SHOTS.map(([k, s, x], i) => { const lead = i === 0 ? 1.2 : (SHOTS[i - 1][1] === s ? 0.3 : 0.9), seg = { k, s, t0: T, say: T + lead, t1: T + lead + D[k] + x }; T = seg.t1; return seg; });
const LEN = T; log('length', LEN.toFixed(1), 's');
// a shot's span (steeple runs over two lines)
const span = s => [segs.find(g => g.s === s).t0, segs.filter(g => g.s === s).at(-1).t1];
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const marks = [], dt = 1 / FPS; let nf = 0, cur = '';
for (let f = 0; f * dt <= LEN; f++) {
  const t = f * dt, sg = segs.find(s => t < s.t1) || segs.at(-1);
  for (const s of segs) if (Math.abs(t - s.say) < dt / 2 + 1e-9) marks.push({ name: s.k, t });
  const [a, b] = span(sg.s);
  await c.ev(`__bay3d.setView(${JSON.stringify(viewAt(sg.s, Math.min(1, (t - a) / (b - a))))})`);
  await c.ev(`__step(${1000 / FPS})`);
  if (sg.s !== cur || f === 0) { cur = sg.s; for (let w = 0; w < 60 && await c.ev(tilesBusy); w++) await sleep(150); await c.ev(`__step(0)`); await sleep(150); await c.ev(`__step(0)`); }   // (after a cut: its tiles, and the new view drawn: the shot was a frame behind)
  const r = await c.cmd('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
  fs.writeFileSync(`${OUT}/${String(nf++).padStart(5, '0')}.jpg`, Buffer.from(r.result.data, 'base64'));
  if (f % (FPS * 5) === 0) log('t', t.toFixed(1), sg.k, cur);
}
fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify({ fps: FPS, frames: nf, marks }));
log('done', nf, 'frames');
process.exit(0);
