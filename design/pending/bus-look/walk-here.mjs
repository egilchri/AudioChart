// node walk-here.mjs <outdir> [region] [lat lon]: (v1226) the 🗺 Map's 🚶 Walk here and 🚁 Drone here, and a cross outside the region.
// Chrome :9611, repo root on :8811.
import { connect, sleep } from '../live-tour/cdp.mjs';
const [OUT = '.', RID = 'new-york-harbor', LAT = '40.7128', LON = '-74.0060'] = process.argv.slice(2), c = await connect(9611);
const errs = []; c.ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description?.slice(0, 300)); });
await c.cmd('Runtime.enable'); await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await c.cmd('Page.navigate', { url: `http://127.0.0.1:8811/www/bay3d.html?region=${RID}` });
for (let i = 0; i < 60; i++) { await sleep(1000); if (await c.ev(`!!window.__bay3d?.camera`) === true) break; }
const openMap = async () => { await c.ev(`document.getElementById('mapbtn').click()`); for (let i = 0; i < 30 && await c.ev(`!document.querySelector('#map2d .gw') || document.querySelector('#map2d').hidden`); i++) await sleep(500); await sleep(800); };
for (const mode of ['walk', 'drone']) {
  await openMap();
  await c.ev(`__map2d().setView([${LAT}, ${LON}], 17, { animate: false })`); await sleep(1500);
  if (mode === 'walk') await c.shot(`${OUT}/map-bar.png`);
  const t0 = Date.now();
  await c.ev(`document.querySelector('#map2d .gw[data-m="${mode}"]').click()`);
  for (let i = 0; i < 60 && !(await c.ev(`!!__meDot.atGround && document.getElementById('map2d').hidden`)); i++) await sleep(500);
  await sleep(6000);
  console.log(mode, 'atGround', await c.ev(`__meDot.atGround`), 'mode', await c.ev(`__meDot.state?.mode`), 'street', await c.ev(`__meDot.state?.street`), 'took', Date.now() - t0, 'ms',
    'bar', await c.ev(`document.getElementById('groundtxt')?.textContent`));
  await c.shot(`${OUT}/ground-${mode}.png`);
  await c.ev(`__meDot.up()`); await sleep(1000);
}
await openMap();
await c.ev(`__map2d().setView([42.36, -71.06], 14, { animate: false })`); await sleep(1000);   // (Boston: outside New York's region)
await c.ev(`document.querySelector('#map2d .gw[data-m="walk"]').click()`); await sleep(800);
console.log('outside:', await c.ev(`document.querySelector('#map2d .m2title').textContent`), 'map open', await c.ev(`!document.getElementById('map2d').hidden`), 'atGround', await c.ev(`__meDot.atGround`));
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 412, height: 860, deviceScaleFactor: 1, mobile: true }); await sleep(1500);
await c.shot(`${OUT}/map-phone.png`);
console.log('ERRORS', errs.slice(0, 6).join('\n') || 'none'); process.exit(0);
