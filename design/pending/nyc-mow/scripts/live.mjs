import { connect, sleep } from './cdp.mjs'; const c = await connect(9591), ex = [], bad = [];
c.ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') ex.push(d.params.exceptionDetails.exception?.description?.slice(0, 200)); if (d.method === 'Network.responseReceived' && d.params.response.status >= 400) bad.push(d.params.response.status + ' ' + d.params.response.url.split('?')[0].slice(-45)); });
await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Page.navigate', { url: 'https://egilchri.github.io/AudioChart/bay3d.html?app=birdseye&region=new-york-harbor&clock=14:00' });
for (let i = 0; i < 6; i++) { await sleep(10000); console.log(await c.ev("JSON.stringify([location.href,document.readyState,!!window.__bay3d,!!window.__bird,(document.documentElement.innerHTML.match(/v13\\d\\d/g)||[]).slice(0,3),document.body.innerText.slice(0,160)])")); }
await c.shot('shots/live1365.png'); console.log('errors', ex, 'bad', [...new Set(bad)]); process.exit(0);
