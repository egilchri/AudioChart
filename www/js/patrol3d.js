// The Quality Patrol (v1369, asked: "Let's have special helicopters, labelled 'Quality Patrol', who's job is to survey improved
// scenes. We can have one quality patrol helicopter per region, for now"). One of birdheli3d.js's helicopters in a livery of her
// own, going round and round the places improved lately, circling each to the left so it's at the passenger's window (or, given a side to see it from, hovering there, facing it), and saying what was
// done there. The places are one line each in design/patrol/<region>.json; design/patrol/build_patrol.py works her way out from
// them, clear of the roofs and towers, into data/patrol/<region>.json. A region has one if it says `patrol: true` (regions3d.js).
import * as THREE from 'three';
import { makeBirdHeli } from './birdheli3d.js';

const WHITE = 0xf6f4ee, ORANGE = 0xf0641e, CRUISE = 3, mod = (a, n) => ((a % n) + n) % n;

// her livery: a white cabin with a chequered band round it, an orange tail with her name on it. At night it's floodlit
function dress(b) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 48; const x = c.getContext('2d'); x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, 512, 48); x.fillStyle = '#f0641e';
  for (let i = 0; i < 32; i++) x.fillRect(i * 16, i % 2 * 24, 16, 24);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const band = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 4, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.16), new THREE.MeshLambertMaterial({ map })); band.scale.set(1.31, 1.22, 2.63); b.body.add(band);
  const lit = new Set(); b.body.traverse(o => { const m = o.material; if (m?.isMeshLambertMaterial && (m.map || m.color.getHex() === WHITE || m.color.getHex() === ORANGE)) { m.emissive.copy(m.color); m.emissiveMap = m.map; m.emissiveIntensity = 0; lit.add(m); } });
  const cabin = b.lit; b.lit = k => { cabin(k); for (const m of lit) m.emissiveIntensity = 0.5 * Math.min(1, k); };
}

export async function makePatrol({ region, scene, wx, wz, heightAt, at, turn }) {
  const r = await fetch(`./data/patrol/${region}.json`); if (!r.ok) throw new Error(`patrol ${r.status}`); const J = await r.json();
  // the ground under her way, and the height she's to keep: over what stands there, and `up` over the highest ground near
  const n = J.pts.length, G = J.pts.map(([lon, lat]) => Math.max(0, heightAt(lon, lat) || 0)), C = { name: J.name, open: true, land: true, loop: true, side: J.side, step: J.step, bridges: [], len: (n - 1) * J.step, lo: 0, hi: (n - 1) * J.step, P: J.pts.map(([lon, lat]) => [wx(lon), wz(lat)]) };
  const q = i => mod(i, n - 1), K = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  C.ground = G.map((_, i) => K.reduce((s, k) => s + G[q(i + k)], 0) / K.length);
  C.clear = G.map((_, i) => Math.max(J.tops[i], J.up[i] + Math.max(...K.slice(2, 7).map(k => G[q(i + k)]))));
  const by = s => J.stops.some(p => p.wait && (mod(s - p.mid + C.len / 2, C.len) - C.len / 2) ** 2 < 240 * 240), rise = J.pts.map((_, i) => C.step * (by(i * C.step) ? 0.9 : 1 / 6));   // (no steeper than she climbs: 1 in 6; nearly as steep as you like where she's slow, down to a place to hover among the towers and up again)
  for (let k = 0; k < 2; k++) { for (let i = 0; i < n; i++) C.clear[i] = Math.max(C.clear[i], C.clear[q(i - 1)] - rise[i]); for (let i = n - 1; i >= 0; i--) C.clear[i] = Math.max(C.clear[i], C.clear[q(i + 1)] - rise[i]); }
  C.sights = J.stops.map(p => ({ ...p, name: p.name.replace(/^The /, 'the '), say: '', s: p.s0, x: wx(p.at[0]), z: wz(p.at[1]), y: Math.max(0, heightAt(...p.at) || 0) }));
  const b = makeBirdHeli({ scene, course: C, at: d => at(d, C), turn, isWater: () => true, start: C.sights[0].s0 - 900 + C.len, lo: 0, hi: C.len, colour: WHITE, tail: ORANGE, word: 'QUALITY PATROL' });
  b.C = C; b.label = '🚁 Quality Patrol'; b.y0 = 20; dress(b); b.go(mod(C.sights[0].s0 - 900, C.len), 1, b.y0, CRUISE);   // (y0: the least; C.clear is what holds her up)
  const F = b.F, P = b.patrol = { cruise: CRUISE, stop: null, free: false, waited: 0, places: C.sights,
    // the place she's circling, if she is; and slow there
    step(dt = 0) {
      const s = C.sights.find(p => F.s >= p.s0 - 30 && F.s < p.s1) || null; if (s !== P.stop) { P.stop = s; P.free = false; P.said = null; P.waited = 0; }
      const near = C.sights.find(p => { const d = mod(p.s0 - F.s, C.len); return d < 160 || p.wait && (d < 240 || d > C.len - 330); }); F.pace = (s || near)?.pace ?? null;
      if (s?.wait && !F.hold && F.s > s.mid - 12) P.waited += dt;
      F.wait = !!s?.wait && F.s > s.mid - 12 && P.waited < s.wait; if (F.wait && !F.hold) F.face = (Math.atan2(s.x - F.x, -(s.z - F.z)) * 180 / Math.PI + (b.seated ? 16 : 0) + 360) % 360;   // (from the seat, a little to the right of it, so it's in your own window)
      return s;
    },
    skip() { P.waited = 1e9; },   // (seen enough of it: on)
    next: () => C.sights.reduce((a, p) => { const d = mod(p.s0 - F.s, C.len); return d > 1 && (!a || d < a.d) && p !== P.stop ? { d, p } : a; }, null)?.p,
    text: p => `${p.name.replace(/^the /, 'The ')}: ${p.what}, new in v${p.v}`,
    voice: p => `${p.say2 || p.name.replace(/^the /, 'The ')}. ${p.what[0].toUpperCase()}${p.what.slice(1)}. New in version ${p.v}.`,
  };
  for (const p of C.sights) p.say2 = J.stops.find(o => o.s0 === p.s0).say;
  P.step(); return b;
}
