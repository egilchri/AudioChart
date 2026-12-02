// node shoot_cutaway.mjs <out.png> [query] : loads bay-cutaway.html in headless Chrome (:9567; the repo root served on
// :8795) and saves one picture. TILES=n renders an n x n grid of tiles at w x h each and writes them as out_tx_ty.png
// for make_cutaway.py to join.
import fs from 'fs';
import { connect, sleep } from '../../pending/live-tour/cdp.mjs';
const out = process.argv[2] || 'cut.png', qs = process.argv[3] || '';
const c = await connect(9567), errs = [], logs = [];
c.ws.addEventListener('message', m => { const d = JSON.parse(m.data);
  if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description?.slice(0, 400));
  if (d.method === 'Runtime.consoleAPICalled') logs.push(d.params.type + ' ' + d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300)); });
await c.cmd('Network.enable', {}); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true });
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1800, height: 1200, deviceScaleFactor: 1, mobile: false });
await c.cmd('Page.navigate', { url: `http://127.0.0.1:8795/design/poster/cutaway/${process.env.PAGE || 'bay-cutaway.html?region=sf-bay'}&${qs}` });
let ok = false; for (let i = 0; i < 400; i++) { await sleep(500); if (await c.ev('!!window.__done') === true) { ok = true; break; } if (errs.length) break; }
if (!ok) { console.log('NOT DONE\n' + errs.join('\n') + '\n' + logs.slice(-15).join('\n')); process.exit(1); }
console.log(JSON.stringify(await c.ev('JSON.stringify(window.info)')));
const n = +(process.env.TILES || 1), tw = +(process.env.TW || 1800), th = +(process.env.TH || Math.round(tw * 2 / 3));
const ONLY = process.env.ONLY ? process.env.ONLY.split(' ').map(s => s.split(',').map(Number)) : null;   // (ONLY='tx,ty tx,ty': just those tiles)
for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) {
  if (ONLY && !ONLY.some(([a, b]) => a === tx && b === ty)) continue;
  const url = await c.ev(`window.shot(${tx}, ${ty}, ${n}, ${tw}, ${th})`);
  fs.writeFileSync(n === 1 ? out : out.replace(/\.png$/, `_${tx}_${ty}.png`), Buffer.from(url.split(',')[1], 'base64'));
}
console.log((errs.length ? 'ERRORS\n' + errs.join('\n') : 'ok') + '\n' + logs.filter(l => !/^log origin/.test(l)).slice(-8).join('\n'));
process.exit(0);
