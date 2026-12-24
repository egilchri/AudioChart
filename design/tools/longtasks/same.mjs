// node same.mjs OLD_URL NEW_URL [town.json ...] : the geometry buildTown, makeStreets and gridMesh give, hashed on both
// servers (a copy of www before a change, and after): any vertex, colour or index that differs shows.
import { spawn } from 'child_process'; import os from 'os'; import path from 'path'; import fs from 'fs';
const [A, B, ...towns] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const code = list => `(async()=>{const T=await import('./js/terrain3d.js'),S=await import('./js/streets3d.js'),out={};
 const h=a=>{const b=new Uint32Array(a.buffer,a.byteOffset,a.byteLength>>2);let x=2166136261;for(let i=0;i<b.length;i++){x^=b[i];x=Math.imul(x,16777619);x^=x>>>13}return (x>>>0).toString(36)+':'+a.length+a.constructor.name[0]};
 const J=(L,k)=>{const n=L.reduce((s,m)=>s+m.geometry.attributes[k].array.length,0),r=new Float32Array(n);let o=0;for(const m of L){r.set(m.geometry.attributes[k].array,o);o+=m.geometry.attributes[k].array.length}return r};
 const G=g=>{const o=[],P={};g.updateMatrixWorld(true);
  for(const m of g.children)if(g.children.length&&m.geometry?.attributes.color&&!m.geometry.index&&!m.isInstancedMesh&&m.parent===g)(P[m.geometry.attributes.house?'wall':m.material.map?'roof':'chim']||=[]).push(m);
  for(const c in P)for(const k of Object.keys(P[c][0].geometry.attributes).sort())o.push(c+k+h(J(P[c],k)));const joined=new Set(Object.values(P).flat());
  g.traverse(m=>{if(!m.geometry||joined.has(m))return;const q=m.geometry;for(const k of Object.keys(q.attributes).sort())o.push(k+h(q.attributes[k].array));if(q.index)o.push('i'+h(Uint32Array.from(q.index.array)));if(m.instanceMatrix)o.push('m'+h(m.instanceMatrix.array)+m.count);if(!q.boundingSphere)q.computeBoundingSphere();o.push('s'+q.boundingSphere.radius)});return o.join(' ')};
 const dem={w:300,h:260,west:-73.98,north:40.79,dx:1/10800,dy:1/10800,elev:Float32Array.from({length:78000},(_,i)=>Math.sin(i*.013)*9+Math.cos((i%300)*.07)*6)},box={west:-73.978,east:-73.956,north:40.788,south:40.77};
 out.grid1=G(T.gridMesh(dem,box,1,null));out.grid4=G(T.gridMesh(dem,box,4,null,v=>v<0?v*3:v));
 for(const f of ${JSON.stringify(list)}){const D=await(await fetch('./data/buildings/'+f)).json();let t=performance.now();const g=T.buildTown(D);out['ms '+f]=Math.round(performance.now()-t);out[f]=G(g);
  const sr=await fetch('./data/streets/'+f);if(sr.ok){const data=await sr.json();t=performance.now();const s=S.makeStreets({data,wx:T.wx,wz:T.wz,hAt:(a,b)=>Math.sin(a*900)*4+Math.cos(b*700)*3,lonOf:x=>x/T.MX+T.LON0,latOf:z=>-z/T.MY+T.LAT0}).group;out['ms streets '+f]=Math.round(performance.now()-t);out['streets '+f]=G(s)}}
 return JSON.stringify(out)})()`;
async function run(url, k) {
  const port = 9950 + k, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'same-')), ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try { let t; for (let i = 0; i < 80; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); if (t) break; } catch (_) {} }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const pend = {}; ws.onmessage = m => { const d = JSON.parse(m.data); pend[d.id]?.(d); };
    const cmd = (method, params) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
    await cmd('Page.navigate', { url: url + '/helm3d.html?none' }); await sleep(1500);   // (a page with the import map; its own work is not waited for)
    await cmd('Page.navigate', { url: url + '/bay3d.html?region=new-york-harbor' }); await sleep(2500);
    const r = await cmd('Runtime.evaluate', { expression: code(towns), awaitPromise: true, returnByValue: true }); if (!r.result.result.value) throw new Error(JSON.stringify(r.result.exceptionDetails)); return JSON.parse(r.result.result.value);
  } finally { ch.kill(); await sleep(400); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
}
const [a, b] = await Promise.all([run(A, 0), run(B, 1)]); let bad = 0;
for (const k of Object.keys(a)) if (k.startsWith('ms ')) console.log(k, a[k], '->', b[k]); else { const ok = a[k] === b[k]; if (!ok) { bad++; const x = a[k].split(' '), y = b[k].split(' '); x.forEach((v, i) => { if (v !== y[i]) console.log('   ', v, y[i]); }); } console.log(ok ? 'same  ' : 'DIFFER', k, a[k].length); }
process.exit(bad ? 1 : 0);
