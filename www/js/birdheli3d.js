// The Birdseye helicopter on her river (v1345, asked: "Add a helicopter I can see flying along the river. And of course, the
// ability to sit in the passenger seat of that helicopter"; "We can call it the Birdseye helicopter"). She's the little red
// tour helicopter of the Flyover (heli3d.js), logo and all, flying up and down a course by herself. Her cabin is her own
// design, no real type's: laid out as light helicopters are, the pilot on the right, you on the left, and drawn to fit inside
// heli3d.js's shell (her canopy to z -2.85, 2.5 m wide). Her instruments show what she's doing. Metres, nose to -z, +x right.
import * as THREE from 'three';
import { makeHeli } from './heli3d.js';

const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), V = (x, y, z) => new THREE.Vector3(x, y, z);
const LINING = 0xd6d3ca, DARK = 0x59616a, FRAME = 0x474e56, RED = 0xb81f28, LEATHER = 0xa87445, SEAM = 0x7a5130, CARPET = 0x50565c, METAL = 0xb9bfc3;
export const HELI_SPEEDS = [13.4, 27, 40, 54, 67];   // m/s: 30 to 150 mph
export const EYE = [-0.5, 0.4, -0.62];

// ── her shell from inside: its half-width, height and depth at z, and a point of it at angle a (0 right, 90 the roof, 180 left)
const prof = z => z < -0.7 ? Math.sqrt(Math.max(0, 1 - ((-0.7 - z) / 2.08) ** 2.3)) : z > 0.6 ? Math.sqrt(Math.max(0, 1 - ((z - 0.6) / 2.6) ** 2)) : 1;
const pw = v => Math.sign(v) * Math.abs(v) ** 0.8, YC = -0.05;
export const shell = (z, a, k = 1) => { const p = prof(z) * k, s = Math.sin(a * DEG), c = Math.cos(a * DEG); return V(1.17 * p * pw(c), YC + (s > 0 ? 1.1 : 0.84) * p * pw(s), z); };

export function gather() {
  const p = [], n = [], c = [], C = new THREE.Color(), v = V(0, 0, 0), nm = new THREE.Matrix3(), I = new THREE.Matrix4();
  const G = {
    put(g, col, m = I) { const P = g.attributes.position, N = g.attributes.normal, ix = g.index, k = ix ? ix.count : P.count; C.set(col); nm.getNormalMatrix(m);
      for (let i = 0; i < k; i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(P, j).applyMatrix4(m); p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, j).applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z); c.push(C.r, C.g, C.b); } g.dispose(); },
    tube(pts, r, col, s = 8) { G.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(4, pts.length * 3), r, s), col); },
    rod(a, b, r, col, r2 = r, s = 10) { const D = b.clone().sub(a), L = D.length(); G.put(new THREE.CylinderGeometry(r2, r, L, s), col, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), D.normalize()), V(1, 1, 1))); },
    // a cushion: a ball squared off (e: 1 round, 0.3 boxy), w × h × d, tipped rx, ry, rz
    pad(w, h, d, x, y, z, col, e = 0.45, rx = 0, ry = 0, rz = 0) { const g = new THREE.SphereGeometry(1, 28, 20), P = g.attributes.position, q = t => Math.sign(t) * Math.abs(t) ** e;
      for (let i = 0; i < P.count; i++) P.setXYZ(i, q(P.getX(i)) * w / 2, q(P.getY(i)) * h / 2, q(P.getZ(i)) * d / 2); g.computeVertexNormals();
      G.put(g, col, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1))); },
    // a piece of the shell between z0 and z1, from angle a0 to a1, on both sides
    skin(z0, z1, a0, a1, col, k = 1, sides = [0, 1]) { const NZ = Math.max(2, Math.ceil((z1 - z0) / 0.08)), NA = Math.max(2, Math.ceil((a1 - a0) / 5));
      for (const m of sides) { const pos = [], idx = []; for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NA; j++) { const a = a0 + (a1 - a0) * j / NA, q = shell(z0 + (z1 - z0) * i / NZ, m ? 180 - a : a, k); pos.push(q.x, q.y, q.z); }
        for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; m ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); G.put(g, col); } },
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; },
  };
  return G;
}
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
export const NOSE = -2.76, BOW = -0.98, ROOF = -0.25, MID = 0.3, BACK = 1.3, SILL = -14, DOOR = -3, RAIL = 52, FLOOR = -0.82;

