import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
const r = await Promise.race([c.ev(`(()=>{const b=__bay3d,R=b.renderer,g=b.scene.getObjectByName('parktrees'),gl=R.getContext(),px=new Uint8Array(4);if(!g)return 'no trees';
 const t=(on)=>{g.visible=on;const v=[];for(let i=0;i<4;i++){const s=performance.now();R.render(b.scene,b.camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);v.push(performance.now()-s)}return {ms:v.map(x=>+x.toFixed(1)),calls:R.info.render.calls,tris:R.info.render.triangles}};
 return JSON.stringify({view:b.getView(),off:t(false),on:t(true),off2:t(false),on2:t(true),counts:g.children.filter(m=>m.count).map(m=>[m.count,m.geometry.index.count/3])})})()`), sleep(45000).then(() => 'TIMED OUT')]); console.log(r); process.exit(0);
