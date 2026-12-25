// San Francisco's skyline landmarks (asked: "ways to spruce up San Francisco"): the Ferry Building, the Transamerica
// Pyramid, Coit Tower and Salesforce Tower. All four had been plain blocks with a street's windows, the Ferry Building a slab
// as tall as its clock from end to end. Now: each on its own OpenStreetMap footprint, to its published height, its parts
// measured from photographs on Wikimedia Commons (JaGa's and others' of the Ferry Building, Daniel Schwen's of the Pyramid's
// top, Dietmar Rabich's of Coit Tower, InvadingInvader's of Salesforce Tower's roof). The Ferry Building's clocks tell the
// bay's time. Fetched only for a bay with `landmarks: 'sf'` in regions3d.js; design/sf/tag_landmarks.py takes the plain blocks
// out of the building tiles. Each in its own frame: x along its front to the right as you face it, y up, z out toward you.
import * as THREE from 'three';
import { shore, clearings } from './sfshore3d.js';
import { city, cityClearings } from './sfcity3d.js';
import { CLEARINGS, LIGHTHOUSES } from './landmarks3d.js';

const DEG = Math.PI / 180, TAU = Math.PI * 2;
const canvas = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const rand = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// faces gathered by material name: K.quad('plain', a, b, c, d, colour, outward, uvs)
function kit() {
  const B = {}, C = new THREE.Color();
  const tri = (k, P, col, out, U) => {
    const T = B[k] ??= { p: [], n: [], c: [], u: [] }; let [a, b, c] = P, [ua, ub, uc] = U || [[0, 0], [0, 0], [0, 0]];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n); if (L < 1e-7) return;
    if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; n.forEach((x, i) => { n[i] = -x; }); }
    C.set(col); for (const [q, w] of [[a, ua], [b, ub], [c, uc]]) { T.p.push(...q); T.n.push(n[0] / L, n[1] / L, n[2] / L); T.c.push(C.r, C.g, C.b); T.u.push(...w); }
  };
  const K = {
    tri: (k, a, b, c, col, out, U) => tri(k, [a, b, c], col, out, U),
    quad(k, a, b, c, d, col, out, U) { tri(k, [a, b, c], col, out, U && [U[0], U[1], U[2]]); tri(k, [a, c, d], col, out, U && [U[0], U[2], U[3]]); },
    box(k, x, z, y0, y1, hx, hz, col, turn = 0, under = true) {
      const c = Math.cos(turn), s = Math.sin(turn), P = (a, b, y) => [x + a * hx * c + b * hz * s, y, z - a * hx * s + b * hz * c];
      for (const q of [-1, 1]) { K.quad(k, P(q, -1, y0), P(q, 1, y0), P(q, 1, y1), P(q, -1, y1), col, [q * c, 0, -q * s]); K.quad(k, P(-1, q, y0), P(1, q, y0), P(1, q, y1), P(-1, q, y1), col, [q * s, 0, q * c]); }
      K.quad(k, P(-1, -1, y1), P(1, -1, y1), P(1, 1, y1), P(-1, 1, y1), col, [0, 1, 0]); if (under) K.quad(k, P(-1, -1, y0), P(1, -1, y0), P(1, 1, y0), P(-1, 1, y0), col, [0, -1, 0]);
    },
    // turned about an upright axis: a profile of [radius, height]
    turn(k, x, z, prof, n, col, a0 = 0) { for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < n; j++) { const a = a0 + j * TAU / n, b = a + TAU / n, m = (a + b) / 2, [r0, y0] = prof[i], [r1, y1] = prof[i + 1], P = (r, y, t) => [x + r * Math.cos(t), y, z + r * Math.sin(t)]; K.quad(k, P(r0, y0, a), P(r0, y0, b), P(r1, y1, b), P(r1, y1, a), col, [Math.cos(m) * (y1 - y0), r0 - r1, Math.sin(m) * (y1 - y0)]); } },
    beam(k, a, b, r, col, n = 4) {
      const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0); u.cross(d).normalize(); const v = d.clone().cross(u);
      for (let j = 0; j < n; j++) { const f = t => [u.x * Math.cos(t) + v.x * Math.sin(t), u.y * Math.cos(t) + v.y * Math.sin(t), u.z * Math.cos(t) + v.z * Math.sin(t)], p = f((j + 0.5) * TAU / n), q = f((j + 1.5) * TAU / n), A = (e, w) => [e[0] + w[0] * r, e[1] + w[1] * r, e[2] + w[2] * r]; K.quad(k, A(a, p), A(a, q), A(b, q), A(b, p), col, f((j + 1) * TAU / n)); }
    },
    prism(k, P, y0, y1, col, roof) {
      let A = 0; P.forEach(([x, z], i) => { const [X, Z] = P[(i + 1) % P.length]; A += x * Z - X * z; }); const s = Math.sign(A);
      P.forEach((a, i) => { const b = P[(i + 1) % P.length]; K.quad(k, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col, [(b[1] - a[1]) * s, 0, -(b[0] - a[0]) * s]); });
      for (const [i, j, l] of THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(...p)), [])) K.tri(k, [P[i][0], y1, P[i][1]], [P[j][0], y1, P[j][1]], [P[l][0], y1, P[l][1]], roof, [0, 1, 0]);
    },
    meshes: mats => Object.entries(B).map(([k, T]) => { const g = new THREE.BufferGeometry(); for (const [a, q, n] of [['position', 'p', 3], ['normal', 'n', 3], ['color', 'c', 3], ['uv', 'u', 2]]) g.setAttribute(a, new THREE.Float32BufferAttribute(T[q], n)); g.computeBoundingSphere(); return new THREE.Mesh(g, mats[k]); }),
  };
  return K;
}

