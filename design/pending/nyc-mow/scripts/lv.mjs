import { connect, sleep } from './cdp.mjs'; const c = await connect(9591);
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
await c.ev('__bay3d.setView({lat:40.7758,lon:-73.9722,dist:330,az:20,tilt:62}),1'); await sleep(14000);
console.log(await c.ev("JSON.stringify({mirror:__bay3d.parkWater?.mirrored,shown:__bay3d.parkWater?.waters.filter(w=>w.mesh.visible).map(w=>w.name)})")); await c.shot('shots/live44.png'); process.exit(0);
