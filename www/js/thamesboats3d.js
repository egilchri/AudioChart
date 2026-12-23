// London's own boats (v1320, asked of a snapshot in which an RNLI lifeboat was drawn as a Maine lobster boat: "You're
// going to have to start recursively improving the look of the boats"). Each drawn from photographs of the real ones:
//  · Uber Boat by Thames Clippers' catamarans (clipperModel; 38 m by 8.3 m, Baird Maritime on the Earth Clipper), and
//    the double-ended electric cross-river ferry Orbit Clipper (orbitModel; 24.7 m by 10 m);
//  · the RNLI's E class lifeboat (rnliModel; the Mk2 10.3 m by 3.5 m over her collar, RNLI), at Tower and Chiswick;
//  · the Woolwich Ferry (woolwichModel): Ben Woollacott and Dame Vera Lynn, double-ended car ferries;
//  · the Met Police's Targa launches, the Port of London Authority's, and any other small launch (cabinLaunch);
//  · the London Fire Brigade's Tanner and Errington (fireboatModel; 16.2 m, MarineLink);
//  · the sightseeing boats (sightModel): City Cruises' blue and white, and the rest.
// londonKind(A) says which, by name, AIS type and size. Windows lit at night (their materials join windowMats). Bow
// toward −z, waterline y = 0.
import * as THREE from 'three';
import { loftHull, deckhouse, lamp, wakeOf } from './vessels.js';

export const M = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });
export const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const FONT = 'Helvetica, Arial, sans-serif';

