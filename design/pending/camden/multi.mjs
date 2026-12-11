// node multi.mjs URL PREFIX name:yawDeg:pitchDeg:zoom ...   (one load, several looks)
import { connect, sleep } from './cdp.mjs';
const [url, pre, ...specs] = process.argv.slice(2);
const c = await connect(9571);
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
await c.cmd('Network.enable'); await c.cmd('Network.setBypassServiceWorker', { bypass: true }); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true });
await c.cmd('Page.navigate', { url });
const t0 = Date.now();
for (;;) {
  await sleep(2000);
  const st = await c.ev(`(()=>{const h=window.__helm3d; if(!h) return 'nohelm'; const near=h.tiles.filter(T=>T.state==='ready'); return near.length+' '+near.filter(T=>T.photo==='done').length+' '+h.tiles.filter(T=>T.state==='loading').length})()`);
  if (st === 'nohelm' && Date.now() - t0 > 25000 && !globalThis.reloaded) { globalThis.reloaded = 1; console.log('reload (a module failed to load)'); await c.cmd('Page.navigate', { url }); continue; }
  const [r, d, l] = String(st).split(' ').map(Number);
  if ((r > 0 && r === d && l === 0) || Date.now() - t0 > 150000) { console.log('tiles', st, Math.round((Date.now() - t0) / 1000) + 's'); break; }
}
await sleep(3000);
{ const t1 = Date.now(); let calm = 0, st = '';   // and the shore patches (v1245), if any
  while (Date.now() - t1 < 120000 && calm < 3) { await sleep(1500); st = await c.ev(`(()=>{let a={idle:0,loading:0,done:0,failed:0};for(const T of __helm3d.tiles)for(const P of (T.patches||[]))a[P.state]++;return JSON.stringify(a)})()`); calm = JSON.parse(st).loading ? 0 : calm + 1; }
  console.log('patches', st, Math.round((Date.now() - t1) / 1000) + 's'); }
for (const sp of specs) {
  const [name, yaw, pitch, zoom] = sp.split(':');
  await c.ev(`__helm3d.setLook(${yaw}, ${pitch}); __helm3d.setZoom(${zoom}); 1`);
  await sleep(4500);
  await c.shot(`${pre}_${name}.png`); console.log('shot', name);
}
process.exit(0);
