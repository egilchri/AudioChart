// Boston's next four landmarks (v1363): the Hancock tower (200 Clarendon), Old North Church, the Longfellow Bridge and Fenway Park.
// Outlines are OpenStreetMap's. The Hancock: 790 ft (240.8 m) as published, checked against the USGS's lidar, masts from a photograph.
// Old North: 21 by 15 m and 175 ft (53.3 m) as published, every stage of the steeple scaled from a photograph taken level with it, the
// church from the Historic American Buildings Survey's. The Longfellow: eleven steel arches between piers placed off the USDA's aerial
// photo, the four towers' tops off the lidar, the rest scaled from photographs, her colours as restored in 2018. Fenway: every height off the USGS's 2021 lidar (field,
// roofs, decks, boards, light towers), its plan from OpenStreetMap and the aerial photo; the seats under the decks, which neither can
// see, follow photographs. Windows, colours and ironwork simplified by hand. Not surveyed. Frames as in bostonlandmarks3d.js.
import * as THREE from 'three';
import { kit, rect, grow, walls, area, TAU } from './landmarkkit3d.js';
import { roadY, railY } from './longfellow.js';

// ── the Hancock (Cobb, for I. M. Pei, 1976): a rhomboid of mirror glass, notched down its two short ends
// Mirror glass: the sky or the city by where each pane would reflect, panes and floors ruled on it up close, lit offices at night.
export function glassMaterial() {
  const m = new THREE.MeshLambertMaterial({ color: 0x0c1a22 }), u = { uDark: { value: 0 } };
  m.onBeforeCompile = sh => {
    sh.uniforms.uDark = u.uDark;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWP = (modelMatrix * vec4(position, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDark; varying vec3 vWP; varying vec3 vWN;\nfloat hh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 N = normalize(vWN), V = normalize(vWP - cameraPosition), R = reflect(V, N), T = normalize(cross(vec3(0.0, 1.0, 0.0), N) + vec3(1e-5));
        float f = 0.5 + 0.5 * pow(1.0 - abs(dot(V, N)), 2.0), up = R.y + (vWP.y - 90.0) * 0.0012;
        vec3 sky = mix(vec3(0.42, 0.56, 0.64), vec3(0.09, 0.27, 0.42), smoothstep(0.0, 0.55, up)), city = mix(vec3(0.03, 0.07, 0.085), vec3(0.09, 0.15, 0.17), smoothstep(-0.7, 0.0, up));
        vec3 c = mix(city, sky, smoothstep(-0.10, 0.06, up)) * f;
        vec2 g = vec2(dot(vWP, T) / 1.52, vWP.y / 3.86), w = fwidth(g), l = smoothstep(vec2(0.05), vec2(0.0), min(fract(g), 1.0 - fract(g)) - w * 0.4) * clamp(1.0 - w * 2.2, 0.0, 1.0);
        c *= 1.0 - 0.55 * max(l.x, l.y); c *= 0.96 + 0.08 * hh(floor(g)) * clamp(1.0 - w.y * 2.0, 0.0, 1.0);
        vec2 b = vec2(floor(g.x / 4.0), floor(g.y)); float on = step(0.62, hh(b)) * step(0.3, hh(vec2(b.y, 3.0)));
        totalEmissiveRadiance += c * (1.0 - uDark * 0.93) + uDark * on * vec3(1.0, 0.70, 0.38) * 0.3 * (1.0 - 0.7 * l.x); }`);
  };
  m.userData = { dark: k => { u.uDark.value = k; } }; return m;
}
export function hancock({ tower, low }) {
  const K = kit(), G = (P, y0, y1) => { const s = Math.sign(area(P)); P.forEach((a, i) => { const b = P[(i + 1) % P.length]; K.quad('glass', [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], 0xffffff, [(b[1] - a[1]) * s, 0, -(b[0] - a[0]) * s]); }); };
  const lid = (P, y, c) => { for (const t of THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(...p)), [])) K.tri('plain', ...t.map(i => [P[i][0], y, P[i][1]]), c, [0, 1, 0]); };
  G(tower, -3, 240.8); lid(tower, 239.6, 0x6d7274); G(low, -3, 28); lid(low, 27.6, 0x777b7c);
  for (const [a, b, o] of [[[-49.3, 12.2], [39.4, 12.2], 1], [[-33.2, -19.6], [55.2, -19.6], -1]]) K.wall(a, b, [0, o]).pane(44, 52, 231.6, 234.4, 0x0b1114, 'plain', 0.15);   // (the plant floors' slot near the top)
  K.box(2, -3.5, 239.6, 243.5, 26, 4.5, 0x565c5f); K.box(-20, -3, 239.6, 242.4, 7, 5, 0x6a6f71);
  for (const [x, z, h, r] of [[-26, -5, 259, 0.35], [-22, 0, 254, 0.25], [-3, -4, 262, 0.42], [1, 1, 255, 0.25], [18, -5, 252, 0.25], [27, 0, 256, 0.3], [33, -8, 250, 0.2]]) { K.rod([x, 239.6, z], [x, h, z], r, r * 0.4, 0xd8dadb, 6); for (let i = 1; i < 4; i++) K.rod([x - 0.9, 239.6 + (h - 239.6) * (0.45 + i * 0.13), z], [x + 0.9, 239.6 + (h - 239.6) * (0.45 + i * 0.13), z], 0.12, 0.12, 0xb9bdbe, 4); K.box(x, z, h, h + 0.7, 0.35, 0.35, 0xd8392c); K.box(x, z, h + 0.1, h + 0.8, 0.4, 0.4, 0xe04030); }
  return K;
}

// ── Old North (Christ Church, 1723; its third steeple, 1955): x toward Salem Street, the tower's end; y 0 the pavement there
export function oldNorth() {
  const K = kit(), BR = 0x8d4a37, W = 0xf1efe8, GL = 0x39444c, SL = 0x74777a, [X0, X1, Z0, Z1] = [-8.9, 11.9, -7.8, 7.4], ZM = -0.2, EV = 12.8, RG = 19.6;
  K.prism(rect(X0, X1, Z0, Z1), -4, EV, BR); K.band(rect(X0, X1, Z0, Z1), EV - 0.5, EV + 0.1, 0.45, W); K.band(rect(X0, X1, Z0, Z1), 6.2, 6.45, 0.08, 0x7d3f2f);
  for (const z of [Z0 - 0.5, Z1 + 0.5]) K.quad('plain', [X0 - 0.3, EV, z], [X1, EV, z], [X1, RG, ZM], [X0 - 0.3, RG, ZM], SL, [0, 1, Math.sign(z)]); for (const x of [X0, X1]) K.tri('plain', [x, EV, Z0], [x, EV, Z1], [x, RG - 0.3, ZM], BR, [x, 0, 0]);
  for (const [z, s] of [[Z0, -1], [Z1, 1]]) { const F = K.wall([X0, z], [X1, z], [0, s]); for (let i = 0; i < 5; i++) { F.frame(2.2 + i * 3.7, 1.35, 1.7, 4.2, W, GL, true); F.frame(2.2 + i * 3.7, 1.35, 7.2, 10.2, W, GL, true); } }
  // the chancel's bowed end, its tall window, the small one in the gable
  { const P = []; for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + i * Math.PI / 10; P.push([X0 + 0.1 + Math.cos(a) * 3, ZM + Math.sin(a) * 3.2]); } K.prism(P, -4, 11, BR); K.prism(grow(P, 0.3), 11, 11.5, W, null); const c = [X0, 13.4, ZM]; for (let i = 0; i < 10; i++) { const a = grow(P, 0.35)[i], b = grow(P, 0.35)[i + 1]; K.tri('plain', [a[0], 11.5, a[1]], [b[0], 11.5, b[1]], c, SL, [-1, 1, 0]); }
    const F = K.wall([X0 - 2.93, ZM - 1.6], [X0 - 2.93, ZM + 1.6], [-1, 0]); F.frame(1.6, 1.8, 3.6, 8.4, W, GL, true); const E = K.wall([X0, Z0], [X0, Z1], [-1, 0]); for (const u of [1.9, 13.3]) { E.frame(u, 1.2, 1.7, 4.2, W, GL, true); E.frame(u, 1.2, 7.2, 10, W, GL, true); } E.frame(7.6, 1.1, 14.2, 15.6, W, GL, true); }
  // the brick tower, seven metres square, to 29 m
  const TX = 13.7, TZ = -0.3, sq = h => rect(TX - h, TX + h, TZ - h, TZ + h), H = 3.55, faces = (h, f) => walls(K, sq(h), 0, f);
  K.prism(sq(H), -4, 29, BR); K.band(sq(H), 13, 13.3, 0.1, 0x7d3f2f); K.band(sq(H), 21.5, 21.8, 0.1, 0x7d3f2f);
  faces(H, (F, a, b) => { F.frame(H, 1.5, 25.1, 27.2, W, 0xdedbd0, true); if (F.P(H, 0, 1)[0] < TX - 3) return; F.frame(H, 1.4, 15.6, 18.2, W, GL, true); F.frame(H, 1.4, 8.2, 11, W, GL, true); });
  { const F = K.wall([TX + H, TZ - H], [TX + H, TZ + H], [1, 0]); F.pane(H, 2.7, -1, 4.4, W, 'white', 0.12); F.pane(H, 1.8, -1, 3.2, 0x6a2c26, 'plain', 0.2); F.pane(H, 1.8, 3.4, 3.5, GL, 'window', 0.2, true); }
  const w = (P, y0, y1, r = null, Q = P) => { const s = Math.sign(area(P)); P.forEach((a, i) => { const j = (i + 1) % P.length, b = P[j]; K.quad('white', [a[0], y0, a[1]], [b[0], y0, b[1]], [Q[j][0], y1, Q[j][1]], [Q[i][0], y1, Q[i][1]], W, [(b[1] - a[1]) * s, 0.01, -(b[0] - a[0]) * s]); }); if (r != null) for (const y of [y1]) K.quad('white', ...Q.map(q => [q[0], y, q[1]]), r, [0, 1, 0]); };
  const urn = (x, z, y, h, r) => K.turn('white', x, z, [[r, y], [r, y + h * 0.16], [r * 0.55, y + h * 0.22], [r * 0.7, y + h * 0.3], [0.05, y + h]], 6, W);
  w(sq(H + 0.12), 29, 29.6); w(sq(H + 0.45), 29.6, 30, W); // cornice, then a balustrade with a pinnacle on each corner
  for (const s of [-1, 1]) for (const t of [-1, 1]) { K.turn('white', TX + s * 3.35, TZ + t * 3.35, [[0.34, 30], [0.34, 31.4], [0.24, 31.5], [0.05, 34.5]], 6, W); K.turn('gold', TX + s * 3.35, TZ + t * 3.35, [[0, 34.35], [0.14, 34.5], [0, 34.7]], 6, 0xe8bf55); }
  for (const s of [-1, 1]) for (const ax of [0, 1]) { const q = u => ax ? [TX + u, TZ + s * 3.35] : [TX + s * 3.35, TZ + u], [a, b] = [q(-3.2), q(3.2)]; K.rod([a[0], 31.1, a[1]], [b[0], 31.1, b[1]], 0.1, 0.1, W, 4, 'white'); for (let i = -7; i <= 7; i++) { const [x, z] = q(i * 0.42); K.rod([x, 30, z], [x, 31.1, z], 0.06, 0.06, W, 4, 'white'); } }
  w(sq(2.55), 30, 32.2, W); w(sq(2.65), 32.2, 32.5, W); w(sq(2.2), 32.5, 35.9);   // the bell chamber, two louvres to a side
  faces(2.2, F => { for (const s of [-1, 1]) { F.pane(2.2 + s * 0.9, 1.1, 32.8, 34.6, 0x8b8a82, 'plain', 0.05, true); for (let i = 0; i < 7; i++) F.pane(2.2 + s * 0.9, 1.0, 32.95 + i * 0.27, 33.05 + i * 0.27, 0xc9c7bd, 'plain', 0.1); } for (const u of [0.16, 2.2, 4.24]) F.pane(u, 0.24, 32.5, 35.7, W, 'white', 0.1); });
  w(sq(2.45), 35.9, 36.15); w(sq(2.75), 36.15, 36.5, W); for (const s of [-1, 1]) for (const t of [-1, 1]) urn(TX + s * 2.4, TZ + t * 2.4, 36.5, 2, 0.2);
  w(sq(1.35), 36.5, 39.4); faces(1.35, F => { F.pane(1.35, 0.95, 36.9, 38.4, GL, 'window', 0.05, true); for (const u of [0.18, 2.52]) F.pane(u, 0.26, 36.5, 39.3, W, 'white', 0.1); });   // the lantern stage, where the two were hung
  w(sq(1.5), 39.3, 39.5); w(sq(1.7), 39.5, 39.8, W); for (const s of [-1, 1]) for (const t of [-1, 1]) urn(TX + s * 1.45, TZ + t * 1.45, 39.8, 1.3, 0.15);
  K.turn('white', TX, TZ, [[1.12, 39.8], [1.05, 40.6], [0.12, 50.4]], 8, W); K.turn('gold', TX, TZ, [[0.1, 50.3], [0.36, 50.7], [0.1, 51.1], [0.07, 53.3], [0, 53.4]], 8, 0xe8bf55);
  K.quad('gold', [TX - 0.9, 52.5, TZ], [TX + 0.9, 52.62, TZ], [TX + 0.9, 52.95, TZ], [TX - 0.9, 53, TZ], 0xe8bf55, [0, 0, 1]);
  return K;
}

// ── the Longfellow (Wheelwright and Jackson, 1907): x from Cambridge to Boston, z to the south, y above the sea
export function longfellow() {
  const K = kit(), STEEL = 0x8b9a8b, POST = 0x36433d, BUFF = 0xa58f5c, IRON = 0x2d2f2e, ST = 0xb7b5ab, ST2 = 0xa3a197, N = -11.4, S = 20.4, TA = 0.9, TB = 8.4;   // (z: her north edge, her south edge, the tracks between)
  const PIERS = [46, 87, 131, 176, 227, 285, 359, 419, 470, 517, 557, 598], big = s => s === 285 || s === 359, half = s => big(s) ? 7.4 : 2.7;
  // the deck in strips: pavement, roadway, the rails' bed, roadway, pavement
  const strip = (z0, z1, y, a, b, col, up = 0) => { const n = Math.ceil((b - a) / 6); for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; K.quad('plain', [p, y(p) + up, z0], [q, y(q) + up, z0], [q, y(q) + up, z1], [p, y(p) + up, z1], col, [0, 1, 0]); } };
  const side = (z, y, lo, hi, a, b, col) => { const n = Math.ceil((b - a) / 6); for (const o of [z]) for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; K.quad('plain', [p, y(p) + lo, o], [q, y(q) + lo, o], [q, y(q) + hi, o], [p, y(p) + hi, o], col, [0, 0, z < 5 ? -1 : 1]); } };
  strip(N, N + 2.9, roadY, 0, 642, 0xa9a69c, 0.18); strip(N + 2.9, TA, roadY, 0, 642, 0x515356); strip(TB, S - 3.2, roadY, 0, 642, 0x515356); strip(S - 3.2, S, roadY, 0, 642, 0xa9a69c, 0.18); strip(TA, TB, railY, 0, 642, 0x4a4138, -0.12);
  for (const z of [N + 4.4, S - 4.9]) strip(z - 0.07, z + 0.07, roadY, 0, 642, 0xe4e2d8, 0.05); for (const c of [-4.2, 13]) for (let s = 6; s < 636; s += 9) strip(c - 0.07, c + 0.07, roadY, s, s + 3, 0xe4e2d8, 0.05);
  strip(N, S, s => roadY(s) - 1.3, 0, 642, POST); for (const z of [N, S]) side(z, roadY, -1.1, 0.3, 0, 642, BUFF);
  for (const z of [TA, TB]) { side(z, railY, -4, 0.2, 520, 642, ST); for (const h of [0.7, 1.35]) for (let s = 0; s < 642; s += 12) K.rod([s, railY(s) + h, z], [Math.min(642, s + 12), railY(Math.min(642, s + 12)) + h, z], 0.05, 0.05, IRON, 4); for (let s = 0; s <= 642; s += 3) K.box(s, z, railY(s), railY(s) + 1.4, 0.05, 0.05, IRON); }
  for (const z of [N, S]) { for (const h of [0.35, 1.25]) for (let s = 0; s < 642; s += 6) K.rod([s, roadY(s) + h, z], [s + 6, roadY(s + 6) + h, z], h > 1 ? 0.09 : 0.06, h > 1 ? 0.09 : 0.06, BUFF, 4); for (let s = 0; s <= 642; s += 1.5) K.box(s, z, roadY(s) + 0.2, roadY(s) + 1.25, s % 6 ? 0.045 : 0.13, 0.05, BUFF); }
  // eleven steel arches, their posts carrying the deck
  for (let i = 0; i + 1 < PIERS.length; i++) {
    const a = PIERS[i] + half(PIERS[i]), b = PIERS[i + 1] - half(PIERS[i + 1]), m = (a + b) / 2, crown = roadY(m) - 1.9, spring = Math.min(crown - 1.6, big(PIERS[i]) || big(PIERS[i + 1]) ? 2.4 : 2), y = s => { const u = (s - m) / (b - a) * 2; return crown - (crown - spring) * u * u; }, n = Math.round((b - a) / 3);
    for (let r = 0; r < 8; r++) {
      const z = N + 0.5 + r * (S - N - 1) / 7, edge = r === 0 || r === 7;
      for (let j = 0; j < n; j++) { const p = a + (b - a) * j / n, q = a + (b - a) * (j + 1) / n, d = 0.55, P = [[p, y(p) - d], [q, y(q) - d], [q, y(q) + d], [p, y(p) + d]]; for (const w of [-0.24, 0.24]) K.quad('plain', ...P.map(([x, h]) => [x, h, z + w]), STEEL, [0, 0, w]); K.quad('plain', [p, y(p) - d, z - 0.3], [q, y(q) - d, z - 0.3], [q, y(q) - d, z + 0.3], [p, y(p) - d, z + 0.3], STEEL, [0, -1, 0]); if (j && (edge || j % 2)) { const h = roadY(p) - 1.3; if (h - y(p) > 0.7) K.box(p, z, y(p), h, 0.17, 0.17, POST); } }
    }
  }
  // the piers: rounded noses up to the deck; the abutments; the two great ones with a ship's prow each side and their towers
  const nose = (s, hw, out, grow_ = 0) => { const P = []; for (const [z, d] of [[N - out + hw, -1], [S + out - hw, 1]]) for (let i = 0; i <= 8; i++) { const a = (d < 0 ? Math.PI : 0) + i * Math.PI / 8; P.push([s + Math.cos(a) * (hw + grow_), z + Math.sin(a) * (hw + grow_)]); } return P; };
  for (const s of PIERS) {
    const top = roadY(s);
    if (!big(s)) {   // (square stone uprights, each on a round domed foot in the water; small lantern-like towers at the two ends)
      const e = s === 46 || s === 598, hw = e ? 3 : 2.3; K.prism(rect(s - hw, s + hw, N - 1.6, S + 1.6), -8, top - 1.3, ST, ST);
      for (const [z, d] of [[N, -1], [S, 1]]) {
        const c = z + d * 0.4, Q = h => rect(s - h, s + h, c - 1.6, c + 1.6); K.prism(Q(hw), top - 1.5, top + 1.2, ST, ST2); K.prism(grow(Q(hw), 0.18), top + 1, top + 1.3, ST2, ST2);
        if (!e) K.turn('plain', s, z + d * 2.4, [[4.3, -8], [4.3, 0.9], [3.9, 1], [3.8, 2.6], [3.3, 3.7], [2.2, 4.7], [0.9, 5.2], [0, 5.3]], 18, ST2);
        else { const O = r => Array.from({ length: 8 }, (_, i) => [s + Math.cos((i + 0.5) * TAU / 8) * r, c + Math.sin((i + 0.5) * TAU / 8) * r]); K.prism(O(1.9), top + 1.2, top + 4.8, ST, ST2, O(1.8)); K.prism(O(2.1), top + 4.8, top + 5.2, ST, ST2); K.turn('plain', s, c, [[1.75, top + 5.2], [1.1, top + 6.2], [0, top + 6.6]], 8, ST2); }
      }
      continue; }
    for (const [z, d] of [[N, -1], [S, 1]]) {
      const Z = v => z + d * v, P = [[s - 8, Z(-0.5)], [s - 7.4, Z(6.5)], [s, Z(13)], [s + 7.4, Z(6.5)], [s + 8, Z(-0.5)]], C = 14.3; K.prism(grow(P, 1), -8, 1.5, ST2, ST2, grow(P, 0.5)); K.prism(grow(P, 0.35), 1.5, C - 1.6, ST, null, P); K.prism(grow(P, 0.3), C - 1.6, C - 1.1, ST2, ST2); K.prism(P, C - 1.1, C, ST, ST2);
      // the carved prow of a Viking ship on the upstream and downstream points, simplified
      for (const e of [-1, 1]) { const at = (u, y) => [s + e * u, y, Z(13.45 - u * 0.86)]; K.quad('plain', at(0, 3.6), at(2.6, 4.3), at(3.2, 7.2), at(0, 6.4), 0xbab3a3, [e, 0, d]); K.quad('plain', at(0, 8), at(1.5, 8.2), at(1.5, 11), at(0, 11.4), 0x8d8676, [e, 0, d]); } K.rod([s, 3.2, Z(13.3)], [s, 12.8, Z(13.4)], 0.5, 0.35, 0xbab3a3, 6);
      const c = Z(4.2), O = r => { const Q = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8; Q.push([s + Math.cos(a) * r, c + Math.sin(a) * r]); } return Q; };
      K.prism(O(3.85), C, C + 1, ST, ST2); K.prism(O(3.6), C + 1, 22.2, ST, null, O(3.35)); K.prism(O(3.75), 22.2, 22.8, ST2, ST2); K.prism(O(3.2), 22.8, 25.3, 0xc2bcae); K.prism(O(3.45), 25.3, 25.7, ST, ST); walls(K, O(3.36), 0, F => { F.pane(F.L / 2, 0.55, 18, 19.8, 0x23262a, 'plain', 0.16); F.pane(F.L / 2, 0.55, 23.4, 24.8, 0x23262a, 'plain', 0.02); });
      K.turn('plain', s, c, [[3.05, 25.7], [2.85, 26.2], [2.1, 26.9], [0.9, 27.35], [0.42, 27.4], [0.42, 27.9], [0.16, 28.1], [0, 28.4]], 16, 0xb8b6ac);
    }
  }
  K.prism(rect(-2, 46, N, S), -3, 4.8, ST); for (const [z] of [[N], [S]]) { side(z, roadY, -9, -1.3, 0, 46, ST); side(z, roadY, -9, -1.3, 598, 642, ST); } 
  for (let s = 24; s < 640; s += 32) if (![285, 359].some(p => Math.abs(p - s) < 9)) for (const [z, d] of [[N + 0.4, 1], [S - 0.4, -1]]) { const y = roadY(s); K.rod([s, y, z], [s, y + 8, z], 0.11, 0.07, 0x2f3331, 5); K.rod([s, y + 8, z], [s, y + 8.3, z + d * 1.6], 0.06, 0.05, 0x2f3331, 4); K.box(s, z + d * 1.7, y + 8.1, y + 8.35, 0.2, 0.4, 0xfff0d0); K.box(s, z + d * 1.7, y + 8.02, y + 8.1, 0.16, 0.34, 0xfff0d0); }
  return K;
}

// ── Fenway Park (1912): x east, z south, y above the sea
export function fenway({ west, press, roof3, roof1, lfdeck, lfdeck2, farm, club, rfbox, stairs, grass, infield }) {
  const K = kit(); K.signs = [];
  const GRN = 0x2f5f4c, DKG = 0x24483b, TEAL = 0x8fc0bc, BRK = 0x8c4b3a, CONC = 0x9a9c97, RED = 0xa8382f, BLU = 0x2c4260, GRS = 0x4c7a3a, DIRT = 0xa8714b, WHITE = 0xf0efe9;
  const lid = (P, y, col, k = 'field') => { for (const t of THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(...p)), [])) K.tri(k, ...t.map(i => [P[i][0], y, P[i][1]]), col, [0, 1, 0]); };
  // the field: the wall's own line, the warning track, the grass, the infield (home plate and the bases off the aerial photograph)
  const F = [[-54.4, -69.5], [-54.4, -50], [-54.4, -31], [-65, -18], [-69, -5], [-68.5, 10], [-68, 25], [-66, 32], [-60, 37], [-54, 39], [-40, 38], [-15, 36], [1, 29.5], [18, 24.5], [39, 23], [54, 17], [60, 12], [61.5, 3]], CF = [[67, -2], [51, -45], [53, -48], [18.4, -67.5], [18.4, -69.5]];
  lid([...F, ...CF], 2.42, DIRT); lid(grass, 2.55, GRS);
  for (let i = 0; i < 9; i++) { const z = -60 + i * 9.6; const P = [[-46, z], [30 + i * 2.2 - (i < 2 ? 14 : 0), z], [30 + i * 2.2 - (i < 2 ? 10 : 0), z + 4.8], [-46, z + 4.8]]; if (z < -4) lid(P, 2.62, 0x5a8a45); }   // (the mower's stripes)
  const H = [-52.4, 24.1], at = (a, b) => [H[0] + a, H[1] - b], mound = at(13.04, 13.04), circle = ([x, z], r, n = 20) => Array.from({ length: n }, (_, i) => [x + Math.cos(i * TAU / n) * r, z + Math.sin(i * TAU / n) * r]);
  { const P = [at(-3, -3), at(29, -3)]; for (let i = 0; i <= 24; i++) { const a = -0.55 + i * (Math.PI / 2 + 1.1) / 24, x = 13.04 + Math.cos(a) * 28.96, y = 13.04 + Math.sin(a) * 28.96; if (x >= -3 && y >= -3) P.push(at(x, y)); } P.push(at(-3, 29)); lid(P, 2.7, DIRT); }
  lid(infield, 2.8, GRS); lid(circle(mound, 2.75), 2.92, DIRT); lid(circle(H, 3.96), 2.88, DIRT); for (const [a, b] of [[27.43, 0], [27.43, 27.43], [0, 27.43], [0, 0]]) lid(rect(...[at(a, b)].flatMap(([x, z]) => [x - 0.3, x + 0.3, z - 0.3, z + 0.3])), 3.0, WHITE);
  lid(rect(H[0] - 0.08, H[0] + 0.08, -69.5, H[1]), 2.96, WHITE); lid([[H[0], H[1] - 0.08], [38.8, 22.82], [38.8, 22.98], [H[0], H[1] + 0.08]], 2.96, WHITE);
  // the stands, by eighteen stations round from the left-field corner: the field wall, the upper deck's front edge, the back
  const C = [[-58.5, -68], [-66.5, -55], [-79, -35], [-85, -22], [-86.5, -5], [-86.5, 10], [-86, 27], [-83, 35], [-75, 46], [-60, 54], [-42, 57], [-15, 55], [3, 51.5], [18, 46], [39, 39], [57, 32.5], [69, 23], [70, 6]], B = [[-74, -73], [-78, -60], [-93, -44], [-101, -26], [-103, -5], [-103, 12], [-104, 31], [-101, 44], [-88, 64], [-62, 72], [-42, 71], [-12, 68], [7, 64], [22, 60], [43, 52], [62, 44], [80, 30], [80, 5]];
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], P3 = ([x, z], y) => [x, y, z], toward = (a, b) => [a[0] - b[0], 0.4, a[1] - b[1]];
  // rows of seats rising from the line A to the line Z, an aisle every eight metres or so
  const stand = (A, Z, y0, y1, n, seat, step = CONC) => { for (let i = 0; i + 1 < A.length; i++) { const L = Math.hypot(A[i + 1][0] - A[i][0], A[i + 1][1] - A[i][1]), nA = Math.max(1, Math.round(L / 8)); for (let r = 0; r < n; r++) { const t = r / n, u = (r + 0.62) / n, v = (r + 1) / n, y = y0 + (y1 - y0) * t, Y = y0 + (y1 - y0) * v, q = (j, w) => mix(A[j], Z[j], w), o = toward(A[i], Z[i]); K.quad('plain', P3(q(i, t), y), P3(q(i + 1, t), y), P3(q(i + 1, u), y + 0.28), P3(q(i, u), y + 0.28), seat, [0, 1, 0]); K.quad('plain', P3(q(i, u), y), P3(q(i + 1, u), y), P3(q(i + 1, v), y), P3(q(i, v), y), step, [0, 1, 0]); K.quad('plain', P3(q(i, v), y), P3(q(i + 1, v), y), P3(q(i + 1, v), Y), P3(q(i, v), Y), step, o); }
      if (L > 6) for (let k = 0; k < nA; k++) { const f = (k + 0.5) / nA, w = 0.55 / Math.max(L, 1), a = mix(A[i], A[i + 1], f - w), b = mix(A[i], A[i + 1], f + w), c = mix(Z[i], Z[i + 1], f + w), d = mix(Z[i], Z[i + 1], f - w); K.quad('plain', P3(a, y0 + 0.5), P3(b, y0 + 0.5), P3(c, y1 + 0.5), P3(d, y1 + 0.5), 0xb6b7b1, [0, 1, 0]); } } };
  const rail = (A, y0, y1, col, inward) => { for (let i = 0; i + 1 < A.length; i++) K.quad('plain', P3(A[i], y0), P3(A[i + 1], y0), P3(A[i + 1], y1), P3(A[i], y1), col, inward(i)); }, inw = i => toward(F[i], C[i]);
  rail(F, 1.5, 3.6, GRN, inw); stand(F, C, 3.1, 6.6, 20, RED); stand(C, B, 6.9, 13, 16, BLU);   // (the boxes; the old blue grandstand under the deck)
  rail(B, 3, 19, DKG, inw);
  const up = [0, 14]; const Cu = C.slice(up[0], up[1] + 1), Bu = B.slice(up[0], up[1] + 1);
  rail(C, 15.4, 18, GRN, inw); rail(C, 16.9, 17.5, 0xdfe5e0, i => inw(i)); for (let i = 0; i + 1 < C.length; i++) K.quad('plain', P3(C[i], 15.4), P3(C[i + 1], 15.4), P3(B[i + 1], 17), P3(B[i], 17), DKG, [0, -1, 0]);
  stand(Cu, Bu, 17.6, 23, 9, RED); stand(C.slice(14), B.slice(14), 17.2, 19.4, 5, RED); rail(Bu, 19, 26.6, GRN, inw);
  for (let i = 1; i < C.length - 1; i++) { const q = mix(C[i], B[i], 0.12); K.rod([q[0], 6, q[1]], [q[0], 16, q[1]], 0.2, 0.2, GRN, 6); if (i < 14) { const s = mix(C[i], B[i], 0.6); K.rod([s[0], 19, s[1]], [s[0], 26.7, s[1]], 0.16, 0.16, GRN, 5); } }
  for (const R of [roof3, roof1]) { K.prism(R, 26.3, 26.9, GRN, TEAL); }
  K.prism(press, 18.4, 31.4, GRN, 0x8e9391); K.prism(grow(press, 0.3), 30.8, 31.6, DKG, 0x8e9391);   // the press box and clubs behind home plate
  walls(K, press, 4, (W, a, b) => { const o = W.P(W.L / 2, 0, 1), c = W.P(W.L / 2, 0, 0), n = [o[0] - c[0], o[2] - c[2]], infield_ = (-20 - c[0]) * n[0] + (0 - c[2]) * n[1] > 0; if (infield_) for (const y of [19.2, 23]) for (let u = 1.2; u < W.L - 0.8; u += 2.1) W.pane(u, 1.8, y, y + 2.7, 0x33464c, 'window'); else for (let u = 3; u < W.L - 2; u += 5) for (const y of [20, 25]) W.pane(u, 2.4, y, y + 2, 0x33464c, 'window'); });
  K.signs.push(['FENWAY PARK', [-76.3, 28.7, 47.3], Math.PI - Math.PI / 4, 9, 1.7, '#efece0', '#2b4a3d']); K.rod([-76.9, 31, 47.8], [-76.9, 41, 47.8], 0.12, 0.07, WHITE, 5); K.quad('plain', [-76.9, 38.9, 47.8], [-73.6, 38.9, 47.2], [-73.6, 40.8, 47.2], [-76.9, 40.8, 47.8], 0xb0262f, [0, 0, 1]); K.quad('plain', [-76.9, 39.8, 47.79], [-75.5, 39.8, 47.53], [-75.5, 40.85, 47.53], [-76.9, 40.85, 47.79], 0x27335f, [0, 0, 1]);
  // outside: the brick front along Jersey Street and round to Van Ness, the concourse roofs, the rooftop garden and the terraces
  const WEST = [...west, [-62, 82], ...B.slice(0, 10).reverse()], SOUTH = [[-62, 82], [-25, 78], [-23, 83], [36, 62], [90, 43], [94, 31], ...B.slice(9, 17).reverse()];
  K.prism(WEST, 0, 15, BRK, 0x85888a); K.prism(SOUTH, 0, 10.8, BRK, 0x85888a); for (const [P, y] of [[WEST, 15], [SOUTH, 10.8]]) walls(K, P, 12, (W, a, b) => { if (B.includes(a) || B.includes(b)) return; const n = Math.round(W.L / 5.4), w = W.L / n; W.pane(W.L / 2, W.L, y - 0.9, y - 0.3, 0xcfc4ac, 'plain', 0.16); for (let i = 0; i < n; i++) { const u = (i + 0.5) * w; W.pane(u, 2.6, 2.6, 5, 0x2f6b50, 'plain', 0.14, true); W.frame(u, 2.8, 7.2, 9.6, 0xcfc4ac, 0x39444c); if (y > 12) W.frame(u, 2.8, 11, 13.2, 0xcfc4ac, 0x39444c); } });
  K.prism(club, 15, 17.4, GRN, 0x5d8a4d); K.prism(farm, 15, 19.4, GRN, 0x7b7f7a); K.prism(lfdeck, 15, 22.6, GRN, 0x8d9490); K.prism(lfdeck2, 13, 20.8, GRN, 0x8d9490); K.prism(stairs, 1, 24, BRK, 0x85888a); K.prism(rect(-61, -53.8, 81.6, 90.3), 1, 33.2, 0x5b4038, 0x6d7072);
  for (let i = 0; i < 11; i++) { const z = -18 + i * 3.4, x0 = -127 + Math.abs(i - 0) * 1.1; K.box((x0 - 110) / 2, z, 19.4, 20.1, (-110 - x0) / 2 - 1, 0.8, 0x5c8a45); }   // (the beds of the garden on the roof)
  K.signs.push(['FENWAY PARK', [-129.2, 13.6, -14.2], -Math.PI / 2 - 0.36, 12, 2, '#cfc4ac', '#8c3a2e']);
  K.prism([[80, 30], [80, 5], [82, -4], [99, -10], [105, 7], [94, 31]], 1, 17.4, GRN, 0x8d9490); K.prism([[61.5, 3], [67, -2], [72.5, -5], [82, -4], [80, 5], [70, 6]], 1, 4.2, GRN, 0x8d9490); K.prism(rfbox, 17.4, 22.8, GRN, 0x9aa09d); walls(K, rfbox, 6, W => { for (let u = 1.5; u < W.L - 1; u += 2.6) W.pane(u, 2, 19, 21.4, 0x33464c); });
  // the Green Monster: 37 ft 2 in, its hand-worked scoreboard, the seats on top of it since 2003
  const MT = 13.6, M0 = -54.4, M1 = 18.4; K.prism(rect(M0 - 3, M1 + 3.5, -78, -69.6), 0, MT, 0x2c6650, DKG); const MW = K.wall([M0, -69.6], [M1, -69.6], [0, 1]); MW.pane(36.4, 72.4, 2.4, MT, 0x2c6650, 'plain', 0.05);
  MW.pane(24, 34, 3, 7.4, 0x234f3f, 'plain', 0.12); for (const [u, w] of [[9.6, 3.4], [13.2, 2.2]]) for (const y of [5.6, 4.2]) MW.pane(u, w, y, y + 0.8, 0x12261f, 'plain', 0.18); for (let i = 0; i < 12; i++) for (const y of [5.6, 4.2]) MW.pane(16.6 + i * 1.5, 1, y, y + 0.8, i % 3 ? 0x12261f : 0xd9d6c4, 'plain', 0.18); for (let i = 1; i < 12; i++) MW.pane(i * 6.07, 0.09, 2.4, MT, DKG, 'plain', 0.09);
  stand([[M0, -70.2], [-18, -70.2], [M1, -70.2]], [[M0, -77.6], [-18, -77.6], [M1, -77.6]], MT + 0.2, 17.6, 4, RED); for (const s of [[[M0, -78], [M1, -78]]]) rail(s, MT, 18.7, GRN, () => [0, 0, -1]); rail([[M0, -69.9], [M1, -69.9]], MT, MT + 1.1, GRN, () => [0, 0, 1]);
  for (let x = M0 + 3; x < M1; x += 8) for (const z of [-79.6]) { K.rod([x, 1.5, -78], [x, 13, -81], 0.2, 0.2, GRN, 4); K.rod([x, 13, -81], [x, 14, -78], 0.18, 0.18, GRN, 4); }
  // the bleachers, the bullpens before them, and the boards behind
  const b1 = [[20, -68.3], [36, -58], [53, -47.6], [57.5, -46]], e1 = [[34, -73.8], [58, -73], [76, -66], [88, -50]], b2 = [[57.5, -46], [65, -26], [72.5, -5]], e2 = [[88, -50], [95, -31], [102, -14]], BL = 0x3c5a4c;
  stand(b1, e1, 7.4, 14, 20, BL, 0x7f8681); stand(b2, e2, 5.6, 14, 24, BL, 0x7f8681); rail(b1, 1.5, 7.9, GRN, () => [-1, 0, 1]); rail(b2, 1.5, 6.1, GRN, () => [-1, 0, 0.2]); for (const E of [e1, e2]) rail(E, 1, 15.2, GRN, () => [1, 0, -1]); K.quad('plain', P3([72.5, -5], 1), P3([102, -14], 1), P3([102, -14], 14.4), P3([72.5, -5], 6), GRN, [0.3, 0, 1]); K.quad('plain', P3([20, -68.3], 1), P3([34, -73.8], 1), P3([34, -73.8], 14.4), P3([20, -68.3], 7.8), GRN, [-0.3, 0, -1]);
  rail([[18.4, -67.5], [53, -48], [51, -45], [67, -2], [61.5, 3]], 1.5, 4, GRN, () => [-1, 0, 0.6]); lid([[52.2, -44.6], [57, -45.6], [72, -5], [67.6, -2.6]], 2.7, GRS); K.quad('plain', P3([59.6, -23.5], 2.4), P3([65, -25.5], 2.4), P3([65, -25.5], 4.4), P3([59.6, -23.5], 4.4), GRN, [0, 0, 1]);
  const board = (a, b, y0, y1, scr) => { const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d), n = [-d[1] / L, d[0] / L], s = n[0] * (-20 - a[0]) + n[1] * (0 - a[1]) > 0 ? 1 : -1, o = [n[0] * s, n[1] * s], P = [a, b, [b[0] - o[0] * 1.2, b[1] - o[1] * 1.2], [a[0] - o[0] * 1.2, a[1] - o[1] * 1.2]]; K.prism(P, y0, y1, GRN, DKG); const W = K.wall(a, b, o); W.pane(L / 2, L - 1.2, y0 + scr[0], y1 - scr[1], 0x12181c, 'plain', 0.1); for (const u of [0.08, 0.36, 0.64, 0.92]) { const q = mix(a, b, u); K.rod([q[0] - o[0] * 0.8, 2, q[1] - o[1] * 0.8], [q[0] - o[0] * 0.8, y0, q[1] - o[1] * 0.8], 0.28, 0.28, GRN, 5); } };
  board([65, -71.8], [87.5, -59], 17, 38.6, [1, 5.4]); board([24, -71.6], [56, -71.6], 15.2, 24.6, [0.6, 0.6]); board([92.6, -45], [102.5, -18], 15.5, 25, [0.6, 0.6]);
  // the light towers: steel lattices to the lidar's own tops, their banks of lamps turned to the infield
  for (const [x, z, y0, y1] of [[-77.2, -51.7, 20, 43.4], [-35.4, 68.5, 26.5, 41.7], [87.4, -2.8, 17, 42.9], [-97.9, 9, 26.5, 41.7], [9.5, -72.2, 13, 45], [25.7, 56.3, 17, 43.5], [-38.6, -72.2, 13, 41.6]]) {
    const a = Math.atan2(0 - z, -20 - x), c = Math.cos(a), s = Math.sin(a), Q = (u, v, y) => [x - s * u + c * v, y, z + c * u + s * v], w = 1.15, top = y1 - 4.6;
    for (const u of [-w, w]) for (const v of [-w, w]) K.rod(Q(u, v, y0), Q(u * 0.8, v * 0.8, top + 1), 0.13, 0.11, 0xc9ccca, 4); const n = Math.round((top - y0) / 2.4); for (let i = 0; i < n; i++) { const p = y0 + (top - y0) * i / n, q = y0 + (top - y0) * (i + 1) / n, f = i % 2 ? 1 : -1; for (const v of [-w, w]) { K.rod(Q(-w * f, v, p), Q(w * f, v, q), 0.07, 0.07, 0xc9ccca, 3); K.rod(Q(v, -w * f, p), Q(v, w * f, q), 0.07, 0.07, 0xc9ccca, 3); } }
    for (let r = 0; r < 5; r++) { const y = top + 0.3 + r * 0.95; K.rod(Q(-5.6, 0.9, y - 0.3), Q(5.6, 0.9, y - 0.3), 0.09, 0.09, 0xc9ccca, 4); for (let i = 0; i < 12; i++) { const u = -5.2 + i * 0.945, h = 0.34; K.quad('lamp', Q(u - h, 1.25, y - 0.24), Q(u + h, 1.25, y - 0.24), Q(u + h, 1.05, y + 0.4), Q(u - h, 1.05, y + 0.4), 0xf4f4ee, [c, -0.3, s]); K.quad('plain', Q(u - h, 1.2, y - 0.24), Q(u + h, 1.2, y - 0.24), Q(u + h, 0.95, y + 0.4), Q(u - h, 0.95, y + 0.4), 0x9ea19e, [-c, 0.3, -s]); } } for (const u of [-5.5, 0, 5.5]) K.rod(Q(u, 0.9, top - 0.2), Q(u, 0.9, y1), 0.1, 0.1, 0xc9ccca, 4);
  }
  K.rod([38.8, 2.4, 22.9], [38.8, 13, 22.9], 0.14, 0.14, 0xf0c52c, 6); K.rod([M0 + 1.9, 2.4, -69.3], [M0 + 1.9, 26, -69.3], 0.14, 0.14, 0xf0c52c, 6);   // Pesky's Pole, and Fisk's
  return K;
}