// (open: without her front left door, which landing3d.js hangs on a hinge)
export function cabin(open = false) {
  const G = gather(), sides = (a0, a1, col, k) => { if (!open) { G.skin(a0 === -64 ? -1.5 : BOW, BACK, a0, a1, col, k); return; } const z = a0 === -64 ? -1.5 : BOW; G.skin(z, BACK, a0, a1, col, k, [0]); if (z < BOW) G.skin(z, BOW, a0, a1, col, k, [1]); G.skin(MID, BACK, a0, a1, col, k, [1]); };
  // below the glass: her nose, the door panels, the chin windows left open; then the door sills
  G.skin(NOSE, BACK, -90, -64, DARK); G.skin(NOSE, -2.36, -64, -28, DARK); sides(-64, -28, DARK); G.skin(NOSE, BOW, -28, SILL, DARK); sides(-28, DOOR, LINING);
  sides(-31, -27, RED, 0.985);   // (a red line along her doors)
  // the roof, its two overhead windows, the bow over the windscreen, the post down its middle, the pillars
  G.skin(ROOF, BACK, RAIL, 90, LINING); G.skin(BOW, ROOF, RAIL, 60, LINING); G.skin(BOW, ROOF, 82, 90, LINING);
  G.skin(BOW - 0.05, BOW + 0.05, SILL, 90, FRAME, 0.985); G.skin(NOSE, BOW, 87.6, 90, FRAME, 0.99);
  for (const z of [MID, BACK - 0.05]) G.skin(z - 0.06, z + 0.06, DOOR, RAIL + 2, LINING, 0.985);
  const line = (P, r, c) => { for (const m of [0, 1]) G.tube(P.map(([z, a]) => shell(z, m ? 180 - a : a, 0.985)), r, c); };
  line(span(NOSE + 0.02, BOW, 14).map(z => [z, SILL]), 0.026, FRAME); if (!open) line(span(BOW, BACK, 10).map(z => [z, DOOR]), 0.022, FRAME); line(span(BOW, BACK, 10).map(z => [z, RAIL]), 0.024, FRAME);
  for (const z of [BOW - 0.05, BOW + 0.05]) line(span(SILL, 90, 16).map(a => [z, a]), 0.014, 0x15181a);
  for (const z of [MID - 0.06, MID + 0.06]) line(span(DOOR, RAIL, 8).map(a => [z, a]), 0.012, FRAME);
  for (const a of [60, 82]) line(span(BOW, ROOF, 5).map(z => [z, a]), 0.012, FRAME); line(span(60, 82, 5).map(a => [ROOF, a]), 0.014, FRAME);
  for (const a of [-64, -28]) line(span(-2.36, -1.5, 6).map(z => [z, a]), 0.014, FRAME); for (const z of [-2.36, -1.5]) line(span(-64, -28, 6).map(a => [z, a]), 0.014, FRAME);
  G.pad(0.5, 0.3, 0.2, 0, YC - 0.1, NOSE + 0.05, FRAME, 0.9);   // (the very tip of her nose, closed)
  G.tube([V(0, YC, NOSE + 0.03), ...span(NOSE + 0.005, -1.9, 8).map(z => shell(z, 90, 0.985))], 0.024, FRAME);
  // the wall behind the back seats, the floor
  { const pos = [], r = span(-90, 270, 48).map(a => shell(BACK, a)); for (let i = 0; i < 48; i++) pos.push(0, 0, BACK, r[i].x, r[i].y, BACK, r[i + 1].x, r[i + 1].y, BACK); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); G.put(g, 0xb9b6ad); }
  const half = z => { const p = 0.84 * prof(z), s = Math.min(1, (YC - FLOOR) / p) ** 1.25; return 1.17 * prof(z) * Math.sqrt(Math.max(0, 1 - s * s)) ** 0.8; };
  for (const [z0, z1] of [[-1.5, BACK]]) for (let i = 0; i < 20; i++) { const a = z0 + (z1 - z0) * i / 20, b = z0 + (z1 - z0) * (i + 1) / 20, w = Math.max(0.5, half(a)), u = Math.max(0.5, half(b)), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-w, FLOOR, a, -u, FLOOR, b, w, FLOOR, a, w, FLOOR, a, -u, FLOOR, b, u, FLOOR, b], 3)); g.computeVertexNormals(); G.put(g, CARPET); }
  // the seats: hers, yours, and the bench behind, quilted across; the belts
  const seat = (x, z, w = 0.5) => {
    G.pad(w, 0.17, 0.5, x, -0.42, z, LEATHER, 0.4, 0.08); G.pad(w * 0.98, 0.66, 0.15, x, -0.02, z + 0.3, LEATHER, 0.4, 0.16); G.pad(w * 0.52, 0.2, 0.11, x, 0.46, z + 0.38, LEATHER, 0.45, 0.12);
    G.pad(w * 0.9, 0.34, 0.46, x, -0.66, z + 0.03, DARK, 0.25); for (const s of [-0.09, 0.09]) G.rod(V(x + s * 0.6, 0.3, z + 0.35), V(x + s * 0.6, 0.45, z + 0.38), 0.011, METAL);
    for (const y of [-0.18, 0.0, 0.17]) G.rod(V(x - w * 0.36, y, z + 0.228 + (y + 0.02) * 0.17), V(x + w * 0.36, y, z + 0.228 + (y + 0.02) * 0.17), 0.007, SEAM);
    for (const s of [-1, 1]) G.tube([V(x + s * 0.09, 0.32, z + 0.31), V(x + s * 0.12, 0.05, z + 0.22), V(x + s * 0.15, -0.22, z + 0.17), V(x + s * 0.1, -0.33, z + 0.02)], 0.013, 0x1d2023, 5);
  };
  seat(0.5, -0.45); seat(-0.5, -0.45); for (const x of [-0.62, 0, 0.62]) seat(x, 0.78, 0.56);
  // the console between you, its radios; the instrument panel on its pillar, hooded; the pilot's controls
  G.pad(0.2, 0.3, 0.75, 0.02, -0.68, -1.0, DARK, 0.2); for (let i = 0; i < 3; i++) { G.pad(0.17, 0.012, 0.12, 0.02, -0.525, -0.78 - i * 0.15, 0x14171a, 0.2); for (const s of [-1, 1]) G.rod(V(0.02 + s * 0.065, -0.52, -0.78 - i * 0.15), V(0.02 + s * 0.065, -0.495, -0.78 - i * 0.15), 0.013, METAL); }
  G.pad(0.3, 0.62, 0.22, 0.2, -0.58, -1.66, DARK, 0.25, -0.1); G.pad(0.8, 0.45, 0.16, 0.32, -0.16, -1.68, 0x1b1f23, 0.16, -0.16); G.pad(0.86, 0.045, 0.3, 0.32, 0.075, -1.62, 0x15181b, 0.3, 0.05);
  const stick = (P, r = 0.014) => G.tube(P, r, 0x1a1d20, 7);
  stick([V(0.5, -0.8, -1.0), V(0.5, -0.62, -1.03), V(0.5, -0.4, -0.93), V(0.5, -0.24, -0.96)]); G.pad(0.05, 0.14, 0.06, 0.5, -0.2, -0.965, 0x111315, 0.6, -0.2);   // the cyclic
  stick([V(0.2, -0.72, -0.25), V(0.2, -0.6, -0.6), V(0.2, -0.5, -0.82)], 0.017); G.rod(V(0.2, -0.5, -0.8), V(0.2, -0.46, -0.94), 0.026, 0x111315);   // the collective
  for (const x of [0.38, 0.62]) { G.pad(0.1, 0.16, 0.025, x, -0.63, -1.42, METAL, 0.3, -0.5); G.rod(V(x, -0.8, -1.42), V(x, -0.64, -1.42), 0.012, METAL); }
  // the doors: a rest for your arm, the handle, a pocket; the compass on the post; the rotor brake's lever, a lamp overhead
  for (const s of [-1, 1]) for (const z of open && s < 0 ? [0.78] : [-0.45, 0.78]) { const w = 1.17 * prof(z); G.pad(0.09, 0.07, 0.42, s * (w - 0.075), -0.24, z, DARK, 0.4); G.rod(V(s * (w - 0.05), -0.12, z - 0.3), V(s * (w - 0.05), -0.12, z - 0.17), 0.012, METAL); G.pad(0.05, 0.2, 0.34, s * (w - 0.13), -0.5, z, 0x5a5f63, 0.25, 0, 0, s * 0.35); }
  { const q = shell(-1.55, 90, 0.95); G.pad(0.09, 0.085, 0.085, q.x, q.y - 0.05, q.z, 0x15181b, 0.6); G.rod(V(q.x, q.y - 0.05, q.z + 0.04), V(q.x, q.y - 0.05, q.z + 0.046), 0.034, 0xd9dcd6, 0.034, 20); }
  G.rod(V(0, 1.0, -0.55), V(0, 0.93, -0.72), 0.012, METAL); G.pad(0.04, 0.05, 0.04, 0, 0.92, -0.74, RED, 0.6); G.rod(V(0, 1.04, 0.45), V(0, 1.02, 0.45), 0.07, 0xf5efdc, 0.07, 20);
  // your headset, on its hook by the post between the doors
  G.tube(span(0, 180, 10).map(a => V(-1.03, 0.36 + 0.09 * Math.sin(a * DEG), 0.2 + 0.09 * Math.cos(a * DEG))), 0.01, 0x15181b); for (const s of [-1, 1]) G.pad(0.05, 0.1, 0.07, -1.03, 0.33, 0.2 + s * 0.09, 0x2f7a4d, 0.6);
  pilot(G); return G.geo();
}
// the pilot: white shirt, dark trousers, a green headset, one hand on each stick
function pilot(G) {
  const S = 0xeeeeea, T = 0x2a3040, SK = 0xc08a68, H = 0x3b2a20, x = 0.5, z = -0.3, limb = (P, r0, r1, c) => { for (let i = 0; i < P.length - 1; i++) { const a = r0 + (r1 - r0) * i / (P.length - 1), b = r0 + (r1 - r0) * (i + 1) / (P.length - 1); G.rod(P[i], P[i + 1], a, c, b, 12); G.put(new THREE.SphereGeometry(b, 12, 8), c, new THREE.Matrix4().setPosition(P[i + 1])); } };
  G.pad(0.42, 0.56, 0.25, x, 0.0, z + 0.02, S, 0.7, 0.1); G.pad(0.38, 0.2, 0.3, x, -0.29, z - 0.02, T, 0.7); G.pad(0.46, 0.15, 0.2, x, 0.2, z + 0.04, S, 0.8);
  for (const s of [-1, 1]) { G.pad(0.1, 0.02, 0.06, x + s * 0.16, 0.285, z + 0.04, 0x1d2333, 0.4, 0, 0, -s * 0.25); limb([V(x + s * 0.1, -0.29, z - 0.05), V(x + s * 0.13, -0.27, z - 0.52), V(x + s * 0.12, -0.7, z - 0.95)], 0.09, 0.052, T); G.pad(0.09, 0.07, 0.25, x + s * 0.12, -0.74, z - 1.03, 0x17181a, 0.6, -0.35); }
  limb([V(x + 0.22, 0.2, z + 0.03), V(x + 0.27, -0.08, z - 0.16), V(x + 0.04, -0.21, z - 0.62)], 0.062, 0.04, S); limb([V(x - 0.22, 0.2, z + 0.03), V(x - 0.31, -0.12, z - 0.08), V(x - 0.3, -0.43, z - 0.5)], 0.062, 0.04, S);
  G.pad(0.075, 0.09, 0.09, x + 0.02, -0.2, z - 0.655, SK, 0.8); G.pad(0.075, 0.08, 0.1, x - 0.3, -0.455, z - 0.555, SK, 0.8);
  G.pad(0.16, 0.1, 0.17, x, 0.3, z + 0.02, S, 0.7); G.rod(V(x, 0.24, z + 0.03), V(x, 0.38, z), 0.055, SK); G.pad(0.155, 0.235, 0.195, x, 0.48, z - 0.02, SK, 0.9); G.pad(0.175, 0.17, 0.2, x, 0.535, z + 0.015, H, 0.9); G.pad(0.03, 0.045, 0.04, x, 0.465, z - 0.12, SK, 0.9);
  G.pad(0.15, 0.04, 0.03, x, 0.505, z - 0.108, 0x15171a, 0.5);   // (sunglasses)
  G.tube(span(0, 180, 12).map(a => V(x + 0.1 * Math.cos(a * DEG), 0.49 + 0.145 * Math.sin(a * DEG), z)), 0.012, 0x15181b); for (const s of [-1, 1]) G.pad(0.05, 0.1, 0.08, x + s * 0.098, 0.48, z, 0x2f7a4d, 0.6);
  G.tube([V(x - 0.1, 0.45, z - 0.03), V(x - 0.09, 0.41, z - 0.1), V(x - 0.03, 0.405, z - 0.135)], 0.006, 0x15181b, 5); G.pad(0.03, 0.022, 0.022, x - 0.02, 0.405, z - 0.138, 0x111, 0.7);
}

