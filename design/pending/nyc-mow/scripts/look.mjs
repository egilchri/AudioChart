// node look.mjs reload|keep name:lat:lon:dist:az:tilt ...
import { connect, sleep } from './cdp.mjs'; const c = await connect(9591); const [, , mode, ...V] = process.argv;
if (mode === 'reload') { await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&clock=' + (process.env.CLOCK || '14:00') }); await sleep(2500); for (let i = 0; i < 50 && await c.ev('!!window.__bird') !== true; i++) await sleep(500); }
if (mode === 'reload') for (let i = 0; i < 70; i++) { await sleep(1000); if (await c.ev("__bay3d.towns.filter(t=>t.state&&t.state!=='idle').length > 8 && __bay3d.towns.every(t=>!t.state||t.state==='idle'||t.state==='ready')") === true) break; }
for (const v of V) { const [n, lat, lon, dist, az, tilt] = v.split(':'); await c.ev(`__bay3d.setView({lat:${lat},lon:${lon},dist:${dist},az:${az},tilt:${tilt}})`); await sleep(+process.env.W || 3000); await c.shot(`shots/${n}.png`); console.log(n); }
process.exit(0);
