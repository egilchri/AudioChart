// New York's landmarks along the helicopter tours (tours3d.js), in place of the plain blocks that stood for them: the Intrepid
// with her aircraft, the Concorde and the submarine Growler; the Empire State and Chrysler Buildings, One World Trade Center and
// the United Nations' General Assembly; the Statue of Liberty and Ellis Island (liberty3d.js, v1356). Each on its own OpenStreetMap footprint and to its published height; the Intrepid's
// outline is the map's and the places of what's on her deck are off New York State's aerial photograph (orthos.its.ny.gov). The
// steps of the two towers' shapes are by eye. design/nyc/tag_landmarks.py takes the plain blocks out of the building tiles.
// Fetched only for a bay with `landmarks: 'nyc'` in regions3d.js. Each in its own frame: x along `ang` (degrees north of east),
// y up from the ground, z to the right of x.
import * as THREE from 'three';
import { liberty, ellisHall } from './liberty3d.js';
import { riversideChurch } from './riverside3d.js';

const DEG = Math.PI / 180, TAU = Math.PI * 2;
const rand = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
function kit() {
  const B = {}, C = new THREE.Color();
  const K = {
    tri(k, a, b, c, col, out, U) {
      const T = B[k] ??= { p: [], n: [], c: [], u: [] }; let [ua, ub, uc] = U || [[0, 0], [0, 0], [0, 0]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n); if (L < 1e-7) return;
      if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; n.forEach((x, i) => { n[i] = -x; }); }
      C.set(col); for (const [q, w] of [[a, ua], [b, ub], [c, uc]]) { T.p.push(...q); T.n.push(n[0] / L, n[1] / L, n[2] / L); T.c.push(C.r, C.g, C.b); T.u.push(...w); }
    },
    quad(k, a, b, c, d, col, out, U) { K.tri(k, a, b, c, col, out, U && [U[0], U[1], U[2]]); K.tri(k, a, c, d, col, out, U && [U[0], U[2], U[3]]); },
    // upright walls round an outline [[x, z], …], its texture in metres / unit; and its lid
    prism(k, P, y0, y1, col, roof = null, lid = 'plain', P1 = P, unit = 1) {
      let A = 0, run = 0; P.forEach(([x, z], i) => { const [X, Z] = P[(i + 1) % P.length]; A += x * Z - X * z; }); const s = Math.sign(A);
      P.forEach((a, i) => { const j = (i + 1) % P.length, b = P[j], c = P1[j], d = P1[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) return;
        K.quad(k, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], col, [(b[1] - a[1]) * s, 0, -(b[0] - a[0]) * s], [[run, y0], [run + L, y0], [run + L, y1], [run, y1]].map(q => [q[0] / unit, q[1] / unit])); run += L; });
      if (roof != null) for (const [i, j, l] of THREE.ShapeUtils.triangulateShape(P1.map(p => new THREE.Vector2(...p)), [])) K.tri(lid, [P1[i][0], y1, P1[i][1]], [P1[j][0], y1, P1[j][1]], [P1[l][0], y1, P1[l][1]], roof, [0, 1, 0]);
    },
    box(k, x, z, y0, y1, hx, hz, col, roof = col, turn = 0, lid = 'plain') { const c = Math.cos(turn), s = Math.sin(turn); K.prism(k, [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]), y0, y1, col, roof, lid); },
    // a round thing from a to b, r0 thick at a and r1 at b
    rod(k, a, b, r0, r1, col, n = 8) {
      const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0); u.cross(d).normalize(); const v = d.clone().cross(u);
      for (let j = 0; j < n; j++) { const f = i => { const t = i * TAU / n; return [u.x * Math.cos(t) + v.x * Math.sin(t), u.y * Math.cos(t) + v.y * Math.sin(t), u.z * Math.cos(t) + v.z * Math.sin(t)]; }, p = f(j), q = f(j + 1), at = (e, w, r) => [e[0] + w[0] * r, e[1] + w[1] * r, e[2] + w[2] * r]; K.quad(k, at(a, p, r0), at(a, q, r0), at(b, q, r1), at(b, p, r1), col, [p[0] + q[0], p[1] + q[1], p[2] + q[2]]); }
    },
    meshes: mats => Object.entries(B).map(([k, T]) => { const g = new THREE.BufferGeometry(); for (const [a, q, n] of [['position', 'p', 3], ['normal', 'n', 3], ['color', 'c', 3], ['uv', 'u', 2]]) g.setAttribute(a, new THREE.Float32BufferAttribute(T[q], n)); g.computeBoundingSphere(); return new THREE.Mesh(g, mats[k] || mats.plain); }),
  };
  return K;
}
const sq = (hx, hz = hx) => [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]];