// ── the panel: airspeed, attitude, altitude, climb and heading, live, and a line of where she is ──
export function panel() {
  const c = document.createElement('canvas'); c.width = 768; c.height = 416; const x = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.4), new THREE.MeshBasicMaterial({ map: tex })); mesh.position.set(0.32, -0.147, -1.596); mesh.rotation.x = -0.16;
  const dial = (cx, cy, r, name) => { x.fillStyle = '#0b0d0f'; x.strokeStyle = '#5d656b'; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.stroke(); if (name) { x.fillStyle = '#aab2b6'; x.font = '600 14px system-ui'; x.fillText(name, cx, cy + r * 0.44); } };
  const ticks = (cx, cy, r, n, f, a0, a1) => { x.strokeStyle = x.fillStyle = '#f2f3ef'; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n - 90) * DEG, t = f(i); x.lineWidth = t == null ? 2 : 4; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.93, cy + Math.sin(a) * r * 0.93); x.lineTo(cx + Math.cos(a) * r * (t == null ? 0.84 : 0.78), cy + Math.sin(a) * r * (t == null ? 0.84 : 0.78)); x.stroke(); if (t != null) { x.font = '600 17px system-ui'; x.fillText(t, cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6); } } };
  const hand = (cx, cy, L, deg, w = 6, col = '#fff') => { const a = (deg - 90) * DEG; x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - Math.cos(a) * L * 0.15, cy - Math.sin(a) * L * 0.15); x.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); x.stroke(); x.lineCap = 'butt'; x.fillStyle = '#33393d'; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill(); };
  const draw = S => {
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#20262b'; x.fillRect(0, 0, 768, 416);
    const kt = S.v * 1.944, ft = Math.max(0, S.y * 3.281), fpm = S.up * 196.85;
    dial(130, 108, 98, 'KNOTS'); ticks(130, 108, 98, 15, i => i % 3 ? null : i * 10, 0, 330); hand(130, 108, 70, clamp(kt, 0, 150) * 2.2);
    // attitude: the horizon tips the other way from her
    x.save(); x.beginPath(); x.arc(384, 108, 98, 0, 7); x.clip(); x.translate(384, 108); x.rotate(-S.roll); const h = S.pitch / DEG * 3; x.fillStyle = '#3f8fd0'; x.fillRect(-200, -300, 400, 300 + h); x.fillStyle = '#7a5230'; x.fillRect(-200, h, 400, 300); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-120, h); x.lineTo(120, h); for (const p of [-10, 10]) { x.moveTo(-26, h - p * 3); x.lineTo(26, h - p * 3); } x.stroke(); x.restore();
    x.strokeStyle = '#ffb02e'; x.lineWidth = 6; x.beginPath(); x.moveTo(324, 108); x.lineTo(362, 108); x.lineTo(373, 121); x.moveTo(444, 108); x.lineTo(406, 108); x.lineTo(395, 121); x.stroke(); x.strokeStyle = '#5d656b'; x.lineWidth = 5; x.beginPath(); x.arc(384, 108, 98, 0, 7); x.stroke();
    dial(638, 108, 98, 'FEET'); ticks(638, 108, 98, 10, i => i < 10 ? i : null, 0, 360); hand(638, 108, 44, ft / 1000 * 36, 9); hand(638, 108, 74, (ft % 1000) * 0.36, 5);
    dial(130, 312, 90, 'CLIMB'); ticks(130, 312, 90, 8, i => [20, null, 10, null, 0, null, 10, null, null][i], 95, 445); hand(130, 312, 64, 270 + clamp(fpm, -2000, 2000) / 2000 * 172);
    dial(638, 312, 90, ''); x.save(); x.translate(638, 312); for (let d = 0; d < 360; d += 30) { const a = (d - S.az - 90) * DEG; x.save(); x.translate(Math.cos(a) * 66, Math.sin(a) * 66); x.rotate(a + Math.PI / 2); x.fillStyle = '#f2f3ef'; x.font = '700 18px system-ui'; x.fillText({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[d] || d / 10, 0, 0); x.restore(); } x.fillStyle = '#ffb02e'; x.beginPath(); x.moveTo(0, -88); x.lineTo(-8, -74); x.lineTo(8, -74); x.fill(); x.font = '600 24px system-ui'; x.fillText(String(Math.round(S.az) % 360).padStart(3, '0') + '°', 0, 4); x.restore();
    x.fillStyle = '#06130d'; x.fillRect(242, 226, 284, 172); x.strokeStyle = '#5d656b'; x.lineWidth = 4; x.strokeRect(242, 226, 284, 172); x.fillStyle = '#7fe0a0'; x.font = '600 21px system-ui'; x.fillText(S.where || '', 384, 256, 264); x.font = '500 18px system-ui'; x.fillText(S.next ? 'Next' : '', 384, 300, 264); x.fillStyle = '#e8f6ec'; x.font = '600 23px system-ui'; x.fillText(S.next || '', 384, 328, 264); x.fillStyle = '#7fe0a0'; x.font = '500 18px system-ui'; x.fillText(S.far || '', 384, 364, 264);
    tex.needsUpdate = true;
  };
  return { mesh, draw };
}

