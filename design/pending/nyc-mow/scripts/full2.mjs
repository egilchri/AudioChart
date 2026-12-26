// one load, then all the pictures; each printed as it's taken
import { connect, sleep } from './cdp.mjs'; const c = await connect(9591); const t0 = Date.now(), T = m => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', m); const only = process.argv[2] === 'stay';
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
if (!only) { await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&date=2026-06-20&clock=14:00' }); for (let i = 0; i < 80; i++) { await sleep(500); if (await c.ev('!!window.__bay3d') === true) break; }
await c.ev('__bay3d.setView({lat:40.77576,lon:-73.97177,dist:120,az:60,tilt:74}),1'); T('there');
for (let i = 0; i < 60; i++) { await sleep(1500); if (/The Lake.*rd rd/.test(await c.ev("(__bay3d.parkWater?.mirrored||0)+' '+__bay3d.tiles.filter(T=>T.state!=='idle').map(T=>T.state[0]+(T.photo||'')[0]).join(' ')"))) break; } T('ready'); await sleep(6000); }

const B = u => c.ev(`(()=>{const g=__bay3d.parkBridges.group,p=g.localToWorld(g.position.clone().set(${u[0]},0,${u[1]})),v=__bay3d.getView();const o={};__bay3d.setView;const K=111320*Math.cos(40.7758*Math.PI/180);const q=g.position;return JSON.stringify([-73.9717707+(p.x-q.x)/K,40.7757594-(p.z-q.z)/111120])})()`).then(JSON.parse);
const stand = async (u, az, pi = 0) => { const [lo, la] = await B(u); await c.ev('__meDot.atGround&&__meDot.up(),1'); await sleep(400); c.ev(`__meDot.groundAt(${lo},${la},'walk',true)`); for (let i = 0; i < 40; i++) { await sleep(400); if (await c.ev('__meDot.atGround') === true) break; } await sleep(1500); await c.ev(`__bay3d.standAt(${lo},${la},${az},${pi})`); await sleep(1500); };
const where = () => c.ev(`(()=>{const g=__bay3d.parkBridges.group,p=g.worldToLocal(__bay3d.camera.position.clone());return [p.x.toFixed(1),p.z.toFixed(2),(p.y-1.7).toFixed(2)].join(',')})()`);
await c.shot('shots/c_ne.png'); T('ne'); const errs = [];
await stand([-26, 0], 148.8); await sleep(3000); await c.shot('shots/c_walk.png'); T('at the NW end ' + await where());
const key = (t, k) => c.ev(`dispatchEvent(new KeyboardEvent('${t}',{key:'${k}',bubbles:true})),document.activeElement?.blur(),1`);
await key('keydown', 'ArrowUp'); let w = []; for (let i = 0; i < 60; i++) { await sleep(600); const p = await where(); w.push(p); if (+p.split(',')[0] > 27) break; } await key('keyup', 'ArrowUp'); T('walk u,v,floor: ' + w.join(' | '));
await stand([0, 0], 238.8); await key('keydown', 'ArrowUp'); await sleep(5000); await key('keyup', 'ArrowUp'); T('into the railing: ' + await where()); await sleep(1500); await c.shot('shots/c_view.png');
process.exit(0);
