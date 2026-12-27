// node pair.mjs OUT PORT d:n ... : the same views, whichever version's served there; frame rate while turning, pauses, memory
import fs from 'node:fs'; import { connect, sleep } from './cdp.mjs'; const c = await connect(9591), R = JSON.parse(fs.readFileSync('nyroute.json')), [, , out, port, ...A] = process.argv; fs.mkdirSync(`pair/${out}`, { recursive: true });
setTimeout(() => { console.log('TIME LIMIT', out); process.exit(3); }, 270e3);
if (!(await fetch(`http://127.0.0.1:${port}/bay3d.html`, { signal: AbortSignal.timeout(5000) }).catch(() => 0)).ok) { console.log('no page server on', port); process.exit(4); }
const KX = 111320 * Math.cos(40.75 * Math.PI / 180), KY = 110540, T = 76 * Math.PI / 180;
await c.cmd('Runtime.enable'); await c.cmd('Page.navigate', { url: `http://127.0.0.1:${port}/bay3d.html?region=new-york-harbor&clock=11:00` }); await sleep(2500);
for (let i = 0; i < 80 && await c.ev('!!window.__bird') !== true; i++) await sleep(500);
if (await c.ev('!!window.__bird') !== true) { console.log('the page never started', out); process.exit(5); }
await c.ev("(()=>{const s=document.createElement('style');s.textContent='body>*:not(canvas):not(#view):not(:has(canvas)){opacity:0!important}';document.head.append(s);window.__st=[];new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.duration>250)window.__st.push(Math.round(e.duration))}).observe({type:'longtask'});return 1})()");
for (const a of A) { const [d, n] = a.split(':'), [nm, lon, lat, az] = R[d][n], q = az * Math.PI / 180, dx = Math.sin(q), dy = Math.cos(q);
  const g = +await c.ev(`Math.max(...[-60,0,60].map(m=>window.__bay3d.heightAt(${lon}+${dx}*m/${KX},${lat}+${dy}*m/${KY})))`) || 0, h = g + 24, f = h * Math.tan(T), V = z => `__bay3d.setView({lon:${lon + dx * f / KX},lat:${lat + dy * f / KY},dist:${h / Math.cos(T)},az:${z},tilt:76})`;
  await c.ev(V(az)); await sleep(5000); for (let i = 0; i < 40; i++) { if (await c.ev("__bay3d.towns.filter(t=>t.state==='ready').length>0&&__bay3d.towns.every(t=>!t.state||t.state==='idle'||t.state==='ready')") === true) break; await sleep(700); } await c.ev(V(az)); await sleep(5000);
  const load = await c.ev('(()=>{const x=window.__st.join();window.__st=[];return x})()'), r = await c.cmd('Page.captureScreenshot', { format: 'jpeg', quality: 90, clip: { x: 0, y: 60, width: 1300, height: 780, scale: 1 } }); fs.writeFileSync(`pair/${out}/${d}_${n}.jpg`, Buffer.from((r.result || r).data, 'base64'));
  const fps = await c.ev(`new Promise(ok=>{const T=[];let l=performance.now(),t0=l,k=0;const f=()=>{const t=performance.now();T.push(t-l);l=t;${V(`${az}+5*Math.sin(++k/25)`)};if(t-t0<4000)requestAnimationFrame(f);else{T.sort((a,b)=>a-b);ok((T.length/4).toFixed(0)+' fps, 95% of frames under '+T[Math.floor(T.length*.95)].toFixed(0)+' ms, worst '+T.at(-1).toFixed(0))}};requestAnimationFrame(f)})`);
  console.log(out, d, n, nm, '|', fps, '| pauses while loading', load || 'none'); }
process.exit(0);
