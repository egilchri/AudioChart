// What the helicopter over the city passes on its way to Ocean Beach (v1355, tours3d.js): City Hall, and in Golden Gate Park the
// de Young Museum, the Academy of Sciences and the Dutch Windmill. West of downtown there are no building tiles yet, so all four had
// been their photo laid flat. Outlines and most heights are OpenStreetMap's (City Hall's dome and the de Young's twisting tower are
// mapped there tier by tier), the overall heights the published ones: City Hall 307.5 ft, the de Young's tower 144 ft, the Academy
// 36 ft, the windmill 75 ft with sails 102 ft across. Shapes and colours simplified by hand from photographs on Wikipedia and
// Wikimedia Commons; the Academy's roof, and which way the windmill faces, from the USDA's aerial photo and by eye. Not surveyed.
// One of sflandmarks3d.js's lists, as sfshore3d.js is.
import * as THREE from 'three';
const TAU = Math.PI * 2;
const rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// an outline with holes: walls out and in, and a flat roof
function slab(K, ring, holes, y0, y1, wall, roof) {
  const V = L => L.map(([x, z]) => new THREE.Vector2(x, z)), all = [ring, ...holes];
  all.forEach((L, h) => { let A = 0; L.forEach(([x, z], i) => { const q = L[(i + 1) % L.length]; A += x * q[1] - q[0] * z; }); const s = Math.sign(A) * (h ? -1 : 1);
    L.forEach((a, i) => { const b = L[(i + 1) % L.length]; K.quad('plain', [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], wall, [(b[1] - a[1]) * s, 0, (a[0] - b[0]) * s]); }); });
  const P = all.flat(); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V(ring), holes.map(V))) K.tri('plain', ...[a, b, c].map(i => [P[i][0], y1, P[i][1]]), roof, [0, 1, 0]);
}

