import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
if (await c.ev('!!window.__bay3d') !== true) { console.log('no page'); process.exit(1); }
for (let i = 0; i < 25; i++) { const r = await c.ev("JSON.stringify([__bay3d.parkWater?.mirrored||0,!!__bay3d.parkBridges,!!__bay3d.scene.getObjectByName('parktrees'),__bay3d.tiles.filter(T=>T.state!=='idle').map(T=>T.state[0]+(T.photo||'')[0]).join(' ')])"); if (i % 6 === 0) console.log(r); if (/The Lake/.test(r) && /rd rd/.test(r)) break; await sleep(1500); }
await sleep(3000); await c.shot('shots/bn_near.png');
console.log(await c.ev(`JSON.stringify((()=>{const b=__bay3d,g=b.parkBridges.group,o=[];for(const u of [-26,-24,-22,-20,-18,-16,-14,14,16,18,20,22,24,26]){const p=g.localToWorld(g.position.clone().set(u,0,0));o.push([u,+((()=>{const v=b.getView();const t=b.tiles[0];return b.drawnGround(p.x,p.z)})()).toFixed(2)])}return o})())`)); process.exit(0);
