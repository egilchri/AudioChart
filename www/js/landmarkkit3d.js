// The drawing tools Boston's hand-modelled landmarks share (bostonlandmarks3d.js, bostonlandmarks2.js): coloured quads gathered by
// material into one mesh each, outlines raised into walls, turned columns, rods, windows on a wall, roofs.
import * as THREE from 'three';
export const TAU = Math.PI * 2;

export function kit() {
  const B = {}, C = new THREE.Color();
  const K = {
    tri(k, a, b, c, col, out) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n); if (L < 1e-7) return;
      if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) { [b, c] = [c, b]; n.forEach((x, i) => { n[i] = -x; }); }
      const T = B[k] ??= { p: [], n: [], c: [] }; C.set(col); for (const q of [a, b, c]) { T.p.push(...q); T.n.push(n[0] / L, n[1] / L, n[2] / L); T.c.push(C.r, C.g, C.b); }
    },
    quad(k, a, b, c, d, col, out) { K.tri(k, a, b, c, col, out); K.tri(k, a, c, d, col, out); },
    prism(P, y0, y1, col, roof = null, P1 = P) {   // upright (or leaning in to P1) walls round an outline, and its lid
      let A = 0; P.forEach(([x, z], i) => { const [X, Z] = P[(i + 1) % P.length]; A += x * Z - X * z; }); const s = Math.sign(A);
      P.forEach((a, i) => { const j = (i + 1) % P.length, b = P[j], c = P1[j], d = P1[i]; K.quad('plain', [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], col, [(b[1] - a[1]) * s, 0.01, -(b[0] - a[0]) * s]); });
      if (roof != null) for (const t of THREE.ShapeUtils.triangulateShape(P1.map(p => new THREE.Vector2(...p)), [])) K.tri('plain', ...t.map(i => [P1[i][0], y1, P1[i][1]]), roof, [0, 1, 0]);
    },
    box(x, z, y0, y1, hx, hz, col, roof = col, turn = 0) { const c = Math.cos(turn), s = Math.sin(turn); K.prism([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]), y0, y1, col, roof); },
    turn(k, x, z, R, n, col) { for (let i = 0; i < n; i++) { const a = i * TAU / n, b = a + TAU / n, m = a + TAU / n / 2; for (let j = 0; j + 1 < R.length; j++) { const [r, y] = R[j], [q, h] = R[j + 1], P = (t, w, v) => [x + Math.cos(t) * w, v, z + Math.sin(t) * w], dy = h - y, dr = q - r; K.quad(k, P(a, r, y), P(b, r, y), P(b, q, h), P(a, q, h), col, [Math.cos(m) * dy, -dr, Math.sin(m) * dy]); } } },
    rod(a, b, r0, r1, col, n = 6, k = 'plain') {
      const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0); u.cross(d).normalize(); const v = d.clone().cross(u);
      const at = (e, i, r) => { const t = i * TAU / n, c = Math.cos(t) * r, s = Math.sin(t) * r; return [e[0] + u.x * c + v.x * s, e[1] + u.y * c + v.y * s, e[2] + u.z * c + v.z * s]; };
      for (let j = 0; j < n; j++) { const o = at([0, 0, 0], j + 0.5, 1); K.quad(k, at(a, j, r0), at(a, j + 1, r0), at(b, j + 1, r1), at(b, j, r1), col, o); }
    },
    // on the wall from a to b ([x, z]), facing out: a pane centred u metres along, w wide, y0 to y1, arched above that if `arch`
    wall(a, b, out) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], q = Math.hypot(...out), n = [out[0] / q, out[1] / q], o = [n[0], 0, n[1]], P = (u, y, e) => [a[0] + d[0] * u + n[0] * e, y, a[1] + d[1] * u + n[1] * e];
      const F = { L, P, pane(u, w, y0, y1, col, k = 'window', e = 0.1, arch = false) { const h = w / 2; K.quad(k, P(u - h, y0, e), P(u + h, y0, e), P(u + h, y1, e), P(u - h, y1, e), col, o); if (arch) for (let i = 0; i < 6; i++) { const s = i * Math.PI / 6, t = s + Math.PI / 6; K.tri(k, P(u, y1, e), P(u + Math.cos(s) * h, y1 + Math.sin(s) * h, e), P(u + Math.cos(t) * h, y1 + Math.sin(t) * h, e), col, o); } },
        frame(u, w, y0, y1, trim, glass, arch = false, t = 0.22) { F.pane(u, w + t * 2, y0 - t, y1 + (arch ? 0 : t), trim, 'plain', 0.06, arch); F.pane(u, w, y0, y1, glass, 'window', 0.12, arch); } };
      return F;
    },
    band(P, y0, y1, e, col) { K.prism(grow(P, e), y0, y1, col, col); },
    meshes: mats => Object.entries(B).map(([k, T]) => { const g = new THREE.BufferGeometry(); for (const [a, q] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) g.setAttribute(a, new THREE.Float32BufferAttribute(T[q], 3)); g.computeBoundingSphere(); return new THREE.Mesh(g, mats[k] || mats.plain); }),
  };
  return K;
}
export const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const area = P => P.reduce((A, [x, z], i) => { const [X, Z] = P[(i + 1) % P.length]; return A + x * Z - X * z; }, 0) / 2;
// an outline pushed out by e metres (in, if negative), its corners mitred
export function grow(P, e) {
  const s = Math.sign(area(P)), N = P.length;
  return P.map((p, i) => { const a = P[(i + N - 1) % N], b = P[(i + 1) % N], l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, m = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, n = [(p[1] - a[1]) / l * s, -(p[0] - a[0]) / l * s], q = [(b[1] - p[1]) / m * s, -(b[0] - p[0]) / m * s], k = e / Math.max(0.35, 1 + n[0] * q[0] + n[1] * q[1]); return [p[0] + (n[0] + q[0]) * k, p[1] + (n[1] + q[1]) * k]; });
}
// every wall of an outline, longer than `min`, with its outward side
export function walls(K, P, min, f) { const s = Math.sign(area(P)); P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) >= min) f(K.wall(a, b, [(b[1] - a[1]) * s, -(b[0] - a[0]) * s]), a, b); }); }
// a gable or hipped roof over a box, its ridge along x ('x') or z; `hip` how far the ridge stops short of each end
export function roof(K, x0, x1, z0, z1, y0, y1, along, hip, col, end = col) {
  const f = (u, y, w) => along === 'x' ? [u, y, w] : [w, y, u], [a, b, c, d] = along === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1], m = (c + d) / 2;
  for (const s of [c, d]) K.quad('plain', f(a, y0, s), f(b, y0, s), f(b - hip, y1, m), f(a + hip, y1, m), col, f(0, 1, Math.sign(s - m) * 0.5));
  for (const [e, q] of [[a, a + hip], [b, b - hip]]) K.tri('plain', f(e, y0, c), f(e, y0, d), f(q, y1, m), end, f(Math.sign(e - (a + b) / 2), hip ? 1 : 0, 0));
}
