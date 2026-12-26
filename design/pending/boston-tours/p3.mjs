import fs from 'fs';
const port=9771, base='http://127.0.0.1:8871/www', out=process.argv[2], region=process.argv[3], shots=JSON.parse(fs.readFileSync(process.argv[4])), q=process.argv[5]||'';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const tabs=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0;const pend={},errs=[],bad=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){pend[d.id]?.(d);delete pend[d.id];return;}
 if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description?.split('\n')[0]);
 if(d.method==='Network.responseReceived'&&d.params.response.status>=400)bad.push(d.params.response.status+' '+d.params.response.url.slice(0,150));};
const cmd=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
const ev=async x=>{const r=(await cmd('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true})).result;return r?.result?.value??r?.exceptionDetails?.exception?.description;};
await cmd('Network.enable');await cmd('Runtime.enable');await cmd('Page.enable');await cmd('Page.bringToFront');
await cmd('Emulation.setDeviceMetricsOverride',{width:1280,height:760,deviceScaleFactor:1,mobile:false});
await cmd('Page.navigate',{url:`${base}/bay3d.html?region=${region}&clock=11:00${q}`});
const snap=async n=>{const r=await cmd('Page.captureScreenshot',{format:'jpeg',quality:85});fs.writeFileSync(`${out}/${n}.jpg`,Buffer.from(r.result?.data||'','base64'));};
for(let i=0;i<40&&!(await ev('!!window.__bay3d'));i++)await sleep(1000);await ev(`(()=>{const s=document.createElement('style');s.textContent='body *:not(canvas):not(:has(canvas)){visibility:hidden!important}';document.head.append(s)})()`);await sleep(9000);console.log('ready',await ev('!!window.__bay3d'),'fps',await ev('window.__fps'));
for(const [n,v] of Object.entries(shots)){await ev(`__bay3d.setView(${JSON.stringify(v)})`);await sleep(+(v.wait||6000));if(v.js)console.log(n,JSON.stringify(await ev(v.js)));await snap(n);console.log(n,'fps',await ev('window.__fps'),JSON.stringify(await ev('__bay3d.getView()')));}
console.log('errs',[...new Set(errs)],'bad',[...new Set(bad)].slice(0,15));ws.close();
