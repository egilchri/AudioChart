import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&clock=11:00' }); await sleep(2500); for (let i = 0; i < 80 && await c.ev('!!window.__bird') !== true; i++) await sleep(500);
await c.ev('__bay3d.setView({lat:40.7560,lon:-73.9790,dist:300,az:30,tilt:65})');
for (let i = 0; i < 16; i++) { await sleep(2500); console.log(i, await c.ev(`(()=>{const o={};for(const t of __bay3d.towns)if(t.group){let n=0,h=0,mb=0;for(const m of t.group.children)if(m.userData.part){n++;if(!m.visible){h++;for(const a of Object.values(m.geometry.attributes))mb+=(a.array?.byteLength||0)/1e6}}o[t.file.slice(0,-5)]=n+'/'+h+'/'+Math.round(mb)+(t.group.visible?'':' off')}return JSON.stringify(o)})()`)); }
process.exit(0);
