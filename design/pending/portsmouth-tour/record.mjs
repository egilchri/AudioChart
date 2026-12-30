// Records one shot of the Portsmouth video, a frame at a time, the page's clock stopped and stepped (../met-tour/shim.js): plan.mjs has the flight.
//   node record.mjs <www> <outdir> <shot 0|1> [every nth frame, for a quick look]     (narr/durations.json beside outdir)
// Its own page server and one headless Chrome, both stopped at the end.
import { spawn } from 'child_process'; import fs from 'fs'; import path from 'path'; import { plan } from './plan.mjs';
const [www, out, shotNo, every = '1', clock = '11:00'] = process.argv.slice(2), here = new URL('.', import.meta.url).pathname, sleep = ms => new Promise(r => setTimeout(r, ms));
const port = 9300 + Math.floor(Math.random() * 100), web = 9655;   // (always the same, so the photos already fetched are kept from one run to the next)
let dull = 0;
const srv = spawn(process.execPath, [path.join(www, '../design/tools/longtasks/serve.mjs'), www, String(web)], { stdio: 'ignore' });
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${out}/../chrome`, '--use-angle=metal', '--enable-gpu', '--no-first-run', '--mute-audio', '--window-size=1280,760', 'about:blank'], { stdio: 'ignore' });
const stop = c => { ch.kill(); srv.kill(); process.exit(c); }; process.on('SIGTERM', () => stop(1)); for (const e of ['uncaughtException', 'unhandledRejection']) process.on(e, x => { console.log(String(x)); stop(1); }); fs.mkdirSync(out, { recursive: true }); setTimeout(() => { console.log('took too long'); stop(1); }, 1500000);
let tabs; for (let i = 0; i < 80; i++) { await sleep(250); try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.some(t => t.type === 'page')) break; } catch (_) {} }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}, errs = new Set();
ws.onmessage = m => { const d = JSON.parse(m.data); if (JSON.stringify(d).includes('NAIP photo failed')) dull++; if (d.id) { pend[d.id]?.(d); delete pend[d.id]; } else if (d.method === 'Runtime.consoleAPICalled' && /warn|err/.test(d.params.type)) console.log('[page]', d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 1800)); else if (d.method === 'Runtime.exceptionThrown') errs.add(d.params.exceptionDetails.exception?.description?.slice(0, 300)); };
const cmd = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), ev = async x => (await cmd('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await cmd('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync(here + '../met-tour/shim.js', 'utf8') });
const P = plan(JSON.parse(fs.readFileSync(path.join(out, '../narr/durations.json'), 'utf8'))), F = P.shots[+shotNo].s, N = +every, log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const at = async s => { const q = P.names.find(n => s >= n[1] && s <= n[2]); await ev(`(() => { const b = __bird, e = __meDot.eye, d = document.getElementById('filmname'); b.F.hold = true; b.go(${s}, 1); b.F.v = 0; e.az = b.F.lookAz; e.pitch = b.F.lookPitch - 2; e.fov = 54; ${q ? `d.textContent = ${JSON.stringify(q[0])}; d.style.opacity = ${Math.max(0, Math.min(1, (s - q[1]) / 25, (q[2] - s) / 25))};` : 'd.style.opacity = 0;'} })()`); };
const busy = `__bay3d.tiles.some(T=>T.state==='loading'||(T.state==='ready'&&T.photo==='pending'))`;
// (loaded, and the whole shot flown once, quickly, so what it passes over is in before it's filmed. If the good photo service (NAIP) lets a
// request drop, the page takes a browner one: those are forgotten and the page loaded again, the good ones kept)
for (let go = 1; ; go++) {
dull = 0;
await cmd('Page.navigate', { url: `http://127.0.0.1:${web}/bay3d.html?app=birdseye&region=${process.env.REG || 'piscataqua'}&clock=${clock}${process.env.Q || ''}` });
for (let i = 0; i < 100; i++) { await sleep(1000); if (await ev('!!window.__bay3d')) break; }
await sleep(5000); await ev(`document.getElementById('toursbtn').click()`); await sleep(500);
await ev(`[...document.querySelectorAll('#insidemenu .tour')].find(d => /High over/.test(d.textContent)).querySelector('button').click()`);
for (let i = 0; i < 40; i++) { await sleep(500); if (await ev(`!!__bird?.tour && !!__meDot.eye?.heli`)) break; if (i === 39) { log('no tour'); stop(1); } }
// (the picture alone: no panels; the place's name, small, at the lower left)
await ev(`(() => { const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]; c.classList.add('film'); const st = document.createElement('style'); st.textContent = 'body *{visibility:hidden!important} canvas.film, #filmname{visibility:visible!important} #filmname{position:fixed;left:48px;bottom:44px;z-index:99999;font:600 30px Georgia,serif;color:#fff;text-shadow:0 1px 6px #000b,0 0 2px #000;opacity:0}'; document.head.appendChild(st); const d = document.createElement('div'); d.id = 'filmname'; document.body.appendChild(d); window.speechSynthesis?.cancel(); })()`);
for (let k = 0; k < F.length; k += 96) { await at(F[k]); await sleep(k % 384 ? 250 : 1200); for (let w = 0; w < 300 && await ev(`__bay3d.photoBusy`); w++) await sleep(200); } await at(F[0]); await sleep(6000); 
if (!dull) break; log('try', go, dull, 'photos not the good ones'); if (go === 8) { log('giving up'); stop(1); }
await ev(`(async () => { for (const n of await caches.keys()) { const c = await caches.open(n); for (const q of await c.keys()) if (q.url.includes('USGSImageryOnly')) await c.delete(q); } })()`);
}
await ev(`__freeze()`); for (let k = 0; k < 20; k++) { await at(F[0]); await ev(`__step(100)`); for (let w = 0; w < 40 && await ev(busy); w++) await sleep(150); }
log('filming', F.length, 'frames');
for (let k = 0, m = 0; k < F.length; k += N, m++) {
  await at(F[k]); await ev(`__step(${1000 / 24})`); if (k % 24 === 0) for (let w = 0; w < 20 && await ev(busy); w++) await sleep(100);
  for (let w = 0; w < 300 && await ev(`__bay3d.photoBusy`); w++) await sleep(200);   // (the place's sharp photo, however long it takes)
  const r = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 92 }); fs.writeFileSync(path.join(out, String(m).padStart(5, '0') + '.jpg'), Buffer.from(r.result.data, 'base64')); if (k % 480 === 0) log(k);
}
log('done; dull photos', dull, 'errors', [...errs], await ev(`window.__err || ''`)); stop(0);
