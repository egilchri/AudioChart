import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&clock=11:30' }); await sleep(2500); for (let i = 0; i < 40 && await c.ev('window.__birds?.all.length') !== 4; i++) await sleep(500); await sleep(3000);
await c.ev("document.getElementById('toursbtn').click()"); await sleep(400); await c.ev("[...document.querySelectorAll('#insidemenu .tour')].find(e=>/Up Manhattan/.test(e.innerText)&&!/helicopter/.test(e.innerText)).querySelector('button').click()"); await sleep(16000);
const fps = () => c.ev("new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(Math.round(n/2))};f()})");
console.log('as is', await fps(), 'size', await c.ev("(()=>{const e=document.querySelector('canvas');return e.width+'x'+e.height+' dpr '+devicePixelRatio})()"));
await c.cmd('Profiler.enable'); await c.cmd('Profiler.start'); await sleep(4000); const P = (await c.cmd('Profiler.stop')).result.profile, N = new Map(P.nodes.map(n => [n.id, n])), S = {}; let T = 0; P.samples.forEach((s, i) => { const f = N.get(s).callFrame, k = f.functionName + '@' + f.url.split('/').pop() + ':' + f.lineNumber; S[k] = (S[k] || 0) + P.timeDeltas[i]; T += P.timeDeltas[i]; });
console.log(Object.entries(S).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ' ' + (100 * v / T).toFixed(1) + '%').join('\n'));
const vis = (n, js) => c.ev(`(()=>{const on=${n};for(const t of __bay3d.towns)if(t.group){${js}}return 1})()`);
await c.ev("1"); console.log('again', await fps());
for (const [k, js] of [['streets hidden', 'if(t.streets){t.streets.scale.setScalar(on?1:1e-6)}'], ['buildings hidden', "for(const m of t.group.children)if(m.userData.part)m.scale.setScalar(on?1:1e-6)"]]) { await vis(0, js); await sleep(700); console.log(k, await fps()); await vis(1, js); await sleep(400); }
console.log('back', await fps(), await c.ev("(()=>{let i=0;return JSON.stringify({trees:!!__bay3d.towns.length})})()")); process.exit(0);
