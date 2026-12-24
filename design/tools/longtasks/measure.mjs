// node measure.mjs [--url=http://127.0.0.1:8797] [--sec=45] [--prof=out.cpuprofile] [--shot=out.png] [--q=&clock=12:00] [--view=lat,lon,dist,az,tilt] [--region=id] [--hook=file.js, run before the view is set] [--eval=js, printed at the end]
// Main-thread freezes while Bird's-eye loads: a PerformanceObserver for `longtask` from the page's first script, the view
// set as soon as the page can take it, then the tasks added up for --sec seconds. Its own headless Chrome (with the GPU),
// its profile kept in LT_PROFILE (default: the temp folder) so photos and elevation come from its cache: run once to warm
// it, then measure. --prof also takes a CPU profile (which itself slows the page: take the numbers without it).
import { spawn } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const A = Object.fromEntries(process.argv.slice(2).map(a => { const m = /^--([a-z]+)=?(.*)$/.exec(a); return [m[1], m[2]]; }));
const base = A.url || 'http://127.0.0.1:8797', sec = +(A.sec || 45), region = A.region || 'new-york-harbor', [lat, lon, dist, az, tilt] = (A.view || '40.7758,-73.9722,330,20,62').split(',').map(Number);
const sleep = ms => new Promise(r => setTimeout(r, ms)), port = 9700 + Math.floor(Math.random() * 200);
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.LT_PROFILE || path.join(os.tmpdir(), 'longtasks-profile')}`, '--use-angle=metal', '--enable-gpu', '--window-size=1500,900', '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
process.on('exit', () => ch.kill());
let tabs; for (let i = 0; i < 100; i++) { await sleep(250); try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.some(t => t.type === 'page')) break; } catch (_) {} }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}, msgs = new Set();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { pend[d.id]?.(d); delete pend[d.id]; }
  else if (d.method === 'Runtime.exceptionThrown') msgs.add('EXC ' + d.params.exceptionDetails.exception?.description?.slice(0, 300));
  else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) msgs.add(d.params.args.map(a => a.value || a.description).join(' ').slice(0, 250)); };
const trace = []; let traced; ws.addEventListener('message', m => { if (!m.data.startsWith('{"method":"Tracing')) return; const d = JSON.parse(m.data); if (d.method === 'Tracing.dataCollected') { for (const e of d.params.value) if (e.name === 'ThreadControllerImpl::RunTask' || e.name === 'RunTask' || e.name === 'thread_name') trace.push(e); } else if (d.method === 'Tracing.tracingComplete') traced?.(); });
const cmd = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const ev = async x => (await cmd('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setBypassServiceWorker', { bypass: true });
await cmd('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__lt.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:true});` });
if (A.prof) { await cmd('Profiler.enable'); await cmd('Profiler.setSamplingInterval', { interval: 1000 }); await cmd('Profiler.start'); }
if (A.cpu !== undefined) await cmd('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['disabled-by-default-devtools.timeline', '__metadata'], excludedCategories: ['*'] } });
await cmd('Page.navigate', { url: `${base}/bay3d.html?region=${region}${A.q || ''}` });
let up = 0; for (let i = 0; i < 400 && !up; i++) { await sleep(150); if (await ev('!!window.__bay3d') === true) up = await ev('performance.now()'); }
if (A.hook) await ev(fs.readFileSync(A.hook, 'utf8'));
await ev(`__bay3d.setView({lat:${lat},lon:${lon},dist:${dist},az:${az},tilt:${tilt}})`);
// when the towns wanted are all in, and the ground's photo
const seen = {}; const t0 = Date.now();
while (Date.now() - t0 < sec * 1000) { await sleep(250); const s = await ev(`(()=>{const L=document.getElementById('loading');return JSON.stringify({now:Math.round(performance.now()),towns:__bay3d.scene.children.filter(c=>c.name&&c.children.some(m=>m.geometry?.attributes?.color)).length,busy:__bay3d.townsLoading?.()??-1,tri:__bay3d.renderer.info.render.triangles})})()`); if (!s) continue; const d = JSON.parse(s); if (d.towns !== seen.towns) { seen.towns = d.towns; seen.at = d.now; } seen.tri = Math.max(seen.tri || 0, d.tri); }
const lt = JSON.parse(await ev('JSON.stringify(__lt)')), big = lt.filter(t => t[1] >= 400), sum = L => L.reduce((s, t) => s + t[1], 0);
console.log(JSON.stringify({ load: os.loadavg()[0].toFixed(1), pageUpMs: Math.round(up), over400: { n: big.length, ms: sum(big) }, over200: { n: lt.filter(t => t[1] >= 200).length, ms: sum(lt.filter(t => t[1] >= 200)) }, all: { n: lt.length, ms: sum(lt) }, longest: Math.max(0, ...lt.map(t => t[1])), afterView: { over400ms: sum(big.filter(t => t[0] >= up)), longest: Math.max(0, ...lt.filter(t => t[0] >= up).map(t => t[1])) }, groups: seen.towns, lastGroupMs: seen.at, maxTris: seen.tri }));
// --cpu: the same tasks by the main thread's own CPU time, which other programs and swapping don't stretch as they do the clock
if (A.cpu !== undefined) { const done = new Promise(r => traced = r); await cmd('Tracing.end'); await done;
  const mains = new Set(trace.filter(e => e.name === 'thread_name' && e.args.name === 'CrRendererMain').map(e => e.pid + '/' + e.tid)), T = {}; for (const e of trace) if (e.tdur && mains.has(e.pid + '/' + e.tid)) (T[e.pid + '/' + e.tid] ||= []).push(e.tdur / 1000);
  const t = Object.values(T).sort((a, b) => sum(b.map(v => [0, v])) - sum(a.map(v => [0, v])))[0] || [], tot = L => Math.round(L.reduce((a, v) => a + v, 0));
  console.log('cpu ' + JSON.stringify({ over400: { n: t.filter(v => v >= 400).length, ms: tot(t.filter(v => v >= 400)) }, over200: { n: t.filter(v => v >= 200).length, ms: tot(t.filter(v => v >= 200)) }, over50: tot(t.filter(v => v >= 50)), longest: Math.round(Math.max(0, ...t)) })); }
if (A.list !== undefined) console.log('  ' + lt.filter(t => t[1] >= 150).map(t => `${t[0]}:${t[1]}`).join(' '));
if (A.prof) fs.writeFileSync(A.prof, JSON.stringify((await cmd('Profiler.stop')).result.profile));
if (A.shot) { await ev("document.querySelectorAll('body > *:not(canvas)').forEach(e=>{if(!e.querySelector('canvas'))e.style.visibility='hidden'})"); fs.writeFileSync(A.shot, Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).result.data, 'base64')); }
if (A.eval) console.log(await ev(A.eval));
if (A.msgs !== undefined) console.log([...msgs].join('\n'));
await cmd('Browser.close'); process.exit(0);
