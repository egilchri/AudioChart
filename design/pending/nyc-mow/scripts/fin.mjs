import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
await c.ev("__bird.F.s = 14980"); for (let i = 0; i < 60; i++) { await sleep(400); const t = await c.ev("document.getElementById('ghelp').textContent"); if (/^The end/.test(t)) { console.log(t, await c.ev("Math.round(__bird.F.s)")); break; } }
await c.ev("__bird.go(1900,1,115,2); document.querySelector('.hview').click()"); await sleep(5000); await c.shot('shots/out.png'); console.log(await c.ev("document.getElementById('groundtxt').textContent")); process.exit(0);