// ── The Ferry Building (A. Page Brown, 1898): 201 m long, its tower 245 ft to the top of the flagstaff ──
const STONE = 0xa9b6bc, TRIM = 0xc3cdd0, TOWER = 0xe9e8e1, ROOF = 0x575b60;
const css = n => '#' + n.toString(16).padStart(6, '0');
const archPath = (x, c, spring, r, foot) => { x.beginPath(); x.moveTo(c - r, foot); x.lineTo(c - r, spring); x.arc(c, spring, r, Math.PI, 0); x.lineTo(c + r, foot); x.closePath(); };
function glazing(x, c, spring, r, foot, lit, n = 3) {   // a round-headed window: its glass, its bars and its fan
  x.save(); archPath(x, c, spring, r, foot); x.fillStyle = lit || '#39464e'; x.fill(); x.clip(); x.strokeStyle = lit ? '#8a5a20' : '#b9c4c8'; x.lineWidth = Math.max(1.5, r * 0.06);
  x.beginPath(); for (let i = 1; i < n; i++) { const q = c - r + 2 * r * i / n; x.moveTo(q, foot); x.lineTo(q, spring); } for (let y = spring; y < foot; y += r * 0.62) { x.moveTo(c - r, y); x.lineTo(c + r, y); }
  for (let i = 1; i < 6; i++) { const a = Math.PI * (1 + i / 6); x.moveTo(c, spring); x.lineTo(c + r * Math.cos(a), spring + r * Math.sin(a)); } x.stroke(); x.beginPath(); x.arc(c, spring, r * 0.5, Math.PI, 0); x.stroke(); x.restore();
}
const WH = 13.4, PH = 15.7, PW = 21.65;
// one bay of the long arcade, 4.38 m by 13.4: a shop's arch below, a tall window above
const bayTex = night => canvas(128, 392, (x, w, h) => {
  const y = v => h - v / WH * h, m = h / WH; x.fillStyle = night ? '#000' : css(STONE); x.fillRect(0, 0, w, h);
  if (!night) { x.strokeStyle = 'rgba(60,75,85,0.25)'; for (let v = 0.6; v < 5; v += 0.6) { x.beginPath(); x.moveTo(0, y(v)); x.lineTo(w, y(v)); x.stroke(); } }
  if (!night) { x.fillStyle = css(TRIM); archPath(x, w / 2, y(2.75), 1.6 * m, y(0)); x.fill(); archPath(x, w / 2, y(9.2), 1.5 * m, y(5.9)); x.fill(); }
  archPath(x, w / 2, y(2.75), 1.32 * m, y(0)); x.fillStyle = night ? '#e0a050' : '#262c31'; x.fill(); glazing(x, w / 2, y(9.2), 1.2 * m, y(6.1), night ? '#c98e48' : null);
}, true);
// the middle pavilion's front, 43.3 m by 15.7: three great arches, a smaller one at each end under three square windows
const pavTex = night => canvas(1412, 512, (x, w, h) => {
  const m = h / PH, X = u => w / 2 + u * m, y = v => h - v * m; x.fillStyle = night ? '#000' : css(STONE); x.fillRect(0, 0, w, h);
  for (const u of [-9.2, 0, 9.2]) {
    if (!night) { x.fillStyle = css(TRIM); archPath(x, X(u), y(7.8), 3.55 * m, y(0)); x.fill(); }
    glazing(x, X(u), y(7.8), 3.1 * m, y(5.6), night ? '#e8ad5c' : null, 7); x.fillStyle = night ? '#ffc878' : '#20262b'; x.fillRect(X(u - 3.1), y(4.2), 6.2 * m, 4.2 * m);
  }
  for (const u of [-17.6, 17.6]) {
    if (!night) { x.fillStyle = css(TRIM); archPath(x, X(u), y(5.2), 2.1 * m, y(0)); x.fill(); }
    glazing(x, X(u), y(5.2), 1.8 * m, y(4.2), night ? '#e8ad5c' : null, 5); x.fillStyle = night ? '#ffc878' : '#20262b'; x.fillRect(X(u - 1.8), y(3.6), 3.6 * m, 3.6 * m);
    for (const d of [-1.55, 0, 1.55]) { if (!night) { x.fillStyle = css(TRIM); x.fillRect(X(u + d - 0.7), y(10.9), 1.4 * m, 2.1 * m); } x.fillStyle = night ? '#a87638' : '#3b474e'; x.fillRect(X(u + d - 0.52), y(10.7), 1.04 * m, 1.7 * m); }
  }
});
const dialTex = () => canvas(256, 256, (x, w) => {   // the clock: a pale dial, a dark ring of numerals
  const c = w / 2; x.fillStyle = '#3c4448'; x.beginPath(); x.arc(c, c, c, 0, TAU); x.fill(); x.fillStyle = '#f4f2ea'; x.beginPath(); x.arc(c, c, c * 0.95, 0, TAU); x.fill();
  x.strokeStyle = '#30383c'; x.lineWidth = 4; x.beginPath(); x.arc(c, c, c * 0.6, 0, TAU); x.stroke(); x.fillStyle = '#23292c'; x.font = 'bold 34px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  'XII I II III IIII V VI VII VIII IX X XI'.split(' ').forEach((n, i) => { x.save(); x.translate(c, c); x.rotate(i * TAU / 12); x.fillText(n, 0, -c * 0.76); x.restore(); });
});
const signTex = () => canvas(2048, 104, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 118px Arial, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('PORT OF', 0, h / 2 + 4, 436); x.textAlign = 'right'; x.fillText('SAN FRANCISCO', w, h / 2 + 4, 882); });
function ferryBuilding() {
  const K = kit(), HL = 100.5, D = 50,   // (47 m of halls and the 3 m gallery along the bay, a building of its own on the map)
     W = 0xffffff;
  // the long arcade: its wall a bay at a time, a pilaster between each two, a belt, a cornice and a parapet
  const wall = (ax, az, bx, bz, n) => {
    const L = Math.hypot(bx - ax, bz - az), t = [(bx - ax) / L, (bz - az) / L], o = [-t[1], t[0]], P = (s, y, w) => [ax + t[0] * s + o[0] * w, y, az + t[1] * s + o[1] * w], turn = Math.atan2(-t[1], t[0]);
    K.quad('bay', P(0, 0, 0), P(L, 0, 0), P(L, WH, 0), P(0, WH, 0), W, [o[0], 0, o[1]], [[0, 0], [n, 0], [n, 1], [0, 1]]);
    const strip = (y0, y1, w, col) => { const p = P(L / 2, 0, w / 2); K.box('plain', p[0], p[2], y0, y1, L / 2 + w, w / 2 + 0.05, col, turn); };
    strip(-3, 0.5, 0.35, 0x8f9ba0); strip(4.75, 5.35, 0.4, TRIM); strip(11.1, 11.5, 0.3, TRIM); strip(11.9, 12.5, 0.95, TRIM); strip(12.5, WH + 0.7, 0.2, STONE);
    for (let i = 0; i <= n; i++) { const p = P(L * i / n, 0, 0.13); K.box('plain', p[0], p[2], 5.35, 11.1, 0.3, 0.14, TRIM, turn, false); }
  };
  wall(-HL, 0, -PW, 0, 18); wall(PW, 0, HL, 0, 18); wall(HL, 0, HL, -D, 11); wall(HL, -D, -HL, -D, 46); wall(-HL, -D, -HL, 0, 11);
  // its slate roof, and the skylight of the nave down its whole length
  const S = [[-0.4, 12.9], [-15.5, 16.3], [-15.5, 18.2], [-23.5, 20], [-31.5, 18.2], [-31.5, 16.3], [-D + 0.4, 12.9]], X = [HL - 0.4, HL - 9, HL - 9, HL - 9, HL - 9, HL - 9, HL - 0.4];
  for (let i = 0; i < 6; i++) { const [z0, y0] = S[i], [z1, y1] = S[i + 1], glass = i > 0 && i < 5; K.quad(glass ? 'glass' : 'plain', [-X[i], y0, z0], [X[i], y0, z0], [X[i + 1], y1, z1], [-X[i + 1], y1, z1], glass ? 0x8fa3ab : ROOF, i === 1 ? [0, 0, 1] : i === 4 ? [0, 0, -1] : [0, 1, 0]); }
  for (const s of [-1, 1]) { K.quad('plain', [s * X[0], 12.9, -0.4], [s * X[0], 12.9, -D + 0.4], [s * X[1], 16.3, -31.5], [s * X[1], 16.3, -15.5], ROOF, [s, 1, 0]); K.quad('plain', [s * X[1], 16.3, -15.5], [s * X[1], 16.3, -31.5], [s * X[1], 18.2, -31.5], [s * X[1], 18.2, -15.5], TRIM, [s, 0, 0]); K.tri('plain', [s * X[1], 18.2, -15.5], [s * X[1], 18.2, -31.5], [s * X[1], 20, -23.5], TRIM, [s, 0, 0]); }
  for (let u = -88; u <= 88; u += 4.4) for (const s of [-1, 1]) K.beam('plain', [u, 18.25, -23.5 + s * 8], [u, 20.05, -23.5], 0.12, 0xd7dcdc);
  // the pavilion in the middle
  const Z = 8.9; K.quad('pav', [-PW, 0, Z], [PW, 0, Z], [PW, PH, Z], [-PW, PH, Z], W, [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]);
  for (const s of [-1, 1]) K.quad('bay', [s * PW, 0, Z], [s * PW, 0, 0], [s * PW, WH, 0], [s * PW, WH, Z], W, [s, 0, 0], [[0, 0], [2, 0], [2, 1], [0, 1]]);
  K.box('plain', 0, Z / 2 - 1, WH - 0.3, PH - 1, PW, Z / 2 + 1, ROOF);
  const ent = (u, hw, w) => { K.box('plain', u, Z - 0.6 + w, 11.1, 12.4, hw, 0.75, TRIM); K.box('plain', u, Z - 0.6 + w, 12.4, 12.9, hw + 0.4, 1.35, TRIM); K.box('plain', u, Z - 0.6 + w, 12.9, PH, hw, 0.7, STONE); K.box('plain', u, Z - 0.6 + w, PH - 0.3, PH + 0.15, hw + 0.15, 0.95, TRIM); };
  ent(0, PW, 0); for (const u of [-20.9, -13.9, -4.6, 4.6, 13.9, 20.9]) { ent(u, 1.25, 0.8); K.box('plain', u, Z + 0.55, -3, 1.7, 1.25, 0.7, TRIM); for (const d of [-0.6, 0.6]) { K.turn('plain', u + d, Z + 0.6, [[0.42, 1.7], [0.36, 10.3], [0.56, 11.1]], 10, 0xb7c3c8); } }
  for (const s of [-1, 1]) K.box('plain', s * PW, Z / 2, 11.9, PH, 0.25, Z / 2, STONE);
  // flagstaffs along the parapet
  [-96, -70, -46, -23.5, 23.5, 46, 70, 96].forEach((u, i) => { const z = Math.abs(u) < 30 ? 3 : -0.6; K.beam('plain', [u, 13, z], [u, 21, z], 0.07, 0xe8e8e8); K.quad('plain', [u, 20.8, z], [u + 2, 20.6, z + 0.5], [u + 2, 19.4, z + 0.5], [u, 19.6, z], [0xf2f2ee, 0xe4c234, 0x2f55a4, 0xb23a35][i % 4], [0, 0, 1]); });
  // PORT OF SAN FRANCISCO, on its frame along the roof, to be read from the bay
  K.quad('sign', [26, 21, -30], [-42, 21, -30], [-42, 24.45, -30], [26, 24.45, -30], W, [0, 0, -1], [[0, 0], [1, 0], [1, 1], [0, 1]]);
  for (let u = -42; u <= 26; u += 4) if (u < -11 || u > 10) K.beam('plain', [u, 17.5, -29.6], [u, 24.4, -29.6], 0.09, 0x4a4f53);

  // ── the clock tower, after Seville's Giralda ──
  const T = -2.4, four = f => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); f((u, y, w) => [u * c + w * s, y, T - u * s + w * c], [s, 0, c], a); } };
  const ring = (y0, y1, h, col = TOWER) => K.box('white', 0, T, y0, y1, h, h, col), face = (P, o, u, y0, y1, hw, w, col) => K.quad('white', P(u - hw, y0, w), P(u + hw, y0, w), P(u + hw, y1, w), P(u - hw, y1, w), col, o);
  ring(10, 42, 4.75); four((P, o) => {
    for (const s of [-1, 1]) { const p = P(s * 4.35, 0, 4.8); K.box('white', p[0], p[2], 16, 42, 0.4, 0.4, 0xf0efe8); }
    face(P, o, 0, 27.4, 29.2, 0.28, 4.78, 0x3c4448); for (const s of [-1, 1]) face(P, o, s * 2.6, 22.8, 24.7, 0.24, 4.78, 0x3c4448); face(P, o, 0, 18.6, 20.4, 0.28, 4.78, 0x3c4448);
    for (let i = -3; i <= 3; i++) face(P, o, i * 1.02, 40.5, 41.5, 0.36, 4.8, 0x4a5256);
  });
  four((P, o) => { const n = 40, w = 5.02, c = (r, a) => P(r * Math.sin(a), 34.4 + r * Math.cos(a), w), U = a => [0.5 + 0.5 * Math.sin(a), 0.5 + 0.5 * Math.cos(a)];
    for (let i = 0; i < n; i++) { const a = i * TAU / n, b = (i + 1) * TAU / n; K.tri('dial', P(0, 34.4, w), c(3.35, a), c(3.35, b), W, o, [[0.5, 0.5], U(a), U(b)]); K.quad('white', P(3.35 * Math.sin(a), 34.4 + 3.35 * Math.cos(a), w), P(3.35 * Math.sin(b), 34.4 + 3.35 * Math.cos(b), w), P(3.55 * Math.sin(b), 34.4 + 3.55 * Math.cos(b), 4.7), P(3.55 * Math.sin(a), 34.4 + 3.55 * Math.cos(a), 4.7), 0x5a6468, o); } });
  ring(42, 42.6, 5.1); ring(42.6, 43.1, 5.6); ring(43.1, 43.6, 5.2);
  // the belfry: a pier at each corner, five openings a side behind columns
  ring(43.6, 44.2, 4.9); ring(43.6, 49, 3.1, 0x30373b); four((P) => { for (const s of [-1, 1]) { const p = P(s * 4.15, 0, 4.15); if (s > 0) K.box('white', p[0], p[2], 44.2, 49, 0.75, 0.75, TOWER); } for (let i = 0; i < 4; i++) { const p = P(-2.1 + i * 1.4, 0, 4.45); K.turn('white', p[0], p[2], [[0.24, 44.2], [0.2, 48.6], [0.32, 49]], 8, 0xf4f3ec); } });
  ring(49, 50, 4.9); ring(50, 50.5, 5.35); ring(50.5, 51.9, 4.4); ring(51.9, 52.3, 4.7); ring(52.3, 53.2, 3.5); ring(53.2, 53.7, 3.2);
  four(P => { const p = P(4.6, 0, 4.6); K.turn('white', p[0], p[2], [[0.2, 50.5], [0.42, 50.9], [0.42, 51.3], [0, 51.7]], 8, 0x8a7f68); });
  // the second stage, then two round lanterns and the little dome
  ring(53.7, 57.2, 1.7, 0x30373b); four(P => { const p = P(2.3, 0, 2.3); K.box('white', p[0], p[2], 53.7, 57.2, 0.5, 0.5, TOWER); for (const u of [-0.75, 0.75]) { const q = P(u, 0, 2.45); K.box('white', q[0], q[2], 53.7, 57.2, 0.17, 0.17, TOWER); } });
  ring(57.2, 57.7, 2.8); ring(57.7, 58.1, 3.2); four(P => { const p = P(2.75, 0, 2.75); K.turn('white', p[0], p[2], [[0.16, 58.1], [0.3, 58.4], [0, 58.9]], 8, 0x8a7f68); });
  const drum = (y0, y1, r, n) => { K.turn('white', 0, T, [[r * 0.62, y0], [r * 0.62, y1]], 14, 0x343b3f); for (let i = 0; i < n; i++) { const a = i * TAU / n; K.turn('white', Math.cos(a) * r, T + Math.sin(a) * r, [[0.17, y0], [0.15, y1]], 6, 0xf4f3ec); } K.turn('white', 0, T, [[r + 0.1, y1 - 0.02], [r + 0.5, y1 + 0.25], [r + 0.5, y1 + 0.55], [0, y1 + 0.75]], 20, TOWER); };
  K.turn('white', 0, T, [[2.3, 58.1], [2.3, 58.6], [0, 58.6]], 20, TOWER); drum(58.6, 61.6, 1.65, 12); K.turn('white', 0, T, [[1.5, 62.2], [1.5, 62.8], [0, 62.8]], 18, TOWER); drum(62.8, 64.6, 1.05, 9);
  K.turn('white', 0, T, [[1.35, 65.2], [1.25, 65.8], [0.8, 66.4], [0.25, 66.75], [0.12, 67.3], [0, 67.3]], 16, 0x8a7f68); K.beam('white', [0, 67, T], [0, 74.7, T], 0.09, 0xf0f0f0, 6);
  for (let i = 0; i < 6; i++) K.quad('white', [0.1, 74.5 - i * 0.28, T], [3, 74.3 - i * 0.28, T + 0.4], [3, 74.02 - i * 0.28, T + 0.4], [0.1, 74.22 - i * 0.28, T], i % 2 ? 0xf2f2f2 : 0xb0303a, [0, 0, 1]);
  return { K, hands: { y: 34.4, z: T, w: 5.12 } };
}

