import {join,sleep} from '../eye/lib2.mjs';const c=await join(120000);await c.cmd('Emulation.setDeviceMetricsOverride',{width:1300,height:840,deviceScaleFactor:1,mobile:false});
await c.cmd('Page.navigate',{url:'http://127.0.0.1:8931/bay3d.html?region=london&clock=11:00'});await sleep(3000);for(let i=0;i<50&&(await c.ev('!!window.__bay3d?.setView'))!==true;i++)await sleep(500);
await c.ev('window.__fr=0;(function f(){window.__fr++;requestAnimationFrame(f)})()');
const st=()=>c.ev(`(()=>{const f=window.__fr;window.__fr=0;return f+' frames; '+__bay3d.scene.children.filter(x=>/London$/.test(x.name)).map(x=>{let a=0,h=0;x.traverse(m=>{if(m.userData.part){a++;if(!m.visible)h++}});return x.name.split(',')[0]+' '+h+'/'+a+' hidden'+(x.children.some(k=>k.name==='streets')?' streets':'')}).join('; ')})()`);
for(const [lon,lat,n] of [[-.19,51.46,16],[-.2827,51.4749,45]]){await c.ev(`window.__bay3d.setView({lon:${lon},lat:${lat},dist:120,az:20,tilt:73})`);for(let i=0;i<n;i+=4){await sleep(4000);console.log(i+4,await st());}}
await c.shot('kew.png');console.log([...new Set(c.errs)].slice(0,4).join('\n'));process.exit(0);
