// node ug-boston.mjs <outdir> [region]: (v1227) ⛏ Underground in Boston (or another region), live, over its downtown.
// Chrome :9611 (--disable-renderer-backgrounding), repo root on :8811.
import { connect, sleep } from '../live-tour/cdp.mjs';
const [OUT = '.', RID = 'boston-harbor', AIS = ''] = process.argv.slice(2), c = await connect(9611);   // (AIS: a relay, e.g. a local one, v1228)
const errs = []; c.ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description?.slice(0, 300)); });
await c.cmd('Runtime.enable'); await c.cmd('Page.enable'); await c.cmd('Page.bringToFront');
await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await c.cmd('Page.navigate', { url: `http://127.0.0.1:8811/www/bay3d.html?region=${RID}${AIS ? '&ais=' + AIS : ''}` });
for (let i = 0; i < 60; i++) { await sleep(1000); if (await c.ev(`!!window.__bay3d?.camera`) === true) break; }
if (!(await c.ev(`document.getElementById('livebtn').classList.contains('on')`))) await c.ev(`document.getElementById('livebtn').click()`);
for (let i = 0; i < 90; i++) { await sleep(1000); if (await c.ev(`__bay3d.rail.items().filter(p => !p.bus && p.underKnown !== undefined).length > 60`) === true) break; }
console.log('trains by railroad:', await c.ev(`JSON.stringify(__bay3d.rail.items().reduce((m, p) => (m[p.a?.rail] = (m[p.a?.rail] || 0) + 1, m), {}))`), '| BART under:', await c.ev(`__bay3d.rail.items().filter(p => p.a?.rail === 'BART' && p.under).length`));
console.log('ug button shown:', await c.ev(`!document.getElementById('ugbtn').hidden`));
await c.ev(`document.getElementById('ugbtn').click()`);
for (let i = 0; i < 30 && await c.ev(`!document.querySelector('#map2d .ug.on')`); i++) await sleep(500);
const views = RID === 'boston-harbor' ? [['downtown', 42.3555, -71.0610, 15], ['wide', 42.355, -71.07, 13], ['backbay', 42.349, -71.080, 15]]
  : RID === 'sf-bay' ? [['market', 37.788, -122.402, 15], ['bay', 37.80, -122.33, 12], ['oakland', 37.805, -122.272, 15]] : [['lowerman', 40.711, -74.004, 15]];
for (const [n, lat, lon, z] of views) {
  await c.ev(`__map2d().setView([${lat}, ${lon}], ${z}, { animate: false })`); await sleep(6000);
  console.log(n, '|', await c.ev(`document.querySelector('#map2d .m2title').textContent`));
  await c.shot(`${OUT}/${RID}-${n}.png`);
}
console.log('ERRORS', errs.slice(0, 6).join('\n') || 'none'); process.exit(0);
