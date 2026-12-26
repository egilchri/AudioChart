const t = (await (await fetch(`http://127.0.0.1:9591/json`)).json()).find(t => t.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0, k = 0; const send = (method, params = {}) => ws.send(JSON.stringify({ id: ++id, method, params })); const src = {};
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Debugger.scriptParsed') src[d.params.scriptId] = d.params.url.split('/').pop();
  if (d.method === 'Debugger.paused') { console.log(d.params.callFrames.slice(0, 7).map(f => `${f.functionName}@${src[f.location.scriptId]}:${f.location.lineNumber + 1}`).join(' < ')); send('Debugger.resume'); if (++k > 4) process.exit(0); setTimeout(() => send('Debugger.pause'), 1500); } };
send('Debugger.enable'); setTimeout(() => send('Debugger.pause'), 800); setTimeout(() => { console.log('no pause'); process.exit(1); }, 25000);
