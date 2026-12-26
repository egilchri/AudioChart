// node hud.mjs FROM_S UNTIL_S TAG [tour no.]: fly part of a tour, skipping quiet water; log and picture each sight
import { connect, sleep } from './cdp.mjs'; const c = await connect(9591); const [, , A, Z, tag, no = '1'] = process.argv, t0 = Date.now(), T = m => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', m);
if (await c.ev('!!window.__bird') !== true || tag.endsWith('0')) { await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&clock=14:00' }); await sleep(2500); for (let i = 0; i < 50 && await c.ev('!!window.__bird') !== true; i++) await sleep(500); }
await sleep(500); await c.ev("document.getElementById('insidemenu')?.remove(); document.getElementById('toursbtn').click()"); await sleep(400); if (tag.endsWith('0')) { T((await c.ev("document.getElementById('insidemenu').innerText")).replace(/\n/g, ' | ')); await c.shot(`shots/${tag}_menu.png`); }
await c.ev(`document.querySelectorAll('#insidemenu .tour')[${no}].querySelector('button').click()`); const s0 = await c.ev('__bird.F.s'); T('aboard at ' + s0); if (+A) await c.ev(`__bird.F.s = ${A}`);
const S = [17640,22800,23280,23800,25040,25720,25920,20480,19320,17120,16080,15400,14480,13280,10120,7320,6920,5520,3840,2800,1480], dir = await c.ev('__bird.F.dir'); let last = '', n = 0;
for (;;) { await sleep(300); const [s, txt, y] = JSON.parse(await c.ev("JSON.stringify([Math.round(__bird.F.s), document.getElementById('ghelp').textContent, Math.round(__bird.F.y)])")), hit = /^(On the|Ahead|The end)/.test(txt);
  if (hit && txt !== last) { T(`${s} y${y} ${txt}`); if (/^The end/.test(txt)) break; await sleep(1200); await c.shot(`shots/${tag}_${n++}.png`); } last = txt;
  if ((s - Z) * dir > 0 || Date.now() - t0 > 100000) break;
  const nx = Math.min(...S.map(q => (q - s) * dir).filter(d => d > 60), (Z - s) * dir + 470); if (!hit && nx > 540) await c.ev(`__bird.F.s += ${(nx - 480) * dir}`); }
T('done'); process.exit(0);
