import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
const r = await Promise.race([c.ev(`(()=>{const b=__bay3d,R=b.renderer,P=b.parkWater,gl=R.getContext(),px=new Uint8Array(4),v={off:[],on:[],cost:[]};if(!P)return 'no water';
 const go=(on,mir)=>{P.group.visible=on;const s=performance.now();if(mir){b.camera.position.x+=1e-4;b.camera.updateMatrixWorld();P.before(R,b.scene,b.camera)}R.render(b.scene,b.camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-s};
 go(true,true);for(let i=0;i<14;i++){v.off.push(go(false,false));v.on.push(go(true,true))}
 const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];return JSON.stringify({mir:P.mirrored,view:b.getView().dist,off:med(v.off).toFixed(0),on:med(v.on).toFixed(0),mean_on:(v.on.reduce((a,b)=>a+b)/14).toFixed(0),mean_off:(v.off.reduce((a,b)=>a+b)/14).toFixed(0)})})()`), sleep(45000).then(()=>'TIMED OUT')]); console.log(r); process.exit(0);
