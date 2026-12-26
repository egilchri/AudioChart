import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&date=2026-06-20' }); for (let i = 0; i < 40; i++) { await sleep(700); if (await c.ev('!!window.__bay3d') === true) break; } await sleep(3000);
await c.ev("document.getElementById('searchbtn').click(),1"); await sleep(1500);
for (const q of ['zz', 'rock', 'rocks']) { await c.ev(`(()=>{const i=document.querySelector('#search3d input');i.value='${q}';i.dispatchEvent(new Event('input'));return 1})()`); await sleep(1500); console.log(q, '→', await c.ev("[...document.querySelectorAll('#search3d li span')].map(l=>l.innerText).join(' | ')")); }
process.exit(0);
