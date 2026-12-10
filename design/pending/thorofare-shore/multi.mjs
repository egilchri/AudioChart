// node multi.mjs URL PREFIX name:yawDeg:pitchDeg:zoom ...   (one load, several looks)
import { connect, sleep } from './cdp.mjs';
const [url, pre, ...specs] = process.argv.slice(2);
const c = await connect(9571);
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
await c.cmd('Network.enable'); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Page.navigate', { url });
const t0 = Date.now();
for (;;) {
  await sleep(2000);
  const st = await c.ev(`(()=>{const h=window.__helm3d; if(!h) return 'nohelm'; const near=h.tiles.filter(T=>T.state==='ready'); return near.length+' '+near.filter(T=>T.photo==='done').length+' '+h.tiles.filter(T=>T.state==='loading').length})()`);
  const [r, d, l] = String(st).split(' ').map(Number);
  if ((r > 0 && r === d && l === 0) || Date.now() - t0 > 150000) { console.log('tiles', st, Math.round((Date.now() - t0) / 1000) + 's'); break; }
}
await sleep(3000);
for (const sp of specs) {
  const [name, yaw, pitch, zoom] = sp.split(':');
  await c.ev(`__helm3d.setLook(${yaw}, ${pitch}); __helm3d.setZoom(${zoom}); 1`);
  await sleep(1500);
  await c.shot(`${pre}_${name}.png`); console.log('shot', name);
}
process.exit(0);