// course: { P, step, len, bridges, name }; at(s) → [x, z] along it; turn(a, b): from bearing a to b, the short way
export function makeBirdHeli({ scene, course, at, turn, isWater, start = 0, lo = 60, hi = course.len - 60, colour, tail, word }) {
  const group = new THREE.Group(); group.name = 'Birdseye helicopter'; scene.add(group); const out = makeHeli(colour, { tail, word }); group.add(out.group);
  const blur = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = 'rgba(30,32,34,0.10)'; x.beginPath(); x.arc(128, 128, 127, 0, 7); x.fill(); for (let k = 0; k < 4; k++) for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(20,22,24,${0.012 * i})`; x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 127, k * Math.PI / 2 + i * 0.022, k * Math.PI / 2 + (i + 1) * 0.022); x.fill(); } return new THREE.CanvasTexture(c); })() });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(5.5, 48).rotateX(-Math.PI / 2), blur); disc.position.set(0, 1.76, -0.2); group.add(disc);
  const lamp = (c, x, y, z, r = 0.07) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); out.group.add(m); return m; };
  lamp(0xff3a30, -1.27, -0.1, -0.6); lamp(0x37e06a, 1.27, -0.1, -0.6); lamp(0xffffff, 0, 1.0, 7.38); const beacon = lamp(0xff2a20, 0, -1.22, 0.3, 0.11);
  const F = { s: clamp(start, lo, hi), dir: 1, v: 0, w: 0, az: 0, side: 0, want: 130, y: 130, up: 0, roll: 0, pitch: 0, speed: 2, x: 0, z: 0, lo, hi, shown: true, hold: false, face: null };   // (hold, face: v1350, hovering, her nose toward a bearing)
  // (v1355) over land: `ground`, the land's height along the course, which her height is measured from; `clear`, the least she may fly
  // at, over the roofs either side. Both every `step` metres
  const along = (A, s) => { if (!A) return 0; const i = clamp(s / course.step, 0, A.length - 1.001), k = Math.floor(i); return A[k] + (A[k + 1] - A[k]) * (i - k); }, base = () => along(course.ground, F.s);
  let room = null, inside = false, pan = null, mRoom = null, night = 0, drawn = 0, t = 0;
  const on = course.loop ? s => ((s % course.len) + course.len) % course.len : s => clamp(s, 0, course.len);   // (v1369: a course that joins up, round and round it)
  const aim = () => { const a = at(on(F.s - 90 * F.dir)), b = at(on(F.s + 170 * F.dir)); return (Math.atan2(b[0] - a[0], -(b[1] - a[1])) / DEG + 360) % 360; };
  const place = () => {   // (over the river's line, its corners rounded off)
    let x = 0, z = 0; for (const d of [-90, -45, 0, 45, 90]) { const p = at(on(F.s + d)); x += p[0] / 5; z += p[1] / 5; }
    const a = aim() * DEG; F.cx = x; F.cz = z; F.rx = Math.cos(a); F.rz = Math.sin(a); F.x = x + F.rx * F.side; F.z = z + F.rz * F.side;
  };
  const put = () => { group.position.set(F.x, F.y, F.z); group.rotation.set(F.pitch, -F.az * DEG, -F.roll, 'YXZ'); };
  F.az = aim(); place(); put();
  const H = { group, F, body: out.group, name: 'Birdseye helicopter', get seated() { return inside; }, lit: k => { night = k; if (mRoom) mRoom.emissiveIntensity = 0.55 - 0.42 * Math.min(1, k); },
    // off to a place on the course: at s, facing dir, at height y
    go(s, dir, y, speed) { F.hold = false; F.face = null; F.s = clamp(s, lo, hi); F.dir = dir; F.side = 0; F.az = aim(); F.want = y; F.y = Math.max(y + base(), along(course.clear, F.s)); F.up = F.w = F.roll = 0; F.speed = speed; F.v = dir * HELI_SPEEDS[speed]; place(); put(); },
    about() { F.dir = -F.dir; F.side = -F.side; },
    get base() { return base(); },
    range(a, b) { lo = F.lo = a; hi = F.hi = b; },   // (v1354) the stretch she keeps to; give it only when she's on it
    seat(on) {
      inside = on; out.group.visible = !on; if (room) room.visible = on; if (!on || room) return;
      mRoom = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xfff2e0, emissiveIntensity: 0.55 }); mRoom.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= diffuseColor.rgb;'); };   // (her cabin's own light, in its own colours)
      H.lit(night); room = new THREE.Group(); room.add(new THREE.Mesh(cabin(), mRoom)); pan = panel(); room.add(pan.mesh); group.add(room);
    },
    eye: v => group.updateMatrixWorld() || group.localToWorld(v.set(...EYE)),
    // (v1350, asked: "hover in place ... when I get to the London Eye, I want to be able to pause and look at it")
    hover(on) { F.hold = on; F.face = null; },
    // k: { fast, right, up, edge } held keys (edge: hovering, forward or back a little at a time); info: what the panel says of where she is
    update(dt, k = {}, info = null) {
      t += dt; const top = (F.pace ?? HELI_SPEEDS[F.speed]) * (k.fast ? 1.6 : 1);   // (F.pace: v1369, the Quality Patrol's, slower round a place)
      const still = F.hold || F.wait;   // (F.wait: v1369, the Quality Patrol stopped to look)
      if (!F.hold && !course.loop && (F.s <= lo + 1 && F.dir < 0 || F.s >= hi - 1 && F.dir > 0)) H.about();
      // she turns no faster than she'd bank for, and slows to turn about
      const off = turn(F.az, still && F.face != null ? F.face : aim()), tw = clamp(off * 1.1, -26, 26); F.w += (tw - F.w) * Math.min(1, dt * 2.2); F.az = (F.az + F.w * dt + 360) % 360;
      const v0 = F.v; if (still) F.v += clamp((F.dir * 6 * (F.hold && k.edge || 0) - F.v) * Math.min(1, dt * 2), -9 * dt, 9 * dt); else F.v += (F.dir * top * Math.max(0, Math.cos(off * DEG)) - F.v) * Math.min(1, dt * 0.7); F.s = course.loop ? on(F.s + F.v * dt) : clamp(F.s + F.v * dt, lo, hi);
      const v = Math.abs(F.v), acc = (v - Math.abs(v0)) / Math.max(dt, 0.001), e = Math.min(1, dt * 2.5);
      F.roll += (clamp(Math.atan(v * F.w * DEG / 9.81), -19 * DEG, 19 * DEG) - F.roll) * e; F.pitch += (-(1 + v / 67 * 4 + clamp(acc, -4, 4) * 1.2) * DEG - F.pitch) * e;
      if (k.right) { const most = course.side || 1e6, w = clamp(F.side + k.right * clamp(v * 0.5, 8, 22) * dt, -most, most); if (Math.abs(w) < Math.abs(F.side) || isWater(F.cx + F.rx * (w + Math.sign(w) * 25), F.cz + F.rz * (w + Math.sign(w) * 25))) F.side = w; }
      if (F.side && !isWater(F.cx + F.rx * (F.side + Math.sign(F.side) * 25), F.cz + F.rz * (F.side + Math.sign(F.side) * 25))) F.side -= Math.sign(F.side) * Math.min(Math.abs(F.side), Math.max(12, v * 0.6) * dt);
      F.want = clamp(F.want + (k.up || 0) * clamp(F.want * 0.35, 6, 40) * dt, 20, 600);
      const look = course.clear && !F.wait ? 60 * F.dir : 0; let floor = course.clear ? Math.max(along(course.clear, F.s), along(course.clear, on(F.s + look)), along(course.clear, on(F.s + 2 * look))) : 0; for (const [s, c] of course.bridges || []) { const d = Math.abs(F.s - s); if (d < 520) { const u = clamp((520 - d) / 420, 0, 1); floor = Math.max(floor, (c + 14) * u * u * (3 - 2 * u)); } }
      const vy = clamp((Math.max(F.want + base(), floor) - F.y) * 0.9, -12, 14); F.up += (vy - F.up) * Math.min(1, dt * 2.5); F.y = Math.max(F.y + F.up * dt, Math.min(floor, F.y + 20 * dt));
      place(); put(); group.visible = F.shown;
      out.rotor.rotation.y += dt * 34; out.tail.rotation.x += dt * 60; disc.rotation.y += dt * 9; beacon.visible = t % 1.1 < 0.12;
      if (inside && pan && t - drawn > 0.12) { drawn = t; pan.draw({ v, y: F.y, up: F.up, az: F.az, roll: F.roll, pitch: F.pitch, ...(info?.() || {}) }); }
    } };
  return H;
}
