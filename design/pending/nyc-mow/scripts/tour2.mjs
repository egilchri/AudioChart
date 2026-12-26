import { connect, sleep } from './cdp.mjs'; const c = await connect(9591); const t0 = Date.now(), T = m => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', m);
await c.cmd('Page.enable').catch(() => {}); await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&clock=14:00' });
for (let i = 0; i < 60; i++) { await sleep(1000); if (await c.ev('!!window.__bird') === true) break; } T('helicopter there'); await sleep(4000); await c.shot('shots/er_open.png');
await c.ev("document.getElementById('toursbtn').click()"); await sleep(400); await c.shot('shots/er_menu.png'); T(await c.ev("document.getElementById('insidemenu').innerText"));
// one whole pass worked out at once: height over what's under her
T(await c.ev(`(() => { const F = __bird.F, out = []; const s0 = F.s; __bird.go(F.lo, 1, 115, 2); let low = 1e9, hi = 0, roll = 0; const t = []; let n = 0;
  while (F.dir > 0 && n < 40000 && F.s < F.hi - 5) { __bird.update(0.05, {}); n++; low = Math.min(low, F.y); hi = Math.max(hi, F.y); roll = Math.max(roll, Math.abs(F.roll) * 57.3); if (n % 400 === 0) t.push([Math.round(F.s), Math.round(F.y)]); }
  return JSON.stringify({ secs: n * 0.05, low, hi, roll, t }); })()`));
await c.ev("__bird.go(500,1,115,2)"); await c.ev("document.querySelector('#insidemenu .tour button').click()"); T('aboard');
await c.ev("window.__bird_sights = () => [360,2080,2520,3040,4280,4960,5160,6640,7520,8320,8920,9200,9800,10200,12360,12560,13960,14480,15560].map(q => q - __bird.F.s).filter(d => d > 60), 1");
let last = '', n = 0, said = 0;
for (;;) { await sleep(300); const [s, txt, y, nx] = JSON.parse(await c.ev("JSON.stringify([Math.round(__bird.F.s), document.getElementById('ghelp').textContent, Math.round(__bird.F.y), Math.min(...__bird_sights())])"));
  if (txt !== last && /^(On the|Ahead|The end)/.test(txt)) { T(`${s} y${y} ${txt}`); await c.shot(`shots/f_${String(n++).padStart(2, '0')}.png`); }
  last = txt; if (/^The end/.test(txt) || Date.now() - t0 > 400000) break;
  if (nx > 520 && !/^(On the|Ahead)/.test(txt)) await c.ev(`__bird.F.s += ${Math.min(nx, 15080 - s) - 470 > 0 ? Math.min(nx, 15080 - s) - 470 : 0}`); }
T('done'); process.exit(0);
