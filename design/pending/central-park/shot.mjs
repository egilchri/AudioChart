// node shot.mjs OUT waitSec name:lat:lon:dist:az:tilt ...   (RELOAD=1 navigates)
import { connect, sleep } from './cdp.mjs';
const [out, wait, ...specs] = process.argv.slice(2);
const c = await connect(9591), exc = [];
c.ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') exc.push(d.params.exceptionDetails.exception?.description?.slice(0, 300)); if (d.method === 'Runtime.consoleAPICalled' && ['error','warning'].includes(d.params.type)) exc.push(d.params.args.map(a => a.value || a.description).join(' ').slice(0, 400)); });
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
if (process.env.RELOAD) { await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
  await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&date=2026-06-20' + (process.env.Q || '') });
  for (let i = 0; i < 40; i++) { await sleep(700); if (await c.ev('!!window.__bay3d') === true) break; } }
for (const sp of specs) { const [name, lat, lon, dist, az, tilt] = sp.split(':');
  await c.ev(`__bay3d.setView({lat:${lat},lon:${lon},dist:${dist},az:${az},tilt:${tilt}})`); for (let i = 0; i < wait * 2; i++) { await sleep(500); const s = await c.ev(`(()=>{const x=__bay3d.tiles.filter(T=>T.state!=='idle'&&T.x0-300<__bay3d.camera.position.x&&T.x1+300>__bay3d.camera.position.x&&T.z0-300<__bay3d.camera.position.z&&T.z1+300>__bay3d.camera.position.z);return x.length&&x.every(T=>T.photo==='done'||T.photo==='failed')?'ok':x.map(T=>T.state+T.photo).join()})()`); if (s === 'ok') { await sleep(+(process.env.SETTLE||5000)); break; } if (i === wait*2-1) console.log('NOT READY', s); }
  await c.ev("document.querySelectorAll('body > *:not(canvas)').forEach(e=>{if(!e.querySelector('canvas')&&!e.contains(__bay3d.renderer.domElement))e.style.visibility='hidden'})");
  if (process.env.EV) console.log(await c.ev(process.env.EV));
  await c.shot(`${S()}/${out}_${name}.png`); console.log(name, await c.ev('JSON.stringify(__bay3d.getView())')); }
function S() { return process.env.OUTDIR || '.'; }
console.log('msgs:', [...new Set(exc)].slice(0, 12).join('\n') || 'none'); process.exit(0);