// ── City Hall (Bakewell and Brown, 1915): x across it from Van Ness to Polk, z along its fronts, the dome over the middle
const GRAN = 0xc6c4bb, GRAN2 = 0xaeada6, PALE = 0xd6d4cb, LEAD = 0x6d7a80, LEAD2 = 0x7f8c91, GOLD = 0xd9a93c, PANE = 0x3c4850, COPPER = 0x86a099;
function cityHall(kit) {
  const K = kit(), X = 43.6, Z = 62, CX = 19.4, C0 = 19.7, C1 = 37.6, EAVE = 26, RIDGE = 29.5;
  // four sides round two light courts, and the block between them
  for (const s of [-1, 1]) {
    K.box('plain', s * (X + CX) / 2, 0, -2, EAVE, (X - CX) / 2, Z, GRAN); K.box('plain', 0, s * (Z + C1) / 2, -2, EAVE, CX, (Z - C1) / 2, GRAN);
    // its roof: glass and copper rising from the parapet, flat behind
    K.quad('plain', [s * (X - 1), EAVE, -Z + 1], [s * (X - 1), EAVE, Z - 1], [s * (X - 9), RIDGE, Z - 9], [s * (X - 9), RIDGE, -Z + 9], COPPER, [s, 1, 0]); K.quad('plain', [-X + 1, EAVE, s * (Z - 1)], [X - 1, EAVE, s * (Z - 1)], [X - 9, RIDGE, s * (Z - 9)], [-X + 9, RIDGE, s * (Z - 9)], COPPER, [0, 1, s]);
    K.box('plain', s * (X - 9 + CX) / 2, 0, EAVE, RIDGE, (X - 9 - CX) / 2, Z - 9, 0x9a948a); K.box('plain', 0, s * (Z - 9 + C1) / 2, EAVE, RIDGE, CX, (Z - 9 - C1) / 2, 0x9a948a);
    K.quad('plain', [-CX, 11, s * C0], [CX, 11, s * C0], [CX, 11, s * C1], [-CX, 11, s * C1], COPPER, [0, 1, 0]);   // (the courts' skylights)
  }
  K.box('plain', 0, 0, -2, EAVE + 1, CX, C0, GRAN);
  // the fronts: a rusticated ground floor, a row of columns two floors high with windows between, a cornice and a balustrade
  const face = (ax, at, half, out, skip) => {   // ax: 'x' a front facing east or west, 'z' north or south
    const p = (u, d) => ax === 'x' ? [out * (at + d), u] : [u, out * (at + d)], o = ax === 'x' ? [out, 0, 0] : [0, 0, out], n = Math.round(half * 2 / 4.15), w = half * 2 / n;
    const pane = (u, y0, y1, h, k = 'glass', col = PANE, d = 0.12) => { const [x0, z0] = p(u - h, d), [x1, z1] = p(u + h, d); K.quad(k, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], col, o); };
    const bar = (y0, y1, d, col) => { const [x, z] = p(0, d / 2); K.box('plain', x, z, y0, y1, ax === 'x' ? d / 2 : half + 0.6, ax === 'x' ? half + 0.6 : d / 2, col); };
    bar(8.6, 9.4, 1.5, PALE); bar(20.6, 23.4, 1.5, GRAN); bar(23.4, 24.2, 2.3, PALE); bar(24.2, EAVE + 0.6, 0.5, PALE);
    for (let i = 0; i <= n; i++) { const u = -half + i * w; if (Math.abs(u) < skip) continue; const [x, z] = p(u, 0.85); K.turn('plain', x, z, [[0.78, 9.4], [0.66, 9.9], [0.56, 19.8], [0.8, 20.6]], 8, PALE); }
    for (let i = 0; i < n; i++) { const u = -half + (i + 0.5) * w; if (Math.abs(u) < skip) continue; pane(u, 1.6, 6.6, 0.95); pane(u, 10.2, 14, 0.95); pane(u, 15.6, 18.8, 0.95); pane(u, 14.1, 15.4, 1.1, 'plain', GRAN2); }
  };
  for (const s of [-1, 1]) { face('x', X, Z - 13.5, s, 13); face('z', Z, X - 0.6, s, 0); for (const t of [-1, 1]) { K.box('plain', s * (X - 5), t * (Z - 6.3), -2, EAVE + 1.4, 6.2, 7.2, GRAN); for (const q of [-3, 3]) { K.box('glass', s * (X + 1.25), t * (Z - 6.3) + q, 2, 6.6, 0.08, 1, PANE); K.box('glass', s * (X + 1.25), t * (Z - 6.3) + q, 10.2, 18.8, 0.08, 1, PANE); } } }   // (the corner pavilions)
  // the two porticoes: six columns under a pediment, its roof running back to the dome
  for (const s of [-1, 1]) {
    K.box('plain', s * 43, 0, -2, 28, 2.4, 13.6, GRAN); K.box('plain', s * 46.6, 0, -2, 9.4, 2.2, 12.6, GRAN2); K.box('plain', s * 46.2, 0, 21.6, 28, 2.4, 13, GRAN); K.box('plain', s * 46.4, 0, 27.4, 28.2, 3, 13.8, PALE);
    for (const u of [-11.4, -8.9, -3.3, 3.3, 8.9, 11.4]) K.turn('plain', s * 47.4, u, [[1.05, 9.4], [0.9, 10], [0.76, 20.6], [1.1, 21.6]], 10, PALE);
    for (const u of [-6, 0, 6]) { K.box('glass', s * 48.85, u, 0.5, 6.8, 0.08, 1.7, 0x4a3a24); K.box('glass', s * 45.5, u, 10.4, 19, 0.08, 1.5, PANE); }
    K.box('plain', s * 48.7, 0, 9.4, 10.3, 0.35, 9.5, GOLD);
    for (const x of [s * 48.6]) K.tri('plain', [x, 28.2, -13], [x, 28.2, 13], [x, 34, 0], GRAN2, [s, 0, 0]);
    for (const t of [-1, 1]) { K.quad('plain', [s * 49.4, 28.2, t * 13.8], [s * 49.4, 34.8, 0], [s * 17, 34.8, 0], [s * 17, 28.2, t * 13.8], 0xa7a69f, [0, 1, t]); K.beam('plain', [s * 49, 28.4, t * 13.6], [s * 49, 34.6, 0], 0.5, PALE); }
  }
  // the dome: a square block, a stepped ring, the drum with its ring of columns, the attic, the ribbed lead dome, the gilt lantern
  K.box('plain', 0, 0, 27, 38, 18.5, 18.5, GRAN); K.box('plain', 0, 0, 38, 39, 19.2, 19.2, PALE);
  K.turn('plain', 0, 0, [[17.6, 39], [17.6, 41], [16.9, 41.2], [16.9, 45.2], [17.3, 45.4], [17.3, 46], [13, 46], [13, 55.6], [16.2, 55.6], [16.4, 57], [14.5, 57.1], [14.3, 60.6], [15, 60.8], [15, 61.4], [13.6, 61.5]], 48, GRAN);
  for (let i = 0; i < 24; i++) { const a = (i + 0.5) * TAU / 24, c = Math.cos(a), s = Math.sin(a), pair = i % 3 === 0;
    K.turn('plain', c * 15.4, s * 15.4, [[0.75, 46], [0.6, 46.6], [0.52, 54.8], [0.8, 55.6]], 8, PALE); if (pair) K.box('plain', c * 15.8, s * 15.8, 57, 60, 0.55, 0.55, PALE, -a);
    const b = i * TAU / 24; if (i % 2 === 0) K.box('glass', Math.cos(b) * 13.05, Math.sin(b) * 13.05, 48, 53.4, 0.1, 1.05, PANE, -b); }
  const D = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * 1.16; D.push([13.6 * Math.cos(t), 61.5 + 15.4 * Math.sin(t)]); }
  K.turn('plain', 0, 0, D, 48, LEAD);
  for (let i = 0; i < 24; i++) { const a = (i + 0.5) * TAU / 24; for (let j = 0; j + 1 < D.length; j++) K.beam('plain', [Math.cos(a) * D[j][0], D[j][1], Math.sin(a) * D[j][0]], [Math.cos(a) * D[j + 1][0], D[j + 1][1], Math.sin(a) * D[j + 1][0]], i % 2 ? 0.13 : 0.2, i % 2 ? GOLD : LEAD2); if (i % 2) K.box('plain', Math.cos(a) * 9.2, Math.sin(a) * 9.2, 72.3, 73.7, 0.5, 0.6, GOLD, -a); }
  K.turn('plain', 0, 0, [[5.4, 75.4], [5.6, 76.6], [4.2, 76.7], [3.6, 78.4], [1.7, 78.6], [1.7, 84.4], [3.1, 84.4], [3.1, 85.2], [1.9, 85.6], [1.3, 87], [0.75, 88], [0.12, 92.6], [0.3, 92.8], [0.3, 93.3], [0, 93.7]], 16, 0x9a8f6c);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8, c = Math.cos(a), s = Math.sin(a); K.turn('plain', c * 2.7, s * 2.7, [[0.36, 78.4], [0.3, 84.4]], 6, GOLD); K.box('plain', c * 3.1, s * 3.1, 85.2, 86.6, 0.25, 0.25, GOLD, -a); }
  return K;
}

