// node walk.mjs OUT name:lat:lon:az:pitch:h ... on foot
import { connect, sleep } from './cdp.mjs'; const c = await connect(9591); const [out, ...sp] = process.argv.slice(2);
for (const s of sp) { const [n, la, lo, az, pi, h] = s.split(':');
  await c.ev('__meDot.atGround&&__meDot.up(),1'); await sleep(300); await c.ev(`__bay3d.setView({lat:${la},lon:${lo},dist:300,az:${az||0},tilt:60})`); await sleep(2500);
  c.ev(`__meDot.groundAt(${lo},${la},'walk',true)`); for (let i = 0; i < 24; i++) { await sleep(500); if (await c.ev('__meDot.atGround') === true) break; } await sleep(3500);
  console.log(n, await c.ev(`(()=>{const e=(window.__bay3dEye||(()=>null))();return JSON.stringify({g:__meDot.atGround,cam:__bay3d.camera.position,fps:window.__fps})})()`));
  await sleep(5000); await c.shot(`shots/${out}_${n}.png`); }
process.exit(0);
