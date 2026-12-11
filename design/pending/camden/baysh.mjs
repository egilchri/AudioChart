// node baysh.mjs URL OUTPREFIX name:lat:lon:dist:az:tilt ...
import { connect, sleep } from './cdp.mjs';
const [url, out, ...specs] = process.argv.slice(2);
const c = await connect(9571);
const exc = []; c.ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') exc.push(d.params.exceptionDetails.exception?.description?.slice(0, 300)); });
await c.cmd('Runtime.enable');
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Page.navigate', { url });
const t0 = Date.now();
while (Date.now() - t0 < 60000) { await sleep(2000); if (await c.ev('!!window.__bay3d')) break; }
for (const sp of specs) {
  const [name, lat, lon, dist, az, tilt] = sp.split(':');
  await c.ev(`__bay3d.setView({lat:${lat},lon:${lon},dist:${dist},az:${az},tilt:${tilt}})`);
  await sleep(25000);
  await c.ev(`__bay3d.setView({lat:${lat},lon:${lon},dist:${dist},az:${az},tilt:${tilt}})`);
  await sleep(3000);
  await c.shot(`${out}_${name}.png`); console.log('shot', name, JSON.stringify(await c.ev('JSON.stringify(__bay3d.getView())')));
}
console.log('errors:', exc.join(' | ') || 'none');
process.exit(0);
