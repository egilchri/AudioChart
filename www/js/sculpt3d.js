// Statues, shaped rather than photographed (v1336, for the British Museum's galleries): each is a solid described by how far
// any point is from its surface (rounded forms melted together, pieces cut away), then skinned with a mesh (surface nets).
// Drawn by eye from photographs on Wikimedia Commons; sizes are the Museum's own where it gives them. museumrooms3d.js.
import * as THREE from 'three';

// ── forms: distance from (x, y, z), minus inside ──
const { abs, min, max, hypot, sin, floor } = Math;
export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k0 = hypot(a, b, c), k1 = hypot(a / rx, b / ry, c / rz); return k1 < 1e-9 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
export const cap = (x, y, z, ax, ay, az, bx, by, bz, ra, rb = ra) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz))); return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - ra - (rb - ra) * t; };
export const box = (x, y, z, cx, cy, cz, hx, hy, hz, r = 0.02) => { const a = abs(x - cx) - hx + r, b = abs(y - cy) - hy + r, c = abs(z - cz) - hz + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
const hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); };
const lump = (x, y, z) => (sin(x * 7.1 + 1.3) * sin(y * 6.3 + 0.4) + sin(y * 11.9 + z * 5.7) * sin(x * 9.7 - z * 8.3)) * 0.5;   // (a broken face)

// the skin of d(x, y, z) = 0 in the box lo..hi, about n cells along its longest side; paint(x, y, z) → [r, g, b] 0-255
export function skin(d, lo, hi, n, paint) {
  const c = max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / n, N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / c) + 1), [X, Y, Z] = N, V = new Float32Array(X * Y * Z).fill(1);
  const B = 6, rad = c * B * 0.87 * 1.5, id = (i, j, k) => (i * Y + j) * Z + k;
  for (let i = 0; i < X; i += B) for (let j = 0; j < Y; j += B) for (let k = 0; k < Z; k += B) {   // (a block nowhere near the surface is filled, not worked out)
    const m = d(lo[0] + (i + B / 2) * c, lo[1] + (j + B / 2) * c, lo[2] + (k + B / 2) * c), far = abs(m) > rad;
    for (let a = i; a < min(X, i + B); a++) for (let b = j; b < min(Y, j + B); b++) for (let e = k; e < min(Z, k + B); e++) V[id(a, b, e)] = far ? m : d(lo[0] + a * c, lo[1] + b * c, lo[2] + e * c); }
  const at = new Int32Array(X * Y * Z).fill(-1), P = [], idx = [];
  for (let i = 0; i < X - 1; i++) for (let j = 0; j < Y - 1; j++) for (let k = 0; k < Z - 1; k++) { if (abs(V[id(i, j, k)]) > c * 4) continue;   // (nowhere near it)
    let m = 0, sx = 0, sy = 0, sz = 0;
    for (let e = 0; e < 12; e++) { const ax = e >> 2, p = e & 1, q = (e >> 1) & 1, o = [[0, p, q], [p, 0, q], [p, q, 0]][ax], w = [ax === 0 ? 1 : 0, ax === 1 ? 1 : 0, ax === 2 ? 1 : 0];
      const a = V[id(i + o[0], j + o[1], k + o[2])], b = V[id(i + o[0] + w[0], j + o[1] + w[1], k + o[2] + w[2])]; if ((a < 0) === (b < 0)) continue; const t = a / (a - b); sx += o[0] + w[0] * t; sy += o[1] + w[1] * t; sz += o[2] + w[2] * t; m++; }
    if (m) { at[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + sx / m) * c, lo[1] + (j + sy / m) * c, lo[2] + (k + sz / m) * c); } }
  for (let i = 1; i < X - 1; i++) for (let j = 1; j < Y - 1; j++) for (let k = 1; k < Z - 1; k++) { if (abs(V[id(i, j, k)]) > c * 4) continue; const a = V[id(i, j, k)] < 0;
    const quad = (f, A, B2, C, D) => { const q = [at[A], at[B2], at[C], at[D]]; if (q.some(v => v < 0)) return; if (f) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]); };
    if (a !== V[id(i + 1, j, k)] < 0) quad(a, id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k));
    if (a !== V[id(i, j + 1, k)] < 0) quad(a, id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1));
    if (a !== V[id(i, j, k + 1)] < 0) quad(a, id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k)); }
  const nor = new Float32Array(P.length), col = new Float32Array(P.length), h = c * 0.4, C = new THREE.Color();
  for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], a = d(x + h, y, z) - d(x - h, y, z), b = d(x, y + h, z) - d(x, y - h, z), e = d(x, y, z + h) - d(x, y, z - h), L = hypot(a, b, e) || 1;
    nor[i] = a / L; nor[i + 1] = b / L; nor[i + 2] = e / L; const q = paint(x, y, z); C.setRGB(q[0] / 255, q[1] / 255, q[2] / 255, THREE.SRGBColorSpace); col[i] = C.r; col[i + 1] = C.g; col[i + 2] = C.b; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
