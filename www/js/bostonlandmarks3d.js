// Boston's landmarks (v1362), in place of the plain blocks that stood for them: the State House, the Custom House Tower and the
// USS Constitution at her pier. Outlines are OpenStreetMap's, mapped part by part (www/data/landmarks/boston.json, written by
// design/boston/tag_landmarks.py, which also takes the plain blocks out of the building tiles). Heights: the State House's pinecone
// 155 ft and the tower's tip 496 ft as published; the tower's cornice off the USGS's lidar; the State House's cornices, ridges and
// dome scaled from an aerial photograph on Wikimedia Commons, the tower's upper stages from its published cross section and
// photographs. The ship: 204 ft long, 43.5 ft in beam, her place and heading off OpenStreetMap and the USDA's aerial photo, her
// masts scaled from a Navy photograph of her under way broadside on (about 54 m above the water). Windows and colours simplified
// by hand from photographs; the State House's long back and sides from one of its Ashburton Park front. Not surveyed.
// Fetched only for a bay with `landmarks: 'boston'` in regions3d.js. Each in its own frame, as nyclandmarks3d.js: x along `ang`
// (degrees north of east), y up from `g`, z to the right of x (toward its front, for the two buildings).
import * as THREE from 'three';
const DEG = Math.PI / 180, TAU = Math.PI * 2;

function kit() {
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
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const area = P => P.reduce((A, [x, z], i) => { const [X, Z] = P[(i + 1) % P.length]; return A + x * Z - X * z; }, 0) / 2;
// an outline pushed out by e metres (in, if negative), its corners mitred
function grow(P, e) {
  const s = Math.sign(area(P)), N = P.length;
  return P.map((p, i) => { const a = P[(i + N - 1) % N], b = P[(i + 1) % N], l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, m = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, n = [(p[1] - a[1]) / l * s, -(p[0] - a[0]) / l * s], q = [(b[1] - p[1]) / m * s, -(b[0] - p[0]) / m * s], k = e / Math.max(0.35, 1 + n[0] * q[0] + n[1] * q[1]); return [p[0] + (n[0] + q[0]) * k, p[1] + (n[1] + q[1]) * k]; });
}
// every wall of an outline, longer than `min`, with its outward side
function walls(K, P, min, f) { const s = Math.sign(area(P)); P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) >= min) f(K.wall(a, b, [(b[1] - a[1]) * s, -(b[0] - a[0]) * s]), a, b); }); }
// a gable or hipped roof over a box, its ridge along x ('x') or z; `hip` how far the ridge stops short of each end
function roof(K, x0, x1, z0, z1, y0, y1, along, hip, col, end = col) {
  const f = (u, y, w) => along === 'x' ? [u, y, w] : [w, y, u], [a, b, c, d] = along === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1], m = (c + d) / 2;
  for (const s of [c, d]) K.quad('plain', f(a, y0, s), f(b, y0, s), f(b - hip, y1, m), f(a + hip, y1, m), col, f(0, 1, Math.sign(s - m) * 0.5));
  for (const [e, q] of [[a, a + hip], [b, b - hip]]) K.tri('plain', f(e, y0, c), f(e, y0, d), f(q, y1, m), end, f(Math.sign(e - (a + b) / 2), hip ? 1 : 0, 0));
}

