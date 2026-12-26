// node snap.mjs OUT [js to run first] [settle ms]
import { connect, sleep } from './cdp.mjs'; const c = await connect(9591); const [out, js, ms] = process.argv.slice(2); const t0 = Date.now(), T = m => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', m);
T(await c.ev("JSON.stringify([window.__fps,__bay3d.parkWater?.mirrored||0,__bay3d.tiles.filter(T=>T.state!=='idle').map(T=>T.state[0]+(T.photo||'')[0]).join(' '),__bay3d.getView()])"));
if (js) T(await c.ev(js)); await sleep(+ms || 1000); await c.shot(`shots/${out}.png`); T('shot'); process.exit(0);
