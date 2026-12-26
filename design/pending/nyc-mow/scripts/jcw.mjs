import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
c.ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.consoleAPICalled' && /warn|error/.test(d.params.type)) console.log('CON', JSON.stringify(d.params.args.map(a => a.value ?? a.description)).slice(0, 700)); if (d.method === 'Runtime.exceptionThrown') console.log('EXC', d.params.exceptionDetails.exception?.description?.slice(0, 700)); });
await c.cmd('Runtime.enable'); await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&clock=11:00' }); await sleep(2500);
for (let i = 0; i < 80 && await c.ev('!!window.__bird') !== true; i++) await sleep(500);
await c.ev("__bay3d.setView({lon:-74.06,lat:40.72,dist:300,az:20,tilt:70})");
for (let i = 0; i < 8; i++) { await sleep(5000); console.log(await c.ev("JSON.stringify(__bay3d.towns.filter(t=>/jc-west|jersey|hoboken/.test(t.file)).map(t=>[t.file,t.state,!!t.streetRaw,!!t.wake,!!t.streets,t.streets?.visible,t.streets?.children.length,t.streetsUp]))")); }
const at = [['fl32',-73.981965,40.85828],['ho68',-74.030362,40.758763],['jc39',-74.035185,40.729457]];
for (const [n, lo, la] of at) console.log(n, await c.ev(`JSON.stringify([-300,-150,0,150,300].map(e=>[-300,-150,0,150,300].map(k=>+__bay3d.heightAt(${lo}+e/84400,${la}+k/111000).toFixed(1))))`));
process.exit(0);
