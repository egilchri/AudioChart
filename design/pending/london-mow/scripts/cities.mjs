// cities.mjs OUTDIR REGION...: open each city over its streets, look by day and night, count errors, districts and frames
import { writeFileSync } from 'fs';
const [out, ...regions] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const V = { london: [['chelsea', -0.1705, 51.4900], ['trafalgar', -0.1281, 51.5082], ['kew', -0.2827, 51.4749]], 'new-york-harbor': [['village', -74.0025, 40.7335], ['uppereast', -73.9600, 40.7730], ['midtown', -73.9790, 40.7550]], 'sf-bay': [['haight', -122.4470, 37.7700], ['nobhill', -122.4180, 37.7980]] };
const tab = (await (await fetch('http://127.0.0.1:9653/json')).json()).find(t => t.type === 'page'), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}, errs = new Set();
ws.onmessage = m => { const d = JSON.parse(m.data); if (pend[d.id]) { pend[d.id](d.result); delete pend[d.id]; } else if (d.method === 'Runtime.exceptionThrown') errs.add('THROWN ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 300)); else if (d.method === 'Runtime.consoleAPICalled' && /error|warn/.test(d.params.type)) errs.add(d.params.type + ' ' + d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300)); };
const cmd = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), ev = async e => (await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 1200, height: 700, deviceScaleFactor: 1, mobile: false });
const shot = async n => writeFileSync(`${out}/${n}.png`, Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
const state = () => ev(`(()=>{let part=0,hid=0,st=0;for(const g of __bay3d.scene.children){let has=false;g.traverse(m=>{if(m.userData.part){has=true;part++;if(!m.visible)hid++}if(m.name==='streets'&&m.visible)st++})}const r=__bay3d.renderer.info.render;return part+' pieces, '+hid+' waiting, '+st+' streets shown, '+(r.triangles/1e6).toFixed(1)+'M triangles, heap '+Math.round(performance.memory.usedJSHeapSize/1e6)})()`);
for (const r of regions) {
  errs.clear(); await cmd('Page.navigate', { url: `http://127.0.0.1:8931/bay3d.html?region=${r}&clock=11:00` }); await sleep(3000);
  for (let i = 0; i < 60 && (await ev('!!window.__bay3d?.setView')) !== true; i++) await sleep(500);
  console.log('==', r, await ev('BIRDSEYE_VERSION'));
  await ev(`__bay3d.applyConditions({time:'day'})`);   // (the last city's night is remembered)
  for (const [n, lon, lat] of V[r]) { await ev(`__bay3d.setView({lon:${lon},lat:${lat},dist:150,az:30,tilt:70})`); await sleep(n === V[r][0][0] ? 26000 : 14000); console.log(n, await state(), '| fps', await ev('new Promise(ok=>{let n=0;const t=performance.now();(function f(){n++;performance.now()-t<4000?requestAnimationFrame(f):ok((n/4).toFixed(0))})()})')); await shot(`${r}-${n}`); }
  await ev(`__bay3d.applyConditions({time:'night'})`); await sleep(5000); await shot(`${r}-night`);
  console.log('errors:', errs.size); for (const e of errs) console.log('  ', e);
}
process.exit(0);