// ── The Transamerica Pyramid (William Pereira, 1972): 853 ft, 48 floors, white quartz panels, its two wings from the 29th ──
const PYR = 0xf0ede5, PB = 27.2, PTOP = 260, PF = 14, PR = 206, PN = 48, FL = (PR - PF) / PN, half = v => PB * (1 - v / 264);
const pyrTex = night => canvas(256, 256, (x, w, h) => {   // eight windows by eight floors
  x.fillStyle = night ? '#000' : css(PYR); x.fillRect(0, 0, w, h); const c = w / 8;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const X = i * c, Y = j * c, l = rand(i + 3, j + 9); if (night && l < 0.55) continue; const lit = `rgb(${255 * (0.6 + l * 0.4)},${215 * (0.6 + l * 0.4)},${150 * (0.6 + l * 0.4)})`;
    if (!night) { x.fillStyle = '#b9b4a8'; x.beginPath(); x.moveTo(X + 2, Y + 4); x.lineTo(X + c - 2, Y + 4); x.lineTo(X + c - 5, Y + 23); x.lineTo(X + 5, Y + 23); x.fill(); }
    x.fillStyle = night ? lit : l > 0.8 ? '#4c5961' : '#2f383e'; x.beginPath(); x.moveTo(X + 4, Y + 7); x.lineTo(X + c - 4, Y + 7); x.lineTo(X + c - 7, Y + 19); x.lineTo(X + 7, Y + 19); x.fill(); }
}, true);
function pyramid() {
  const K = kit(), W = 0xffffff, side = f => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); f((u, y, w) => [u * c + w * s, y, -u * s + w * c], [s, 0.1, c], i, a); } };
  side((P, o, i, a) => {
    // its face, floor by floor: windows between plain corner strips, a ledge at each floor
    const h0 = half(PF), h1 = half(PR), e = 1.1, M = 1.75 * 8, V = (PR - PF) / FL / 8;
    K.quad('pyr', P(-h0 + e, PF, h0), P(h0 - e, PF, h0), P(h1 - e, PR, h1), P(-h1 + e, PR, h1), W, o, [[(-h0 + e) / M, 0], [(h0 - e) / M, 0], [(h1 - e) / M, V], [(-h1 + e) / M, V]]);
    for (const s of [-1, 1]) K.quad('plain', P(s * h0, PF, h0), P(s * (h0 - e), PF, h0), P(s * (h1 - e), PR, h1), P(s * h1, PR, h1), PYR, o);
    for (let f = 0; f <= PN; f++) { const y = PF + f * FL, h = half(y), p = P(0, 0, h - 0.05); K.box('plain', p[0], p[2], y - 0.18, y + 0.3, h + 0.22, 0.27, 0xeeebe2, a); }
    // the foot: slanted legs, meeting in points at the pavement and at the first floor, and a second row leaning in
    const n = 5, hb = half(0.5); K.box('plain', ...(q => [q[0], q[2]])(P(0, 0, h0 - 0.5)), PF - 1.5, PF, h0, 0.6, PYR, a);
    for (let j = 0; j < n; j++) { const g = -hb + 2 * hb * (j + 0.5) / n, t0 = -h0 + 2 * h0 * j / n, t1 = -h0 + 2 * h0 * (j + 1) / n; K.beam('plain', P(g, -2, hb), P(t0 + 0.4, PF - 0.7, h0 - 0.3), 0.78, PYR); K.beam('plain', P(g, -2, hb), P(t1 - 0.4, PF - 0.7, h0 - 0.3), 0.78, PYR); K.beam('plain', P(g, -2, hb), P(g, PF - 0.7, h0 - 6.5), 0.62, 0xcfcbc0); }
    const b = 17.5; K.quad('glass', P(-b, -2, b), P(b, -2, b), P(b, PF - 1, b), P(-b, PF - 1, b), 0x46545c, o);
    // the wings: the lifts on the east, a stair and smoke shaft on the west: upright where the sides lean away
    if (i % 2) { const hw = 4.3, x1 = 13.7, y0 = 264 * (1 - x1 / PB), y1 = PR + 1.2, zi = half(y1) - 1;
      K.quad('plain', P(-hw, y0, x1), P(hw, y0, x1), P(hw, y1 - 1.6, x1), P(-hw, y1 - 1.6, x1), PYR, o); K.quad('plain', P(-hw, y1 - 1.6, x1), P(hw, y1 - 1.6, x1), P(hw, y1 + 1.6, zi), P(-hw, y1 + 1.6, zi), PYR, [o[0], 2, o[2]]);
      for (const s of [-1, 1]) { const n2 = [s * Math.cos(a), 0, -s * Math.sin(a)]; K.quad('plain', P(s * hw, y0, x1), P(s * hw, y1 - 1.6, x1), P(s * hw, y1 + 1.6, zi), P(s * hw, y1, half(y1) - 0.6), 0xdad6cb, n2); K.tri('plain', P(s * hw, y0, x1), P(s * hw, y1 - 1.6, x1), P(s * hw, y1, half(y1) - 0.6), 0xdad6cb, n2); K.beam('plain', P(s * (hw - 0.25), y0, x1), P(s * (hw - 0.25), y1 - 1.6, x1), 0.3, 0xeeebe2); } }
    // the spire: 212 ft of louvred aluminium
    const t = 0.35; K.quad('metal', P(-h1 + 0.25, PR, h1 - 0.25), P(h1 - 0.25, PR, h1 - 0.25), P(t, PTOP - 2, t), P(-t, PTOP - 2, t), W, o); for (let y = PR + 3; y < PTOP - 6; y += 3) { const h = (h1 - 0.25) + (t - h1 + 0.25) * (y - PR) / (PTOP - 2 - PR), p = P(0, 0, h); K.box('metal', p[0], p[2], y, y + 0.16, h + 0.05, 0.07, 0xaab4ba, a); }
  });
  K.turn('beacon', 0, 0, [[0.5, PTOP - 2], [0.45, PTOP - 0.8], [0, PTOP]], 8, 0xf4f6f8);
  return K;
}