// ── a wall of windows: 8 × 8 bays, `night` the ones lit ──
function wallTex(bay, floor, paint, night) {
  const N = 8, S = 48, c = document.createElement('canvas'); c.width = c.height = N * S; const x = c.getContext('2d');
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { x.save(); x.translate(i * S, j * S); paint(x, S, rand(i + 1, j + 3), night); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / (N * bay), 1 / (N * floor)); return t;
}
const LAMP = r => r < 0.42 ? `rgb(${255 - r * 60},${205 - r * 90},${140 - r * 120})` : '#000';
// limestone piers running up, dark windows between, metal under each
const esbWall = (x, S, r, night) => { x.fillStyle = night ? '#000' : '#fff'; x.fillRect(0, 0, S, S); if (night) { x.fillStyle = LAMP(r); x.fillRect(S * 0.27, S * 0.12, S * 0.46, S * 0.5); return; } x.fillStyle = '#b9b7b0'; x.fillRect(S * 0.24, 0, S * 0.52, S); x.fillStyle = '#6d767c'; x.fillRect(S * 0.27, S * 0.12, S * 0.46, S * 0.5); };
// white brick, windows in upright ranks, dark brick between them
const chrWall = (x, S, r, night) => { x.fillStyle = night ? '#000' : '#fff'; x.fillRect(0, 0, S, S); if (night) { x.fillStyle = LAMP(r); x.fillRect(S * 0.26, S * 0.18, S * 0.48, S * 0.46); return; } x.fillStyle = '#c2c0ba'; x.fillRect(S * 0.2, 0, S * 0.6, S); x.fillStyle = '#6a7279'; x.fillRect(S * 0.26, S * 0.18, S * 0.48, S * 0.46); };
// glass, floor by floor
const glassWall = (x, S, r, night) => { if (night) { x.fillStyle = LAMP(r * 1.3); x.fillRect(0, 0, S, S); x.fillStyle = '#000'; x.fillRect(0, S * 0.8, S, S * 0.2); return; } const v = 226 + r * 29; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, 0, S, S); x.fillStyle = 'rgba(40,55,70,0.35)'; x.fillRect(0, S * 0.86, S, S * 0.14); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(0, 0, S * 0.05, S); };

