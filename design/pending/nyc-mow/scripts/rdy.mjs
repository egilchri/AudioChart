const t = (await (await fetch(`http://127.0.0.1:${process.argv[2]}/json`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
setTimeout(() => { console.log('no answer in 40s'); process.exit(1); }, 40000);
ws.onmessage = m => { console.log(t.url, JSON.parse(m.data).result?.result?.value); process.exit(0); };
ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { returnByValue: true, awaitPromise: true, expression: "(async()=>{for(let i=0;i<30&&!window.__bay3d;i++)await new Promise(r=>setTimeout(r,1000));return JSON.stringify({ready:!!window.__bay3d,text:document.body.innerText.slice(0,200)})})()" } }));
