import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&clock=14:00' }); await sleep(2500); for (let i = 0; i < 50 && await c.ev('!!window.__bird') !== true; i++) await sleep(500); await sleep(1500);
for (const [n, lo, la] of [['hudson', -74.0095, 40.7400], ['east', -73.9760, 40.7100]]) {
  await c.ev(`__meDot.atGround && __meDot.up(); __meDot.set(${lo}, ${la}); __meDot.ground()`); await sleep(2500); await c.ev(`document.querySelector('.gmode button[data-m="fly"]').click()`); await sleep(1500);
  const b = await c.ev("(b => b.hidden + ' ' + b.textContent)(document.querySelector('.river'))"); await c.ev("document.querySelector('.river').click()"); await sleep(5000);
  console.log(n, b, '→', await c.ev("JSON.stringify([!!__meDot.state?.river, Math.round(__meDot.state?.river?.s||0), Math.round(__meDot.state?.river?.v||0), document.querySelector('.river').textContent, document.getElementById('ghelp').textContent.slice(0,80)])")); }
process.exit(0);
