// node wet.mjs : New York's ground as the app reads it: per detail tile, 0 = water in the survey, 1 = dry but made water by the chart, 2 = dry → wet/<w>_<s>.json
import { connect, sleep } from './cdp.mjs'; import fs from 'node:fs'; fs.mkdirSync('wet', { recursive: true });
const c = await connect(9591); await c.cmd('Page.enable'); await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor' });
for (let i = 0; i < 90; i++) { await sleep(1000); if (await c.ev('!!window.__bay3d?.tiles?.length').catch(() => 0)) break; }
const L = JSON.parse(await c.ev('JSON.stringify(__bay3d.tiles.filter(T => T.e > -74.10 && T.w < -73.86 && T.n > 40.62 && T.s < 40.90).map(T => [T.w, T.s, T.e, T.n]))')); console.log(L.length, 'tiles');
await c.ev(`window.__wet = async (w, s, e, n) => { const t = await import('./js/terrain3d.js'), k = await import('./js/groundwork.js'), M = 0.0002, g = await t.readDem(w - M, s - M, e + M, n + M, 0, false);
  const raw = g.elev.slice(), f = (await k.ask({ water: { url: new URL('./data/regions/new-york-harbor/land.geojson', location.href).href, box: [-74.3, 40.45, -73.65, 40.95], pits: 60000 }, g: { ...g, elev: g.elev.slice() } })).elev;
  let o = ''; for (let i = 0; i < raw.length; i++) o += f[i] > 0.3 ? 2 : raw[i] > 0.4 ? 1 : 0; return JSON.stringify({ w: g.w, h: g.h, west: g.west, north: g.north, dx: g.dx, dy: g.dy, partial: !!g.partial, o: o.replace(/(.)\\1*/g, (m, d) => d + m.length.toString(36) + ',') }); }; 1`);
for (const [w, s, e, n] of L) { const r = await c.ev(`__wet(${w},${s},${e},${n})`); if (!r) { console.log('failed', w, s); continue; } fs.writeFileSync(`wet/${w}_${s}.json`, r); }
console.log(fs.readdirSync('wet').length, 'written'); process.exit(0);
