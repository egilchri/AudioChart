import { connect, sleep } from './cdp.mjs'; const c = await connect(9591); await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&date=2026-06-20&clock=14:00' }); for (let i = 0; i < 40; i++) { await sleep(500); if (await c.ev('!!window.__bay3d') === true) break; }
await c.ev('__bay3d.setView({lat:40.77576,lon:-73.97177,dist:75,az:300,tilt:68}),1'); console.log('loading'); process.exit(0);
