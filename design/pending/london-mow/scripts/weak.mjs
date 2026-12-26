import {join,sleep} from '../eye/lib2.mjs';const c=await join(100000);await c.cmd('Emulation.setDeviceMetricsOverride',{width:1100,height:650,deviceScaleFactor:1,mobile:false});await c.cmd('Network.enable');await c.cmd('Network.setCacheDisabled',{cacheDisabled:true});
await c.cmd('Page.navigate',{url:'http://127.0.0.1:8931/bay3d.html?region=london&clock=11:00'});await sleep(3000);for(let i=0;i<50&&(await c.ev('!!window.__bay3d?.setView'))!==true;i++)await sleep(500);
const sv=(lon,lat,dist,az,tilt)=>c.ev(`window.__bay3d.setView({lon:${lon},lat:${lat},dist:${dist},az:${az},tilt:${tilt}})`);
await c.ev(`(()=>{const s=document.createElement('style');s.textContent='body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}';document.head.append(s)})()`);
await sv(-.1281,51.5082,170,0,70);await sleep(22000);await c.shot((process.argv[2]||'')+'w_1.png');
const V=[[-.1281,51.5082,150,180,66],[-.1279,51.5078,60,30,80],[-.0918,51.5081,230,60,78],[-.0918,51.5081,110,240,82]];let i=2;
for(const v of V){await sv(...v);await sleep(i===4?9000:3500);await c.shot((process.argv[2]||'')+`w_${i++}.png`);}
await c.ev(`__bay3d.applyConditions({time:'night'})`);await sv(-.1281,51.5082,150,0,70);await sleep(6000);await c.shot((process.argv[2]||'')+'w_6.png');
console.log('errors',[...new Set(c.errs)].slice(0,3));process.exit(0);