// ── the State House (Bulfinch, 1798; Brigham's yellow-brick annex, 1895; the white marble wings, 1917): y 0 is its front terrace
const BRICK = 0x9c4a38, WHITE = 0xeceae2, STONE = 0xb9b8b2, SLATE = 0x6d7075, LEAF = 0xf0c65a, GLASS = 0x39444c, MARBLE = 0xdfddd5, BUFF = 0xcdb287, TEAL = 0x7fa39a;
function stateHouse({ annex, west, east }) {
  const K = kit(), LOW = -12;
  // the annex behind: a marble ground storey, yellow brick, arched windows between white pilasters, a slate roof round a flat one
  K.prism(annex, LOW, 4, MARBLE); K.prism(annex, 4, 20, BUFF); K.band(annex, 3.7, 4.4, 0.35, WHITE); K.band(annex, 19.6, 20.6, 0.5, WHITE); K.prism(grow(annex, 0.9), 20.6, 21.5, WHITE, SLATE);
  { const box = (x0, x1, z0, z1) => { const P = rect(x0, x1, z0, z1), Q = grow(P, -5.5); K.prism(P, 21.4, 25.4, SLATE, 0xb4b2ab, Q); }; box(-29.2, 21.4, -123.4, -76); box(-26, 26, -76, -47); box(-26, 24, -48, -21); }
  K.box(-3.5, -99, 25.4, 27, 4, 19, 0x8d9698, 0x63737b); K.box(-1, -36, 25.4, 27.2, 6, 5, 0x8d9698, 0x63737b);   // (its skylights)
  K.turn('plain', -26.5, -59, [[13.6, 21.4], [4.5, 25.8], [0, 27]], 28, SLATE);   // (the bowed end on Hancock Street)
  walls(K, annex, 6, F => { if (F.P(0, 0, 0)[2] > -21 && F.P(F.L, 0, 0)[2] > -21) return; const n = Math.max(1, Math.round(F.L / 5.2)), w = F.L / n; for (let i = 0; i < n; i++) { const u = (i + 0.5) * w; F.frame(u, 1.5, -5.4, -2.6, WHITE, GLASS); F.frame(u, 1.6, -0.6, 2.4, WHITE, GLASS); F.frame(u, 1.7, 5.6, 8.2, WHITE, GLASS, true); F.frame(u, 1.9, 11.4, 15.2, WHITE, GLASS, true); if (i) F.pane(i * w, 0.75, 4.4, 19.6, WHITE, 'plain', 0.18); } });
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.62 + i * 0.095), t = 0.055, at = q => [-26.5 + Math.cos(q) * 12.95, -59 + Math.sin(q) * 12.95], F = K.wall(at(a - t), at(a + t), [Math.cos(a), Math.sin(a)]), u = F.L / 2; for (const [w, y, h, r] of [[1.6, -0.6, 2.4], [1.7, 5.6, 8.2, true], [1.9, 11.4, 15.2, true]]) { F.pane(u, w + 0.44, y - 0.22, h, WHITE, 'plain', 0.1, r); F.pane(u, w, y, h, GLASS, 'window', 0.16, r); } }
  // the wings: white, three rows of windows over a basement, hipped slate roofs
  for (const P of [west, east]) {
    K.prism(P, LOW, 17.2, MARBLE); K.band(P, -0.5, 0.1, 0.3, WHITE); K.band(P, 14.6, 15.1, 0.25, WHITE); K.prism(grow(P, 0.8), 17.2, 18.1, WHITE, SLATE);
    walls(K, P, 5, F => { const n = Math.max(1, Math.round(F.L / 3.9)), w = F.L / n; for (let i = 0; i < n; i++) { const u = (i + 0.5) * w; F.pane(u, 1.4, -4, -1.6, GLASS); F.pane(u, 1.5, 1.6, 4.8, GLASS); F.pane(u, 1.5, 6.6, 9.4, GLASS); F.pane(u, 1.5, 11, 13.6, GLASS); if (F.L < 19 && i) F.pane(i * w, 0.8, 5.6, 14.6, WHITE, 'plain', 0.25); } });
  }
  roof(K, -68.8, -52.6, -26.8, 24, 18.1, 21.4, 'z', 7, SLATE); roof(K, 52, 69, -31, 18.6, 18.1, 21.4, 'z', 7, SLATE); roof(K, -61, -22, -22.6, -5.4, 18.1, 21.2, 'x', 0, SLATE); roof(K, 22, 61, -24, -7.4, 18.1, 21.2, 'x', 0, SLATE);
  // Bulfinch's front: red brick on a granite foot, white cornice and balustrade
  const X = 26.3, Z0 = -9.6, Z1 = 10, body = rect(-X, X, Z0, Z1);
  K.prism(body, LOW, 2, STONE); K.prism(body, 2, 15.2, BRICK); K.band(body, 7.3, 7.7, 0.15, WHITE); K.band(body, 15.2, 16.4, 0.55, WHITE); K.prism(grow(body, 0.2), 16.4, 17.5, WHITE, 0xa3a5a5); roof(K, -X + 1, X - 1, Z0 + 1, Z1 - 1, 17.3, 21, 'x', 9, 0x95999b);
  const front = K.wall([-X, Z1], [X, Z1], [0, 1]);
  for (const s of [-1, 1]) {
    const side = K.wall([s * X, Z1], [s * X, Z0], [s, 0]);
    for (const [F, us] of [[front, [17, 20.2, 23.4].map(v => X + s * v)], [side, [4, 9.8, 15.6]]]) for (const u of us) { F.frame(u, 1.7, 3.1, 6.4, WHITE, GLASS); F.frame(u, 1.8, 9.2, 12, WHITE, GLASS, true); F.pane(u, 1.4, 0.2, 1.3, 0x3a3f42); }
  }
  // the portico: seven brick arches carrying white columns, paired at the ends
  const PX = 15.2, PZ = 15.3, por = rect(-PX, PX, Z1 - 0.2, PZ); K.prism(por, LOW, 1.6, STONE); K.prism(por, 1.6, 7.3, BRICK, 0xc9c6bd); K.band(por, 7.2, 7.8, 0.3, WHITE);
  { const F = K.wall([-PX, PZ], [PX, PZ], [0, 1]); for (let i = -3; i <= 3; i++) { F.pane(PX + i * 4.15, 2.5, 1.8, 5, 0x2f2422, 'plain', 0.08, true); if (i < 3) F.pane(PX + (i + 0.5) * 4.15, 0.7, 5.9, 6.6, WHITE, 'plain', 0.1); }
    for (const s of [-1, 1]) K.wall([s * PX, Z1], [s * PX, PZ], [s, 0]).pane(2.8, 2.4, 1.8, 5, 0x2f2422, 'plain', 0.08, true); }
  for (const z of [11.2, 13.9]) for (const x of z > 12 ? [-13.7, -12.6, -11.3, -10.4, -6.8, -2.3, 2.3, 6.8, 10.4, 11.3, 12.6, 13.7] : [-13.7, 13.7]) K.turn('plain', x, z, [[0.52, 7.8], [0.42, 8.2], [0.36, 14], [0.58, 14.8]], 9, WHITE);
  for (let i = -3; i <= 3; i++) { front.frame(X + i * 4.4, 1.7, 8.4, 11.6, WHITE, GLASS); front.pane(X + i * 4.4, 1.5, 12.7, 13.7, 0x4b4038, 'plain'); }
  K.prism(rect(-PX, PX, Z1, PZ - 0.5), 14.8, 16.6, WHITE, WHITE); K.prism(rect(-PX - 0.5, PX + 0.5, Z1, PZ), 16.6, 17.1, WHITE, 0xa3a5a5); for (const [a, b] of [[[-PX, PZ - 0.5], [PX, PZ - 0.5]], [[-PX, Z1], [-PX, PZ - 0.5]], [[PX, Z1], [PX, PZ - 0.5]]]) { K.rod([a[0], 18.2, a[1]], [b[0], 18.2, b[1]], 0.16, 0.16, WHITE, 4); const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8); for (let i = 0; i <= n; i++) K.box(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 17.1, 18.2, i % 5 ? 0.1 : 0.3, i % 5 ? 0.1 : 0.3, WHITE); }
  K.prism(rect(-8.5, 8.5, PZ, PZ + 1.2), LOW, 1.5, STONE, STONE); for (let i = 0; i < 9; i++) K.box(0, PZ + 1.6 + i * 0.5, LOW, 1.35 - i * 0.18, 6.2, 0.3, STONE);   // (its steps)
  // the attic over it, with a pediment before and behind, and the green roof the dome stands on
  const A = 9.6, attic = rect(-A, A, Z0, Z1 - 0.6); K.prism(attic, 16, 22.6, BRICK); K.band(attic, 22.6, 23.3, 0.5, WHITE); roof(K, -A - 0.7, A + 0.7, Z0 - 0.4, Z1 - 0.1, 23.3, 27.8, 'z', 0, TEAL, BRICK);
  for (const [z, o] of [[Z1 - 0.6, 1], [Z0, -1]]) { const F = K.wall([-A, z], [A, z], [0, o]); for (const u of [-6.6, -2.2, 2.2, 6.6]) F.frame(A + u, 1.7, 18.6, 20.9, WHITE, GLASS, Math.abs(u) > 5); for (const u of [-9, -8.1, -4.9, -4.1, -0.45, 0.45, 4.1, 4.9, 8.1, 9]) F.pane(A + u, 0.5, 17.6, 22.6, WHITE, 'plain', 0.16); for (const s of [-1, 1]) K.rod([s * (A + 0.8), 23.4, z + o * 0.55], [0, 27.9, z + o * 0.55], 0.34, 0.34, WHITE, 4); }
  // the drum, the gilt dome, and the lantern with its pinecone 155 feet up
  K.turn('plain', 0, 0, [[8.1, 23.3], [8.1, 28.4], [8.4, 28.5], [8.4, 29.2], [7.7, 29.3]], 40, WHITE); { const D = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * 1.4; D.push([7.6 * Math.cos(t), 29.3 + 9.1 * Math.sin(t)]); } K.turn('gold', 0, 0, D, 48, LEAF); }
  K.turn('plain', 0, 0, [[1.9, 38], [1.9, 38.9], [1.3, 38.9], [1.3, 42.4], [1.9, 42.5], [1.9, 43], [1.1, 43.1]], 16, WHITE); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8, c = Math.cos(a), s = Math.sin(a); K.turn('plain', c * 1.62, s * 1.62, [[0.17, 38.9], [0.15, 42.4]], 5, WHITE); K.box(Math.cos(a + 0.39) * 1.31, Math.sin(a + 0.39) * 1.31, 39.4, 41.8, 0.04, 0.3, GLASS, GLASS, a + 0.39); }
  K.turn('plain', 0, 0, [[1.1, 43], [1, 44.6]], 12, WHITE); K.turn('gold', 0, 0, [[1.15, 44.6], [0.9, 45.2], [0.25, 45.7], [0.3, 46], [0.5, 46.4], [0.36, 46.9], [0, 47.3]], 12, LEAF);
  return K;
}