function empireState() {   // 381 m to her roof, 443 to the tip
  const K = kit(), L = 0xe6dcc6, R = 0xa8a294, M = 0xb9bdbd;
  for (const [hx, hz, y0, y1] of [[64.7, 29.7, 0, 25], [45, 24, 25, 82], [38, 22.5, 82, 104], [28.5, 20.5, 104, 270], [25, 18.6, 270, 303], [21, 16, 303, 320]]) K.prism('esb', sq(hx, hz), y0, y1, L, R);
  for (const s of [-1, 1]) for (const [hx, y1] of [[9, 282], [6, 312]]) K.prism('esb', [[-hx, s * 20.5], [hx, s * 20.5], [hx, s * 21.3], [-hx, s * 21.3]], 104, y1 - 12, L, R);
  K.box('plain', 0, 0, 320, 327, 13, 11, M, R); K.box('plain', 0, 0, 327, 334, 9, 8.5, M);   // (the observatory, and the mast's foot)
  K.rod('beacon', [0, 334, 0], [0, 366, 0], 5.2, 4.6, 0xcfd6d8, 16); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8, c = Math.cos(a), s = Math.sin(a); K.quad('plain', [c * 4.6, 334, s * 4.6], [c * 8.6, 334, s * 8.6], [c * 6.2, 362, s * 6.2], [c * 4.4, 366, s * 4.4], M, [s, 0, -c]); }
  K.rod('beacon', [0, 366, 0], [0, 370, 0], 5.6, 5.4, 0xdfe4e5, 16); K.rod('beacon', [0, 370, 0], [0, 381, 0], 5, 1.7, 0xcfd6d8, 16); K.rod('plain', [0, 381, 0], [0, 408, 0], 1.5, 1.1, 0x9aa0a3); K.rod('plain', [0, 408, 0], [0, 443, 0], 0.8, 0.25, 0x9aa0a3, 6);
  return K;
}
function chrysler(P) {   // 319 m
  const K = kit(), W = 0xdedcd4, R = 0x9b9a94, S = 0xd3dade;
  K.prism('chr', P, 0, 56, W, R); for (const [h, y0, y1] of [[25, 56, 76], [21, 76, 101], [16.4, 101, 208]]) K.prism('chr', sq(h), y0, y1, W, R);
  for (const h of [16.7]) K.prism('plain', sq(h), 104.5, 107, 0x5d6165, R);   // (the dark frieze, with the car's radiator caps at its corners)
  for (const a of [1, -1]) for (const b of [1, -1]) { K.rod('steel', [a * 16.6, 107, b * 16.6], [a * 20, 109, b * 20], 1.1, 0.4, S, 6); K.rod('steel', [a * 16, 205, b * 16], [a * 21.5, 206.5, b * 21.5], 1.3, 0.5, S, 6); }
  // the crown: seven arches one above another on every side, each a barrel right through, both ways
  const N = 14, arch = (a, y, h) => Array.from({ length: N + 1 }, (_, i) => { const t = Math.PI * i / N; return [a * Math.cos(t), y + h * Math.sin(t) ** 0.8]; });
  for (let i = 0; i < 7; i++) {
    const a = 15.8 * (1 - i * 0.118), d = 16.2 * (1 - i * 0.122), y = 208 + i * 8.6, h = 15.5 + i * 0.7, A = arch(a, y, h);
    for (const turn of [0, 1]) { const at = (u, v, w) => turn ? [w, v, u] : [u, v, w];
      for (let j = 0; j < N; j++) { const [p, q] = [A[j], A[j + 1]]; K.quad('steel', at(p[0], p[1], -d), at(q[0], q[1], -d), at(q[0], q[1], d), at(p[0], p[1], d), S, at(p[0] + q[0], p[1] + q[1] - 2 * y, 0));
        for (const s of [-1, 1]) K.tri('steel', at(0, y, s * d), at(p[0], p[1], s * d), at(q[0], q[1], s * d), 0xc3ccd1, at(0, 0, s)); }
      for (let j = 1; j < 8 - (i >> 1); j++) { const n = 8 - (i >> 1), t = Math.PI * j / n, r = 0.83, X = a * r * Math.cos(t), Y = y + h * r * Math.sin(t) ** 0.8, w = 1.25 - i * 0.06, c = Math.cos(t), e = Math.sin(t); for (const s of [-1, 1]) K.tri('gold', at(X + e * w, Y - c * w, s * (d + 0.08)), at(X - e * w, Y + c * w, s * (d + 0.08)), at(X + c * 2.6, Y + e * 2.6, s * (d + 0.08)), 0x59656c, at(0, 0, s)); }   // (its triangular windows)
      for (const s of [-1, 1]) K.quad('steel', at(s * a, y - 3, -d), at(s * a, y - 3, d), at(s * a, y, d), at(s * a, y, -d), S, at(s, 0, 0)); }
  }
  K.rod('steel', [0, 272, 0], [0, 290, 0], 3.4, 1.3, S, 8); K.rod('steel', [0, 290, 0], [0, 319, 0], 1.3, 0.12, S, 8);
  return K;
}
function oneWTC() {   // 417 m to her parapet, 541 to the spire's tip: a square turning into another across eight tall triangles
  const K = kit(), c = (r, a) => [r * Math.cos(a), r * Math.sin(a)], B = [0, 1, 2, 3].map(i => c(46, i * TAU / 4)), T = [0, 1, 2, 3].map(i => c(31.4, (i + 0.5) * TAU / 4));
  K.prism('plain', B, 0, 57, 0xb9c6cc); for (let i = 0; i < 4; i++) { const a = B[i], b = B[(i + 1) % 4], t = T[i], u = T[(i + 3) % 4], m = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]), W = 44.4;
    K.tri('wtc', [a[0], 57, a[1]], [b[0], 57, b[1]], [t[0], 417, t[1]], 0x8fa9bd, m, [[0, 57], [L, 57], [L / 2, 417]]); K.tri('wtc', [u[0], 417, u[1]], [t[0], 417, t[1]], [a[0], 57, a[1]], 0xa9bfce, [a[0], 0, a[1]], [[0, 417], [W, 417], [W / 2, 57]]); }
  K.prism('plain', T, 410, 418, 0xc9d3d8, 0x7f888d); K.rod('plain', [0, 417, 0], [0, 424, 0], 19, 19, 0xdce2e4, 24); K.rod('beacon', [0, 424, 0], [0, 520, 0], 2.6, 1.2, 0xe6ebec, 8); K.rod('beacon', [0, 520, 0], [0, 541, 0], 1.1, 0.3, 0xe6ebec, 8);
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6; K.rod('plain', [18 * Math.cos(a), 424, 18 * Math.sin(a)], [1.6, 470, 0], 0.18, 0.18, 0xc0c8cb, 4); }
  return K;
}
function unAssembly(P) {   // the General Assembly: its long roof sagging between high ends, the little dome on it
  const K = kit(); let x0 = 1e9, x1 = -1e9; for (const [x] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } const Y = x => { const t = (x - x0) / (x1 - x0) * 2 - 1; return 16 + 7 * t * t; };
  const Q = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let j = 0; j < n; j++) Q.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); });
  let A = 0; Q.forEach(([x, z], i) => { const [X, Z] = Q[(i + 1) % Q.length]; A += x * Z - X * z; }); const s = Math.sign(A);
  Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length]; K.quad('plain', [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], Y(b[0]), b[1]], [a[0], Y(a[0]), a[1]], Math.abs(a[0] - b[0]) < Math.abs(a[1] - b[1]) ? 0x8ea3a0 : 0xe2ddcf, [(b[1] - a[1]) * s, 0, -(b[0] - a[0]) * s]); });
  for (const [i, j, l] of THREE.ShapeUtils.triangulateShape(Q.map(p => new THREE.Vector2(...p)), [])) K.tri('plain', ...[i, j, l].map(q => [Q[q][0], Y(Q[q][0]), Q[q][1]]), 0xb7b9b2, [0, 1, 0]);
  const m = (x0 + x1) / 2; for (let i = 0; i < 5; i++) { const a = i * TAU / 20, b = (i + 1) * TAU / 20; K.rod('plain', [m, 17 + 5 * Math.sin(a), 0], [m, 17 + 5 * Math.sin(b), 0], 9 * Math.cos(a) + 0.01, 9 * Math.cos(b) + 0.01, 0xa9b3ae, 20); }
  return K;
}

