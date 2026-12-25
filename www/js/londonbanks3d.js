// The Thames's banks (v1357): the drawn water's edge is the ground grid's, in steps of twenty metres, with the satellite's smear
// run down to it. On the river's own outline (OpenStreetMap's; data/rivers/london-banks.json, design/london/build_embankment.py)
// stand an embankment: from Putney down, a granite wall, weedy where the tide wets it, its parapet, a paved walk, and lamps
// from Westminster to the Tower; above Putney a stone-pitched bank, grass and a towpath.
import * as THREE from 'three';
import { mason, rubble } from './londonlandmarks3d.js';

const WALL = 0xb9b2a3, WEED = 0x5f6650, CAP = 0xcfc9bb, WALK = 0xa9a59b, WALK2 = 0x9d9a91, PITCH = 0x8f8a7c, GRASS = 0x6c7d48, PATH = 0xa89c82;
function build(L, wx, wz) {
  const M = mason(), Q = mason(), P = L.p.map(([lon, lat], i) => ({ x: wx(lon), z: wz(lat), h: L.h[i] / 10, d: Math.max(0, L.d[i] - 11) })), o = P[P.length >> 1], ox = o.x, oz = o.z, lit = L.k === 'w' && L.p[0][0] > -0.1275 && L.p[0][0] < -0.072;
  // the way inland at each point (land on the left), evened round a corner
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], n = (c, d) => { const l = Math.hypot(d.x - c.x, d.z - c.z) || 1; return [(d.z - c.z) / l, -(d.x - c.x) / l]; }, u = i ? n(a, p) : n(p, b), v = i < P.length - 1 ? n(p, b) : u, s = [u[0] + v[0], u[1] + v[1]], l2 = s[0] * s[0] + s[1] * s[1], k = l2 > 0.5 ? 2 / l2 : 1; p.n = [s[0] * Math.min(k, 1.3), s[1] * Math.min(k, 1.3)]; });
  // a section, river to land: [inland from the edge, height (from y 0, or from the top), colour of the strip to the next, buffer]
  const T = L.k === 'w' ? [[-0.9, -3, 0, WEED, 'stone'], [-0.35, 1.3, 0, WALL, 'stone'], [0, 1.0, 1, CAP, 'plain'], [0.55, 1.05, 1, CAP, 'plain'], [0.55, 0, 1, WALK, 'plain'], [4.2, 0, 1, WALK2, 'plain'], [8, -0.1, 1, WALK2, 'plain'], [11, -0.35, 1, WALK2, 'plain', 1], [14, -2.4, 1, 0, '', 1]]
    : [[-7, -1.6, 0, WEED, 'stone'], [-4.6, 0.9, 0, PITCH, 'stone'], [-2, 0.72, 2, GRASS, 'plain'], [1, 0, 1, PATH, 'plain'], [4.2, 0, 1, GRASS, 'plain'], [9, -0.3, 1, GRASS, 'plain'], [12, -0.4, 1, GRASS, 'plain', 1], [15, -2.4, 1, 0, '', 1]];
  const at = (p, [d0, y, m, , , far], d = far ? d0 + p.d : d0) => [p.x - ox + p.n[0] * d, m === 1 ? p.h + y : m === 2 ? p.h * y : y, p.z - oz + p.n[1] * d]; let run = 0;
  for (let i = 0; i + 1 < P.length; i++) {
    const p = P[i], q = P[i + 1], len = Math.hypot(q.x - p.x, q.z - p.z); if (len < 0.05) continue;
    for (let j = 0; j + 1 < T.length; j++) { const a = T[j], b = T[j + 1], up = b[0] - a[0] > 0.8 && !(j < 2); M.quad(a[4], at(p, a), at(q, a), at(q, b), at(p, b), a[3], up ? [0, 1, 0] : a[0] === 0.55 && b[0] === 0.55 ? p.n.length ? [p.n[0], 0, p.n[1]] : null : [-p.n[0], 0.25, -p.n[1]]); }
    if (L.k === 'w') { const a = [-0.5, 0.35, 1], b = [-0.12, 0.6, 1]; M.quad('plain', at(p, a), at(q, a), at(q, b), at(p, b), CAP, [-p.n[0], 0.3, -p.n[1]]); }   // the moulding under the parapet
    if (lit) for (let s = (35 - run % 35) % 35; s < len; s += 35) { const f = s / len, x = p.x - ox + (q.x - p.x) * f + p.n[0] * 0.3, z = p.z - oz + (q.z - p.z) * f + p.n[1] * 0.3, y = p.h + (q.h - p.h) * f + 1.05; M.box('plain', x, z, y, y + 0.7, 0.5, 0.5, CAP); M.rod([x, y + 0.7, z], [x, y + 3.6, z], 0.12, 0x33383a, 6); Q.turn('plain', x, z, [[0, y + 3.5], [0.3, y + 3.75], [0.3, y + 4.05], [0, y + 4.35]], 7, 0xf6f1df); }   // (the Embankment's lamps: a globe on a cast-iron post, on the parapet)
    run += len;
  }
  return { M, Q, x: ox, z: oz };
}
export function makeBanks({ J, wx, wz }) {
  const group = new THREE.Group(); group.name = "The Thames's banks";
  const o = { vertexColors: true, side: THREE.DoubleSide, emissive: 0xe6ddcc, emissiveIntensity: 0.1 }, mats = { stone: new THREE.MeshLambertMaterial({ ...o, map: rubble() }), plain: new THREE.MeshLambertMaterial(o) }, lamp = { plain: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffe6b0, emissiveIntensity: 0.1 }) };
  for (const m of [mats.stone, mats.plain, lamp.plain]) m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;'); };
  const list = J.lines.map(L => { const m = L.p[L.p.length >> 1]; return { L, x: wx(m[0]), z: wz(m[1]), g: null }; });
  return { group,
    night(k) { k = Math.min(1, k); mats.stone.emissiveIntensity = mats.plain.emissiveIntensity = 0.1 * (1 - k * 0.6); lamp.plain.emissiveIntensity = 0.1 + 1.6 * k; },
    update(cam) { let one = null, best = 6500; for (const q of list) { const d = Math.hypot(q.x - cam.x, cam.y, q.z - cam.z); if (q.g) q.g.visible = d < 9000; else if (d < best) { best = d; one = q; } }   // (the nearest first, one a frame)
      if (one) { const R = build(one.L, wx, wz); one.g = new THREE.Group(); one.g.position.set(R.x, 0, R.z); for (const m of [...R.M.meshes(mats), ...R.Q.meshes(lamp)]) one.g.add(m); group.add(one.g); } } };
}