// ── the Custom House (Ammi Young, 1849) and the tower Peabody and Stearns stood on it (1915): y 0 the street, 151.2 m to its tip
const GRANITE = 0xcbc7ba, GRAN2 = 0xb4b0a4, GRAN3 = 0xdcd8cc, CLOCK = 0x4e565b, CUPRO = 0x6fa58f;
function customHouse() {
  const K = kit(), HX = 13, HZ = 10, WX = 12.4;
  // the old Greek temple: a podium, engaged columns all round, a pediment at each end of its long granite roof
  for (const s of [-1, 1]) {
    const a = s * 9.5, b = s * 19.3, e = s * 21.9, z0 = Math.min(a, e), z1 = Math.max(a, e);
    K.prism(rect(-WX, WX, z0, z1), -3, 3.5, GRAN2, GRAN2); K.prism(rect(-WX + 0.7, WX - 0.7, Math.min(a, b), Math.max(a, b)), 3.5, 13.4, GRANITE);
    K.prism(rect(-WX, WX, z0, z1), 12.2, 14.4, GRANITE, GRANITE); K.prism(rect(-WX - 0.5, WX + 0.5, Math.min(a, e + s * 0.4), Math.max(a, e + s * 0.4)), 14.4, 15, GRAN3, GRAN3);
    roof(K, -WX - 0.5, WX + 0.5, Math.min(a, e + s * 0.3), Math.max(a, e + s * 0.3), 15, 19, 'z', 0, 0xbdb9ac, GRANITE); for (const t of [-1, 1]) K.rod([t * (WX + 0.5), 15.1, e + s * 0.3], [0, 19.1, e + s * 0.3], 0.35, 0.35, GRAN3, 4);
    const col = (x, z) => K.turn('plain', x, z, [[0.92, 3.5], [0.74, 11.2], [1.08, 11.8], [1.08, 12.2]], 12, GRAN3); for (let i = 0; i < 6; i++) col((i - 2.5) * 4.5, s * 20.75); for (const t of [-1, 1]) for (const z of [12, 16]) col(t * (WX - 0.4), s * z);
    const F = K.wall([-WX + 0.7, b], [WX - 0.7, b], [0, s]); for (let i = -2; i <= 2; i++) { F.pane(F.L / 2 + i * 4.5, 1.7, 4, 7.2, GLASS); F.pane(F.L / 2 + i * 4.5, 1.7, 8.4, 11.2, GLASS); }
    for (const t of [-1, 1]) { const G = K.wall([t * (WX - 0.7), a], [t * (WX - 0.7), b], [t, 0]); for (const u of [4.5, 8.4]) { G.pane(u, 1.6, 4, 7.2, GLASS); G.pane(u, 1.6, 8.4, 11.2, GLASS); } }
  }
  // the two old street porticoes, their columns still standing before the tower's foot
  for (const s of [-1, 1]) { K.prism(rect(Math.min(s * 12, s * 14.6), Math.max(s * 12, s * 14.6), -9.5, 9.5), -3, 3.5, GRAN2, GRAN2); K.prism(rect(Math.min(s * 12, s * 14.6), Math.max(s * 12, s * 14.6), -9.5, 9.5), 12.2, 15, GRANITE, GRAN3); for (let i = 0; i < 6; i++) K.turn('plain', s * 13.9, (i - 2.5) * 3.45, [[0.88, 3.5], [0.72, 11.2], [1, 11.8], [1, 12.2]], 12, GRAN3); }
  // the shaft
  const S = rect(-HX, HX, -HZ, HZ), faces = (X, Z, f) => { for (const s of [-1, 1]) { f(K.wall([-X, s * Z], [X, s * Z], [0, s]), X); f(K.wall([s * X, -Z], [s * X, Z], [s, 0]), Z); } };
  K.prism(S, -3, 73, GRANITE); K.band(S, 15, 16, 0.4, GRAN3); K.band(S, 24.5, 25.4, 0.4, GRAN3); K.band(S, 73, 74.4, 0.6, GRAN3);
  faces(HX, HZ, (F, h) => {
    const g = h * 0.44; for (let r = 0; r < 11; r++) { const y = 26.8 + r * 4.15; for (const c of [-1, 0, 1]) for (const q of [-0.85, 0.85]) F.pane(h + c * g + q, 1.25, y, y + 2.35, GLASS); for (const q of [-1, 1]) if (r % 2) F.pane(h + q * h * 0.86, 0.5, y, y + 1.8, GLASS); }
    for (const c of [-1, 0, 1]) { F.pane(h + c * g, 3, 17.2, 23.2, 0x4d6a62); F.pane(h + c * g, 0.3, 17.2, 23.2, GRAN3, 'plain', 0.2); }
    F.pane(h, h * 1.44, 73.2, 88, 0x5b625f, 'plain', 0.62);   // (the tall loggia, its bronze-green spandrels between the columns)
    for (const c of [-1, 0, 1]) { for (let r = 0; r < 3; r++) for (const q of [-0.8, 0.8]) F.pane(h + c * g + q, 1.35, 75 + r * 4.5, 77.9 + r * 4.5, GLASS, 'window', 0.7); for (const y of [78.1, 82.6]) F.pane(h + c * g, 3.2, y, y + 1.2, CUPRO, 'plain', 0.72); }
    for (const c of [-1.5, -0.5, 0.5, 1.5]) { const [x, , z] = F.P(h + c * g, 0, 0.75); K.turn('plain', x, z, [[0.75, 74.4], [0.6, 87], [0.95, 88]], 10, GRAN3); }
    for (const q of [-1, 1]) for (const y of [77, 82]) F.pane(h + q * h * 0.86, 0.5, y, y + 1.8, GLASS, 'window', 0.7);
  });
  K.prism(grow(S, 0.5), 74.4, 88, GRANITE);   // (behind the loggia)
  K.band(S, 88, 90.2, 0.9, GRANITE); K.prism(grow(S, 0.9), 90.2, 91, GRAN2, null, grow(S, 1.8)); K.prism(grow(S, 1.8), 91, 92.4, GRAN3, GRAN3);
  // the stepped attic with its eagles at the corners, drawing in to the clock's stage
  const C = rect(-8.3, 8.3, -8.2, 8.2); K.prism(rect(-11.8, 11.8, -9.3, 9.3), 92.4, 97.5, GRANITE, GRAN3); K.band(rect(-11.8, 11.8, -9.3, 9.3), 97, 97.8, 0.4, GRAN3); K.prism(rect(-10.3, 10.3, -9, 9), 97.8, 101, GRANITE, GRAN3); K.prism(grow(C, 1.4), 101, 105.5, GRANITE, null, C);
  faces(11.8, 9.3, (F, h) => { for (const c of [-1, 0, 1]) F.pane(h + c * 3.4, 1.2, 93.8, 96, GLASS); });
  for (const a of [-1, 1]) for (const b of [-1, 1]) { K.box(a * 10.8, b * 8.3, 97.8, 100.2, 1.3, 1.3, GRAN2); K.box(a * 11, b * 8.5, 100.2, 101.6, 0.7, 0.7, GRAN2); K.box(a * 11.1, b * 8.6, 101.6, 102.3, 0.4, 0.4, GRAN2); }
  // the clock, 22 feet across on every side
  K.prism(C, 101, 122, GRANITE);
  faces(8.3, 8.2, (F, h) => {
    for (let i = 0; i < 6; i++) for (const y of [105.3, 107.2]) F.pane(h + (i - 2.5) * 1.05, 0.72, y, y + 1.5, GLASS); F.pane(h, 8.4, 109.6, 118.4, GRAN3, 'plain', 0.08);
    const n = 32, y0 = 114, ring = (r, col, k, e) => { for (let i = 0; i < n; i++) { const a = i * TAU / n, b = a + TAU / n; const o = F.P(0, 0, 1), q = F.P(0, 0, 0); K.tri(k, F.P(h, y0, e), F.P(h + Math.cos(a) * r, y0 + Math.sin(a) * r, e), F.P(h + Math.cos(b) * r, y0 + Math.sin(b) * r, e), col, [o[0] - q[0], 0, o[2] - q[2]]); } };
    ring(3.55, GRAN2, 'plain', 0.12); ring(3.35, CLOCK, 'clock', 0.18); ring(1.9, GRAN3, 'clock', 0.22); ring(1.55, CLOCK, 'clock', 0.26);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12, c = Math.cos(a), s = Math.sin(a); K.rod(F.P(h + c * 2.25, y0 + s * 2.25, 0.3), F.P(h + c * 3, y0 + s * 3, 0.3), 0.1, 0.13, 0xf0ead8, 4, 'clock'); }
    for (const q of [-1, 1]) for (const y of [104.5, 110, 115.5]) F.pane(h + q * 6.6, 0.55, y, y + 1.9, GLASS);
  });
  // the balcony, its copper rail, the stage above and the pyramid
  K.prism(C, 121, 122.4, GRAN2, null, grow(C, 1.7)); K.prism(grow(C, 1.7), 122.4, 123, GRAN3, GRAN3); K.prism(grow(C, 1.75), 123, 124.2, CUPRO, 0x9a988e); 
  const D = rect(-7.4, 7.4, -7.3, 7.3); K.prism(D, 122, 130, GRANITE); K.band(D, 128.6, 129.4, 0.5, GRAN3); K.band(D, 130, 130.8, 0.7, GRAN3);
  faces(7.4, 7.3, (F, h) => { F.pane(h, 8.6, 125.2, 127.9, 0x33393c); for (const q of [-3.1, -1.05, 1.05, 3.1]) F.pane(h + q, 0.55, 125.2, 127.9, GRAN3, 'plain', 0.25); });
  for (const a of [-1, 1]) for (const b of [-1, 1]) K.box(a * 7.2, b * 7.1, 130.8, 132.4, 0.8, 0.8, GRAN3);
  const E = rect(-6.6, 6.6, -6.5, 6.5), T = rect(-1.05, 1.05, -1.05, 1.05); K.prism(E, 130.8, 147.6, GRAN2, GRAN3, T);
  for (const [r, m] of [[0, 3], [1, 3], [2, 2], [3, 1]]) { const y = 132.8 + r * 3.1, h = 6.6 - (y + 1 - 130.8) * 0.33; for (let i = 0; i < m; i++) { const u = (i - (m - 1) / 2) * 2.5; for (const s of [-1, 1]) { K.box(u, s * (h - 0.1), y, y + 1.7, 0.55, 0.5, GRAN3); K.box(u, s * (h + 0.42), y + 0.3, y + 1.5, 0.32, 0.03, 0x32383b); K.box(s * (h - 0.1), u, y, y + 1.7, 0.5, 0.55, GRAN3); K.box(s * (h + 0.42), u, y + 0.3, y + 1.5, 0.03, 0.32, 0x32383b); } } }
  K.turn('plain', 0, 0, [[1.5, 147.5], [1.4, 148.2], [0.8, 148.4], [0.55, 149.8], [0.12, 151.2], [0, 151.2]], 10, 0xa9b0b0);
  return K;
}