// ── the de Young (Herzog & de Meuron, 2005): a long low box of dark copper cut by courts, its tower turning as it rises
const CU = 0x61534a, CU2 = 0x524740, CUROOF = 0x77706c;
const DY = [[20, -67], [33.8, -79.4], [37.7, -61.1], [45.6, -52.5], [41.3, -48.6], [47.9, -45.6], [50, -47.6], [61.7, -34.6], [77.4, -17.2], [46.5, 11.2], [38.3, 18.6], [-19.5, 70.8], [-29.6, 79.9], [-30.2, 79.3], [-61.3, 45], [-80.9, 23.4], [-57.8, 2.7]];
const DYIN = [[[-13.2, 0.2], [-28.3, 6.1], [-55.6, 31.1], [-60.3, 35.3], [-59.7, 36.3], [-50.1, 34]], [[36.1, -3.1], [38, -4.2], [49, -25.1], [35.2, -19.4], [27.5, -16.2], [17.5, -3.7], [24.6, 4.2]], [[38.8, -46.4], [30.3, -39.6], [-7.2, -5.7], [-6.9, -5.3], [21.3, -22.9], [42.2, -42.2]], [[-49.6, 53.4], [-39.2, 64.9], [-32.7, 56.5], [-16.4, 35.6], [-12.1, 29.9], [-40.6, 47.8]]];
// the tower's floors, [height mapped, its four corners]; mapped 51 m to the top, scaled to the published 44
const TOWER = [[13, [[26.8, -73.1], [20, -67], [38.8, -46.4], [45.6, -52.5]]], [20.5, [[28.5, -74.6], [21.8, -68.5], [38.2, -45.7], [44.9, -51.9]]], [25.5, [[30.3, -76.2], [23.5, -70.2], [37.5, -45.1], [44.2, -51.2]]], [30.5, [[32, -77.7], [25.2, -71.6], [36.8, -44.5], [43.5, -50.6]]], [35.5, [[33.8, -79.4], [27, -73.3], [36.1, -43.9], [42.8, -50]]], [40.5, [[35.6, -81], [28.9, -75], [35.3, -43.2], [42.1, -49.3]]], [45, [[35.9, -81.9], [28.4, -75.2], [35.1, -42.3], [42.5, -49.1]]], [51, [[35.9, -81.9], [28.4, -75.2], [35.1, -42.3], [42.5, -49.1]]]];
function deYoung(kit) {
  const K = kit(); slab(K, DY, DYIN, -3, 13, CU, CUROOF);
  const Y = h => h <= 13 ? h : 13 + (h - 13) * 31 / 38, M = [35, -62];
  for (let i = 0; i + 1 < TOWER.length; i++) { const [h0, A] = TOWER[i], [h1, B] = TOWER[i + 1]; for (let j = 0; j < 4; j++) { const q = (j + 1) % 4, n = 3, m = [(A[j][0] + A[q][0]) / 2 - M[0], 0, (A[j][1] + A[q][1]) / 2 - M[1]];
    for (let r = 0; r < n; r++) { const L = t => { const P = k => [A[k][0] + (B[k][0] - A[k][0]) * t, A[k][1] + (B[k][1] - A[k][1]) * t], y = Y(h0) + (Y(h1) - Y(h0)) * t; return [[P(j)[0], y, P(j)[1]], [P(q)[0], y, P(q)[1]]]; }, [a, b] = L(r / n), [d, c] = L((r + 1) / n); K.quad(i === 6 && r === 0 ? 'glass' : 'plain', a, b, c, d, i === 6 && r === 0 ? 0x39464c : (i * n + r) % 2 ? CU : CU2, m); } } }
  const T = TOWER.at(-1)[1].map(([x, z]) => [x, Y(51), z]); K.quad('plain', ...T, 0xa8977c, [0, 1, 0]);
  const e = [[-61.3, 45], [-30.2, 79.3]], f = t => [e[0][0] + (e[1][0] - e[0][0]) * t, e[0][1] + (e[1][1] - e[0][1]) * t];   // (the west end's glass)
  { const a = f(0.1), b = f(0.9); K.quad('glass', [a[0] - 0.2, 0, a[1] + 0.2], [b[0] - 0.2, 0, b[1] + 0.2], [b[0] - 0.2, 4.4, b[1] + 0.2], [a[0] - 0.2, 4.4, a[1] + 0.2], PANE, [-1, 0, 1]); }
  return K;
}

