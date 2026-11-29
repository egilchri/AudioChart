// node tunnel.mjs <outdir>: (v1221) a SIM1C faked in the Hugh L. Carey Tunnel, at the Battery Pl portal and under the
// river, ridden from Behind; and an M15 on Water St (a street, not a tunnel) as a check. Chrome :9611, www/ on :8811
import { connect, sleep } from '../live-tour/cdp.mjs';
const OUT = process.argv[2] || '.', c = await connect(9611);
const errs = []; c.ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description?.slice(0, 300)); });
await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 760, deviceScaleFactor: 1, mobile: false });
await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.__fake = [{ id: '2616', route: 'SIM1C', lon: -74.01562, lat: 40.70425, brg: 160, age: 0 },
                   { id: '2617', route: 'SIM1C', lon: -74.01290, lat: 40.69820, brg: 160, age: 0 },
                   { id: '5001', route: 'M15', lon: -74.00905, lat: 40.70380, brg: 40, age: 0 }];
  const f0 = window.fetch; window.fetch = (u, o) => /\\/mtabus/.test(String(u)) ? Promise.resolve(new Response(JSON.stringify({ buses: window.__fake }), { status: 200 })) : f0(u, o);` });
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8811/www/bay3d.html?region=new-york-harbor' });
for (let i = 0; i < 60; i++) { await sleep(1000); if (await c.ev(`!!window.__bay3d?.camera`) === true) break; }
await c.ev(`document.getElementById('livebtn').click()`);
for (let i = 0; i < 30; i++) { await sleep(1000); if (await c.ev(`(__bay3d.rail.busCount||0) >= 3`) === true) break; if (i === 8) await c.ev(`document.getElementById('livebtn').click()`); }
const settle = async () => { await sleep(3000); for (let w = 0; w < 40 && await c.ev(`__bay3d.tiles.some(T=>T.state==='loading'||(T.state==='ready'&&T.photo==='pending'))`); w++) await sleep(1000); await sleep(1500); };
for (const id of ['2616', '2617', '5001']) {
  await c.ev(`__bay3d.ride(__bay3d.rail.items().find(p => p.id === 'mta:${id}'), 'stern')`); await settle();
  console.log(id, await c.ev(`JSON.stringify((p => ({ tunnel: p.tunnel, label: p.label, y: p.y }))(__bay3d.rail.items().find(p => p.id === 'mta:${id}')))`));
  await c.shot(`${OUT}/${id}.png`); await c.ev(`__bay3d.leaveRide()`);
}
console.log('ERRORS', errs.slice(0, 6).join('\n')); process.exit(0);