// speckled stone: a colour, and flecks of another through it
export const stone = (a, b, k = 0.35, s = 1) => (x, y, z) => { const h = hash(floor(x * 60 * s), floor(y * 60 * s), floor(z * 60 * s)), t = h < k ? h / k * 0.7 : 0, v = 1 + lump(x * 0.7, y * 0.7, z * 0.7) * 0.07; return a.map((q, i) => max(0, min(255, (q + (b[i] - q) * t) * v))); };

// ── a king's head ── chin at y = 0, the brow about 0.85, facing +z
function face(x, y, z) {
  const X = abs(x);
  let d = smin(ell(x, y, z, 0, 0.52, 0, 0.37, 0.5, 0.42), ell(x, y, z, 0, 0.2, 0.12, 0.27, 0.22, 0.27), 0.16);
  d = smin(d, ell(X, y, z, 0.19, 0.38, 0.22, 0.13, 0.13, 0.13), 0.12);                                      // cheeks
  d = smax(d, -ell(X, y, z, 0.16, 0.6, 0.45, 0.13, 0.065, 0.09), 0.07);                                    // the eyes' hollows
  d = min(d, ell(X, y, z, 0.16, 0.595, 0.345, 0.092, 0.04, 0.045));                                       // eyes
  d = smin(d, cap(X, y, z, 0.05, 0.695, 0.405, 0.27, 0.685, 0.3, 0.018), 0.035);                          // brows
  d = smin(d, cap(x, y, z, 0, 0.64, 0.41, 0, 0.43, 0.49, 0.035, 0.05), 0.05); d = smin(d, ell(X, y, z, 0.05, 0.42, 0.45, 0.04, 0.032, 0.045), 0.03);   // nose
  d = smin(d, ell(x, y, z, 0, 0.3, 0.385, 0.14, 0.03, 0.055), 0.02); d = smin(d, ell(x, y, z, 0, 0.235, 0.375, 0.115, 0.034, 0.055), 0.02);          // lips
  d = smin(d, ell(x, y, z, 0, 0.09, 0.32, 0.1, 0.075, 0.08), 0.06);                                        // chin
  return min(d, smax(ell(X, y, z, 0.41, 0.53, 0.02, 0.055, 0.17, 0.11), -ell(X, y, z, 0.46, 0.55, 0.05, 0.03, 0.1, 0.05), 0.03));   // ears
}
const uraeus = (x, y, z, y0) => smin(cap(x, y, z, 0, y0, 0.42, 0, y0 + 0.17, 0.5, 0.05, 0.04), ell(x, y, z, 0, y0 + 0.1, 0.48, 0.075, 0.09, 0.04), 0.04);
function nemes(x, y, z) {   // the striped headcloth: over the head, out behind the ears, its two lappets down the chest
  const X = abs(x), rib = sin(y * 58) * 0.006, w = 0.5 + (0.75 - y) * 0.27;
  let d = smax(ell(x, y, z, 0, 0.62, -0.06, 0.47, 0.48, 0.5), 0.73 - y, 0.03);
  d = smin(d, smax(max(X - w, y - 0.9, -0.42 - y), max(z - 0.02 - (0.75 - y) * 0.06, -0.36 - z), 0.12), 0.06);
  return min(d, box(X, y, z, 0.36, -0.42, 0.27, 0.15, 0.36, 0.09, 0.05)) - rib;
}
// a bust: o.arm (which side keeps its arm), o.crown (a broken crown's base), o.beard, o.base (how far down it goes)
export function bust(o) {
  return (x, y, z) => {
    const X = abs(x); let d = min(face(x, y, z), nemes(x, y, z));
    d = min(d, uraeus(x, y, z, 0.82));
    if (o.beard) d = min(d, box(x, y, z + (y + 0.1) * 0.05, 0, -0.2, 0.36, 0.085 - y * 0.07, 0.25, 0.09, 0.03) + sin(y * 70) * 0.004);
    if (o.crown) d = min(d, max(hypot(x, z + 0.08) - 0.41 - (y - 1) * 0.1, abs(y - 1.03) - 0.13 - x * 0.1));
    let t = smin(cap(x, y, z, 0, -0.1, -0.05, 0, -0.5, -0.05, 0.24, 0.32), cap(X, y, z, 0, -0.62, -0.05, 0.78, -0.68, -0.05, 0.3, 0.27), 0.2);
    t = smin(t, ell(x, y, z, 0, -1.05, -0.02, 0.8, 0.75, 0.38), 0.2); t = smin(t, ell(X, y, z, 0.34, -0.92, 0.22, 0.32, 0.22, 0.14), 0.14);
    const s = o.arm; t = smin(t, cap(x, y, z, s * 0.95, -0.72, -0.05, s * 1.06, -1.5, 0.02, 0.23, 0.19), 0.1);
    if (o.hole) t = max(t, -(hypot(x + 0.52, y + 0.72) - 0.07));   // (the hole drilled in Ramesses' chest)
    d = min(d, t); d = max(d, o.base - y + lump(x * 1.4, 0, z * 2) * 0.05);
    return smax(d, (x * -s) - 0.98 + lump(1, y * 1.5, z * 1.5) * 0.08, 0.05);   // (the other arm, broken off at the shoulder)
  };
}
// a head by itself under the tall crown, as the red granite one from Karnak; or broken off across the brow (the Great Court's)
export function crowned(x, y, z) {
  let d = min(face(x, y, z), cap(x, y, z, 0, 0.1, -0.08, 0, -0.32, -0.08, 0.27, 0.32));
  const r = 0.44 + max(0, y - 0.8) * 0.17; d = min(d, smax(hypot(x, z + 0.03) - r, abs(y - 1.17) - 0.42, 0.03));
  d = smin(d, ell(x, y, z, 0, 1.62, -0.04, 0.34, 0.28, 0.34), 0.05); d = min(d, uraeus(x, y, z, 0.86));
  d = min(d, box(x, y, z, 0, -0.09, 0.34, 0.09, 0.14, 0.09, 0.03));
  return max(d, -0.3 - y + lump(x * 2, 0, z * 2) * 0.05);
}
export function brokenHead(x, y, z) {
  let d = min(face(x, y, z), ell(x, y, z, 0, 0.66, -0.12, 0.46, 0.5, 0.46)); d = min(d, smax(hypot(x, z + 0.04) - 0.46, abs(y - 0.95) - 0.22, 0.03));
  d = max(d, y - 1.12 - x * 0.2 + lump(x * 2, 1, z * 2) * 0.08); d = max(d, -z - 0.2 + lump(x * 2, y * 2, 0) * 0.08); return max(d, -0.02 - y + lump(x * 3, 0, z * 3) * 0.04, abs(x + 0.04) - 0.44 + lump(0, y * 2.4, z * 3) * 0.07);
}
// a fist and forearm (Amenhotep III's, 3.3 m), lying along x, the fist at +x
export function fist(x, y, z) {
  let d = cap(x, y, z, -1.55, 0.1, 0, 0.75, 0, 0, 0.36, 0.27); d = smin(d, box(x, y, z, 1.08, 0, 0, 0.34, 0.33, 0.34, 0.14), 0.12);
  for (let i = 0; i < 4; i++) { const f = -0.27 + i * 0.18; d = smin(d, cap(x, y, z, 1.0, 0.32, f, 1.52, 0.22, f, 0.098), 0.012); d = smin(d, cap(x, y, z, 1.54, 0.2, f, 1.46, -0.27, f, 0.1, 0.088), 0.012); }
  d = smin(d, cap(x, y, z, 0.95, -0.02, 0.38, 1.45, 0.02, 0.4, 0.12), 0.03); return max(d, -1.62 - x + lump(0, y * 3, z * 3) * 0.1);
}
// Sekhmet, lion-headed, on her throne, about 2.1 high
export function sekhmet(x, y, z) {
  const X = abs(x); let d = box(x, y, z, 0, 0.45, -0.18, 0.3, 0.45, 0.32, 0.02); d = min(d, box(x, y, z, 0, 1.1, -0.46, 0.13, 0.62, 0.05, 0.02), box(x, y, z, 0, 0.06, 0.32, 0.3, 0.06, 0.55, 0.02));
  d = min(d, smin(cap(X, y, z, 0.12, 0.95, -0.1, 0.12, 0.93, 0.42, 0.135, 0.11), cap(X, y, z, 0.12, 0.88, 0.43, 0.12, 0.18, 0.4, 0.1, 0.075), 0.06)); d = smin(d, cap(X, y, z, 0.12, 0.16, 0.42, 0.12, 0.14, 0.66, 0.065, 0.05), 0.04);
  let t = smin(ell(x, y, z, 0, 1.05, -0.2, 0.22, 0.3, 0.17), ell(x, y, z, 0, 1.36, -0.2, 0.27, 0.24, 0.17), 0.12); t = smin(t, ell(X, y, z, 0.12, 1.36, -0.05, 0.08, 0.08, 0.07), 0.05);
  t = smin(t, cap(X, y, z, 0.3, 1.48, -0.2, 0.32, 1.08, -0.18, 0.085, 0.07), 0.05); t = smin(t, cap(X, y, z, 0.32, 1.08, -0.16, 0.15, 1.04, 0.3, 0.065, 0.05), 0.04); d = smin(d, t, 0.04);
  let h = smin(ell(x, y, z, 0, 1.78, -0.14, 0.17, 0.18, 0.18), box(x, y, z, 0, 1.705, 0.02, 0.072, 0.062, 0.085, 0.045), 0.07); h = smin(h, ell(x, y, z, 0, 1.745, 0.1, 0.035, 0.022, 0.02), 0.015); h = smax(h, -box(x, y, z, 0, 1.688, 0.1, 0.06, 0.004, 0.05, 0.003), 0.012); h = smax(h, -ell(X, y, z, 0.07, 1.8, 0.05, 0.035, 0.022, 0.05), 0.02); h = smin(h, ell(X, y, z, 0.13, 1.93, -0.13, 0.05, 0.055, 0.03), 0.03);
  h = min(h, smax(ell(x, y, z, 0, 1.73, -0.2, 0.27, 0.27, 0.12), -9, 0.01) + sin(Math.atan2(y - 1.73, x) * 26) * 0.006); h = min(h, box(X, y, z, 0.17, 1.42, -0.06, 0.075, 0.2, 0.05, 0.03)); return min(d, h);
}
// a king standing in his long apron, cut off at the knee (Senusret III's, from Deir el-Bahri), about 1.4 high
export function standing(x, y, z) {
  const X = abs(x), s = 0.24; let d = min(face(x / s, (y - 1.08) / s, (z - 0.02) / s), nemes(x / s, (y - 1.08) / s, (z - 0.02) / s)) * s;
  let t = smin(cap(X, y, z, 0, 0.93, 0, 0.2, 0.91, 0, 0.085), ell(x, y, z, 0, 0.78, 0, 0.21, 0.2, 0.12), 0.08); t = smin(t, cap(x, y, z, 0, 0.7, 0, 0, 0.45, 0, 0.14, 0.17), 0.08);
  t = smin(t, box(x, y, z - (0.6 - y) * 0.16, 0, 0.3, 0.07, 0.14 + (0.6 - y) * 0.14, 0.3, 0.09, 0.03), 0.04); t = smin(t, cap(X, y, z, 0.27, 0.9, 0, 0.27, 0.5, 0.12, 0.062, 0.045), 0.02); return max(min(d, t), -y, box(x, y, z, 0, 0.7, 0, 1, 0.9, 1) );
}
// a lion lying down, facing +x, its head turned a little to +z; 2.89 long, 1.82 high (the Lion of Knidos)
export function lion(x, y, z) {
  const Z = abs(z); let d = smin(cap(x, y, z, -0.85, 0.72, 0, 0.45, 0.85, 0, 0.42, 0.46), ell(Z === z ? x : x, y, Z, -0.85, 0.55, 0.27, 0.5, 0.52, 0.24), 0.18);
  d = smin(d, cap(x, y, Z, -0.75, 0.16, 0.44, -0.2, 0.14, 0.46, 0.15, 0.13), 0.08); d = smin(d, cap(x, y, Z, 0.45, 0.22, 0.34, 1.32, 0.14, 0.32, 0.18, 0.14), 0.1); d = smin(d, cap(x, y, z, -1.25, 0.35, 0.2, -0.7, 0.1, 0.62, 0.07), 0.04);
  const c = 0.82, s = 0.57, u = (x - 0.7) * c + z * s, w = -(x - 0.7) * s + z * c, W = abs(w), curl = sin(u * 21 + sin(y * 17) * 1.4) * sin(y * 19 + w * 13) * 0.022;
  d = smin(d, ell(u, y, w, -0.02, 1.2, 0, 0.44, 0.58, 0.46) - curl, 0.1); let h = smin(ell(u, y, w, 0.26, 1.42, 0, 0.3, 0.27, 0.25), box(u, y, w, 0.52, 1.32, 0, 0.17, 0.14, 0.13, 0.08), 0.1);
  h = smax(h, -cap(u, y, w, 0.5, 1.235, 0, 0.8, 1.235, 0, 0.022), 0.03); h = smax(h, -ell(u, y, W, 0.5, 1.47, 0.13, 0.07, 0.05, 0.06), 0.04); h = smin(h, ell(u, y, w, 0.67, 1.41, 0, 0.05, 0.04, 0.07), 0.03); h = smin(h, ell(u, y, W, 0.08, 1.63, 0.2, 0.05, 0.08, 0.07), 0.03);
  return max(min(d, smin(d, h, 0.05)), -y);
}
// a scarab (the granite one of 1.53 m), its head at +z
export function scarab(x, y, z) {
  const X = abs(x); let d = smax(ell(x, y, z, 0, 0.35, -0.15, 0.56, 0.5, 0.66), -(X - 0.012) * 1 - max(0, z - 0.2) * 9, 0.02); d = smin(d, ell(x, y, z, 0, 0.36, 0.38, 0.5, 0.36, 0.3), 0.03); d = min(d, ell(x, y, z, 0, 0.3, 0.66, 0.26, 0.2, 0.16));
  d = smin(d, cap(X, y, z, 0.4, 0.25, 0.42, 0.5, 0.08, 0.72, 0.09, 0.07), 0.05); d = smin(d, cap(X, y, z, 0.5, 0.2, -0.05, 0.62, 0.07, -0.5, 0.08), 0.05); d = min(d, box(x, y, z, 0, 0.05, 0, 0.6, 0.06, 0.78, 0.04)); return max(d, -y);
}
// a mummy-shaped sarcophagus stood on its foot, 2.4 high
export function mummy(x, y, z) {
  let d = ell(x, y, z, 0, 1.45, 0, 0.42, 0.62, 0.24); d = smin(d, cap(x, y, z, 0, 1.3, 0, 0, 0.3, 0, 0.36, 0.23), 0.2); d = max(d, abs(z) - 0.25); d = smin(d, box(x, y, z, 0, 0.12, 0.05, 0.29, 0.12, 0.27, 0.05), 0.06);
  const s = 0.3; d = smin(d, face(x / s, (y - 1.93) / s, (z - 0.1) / s) * s, 0.03); d = min(d, smax(ell(x, y, z, 0, 2.1, 0.02, 0.2, 0.26, 0.19), z - 0.13, 0.03)); return min(d, box(abs(x), y, z, 0.15, 1.82, 0.19, 0.065, 0.2, 0.05, 0.03));
}
// a man in a cloak, knees drawn up: a block statue, about 1.3 high
export function blockman(x, y, z) {
  const s = 0.26, X = abs(x); let d = box(x, y, z, 0, 0.48, 0, 0.32, 0.42, 0.36, 0.12); d = smin(d, box(x, y, z, 0, 0.05, 0.05, 0.36, 0.06, 0.46, 0.02), 0.02); d = smin(d, cap(X, y, z, 0.12, 0.88, -0.14, 0.24, 0.84, -0.12, 0.1), 0.08);
  d = min(d, face(x / s, (y - 0.93) / s, (z + 0.02) / s) * s); return min(d, smax(ell(x, y, z, 0, 1.08, -0.05, 0.17, 0.17, 0.15), z - 0.06, 0.02), box(X, y, z, 0.13, 0.98, -0.02, 0.055, 0.1, 0.05, 0.03));
}