// ── the USS Constitution (1797): x to her bow, z to starboard, y 0 the water; her yards crossed, her sails off
const HULL = 0x1d1f20, COP = 0x8f4a35, STRIPE = 0xeeebe0, SPAR = 0x26282a, MAST = 0xe9e6dc, PINE = 0x8a5632, DECKW = 0xa99878, ROPE = 0x2b2a28;
function constitution() {
  const K = kit(), lerp = (T, x) => { for (let i = 0; i + 1 < T.length; i++) if (x <= T[i + 1][0]) { const t = Math.max(0, (x - T[i][0]) / (T[i + 1][0] - T[i][0])); return T[i][1] + (T[i + 1][1] - T[i][1]) * t; } return T.at(-1)[1]; };
  // half her beam at the water, at the gundeck and at the rail (she draws in above the guns), and her sheer
  const wl = [[-26.5, 0.6], [-22, 4.4], [-14, 6.1], [0, 6.55], [12, 6.4], [19, 4.9], [24, 2.4], [27, 0.15]], gd = [[-27.5, 4.9], [-20, 6.1], [-10, 6.65], [8, 6.65], [17, 5.9], [23, 4], [26.6, 1.6], [28, 0.15]], rl = [[-28.6, 4.5], [-20, 5.5], [-10, 5.9], [8, 5.95], [17, 5.5], [23, 4], [27, 1.7], [28.6, 0.2]], sh = [[-28.6, 1.15], [-14, 0.25], [0, 0], [14, 0.4], [28.6, 1.4]];
  const X = []; for (let i = 0; i <= 44; i++) X.push(-1 + i / 22);
  const R = [[-1.5, wl, 27, -26.5, COP], [0.55, wl, 27.2, -26.6, COP], [0.551, wl, 27.2, -26.6, HULL], [3.7, gd, 28, -27.5, HULL], [3.701, gd, 28, -27.5, STRIPE], [4.95, gd, 28.1, -27.7, STRIPE], [4.951, gd, 28.1, -27.7, HULL], [7.3, rl, 28.6, -28.6, HULL]];
  const pt = (t, r, s) => { const [y, T, b, a] = r, x = a + (b - a) * (t + 1) / 2, sc = T === wl ? 27 / 27 : 1; return [x, y + (y > 1 ? lerp(sh, x) : 0), s * lerp(T, x) * sc]; };
  for (const s of [-1, 1]) for (let i = 0; i < 44; i++) for (let j = 0; j + 1 < R.length; j++) { if (R[j + 1][0] - R[j][0] < 0.01) continue; K.quad('plain', pt(X[i], R[j], s), pt(X[i + 1], R[j], s), pt(X[i + 1], R[j + 1], s), pt(X[i], R[j + 1], s), R[j][4], [0, 0.05, s]); }
  // inside the bulwarks, the spar deck
  const DY = 6, rail = R[7]; for (let i = 0; i < 44; i++) { const a = pt(X[i], rail, 1), b = pt(X[i + 1], rail, 1), y = x => DY + lerp(sh, x); K.quad('plain', [a[0], y(a[0]), -a[2]], [b[0], y(b[0]), -b[2]], [b[0], y(b[0]), b[2]], [a[0], y(a[0]), a[2]], DECKW, [0, 1, 0]); for (const s of [-1, 1]) K.quad('plain', [a[0], a[1], s * a[2]], [b[0], b[1], s * b[2]], [b[0], b[1] + 0.02, s * (b[2] - 0.35)], [a[0], a[1] + 0.02, s * (a[2] - 0.35)], HULL, [0, 1, 0]); }
  // her gunports, fifteen a side, their guns run in; the spar deck's openings above
  for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const x = -23.5 + i * 3.2, t = lerp(sh, x), z = q => s * (lerp(gd, q) + 0.04); K.quad('plain', [x - 0.5, 3.8 + t, z(x - 0.5)], [x + 0.5, 3.8 + t, z(x + 0.5)], [x + 0.5, 4.8 + t, z(x + 0.5)], [x - 0.5, 4.8 + t, z(x - 0.5)], 0x141414, [0, 0, s]); if (i < 13 && i !== 7) K.rod([x + 0.6, DY + 0.6 + t, s * (lerp(rl, x) - 1.6)], [x + 0.6, DY + 0.75 + t, s * (lerp(rl, x) - 0.15)], 0.26, 0.18, 0x1a1a1a, 6); }
  // the stern: a black transom with a row of white-framed windows, and the quarter galleries
  { const p = (r, s) => pt(-1, R[r], s); for (const [a, b] of [[0, 1], [2, 3], [3, 5], [6, 7]]) K.quad('plain', p(a, -1), p(a, 1), p(b, 1), p(b, -1), a ? HULL : COP, [-1, 0, 0]);
    for (let i = 0; i < 6; i++) { const z = (i - 2.5) * 1.35; K.quad('plain', [-28.12, 4.95, z - 0.45], [-28.12, 4.95, z + 0.45], [-28.4, 6.5, z + 0.45], [-28.4, 6.5, z - 0.45], STRIPE, [-1, 0, 0]); K.quad('window', [-28.2, 5.1, z - 0.32], [-28.2, 5.1, z + 0.32], [-28.45, 6.35, z + 0.32], [-28.45, 6.35, z - 0.32], 0x4b565c, [-1, 0, 0]); }
    for (const y of [4.6, 6.9]) K.rod([-28.2 - (y - 4.6) * 0.15, y, -4.6], [-28.2 - (y - 4.6) * 0.15, y, 4.6], 0.1, 0.1, STRIPE, 4); for (const s of [-1, 1]) { K.box(-25.8, s * 5.25, 4.2, 7.6, 1.7, 0.6, HULL); for (const x of [-26.8, -25.8, -24.8]) K.box(x, s * 5.87, 5.3, 6.6, 0.32, 0.03, STRIPE); } }
  // the beakhead: white scrolls rising to the billet, under the bowsprit
  const B = [28, 5.6], tip = [32.4, 8.6]; for (const s of [-1, 1]) { K.tri('plain', [26.6, 6.6, s * 1.6], [27.6, 2.4, s * 0.12], [tip[0], tip[1], s * 0.12], HULL, [0, 0, s]); K.tri('plain', [26.6, 6.6, s * 1.6], [tip[0], tip[1], s * 0.12], [27, 8.6, s * 1.7], HULL, [0, 0, s]); for (const [y, z] of [[6.7, 1.75], [7.6, 1.8], [8.6, 1.85]]) K.rod([26.4, y, s * z], [tip[0], tip[1] - (8.6 - y) * 0.35, s * 0.2], 0.1, 0.08, STRIPE, 4); K.rod([27.7, 2.6, s * 0.2], [tip[0], tip[1] - 0.8, s * 0.2], 0.13, 0.1, STRIPE, 4); } K.turn('plain', tip[0], 0, [[0.05, 7.6], [0.45, 8.4], [0.3, 9], [0, 9.2]], 7, STRIPE);
  // what's on deck: hatches, the boats amidships, the capstan, the wheel, hammocks along the rail
  for (const [x, l, w] of [[9, 2.2, 1.3], [3, 3.4, 1.6], [-12, 1.6, 1.2], [-17, 1.4, 1.2]]) K.box(x, 0, DY, DY + 0.7, l, w, 0x6f4a33, 0x3a3027);
  for (const z of [-1.7, 1.7]) for (let i = 0; i < 8; i++) { const f = t => 1.05 * Math.sqrt(Math.max(0, 1 - t * t)), a = -1 + i / 4, b = a + 0.25; K.rod([2 + a * 4.4, DY + 1.5, z], [2 + b * 4.4, DY + 1.5, z], f(a) + 0.02, f(b) + 0.02, i % 2 ? 0xe4e0d4 : 0xe4e0d4, 7); }
  K.turn('plain', -14.5, 0, [[0.5, DY], [0.4, DY + 0.8], [0.7, DY + 0.9], [0.7, DY + 1.3], [0, DY + 1.35]], 8, 0x4a3022); K.rod([-21.4, DY + 1.2, -0.05], [-21.2, DY + 1.2, 0.05], 0.8, 0.8, 0x6a4128, 10); K.box(-21, 0, DY, DY + 1.2, 0.25, 0.5, 0x4a3022);
  for (const s of [-1, 1]) for (let i = 4; i < 40; i++) { const a = pt(X[i], rail, s), b = pt(X[i + 1], rail, s); K.rod([a[0], a[1] + 0.25, a[2] - s * 0.18], [b[0], b[1] + 0.25, b[2] - s * 0.18], 0.24, 0.24, 0x3a3d3d, 5); }
  // the masts: lower mast white with its top, topmast and topgallant of varnished pine; [x, lower to, topmast to, truck, scale, rake]
  const line = (a, b, r = 0.05, c = ROPE) => K.rod(a, b, r, r, c, 3), M = [[15.4, 22.5, 36, 52, 0.9, 0], [-6.5, 24, 38, 54.5, 1, 0.012], [-19.5, 19.5, 31.5, 45, 0.76, 0.03]], P = [];
  for (const [x0, a, b, c, k, rk] of M) {
    const at = y => [x0 - (y - DY) * rk, y, 0], hb = lerp(rl, x0) - 0.05; K.rod(at(DY), at(a), 0.46 * k, 0.38 * k, MAST, 10); K.rod(at(a - 3.6), at(b), 0.28 * k, 0.2 * k, PINE, 8); K.rod(at(b - 2.2), at(c), 0.17 * k, 0.06, PINE, 6); K.rod(at(a - 0.2), at(a), 0.62 * k, 0.62 * k, STRIPE, 8); P.push({ at, a, b, c, k });
    { const [x, , z] = at(a - 3.6), h = 2.9 * k; K.prism([[x - 2 * k, -h], [x + 1.4 * k, -h], [x + 2.2 * k, -h * 0.6], [x + 2.2 * k, h * 0.6], [x + 1.4 * k, h], [x - 2 * k, h]], a - 3.8, a - 3.45, STRIPE, 0xcfccc0); const q = at(b - 2); for (const s of [-1, 1]) K.rod([q[0], q[1], 0], [q[0] - 0.3, q[1] + 0.1, s * 1.9 * k], 0.09, 0.07, STRIPE, 4); }
    // yards square across: the course, the topsail, the topgallant and the royal, each with its lifts
    for (const [y, h, r] of [[a - 5.6, 13.6, 0.3], [a + (b - a) * 0.42, 10.4, 0.22], [b + 2.2, 6.6, 0.14], [b + (c - b) * 0.62, 4.5, 0.1]]) { const p = at(y), X0 = p[0] + 0.55 * k; for (const s of [-1, 1]) { K.rod([X0, y, 0], [X0, y, s * h * k], r * k, r * 0.45 * k, SPAR, 6); const t = at(Math.min(c - 0.5, y + h * 0.36 * k)); line([X0, y, s * h * k * 0.95], t, 0.035); } }
    // shrouds fanning down to the channels, and ratlines across them
    const n = k < 0.8 ? 5 : 8, foot = (i, s) => { const x = x0 - 0.2 - i * 0.95 * k; return [x, 7.2 + lerp(sh, x), s * (lerp(rl, x) + 0.45)]; }, head = s => { const p = at(a - 4); return [p[0], p[1], s * 0.45]; };
    for (const s of [-1, 1]) { const H = head(s); for (let i = 0; i < n; i++) line(foot(i, s), H, 0.055); const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t); for (let r = 1; r < 9; r++) line(mix(foot(0, s), H, r / 10), mix(foot(n - 1, s), H, r / 10), 0.03);
      const e = at(b - 2.2), w = at(a - 3.5); for (let i = 0; i < 4; i++) line([w[0] - i * 0.6 * k, w[1], s * 2.8 * k], [e[0], e[1], s * 0.3], 0.04); for (const [i, y] of [[1, b - 1.6], [2.4, b - 1], [3.4, c - 1.5]]) line(foot(n + i, s), at(y), 0.045); K.box(x0 - 0.2 - n * 0.42 * k, s * (hb + 0.35), 7 + lerp(sh, x0), 7.15 + lerp(sh, x0), n * 0.55 * k, 0.3, HULL); }
  }
  // the bowsprit and jib-boom, the stays, the spanker's gaff and boom, her colors
  const bs = t => [25.5 + 27.5 * t, 7.6 + 13.4 * t, 0]; K.rod(bs(0), bs(0.45), 0.5, 0.36, MAST, 10); K.rod(bs(0.4), bs(1), 0.26, 0.1, PINE, 8); line(bs(0.44), [bs(0.44)[0] - 0.6, bs(0.44)[1] - 5, 0], 0.14, STRIPE); line(bs(1), [bs(0.44)[0] - 0.6, bs(0.44)[1] - 5, 0]); line([bs(0.44)[0] - 0.6, bs(0.44)[1] - 5, 0], [28.6, 5.2, 0]); line(bs(0.42), [28, 3.2, 0], 0.07);
  { const [F, N, Z] = P; line(F.at(F.a - 3.8), bs(0.4), 0.09); line(F.at(F.b - 2), bs(0.68), 0.06); line(F.at(F.c - 8), bs(0.9)); line(F.at(F.c - 1), bs(1)); line(N.at(N.a - 3.8), [17, 7.5, 0], 0.09); line(N.at(N.b - 2), F.at(F.a - 2.5), 0.06); line(N.at(N.c - 8), F.at(F.b - 3)); line(N.at(N.c - 1), F.at(F.c - 6)); line(Z.at(Z.a - 3), N.at(8), 0.07); line(Z.at(Z.b - 2), N.at(N.a - 3), 0.05); line(Z.at(Z.c - 1), N.at(N.b - 1));
    const b0 = Z.at(10), g0 = Z.at(17), b1 = [-34.5, 11.4, 0], g1 = [-30.5, 23.5, 0]; K.rod(b0, b1, 0.24, 0.14, SPAR, 6); K.rod(g0, g1, 0.17, 0.09, SPAR, 6); line(b1, Z.at(Z.a), 0.045); line(g1, Z.at(Z.b - 3), 0.045); line(g1, b1, 0.03);
    const L = 5.4, H = 3, q = (u, v) => [-31 - u * L * 0.86 - v * 0.6, 21.6 - v * H - u * 1.1, Math.sin(u * 5) * 0.35], f = (u0, u1, v0, v1, c) => { for (let i = 0; i < 6; i++) { const a = u0 + (u1 - u0) * i / 6, b = u0 + (u1 - u0) * (i + 1) / 6; K.quad('flag', q(a, v0), q(b, v0), q(b, v1), q(a, v1), c, [0, 0, 1]); } };
    for (let i = 0; i < 13; i++) f(i < 7 ? 0.4 : 0, 1, i / 13, (i + 1) / 13, i % 2 ? 0xf2f0ea : 0xb0262f); f(0, 0.4, 0, 7 / 13, 0x27335f); }
  return K;
}

export function makeLandmarks({ wx, wz, data }) {
  const group = new THREE.Group(); group.name = "Boston's landmarks"; const mats = [];
  const M = (day, night, glow, o = {}) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xffffff, ...o }); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;'); }; m.userData = { day, night, glow: new THREE.Color(glow) }; mats.push(m); return m; };
  const MAKE = {
    statehouse: p => stateHouse(p).meshes({ plain: M(0.08, 0.34, 0xffe8c8), window: M(0, 9, 0xffc77a), gold: M(0.32, 1.1, 0xffe6a8) }),
    customhouse: () => customHouse().meshes({ plain: M(0.08, 0.42, 0xffe2bc), window: M(0, 9, 0xffc77a), clock: M(0.1, 1.5, 0xfff0d0) }),
    constitution: () => constitution().meshes({ plain: M(0.12, 0.26, 0xffe8c8), window: M(0, 7, 0xffc77a), flag: M(0.2, 0.3, 0xffffff) }),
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
