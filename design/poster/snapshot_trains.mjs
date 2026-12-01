// node snapshot_trains.mjs <out.json> [region lat lon] (v1227: any region; New York's poster frame by default): the live trains (and buses in tunnels) at this moment, as the 🗺 Map's
// ⛏ Underground draws them over the landscape poster's frame. Chrome :9611, repo root on :8811
// (as design/pending/bus-look/underground.mjs).
import { connect, sleep } from '../pending/live-tour/cdp.mjs';
import { writeFileSync } from 'fs';
const [, , OUTF, RID = 'new-york-harbor', LAT = '40.7150', LON = '-74.0010'] = process.argv, c = await connect(9611);
await c.cmd('Page.enable'); await c.cmd('Page.bringToFront');
await c.cmd('Network.enable'); await c.cmd('Network.setCacheDisabled', { cacheDisabled: true }); await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 760, deviceScaleFactor: 1, mobile: false });
await c.cmd('Page.navigate', { url: `http://127.0.0.1:8811/www/bay3d.html?region=${RID}` });
for (let i = 0; i < 60; i++) { await sleep(1000); if (await c.ev(`!!window.__bay3d?.camera`) === true) break; }
if (!(await c.ev(`document.getElementById('livebtn').classList.contains('on')`))) await c.ev(`document.getElementById('livebtn').click()`);
for (let i = 0; i < 120; i++) { await sleep(1000); if (await c.ev(`__bay3d.rail.items().filter(p => !p.bus && p.underKnown !== undefined).length > 60`) === true) break; }
await sleep(5000);
await c.ev(`document.getElementById('mapbtn').click()`);
for (let i = 0; i < 30 && await c.ev(`!document.querySelector('#map2d .ug')`); i++) await sleep(500);
await sleep(1000);
await c.ev(`(b => b.classList.contains('on') || b.click())(document.querySelector('#map2d .ug'))`); await sleep(3000);
await c.ev(`__map2d().setView([${LAT}, ${LON}], 13, { animate: false })`); await sleep(6000);   // (movers redraw every 2 s)
const snap = await c.ev(`(() => { const m = __map2d(), out = []; m.eachLayer(l => { const o = l.options || {};
  if (!l.getLatLng || !o.t || o.pane === 'ug') return; const ll = l.getLatLng(), dot = l instanceof L.CircleMarker;
  out.push({ lat: ll.lat, lon: ll.lng, kind: dot ? 'dot' : 'sun', color: dot ? o.fillColor : null, html: dot ? null : (o.icon?.options?.html || ''), t: o.t, l: o.l }); });
  return JSON.stringify({ at: new Date().toISOString(), title: document.querySelector('#map2d .m2title').textContent, movers: out }); })()`);
writeFileSync(OUTF, snap); const d = JSON.parse(snap);
console.log(d.at, '|', d.title, '|', d.movers.length, 'markers');
process.exit(0);