// ── the Academy of Sciences (Renzo Piano, 2008): a garden for a roof, swelling over the planetarium and the rainforest
function academy(kit) {
  const K = kit(), c = [0.75, 8.1], U = [0.747, -0.665], V = [0.665, 0.747], L = 79.5, W = 49, P = (u, v, y) => [c[0] + U[0] * u + V[0] * v, y, c[1] + U[1] * u + V[1] * v], turn = Math.atan2(-U[1], U[0]);
  const box = (u, v, y0, y1, hu, hv, col, k = 'plain') => { const [x, , z] = P(u, v, 0); K.box(k, x, z, y0, y1, hu, hv, col, turn); };
  box(0, 0, -2, 1, L - 9, W - 9, 0xb9b5ab); box(0, 0, 1, 10, L - 11, W - 11, 0x4b5a60, 'glass'); for (const s of [-1, 1]) { box(s * 45, 0, -2, 10, 24, W - 10.5, 0xc2beb3); }
  // the rim: panes of solar cells on steel, on slim posts
  for (const s of [-1, 1]) { box(s * (L - 4.5), 0, 10.3, 10.9, 4.5, W, 0xaab6b8); box(0, s * (W - 4.5), 10.3, 10.9, L - 9, 4.5, 0xaab6b8); for (let i = -7; i <= 7; i++) box(i * 10.5, s * (W - 2), -1, 10.3, 0.16, 0.16, 0xd8dad8); for (let i = -4; i <= 4; i++) box(s * (L - 2), i * 10.5, -1, 10.3, 0.16, 0.16, 0xd8dad8); }
  const hill = (u, v) => { let y = 10.7; for (const [a, b, r, h] of [[-34, 3, 16, 7], [33, -7, 16, 7], [-30, -26, 9, 2.4], [31, 25, 9, 2.4], [-60, 14, 8, 1.8], [58, 12, 8, 1.8], [0, 27, 10, 2.4]]) { const q = Math.hypot(u - a, v - b) / r; if (q < 1) y += h * Math.cos(q * Math.PI / 2) ** 1.3; } return y; };
  const n = 47, m = 27, hu = L - 9, hv = W - 9, G = [0x66693f, 0x5b6239, 0x74704a, 0x6d6a43, 0x565e36, 0x7d714f];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u0 = -hu + 2 * hu * i / n, u1 = u0 + 2 * hu / n, v0 = -hv + 2 * hv * j / m, v1 = v0 + 2 * hv / m; if (Math.abs(u0 + u1) / 2 < 11 && Math.abs(v0 + v1) / 2 < 11) continue; K.quad('plain', P(u0, v0, hill(u0, v0)), P(u1, v0, hill(u1, v0)), P(u1, v1, hill(u1, v1)), P(u0, v1, hill(u0, v1)), G[Math.floor(rnd(i >> 1, j >> 1) * 6)], [0, 1, 0]); }
  box(0, 0, 10.4, 11.2, 12.2, 12.2, 0xb4bec0); box(0, 0, 11.2, 11.5, 11, 11, 0x8fa0a6, 'glass');   // the glass over the middle
  for (const [a, b] of [[-34, 3], [33, -7]]) for (let r = 0; r < 3; r++) for (let i = 0, k = r ? r * 7 : 1; i < k; i++) { const t = i * TAU / k + r * 0.4, u = a + Math.cos(t) * r * 3.6, v = b + Math.sin(t) * r * 3.6, y = hill(u, v), [x, , z] = P(u, v, 0); K.turn('glass', x, z, [[0.95, y - 0.4], [0.95, y + 0.22], [0, y + 0.3]], 10, 0xaab8bc); }   // their portholes
  return K;
}

