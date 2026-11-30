// node ug-base.mjs <outdir>: the ⛏ Underground map's street base under a few tile filters, for comparing how clear the city is.
// Chrome :9611, repo root on :8811. No Live needed.
import { connect, sleep } from '../live-tour/cdp.mjs';
const OUT = process.argv[2] || '.', c = await connect(9611);
await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8811/www/bay3d.html?region=new-york-harbor' });
for (let i = 0; i < 60; i++) { await sleep(1000); if (await c.ev(`!!window.__bay3d?.camera`) === true) break; }
await c.ev(`document.getElementById('mapbtn').click()`);
for (let i = 0; i < 30 && await c.ev(`!document.querySelector('#map2d .ug')`); i++) await sleep(500);
await sleep(1000);
await c.ev(`(b => b.classList.contains('on') || b.click())(document.querySelector('#map2d .ug'))`); await sleep(2000);
await c.ev(`__map2d().setView([40.7110, -74.0040], 15, { animate: false })`); await sleep(6000);
const V = { a_now: 'grayscale(1) invert(0.92) brightness(0.62) contrast(0.85)', c_bright: 'grayscale(1) invert(0.9) brightness(0.9) contrast(1.05)',
  e_tint: 'invert(0.92) hue-rotate(180deg) saturate(0.35) brightness(0.88) contrast(1.05)', f_tint2: 'invert(0.9) hue-rotate(180deg) saturate(0.5) brightness(0.95) contrast(1.1)' };
for (const [n, f] of Object.entries(V)) {
  await c.ev(`document.querySelector('#map2d .leaflet-tile-pane').style.filter = ${JSON.stringify(f)}`); await sleep(800);
  await c.shot(`${OUT}/${n}.png`); console.log(n);
}
process.exit(0);
