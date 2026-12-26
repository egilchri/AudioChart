// node harb.mjs reload|keep : New York's fleet, then the harbor tour, pictured at places along it
import { connect, sleep } from './cdp.mjs'; const c = await connect(9591), t0 = Date.now(), T = m => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', m);
if (process.argv[2] === 'reload') { await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&clock=11:30' }); await sleep(2500); for (let i = 0; i < 40 && await c.ev('window.__birds?.all.length') !== 3; i++) await sleep(500); }
T(await c.ev("JSON.stringify([document.getElementById('ver')?.textContent, __birds.all.map(b=>[b.label, Math.round(b.F.s), b.F.dir, Math.round(b.F.y), Math.round(b.F.x), Math.round(b.F.z)])])"));
await sleep(3000); await c.shot('shots/fleet.png');
await c.ev("document.getElementById('insidemenu')?.remove(); document.getElementById('toursbtn').click()"); await sleep(500); T((await c.ev("document.getElementById('insidemenu').innerText")).replace(/\n+/g, ' | ')); 
await c.ev("[...document.querySelectorAll('#insidemenu .tour')].find(e=>/Statue of Liberty/.test(e.innerText)&&!/helicopter/.test(e.innerText)).querySelector('button').click()"); await sleep(1500);
let last = ''; for (const s of (process.argv[3] || '1900,2500,3300,4900,6300,7900').split(',')) { await c.ev(`(b=>{b.F.s=${s}})(__bird)`); for (let i = 0; i < 16; i++) { await sleep(300); const x = await c.ev("document.getElementById('ghelp').textContent"); if (x !== last && /^(On the|Ahead|The end)/.test(x)) T(await c.ev('Math.round(__bird.F.s)') + ' ' + x); last = x; } await c.shot(`shots/hb_${s}.png`); }
T('done'); process.exit(0);