// ── the Dutch Windmill (1903): a shingled tower with a gallery round it, four great sails and a small wheel behind
function windmill(kit) {
  const K = kit(), SH = 0x8d7c68, SH2 = 0x7b6b59, WOOD = 0x5f5347, SAIL = 0x4c4640, hx = -5.6, hy = 19.6;
  K.turn('plain', 0, 0, [[4.7, -1], [4.3, 7.4]], 20, 0x86796a); K.turn('plain', 0, 0, [[4.1, 7.4], [3.1, 18.9]], 20, SH); K.turn('plain', 0, 0, [[3.35, 18.9], [3.4, 19.6], [3.1, 21.2], [2.2, 22.4], [0.9, 22.9], [0, 22.95]], 20, SH2);
  K.turn('plain', 0, 0, [[4, 7.3], [9.1, 7.3], [9.1, 7.7], [4, 7.7]], 24, WOOD);
  for (let i = 0; i < 24; i++) { const a = i * TAU / 24, b = a + TAU / 24, Q = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r]; K.beam('plain', Q(a, 8.9, 7.7), Q(a, 8.9, 8.8), 0.06, 0xb9b0a0); K.beam('plain', Q(a, 8.9, 8.8), Q(b, 8.9, 8.8), 0.06, 0xb9b0a0); if (i % 2) K.beam('plain', Q(a, 4.4, 4.6), Q(a, 8.6, 7.3), 0.14, WOOD); }
  for (const [y, a] of [[11, 0.5], [14.5, 0.5], [11, 3.6], [14.5, 3.6]]) { const r = 4.1 - (y - 7.4) * 0.087; K.box('glass', Math.cos(a) * r, Math.sin(a) * r, y, y + 1.4, 0.15, 0.45, 0x2f2a26, -a); }
  K.beam('plain', [-2, hy, 0], [hx - 0.5, hy, 0], 0.45, WOOD, 8);
  for (let i = 0; i < 4; i++) { const a = 0.5 + i * TAU / 4, c = Math.cos(a), s = Math.sin(a), Q = (r, w) => [hx, hy + s * r + c * w, c * r - s * w]; K.beam('plain', Q(0, 0), Q(15.5, 0), 0.2, WOOD); K.beam('plain', Q(3, 2.3), Q(15.4, 2.3), 0.08, SAIL); K.beam('plain', Q(3, 1.15), Q(15.4, 1.15), 0.06, SAIL); for (let r = 3; r <= 15.4; r += 0.62) K.beam('plain', Q(r, 0), Q(r, 2.3), 0.055, SAIL); }
  for (const s of [-1, 1]) K.beam('plain', [2, 19.4, s * 1.1], [8, 19.4, s * 0.7], 0.16, 0xb9b0a0); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, b = a + TAU / 8, Q = (t, r) => [7.6 + Math.cos(t) * r, 21.7 + Math.sin(t) * r, 0]; K.beam('plain', Q(a, 0), Q(a, 2.2), 0.12, 0xb9b0a0); K.beam('plain', Q(a, 2.2), Q(b, 2.2), 0.07, 0xb9b0a0); } K.beam('plain', [7.6, 19.4, 0], [7.6, 21.7, 0], 0.14, 0xb9b0a0);
  return K;
}