// ── Coit Tower (Henry Howard, 1933): 210 ft of bare concrete, fluted, open to the sky inside its topmost arches ──
const CON = 0xd2cbbb;
function coit(P0) {
  const K = kit(), H = 64, R = y => 5.85 - 0.55 * Math.min(1, y / 48), n = 192, NF = 24, ph = Math.PI / 8;
  const flute = a => 1 - 0.03 * Math.abs(Math.cos((a - ph) * NF / 2)) ** 6;   // (a narrow groove between each two broad ribs)
  const strip = (y0, y1, f0, f1, col, k = 'plain') => { for (let i = 0; i < n; i++) { const a = i * TAU / n, b = (i + 1) * TAU / n, m = (a + b) / 2, P = (t, y, f) => { const r = f(t); return [r * Math.cos(t), y, r * Math.sin(t)]; }, d = flute(m) < 0.985 ? 0.86 : 1, c = new THREE.Color(col).multiplyScalar(d).getHex(); K.quad(k, P(a, y0, f0), P(b, y0, f0), P(b, y1, f1), P(a, y1, f1), c, [Math.cos(m), 0, Math.sin(m)]); } };
  // the shaft, in the lifts it was poured in
  for (let y = 8.5; y < 46; y += 2.5) { const t = Math.min(46, y + 2.5); strip(y, t - 0.07, a => R(y) * flute(a), a => R(t) * flute(a), y % 5 < 2.5 ? CON : 0xcdc6b5); strip(t - 0.07, t, a => R(t) * flute(a), a => R(t) * flute(a), 0xb0a999); }
  // arcades of eight round-headed openings, cut in a wall with a thickness
  const arcade = (y0, spring, y1, r, th, half, col, solid) => {
    const top = a => { const q = Math.abs(((a - ph) / (TAU / 8) % 1 + 1.5) % 1 - 0.5) * TAU / 8 * r; return q < half ? spring + Math.sqrt(half * half - q * q) : null; }, P = (t, y, q) => [q * Math.cos(t), y, q * Math.sin(t)];
    for (let i = 0; i < n; i++) { const a = i * TAU / n, b = (i + 1) * TAU / n, m = (a + b) / 2, o = [Math.cos(m), 0, Math.sin(m)], open = top(m) != null, f0 = open ? top(a) ?? spring : y0, f1 = open ? top(b) ?? spring : y0;
      K.quad('plain', P(a, f0, r), P(b, f1, r), P(b, y1, r), P(a, y1, r), col, o); K.quad('plain', P(a, f0, r - th), P(b, f1, r - th), P(b, y1, r - th), P(a, y1, r - th), 0xa9a292, [-o[0], 0, -o[2]]);
      if (open) K.quad('plain', P(a, f0, r), P(b, f1, r), P(b, f1, r - th), P(a, f0, r - th), 0x968f80, [0, -1, 0]);
      const oa = top(m - TAU / n) != null; if (oa !== open) K.quad('plain', P(a, y0, r), P(a, spring, r), P(a, spring, r - th), P(a, y0, r - th), 0x968f80, open ? [-Math.sin(a), 0, Math.cos(a)] : [Math.sin(a), 0, -Math.cos(a)]); }
    if (solid) K.turn('dim', 0, 0, [[r - th - 0.9, y0], [r - th - 0.9, y1]], 40, 0x6f695e);
  };
  K.turn('plain', 0, 0, [[5.3, 45.9], [5.55, 46.2], [5.55, 46.7], [5.2, 46.8]], 64, 0xdad3c4); arcade(46.7, 52.6, 55.6, 5.2, 0.9, 1.12, CON, true);
  for (let i = 0; i < 8; i++) for (let j = -2; j <= 2; j++) { const a = ph + i * TAU / 8 + j * 0.075; K.box('plain', 4.95 * Math.cos(a), 4.95 * Math.sin(a), 46.8, 48, 0.1, 0.1, 0xd9d2c3, -a, false); }
  K.turn('plain', 0, 0, [[4.3, 46.75], [0, 46.75]], 40, 0x8d8678); K.turn('plain', 0, 0, [[5.2, 55.6], [5.15, 58.2], [5.28, 58.3], [5.28, 58.6], [4.85, 58.7]], 64, CON);
  for (let i = 0; i < 8; i++) for (const j of [-1, 0, 1]) { const a = ph + i * TAU / 8 + j * 0.17, u = [-Math.sin(a), Math.cos(a)], o = [Math.cos(a), Math.sin(a)], P = (s, y) => [o[0] * 5.23 + u[0] * s, y, o[1] * 5.23 + u[1] * s]; K.quad('dim', P(-0.3, 56.1), P(0.3, 56.1), P(0.3, 57.7), P(-0.3, 57.7), 0x37393a, [o[0], 0, o[1]]); }
  K.turn('plain', 0, 0, [[4.1, 58.6], [0, 58.6]], 40, 0xa39c8d); arcade(58.6, 61, H - 0.7, 4.85, 0.75, 0.95, CON, false); K.turn('plain', 0, 0, [[4.85, H - 0.7], [4.7, H - 0.2], [4.45, H], [4.1, H - 0.1], [4.1, H - 0.7]], 64, 0xd8d1c2);
  // the podium with its murals inside, on the footprint; a square block round the shaft's foot, the entrance on its south front
  K.prism('plain', P0, -4, 5, CON, 0xb9b2a2); const c = 7; K.box('plain', 0, 0, 5, 8.6, c, c, CON); K.box('plain', 0, 0, 8.6, 9.2, c + 0.25, c + 0.25, 0xdad3c4); K.box('plain', 0, 7.6, -4, 9.2, 5.2, 3.6, CON); K.box('plain', 0, 7.6, 9.2, 9.7, 5.4, 3.8, 0xdad3c4);
  const Z = 11.24; K.quad('dim', [-1.5, 0, Z], [1.5, 0, Z], [1.5, 4.4, Z], [-1.5, 4.4, Z], 0x2b2d2e, [0, 0, 1]); for (const s of [-1, 1]) for (const [u, h] of [[1.75, 0.22], [0.5, 0.1]]) K.box('plain', s * u, Z, 0, 4.6, h, 0.2, 0xdad3c4); K.box('plain', 0, Z, 4.4, 5, 2.1, 0.3, 0xdad3c4);
  for (let i = 0; i < 24; i++) { const a = i * TAU / 24, b = a + TAU / 24; K.tri('plain', [0, 7, Z + 0.08], [0.85 * Math.cos(a), 7 + 0.85 * Math.sin(a), Z + 0.02], [0.85 * Math.cos(b), 7 + 0.85 * Math.sin(b), Z + 0.02], 0xb8b1a1, [0, 0, 1]); }   // (the phoenix's roundel)
  for (let i = 0; i < 6; i++) K.box('plain', 0, Z + 0.4 + i * 0.45, -4, -0.05 - i * 0.3, 3.4, 0.23, 0xc6bfaf);
  K.beam('plain', [0, 9.6, 10.4], [0, 19, 10.4], 0.08, 0xeeeeee, 6); for (let i = 0; i < 6; i++) K.quad('plain', [0.1, 18.8 - i * 0.24, 10.4], [2.5, 18.6 - i * 0.24, 10.8], [2.5, 18.36 - i * 0.24, 10.8], [0.1, 18.56 - i * 0.24, 10.4], i % 2 ? 0xf2f2f2 : 0xb0303a, [0, 0, 1]);
  return K;
}

