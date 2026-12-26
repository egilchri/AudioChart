import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
c.ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.consoleAPICalled' && /warn|error/.test(d.params.type)) { const s = JSON.stringify(d.params.args.map(a => a.value ?? a.description)).slice(0, 500); if (!/toNonIndexed/.test(s)) console.log('CON', s); } if (d.method === 'Runtime.exceptionThrown') console.log('EXC', d.params.exceptionDetails.exception?.description?.slice(0, 700)); });
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&clock=11:00' }); await sleep(2500);
for (let i = 0; i < 80 && await c.ev('!!window.__bird') !== true; i++) await sleep(500);
const st = async k => console.log(k, await c.ev("JSON.stringify(__bay3d.towns.filter(t=>/jc-west|jersey|hoboken/.test(t.file)).map(t=>[t.file.slice(0,6),t.state,t.gen,!!t.streetRaw,!!t.wake,!!t.streets,t.streets?.visible,t.streets?.children.length,t.streetsUp,!!t.group]))"));
for (const [n, lo, la, w] of [['jersey', -74.034, 40.72, 9], ['hoboken', -74.03, 40.747, 7], ['hob north', -74.031, 40.757, 4], ['jcw', -74.066, 40.713, 5], ['jcw2', -74.055, 40.727, 8], ['jcw3', -74.055, 40.72, 8]]) { await c.ev(`__bay3d.setView({lon:${lo},lat:${la},dist:100,az:20,tilt:73})`); await sleep(w * 1000); await st(n); }
process.exit(0);
