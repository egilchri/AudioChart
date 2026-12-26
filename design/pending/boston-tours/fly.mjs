import fs from 'fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)), [,,tour,seat,step,q='']=process.argv, out='shots';
const tabs=await (await fetch('http://127.0.0.1:9771/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0;const pend={},errs=[],bad=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){pend[d.id]?.(d);delete pend[d.id];return;} if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description?.split('\n')[0]); if(d.method==='Network.responseReceived'&&d.params.response.status>=400)bad.push(d.params.response.status+' '+d.params.response.url.slice(21,120));};
const cmd=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
const ev=async x=>{const r=(await cmd('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true})).result;return r?.exceptionDetails?.exception?.description??r?.result?.value;};
await cmd('Network.enable');await cmd('Runtime.enable');await cmd('Page.enable');await cmd('Page.bringToFront');
await cmd('Emulation.setDeviceMetricsOverride',{width:1280,height:760,deviceScaleFactor:1,mobile:false});
await cmd('Page.navigate',{url:`http://127.0.0.1:8871/www/bay3d.html?region=boston-harbor&clock=11:00${q}`});
const snap=async n=>{const r=await cmd('Page.captureScreenshot',{format:'jpeg',quality:85});fs.writeFileSync(`${out}/${n}.jpg`,Buffer.from(r.result?.data||'','base64'));};
for(let i=0;i<60&&!(await ev('window.__birds?.all.length>0'));i++)await sleep(1000);await sleep(4000);
console.log('birds',await ev('JSON.stringify(__birds.all.map(b=>[b.label,Math.round(b.F.s),Math.round(b.F.y),b.F.dir]))'));
if(process.env.MENU){await ev("document.getElementById('toursbtn').click()");await sleep(700);await snap('menu');console.log(await ev("document.getElementById('insidemenu')?.innerText"));await ev("document.getElementById('insidemenu')?.remove()");}
await ev("window.__said=[];document.getElementById('toursbtn').click()");
await ev(`(()=>{const r=[...document.querySelectorAll('#insidemenu .tour')].find(d=>d.textContent.includes(${JSON.stringify(tour)}));r.querySelectorAll('button')[${seat==='1'?0:1}].click()})()`);
await sleep(3000);if(process.env.FROM){await ev(`__bird.F.s=${process.env.FROM}`);await sleep(1500);}let k=0;const T0=Date.now();
// jump her along between pictures: the tour's own code flies her, and names the sights
for(;Date.now()-T0<+(process.env.FOR||170000);k++){const s=await ev(`(()=>{const b=__bird;return JSON.stringify([Math.round(b.F.s),Math.round(b.F.y),Math.round(b.F.x),Math.round(b.F.z),b.sight?.text||'',document.querySelector('#groundtxt')?.textContent,window.__fps])})()`);
 console.log(k,s);await snap(`${process.env.TAG||'c'}${k}`);const S0=JSON.parse(s);if(+S0[0]+ +step>=await ev('__bird.C.hi'))break;await ev(`__bird.F.s+=${step}`);await sleep(+process.env.GAP||3000);}
console.log('errs',[...new Set(errs)],'bad',[...new Set(bad)]);ws.close();
