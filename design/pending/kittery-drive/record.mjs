// Films the patrol truck's drive (shots.json), a frame at a time, the page's clock stopped and stepped (../met-tour/shim.js); the app itself drives.
//   [END=place.json] node record.mjs <www> <outdir> [shots, as 0,1,2 or all] [every nth frame] [clock hh:mm] [hours the tide is moved on]
// Writes <outdir>/<shot>/00000.jpg ... and <shot>.json: where the truck was at each frame. Its own page server and one headless Chrome, both stopped at the end.
import { spawn } from 'child_process'; import fs from 'fs'; import path from 'path';
const [www, out, which = 'all', every = '1', clock = '14:00', ahead = '0'] = process.argv.slice(2), here = new URL('.', import.meta.url).pathname, sleep = ms => new Promise(r => setTimeout(r, ms)), FPS = 24;
const J = JSON.parse(fs.readFileSync(here + 'shots.json', 'utf8')), END = process.env.END ? JSON.parse(fs.readFileSync(process.env.END, 'utf8')) : J.end, N = +every, port = 9300 + Math.floor(Math.random() * 100), web = 9655, log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const srv = spawn(process.execPath, [path.join(www, '../design/tools/longtasks/serve.mjs'), www, String(web)], { stdio: 'ignore' });
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${out}/../chrome`, '--use-angle=metal', '--enable-gpu', '--no-first-run', '--mute-audio', '--window-size=1280,760', 'about:blank'], { stdio: 'ignore' });
const stop = c => { ch.kill(); srv.kill(); process.exit(c); }; process.on('SIGTERM', () => stop(1)); for (const e of ['uncaughtException', 'unhandledRejection']) process.on(e, x => { console.log(String(x)); stop(1); }); fs.mkdirSync(out, { recursive: true }); setTimeout(() => { console.log('took too long'); stop(1); }, 1500000);
let tabs; for (let i = 0; i < 80; i++) { await sleep(250); try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.some(t => t.type === 'page')) break; } catch (_) {} }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0, dull = 0; const pend = {}, errs = new Set();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { pend[d.id]?.(d); delete pend[d.id]; } else if (d.method === 'Runtime.consoleAPICalled' && /warn|err/.test(d.params.type)) { const t = d.params.args.map(a => a.value ?? a.description).join(' '); if (/NAIP photo failed/.test(t)) dull++; else if (!/toNonIndexed/.test(t)) log('[page]', t.slice(0, 300)); } else if (d.method === 'Runtime.exceptionThrown') errs.add(d.params.exceptionDetails.exception?.description?.slice(0, 300)); };
const cmd = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), ev = async x => (await cmd('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `{ const n = Date.now.bind(Date); Date.now = () => n() + ${+ahead * 3600e3}; }\n` + fs.readFileSync(here + '../met-tour/shim.js', 'utf8') });
await cmd('Page.navigate', { url: `http://localhost:${web}/bay3d.html?app=birdseye&region=piscataqua&clock=${clock}` });
for (let i = 0; i < 100; i++) { await sleep(1000); if (await ev('!!window.__bay3d')) break; }
await sleep(3000); await ev(`document.getElementById('toursbtn').click()`); await sleep(500); await ev(`[...document.querySelectorAll('#insidemenu .tour')].find(d => /Over the Memorial/.test(d.textContent)).querySelector('button').click()`);
for (let i = 0; i < 120; i++) { await sleep(500); if (await ev(`!!__bird?.truck && !!__meDot.eye?.heli`)) break; if (i === 119) { log('no truck'); stop(1); } }
await ev(`(() => { const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]; c.classList.add('film'); const st = document.createElement('style'); st.textContent = 'body *{visibility:hidden!important} canvas.film, #filmname{visibility:visible!important} #filmname{position:fixed;left:48px;bottom:44px;z-index:99999;font:600 30px Georgia,serif;color:#fff;text-shadow:0 1px 6px #000b,0 0 2px #000;opacity:0}'; document.head.appendChild(st); const d = document.createElement('div'); d.id = 'filmname'; document.body.appendChild(d); window.speechSynthesis?.cancel(); __bay3d.birdTalk = false; })()`);
const list = which === 'all' ? J.shots.map((_, i) => i) : which.split(',').map(Number), busy = `!!__bay3d.photoBusy || __bay3d.tiles.some(T => T.state === 'loading')`;
const settle = async (n = 100) => { for (let w = 0; w < n && await ev(busy); w++) await sleep(150); };
const mix = (K, u, wrap) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < u) i++; const a = K[i], b = K[i + 1] || a, t = b === a ? 0 : Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))), e = t * t * (3 - 2 * t); return [1, 2, 3].map(c => a[c] + (b[c] - a[c]) * e); };
for (const n of list) {
  const S = J.shots[n], last = n === J.shots.length - 1, to = last ? END.s : S.to, dir = path.join(out, String(n)), at = []; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const cam = async (u, k, s, parked) => { let [off, tilt, far] = mix(S.cam, u); let turn = `b.F.az + ${off}`; if (parked != null) { const e = Math.min(1, parked / 4), q = e * e * (3 - 2 * e); far += (13 - far) * q; tilt += (-9 - tilt) * q; turn = `b.F.az + (((${END.look} - b.F.az + 540) % 360) - 180) * ${(q * 0.86).toFixed(4)}`; }
    const t = k / FPS - (S.at || 0), show = S.name ? Math.max(0, Math.min(1, (t - 0.5) / 0.5, (4.5 - t) / 0.6)) : 0;
    return `(() => { const b = __bird, e = __meDot.eye, d = document.getElementById('filmname'); b.F.speed = ${S.speed}; e.heli.seat = ${!!S.seat}; e.heli.far = ${far}; e.fov = ${S.seat ? 66 : 54}; e.az = (${turn} + 360) % 360; e.pitch = ${tilt}; d.textContent = ${JSON.stringify(S.name || '')}; d.style.opacity = ${show}; })()`; };
  await ev(`__thaw()`); await ev(`(() => { const b = __bird; b.F.hold = false; b.seat(${!!S.seat}); b.go(${S.from}, 1, ${n > 5 ? 90 : 170}, ${last ? 150 : 30}); b.F.hold = true; })()`); await ev(await cam(0, 0, S.from)); await sleep(2500); await settle(160);
  for (let s = S.from; s < to; s += 90) { await ev(`__bird.go(${s})`); await sleep(500); await settle(60); }   // (the ground and photos along the way, fetched)
  await ev(`(() => { const b = __bird; b.go(${S.from}, 1, ${n > 5 ? 90 : 170}, ${last ? 150 : 30}); b.F.hold = false; })()`); await sleep(700); await settle(); await ev(`__freeze()`); await ev(`__bird.go(${S.from}, 1, ${n > 5 ? 90 : 170}, ${last ? 150 : 30})`);
  for (let k = 0; k < 40; k++) { await ev(await cam(0, 0, S.from)); await ev(`__step(${1000 / FPS})`); } const s0 = await ev(`__bird.F.s`); let parked = null, k = 0, m = 0; log('shot', n, 'from', Math.round(s0), 'to', to);
  for (; k < 4000; k++) {
    const q = JSON.parse(await ev(`JSON.stringify([__bird.F.s, __bird.F.v])`)); if (!last && q[0] >= to) break; if (last && parked == null) { const left = to - q[0]; if (left < q[1] * q[1] / 2 / 2.4 + 0.4) await ev(`__bird.F.hold = true`); if (left < 0.6 || (q[1] < 0.05 && k > 30)) parked = 0; } if (parked != null && (parked += 1 / FPS) > 8) break;
    await ev(await cam((q[0] - s0) / (to - s0), k, q[0], parked)); await ev(`__step(${1000 / FPS})`); at.push(+q[0].toFixed(1)); if (k % N) continue;
    if (k % (N > 6 ? N : 24) === 0) await settle(30); const r = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 92 }); fs.writeFileSync(path.join(dir, String(m++).padStart(5, '0') + '.jpg'), Buffer.from(r.result.data, 'base64'));
  }
  fs.writeFileSync(path.join(out, n + '.json'), JSON.stringify(at)); log('  ', k, 'frames', (k / FPS).toFixed(1), 's; stopped at', at.at(-1));
}
log('done; dull photos', dull, 'errors', [...errs], await ev(`window.__err || ''`)); stop(0);