// ── the Intrepid: x to her bow, z to starboard; 0 is the water ──
const DECK = 16.6, HAZE = 0x8b969c, HAZE2 = 0x7c878e, PLATE = 0x6d777d;
function jet(K, x, z, y, a, L, col, o = {}) {   // a parked aircraft: nose along a
  const c = Math.cos(a), s = Math.sin(a), at = (u, v, w = 0) => [x + u * c - w * s, y + v, z + u * s + w * c], span = L * (o.span ?? 0.3), up = [0, 1, 0], b = L * 0.055, h = 1.7;
  K.rod('plain', at(-L * 0.5, h), at(L * 0.22, h), b * 0.8, b, col, 7); K.rod('plain', at(L * 0.22, h), at(L * 0.5, h - 0.15), b, 0.05, o.nose ?? col, 7); K.rod('plain', at(L * 0.12, h + b * 0.8), at(L * 0.28, h + b * 0.6), b * 0.55, b * 0.3, 0x22303a, 6);
  for (const q of [-1, 1]) { const sw = o.straight ? 0 : L * 0.2; K.quad('plain', at(L * 0.12, h, q * b), at(L * 0.12 - sw, h, q * span), at(-L * 0.06 - sw * 0.9, h, q * span), at(-L * 0.18, h, q * b), col, up);
    K.quad('plain', at(-L * 0.36, h, q * b), at(-L * 0.45, h, q * span * 0.45), at(-L * 0.52, h, q * span * 0.45), at(-L * 0.49, h, q * b), col, up); K.rod('plain', at(-L * 0.08, 0, q * b * 1.4), at(-L * 0.08, h, q * b), 0.12, 0.12, 0x30363a, 4); }
  K.quad('plain', at(-L * 0.28, h + b), at(-L * 0.44, h + b + L * 0.17), at(-L * 0.52, h + b + L * 0.17), at(-L * 0.48, h + b), o.tail ?? col, [-s, 0, c]); K.rod('plain', at(L * 0.3, 0), at(L * 0.3, h), 0.1, 0.1, 0x30363a, 4);
}
function intrepid(P) {
  const K = kit();
  // her hull under the flight deck: fine at the bow, flaring up to it, square aft
  const hb = [[-126, 11], [-110, 13.5], [-60, 14.6], [20, 14.6], [60, 12.8], [90, 8.4], [112, 3.6], [124, 0.3]], at = (T, x) => { for (let i = 0; i + 1 < T.length; i++) if (x <= T[i + 1][0]) { const t = (x - T[i][0]) / (T[i + 1][0] - T[i][0]); return T[i][1] + (T[i + 1][1] - T[i][1]) * Math.max(0, t); } return T.at(-1)[1]; };
  const X = []; for (let x = -126; x <= 124; x += 5) X.push(x); const rows = [[-2, 0.96, 0x2b2e30], [1.2, 1, 0x2b2e30], [1.21, 1, HAZE], [8.5, 1.05, HAZE], [14.4, 1.12, HAZE]], half = (x, r) => at(hb, x) * r[1] + Math.max(0, r[0]) / 14.4 * Math.max(0, (x - 40) / 84) * 6.5, sx = (x, r) => x + Math.max(0, r[0]) / 14.4 * Math.max(0, (x - 90) / 34) * 6;
  for (const s of [-1, 1]) for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j + 1 < rows.length; j++) { const p = (x, r) => [sx(x, r), r[0], s * half(x, r)]; K.quad('plain', p(X[i], rows[j]), p(X[i + 1], rows[j]), p(X[i + 1], rows[j + 1]), p(X[i], rows[j + 1]), rows[j][2], [0.15 * Math.max(0, (X[i] - 60) / 60), -0.1, s]); }
  K.box('plain', -126, 0, 0, 14.4, 0.4, 12, HAZE2); K.box('plain', -129, 0, 4, 9, 3.4, 8, HAZE2, PLATE);
  // hangar doors along her sides, dark, their shutters
  for (const s of [-1, 1]) for (const x of [-92, -64, -36, -4, 24, 48]) { const z = s * (at(hb, x) * 1.08 + 0.35); K.quad('plain', [x - 8, 7.6, z], [x + 8, 7.6, z], [x + 8, 13, z], [x - 8, 13, z], x % 3 ? 0x3c454b : 0x59636a, [0, 0, s]); }
  // the flight deck itself, on the map's outline, and its catwalks' edge
  K.prism('plain', P, 13.4, DECK, HAZE2, PLATE); const line = (x0, z0, x1, z1, w, col) => { const L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L * w, nz = (x1 - x0) / L * w; K.quad('plain', [x0 - nx, DECK + 0.06, z0 - nz], [x1 - nx, DECK + 0.06, z1 - nz], [x1 + nx, DECK + 0.06, z1 + nz], [x0 + nx, DECK + 0.06, z0 + nz], col, [0, 1, 0]); };
  line(-20, 6, 134, 1, 0.35, 0xe6e6de); line(-20, -7, 60, -20, 0.3, 0xe6e6de); for (const z of [-5.5, 7]) line(74, z, 136, z - 2, 0.5, 0x4d565c);
  for (const [x, s] of [[121, -1], [126, 1]]) { const w = s * 1.4; K.quad('plain', [x, DECK + 0.07, w - 1 + 4 * s], [x + 0.01, DECK + 0.07, w + 1 + 4 * s], [x - 9, DECK + 0.07, w + 1 + 4 * s], [x - 9, DECK + 0.07, w - 1 + 4 * s], 0xf0f0ea, [0, 1, 0]); }   // (her number, 11, at the bow)
  for (const z of [-9, 5]) K.box('plain', 141, z, DECK - 1.2, DECK - 0.4, 4.6, 1.1, 0xc9cfd2);   // (the bridle arresters)
  // the island: bridge, funnel, mast and its radars, the gun mounts fore and aft
  const Z = 21.5; K.box('plain', 2, Z, DECK, DECK + 6, 22, 4.6, HAZE); K.box('plain', 3, Z, DECK + 6, DECK + 11, 15, 4.2, HAZE); K.box('plain', 9, Z, DECK + 11, DECK + 14.6, 8, 4.4, HAZE); K.box('plain', 11.5, Z, DECK + 12.2, DECK + 13.5, 5.8, 4.55, 0x27333b); K.box('plain', 10, Z, DECK + 14.6, DECK + 17, 4.6, 3.2, HAZE); K.box('plain', 11, Z, DECK + 15.3, DECK + 16.4, 3.8, 3.35, 0x27333b);
  K.box('plain', -5, Z, DECK + 11, DECK + 20, 5.2, 2.9, HAZE, 0x24282a); K.box('plain', -5, Z, DECK + 18.6, DECK + 20.3, 5.4, 3.1, 0x33383b, 0x1b1e20);
  const m = DECK + 17; K.rod('plain', [5, m - 3, Z], [5, m + 19, Z], 0.55, 0.28, HAZE2); for (const s of [-1, 1]) K.rod('plain', [1.5, m - 5, Z + s * 2.4], [5, m + 9, Z], 0.3, 0.25, HAZE2, 6); K.box('plain', 5, Z, m + 8, m + 8.7, 2.6, 2.4, HAZE2); K.box('plain', 5, Z, m + 10.5, m + 14, 0.25, 3.6, 0xaab3b8, 0xaab3b8, 0.5); K.rod('plain', [5, m + 5, Z - 5], [5, m + 5, Z + 5], 0.16, 0.16, HAZE2, 5); K.rod('plain', [-9, DECK + 11, Z], [-9, DECK + 27, Z], 0.25, 0.12, HAZE2, 6);
  for (const [x, z] of [[-22, Z], [27, Z]]) { K.rod('plain', [x, DECK, z], [x, DECK + 3, z], 3.1, 2.8, HAZE, 12); K.box('plain', x, z, DECK + 3, DECK + 5.4, 2.6, 2.2, HAZE); for (const w of [-0.8, 0.8]) K.rod('plain', [x + (x < 0 ? -2 : 2), DECK + 4.4, z + w], [x + (x < 0 ? -7.6 : 7.6), DECK + 5.6, z + w], 0.18, 0.12, 0x4c555b, 6); }
  K.quad('beacon', [-6, DECK + 6.8, Z - 4.32], [-2, DECK + 6.8, Z - 4.32], [-2, DECK + 10.2, Z - 4.32], [-6, DECK + 10.2, Z - 4.32], 0xb1262b, [0, 0, -1]);
  // the shuttle's pavilion aft, a long white vault, and the smaller hall forward of it
  const vault = (x, z, hx, hz, y, h, turn, col) => { const c = Math.cos(turn), s = Math.sin(turn), q = (u, v, w) => [x + u * c - w * s, v, z + u * s + w * c], n = 10, A = i => { const t = Math.PI * i / n; return [Math.cos(t) * hz, y + h * 0.45 + h * 0.55 * Math.sin(t)]; };
    for (const e of [-1, 1]) { K.quad('plain', q(-hx, y, e * hz), q(hx, y, e * hz), q(hx, y + h * 0.45, e * hz), q(-hx, y + h * 0.45, e * hz), col, q(0, 0, e).map((v, i) => i === 1 ? 0 : v - (i ? z : x))); K.quad('plain', q(e * hx, y, -hz), q(e * hx, y, hz), q(e * hx, y + h * 0.45, hz), q(e * hx, y + h * 0.45, -hz), 0xd9dddc, [e * c, 0, e * s]); }
    for (let i = 0; i < n; i++) { const [a, b] = [A(i), A(i + 1)]; K.quad('plain', q(-hx, a[1], a[0]), q(hx, a[1], a[0]), q(hx, b[1], b[0]), q(-hx, b[1], b[0]), col, [-(a[0] + b[0]) * s, 6, (a[0] + b[0]) * c]); for (const e of [-1, 1]) K.tri('plain', q(e * hx, y + h * 0.45, 0), q(e * hx, a[1], a[0]), q(e * hx, b[1], b[0]), 0xd9dddc, [e * c, 0, e * s]); } };
  const px = (u, v) => { const e = (u - 658) * 0.2813, n = -(v - 691) * 0.2806; return [e * 0.9018 - n * 0.4321, -e * 0.4321 - n * 0.9018]; };   // (a place in the aerial photograph → hers)
  { const [x, z] = px(357, 522); vault(x, z, 36, 11.5, DECK, 15, 0.03, 0xeceeec); const [u, w] = px(533, 658); vault(u, w, 17, 9.5, DECK, 8, 0.03, 0xdfe2e1); }
  { const [x, z] = px(730, 652); K.box('plain', x, z, DECK - 0.5, DECK + 0.1, 9, 8.2, 0x6a4f41, 0x6a4f41); }   // (the edge elevator)
  const G = 0x9aa4aa, D = 0x3f4a55; const J = (u, v, a, L, col, o) => { const [x, z] = px(u, v); jet(K, x, z, DECK, a, L, col, o); };
  J(553, 571, 1.9, 13, 0xe4e6e4); J(583, 578, 1.9, 13, 0x4e7a45); J(607, 591, 1.9, 16, 0x7ab0d8); J(650, 607, 1.8, 17, G, { span: 0.32 }); J(685, 619, 1.8, 17, 0xb3bcc0, { span: 0.32 }); J(743, 653, -1.4, 12, 0xe8e6df, { straight: 1, span: 0.5, nose: 0xc23a2c });
  for (const [u, v, c] of [[772, 722, 0x5a6148], [787, 728, 0x8a3a30], [803, 733, 0x44506a], [818, 737, 0xc9b36a]]) J(u, v, 1.6, 14, c, { span: 0.12 });
  J(766, 793, -1.7, 15, D, { tail: 0xd8d8d2 }); J(790, 812, -1.7, 15, 0xc7cdd0); J(815, 828, -1.7, 15, 0x8d97a0, { tail: 0xc8a93a }); J(913, 803, 1.7, 13, 0xb8a67c); J(908, 885, -1.6, 13, 0x515a4c); J(934, 896, -1.7, 15, 0x34506f, { tail: 0xd9b93b }); J(960, 906, -1.7, 15, 0xe9eae6); J(1018, 940, -2.1, 19, 0xdfe2e0, { span: 0.36 });
  { const [x, z] = px(858, 846); jet(K, x, z, DECK, -1.6, 14, 0xc4cbce, { straight: 1, span: 0.55 }); for (let i = -3; i < 3; i++) { const f = i => 4.6 * Math.cos(i * TAU / 12); K.rod('plain', [x, DECK + 4.6 + i * 0.33, z], [x, DECK + 4.6 + (i + 1) * 0.33, z], f(i) + 0.01, f(i + 1) + 0.01, 0xeceeec, 14); } }   // (the Tracer, her radar dome on her back)
  // the A-12, black, long and flat, by the bow
  { const [x, z] = px(1030, 872), a = 0.02, c = Math.cos(a), s = Math.sin(a), q = (u, v, w) => [x + u * c - w * s, DECK + v, z + u * s + w * c], N = 0x1d2023; K.rod('plain', q(-13, 2, 0), q(8, 2.1, 0), 1.1, 0.95, N); K.rod('plain', q(8, 2.1, 0), q(17, 2, 0), 0.95, 0.06, N); for (const e of [-1, 1]) { K.quad('plain', q(5, 2, 0), q(-9, 2, e * 8.4), q(-12, 2, e * 8.4), q(-14, 2, 0), N, [0, 1, 0]); K.rod('plain', q(-13, 2, e * 5), q(-1, 2, e * 5), 0.9, 0.85, N); K.rod('plain', q(-1, 2, e * 5), q(1.6, 2, e * 5), 0.6, 0.05, N); K.quad('plain', q(-13.5, 2.7, e * 4.6), q(-9, 2.7, e * 4.8), q(-11, 5.6, e * 4), q(-13.5, 5.6, e * 4), N, [0, 0, e]); } }
  // on the pier's end, the Concorde: 62 m, her nose to the city
  { const [x, z] = px(362, 330), a = -0.09, c = Math.cos(a), s = Math.sin(a), y = 3.2, q = (u, v, w) => [x + u * c - w * s, y + v, z + u * s + w * c], W = 0xf4f4f0; K.rod('plain', q(-27, 6.4, 0), q(18, 6.2, 0), 1.2, 1.5, W, 12); K.rod('plain', q(18, 6.2, 0), q(31, 5.6, 0), 1.5, 0.05, W, 12); K.rod('plain', q(-31, 7, 0), q(-27, 6.4, 0), 0.1, 1.2, W, 12);
    const wing = [[17, 1.2], [8, 3.2], [-4, 5.4], [-14, 9.6], [-20, 12.8], [-23, 12.8], [-24, 1.2]]; for (const e of [-1, 1]) { for (let i = 1; i + 1 < wing.length; i++) K.tri('plain', q(wing[0][0], 5.6, e * wing[0][1]), q(wing[i][0], 5.5, e * wing[i][1]), q(wing[i + 1][0], 5.5, e * wing[i + 1][1]), W, [0, 1, 0]); K.box('plain', q(-19, 0, e * 6)[0], q(-19, 0, e * 6)[2], y + 3.7, y + 5.3, 5.5, 1.6, 0xb9bcbc, 0xb9bcbc, a); K.rod('plain', q(-13, 0, e * 4), q(-13, 5.4, e * 3.6), 0.25, 0.25, 0x6a6f72, 6); } K.rod('plain', q(12, 0, 0), q(12, 5.4, 0), 0.2, 0.2, 0x6a6f72, 6); K.quad('plain', q(-14, 7.6, 0), q(-26, 14.8, 0), q(-30, 14.8, 0), q(-28, 7.4, 0), W, [-s, 0, c]); K.quad('plain', q(-20, 11.2, 0.05), q(-26, 14.8, 0.05), q(-30, 14.8, 0.05), q(-29, 11.2, 0.05), 0x2b4a86, [-s, 0, c]); }
  // and the Growler, alongside to the north: 98 m, her missile hangars forward of the sail
  { const [x0, z0] = px(800, 503), [x1, z1] = px(1098, 654), a = Math.atan2(z1 - z0, x1 - x0), c = Math.cos(a), s = Math.sin(a), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, q = (u, v, w) => [mx + u * c - w * s, v, mz + u * s + w * c], N = 0x262a2c, S = [[-48, 0.1], [-38, 1.7], [-22, 3.2], [14, 4], [34, 3.4], [44, 1.8], [48, 0.1]];
    for (let i = 0; i + 1 < S.length; i++) { K.rod('plain', q(S[i][0], 0.4, 0), q(S[i + 1][0], 0.4, 0), S[i][1], S[i + 1][1], N, 12); K.quad('plain', q(S[i][0], 3.1, -S[i][1] * 0.5), q(S[i + 1][0], 3.1, -S[i + 1][1] * 0.5), q(S[i + 1][0], 3.1, S[i + 1][1] * 0.5), q(S[i][0], 3.1, S[i][1] * 0.5), 0x33383b, [0, 1, 0]); }
    for (const w of [-1.7, 1.7]) K.rod('plain', q(16, 3.4, w), q(38, 3, w * 0.8), 1.8, 1.3, N, 10); const [bx, , bz] = q(6, 0, 0); K.box('plain', bx, bz, 2, 9.4, 5, 1.3, N, N, a); for (const u of [4, 6.5, 8]) K.rod('plain', q(u, 9, 0), q(u, 12.5, 0), 0.18, 0.14, 0x4a5054, 5); }
  return K;
}

