import { connect, sleep } from './cdp.mjs'; const c = await connect(9591); const t0 = Date.now(), T = m => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', m);
await c.cmd('Page.enable').catch(() => {}); await c.cmd('Page.navigate', { url: 'https://egilchri.github.io/AudioChart/bay3d.html?region=new-york-harbor&clock=14:00' });
for (let i = 0; i < 60; i++) { await sleep(1000); if (await c.ev('!!window.__bird') === true) break; } T('helicopter there'); await sleep(4000); await c.shot('shots/live48_open.png');
await c.ev("document.getElementById('toursbtn').click()"); await sleep(400); await c.shot('shots/live48_menu.png'); T(await c.ev("document.getElementById('insidemenu').innerText"));
await c.ev("__bird.go(500,1,115,2)"); await c.ev("document.querySelector('#insidemenu .tour button').click()"); T('aboard');
await c.ev("window.__bird_sights = () => [360,2080,2520,3040,4280,4960,5160,6640,7520,8320,8920,9200,9800,10200,12360,12560,13960,14480,15560].map(q => q - __bird.F.s).filter(d => d > 60), 1");
const [, , A, Z, tag] = process.argv; if (+A) await c.ev(`__bird.F.s = ${A}`);
let last = '', n = 0, said = 0;
for (;;) { await sleep(300); const [s, txt, y, nx] = JSON.parse(await c.ev("JSON.stringify([Math.round(__bird.F.s), document.getElementById('ghelp').textContent, Math.round(__bird.F.y), Math.min(...__bird_sights())])"));
  if (txt !== last && /^(On the|Ahead|The end)/.test(txt)) { T(`${s} y${y} ${txt}`); await c.shot(`shots/${tag}_${String(n++).padStart(2, '0')}.png`); }
  last = txt; if (/^The end/.test(txt) || Date.now() - t0 > 105000 || s > +Z) break;
  if (nx > 520 && !/^(On the|Ahead)/.test(txt)) await c.ev(`__bird.F.s += ${Math.min(nx, 15080 - s) - 470 > 0 ? Math.min(nx, 15080 - s) - 470 : 0}`); }
T('done'); process.exit(0);
