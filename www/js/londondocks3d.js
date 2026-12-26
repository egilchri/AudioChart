// Landmarks the helicopter tours name that were plain blocks. Two east of Tower Bridge that were plain blocks (v1357), the O2 (the Millennium Dome) and the Thames
// Barrier. Places, bearings and outlines OpenStreetMap's; the O2's twelve masts 100 m, its roof 52 m up; the Barrier's nine piers
// and seven steel hoods. For londonlandmarks3d.js: each made round its own middle. (The Cutty Sark is in mooredships3d.js.)
import { mason } from './londonlandmarks3d.js';

const TAU = Math.PI * 2;
function o2() {
  const M = mason(), I = mason(), WHITE = 0xe9ebe8, SEAM = 0xc9cdcc, R = 163, top = r => 6 + 46 * (1 - (r / R) ** 2) ** 0.8, n = 72, rings = [163, 150, 132, 112, 90, 66, 40, 16, 0];
  for (let j = 0; j < n; j++) for (let i = 0; i + 1 < rings.length; i++) {   // (a panel in the shade between one pair of cables and the next)
    const a = j * TAU / n, b = a + TAU / n, m = (a + b) / 2, P = (r, t, d = 0) => [r * Math.cos(t), top(r) - d, r * Math.sin(t)], r0 = rings[i], r1 = rings[i + 1], sag = Math.min(1.3, r0 * 0.012), out = [Math.cos(m) * 0.4, 1, Math.sin(m) * 0.4];
    M.quad('plain', P(r0, a), P(r0, m, sag), P(r1, m, r1 * 0.012 > 1.3 ? 1.3 : r1 * 0.012), P(r1, a), WHITE, out); M.quad('plain', P(r0, m, sag), P(r0, b), P(r1, b), P(r1, m, r1 * 0.012 > 1.3 ? 1.3 : r1 * 0.012), 0xdfe2e0, out);
  }
  M.turn('plain', 0, 0, [[163, -1], [163, 6]], 72, 0x8fa3ad); M.turn('plain', 0, 0, [[163.4, 5.6], [163.4, 6.4]], 72, SEAM); M.turn('plain', 0, 0, [[16, 52], [15, 53.2], [0, 53.6]], 24, SEAM);
  for (let k = 0; k < 12; k++) {   // the masts: four legs, drawn in at both ends, leaning out
    const t = (k * 30 + 7) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), at = (r, y, u = 0, v = 0) => [r * c + c * u - s * v, y, r * s + s * u + c * v], Y = 0xe3b21c, lean = y => 101 + 9 * (y - 12) / 88, w = f => 0.5 + 2.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, f)));
    const L = [12, 27, 42, 57, 72, 87, 100];
    for (let i = 0; i + 1 < L.length; i++) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const f = (L[i] - 12) / 88, g = (L[i + 1] - 12) / 88; I.rod(at(lean(L[i]), L[i], u * w(f), v * w(f)), at(lean(L[i + 1]), L[i + 1], u * w(g), v * w(g)), 0.34, Y, 5); I.rod(at(lean(L[i]), L[i], u * w(f), v * w(f)), at(lean(L[i + 1]), L[i + 1], v * w(g), -u * w(g)), 0.17, Y, 4); }
    for (const [r, d] of [[40, 0], [66, -0.12], [66, 0.12], [140, -0.14], [140, 0.14], [158, 0]]) I.rod(at(lean(99), 99), [r * Math.cos(t + d), top(r), r * Math.sin(t + d)], 0.13, 0x9aa1a4, 3);   // (her cables)
  }
  return [M, I];
}
// [lon, lat, length, breadth] of each pier (all lie on 084.6), and how big a hood it has
const PIERS = [[0.03663, 51.499343, 36.4, 8.7, 0], [0.036682, 51.498999, 36.7, 8.9, 0], [0.036701, 51.498643, 50.5, 9.9, 0.86], [0.036816, 51.498275, 63.9, 11.5, 1], [0.036922, 51.497632, 65.1, 11.8, 1], [0.037018, 51.496986, 65.4, 11.4, 1], [0.037119, 51.496341, 65.1, 11.2, 1], [0.037205, 51.495696, 63.8, 11.2, 1], [0.037204, 51.495326, 50.1, 8.4, 0.86]], MID = PIERS[5];
function barrier() {
  const M = mason(), I = mason(), CONC = 0xb7b1a4, STEEL = 0xcfd5d8, SHADE = 0xb4bcc1, a = -(84.6 - 90) * Math.PI / 180, ux = Math.cos(a), uz = -Math.sin(a);   // (along a pier, about east)
  for (const [lon, lat, L, B, k] of PIERS) {
    const X = (lon - MID[0]) * 69290, Z = -(lat - MID[1]) * 111260, P = (u, v, y) => [X + ux * u - uz * v, y, Z + uz * u + ux * v], h = L / 2, w = B / 2, S = [[-h, 0], [-h + 5, -w], [h - 5, -w], [h, 0], [h - 5, w], [-h + 5, w]].map(([u, v]) => { const q = P(u, v, 0); return [q[0], q[2]]; });
    M.prism('stone', S, -4, 6.6, CONC, 0xa8a398); M.prism('plain', S.map(([x, z]) => [X + (x - X) * 1.02, Z + (z - Z) * 1.02]), 6.6, 7.3, 0xc6c1b5, 0xb3aea2);
    const hood = (u0, len, wd, ht, dir) => {   // a shell like a helmet: up steeply at one end, and swept down to the other
      const n = 12, m = 9, up = t => ht * Math.sin(Math.PI * Math.min(1, t) ** 0.55) ** 0.62, wide = t => wd * Math.sin(Math.PI * (0.06 + 0.9 * t)) ** 0.45, at = (i, j) => { const t = i / n, q = j / m * 2 - 1, y = (1 - Math.abs(q) ** 2.2) * up(t); return P(u0 + dir * (t - 0.5) * len, q * wide(t), 7.2 + Math.max(0, y)); };
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c = at(i, j), o = [(j + 0.5) / m * 2 - 1, 0.6, 0]; M.quad('plain', c, at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), (i + j) % 2 ? STEEL : i % 3 ? 0xc6cdd1 : SHADE, [-uz * o[0], o[1], ux * o[0]]); }
    };
    if (k) { hood(-3 * k, 29 * k, w * 0.98, 19 * k, 1); hood(18.5 * k, 11 * k, w * 0.8, 9.5 * k, 1); hood(-22 * k, 9 * k, w * 0.75, 7.5 * k, -1); for (const s of [-1, 1]) for (const u of [-11, 9]) I.rod(P(u * k, s * (w + 0.3), 6.8), P((u + 5) * k, s * (w + 0.5), 13.5), 0.55, 0xd9a21e, 7); }
    else M.box('plain', X, Z, 7.2, 10.4, 5.5, w * 0.7, 0xc2c8cb, [ux, uz]);
    for (const u of [-h + 3, h - 3]) { I.rod(P(u, 0, 7), P(u, 0, 11.5), 0.12, 0x8a8f92); I.box('plain', ...[P(u, 0, 0)].flatMap(q => [q[0], q[2]]), 11.2, 12, 0.35, 0.35, 0xc8342c); }
  }
  // the gates lie on the bed; the sills' machinery bridges the piers under water: nothing between them but the river
  return [M, I];
}
// Two the city tour passes close by (v1361). The Albert Memorial, 54 m: steps, a podium with a white frieze and a marble group at each
// corner, four clustered piers, a gabled canopy, a spire with gilded angels, and the Prince in gilt under it, facing south (+z)
function albert() {
  const M = mason(), I = mason(), G = 22.2, GRAN = 0x9c948a, MARB = 0xeae6dc, GOLD = 0xd9a92e, LEAD = 0x5d6a72, PINK = 0xa77d70, BLUE = 0x3f5f86;
  for (let i = 0; i < 7; i++) M.box('stone', 0, 0, G - 2, G + 0.5 + i * 0.5, 17 - i * 1.15, 17 - i * 1.15, i % 2 ? 0xb3aca0 : GRAN);
  M.box('plain', 0, 0, G + 3.5, G + 7.2, 6.4, 6.4, MARB); M.box('plain', 0, 0, G + 7.2, G + 7.7, 6.8, 6.8, GRAN);
  for (let j = 0; j < 11; j++) for (const s of [-1, 1]) { const u = -5.6 + j * 1.12; M.turn('plain', u, 6.5 * s, [[0.3, G + 3.9], [0.36, G + 5.4], [0.2, G + 6.1], [0, G + 6.6]], 5, 0xf4f1e8); M.turn('plain', 6.5 * s, u, [[0.3, G + 3.9], [0.36, G + 5.4], [0.2, G + 6.1], [0, G + 6.6]], 5, 0xf4f1e8); }   // (the frieze's figures)
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    M.box('plain', 7.6 * x, 7.6 * z, G + 3.4, G + 5.2, 1.3, 1.3, MARB); M.turn('plain', 7.6 * x, 7.6 * z, [[1.2, G + 5.2], [1.4, G + 6.4], [0.7, G + 7.8], [0, G + 8.6]], 7, 0xf4f1e8);
    M.box('plain', 16.5 * x, 16.5 * z, G - 1, G + 2.2, 2, 2, GRAN); M.turn('plain', 16.5 * x, 16.5 * z, [[1.7, G + 2.2], [2, G + 4], [1.1, G + 5.6], [0, G + 6.8]], 7, 0xefece2);   // (the four continents)
    for (const [a, b] of [[0, 0], [0.55, 0.55], [-0.55, 0.55], [0.55, -0.55], [-0.55, -0.55]]) M.turn('plain', 5 * x + a, 5 * z + b, [[0.5, G + 7.7], [0.42, G + 8.2], [0.42, G + 17.6], [0.62, G + 18.4]], 7, a ? PINK : GRAN);
    M.box('plain', 5 * x, 5 * z, G + 18.4, G + 23, 1.15, 1.15, 0xd8d0bf); M.turn('plain', 5 * x, 5 * z, [[1.2, G + 23], [0.8, G + 26], [0, G + 31]], 4, LEAD, Math.PI / 4); I.rod([5 * x, G + 31, 5 * z], [5 * x, G + 32.4, 5 * z], 0.1, GOLD);
  }
  // the canopy: a pointed arch, a mosaic over it and a gable edged in gilt on each side, a roof behind
  const n = 8, arc = i => { const q = i / n * 2 - 1; return [3.9 * q, G + 17.6 + 4.8 * (1 - Math.abs(q) ** 1.6)]; }, roofY = u => G + 32.4 - Math.abs(u) * 1.9;
  for (const [c, d] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const P = (u, y, o = 5.6) => [c * o - d * u, y, d * o + c * u], out = [c, 0, d];
    for (let i = 0; i < n; i++) { const a = arc(i), b = arc(i + 1); M.quad('plain', P(...a), P(...b), P(b[0], roofY(b[0])), P(a[0], roofY(a[0])), i % 2 ? BLUE : 0xb79a52, out); M.quad('plain', P(...a), P(...b), P(...b, 4.4), P(...a, 4.4), 0xcfc6b2, [0, -1, 0]); }
    for (const s of [-1, 1]) { M.quad('plain', P(3.9 * s, G + 17.6), P(5 * s, G + 17.6), P(5 * s, roofY(5)), P(3.9 * s, roofY(3.9)), 0xd8d0bf, out); I.rod(P(5.2 * s, roofY(5.2), 5.75), P(0, G + 32.8, 5.75), 0.24, GOLD, 5); M.quad('plain', P(5.2 * s, roofY(5.2)), P(0, G + 32.4), P(0, G + 32.4, 0), P(5.2 * s, roofY(5.2), 5.2), LEAD, [-d * s, 0.7, c * s]); }
    I.rod(P(0, G + 32.4), P(0, G + 34.4), 0.13, GOLD);
  }
  // the spire, in three stages, with gilt angels about it and a cross
  M.turn('plain', 0, 0, [[2.5, G + 29], [2.3, G + 35], [2.6, G + 35.6]], 8, LEAD); M.turn('plain', 0, 0, [[1.9, G + 35.6], [1.5, G + 40.4], [1.8, G + 41]], 8, 0x6b5f45); M.turn('plain', 0, 0, [[1.3, G + 41], [0.7, G + 46.5], [0.22, G + 51.4]], 8, LEAD);
  for (const [r, y, k] of [[2.9, 35.6, 1], [2, 41, 0.8]]) for (let j = 0; j < 8; j++) { const t = j * TAU / 8, x = r * Math.cos(t), z = r * Math.sin(t); M.turn('plain', x, z, [[0.36 * k, G + y], [0.3 * k, G + y + 1.5 * k], [0.17 * k, G + y + 1.8 * k], [0, G + y + 2.2 * k]], 6, GOLD); for (const s of [-1, 1]) I.rod([x, G + y + 1.4 * k, z], [x - Math.sin(t) * 0.55 * s, G + y + 2.7 * k, z + Math.cos(t) * 0.55 * s], 0.1, GOLD); }
  for (const y of [36, 38, 42.5, 44.5, 46.5]) M.turn('plain', 0, 0, [[2.45 - (y - 36) * 0.15, G + y], [2.45 - (y - 36) * 0.15, G + y + 0.35]], 8, GOLD);
  I.rod([0, G + 51, 0], [0, G + 54, 0], 0.16, GOLD); I.rod([-0.8, G + 53, 0], [0.8, G + 53, 0], 0.14, GOLD);
  // the Prince, seated
  M.box('plain', 0, -0.2, G + 7.7, G + 10.4, 1.7, 1.9, GRAN); M.box('plain', 0, -0.7, G + 10.4, G + 12.4, 1.1, 0.9, GOLD); M.box('plain', 0, 0.7, G + 10.9, G + 12.2, 0.8, 0.9, GOLD); M.box('plain', 0, 1.4, G + 10.4, G + 11.4, 0.8, 0.3, GOLD);
  M.turn('plain', 0, -0.5, [[0.95, G + 12.2], [1.05, G + 13.8], [0.45, G + 14.5], [0.42, G + 15.2], [0, G + 15.7]], 8, GOLD);
  return [M, I];
}
// Wellington Arch: one opening, coupled Corinthian columns either side of it, and the Quadriga on top in dark bronze
function wellington() {
  const M = mason(), I = mason(), G = 13.8, ST = 0xe2dccb, BRONZE = 0x3c4238, z0 = -7, z1 = 7;
  M.gate('stone', z0, z1, 11, G - 1.5, G + 14.57, 3, G + 8.09, G + 11.79, ST, 0xcac3b1);
  M.box('stone', 0, 0, G - 1.5, G + 0.06, 3.3, 7, 0x8d887c); M.box('plain', 0, 0, G + 14.57, G + 16.18, 11.4, 7.6, 0xeae5d6); M.box('stone', 0, 0, G + 16.18, G + 20.11, 8.6, 6.2, ST); M.box('plain', 0, 0, G + 20.11, G + 20.69, 9, 6.6, 0xeae5d6);
  for (const s of [-1, 1]) {
    M.box('plain', 0, 8 * s, G + 12.6, G + 14.57, 8.8, 1.1, 0xe8e2d2); for (const x of [-7.8, -5, 5, 7.8]) { M.box('plain', x, 8 * s, G - 1.5, G + 1.85, 0.85, 0.85, 0xd6cfbd); M.turn('plain', x, 8 * s, [[0.62, G + 1.85], [0.56, G + 2.31], [0.5, G + 11.1], [0.75, G + 12.6]], 10, 0xeee9db); }
    for (const x of [-9.6, 9.6]) M.light(x, 7 * s, [0, s], G + 3.47, 1.2, 2.4, 0x35332e, 'square'); M.quad('plain', [-3, G + 5.55, 0.3 * s], [3, G + 5.55, 0.3 * s], [3, G + 0.12, 0.3 * s], [-3, G + 0.12, 0.3 * s], 0x23282a, [0, 0, s]);   // (its iron gates)
  }
  // four horses abreast, the car behind them, and Peace over it with her wings spread
  const T = G + 20.69; M.box('plain', 0, 0.4, T, T + 0.7, 4.4, 4.6, 0x4a4f45);
  for (const [x, k] of [[-3.1, 0.35], [-1.05, 0], [1.05, 0], [3.1, -0.35]]) {
    const y = T + 0.7; I.rod([x, y + 2.3, 0.6], [x - k, y + 2.9, -2], 0.68, BRONZE, 8); I.rod([x - k, y + 2.9, -1.9], [x - k * 1.6, y + 4.6, -3.1], 0.38, BRONZE, 7); I.rod([x - k * 1.6, y + 4.7, -3], [x - k * 1.9, y + 3.9, -4.1], 0.25, BRONZE, 6);
    for (const q of [-0.32, 0.32]) { I.rod([x + q, y + 2.1, 0.5], [x + q, y, 0.9], 0.17, BRONZE, 5); I.rod([x - k + q, y + 2.6, -1.8], [x - k + q, y + (q > 0 ? 1.7 : 1.2), -3], 0.16, BRONZE, 5); I.rod([x - k + q, y + (q > 0 ? 1.7 : 1.2), -3], [x - k + q, y + 0.5, -2.7], 0.13, BRONZE, 5); }
    I.rod([x, y + 2.4, 1], [x, y + 1, 1.7], 0.15, BRONZE, 5);
  }
  M.turn('plain', 0, 3, [[1.2, T + 1.5], [1.35, T + 2.8]], 9, BRONZE); for (const s of [-1, 1]) for (let j = 0; j < 10; j++) { const a = j * TAU / 10, b = a + TAU / 10; I.rod([1.5 * s, T + 1.7 + Math.sin(a), 3 + Math.cos(a)], [1.5 * s, T + 1.7 + Math.sin(b), 3 + Math.cos(b)], 0.12, BRONZE, 4); }
  M.turn('plain', 0, 2.9, [[0.3, T + 2.6], [0.4, T + 3.6], [0.2, T + 4.1], [0.2, T + 4.5], [0, T + 4.7]], 7, BRONZE);
  M.turn('plain', 0, 3.4, [[0.3, T + 4.9], [0.75, T + 5.6], [0.45, T + 7.2], [0.25, T + 8], [0.28, T + 8.5], [0, T + 8.9]], 8, BRONZE); I.rod([0, T + 7.6, 3.3], [-0.5, T + 9.6, 2.5], 0.14, BRONZE, 5);
  for (const s of [-1, 1]) for (let j = 0; j < 5; j++) I.rod([0.3 * s, T + 7.4, 3.6], [(2.5 - j * 0.12) * s, T + 11.6 - j * 0.85, 4.6], 0.26, BRONZE, 4);
  return [M, I];
}
// Trafalgar Square, a green smudge in the satellite's photo: its paving on the ground's own slope, the two fountains, the column's lions
// and Nelson himself. Its outline, the fountains and the column where OpenStreetMap has them; [east, south] of -0.1281, 51.5080
function trafalgar() {
  const M = mason(), I = mason(), U = mason() /* (what's floodlit at night: the column, Nelson, the lions, the fountains) */, lie = (x, z) => 10.43 + x * -0.00601 - z * 0.02896, PAVE = 0xb4aea2, Q = [[-47, 13], [-27, 18], [-2, 25], [44, 37], [54, -5], [52, -22], [43, -28], [28, -38], [8, -42], [-10, -40], [-33, -38], [-38, -25]].map(([x, y]) => [x, -y]), C = [6, 4];
  Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], P = (q, f) => { const x = C[0] + (q[0] - C[0]) * f, z = C[1] + (q[1] - C[1]) * f; return [x, lie(x, z), z]; }; for (let k = 0; k < 5; k++) M.quad('plain', P(a, k / 5), P(b, k / 5), P(b, (k + 1) / 5), P(a, (k + 1) / 5), k === 4 ? 0xa39d92 : (k + i) % 2 ? PAVE : 0xafa99d, [0, 1, 0]); const A = P(a, 1), D = P(b, 1); M.quad('plain', A, D, [D[0], D[1] - 1.5, D[2]], [A[0], A[1] - 1.5, A[2]], 0x9a9488, [a[0] + b[0] - 12, 0, a[1] + b[1] - 8]); });
  // the North Terrace, from the square's wall up to the National Gallery's front, its steps down in the middle
  const S = [[-62, 30], [-47, 14], [-27, 19], [-2, 26], [22, 32], [44, 38], [53, 57]], F = [[-74, 56], [-52, 61.5], [-26, 62.5], [-1, 68.5], [20, 79], [34, 85], [52, 87]], T = (p, f, q) => { const x = p[0] + (q[0] - p[0]) * f, n = p[1] + (q[1] - p[1]) * f; return [x, lie(x, -n) + 0.3, -n]; };
  for (let i = 0; i + 1 < S.length; i++) for (let k = 0; k < 6; k++) M.quad('plain', T(S[i], k / 6, F[i]), T(S[i + 1], k / 6, F[i + 1]), T(S[i + 1], (k + 1) / 6, F[i + 1]), T(S[i], (k + 1) / 6, F[i]), (i + k) % 2 ? 0xb7b2a7 : 0xaeaa9f, [0, 1, 0]);
  for (let i = 1; i < 5; i++) for (const [a, b] of i === 2 ? [[0, 0.62]] : i === 3 ? [[0.3, 1]] : [[0, 1]]) { const p = T(S[i], a, S[i + 1]), q = T(S[i], b, S[i + 1]); I.rod([p[0], p[1] + 0.45, p[2]], [q[0], q[1] + 0.45, q[2]], 0.42, 0xbdb7a9, 4); }   // (its balustrade)
  for (const [x, z] of [[-20.5, 0.5], [28.5, -12.5]]) {   // (the basins, a tazza in the middle of each)
    const y = lie(x, z); M.turn('plain', x, z, [[8.6, y - 0.6], [8.6, y + 0.8], [7.9, y + 0.8], [7.9, y + 0.5]], 16, 0xcbc4b4); M.turn('plain', x, z, [[7.9, y + 0.5], [0, y + 0.52]], 16, 0x4d8f9c);
    M.turn('plain', x, z, [[1.1, y + 0.5], [0.6, y + 1.6], [2.6, y + 2.5], [2.6, y + 2.7], [0.5, y + 2.75], [0.4, y + 3.9], [1.2, y + 4.3], [0, y + 4.4]], 12, 0xd6d0c2); M.turn('plain', x, z, [[0.12, y + 4.3], [0.25, y + 6], [0, y + 7.4]], 6, 0xe6f1f4);
  }
  const nx = 11.8, nz = 27, u = 0.24; for (const a of [1, -1]) for (const b of [1, -1]) {   // (Landseer's lions, one at each corner, looking out)
    const x = nx + (a * 8.6) * Math.cos(u) + b * 8.6 * Math.sin(u), z = nz - (a * 8.6) * Math.sin(u) + b * 8.6 * Math.cos(u), y = lie(x, z); U.box('plain', x, z, y - 0.5, y + 2.4, 3.2, 1.5, 0x9d978b, [Math.cos(u), -Math.sin(u)]);
    const e = (d, h) => [x + a * d * Math.cos(u), y + h, z - a * d * Math.sin(u)]; U.rod(e(-2.4, 3.1), e(1.4, 3.6), 0.75, 0x454a3f, 8); U.rod(e(1.3, 3.6), e(2.1, 4.7), 0.75, 0x454a3f, 7); U.rod(e(1, 2.7), e(3, 2.7), 0.5, 0x454a3f, 6);
  }
  // the column (OpenStreetMap's stages, which were blocks): its steps, the pedestal with bronze reliefs, the fluted shaft, the capital
  const uu = [Math.cos(u), -Math.sin(u)]; for (const [r, a, b] of [[9.3, 8.4, 10.6], [5.4, 10.6, 11.7], [4.7, 11.7, 12.7], [3.4, 12.7, 13.7], [2.6, 13.7, 21], [3.2, 21, 22], [2.3, 22, 23]]) U.box('plain', nx, nz, a, b, r, r, r > 5 ? 0xb1ab9e : 0xc4bdad, uu);
  for (const s of [-1, 1]) { U.box('plain', nx + uu[0] * s * 2.62, nz + uu[1] * s * 2.62, 14.6, 19.8, 0.06, 2.1, 0x3d3a30, uu); U.box('plain', nx - uu[1] * s * 2.62, nz + uu[0] * s * 2.62, 14.6, 19.8, 2.1, 0.06, 0x3d3a30, uu); }
  U.turn('plain', nx, nz, [[2.1, 23], [1.75, 23.8], [1.66, 24.2], [1.62, 34], [1.4, 51.4]], 20, 0xc9c2b2); U.turn('plain', nx, nz, [[1.42, 51.4], [1.6, 52], [2.2, 53.4], [2.5, 53.9]], 12, 0x5a5747); U.box('plain', nx, nz, 53.9, 54.5, 2.3, 2.3, 0xb7b0a0, uu); U.turn('plain', nx, nz, [[1.3, 54.5], [1.2, 55], [0, 55]], 12, 0xb7b0a0);
  U.turn('plain', nx, nz, [[0.85, 54.9], [0.95, 56.6], [0.6, 58], [0.75, 59], [0.3, 59.6], [0.42, 60.2], [0, 60.7]], 8, 0xa79f8e); U.box('plain', nx, nz, 60.35, 60.8, 0.85, 0.2, 0xa79f8e, [Math.cos(u), -Math.sin(u)]);   // (in his cocked hat)
  return [M, I, U];
}
export const DOCKS = [
  { name: 'Trafalgar Square', lon: -0.1281, lat: 51.5080, brg: 0, y: 66, make: mk => trafalgar().flatMap((B, i) => B.meshes(i === 2 ? mk.lit : mk.docks)) },
  { name: 'Albert Memorial', lon: -0.1777 + 0.6 / 69290, lat: 51.5025 - 9.2 / 111260, brg: -6.9, y: 80, make: mk => albert().flatMap(B => B.meshes(mk.docks)) },
  { name: 'Wellington Arch', lon: -0.1508 - 1.3 / 69290, lat: 51.5025 + 4 / 111260, brg: 271.6, y: 50, make: mk => wellington().flatMap(B => B.meshes(mk.docks)) },
  { name: 'The O2', lon: 0.0032 + 0.2 / 69290, lat: 51.5030 - 7 / 111260, brg: 0, y: 108, make: mk => o2().flatMap(B => B.meshes(mk.docks)) },
  { name: 'Thames Barrier', lon: MID[0], lat: MID[1], brg: 0, y: 34, make: mk => barrier().flatMap(B => B.meshes(mk.docks)) },
];