export function makeLandmarks({ wx, wz, data }) {
  const group = new THREE.Group(); group.name = "New York's landmarks"; const mats = [];
  const M = (o, day = 0.1, night = 0.1, glow = 0xffffff, own = true) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xffffff, ...o }); if (own) m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;'); }; m.userData = { day, night, glow: new THREE.Color(glow) }; mats.push(m); return m; };
  const lit = (bay, floor, f, k = 0.9) => M({ map: wallTex(bay, floor, f), emissiveMap: wallTex(bay, floor, f, true) }, 0, k, 0xffffff, false), plain = () => M({}, 0.1, 0.12, 0xffe2bc);
  const MAKE = {
    intrepid: P => intrepid(P).meshes({ plain: M({}, 0.1, 0.34, 0xffe8c8), beacon: M({}, 0.15, 0.7) }),
    esb: () => empireState().meshes({ plain: plain(), esb: lit(2.9, 3.75, esbWall), beacon: M({}, 0.15, 1.1) }),
    chrysler: P => chrysler(P).meshes({ plain: plain(), chr: lit(2.7, 3.6, chrWall), steel: M({}, 0.2, 0.5, 0xdfe8ff), gold: M({ emissive: 0xffffff }, 0, 6, 0xfff2c0) }),
    wtc: () => oneWTC().meshes({ plain: M({}, 0.12, 0.3), wtc: lit(3, 4.1, glassWall, 0.7), beacon: M({}, 0.2, 1.4) }),
    liberty: P => liberty(kit(), P, { plain: M({}, 0.1, 0.55, 0xffeccc), verdigris: M({}, 0.12, 0.85, 0xe6fff2), gold: M({}, 0.35, 1.6, 0xfff0c0), window: M({ emissive: 0xffffff }, 0, 4, 0xffe9b0) }),
    riverside: () => riversideChurch(kit(), { plain: M({}, 0.08, 0.35, 0xffe2bc), window: M({ emissive: 0xffffff }, 0, 2, 0xffc77a) }),
    ellis: () => ellisHall(kit(), { plain: M({}, 0.1, 0.4, 0xffe2bc), window: M({ emissive: 0xffffff }, 0, 3, 0xffc77a) }),
    un: P => unAssembly(P).meshes({ plain: M({}, 0.1, 0.35, 0xffe8c8) }),
  };
  const list = data.map(o => { const g = new THREE.Group(); g.position.set(wx(o.lon), o.g, wz(o.lat)); g.rotation.y = o.ang * DEG; g.visible = false; group.add(g); return { ...o, grp: g, built: false }; });
  const white = new THREE.Color(1, 1, 1); let dark = 0;
  const light = () => { for (const m of mats) { const { day, night, glow } = m.userData; m.emissive.copy(white).lerp(glow, dark); m.emissiveIntensity = day + (night - day) * dark; } };
  return { group, labels: list.map(o => ({ text: o.name, x: o.grp.position.x, y: o.g + o.y, z: o.grp.position.z, far: 2600 })),
    night(k) { dark = Math.min(1, Math.max(0, k)); light(); },
    update(cam) {   // each built when first within reach, one to a frame
      let one = false; for (const o of list) { const near = Math.hypot(o.grp.position.x - cam.x, cam.y, o.grp.position.z - cam.z) < (o.reach || 30000); if (near && !o.built && !one) { one = o.built = true; for (const m of MAKE[o.id](o.p)) o.grp.add(m); light(); } o.grp.visible = near && o.built; }
    } };
}
