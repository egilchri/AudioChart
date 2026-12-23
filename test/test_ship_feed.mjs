// Open Waters' ships in the relay's own form (www/js/ais.js fromOpenWaters, v1327)
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ais-')), 'ais.mjs'); fs.copyFileSync(new URL('../www/js/ais.js', import.meta.url), f);
const M = await import(pathToFileURL(f)); let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const now = Date.parse('2026-12-23T15:00:00Z'), pt = (lon, lat, p) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [lon, lat] }, properties: p });
const { vessels: V } = M.fromOpenWaters({ features: [
  pt(-0.1, 51.5, { mmsi: 235056226, name: 'SILVER SOCKEYE', sog: 4.2, cog: 282.2, heading: 135, nav_status: 0, type: 60, length: 35, beam: 6, seen: '2026-12-23T14:58:00Z', source: 'aishub' }),
  pt(-0.1, 51.5, { mmsi: 2320001, seen: '2026-12-23T14:59:00Z' }), pt(null, null, { mmsi: 1 }), { properties: { mmsi: 2 } }] }, now);
ok(V.length === 2, 'no position, no ship'); ok(V[0].age === 120 && V[0].L === 35 && V[0].hdg === 135 && V[0].mmsi === '235056226', 'her fields');
ok(V[1].mmsi === '002320001' && V[1].sog === null && V[1].name === '', 'unknowns stay unknown'); ok(M.fromOpenWaters(null).vessels.length === 0, 'an empty answer');
ok(M.openWatersUrl([-0.85, 51.2, 0.65, 51.8]).includes('bbox=51.200,-0.850,51.800,0.650'), 'south first');
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
