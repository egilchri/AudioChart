// The Quality Patrol's round, flown and looked at before anyone's shown it:
//   node design/patrol/check.mjs <region> [--out=folder] [--clock=11:00] [--only=2,5] [--seat] [--label] [--fly] [--close]
// Starts its own page server and a headless Chrome and stops them. --fly: the whole round at 10 steps a second with nobody aboard,
// every half second of it measured against each roof within 20 m, and how long she's at each place. Otherwise a picture at each
// place (--only: these ones), from outside or (--seat) from the passenger's, with its caption; --label: first, her label and the menu; --close: close by her, for her paint.
import { spawn } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = '/Users/edgargilchrist/tools/AudioChart/.claude/worktrees/sf-landmarks', region = process.argv[2], A = Object.fromEntries(process.argv.slice(3).map(a => { const m = /^--([a-z]+)=?(.*)$/.exec(a); return [m[1], m[2] || true]; }));
const out = A.out || path.join(os.tmpdir(), 'patrol'); fs.mkdirSync(out, { recursive: true });
const port = 9500 + Math.floor(Math.random() * 200), web = port + 300, base = `http://127.0.0.1:${web}`, sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn(process.execPath, [path.join(ROOT, 'design/tools/longtasks/serve.mjs'), path.join(ROOT, 'www'), String(web)], { stdio: 'ignore' });
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), A.none ? 'pp-none' : 'pp-with')}`, '--use-angle=metal', '--enable-gpu', '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const stop = c => { ch.kill(); srv.kill(); process.exit(c); }; process.on('SIGTERM', () => stop(1)); process.on('SIGINT', () => stop(1)); setTimeout(() => { console.log('took too long'); stop(1); }, +(A.max || 400) * 1000);
let tabs; for (let i = 0; i < 80; i++) { await sleep(250); try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.some(t => t.type === 'page')) break; } catch (_) {} }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const pend = {}, errs = new Set();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { pend[d.id]?.(d); delete pend[d.id]; } else if (d.method === 'Runtime.exceptionThrown') errs.add('UNCAUGHT ' + d.params.exceptionDetails.exception?.description?.slice(0, 300)); else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) errs.add(d.params.args.map(a => a.value || a.description).join(' ').slice(0, 200)); };
const cmd = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), ev = async x => { const r = (await cmd('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result; return r?.exceptionDetails ? 'EXC ' + r.exceptionDetails.exception?.description : r?.result?.value; };
await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 760, deviceScaleFactor: 1, mobile: false });
if (A.none) { await cmd('Network.enable'); await cmd('Network.setBlockedURLs', { urls: ['*/data/patrol/*'] }); }
await cmd('Page.navigate', { url: `${base}/bay3d.html?region=${region}&clock=${A.clock || '11:00'}` });
const snap = async n => { fs.writeFileSync(path.join(out, `${n}.jpg`), Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).result?.data || '', 'base64')); };

for (let i = 0; i < 60; i++) { await sleep(500); if (await ev('window.__birds?.all.length>=4') === true) break; } await sleep(2500);
await ev(`document.getElementById('toursbtn').click()`); await ev(`[...document.querySelectorAll('#insidemenu .tour')].find(d=>d.textContent.includes('${A.tour || "Over the city"}')).querySelectorAll('button')[1].click()`); await sleep(9000);
const r = await ev(`new Promise(ok=>{const T=[],I=__bay3d.renderer.info;let l=performance.now(),t0=l,tri=0,calls=0;const f=()=>{const n=performance.now();T.push(n-l);l=n;tri=Math.max(tri,I.render.triangles);calls=Math.max(calls,I.render.calls);if(n-t0<25000)requestAnimationFrame(f);else{T.sort((a,b)=>a-b);ok(JSON.stringify({birds:__birds.all.length,fps:+(T.length/25).toFixed(1),p95ms:+T[Math.floor(T.length*.95)].toFixed(1),worst:+T.at(-1).toFixed(0),tri,calls,geoms:I.memory.geometries,tex:I.memory.textures,heapMB:Math.round(performance.memory.usedJSHeapSize/1e6)}))}};requestAnimationFrame(f)})`);
console.log(A.none ? 'without' : 'with   ', r, [...errs]); stop(0);