// ── a painted shell: a cabin or topsides as stations along z, [z, y bottom, y top, half-width bottom, half-width top],
// its sides, top and ends each painted in metres. A painter p has rect, poly, text and glass (glass shines at night).
export function painter(w, h, ppm, X, Y, paint, sd) {
  const make = lit => {
    const cv = document.createElement('canvas'); cv.width = Math.max(4, Math.round(w * ppm)); cv.height = Math.max(4, Math.round(h * ppm));
    const c = cv.getContext('2d'), kx = cv.width / w, ky = cv.height / h, PX = a => X(a) * kx, PY = b => Y(b) * ky;
    if (lit) { c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height); }
    const path = pts => { c.beginPath(); pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](PX(a), PY(b))); c.closePath(); };
    const box = (a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
    const p = { sd, lit,
      poly(pts, col) { if (lit) { c.fillStyle = '#000'; } else c.fillStyle = col; path(pts); c.fill(); },
      rect(a0, a1, b0, b1, col) { p.poly(box(a0, a1, b0, b1), col); },
      glass(pts, tint = '#17212b') {
        if (pts.length === 4 && typeof pts[0] === 'number') pts = box(...pts);
        path(pts); if (lit) c.fillStyle = '#a08a62'; else { const bs = pts.map(q => PY(q[1])), g = c.createLinearGradient(0, Math.min(...bs), 0, Math.max(...bs)); g.addColorStop(0, '#5d7486'); g.addColorStop(0.45, tint); g.addColorStop(1, '#0d1318'); c.fillStyle = g; }
        c.fill();
      },
      text(s, a, b, ht, col, { weight = 'bold', align = 'center', maxW } = {}) {
        if (lit) return; c.fillStyle = col; c.font = `${weight} ${ht * ky * 1.38}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, PX(a), PY(b) + ht * ky * 0.06, maxW ? maxW * kx : undefined);
      } };
    paint(p); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  return new THREE.MeshLambertMaterial({ map: make(false), emissive: 0xffe2b0, emissiveMap: make(true), emissiveIntensity: 0, side: THREE.DoubleSide });
}
function mesh(pos, uv, idx, mat) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
export function shell(parent, wm, { st, side, top, front, back, crown = 0.08, ppm = 40, x0 = 0, inside }) {
  // the stations filled in to a metre or less, and split where the outline turns sharply (so its shading does too)
  const runs = [[st[0]]];
  for (let i = 1; i < st.length; i++) {
    const a = st[i - 1], b = st[i], n = Math.max(1, Math.ceil((b[0] - a[0]) / 1.5));
    for (let k = 1; k <= n; k++) runs.at(-1).push(a.map((q, j) => q + (b[j] - q) * k / n));
    if (i < st.length - 1) { const s = (p, q) => Math.atan2(q[2] - p[2], q[0] - p[0]), t = (p, q) => Math.atan2(q[3] - p[3], q[0] - p[0]); if (Math.abs(s(a, b) - s(b, st[i + 1])) > 0.35 || Math.abs(t(a, b) - t(b, st[i + 1])) > 0.5) runs.push([b]); }
  }
  const z0 = st[0][0], z1 = st.at(-1)[0], yb = Math.min(...st.map(s => s[1])), yt = Math.max(...st.map(s => s[2])), W = Math.max(...st.map(s => Math.max(s[3], s[4])));
  const len = z1 - z0, H = yt - yb, g = new THREE.Group(); g.position.x = x0; parent.add(g);
  const mat = (w, h, X, Y, paint, sd) => { const m = painter(w, h, ppm, X, Y, paint, sd); wm.push(m); return m; };
  if (side) for (const sd of [-1, 1]) {   // (read from port, −x, +z is to the right; from starboard, to the left)
    const X = z => sd < 0 ? z - z0 : z1 - z, m = mat(len, H, X, y => yt - y, side, sd);
    for (const r of runs) { const p = [], u = [], ix = [];
      r.forEach(([z, a, b, wb, wt], i) => { p.push(sd * wb, a, z, sd * wt, b, z); u.push(X(z) / len, (a - yb) / H, X(z) / len, (b - yb) / H); if (i) { const k = i * 2; ix.push(...(sd < 0 ? [k - 2, k, k - 1, k - 1, k, k + 1] : [k - 2, k - 1, k, k - 1, k + 1, k])); } });
      const k = mesh(p, u, ix, m); g.add(k); if (inside) { m.side = THREE.FrontSide; g.add(new THREE.Mesh(k.geometry, M(inside, { side: THREE.BackSide }))); } }
  }
  if (top) { const m = typeof top === 'number' ? M(top, { side: THREE.DoubleSide }) : mat(2 * W, len, x => x + W, z => z - z0, top), N = 6;
    for (const r of runs) { const p = [], u = [], ix = [];
      r.forEach(([z, , b, , wt], i) => { for (let k = 0; k <= N; k++) { const f = -1 + 2 * k / N; p.push(f * wt, b + crown * wt * (1 - f * f), z); u.push((f * wt + W) / (2 * W), 1 - (z - z0) / len); if (i && k) { const q = i * (N + 1) + k; ix.push(q - N - 2, q - 1, q - N - 1, q - N - 1, q - 1, q); } } });
      g.add(mesh(p, u, ix, m)); } }
  for (const [paint, s, sg] of [[front, st[0], -1], [back, st.at(-1), 1]]) if (paint) {
    const [z, a, b, wb, wt] = s, w = Math.max(wb, wt), h = b - a + crown * wt; if (h < 0.05) continue;
    const X = x => sg < 0 ? w - x : x + w, m = typeof paint === 'number' ? M(paint, { side: THREE.DoubleSide }) : mat(2 * w, h, X, y => a + h - y, paint);
    const p = [], u = [], ix = [], P = [[-wb, a], [wb, a]]; for (let k = 6; k >= 0; k--) { const f = -1 + 2 * k / 6; P.push([f * wt, b + crown * wt * (1 - f * f)]); }
    for (const [x, y] of P) { p.push(x, y, z); u.push(X(x) / (2 * w), (y - a) / h); }
    for (let k = 1; k < P.length - 1; k++) ix.push(...(sg > 0 ? [0, k, k + 1] : [0, k + 1, k]));
    g.add(mesh(p, u, ix, m));
  }
  return g;
}
// small parts
export const kit = g => ({
  box: (w, h, d, x, y, z, m, ry = 0) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y, z); k.rotation.y = ry; g.add(k); return k; },
  rod: (a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), m); k.position.copy(A).add(B).multiplyScalar(0.5); k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(k); return k; },
  can: (r, l, x, y, z, m, along = 'x') => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 12), m); if (along === 'x') k.rotation.z = Math.PI / 2; else if (along === 'z') k.rotation.x = Math.PI / 2; k.position.set(x, y, z); g.add(k); return k; },
  ring: (x, y, z, ry = Math.PI / 2) => { const k = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 6, 16), M(0xf0581e)); k.position.set(x, y, z); k.rotation.y = ry; g.add(k); return k; },
});
// a guard rail along points [x, z] at deck height y(k): stanchions and two bars
export function rail(g, pts, y, h, m, bars = 2, r = 0.025) {
  const K = kit(g), at = typeof y === 'function' ? y : () => y;
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i], b = at(z); K.rod([x, b, z], [x, b + h, z], r, m);
    if (i) { const [u, v] = pts[i - 1], c = at(v); for (let k = 1; k <= bars; k++) K.rod([u, c + h * k / bars, v], [x, b + h * k / bars, z], r, m); }
  }
}
export const run = (x, z0, z1, n) => Array.from({ length: n + 1 }, (_, i) => [x, z0 + (z1 - z0) * i / n]);
function finish(g, wm, { B, L, helm, mast, side, stern, wakes }) {
  lamp(g, 0xfff2d6, ...mast, wm, 0.1); lamp(g, 0xff3b2e, -side[0], side[1], side[2], wm, 0.09); lamp(g, 0x3dff7a, side[0], side[1], side[2], wm, 0.09);
  g.userData.helm = helm;
  g.userData.lights = { mast, port: [-side[0], side[1], side[2]], stbd: side, stern: stern || [0, 1.5, L / 2] };
  g.userData.wake = [wakeOf(B, L)]; g.add(g.userData.wake[0]);
  return g;
}
// a hull's paint changed by place, after it's lofted: f(x, y, z) → a colour, or null to leave it
export function repaint(h, f) {
  const p = h.geometry.attributes.position, c = h.geometry.attributes.color, C = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i)); if (k != null) { C.set(k); c.setXYZ(i, C.r, C.g, C.b); } }
}
// one of the crew, seated or standing: RNLI yellow and a white helmet
function person(g, x, y, z, { coat = 0xf2c21c, legs = 0xf2c21c, hat = 0xf4f4f1, h = 1 } = {}) {
  const K = kit(g); K.can(0.2, 0.62 * h, x, y + 0.85 * h, z, M(coat), 'y'); K.can(0.17, 0.6 * h, x, y + 0.3 * h, z, M(legs), 'y');
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), M(hat)); hd.position.set(x, y + 1.32 * h, z); g.add(hd);
  for (const s of [-1, 1]) K.rod([x + s * 0.2, y + 1.08 * h, z], [x + s * 0.22, y + 0.85 * h, z - 0.32], 0.06, M(coat));
  K.box(0.44, 0.34, 0.3, x, y + 0.92 * h, z, M(0xc8312b));   // (a lifejacket)
}

// ── Uber Boat by Thames Clippers ──
export function clipperModel(F, wm = []) {
  const L = F.length_m || 38, B = Math.max(7.6, Math.min(9.4, F.beam_m || 8.4)), half = L / 2, b2 = B / 2, g = new THREE.Group(), K = kit(g);
  const BLK = 0x15171a, WHT = 0xf3f4f3, TEAL = 0x3db7cf, ORG = 0xee5a24, GRN = 0x4b8f78, Z = t => -half + t * L;
  const split = Z(0.56);   // white forward, black aft, on a slant
  const SH = 2.0, sheer = u => SH + 0.75 * sm((u - 0.72) / 0.28), hb = B * 0.27;
  for (const sx of [-1, 1]) {
    const h = loftHull({ L, B: hb, T: 1.1, sheer, runU: 0.08, rake: 0.045, forefoot: 0.06, transomRake: 0.004, uw: 0.6, wlTip: 0.03, wlAft: 0.95, ud: 0.7, dkTip: 0.12, dkPow: 2.2, dkAft: 0.97, flareP: () => 1.1, bilgeN: () => 2.4, stemFace: true,
      bands: [[() => 0.12, 0x23262a, 2], [() => 0.3, 0xd2342a, 1], [u => sheer(u) - 0.02, WHT, 6], [u => sheer(u), WHT, 1]] });
    repaint(h.mesh, (x, y, z) => y > 0.31 && z > split - (y - 1) * 0.9 ? BLK : null);
    h.mesh.position.x = sx * (b2 - hb / 2); g.add(h.mesh);
    K.box(hb * 0.94, 0.08, 1.5, sx * (b2 - hb / 2), 1.15, half - 0.55, M(TEAL)); // the blue transom platforms
    K.box(hb * 0.96, 0.9, 0.1, sx * (b2 - hb / 2), 1.55, half + 0.03, M(ORG));
  }
  // the bridging structure, its front edge between the bows; the foredeck, dark non-slip
  K.box(B - 0.5, 0.7, L * 0.7, 0, SH - 0.4, 0.1 * L, M(BLK)); K.box(B - hb, 0.55, 2.5, 0, SH - 0.32, Z(0.17), M(WHT));
  K.box(B - 0.9, 0.05, L * 0.2, 0, SH + 0.02, Z(0.17), M(0x35393c)); K.box(B - 0.5, 0.05, L * 0.12, 0, SH + 0.02, Z(0.94), M(0x3a3e41));
  // the cabin and her topsides as one long side: the dark window band over the name
  const f0 = Z(0.235), a1 = Z(0.89), RF = 4.75, wS = b2 + 0.2, wR = b2 - 0.3;
  const edge = y => split - (y - 1) * 0.9;   // (the slant the hull's paint follows too)
  const name = p => { p.text('Uber', split - (p.sd < 0 ? 7.1 : 4.1), 2.02, 0.92, '#15171a', { align: 'center' }); p.text('Boat', split - (p.sd < 0 ? 4.1 : 7.1), 2.02, 0.92, '#15171a', { weight: 'normal' }); };
  shell(g, wm, { ppm: 34, crown: 0.05, st: [[f0, 0.9, 2.2, wS, wS], [f0 + 2.6, 0.9, RF - 0.2, wS, wR + 0.05], [f0 + 5, 0.9, RF, wS, wR], [a1 - 2, 0.9, RF - 0.05, wS, wR], [a1, 0.9, RF - 0.5, wS, wR + 0.05]],
    side: p => {
      p.rect(f0, a1, 0, 5, '#f3f4f3'); p.poly([[edge(0.9), 0.9], [a1, 0.9], [a1, 5], [edge(5), 5]], '#15171a');
      p.glass([[f0 + 2.8, 2.75], [a1 - 0.9, 2.75], [a1 - 0.9, 4.05], [f0 + 2.8, 4.05]]);
      for (let z = f0 + 3.6; z < a1 - 1.4; z += 1.65) p.rect(z, z + 0.09, 2.75, 4.05, z < edge(3.4) ? '#2c343b' : '#15171a');
      name(p); p.text('by thames clippers', split + 4.6, 1.95, 0.4, '#f3f4f3'); p.text(F.vessel || '', a1 - 3.2, 2.35, 0.24, '#f3f4f3');
      p.rect(f0, a1, 0.9, 0.98, '#8b9094');
    },
    top: p => {
      p.rect(-9, 9, -99, 99, '#1b1e21'); p.rect(-9, 9, f0, Z(0.42), '#e9ebea'); p.rect(-1.9, 1.9, Z(0.33), Z(0.42), '#1b1e21');
      for (const s of [-1, 1]) p.poly([[s * wR, Z(0.4)], [s * (wR - 1), Z(0.4)], [s * (wR - 0.45), Z(0.66)], [s * wR, Z(0.7)]], '#e9ebea');
      p.glass([[-wS, f0 + 0.15], [wS, f0 + 0.15], [wR - 0.1, f0 + 2.5], [-wR + 0.1, f0 + 2.5]]); for (const x of [-2.4, -0.8, 0.8, 2.4]) p.rect(x - 0.05, x + 0.05, f0, f0 + 2.6, '#e9ebea');
      p.rect(-1.1, 1.1, Z(0.72), Z(0.72) + 2.2, '#3db79f');
      for (const s of [-1, 1]) for (let z = Z(0.6); z < a1 - 2; z += 3.4) p.rect(s * 2.4 - 0.5, s * 2.4 + 0.5, z, z + 1, '#33383c');
    },
    back: p => { p.rect(-9, 9, 0, 9, '#15171a'); p.glass([-2.6, 2.6, 2.3, 4.0]); p.rect(-0.05, 0.05, 2.3, 4, '#15171a'); } });
  // the white wings: each side's roof line carried down to the bow, a long triangle of glass and green in it
  for (const sx of [-1, 1]) {
    const x = sx * (b2 - 0.1), wing = new THREE.Shape([[Z(0.03), 2.45], [Z(0.17), 3.35], [f0 + 2.7, RF - 0.12], [f0 + 2.7, 2.0], [Z(0.035), 2.05]].map(q => new THREE.Vector2(...q)));
    wing.holes.push(new THREE.Path([[Z(0.13), 2.72], [Z(0.18), 3.05], [f0 + 1.7, 4.0], [f0 + 0.9, 2.72]].map(q => new THREE.Vector2(...q))));
    const w = new THREE.Mesh(new THREE.ExtrudeGeometry(wing, { depth: 0.12, bevelEnabled: false }), M(WHT)); w.rotation.y = -Math.PI / 2; w.position.x = x + 0.06; g.add(w);
    const tri = new THREE.Shape([[Z(0.06), 2.3], [Z(0.12), 2.62], [Z(0.25), 2.62], [Z(0.22), 2.2]].map(q => new THREE.Vector2(...q)));
    const t = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.02, bevelEnabled: false }), M(GRN)); t.rotation.y = -Math.PI / 2; t.position.x = sx * (b2 + 0.02) + (sx > 0 ? 0 : 0.0); g.add(t);
    K.can(0.32, 1.1, sx * 2.6, SH + 0.45, Z(0.19), M(ORG)); K.can(0.32, 1.1, sx * 2.6, SH + 0.45, Z(0.93), M(ORG)); K.can(0.32, 1.1, sx * 2.6, SH + 1.0, Z(0.93), M(ORG));
    rail(g, run(sx * (b2 - 0.25), a1 + 0.1, half - 0.4, 3), SH, 1.05, M(0xd6dadc)); 
    // (engine exhausts and the after casing sloping down)
    const af = new THREE.Shape([[a1 - 0.3, SH], [a1 - 0.3, RF - 0.5], [a1 + 1.9, SH + 1.0], [a1 + 2.6, SH]].map(q => new THREE.Vector2(...q))), am = new THREE.Mesh(new THREE.ExtrudeGeometry(af, { depth: 0.1, bevelEnabled: false }), M(BLK)); am.rotation.y = -Math.PI / 2; am.position.x = x + 0.05; g.add(am);
  }
  rail(g, run(0, 0, 0, 1).map((_, i) => [(i ? 1 : -1) * (b2 - 1.4), Z(0.075)]), SH + 0.2, 0.95, M(0xd6dadc));
  // the wheelhouse on the roof, black, glazed all round, with her mast and radar
  const w0 = Z(0.36), U = RF - 0.05;
  const wst = [[w0, U, U + 0.35, 1.6, 1.5], [w0 + 1.2, U, U + 1.85, 2.0, 1.7], [w0 + 1.8, U, U + 1.95, 2.05, 1.7], [w0 + 4.2, U, U + 1.9, 2.0, 1.65], [w0 + 6.6, U, U + 0.5, 1.7, 1.5]];
  shell(g, wm, { ppm: 40, st: wst, crown: 0.06, back: 0x15171a, front: 0xf3f4f3,
    side: p => { p.rect(-99, 99, 0, 99, '#15171a'); p.glass([[w0 + 0.7, U + 0.75], [w0 + 4.1, U + 0.75], [w0 + 4.1, U + 1.6], [w0 + 1.25, U + 1.6]]); for (const d of [1.7, 2.9]) p.rect(w0 + d, w0 + d + 0.09, U + 0.7, U + 1.7, '#15171a'); },
    top: p => { p.rect(-9, 9, -99, 99, '#22262a'); p.glass([[-1.5, w0 + 0.1], [1.5, w0 + 0.1], [1.6, w0 + 1.15], [-1.6, w0 + 1.15]]); for (const x of [-0.55, 0.55]) p.rect(x - 0.05, x + 0.05, w0, w0 + 1.2, '#15171a'); p.rect(-0.9, 0.9, w0 + 2, w0 + 3.6, '#e9ebea'); } });
  const mz = w0 + 4, mt = M(0x2a2d31); K.rod([-0.9, U + 1.9, mz], [-0.5, U + 3, mz + 0.3], 0.06, mt); K.rod([0.9, U + 1.9, mz], [0.5, U + 3, mz + 0.3], 0.06, mt); K.box(1.7, 0.08, 0.3, 0, U + 3, mz + 0.3, mt); K.box(1.5, 0.12, 0.2, 0, U + 3.2, mz + 0.3, M(0xf0f1f0), 0.4); K.rod([0, U + 3, mz + 0.4], [0, U + 4.3, mz + 0.4], 0.04, mt); for (const x of [-0.8, 0.8]) K.rod([x, U + 3, mz + 0.4], [x, U + 4.8, mz + 0.5], 0.015, M(0xe8e8e8));
  return finish(g, wm, { B, L, helm: [0, U + 1.45, w0 + 1.6], mast: [0, U + 4.35, mz + 0.4], side: [2.05, U + 0.6, w0 + 1.6], stern: [0, SH + 1, half] });
}

// ── The Orbit Clipper: the cross-river ferry between Canary Wharf and Rotherhithe, the same at both ends ──
export function orbitModel(F, wm = []) {
  const L = F.length_m || 25, B = F.beam_m || 10, half = L / 2, b2 = B / 2, g = new THREE.Group(), K = kit(g), RF = 4.6;
  for (const sx of [-1, 1]) shell(g, wm, { x0: sx * (b2 - 1.25), ppm: 24, crown: 0, top: 0x3a3e41, front: 0xf3f4f3, back: 0xf3f4f3,
    st: [[-half, 0.5, 1.95, 0.1, 0.55], [-half + 2.5, -0.6, 1.8, 0.75, 1.1], [-half + 5, -0.7, 1.75, 1.15, 1.25], [half - 5, -0.7, 1.75, 1.15, 1.25], [half - 2.5, -0.6, 1.8, 0.75, 1.1], [half, 0.5, 1.95, 0.1, 0.55]],
    side: p => { p.rect(-99, 99, -9, 9, '#f3f4f3'); p.rect(-99, 99, -9, 0.15, '#23262a'); p.rect(-99, 99, 0.15, 0.3, '#d2342a'); } });
  K.box(B - 1.2, 0.5, L * 0.88, 0, 1.55, 0, M(0x3a3e41));
  const e = half - 1.6;
  shell(g, wm, { ppm: 40, crown: 0.07, st: [[-e, 0.75, 2.1, b2 + 0.16, b2 + 0.12], [-e + 3.4, 0.75, RF - 0.55, b2 + 0.26, b2 - 0.4], [-3, 0.75, RF, b2 + 0.26, b2 - 0.5], [3, 0.75, RF, b2 + 0.26, b2 - 0.5], [e - 3.4, 0.75, RF - 0.55, b2 + 0.26, b2 - 0.4], [e, 0.75, 2.1, b2 + 0.16, b2 + 0.12]],
    side: p => {
      p.rect(-99, 99, 0, 9, '#1c2126'); p.rect(-99, 99, 0, 2.05, '#f3f4f3'); p.rect(-99, 99, 0.75, 0.86, '#d2342a');
      p.glass([[-e + 2.4, 2.35], [e - 2.4, 2.35], [e - 4, 3.6], [-e + 4, 3.6]]); for (let z = -e + 4.2; z < e - 4; z += 1.6) p.rect(z, z + 0.08, 2.3, 3.7, '#1c2126');
      for (const s of [-1, 1]) p.poly([[s * (e - 0.5), 2.1], [s * (e - 3.2), 2.1], [s * (e - 3.9), 3.9], [s * (e - 3.3), 3.9]], '#2fae97');
      const d = p.sd < 0 ? -1 : 1; p.text('Uber', d * 6.6, 1.45, 0.78, '#15171a'); p.text('Boat', d * 3.9, 1.45, 0.78, '#15171a', { weight: 'normal' }); p.text('by thames clippers', -d * 5, 1.42, 0.36, '#15171a'); p.text(F.vessel || 'Orbit Clipper', 0, 4.1, 0.22, '#f3f4f3');
    },
    top: p => { p.rect(-9, 9, -99, 99, '#20252a'); for (const s of [-1, 1]) { p.glass([[-b2 + 0.6, s * (e - 0.4)], [b2 - 0.6, s * (e - 0.4)], [b2 - 1.1, s * (e - 3)], [-b2 + 1.1, s * (e - 3)]]); p.rect(-3, 3, s * (e - 4.6) - 0.7, s * (e - 4.6) + 0.7, '#2fae97'); for (const x of [-2.6, 0, 2.6]) p.rect(x - 0.06, x + 0.06, s * e - 3.2, s * e + 3.2, '#20252a'); } } });
  const org = M(0xee5a24), rl = M(0xe4e7e8);
  for (const s of [-1, 1]) for (const sx of [-1, 1]) { K.box(0.9, 0.9, 0.9, sx * (b2 - 0.8), 2.4, s * (e + 0.4), org); K.rod([sx * (b2 - 0.15), 1.9, s * (half - 0.5)], [sx * (b2 - 0.35), 3.7, s * (e - 2.6)], 0.09, rl); rail(g, [[sx * (b2 - 0.2), s * (half - 0.4)], [sx * 1.5, s * (half - 0.4)]], 1.9, 1.0, rl); }
  const U = RF + 0.2;
  shell(g, wm, { ppm: 44, crown: 0.1, st: [[-1.9, U, U + 1.0, 1.4, 1.5], [-1.3, U, U + 1.75, 1.6, 1.8], [1.3, U, U + 1.75, 1.6, 1.8], [1.9, U, U + 1.0, 1.4, 1.5]], front: 0xf3f4f3, back: 0xf3f4f3,
    side: p => { p.rect(-9, 9, 0, 99, '#f3f4f3'); p.glass([[-1.75, U + 0.6], [1.75, U + 0.6], [1.35, U + 1.5], [-1.35, U + 1.5]]); p.rect(-0.05, 0.05, U, U + 2, '#f3f4f3'); },
    top: p => { p.rect(-9, 9, -9, 9, '#f3f4f3'); for (const s of [-1, 1]) p.glass([-1.3, 1.3, s * 1.75, s * 1.35]); } });
  for (const [x, z] of [[-0.6, -0.5], [0.6, -0.5], [0, 0.6]]) K.rod([x, U + 1.9, z], [0, U + 4.6, 0], 0.05, rl); K.box(1.4, 0.1, 0.2, 0, U + 3.4, 0, rl, 0.5);
  return finish(g, wm, { B, L, helm: [0, U + 1.2, -1.1], mast: [0, U + 4.7, 0], side: [1.9, U + 0.5, -0.6], stern: [0, 2.4, half] });
}

// ── The RNLI's E class: an open, water-jet rescue boat, orange, a black fender collar round her, crew of three or four ──
export function rnliModel(F, wm = []) {
  const L = 10.3, B = 2.95, half = L / 2, g = new THREE.Group(), K = kit(g), ORG = 0xee6a1a, org = M(ORG), blk = M(0x1b1d20), grey = M(0x6b7074);
  const sheer = u => 0.95 + 0.62 * Math.max(0, (u - 0.4) / 0.6) ** 1.9;
  const h = loftHull({ L, B, T: 0.55, sheer, runU: 0.05, rake: 0.13, forefoot: 0.3, transomRake: 0.0, uw: 0.45, wlTip: 0.02, wlAft: 0.92, ud: 0.5, dkTip: 0.1, dkPow: 2.3, dkAft: 0.97, flareP: u => 0.9 + 0.5 * sm((u - 0.5) / 0.4), bilgeN: u => 1.5, stemFace: true,
    bands: [[() => 0.1, 0xc9331f, 3], [u => sheer(u), ORG, 5]] });
  g.add(h.mesh); g.add(h.deck(0, u => sheer(u) - 0.22, 0x7d8387, 0.93, 0.01));
  // the collar: a fat black D-section tube at the sheer, with orange patches along it, meeting at the stem
  const cx = (u, sd) => new THREE.Vector3(sd * (h.half(u, sheer(u)) + 0.08), sheer(u) - 0.02, h.z(u, sheer(u)) + (u > 0.95 ? 0.02 : 0));
  const pts = []; for (let k = 0; k <= 30; k++) pts.push(cx(0.01 + 0.985 * k / 30, -1)); for (let k = 30; k >= 0; k--) pts.push(cx(0.01 + 0.985 * k / 30, 1));
  const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.2, 10, false), tm = new THREE.Mesh(tube, M(0xffffff, { vertexColors: true }));
  { const n = tube.attributes.position.count, col = new Float32Array(n * 3), A = new THREE.Color(0x1f2124), O = new THREE.Color(ORG); for (let i = 0; i < n; i++) { const ring = Math.floor(i / 11), top = Math.sin((i % 11) / 10 * Math.PI * 2), y = tube.attributes.normal.getY(i), c = y > 0.35 && (ring % 9) < 5 ? O : A; col.set([c.r, c.g, c.b], i * 3); } tube.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
  g.add(tm);
  const D = 0.76;   // the deck
  // the console: a tall orange box forward of the seats, RNLI on its faces, windscreen on top; the foredeck locker
  shell(g, wm, { ppm: 90, crown: 0.05, st: [[-1.75, D, D + 0.95, 0.68, 0.6], [-1.35, D, D + 1.32, 0.72, 0.62], [-0.55, D, D + 1.32, 0.72, 0.62], [-0.3, D, D + 0.95, 0.72, 0.66]],
    side: p => { p.rect(-9, 9, 0, 9, '#ee6a1a'); p.text('RNLI', -1.02, D + 0.82, 0.24, '#14306b'); p.rect(-1.6, -0.45, D + 0.4, D + 0.43, '#b84c10'); p.rect(-1.7, -0.3, D, D + 0.08, '#8e3c0e'); },
    top: p => { p.rect(-9, 9, -9, 9, '#ee6a1a'); p.rect(-0.5, 0.5, -0.55, -0.3, '#22262a'); }, front: p => { p.rect(-9, 9, 0, 9, '#ee6a1a'); p.text('RNLI', 0, D + 0.74, 0.22, '#14306b'); }, back: 0x22262a });
  const ws = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 0.03), M(0x9fb6c4, { transparent: true, opacity: 0.5 })); ws.position.set(0, D + 1.52, -1.1); ws.rotation.x = 0.35; g.add(ws);
  shell(g, wm, { ppm: 60, crown: 0.06, st: [[-3.3, D + 0.12, D + 0.35, 0.42, 0.34], [-2.9, D, D + 0.5, 0.5, 0.42], [-1.8, D, D + 0.52, 0.52, 0.45]], side: p => { p.rect(-9, 9, 0, 9, '#ee6a1a'); }, top: p => { p.rect(-9, 9, -9, 9, '#ee6a1a'); for (const x of [-0.2, 0, 0.2]) p.rect(x - 0.03, x + 0.03, -3.2, -1.9, '#c2500f'); }, front: 0xee6a1a, back: 0xee6a1a });
  // the crew's seats, a pod down the middle, and the crew when she's under way
  for (const [x, z] of [[-0.4, 0.2], [0.4, 0.2], [-0.4, 1.15], [0.4, 1.15]]) { K.box(0.42, 0.55, 0.5, x, D + 0.28, z, org); K.box(0.44, 0.12, 0.52, x, D + 0.6, z, blk); K.box(0.42, 0.5, 0.1, x, D + 0.88, z + 0.24, blk); }
  const crew = new THREE.Group(); for (const [x, z] of [[-0.4, 0.12], [0.4, 0.12], [0.4, 1.07]]) person(crew, x, D + 0.32, z, { legs: 0x1f2a44 }); g.add(crew); g.userData.crew = crew;
  // the roll bar and its aerials, blue light, radar and lamps; the engine box aft, RNLI on the after deck
  const az = 2.0; for (const s of [-1, 1]) { K.rod([s * 0.95, D, az + 0.35], [s * 0.72, D + 2.0, az], 0.06, blk); K.rod([s * 0.95, D, az - 0.6], [s * 0.76, D + 1.6, az - 0.05], 0.045, blk); }
  K.box(1.6, 0.1, 0.4, 0, D + 2.02, az, blk); K.can(0.3, 0.2, 0, D + 2.25, az, M(0xf0f1f0), 'y'); K.box(0.16, 0.16, 0.16, -0.62, D + 2.17, az, M(0x1f52d6)); K.box(0.16, 0.16, 0.16, 0.62, D + 2.17, az, M(0x1f52d6)); K.rod([0, D + 2.3, az + 0.15], [0, D + 3.1, az + 0.15], 0.03, blk); for (const s of [-1, 1]) K.rod([s * 0.7, D + 2.05, az], [s * 0.78, D + 4.0, az + 0.3], 0.012, M(0xe8e8e8));
  for (const s of [-1, 1]) K.box(0.2, 0.14, 0.1, s * 0.35, D + 2.15, az - 0.22, M(0xfff6dd));
  shell(g, wm, { ppm: 80, crown: 0.01, st: [[2.35, D - 0.05, D + 0.28, 1.0, 0.95], [4.55, D - 0.05, D + 0.24, 1.0, 0.95]], side: p => p.rect(-9, 9, 0, 9, '#ee6a1a'), front: 0xee6a1a, back: 0xee6a1a, top: p => { p.rect(-9, 9, -9, 9, '#ee6a1a'); p.rect(-0.8, 0.8, 2.5, 4.4, '#8a8f92'); p.text('RNLI', 0, 3.45, 0.42, '#ee6a1a'); } });
  K.box(1.9, 0.12, 0.45, 0, 0.42, half + 0.18, grey);   // the platform over the jets
  h.mesh.updateMatrixWorld();
  for (const s of [-1, 1]) { const m = painter(1.7, 0.36, 90, a => a, b => 0.36 - b, p => p.text('LIFEBOAT', 0.85, 0.18, 0.24, '#f7f7f5')); m.transparent = true; const u = 0.42, pl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.32), m); pl.position.set(s * (h.half(u, 0.5) + 0.03), 0.5, h.z(u, 0.5)); pl.rotation.y = s * Math.PI / 2; g.add(pl); }
  return finish(g, wm, { B: B + 0.5, L, helm: [-0.4, D + 1.75, 0.1], mast: [0, D + 3.15, az + 0.15], side: [0.85, D + 1.85, az - 0.05], stern: [0, 1.2, half] });
}

// ── The Woolwich Ferry: white and TfL blue, a car deck right through her, her wheelhouse on a bridge over the middle ──
export function woolwichModel(F, wm = []) {
  const L = F.length_m > 40 ? F.length_m : 62, B = Math.max(16, Math.min(19.5, F.beam_m || 18.7)), half = L / 2, b2 = B / 2, g = new THREE.Group(), K = kit(g), WHT = 0xf3f4f3, BLU = '#1b3fa0', wht = M(WHT);
  const D = 2.6, nm = F.vessel || '';
  // the hull: its ends narrowing to the ramps; blue, a white line, a dark boot-top
  shell(g, wm, { ppm: 18, crown: 0, st: [[-half, 1.3, D + 0.1, b2 * 0.6, b2 * 0.66], [-half + 5, -0.8, D, b2 * 0.82, b2 * 0.92], [-half + 11, -1.6, D, b2 * 0.97, b2], [half - 11, -1.6, D, b2 * 0.97, b2], [half - 5, -0.8, D, b2 * 0.82, b2 * 0.92], [half, 1.3, D + 0.1, b2 * 0.6, b2 * 0.66]],
    side: p => { p.rect(-99, 99, -9, 9, BLU); p.rect(-99, 99, -9, 0.2, '#20242a'); p.rect(-99, 99, 0.2, 0.36, '#f3f4f3'); p.rect(-99, 99, 2.3, 9, '#f3f4f3'); p.text(nm, 0, 1.55, 0.62, '#f3f4f3'); }, front: 0x1b3fa0, back: 0x1b3fa0,
    top: p => { p.rect(-99, 99, -99, 99, '#4d5553'); for (const x of [-4.6, -1.55, 1.55, 4.6]) p.rect(x - 0.07, x + 0.07, -half + 3, half - 3, '#e6e2c8'); } });
  for (const s of [-1, 1]) { const r = K.box(b2 * 1.15, 0.25, 2.2, 0, D + 0.3, s * (half + 0.7), M(0x565d5c)); r.rotation.x = s * -0.3; K.box(b2 * 1.16, 0.22, 0.22, 0, D + 0.68, s * (half + 1.75), M(0xe8b91e)); }
  // the casings down each side, their tops sloping away to the ends; the saloon's windows; FERRY on its orange board
  const cw = 1.75, S1 = D + 2.9, S2 = D + 5.4;
  for (const sx of [-1, 1]) {
    shell(g, wm, { x0: sx * (b2 - cw), ppm: 26, crown: 0, top: 0xc9cdce, front: WHT, back: WHT, st: [[-half + 6.5, D, D + 1.2, cw * 0.8, cw * 0.8], [-half + 10, D, D + 1.6, cw, cw], [-half + 15.5, D, S1, cw, cw], [-half + 19, D, S2, cw, cw], [half - 19, D, S2, cw, cw], [half - 15.5, D, S1, cw, cw], [half - 10, D, D + 1.6, cw, cw], [half - 6.5, D, D + 1.2, cw * 0.8, cw * 0.8]],
      side: p => {
        const z1 = half - 19; p.rect(-99, 99, 0, 99, '#f3f4f3'); p.rect(-99, 99, D, D + 0.25, '#c8cdd0');
        for (let z = -z1 + 0.8; z < z1 - 1.2; z += 1.9) p.glass([z, z + 1.35, S1 + 0.85, S1 + 1.95]);
        for (let z = -z1 - 1.5; z < z1 + 1; z += 3.1) if (Math.abs(z + 0.6) > 3.4) p.glass([z, z + 1.0, D + 1.1, D + 2.0]);
        for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.rect(s * (half - 13.5 + 0 - k * 1.7) - 0.45, s * (half - 13.5 - k * 1.7) + 0.45, D + 0.6, D + 1.1 + k * 0.35, '#aab4bb');
        p.rect(-2.6, 2.6, D + 0.7, D + 2.1, '#f07a1c'); p.text('FERRY', 0, D + 1.4, 0.8, '#1a1a1a'); p.rect(-99, 99, S1 + 0.1, S1 + 0.25, '#c8cdd0');
        p.rect(z1 - 4.4, z1 - 2.6, S1 - 1.5, S1 - 0.2, BLU); p.rect(-z1 + 2.6, -z1 + 4.4, S1 - 1.5, S1 - 0.2, BLU);
      } });
    // white lattice struts from the casing's shoulder down to each end
    for (const s of [-1, 1]) { const x = sx * (b2 - cw); K.rod([x, S2, s * (half - 19)], [x, D + 1.2, s * (half - 3.5)], 0.16, wht); K.rod([x, D + 1.2, s * (half - 3.5)], [x, D, s * (half - 3.5)], 0.14, wht); K.rod([x, S1 + 0.3, s * (half - 14.5)], [x, D + 1.4, s * (half - 14.5)], 0.1, wht); K.rod([x, D + 2.9, s * (half - 10)], [x, D + 1, s * (half - 10)], 0.1, wht);
      K.box(1.4, 0.6, 1.4, x, D + 1.8, s * (half - 8.5), M(0xee5a24)); }
    rail(g, run(sx * (b2 - 0.2), -half + 19.5, half - 19.5, 9), S2, 1.0, M(0xe4e7e8)); rail(g, run(sx * (b2 - cw * 1.9), -half + 19.5, half - 19.5, 9), S2, 1.0, M(0xe4e7e8));
  }
  // the bridge over the car deck, the funnels, and the wheelhouse: a glazed ring under a blue-white roof
  K.box(B - 0.6, 0.6, 9, 0, S2 + 0.1, 0, wht); const pH = S2 + 0.4;
  g.add(Object.assign(deckhouse({ W: 6.4, zf: -3.4, za: 3.4, H: 2.4, nF: 3.5, nA: 3.5, roof: 0.5, roofT: 0.2, side: wht, top: wht }), {})); g.children.at(-1).position.y = pH;
  const wh = pH + 2.6, ring = [[-2.6, 1.5], [-1.5, 2.6], [1.5, 2.6], [2.6, 1.5]];
  shell(g, wm, { ppm: 40, crown: 0, st: [[-2.7, wh, wh + 2.3, 1.5, 1.8], [-1.5, wh, wh + 2.3, 2.5, 2.8], [1.5, wh, wh + 2.3, 2.5, 2.8], [2.7, wh, wh + 2.3, 1.5, 1.8]], top: WHT,
    side: p => { p.rect(-9, 9, 0, 99, BLU); p.glass([-9, 9, wh + 0.8, wh + 1.95]); for (const z of [-1.5, 0, 1.5]) p.rect(z - 0.06, z + 0.06, wh, wh + 3, '#f3f4f3'); }, ...Object.fromEntries(['front', 'back'].map(k => [k, p => { p.rect(-9, 9, 0, 99, BLU); p.glass([-9, 9, wh + 0.8, wh + 1.95]); p.rect(-0.05, 0.05, wh, wh + 3, '#f3f4f3'); }])) });
  { const r = deckhouse({ W: 6.4, zf: -3.3, za: 3.3, H: 0.2, nF: 3, nA: 3, roof: 0.1, roofT: 0.1, side: wht, top: M(0xdfe3e4) }); r.position.y = wh + 2.3; g.add(r); }
  const mt = wh + 2.6; for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [0, 0.9]]) K.rod([x, mt, z], [0, mt + 4.4, 0], 0.08, wht); K.box(2.2, 0.16, 0.3, 0, mt + 2.6, -0.3, wht, 0.5); K.box(2.6, 0.08, 0.08, 0, mt + 3.4, 0, wht);
  for (const s of [-1, 1]) { K.can(0.45, 2.6, s * (b2 - cw), S2 + 1.4, s * 9.5, M(0x1b3fa0), 'y'); K.rod([-s * (b2 - 0.9), D, s * (half - 6)], [-s * (b2 - 0.9), D + 12, s * (half - 6)], 0.16, wht); K.box(1.6, 0.1, 0.1, -s * (b2 - 0.9), D + 10.4, s * (half - 6), wht); lamp(g, 0xfff2d6, -s * (b2 - 0.9), D + 12.1, s * (half - 6), wm, 0.16); }
  return finish(g, wm, { B, L, helm: [0, wh + 1.5, -1.4], mast: [0, mt + 4.5, 0], side: [b2 - 0.2, S2 + 1.2, -4], stern: [0, D + 1, half] });
}

// ── The launches: the Met's Targas, the PLA's harbour launches, and plain ones ──
export const LAUNCH = {
  police: { hull: 0x17295c, line: 0xf3f4f3, cabin: '#f3f4f3', roof: 0xf3f4f3, chk: ['#f4d21f', '#1f4fb4'], text: 'POLICE', textCol: '#f7f7f5', blue: true, arch: true },
  pla: { hull: 0x1a2f55, line: 0xf3f4f3, cabin: '#f3f4f3', roof: 0xf3f4f3, sign: ['PORT OF LONDON AUTHORITY', '#1d4c9c'], blue: true, arch: true },
  plain: { hull: 0x1f3048, line: 0xe9e7df, cabin: '#f1efe8', roof: 0xf1efe8 },
  white: { hull: 0xeeeeea, line: 0x27476f, cabin: '#f3f4f3', roof: 0xf3f4f3 },
  green: { hull: 0x1f4a3a, line: 0xe9e7df, cabin: '#f1efe8', roof: 0xe6e2d6 },
};
export function cabinLaunch(F, liv = LAUNCH.plain, wm = []) {
  const L = Math.max(8, Math.min(18, F.length_m || 10.6)), B = Math.max(2.9, Math.min(5.2, F.beam_m || L * 0.31)), half = L / 2, s = Math.min(1.18, 0.8 + L * 0.02), g = new THREE.Group(), K = kit(g);
  const sheer = u => (1.02 + 0.6 * Math.max(0, (u - 0.25) / 0.75) ** 1.7) * s;
  const h = loftHull({ L, B, T: 0.75, sheer, runU: 0.06, rake: 0.1, forefoot: 0.28, transomRake: 0.005, uw: 0.5, wlTip: 0.02, wlAft: 0.92, ud: 0.56, dkTip: 0.07, dkPow: 2.2, dkAft: 0.95, flareP: u => 1 + 0.9 * sm((u - 0.5) / 0.4), bilgeN: () => 1.7,
    bands: [[() => 0.12, 0x7a2520, 2], [() => 0.2, liv.line, 1], [u => sheer(u) - 0.2, liv.hull, 5], [u => sheer(u) - 0.13, liv.line, 1], [u => sheer(u), liv.hull, 1]] });
  g.add(h.mesh, h.deck(0, u => sheer(u) - 0.05, 0xb9bdb8, 0.985, 0.05), h.strake(u => sheer(u), 0.07, 0x24272b, 0.01, 0.97, 0.03));
  const Z = t => -half + t * L, D = 0.98 * s, w = B / 2 - 0.42;
  // the trunk forward, then the wheelhouse, its screen leaning out over it as a Targa's does, walk-round decks each side
  const c0 = Z(0.2), c1 = Z(0.36), c2 = Z(0.72), T = D + 0.95 * s, R = D + 2.12 * s;
  shell(g, wm, { ppm: 70, crown: 0.07, st: [[c0, D + 0.35, D + 0.62, w * 0.45, w * 0.36], [c0 + 0.7, D + 0.1, D + 0.85, w * 0.72, w * 0.6], [c1 + 0.5, D, T, w * 0.98, w * 0.88]], front: p => p.rect(-9, 9, 0, 9, liv.cabin),
    side: p => { p.rect(-99, 99, 0, 9, liv.cabin); p.glass([c0 + 1.0, c1 - 0.1, D + 0.4, D + 0.68]); }, top: p => { p.rect(-9, 9, -99, 99, liv.cabin); p.glass([-0.28, 0.28, c0 + 0.8, c0 + 1.35]); } });
  const y0 = T - 0.02, y1 = R - 0.18;
  shell(g, wm, { ppm: 80, crown: 0.05, st: [[c1, D, R, w, w * 0.9], [c2, D, R, w, w * 0.9]],
    side: p => {
      p.rect(-99, 99, 0, 9, liv.cabin);
      if (liv.chk) { const n = Math.round((c2 - c1) / 0.52), dz = (c2 - c1) / n, dy = (T - D - 0.08) / 2; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) p.rect(c1 + i * dz, c1 + (i + 1) * dz + 0.01, D + 0.04 + j * dy, D + 0.04 + (j + 1) * dy + 0.005, liv.chk[(i + j) % 2]); }
      if (liv.sign) { p.rect(c1 + 1.0, c1 + 2.7, D + 0.12, T - 0.08, liv.sign[1]); const W = liv.sign[0].split(' '); p.text(W.slice(0, -1).join(' '), c1 + 1.85, D + 0.62, 0.17, '#fff', { maxW: 1.5 }); p.text(W.at(-1), c1 + 1.85, D + 0.34, 0.17, '#fff', { maxW: 1.5 }); }
      const e = c2 - c1, dr = c1 + e * 0.42;
      p.glass([[c1 + 0.12, y0 + 0.06], [dr - 0.1, y0 + 0.06], [dr - 0.1, y1], [c1 + 0.12, y1]]); p.glass([dr + 0.08, dr + 0.62, y0 - 0.1, y1]); p.glass([dr + 0.8, c2 - 0.16, y0 + 0.06, y1]);
      p.rect(c1 + (dr - c1) * 0.5, c1 + (dr - c1) * 0.5 + 0.06, y0, y1, liv.cabin);
    },
    front: p => { p.rect(-9, 9, 0, 9, liv.cabin); p.glass([-w * 0.86, w * 0.86, y0 + 0.02, y1]); for (const x of [-0.34, 0.34]) p.rect(x * w - 0.03, x * w + 0.03, y0, y1, liv.cabin); },
    back: p => { p.rect(-9, 9, 0, 9, liv.cabin); p.glass([-w * 0.8, -0.35, y0, y1]); p.glass([0.35, w * 0.8, y0, y1]); p.glass([-0.28, 0.28, y0, y1]); } });
  shell(g, wm, { ppm: 30, crown: 0.06, st: [[c1 - 0.42, R, R + 0.09, w * 0.92, w * 0.9], [c1 + 0.2, R - 0.01, R + 0.11, w * 1.0, w * 0.98], [c2 + 0.35, R - 0.01, R + 0.1, w * 1.0, w * 0.98]], side: p => p.rect(-99, 99, 0, 9, liv.cabin), top: liv.roof, front: liv.roof, back: liv.roof });
  const met = M(0xd4d8da), mz = c1 + (c2 - c1) * 0.72, Y = R + 0.12;
  if (liv.arch) { for (const x of [-1, 1]) K.rod([x * w * 0.72, Y, mz + 0.35], [x * w * 0.42, Y + 1.0, mz], 0.05, met); K.box(w * 1.0, 0.07, 0.24, 0, Y + 1.0, mz, met); K.can(0.27, 0.18, 0, Y + 1.14, mz, M(0xf4f4f1), 'y'); rail(g, [[-w * 0.8, c1 + 0.4], [w * 0.8, c1 + 0.4], [w * 0.8, c2 - 0.1], [-w * 0.8, c2 - 0.1], [-w * 0.8, c1 + 0.4]], Y, 0.35, met, 1, 0.018); }
  else K.rod([0, Y, mz], [0, Y + 1.0, mz], 0.05, met);
  if (liv.blue) for (const x of [-1, 1]) { const m = M(0x1d55e0, { emissive: 0x1d55e0, emissiveIntensity: 0.25 }); K.can(0.11, 0.2, x * w * 0.42, Y + 1.15, mz, m, 'y'); }
  K.rod([0, Y + 1.0, mz], [0, Y + 1.9, mz], 0.025, met); for (const x of [-1, 1]) K.rod([x * w * 0.6, Y, mz + 0.2], [x * w * 0.7, Y + 2.4, mz + 0.5], 0.012, M(0xf4f4f1));
  // rails round the foredeck, the after cockpit, a life ring, the engine box, an ensign
  for (const x of [-1, 1]) { const P = []; for (let k = 0; k <= 7; k++) { const u = 0.5 + 0.47 * k / 7; P.push([x * Math.max(0.05, h.half(u, sheer(u)) - 0.1), h.z(u, sheer(u))]); } rail(g, P, z => sheer(Math.max(0, Math.min(1, (half - z) / L))) - 0.02, 0.62, met, 2, 0.018); rail(g, run(x * (B / 2 - 0.16), c2 + 0.2, half - 0.12, 3), D, 0.72, met, 2, 0.018); K.ring(x * (w + 0.05), D + 0.55, c2 - 0.42).scale.setScalar(0.85); }
  rail(g, [[-B / 2 + 0.18, half - 0.12], [B / 2 - 0.18, half - 0.12]], D, 0.72, met, 2, 0.018); K.box(w * 1.1, 0.42, (half - c2) * 0.45, 0, D + 0.18, (c2 + half) / 2 + 0.1, M(liv.roof)); K.box(B * 0.8, 0.08, 0.5, 0, 0.35, half + 0.22, M(0x55595c));
  K.rod([B * 0.25, D, half - 0.1], [B * 0.25, D + 1.5, half + 0.25], 0.02, met); K.box(0.02, 0.35, 0.55, B * 0.25, D + 1.25, half + 0.5, M(liv.blue ? 0x1a2f6b : 0xb3202c));
  const nm = liv.text || F.vessel;
  if (nm) for (const x of [-1, 1]) { const H = liv.text ? 0.5 : 0.24, W = liv.text ? 2.6 : 2.0, u = liv.text ? 0.5 : 0.74, yy = liv.text ? 0.58 * s : sheer(u) - 0.42; const tilt = Math.atan2(h.half(u, yy + 0.15) - h.half(u, yy - 0.15), 0.3), yaw = Math.atan2(h.half(u + 0.06, yy) - h.half(u - 0.06, yy), 0.12 * L);
    const m = painter(W, H, 110, a => a, b => H - b, p => { p.text(nm, W / 2, H / 2, H * 0.78, liv.textCol || (liv.hull > 0xd00000 ? '#1d2328' : '#f3f4f3'), { maxW: W * 0.96 }); }); m.transparent = true;
    const pv = new THREE.Group(), pl = new THREE.Mesh(new THREE.PlaneGeometry(W, H), m); pv.position.set(x * (h.half(u, yy) + 0.06), yy, h.z(u, yy)); pv.rotation.y = x * (Math.PI / 2 - yaw); pl.rotation.x = tilt; pv.add(pl); g.add(pv); }
  return finish(g, wm, { B, L, helm: [w * 0.35, y1 - 0.25, c1 + 0.9], mast: [0, Y + 1.95, mz], side: [w * 0.95, R - 0.05, c1 + 0.3], stern: [0, D + 0.7, half] });
}

// ── The London Fire Brigade's Tanner and Errington: a long red foredeck, a square bow with a ramp, the wheelhouse aft ──
export function fireboatModel(F, wm = []) {
  const L = F.length_m || 16.2, B = Math.max(4.6, Math.min(5.6, F.beam_m || 5)), half = L / 2, b2 = B / 2, g = new THREE.Group(), K = kit(g), RED = '#c5202a', D = 1.25, Z = t => -half + t * L;
  const chev = (p, z0, z1, y0, y1) => { p.rect(z0, z1, y0, y1, '#f1d11d'); for (let z = z0 - 0.4; z < z1; z += 0.5) p.poly([[Math.max(z0, z), y0], [Math.min(z1, Math.max(z0, z + 0.25)), y0], [Math.min(z1, z + 0.65), y1], [Math.min(z1, Math.max(z0, z + 0.4)), y1]], '#1b1d20'); };
  shell(g, wm, { ppm: 60, crown: 0, inside: 0x8a2028, st: [[-half, 0.35, D + 0.95, b2 * 0.72, b2 * 0.8], [-half + 1.6, -0.4, D + 0.9, b2 * 0.88, b2 * 0.97], [-half + 3.6, -0.6, D + 0.8, b2 * 0.95, b2], [Z(0.62), -0.6, D + 0.75, b2 * 0.96, b2], [half, -0.4, D + 0.7, b2 * 0.94, b2]],
    side: p => { p.rect(-99, 99, -9, 9, RED); p.rect(-99, 99, -9, 0.1, '#1f2226'); p.rect(-99, 99, D + 0.12, D + 0.2, '#8e1219'); chev(p, Z(0.15), Z(0.29), 0.28, 0.72); p.text('FIRE RESCUE', Z(0.475), 0.92, 0.5, '#f7f7f5'); p.text(F.vessel || '', Z(0.86), 0.95, 0.2, '#f7f7f5'); p.text('LFB', Z(0.12), 1.35, 0.36, '#f7f7f5'); },
    front: p => { p.rect(-9, 9, -9, 9, '#1f2226'); p.rect(-1.5, 1.5, 0.75, 2.05, '#c5202a'); p.text('LFB', 0, 1.4, 0.55, '#f7f7f5'); }, back: p => { p.rect(-9, 9, -9, 9, RED); p.text(F.vessel || 'LONDON', 0, 1.1, 0.3, '#f7f7f5'); } });
  K.box(B - 0.3, 0.08, L - 3.8, 0, D, 1.85, M(0x7f8587)); K.box(B * 0.7, 0.08, 3.6, 0, D, -half + 1.85, M(0x7f8587)); K.box(B * 0.7, 1.6, 0.06, 0, D + 0.1, -half + 0.08, M(0x2a2d31));
  { const st = [[-half, b2 * 0.8, D + 0.95], [-half + 1.6, b2 * 0.97, D + 0.9], [-half + 3.6, b2, D + 0.8], [half, b2, D + 0.7]], P = s => st.map(([z, x, y]) => new THREE.Vector3(s * x, y - 0.12, z)), c = new THREE.CatmullRomCurve3([...P(-1).reverse(), ...P(1)], false, 'catmullrom', 0.05); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 90, 0.13, 8), M(0x1b1d20))); }
  // the wheelhouse aft of amidships: red and yellow squares below, grey above, glazed all round
  const c1 = Z(0.52), c2 = Z(0.8), w = b2 - 0.62, T = D + 1.25, R = D + 2.75;
  shell(g, wm, { ppm: 64, crown: 0.05, st: [[c1, D, D + 1.25, w, w - 0.05], [c1 + 0.75, D, R, w, w - 0.3], [c2, D, R, w, w - 0.3], [c2 + 0.3, D, R - 0.5, w, w - 0.24]],
    side: p => { p.rect(-99, 99, 0, 99, '#b9bec1'); const n = 8, dz = (c2 + 0.3 - c1) / n; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) p.rect(c1 + i * dz, c1 + (i + 1) * dz + 0.01, D + 0.1 + j * 0.52, D + 0.63 + j * 0.52, (i + j) % 2 ? '#f1d11d' : RED); p.glass([[c1 + 0.35, T + 0.12], [c1 + 1.5, T + 0.12], [c1 + 1.5, R - 0.22], [c1 + 0.85, R - 0.22]]); p.glass([c1 + 1.65, c1 + 2.35, T - 0.3, R - 0.22]); p.glass([c1 + 2.5, c2 - 0.15, T + 0.12, R - 0.22]); },
    top: p => { p.rect(-9, 9, -99, 99, '#c4c9cb'); p.glass([-w + 0.25, w - 0.25, c1 + 0.08, c1 + 0.7]); for (const x of [-0.5, 0.5]) p.rect(x - 0.05, x + 0.05, c1, c1 + 0.75, '#b9bec1'); }, front: p => { p.rect(-9, 9, 0, 99, RED); }, back: p => { p.rect(-9, 9, 0, 99, '#b9bec1'); p.glass([-0.4, 0.4, D + 0.6, R - 0.6]); } });
  const met = M(0xd4d8da), Y = R + 0.12, mz = c2 - 0.9; for (const x of [-1, 1]) { K.rod([x * 1.1, Y, mz + 0.4], [x * 0.6, Y + 1.2, mz], 0.06, met); K.can(0.12, 0.22, x * 1.1, Y + 0.2, c1 + 1.4, M(0x1d55e0, { emissive: 0x1d55e0, emissiveIntensity: 0.25 }), 'y'); K.rod([x * 1.4, Y, mz], [x * 1.5, Y + 2.6, mz + 0.4], 0.013, M(0xf4f4f1)); }
  K.box(1.5, 0.09, 0.3, 0, Y + 1.2, mz, met); K.box(1.3, 0.12, 0.18, 0, Y + 1.4, mz, M(0xf4f4f1), 0.4); K.rod([0, Y + 1.2, mz], [0, Y + 2.2, mz], 0.03, met);
  // the foredeck: the water monitor on its post, lockers, a fender ball; rails
  K.rod([0, D, Z(0.2)], [0, D + 0.8, Z(0.2)], 0.12, M(0xc5202a)); K.rod([0, D + 0.85, Z(0.2) + 0.2], [0, D + 1.35, Z(0.2) - 0.9], 0.09, M(0xc5202a)); for (const x of [-1, 1]) { K.box(0.7, 0.6, 1.7, x * (b2 - 0.6), D + 0.3, Z(0.36), M(0xc5202a)); rail(g, run(x * (b2 - 0.14), Z(0.24), Z(0.97), 8), D + 0.72, 0.55, met, 2, 0.02); K.ring(x * (w + 0.06), T + 0.0, c2 - 0.1); }
  K.box(1.4, 0.7, 1.1, 0, D + 0.35, Z(0.91), M(0xb9bec1));
  return finish(g, wm, { B, L, helm: [0, R - 0.55, c1 + 1.3], mast: [0, Y + 2.25, mz], side: [w - 0.1, R - 0.05, c1 + 0.9], stern: [0, D + 1, half] });
}

// ── The sightseeing boats: long, low, almost all glass, an open deck above aft of the wheelhouse ──
export const SIGHT = {
  city: { hull: 0x1c3f94, line: 0xf3f4f3, body: '#f3f4f3', seats: 0x2456b0, sign: 'City Cruises' },
  red: { hull: 0xb3202c, line: 0xf3f4f3, body: '#f3f4f3', seats: 0xb3202c },
  plain: { hull: 0x20304a, line: 0xf3f4f3, body: '#f3f4f3', seats: 0x2f5f8a },
};
export function sightModel(F, liv = SIGHT.plain, wm = []) {
  const L = Math.max(18, Math.min(65, F.length_m || 32)), B = Math.max(4.8, Math.min(10, F.beam_m || L * 0.22)), half = L / 2, b2 = B / 2, g = new THREE.Group(), K = kit(g), Z = t => -half + t * L;
  const sheer = u => 1.35 + 0.75 * Math.max(0, (u - 0.6) / 0.4) ** 1.8;
  const h = loftHull({ L, B, T: 1.1, sheer, runU: 0.12, rake: 0.075, forefoot: 0.18, transomRake: 0.006, uw: 0.62, wlTip: 0.03, wlAft: 0.92, ud: 0.72, dkTip: 0.1, dkPow: 2.2, dkAft: 0.96, flareP: u => 1 + 0.6 * sm((u - 0.6) / 0.3), bilgeN: () => 2.6,
    bands: [[() => 0.15, 0x23262a, 2], [u => sheer(u) - 0.22, liv.hull, 5], [u => sheer(u), liv.line, 1]] });
  g.add(h.mesh, h.deck(0, u => sheer(u) - 0.06, 0x9aa19d, 0.99, 0.03), h.strake(u => sheer(u) - 0.24, 0.07, 0x24272b, 0.01, 0.97, 0.03));
  const f0 = Z(0.15), a1 = Z(0.965), D = 1.3, RF = D + 2.55, w = b2 - 0.16, gz0 = D + 0.62, gz1 = RF - 0.3;
  shell(g, wm, { ppm: 34, crown: 0.02, st: [[f0, D, D + 0.75, w * 0.72, w * 0.66], [f0 + 2.6, D, RF - 0.1, w * 0.98, w - 0.3], [f0 + 4.5, D, RF, w, w - 0.28], [a1, D, RF, w, w - 0.28]],
    side: p => { p.rect(-99, 99, 0, 99, liv.body); p.glass([[f0 + 0.7, D + 0.45], [f0 + 2.7, gz0 - 0.1], [f0 + 2.7, gz1], [f0 + 2.2, gz1 - 0.1]]);
      for (let z = f0 + 3.0; z < a1 - 2.2; z += 1.95) p.glass([[z, gz0], [z + 1.75, gz0], [z + 1.35, gz1], [z - 0.4, gz1]]); },   // (the big panes, raked)
    top: p => { p.rect(-99, 99, -99, 99, '#a9b0b2'); p.rect(-99, 99, -99, f0 + 2.7, liv.body); p.glass([[-w * 0.6, f0 + 0.15], [w * 0.6, f0 + 0.15], [w * 0.8, f0 + 2.35], [-w * 0.8, f0 + 2.35]]); for (const x of [-0.27, 0.27]) p.rect(x * w - 0.05, x * w + 0.05, f0, f0 + 2.5, liv.body); },
    front: p => p.rect(-99, 99, 0, 99, liv.body), back: p => { p.rect(-99, 99, 0, 99, liv.body); p.glass([-w * 0.7, w * 0.7, gz0, gz1]); } });
  // the open top deck: rails, rows of seats, and the raked wheelhouse at its front
  const p0 = Z(0.27), pw = Math.min(2.1, w * 0.62), U = RF + 0.03, pl = 3.1;
  shell(g, wm, { ppm: 50, crown: 0.06, st: [[p0 - 1.1, U, U + 0.45, pw * 0.86, pw * 0.8], [p0, U, U + 1.75, pw, pw * 0.88], [p0 + pl, U, U + 1.8, pw, pw * 0.9]],
    side: p => { p.rect(-99, 99, 0, 99, liv.body); p.glass([[p0 - 0.55, U + 0.75], [p0 + 1.1, U + 0.75], [p0 + 1.1, U + 1.55], [p0 + 0.02, U + 1.55]]); p.glass([p0 + 1.25, p0 + pl - 0.2, U + 0.75, U + 1.55]); }, front: p => p.rect(-9, 9, 0, 99, liv.body), back: p => p.rect(-9, 9, 0, 99, liv.body),
    top: p => { p.rect(-9, 9, -99, 99, liv.body); p.glass([-pw * 0.76, pw * 0.76, p0 - 0.98, p0 - 0.08]); p.rect(-0.05, 0.05, p0 - 1.1, p0, liv.body); } });
  const met = M(0xe4e7e8), s0 = p0 + pl + 0.6, s1 = a1 - 0.5, seat = M(liv.seats), n = Math.max(4, Math.round((s1 - s0) / 1.8));
  for (const x of [-1, 1]) { rail(g, run(x * (w - 0.36), s0 - 0.4, s1 + 0.3, n), U, 1.05, met, 3); K.ring(x * (pw + 0.05), U + 0.42, p0 + pl - 0.5); }
  rail(g, run(0, 0, 0, 4).map((_, i) => [(-1 + i / 2) * (w - 0.36), s1 + 0.3]), U, 1.05, met, 3);
  for (let z = s0 + 0.6; z < s1 - 0.3; z += 1.15) for (const x of [-1, 1]) { const sw = (w - 1.0) * 0.86; K.box(sw, 0.08, 0.42, x * (0.4 + sw / 2), U + 0.45, z, seat); K.box(sw, 0.45, 0.06, x * (0.4 + sw / 2), U + 0.7, z + 0.22, seat); }
  K.rod([0, U + 1.85, p0 + 2.2], [0, U + 3.6, p0 + 2.4], 0.05, met); K.box(1.2, 0.1, 0.18, 0, U + 2.7, p0 + 2.25, met, 0.4);
  for (const x of [-1, 1]) { const u = 0.8, yy = sheer(u) - 0.72, W = Math.min(4, L * 0.12), m = painter(W, 0.42, 60, a => a, b => 0.42 - b, p => p.text(F.vessel || '', W / 2, 0.21, 0.28, '#f3f4f3', { maxW: W * 0.95 })); m.transparent = true;
    const yaw = Math.atan2(h.half(u + 0.05, yy) - h.half(u - 0.05, yy), 0.1 * L), pv = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.42), m); pv.position.set(x * (h.half(u, yy) + 0.09), yy, h.z(u, yy)); pv.rotation.y = x * (Math.PI / 2 - yaw); g.add(pv); }
  K.rod([0, sheer(0), half - 0.2], [0, sheer(0) + 1.9, half + 0.3], 0.03, met); K.box(0.02, 0.5, 0.85, 0, sheer(0) + 1.6, half + 0.65, M(0xb3202c));
  return finish(g, wm, { B, L, helm: [0, U + 1.3, p0 + 0.7], mast: [0, U + 3.65, p0 + 2.4], side: [pw, U + 1.2, p0 + 0.5], stern: [0, D + 1, half] });
}

// ── Which she is ──
const inLondon = A => A.lat > 51.38 && A.lat < 51.56 && A.lon > -0.45 && A.lon < 0.65;
const PLA = /^(LAMBETH|SOUTHWARK|KEW|RICHMOND|BARNES|CHELSEA|CRANE|GREENWICH|WOOLWICH|BARNFIELD|BENFLEET|MAPLIN|HARBOUR MASTER|PLA )\b/i;
const FIRE = /^(TANNER|ERRINGTON|FIRE ?(DART|FLASH|HAWK))\b/i, WOOLF = /WOOLLACOTT|VERA LYNN/i;
const CITY = /^(MILLENNIUM|CITY (ALPHA|BETA|GAMMA|DELTA|CRUISES))\b/i;
// what she is and how to build her, or null to leave her to the rest of the fleet's rules (tugs, ships, yachts)
export function londonKind(A) {
  if (!inLondon(A)) return null;
  const name = (A.name || '').trim(), t = A.type || 0, L = A.L, F = { vessel: name, length_m: L, beam_m: A.B };
  const title = name.toLowerCase().replace(/(^|[\s-])[a-z]/g, c => c.toUpperCase());
  const one = (fn, len, what, model, ...liv) => ({ build: wm => fn({ ...F, length_m: len, ...(fn === clipperModel || fn === orbitModel || fn === woolwichModel ? { vessel: title } : {}) }, ...liv, wm), L: len, what, model });
  if (/\bRNLI\b|^LIFEBOAT\b/i.test(name)) return L && L > 14 ? null : one(rnliModel, 10.3, 'RNLI lifeboat', 'launch');
  if (/^ORBIT CLIPPER/i.test(name)) return one(orbitModel, L || 25, 'Uber Boat cross-river ferry', 'ferry');
  if (/\bCLIPPER$/i.test(name) && (!L || L < 50)) return one(clipperModel, L > 24 ? L : 38, 'Uber Boat (Thames Clippers)', 'ferry');
  if (WOOLF.test(name)) return one(woolwichModel, L > 40 ? L : 62, 'Woolwich Ferry', 'ferry');
  if (FIRE.test(name)) return one(fireboatModel, L > 10 ? L : 16.2, 'London Fire Brigade fireboat', 'launch');
  if (t === 55 && (!L || L < 20)) return one(cabinLaunch, L || 10.6, 'Police launch', 'launch', LAUNCH.police);
  if (PLA.test(name) && (!L || L < 20)) return one(cabinLaunch, L || 12, 'Port of London Authority launch', 'launch', LAUNCH.pla);
  if (t >= 60 && t <= 69 || t >= 40 && t <= 49) { if (L > 65) return null; return L && L < 16 ? one(cabinLaunch, L, 'Passenger launch', 'launch', LAUNCH.white) : one(sightModel, L || 32, CITY.test(name) ? 'City Cruises boat' : 'Thames passenger boat', 'ferry', CITY.test(name) ? SIGHT.city : SIGHT.plain); }
  if (t === 0 && /^(SVITZER|VB|SD) /i.test(name)) return { model: 'tug', what: 'Tug' };   // (the big tug fleets' names, her type not heard yet: ships3d.js draws her)
  // small craft of no particular kind: a Thames launch, not a Maine lobster boat
  if ((t === 0 || t === 37 || t === 51 || t >= 90) && (!L || L <= 18)) return one(cabinLaunch, L || 10, t === 37 ? 'Pleasure craft' : 'Launch', 'launch', [LAUNCH.plain, LAUNCH.white, LAUNCH.green][(Number(A.mmsi) || 0) % 3]);
  return null;
}