// ── Salesforce Tower (Pelli Clarke Pelli, 2018): 1,070 ft, a square with rounded corners drawing in to an open crown ──
const SH = 326, SF = 4.35, CROWN = 296;
const sfTex = night => canvas(256, 512, (x, w, h) => {   // eight panes by eight floors: glass behind white mullions and a deep white sill
  x.fillStyle = night ? '#000' : '#dfe7ea'; x.fillRect(0, 0, w, h); const c = w / 8, f = h / 8;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const X = i * c, Y = j * f, l = rand(i + 11, j + 5); if (night) { if (rand(j, 77) < 0.35 || l < 0.35) continue; x.fillStyle = `rgb(${250 * (0.5 + l / 2)},${225 * (0.5 + l / 2)},${175 * (0.5 + l / 2)})`; } else { const g = x.createLinearGradient(0, Y, 0, Y + f); g.addColorStop(0, '#5f7f92'); g.addColorStop(1, l > 0.5 ? '#86a7b8' : '#7b9cae'); x.fillStyle = g; }
    x.fillRect(X + 3, Y + 15, c - 5, f - 25); if (!night) { x.fillStyle = 'rgba(40,60,75,0.45)'; x.fillRect(X + 3, Y + 15, c - 5, 5); x.fillStyle = '#f5f8f9'; x.fillRect(X, Y, c, 8); } }
}, true);
const crownTex = () => canvas(128, 128, (x, w, h) => { x.fillStyle = '#cfdade'; x.fillRect(0, 0, w, h); x.fillStyle = '#9fb2bb'; for (let i = 0; i < 16; i++) x.fillRect(i * 8 + 3, 0, 3, h); x.fillStyle = '#eef3f5'; for (let j = 0; j < 4; j++) x.fillRect(0, j * 32, w, 8); }, true);
function salesforce() {
  const K = kit(), n = 96, KN = [[0, 1], [90, 1], [150, 0.985], [200, 0.945], [240, 0.885], [270, 0.81], [296, 0.715], [310, 0.645], [320, 0.58], [326, 0.53]];
  const k = y => { let i = 0; while (i < KN.length - 2 && y > KN[i + 1][0]) i++; const g = j => j <= 0 ? 0 : j >= KN.length - 1 ? (KN[j][1] - KN[j - 1][1]) / (KN[j][0] - KN[j - 1][0]) : (KN[j + 1][1] - KN[j - 1][1]) / (KN[j + 1][0] - KN[j - 1][0]), [y0, a] = KN[i], [y1, b] = KN[i + 1], h = y1 - y0, t = (y - y0) / h, t2 = t * t, t3 = t2 * t; return a * (2 * t3 - 3 * t2 + 1) + h * g(i) * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + h * g(i + 1) * (t3 - t2); };
  // the plan: a square 54.6 m across, its sides a little bowed, its corners round (the footprint's own shape)
  const E = [], q = 2 / 3.7; for (let i = 0; i < n; i++) { const a = (i + 0.5) * TAU / n, c = Math.cos(a), s = Math.sin(a), r = 27.3 / (Math.abs(c) ** 3.7 + Math.abs(s) ** 3.7) ** (q / 2); E.push([r * c, r * s]); } const len = []; let per = 0; E.forEach((p, i) => { len.push(per); const o = E[(i + 1) % n]; per += Math.hypot(o[0] - p[0], o[1] - p[1]); }); len.push(per);
  const NP = Math.round(per / 1.55 / 8), skin = (m, y0, y1, d, v, scale = 1, W = 0xffffff) => { for (let i = 0; i < n; i++) { const a = E[i], b = E[(i + 1) % n], P = (p, y) => [p[0] * k(y) * scale, y, p[1] * k(y) * scale], o = [a[0] + b[0], 0, a[1] + b[1]]; K.quad(m, P(a, y0), P(b, y0), P(b, y1), P(a, y1), W, d > 0 ? o : [-o[0], 0, -o[2]], [[len[i] / per * NP, v(y0)], [len[i + 1] / per * NP, v(y0)], [len[i + 1] / per * NP, v(y1)], [len[i] / per * NP, v(y1)]]); } };
  const v = y => (y - 12) / SF / 8; for (let y = 12; y < CROWN; y += 8) skin('sf', y, Math.min(CROWN, y + 8), 1, v); for (let y = CROWN; y < SH; y += 5) { skin('crown', y, y + 5, 1, w => (w - CROWN) / 10); skin('crown', Math.max(y, 308), Math.max(y + 5, 308.01), -1, w => (w - CROWN) / 10, 0.965); }
  skin('glass', -3, 12, 1, () => 0, 0.93, 0x5d7480); for (let i = 0; i < n; i += 6) K.beam('plain', [E[i][0] * 0.975, -3, E[i][1] * 0.975], [E[i][0] * 0.975, 12, E[i][1] * 0.975], 0.5, 0xe6ecee, 8);
  const cap = (y, s, col, up = 1) => E.forEach((a, i) => { const b = E[(i + 1) % n], f = k(y) * s; K.tri('plain', [0, y, 0], [a[0] * f, y, a[1] * f], [b[0] * f, y, b[1] * f], col, [0, up, 0]); }); cap(12, 1, 0xd5dde0, -1); cap(308, 0.965, 0x9aa3a7);
  E.forEach((a, i) => { const b = E[(i + 1) % n], f = k(SH), P = (p, s) => [p[0] * f * s, SH, p[1] * f * s]; K.quad('plain', P(a, 1.004), P(b, 1.004), P(b, 0.96), P(a, 0.96), 0xf2f6f7, [0, 1, 0]); });
  for (const [x, z, w, d, h] of [[0, 0, 5, 7, 7], [-6, 4, 2.5, 4, 4.5], [6, -4, 2.5, 4.5, 5]]) K.box('plain', x, z, 308, 308 + h, w, d, 0x8d979c);   // (plant and the window-washing cradles inside the crown)
  return K;
}

