const [port, url, secs] = process.argv.slice(2);
const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const p = {}, open = {}, fail = []; const t0 = Date.now();
ws.onmessage = m => { const d = JSON.parse(m.data), q = d.params; if (p[d.id]) p[d.id](d);
  if (d.method === 'Network.requestWillBeSent') open[q.requestId] = q.request.url.slice(0, 130);
  if (d.method === 'Network.loadingFinished') delete open[q.requestId];
  if (d.method === 'Network.loadingFailed') { fail.push(q.errorText + ' ' + open[q.requestId]); delete open[q.requestId]; } };
const cmd = (method, params = {}) => new Promise(r => { p[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
for (const x of ['Runtime', 'Network', 'Page']) await cmd(x + '.enable');
await cmd('Network.setCacheDisabled', { cacheDisabled: true }); await cmd('Page.navigate', { url });
let ok = false, s = '';
while (Date.now() - t0 < secs * 1000) { await new Promise(r => setTimeout(r, 1500)); s = (await Promise.race([cmd('Runtime.evaluate', { returnByValue: true, expression: "(window.__bay3d?'READY ':'')+(document.body.innerText.match(/\\n(\\d+%\\n.*)/)||[])[1]" }), new Promise(r => setTimeout(r, 8000))]))?.result?.result?.value; if (/READY/.test(s)) { ok = true; break; } }
console.log(url.slice(0, 60), ok ? 'READY' : 'NOT READY', ((Date.now() - t0) / 1000).toFixed(0) + 's', JSON.stringify(s), '\n open:', Object.values(open).slice(0, 8), '\n fail:', fail.slice(0, 8));
await fetch(`http://127.0.0.1:${port}/json/close/${t.id}`); process.exit(0);
