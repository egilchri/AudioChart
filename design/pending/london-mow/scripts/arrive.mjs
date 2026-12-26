// arrive.mjs REGION LON LAT...: how long until every piece of the districts' buildings is shown, frames and long tasks
const [region, ...P] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const tab = (await (await fetch('http://127.0.0.1:9653/json')).json()).find(t => t.type === 'page'), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (pend[d.id]) { pend[d.id](d.result); delete pend[d.id]; } else if (d.method === 'Runtime.exceptionThrown') console.log('THROWN', d.params.exceptionDetails.exception?.description?.slice(0, 200)); };
const cmd = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), ev = async e => (await cmd('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 1200, height: 700, deviceScaleFactor: 1, mobile: false });
await cmd('Page.navigate', { url: `http://127.0.0.1:8931/bay3d.html?region=${region}&clock=11:00` }); await sleep(3000);
for (let i = 0; i < 60 && (await ev('!!window.__bay3d?.setView')) !== true; i++) await sleep(500);
await ev("window.__long=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__long.push(Math.round(e.duration))}).observe({type:'longtask'});1");
for (let i = 0; i < P.length; i += 2) {
  await ev(`__long.length=0;__bay3d.setView({lon:${P[i]},lat:${P[i + 1]},dist:150,az:30,tilt:70})`); const line = [];
  for (let k = 1; k <= 10; k++) { await sleep(4000); line.push(await ev("(()=>{let a=0,h=0;__bay3d.scene.traverse(m=>{if(m.userData.part){a++;if(!m.visible)h++}});return h+'/'+a})()")); }
  console.log(region, P[i], P[i + 1], 'waiting every 4 s:', line.join(' '), '| long tasks', await ev("__long.sort((a,b)=>b-a).slice(0,5).join(' ')"));
}
process.exit(0);
