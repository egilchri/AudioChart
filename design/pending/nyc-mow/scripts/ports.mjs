// node ports.mjs OUT PORT : the same Portsmouth views, whichever version's served there
import fs from 'node:fs'; import { connect, sleep } from './cdp.mjs'; const c = await connect(9591), [, , out, port] = process.argv; fs.mkdirSync(`ports/${out}`, { recursive: true });
setTimeout(() => { console.log('TIME LIMIT', out); process.exit(3); }, 200e3);
const errs = []; c.ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description?.slice(0, 200) || d.params.exceptionDetails.text); });
await c.cmd('Page.navigate', { url: `http://127.0.0.1:${port}/bay3d.html?region=piscataqua&clock=11:00` }); await sleep(3000);
for (let i = 0; i < 80 && await c.ev('!!window.__bay3d') !== true; i++) await sleep(500);
const V = { lincoln: [-70.7575, 43.0693, 110, 285, 68], market: [-70.7575, 43.0771, 180, 20, 60], southend: [-70.7525, 43.0745, 180, 40, 62] };
for (const [n, [lon, lat, dist, az, tilt]] of Object.entries(V)) { const go = () => c.ev(`__bay3d.setView({lon:${lon},lat:${lat},dist:${dist},az:${az},tilt:${tilt}})`);
  await go(); await sleep(6000); for (let i = 0; i < 50; i++) { if (await c.ev("__bay3d.towns.filter(t=>t.state==='ready').length>0&&__bay3d.towns.every(t=>!t.state||t.state==='idle'||t.state==='ready')") === true) break; await sleep(700); } await go(); await sleep(9000);
  const r = await c.cmd('Page.captureScreenshot', { format: 'jpeg', quality: 90 }); fs.writeFileSync(`ports/${out}/${n}.jpg`, Buffer.from(r.result.data, 'base64')); console.log(out, n); }
console.log(out, 'version', await c.ev('window.BIRDSEYE_VERSION'), 'errors', errs.length, errs.slice(0, 3)); process.exit(0);
