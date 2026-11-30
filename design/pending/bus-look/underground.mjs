// node underground.mjs <outdir>: (v1223) the 🗺 Map's ⛏ Underground, live, over Midtown and Lower Manhattan. Chrome :9611, repo root on :8811
import { connect, sleep } from '../live-tour/cdp.mjs';
const OUT = process.argv[2] || '.', c = await connect(9611);
const errs = []; c.ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description?.slice(0, 300)); });
await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 760, deviceScaleFactor: 1, mobile: false });
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8811/www/bay3d.html?region=new-york-harbor' });
for (let i = 0; i < 60; i++) { await sleep(1000); if (await c.ev(`!!window.__bay3d?.camera`) === true) break; }
await c.ev(`document.getElementById('livebtn').click()`);
for (let i = 0; i < 40; i++) { await sleep(1000); if (await c.ev(`__bay3d.rail.count > 100`) === true) break; if (i === 10) await c.ev(`document.getElementById('livebtn').click()`); }
await c.ev(`document.getElementById('mapbtn').click()`);
for (let i = 0; i < 30 && await c.ev(`!document.querySelector('#map2d .ug')`); i++) await sleep(500);
await sleep(1000);
await c.ev(`(b => b.classList.contains('on') || b.click())(document.querySelector('#map2d .ug'))`); await sleep(2000);
for (const [n, lat, lon, z] of [['midtown', 40.754, -73.984, 14], ['lower', 40.7075, -74.0110, 15], ['wide', 40.735, -73.975, 12]]) {
  await c.ev(`__map2d().setView([${lat}, ${lon}], ${z}, { animate: false })`); await sleep(5000);
  console.log(n, await c.ev(`document.querySelector('#map2d .m2title').textContent`));
  await c.shot(`${OUT}/${n}.png`);
}
console.log('ERRORS', errs.slice(0, 6).join('\n')); process.exit(0);
