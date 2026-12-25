// Two the river tours name east of Tower Bridge that were plain blocks (v1357): the O2 (the Millennium Dome) and the Thames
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
export const DOCKS = [
  { name: 'The O2', lon: 0.0032 + 0.2 / 69290, lat: 51.5030 - 7 / 111260, brg: 0, y: 108, make: mk => o2().flatMap(B => B.meshes(mk.docks)) },
  { name: 'Thames Barrier', lon: MID[0], lat: MID[1], brg: 0, y: 34, make: mk => barrier().flatMap(B => B.meshes(mk.docks)) },
];