export function cityClearings(wx, wz) {   // [x, z, radius]: no trees from the photo's greens on these roofs
  const at = (lon, lat, L) => L.map(([x, z, r]) => ({ x: wx(lon) + x, z: wz(lat) + z, r })), U = [0.747, -0.665], V = [0.665, 0.747], A = [];
  for (let u = -64; u <= 64; u += 16) for (const v of [-34, -12, 12, 34]) A.push([0.75 + U[0] * u + V[0] * v, 8.1 + U[1] * u + V[1] * v, 17]);
  const D = []; for (let u = -52; u <= 52; u += 13) for (const v of [-16, 0, 16]) D.push([0 + 0.745 * u + 0.667 * v, 1.5 - 0.667 * u + 0.745 * v, 13]);
  return [...at(-122.41927, 37.77929, [[2, -45, 40], [3, 0, 48], [6, 45, 40]]), ...at(-122.4687, 37.7715, [...D, [35, -62, 20]]), ...at(-122.4661, 37.7699, A), ...at(-122.5094, 37.7705, [[-0.4, 6.6, 17]])];
}

export function city(kit, M, glass) {
  const plain = (n, glow) => M({}, 0.1, n, glow);
  return [
    { name: 'City Hall', lon: -122.41927 + 2.8 / 87990, lat: 37.77929 - 1.8 / 111120, out: 170.7, g: 18.4, y: 98, make: () => cityHall(kit).meshes({ plain: plain(0.42, 0xffe0b0), glass: glass(0.6) }) },
    { name: 'de Young Museum', lon: -122.4687, lat: 37.7715, out: 180, g: 74.9, y: 48, make: () => deYoung(kit).meshes({ plain: plain(0.08), glass: glass(0.6) }) },
    { name: 'Academy of Sciences', lon: -122.4661, lat: 37.7699, out: 180, g: 73.8, y: 22, make: () => academy(kit).meshes({ plain: plain(0.08), glass: glass(0.5) }) },
    { name: 'Dutch Windmill', lon: -122.5094 - 0.4 / 88000, lat: 37.7705 - 6.6 / 111120, out: 180, g: 8.5, y: 28, make: () => windmill(kit).meshes({ plain: plain(0.12), glass: glass(0.3) }) },
  ];
}
