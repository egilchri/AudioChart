// node mow.mjs PREFIX every district[:i0[:i1]] ...
import fs from 'node:fs';import {join,sleep} from '../eye/lib2.mjs';const S='/private/tmp/claude-501/s/712512866041/scratchpad/mow';
const [pre,every,...jobs]=process.argv.slice(2),R=JSON.parse(fs.readFileSync(S+'/'+(process.env.ROUTE||'route.json')));const c=await join(+(process.env.LIMIT||570000)),W=1300,H=840;
await c.cmd('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});await c.cmd('Network.enable');await c.cmd('Network.setCacheDisabled',{cacheDisabled:true});
await c.cmd('Page.navigate',{url:'http://127.0.0.1:8931/bay3d.html?region=london&clock='+(process.env.CLOCK||'11:00')});await sleep(3000);for(let i=0;i<50&&(await c.ev('!!window.__bay3d?.setView'))!==true;i++)await sleep(500);
await c.ev("(()=>{const s=document.createElement('style');s.textContent='body>*:not(canvas):not(#scene):not(#view):not(:has(canvas)){opacity:0!important}';document.head.append(s);window.__long=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__long=Math.max(window.__long,e.duration)}).observe({type:'longtask'})})()");
const KX=69290,KY=111260,T=(+(process.env.TILT||73))*Math.PI/180,UP=+(process.env.UP||24);let first=true;fs.mkdirSync(S+'/shots',{recursive:true});
for(const j of jobs){let [d,i0,i1]=j.split(':');i0=+(i0||0);i1=+(i1||R[d].length);let k=0;
 for(let n=i0;n<i1;n+=+every){const [nm,lon,lat,az]=R[d][n],a=az*Math.PI/180,dx=Math.sin(a),dy=Math.cos(a);
  const g=+await c.ev(`Math.max(...[-60,0,60].map(m=>window.__bay3d.heightAt(${lon}+${dx}*m/${KX},${lat}+${dy}*m/${KY})))`)||0,h=g+UP,f=h*Math.tan(T);
  await c.ev(`window.__bay3d.setView({lon:${lon+dx*f/KX},lat:${lat+dy*f/KY},dist:${h/Math.cos(T)},az:${az},tilt:${T*180/Math.PI}})`);await sleep(k===0?(first?16000:9000):+(process.env.GAP||(every>1?2200:1000)));first=false;k++;
  const r=await c.cmd('Page.captureScreenshot',{format:'jpeg',quality:78,clip:{x:0,y:0,width:W,height:H,scale:+(process.env.SCALE||0.5)}});fs.writeFileSync(`${S}/shots/${pre}_${d}_${String(n).padStart(3,'0')}.jpg`,Buffer.from(r.result.data,'base64'));}
 console.log(d,k,'stops; freeze',await c.ev('(()=>{const x=Math.round(window.__long);window.__long=0;return x})()'),'ms heap',await c.ev('Math.round(performance.memory.usedJSHeapSize/1e6)'));}
console.log([...new Set(c.errs)].slice(0,6).join('\n')||'no errors');process.exit(0);