// what stood in the tile for Coit Tower: its podium's outline, metres east and north of its middle
const COIT = [[-8.1, 9.2], [-5.3, 9.9], [0.6, 11.5], [2.9, 12.1], [3.5, 9.5], [6.7, 10.4], [7.4, 7.7], [8.7, 8.1], [10.4, 5.3], [11.4, 1.2], [11.6, -3], [10.3, -3.3], [11, -6.2], [7.8, -7], [8.1, -8.4], [5.7, -9.9], [1.6, -11.2], [-2.4, -11.1], [-3.1, -9.8], [-6, -10.6], [-6.7, -7.7], [-7.6, -7.9], [-9.4, -5.5], [-10.6, -2.5], [-10.9, 0.1], [-10.5, 3.1], [-9.6, 3.4], [-10.3, 6], [-7.4, 6.7]];

// clock: minutes past midnight, the bay's time, for the Ferry Building's hands
export function makeLandmarks({ wx, wz, clock }) {
  const group = new THREE.Group(); group.name = "San Francisco's landmarks"; const mats = [];
  const M = (o, day = 0.1, night = 0.1, glow = 0xffffff, own = true) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xffffff, ...o }); if (own) m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;'); }; m.userData = { day, night, glow: new THREE.Color(glow) }; mats.push(m); return m; };
  // lit windows by night: the picture's own light, none of it by day
  const lit = (map, em, k = 0.9) => M({ map, emissiveMap: em }, 0, k, 0xffffff, false), glass = c => M({ color: 0xffffff }, 0.05, c, 0xffd9a0);
  const list = [
    { name: 'Ferry Building', lon: -122.3936496, lat: 37.7954155, out: 233.7, g: 3.15, y: 80, make() { const { K, hands } = ferryBuilding(), dial = dialTex(), g = K.meshes({ plain: M({}, 0.1, 0.14, 0xffd8a8), white: M({}, 0.14, 0.62, 0xfff0d8), glass: glass(0.4), bay: lit(bayTex(), bayTex(true)), pav: lit(pavTex(), pavTex(true)), dial: M({ map: dial }, 0.15, 0.95), sign: M({ map: signTex(), color: 0x9a2a22, transparent: true, alphaTest: 0.4 }, 0.1, 2.2, 0xff5030) });
      const hm = new THREE.MeshBasicMaterial({ color: 0x1b2023 }), hand = (L, w) => new THREE.BoxGeometry(w, L * 1.2, 0.08).translate(0, L * 0.4, 0), H = hand(1.75, 0.34), N = hand(2.75, 0.22); this.hands = [];
      for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(0, hands.y, hands.z); f.rotation.y = i * Math.PI / 2; const h = new THREE.Mesh(H, hm), m = new THREE.Mesh(N, hm); h.position.z = hands.w; m.position.z = hands.w + 0.1; f.add(h, m); this.hands.push([h, m]); g.push(f); } return g; } },
    { name: 'Transamerica Pyramid', lon: -122.40278559, lat: 37.79516619, out: 350.9, g: 5.11, y: 266, make: () => pyramid().meshes({ plain: M({}, 0.12, 0.16, 0xffe6c0), pyr: lit(pyrTex(), pyrTex(true)), glass: glass(0.5), metal: M({ color: 0xc9d2d6 }, 0.1, 0.42, 0xe8f0ff), beacon: M({}, 0.2, 2.5) }) },
    { name: 'Coit Tower', lon: -122.40583769, lat: 37.80237339, out: 195, g: 87.36, y: 70, make() { const a = this.out * DEG, P = COIT.map(([e, n]) => [e * -Math.cos(a) + n * Math.sin(a), e * Math.sin(a) + n * Math.cos(a)]); return coit(P).meshes({ plain: M({}, 0.1, 0.75, 0xfff0d6), dim: M({}, 0.02, 0.9, 0xffc070) }); } },
    { name: 'Salesforce Tower', lon: -122.39693245, lat: 37.78977569, out: 225, g: 4.78, y: 332, make: () => salesforce().meshes({ plain: M({}, 0.1, 0.12), sf: lit(sfTex(), sfTex(true), 0.8), crown: M({ map: crownTex() }, 0.1, 0.95, 0x9fc4ff), glass: glass(0.6) }) },
    ...shore(kit, M, glass),   // (the bridges' towers, Oracle Park, the Palace of Fine Arts, Sutro Tower, the Cliff House)
    ...city(kit, M, glass),   // (v1355: City Hall, the de Young, the Academy of Sciences, the Dutch Windmill)
  ].map(o => { const g = new THREE.Group(); g.position.set(wx(o.lon), o.g, wz(o.lat)); g.rotation.y = Math.PI - o.out * DEG; g.visible = false; group.add(g); return Object.assign(o, { grp: g, built: false }); });
  CLEARINGS.push(...clearings(wx, wz), ...cityClearings(wx, wz)); globalThis.__landmarkIn?.();   // (no trees on the outfield)
  LIGHTHOUSES.push({ x: wx(-122.4223), z: wz(37.82625), y: 41.4 + 23 });   // (Alcatraz's: the chart's plain tower steps aside for it)
  const white = new THREE.Color(1, 1, 1); let dark = 0, shown = -1;
  const light = () => { for (const m of mats) { const { day, night, glow } = m.userData; m.emissive.copy(white).lerp(glow, dark); m.emissiveIntensity = day + (night - day) * dark; } };
  return { group, labels: list.filter(o => !o.quiet).map(o => ({ text: o.name, x: o.grp.position.x, y: o.g + o.y, z: o.grp.position.z, far: 2600 })),
    night(k) { dark = Math.min(1, Math.max(0, k)); light(); },
    update(cam) {   // each built when first within reach, one to a frame
      let one = false;
      for (const o of list) { const near = Math.hypot(o.grp.position.x - cam.x, cam.y, o.grp.position.z - cam.z) < 30000; if (near && !o.built && !one) { one = o.built = true; for (const m of o.make()) o.grp.add(m); light(); shown = -1; } o.grp.visible = near && o.built; }
      const t = clock?.() ?? 0, F = list[0].hands; if (F && Math.abs(t - shown) > 0.2) { shown = t; for (const [h, m] of F) { h.rotation.z = -(t / 720) * TAU; m.rotation.z = -(t / 60) * TAU; } }
    } };
}
