// San Francisco's shore, as the helicopter's tours pass it (tours3d.js): the Golden Gate's and the Bay Bridge's towers, Oracle
// Park, the Palace of Fine Arts, Sutro Tower, the Cliff House, and Alcatraz's lighthouse and water tower. The ballpark had been
// its photo laid flat, the Palace a few blocks, Sutro Tower nothing at all, and the bridges' towers plain posts. Outlines are
// OpenStreetMap's; heights the published ones; the parts' shapes and colours are drawn by hand and simplified, not surveyed.
// One of sflandmarks3d.js's lists (its kit and its lamps): each { name, lon, lat, out, g, y, make }. With out: 180 a model's x is
// metres east and its z metres south; a bridge tower's z runs along its deck. design/sf/tag_landmarks.py takes the plain blocks out.
const TAU = Math.PI * 2;
const ROOFS = [[[-1.2,-104.0],[-0.6,-101.3],[-3.5,-100.8],[-4.1,-103.5],[-7.0,-102.9],[-8.1,-108.3],[-4.5,-109.0],[-5.2,-112.1],[0.1,-113.1],[1.2,-107.5],[-1.2,-107.0],[-0.6,-104.1]],[[30.7,94.6],[31.2,97.4],[31.5,97.4],[32.0,100.6],[34.2,100.3],[35.0,105.6],[30.5,106.2],[30.1,103.1],[25.8,103.7],[25.1,98.3],[28.1,97.8],[27.7,95.0]],[[-23.0,31.4],[-23.0,31.6],[-22.0,31.1],[-19.8,35.4],[-21.3,36.1],[-18.2,41.3],[-15.0,45.7],[-11.8,49.7],[-10.6,48.6],[-7.5,52.1],[-8.7,53.2],[-6.0,56.1],[-1.1,60.9],[3.6,64.5],[4.5,63.2],[8.4,66.0],[7.5,67.2],[12.5,70.2],[19.2,72.6],[22.4,73.2],[22.6,71.9],[25.2,72.2],[24.7,69.7],[29.3,69.2],[29.8,71.8],[37.8,70.5],[37.3,67.8],[41.8,67.1],[42.3,69.9],[45.5,69.3],[46.5,74.8],[43.7,75.3],[47.3,94.9],[50.4,94.3],[51.4,99.5],[47.1,100.3],[47.7,103.7],[43.0,104.4],[42.3,99.1],[44.5,98.7],[44.0,95.6],[44.4,95.5],[40.6,75.9],[40.3,75.9],[39.9,73.7],[38.3,73.9],[38.3,73.5],[30.3,74.8],[30.5,75.5],[28.8,75.5],[29.2,78.0],[28.7,78.0],[29.0,80.8],[26.0,81.1],[25.7,78.0],[21.9,78.0],[22.1,76.1],[18.8,75.5],[14.2,74.1],[9.5,72.0],[5.6,69.8],[4.6,71.3],[0.7,68.5],[1.8,67.0],[-3.9,62.4],[-9.2,57.1],[-11.0,55.2],[-12.3,56.4],[-15.4,52.9],[-14.1,51.7],[-16.9,48.3],[-20.5,43.3],[-24.0,37.5],[-25.6,38.3],[-27.7,34.1],[-26.8,33.6],[-27.3,33.3],[-27.7,32.8],[-28.1,32.3],[-28.3,31.7],[-28.4,31.1],[-28.3,30.5],[-28.1,29.9],[-27.7,29.3],[-27.3,28.9],[-26.7,28.6],[-26.1,28.4],[-25.5,28.4],[-24.9,28.5],[-24.3,28.7],[-23.8,29.1],[-23.4,29.6],[-23.1,30.2],[-23.0,30.8]],[[13.2,-112.0],[17.4,-112.3],[18.1,-107.0],[15.2,-106.6],[17.8,-87.0],[20.5,-87.4],[21.2,-82.1],[18.2,-81.7],[18.8,-78.2],[14.0,-77.5],[13.5,-80.8],[5.6,-79.5],[6.1,-76.4],[1.6,-75.8],[0.9,-78.2],[-1.2,-77.2],[-1.9,-78.7],[-3.4,-77.8],[-8.3,-74.5],[-13.5,-69.4],[-14.5,-68.0],[-12.7,-66.5],[-14.5,-64.1],[-15.7,-62.6],[-17.4,-64.0],[-19.4,-61.3],[-23.6,-53.5],[-25.3,-49.6],[-23.4,-48.7],[-25.3,-44.5],[-27.1,-45.3],[-27.9,-43.2],[-30.7,-34.2],[-31.8,-29.2],[-29.9,-28.8],[-30.7,-24.0],[-31.8,-24.2],[-31.8,-24.0],[-31.8,-23.3],[-31.9,-22.7],[-32.2,-22.2],[-32.6,-21.7],[-33.1,-21.3],[-33.7,-21.0],[-34.3,-20.9],[-34.9,-21.0],[-35.5,-21.1],[-36.1,-21.5],[-36.5,-21.9],[-36.9,-22.4],[-37.1,-23.0],[-37.2,-23.6],[-37.1,-24.3],[-36.9,-24.9],[-36.8,-25.1],[-37.4,-25.2],[-36.6,-30.0],[-34.9,-29.7],[-33.8,-34.9],[-31.9,-41.4],[-29.9,-46.6],[-31.5,-47.3],[-29.6,-51.5],[-28.2,-50.9],[-25.7,-56.3],[-21.9,-62.7],[-19.7,-65.8],[-21.1,-66.9],[-18.0,-70.8],[-16.8,-69.8],[-16.4,-70.4],[-12.9,-74.5],[-8.3,-78.1],[-3.3,-81.5],[-4.0,-82.7],[-0.4,-84.2],[-0.9,-87.2],[2.0,-87.7],[2.5,-84.5],[3.1,-84.6],[3.5,-82.4],[5.1,-82.8],[5.2,-82.5],[13.0,-83.8],[13.0,-84.0],[14.6,-84.1],[14.4,-86.5],[14.8,-86.5],[12.1,-106.2],[12.0,-106.2],[11.4,-109.4],[9.2,-109.1],[8.1,-114.4],[12.5,-115.0]]];   // the Palace's colonnades, metres east and south of its rotunda
const CLIFF = [[4.3,-9.8],[3.7,-7.7],[2.9,-5.7],[5.5,-0.1],[6.1,1.3],[10.4,-0.7],[21.7,23.6],[24.8,22.1],[27.8,28.7],[15.9,34.2],[12.8,27.6],[1.6,32.8],[-0.8,27.7],[-6.8,30.5],[-8.1,27.4],[-9.4,24.0],[-10.4,20.7],[-11.2,17.1],[-12.0,13.4],[-12.5,9.7],[-12.9,5.6],[-12.9,1.9],[-12.6,-1.6],[-11.9,-1.9],[-16.9,-12.9],[-7.0,-17.4],[-7.1,-33.6],[-4.9,-32.5],[-2.8,-30.9],[-0.8,-29.2],[1.0,-27.1],[2.4,-25.0],[3.7,-22.3],[4.5,-19.6],[4.9,-17.1],[4.9,-14.5],[4.7,-12.3]];

// (a shade more orange than International Orange: the page's film-like tone mapping reddens it)
// ── the Golden Gate's towers (1937): 227 m, each leg stepping in as it rises, four fluted struts over the road, crossed braces under it
const ORANGE = 0xe8704c, ORANGE2 = 0xd05f3e, STEEL = 0xb4bcc0, STEEL2 = 0x9aa3a8;
function gate(kit, pier) {
  const K = kit(), C = 13.5, ROAD = 70, S = [[8, ROAD - 10, 10, 16.2], [ROAD - 10, 113, 8.6, 13.6], [113, 152, 7.6, 11.6], [152, 188, 6.6, 9.8], [188, 224, 5.6, 8.2]];   // [from, to, across, along]
  for (const s of [-1, 1]) {
    for (const [y0, y1, w, d] of S) {
      K.box('plain', s * C, 0, y0, y1, w / 2, d / 2, ORANGE);
      for (const e of [-1, 1]) { K.box('plain', s * C, e * (d / 2 + 0.35), y0, y1 - 2.5, w * 0.3, 0.35, ORANGE); K.box('plain', s * C + e * (w / 2 + 0.3), 0, y0, y1 - 2.5, 0.3, d * 0.28, ORANGE); }   // (the cells' stepped faces)
    }
    K.box('plain', s * C, 0, 224, 227, 2.1, 4.6, ORANGE2); K.box('lamp', s * C, 0, 227, 229.2, 0.7, 0.7, 0xff5a3c);   // (the saddles, and the red lamps on them)
  }
  // the struts: deep at the bottom one, each face fluted, with a stepped bracket at either end
  [[104, 113, 8.6], [143.5, 152, 7.6], [180.5, 188, 6.6], [215, 224, 5.6]].forEach(([y0, y1, w], i) => {
    const h = C - w / 2, d = [5, 4.4, 3.8, 3.4][i];
    K.box('plain', 0, 0, y0, y1, h, d / 2, ORANGE); K.box('plain', 0, 0, y1 - 1, y1 + 0.5, h, d / 2 + 0.5, ORANGE2); K.box('plain', 0, 0, y0 - 0.4, y0 + 0.7, h, d / 2 + 0.4, ORANGE2);
    for (let q = -3; q <= 3; q++) for (const e of [-1, 1]) K.box('plain', q * h / 3.6, e * (d / 2 + 0.25), y0 + 1.2, y1 - 1.6, 0.55, 0.25, ORANGE2);
    for (const s of [-1, 1]) for (let q = 0; q < 4; q++) K.box('plain', s * (h - 0.7 - q * 0.8), 0, y0 - 7 + q * 1.8, y0, 0.45 + 0.3 * (3 - q) / 3, d * 0.42, ORANGE);
  });
  for (const [a, b] of [[14, 37], [37, ROAD - 11]]) for (const e of [-5, 5]) { K.beam('plain', [-C + 5, a, e], [C - 5, b, e], 1.1, ORANGE); K.beam('plain', [C - 5, a, e], [-C + 5, b, e], 1.1, ORANGE); K.beam('plain', [-C + 4, b, e], [C - 4, b, e], 1.2, ORANGE); }
  K.box('plain', 0, 0, -8, 8, 24, 13, 0xa9a59b); K.box('plain', 0, 0, 8, 10, 21, 11, 0xbab6ab);
  if (pier) { const n = 40; for (let i = 0; i < n; i++) { const P = (a, r) => [Math.cos(a) * 46 * r, Math.sin(a) * 25 * r], a = i * TAU / n, b = a + TAU / n, [x0, z0] = P(a, 1), [x1, z1] = P(b, 1), [u0, w0] = P(a, 0.86), [u1, w1] = P(b, 0.86), o = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];   // (the south tower's fender)
    K.quad('plain', [x0, -8, z0], [x1, -8, z1], [x1, 4.6, z1], [x0, 4.6, z0], 0x9f9b91, o); K.quad('plain', [u0, -8, w0], [u1, -8, w1], [u1, 4.6, w1], [u0, 4.6, w0], 0x8f8b82, [-o[0], 0, -o[2]]); K.quad('plain', [x0, 4.6, z0], [x1, 4.6, z1], [u1, 4.6, w1], [u0, 4.6, w0], 0xb5b1a6, [0, 1, 0]); } }
  return K;
}
// ── the Bay Bridge's west towers (1936): 158 m, two slim legs braced with crosses from the water to the top
function bay(kit) {
  const K = kit(), C = 11, X = (a, b) => { for (const e of [-2.4, 2.4]) { K.beam('plain', [-C + 2, a, e], [C - 2, b, e], 0.8, STEEL); K.beam('plain', [C - 2, a, e], [-C + 2, b, e], 0.8, STEEL); } K.box('plain', 0, 0, b - 1.1, b + 1.1, C - 2, 2.6, STEEL2); };
  for (const s of [-1, 1]) { K.box('plain', s * C, 0, 6, 82, 2.5, 4.2, STEEL); K.box('plain', s * C, 0, 82, 155, 2.1, 3.5, STEEL); K.box('plain', s * C, 0, 155, 158, 2.6, 4.2, STEEL2); for (const e of [-1, 1]) K.box('plain', s * C, e * 3.7, 8, 153, 1.1, 0.25, STEEL2); K.box('lamp', s * C, 0, 158, 160, 0.6, 0.6, 0xff5a3c); }
  X(10, 34); X(34, 58); X(82, 106); X(106, 130); X(130, 152);
  K.box('plain', 0, 0, -8, 6, 18, 11, 0xa9a59b);
  return K;
}

// ── Oracle Park (2000): the seating swept round the field's own outline, from the right-field corner round home plate to left
const BRICK = 0x9a5440, BRICK2 = 0x7e4333, SEAT = 0x355244, SEAT2 = 0x2b4539, CONC = 0xb9b5ab, GREEN = 0x24483c;
function ballpark(kit) {
  const K = kit();
  // [x, z of the front row, x, z of the back wall]: the field's edge from OpenStreetMap, the back from its outline and the photo
  const ring = [[44, 57, 32, 70], [22, 53, 5, 78], [0, 38, -26, 74], [-22, 23, -52, 52], [-31, 13, -69, 32], [-34, 5, -77, 11], [-32, -2, -73, -12], [-26, -8, -60, -37], [-7, -24, -36, -63], [16, -42, -8, -86], [34, -57, 14, -104], [41, -62, 36, -108], [46, -65, 60, -92]];
  const P = (r, t, y) => [r[0] + (r[2] - r[0]) * t, y, r[1] + (r[3] - r[1]) * t], R = []; for (let i = 0; i + 1 < ring.length; i++) for (let q = 0; q < 4; q++) R.push(ring[i].map((v, j) => v + (ring[i + 1][j] - v) * q / 4)); R.push(ring.at(-1));
  const band = (t0, y0, t1, y1, col, col2 = col, up = 1) => { for (let i = 0; i + 1 < R.length; i++) { const a = R[i], b = R[i + 1]; K.quad('plain', P(a, t0, y0), P(b, t0, y0), P(b, t1, y1), P(a, t1, y1), i % 3 ? col : col2, up ? [0, up, 0] : [a[2] - a[0], 0, a[3] - a[1]]); } };
  const wall = (t, y0, y1, col, s) => { for (let i = 0; i + 1 < R.length; i++) { const a = R[i], b = R[i + 1], o = [(a[2] - a[0]) * s, 0, (a[3] - a[1]) * s]; K.quad('plain', P(a, t, y0), P(b, t, y0), P(b, t, y1), P(a, t, y1), col, o); } };
  wall(0, 0, 1.4, GREEN, -1); for (let i = 0; i < 6; i++) band(i * 0.085, 1.4 + i * 1.35, (i + 1) * 0.085, 2.4 + i * 1.35, SEAT, SEAT2), wall((i + 1) * 0.085, 2.4 + i * 1.35, 2.75 + i * 1.35, CONC, -1);   // the lower deck
  wall(0.52, 9.5, 12.6, 0x3a3f42, -1); wall(0.47, 12.6, 14, CONC, -1); band(0.47, 14, 0.62, 18, SEAT, SEAT2); wall(0.62, 18, 21, 0x46525a, -1); band(0.47, 12.6, 0.62, 12.6, 0x8f8b82, 0x8f8b82, -1);   // the club deck and the suites behind it
  wall(0.56, 20.6, 22, CONC, -1); band(0.56, 20.6, 0.95, 20.6, 0x8f8b82, 0x8f8b82, -1); for (let i = 0; i < 6; i++) band(0.56 + i * 0.065, 22 + i * 2.5, 0.56 + (i + 1) * 0.065, 23.9 + i * 2.5, SEAT, SEAT2), wall(0.56 + (i + 1) * 0.065, 23.9 + i * 2.5, 24.5 + i * 2.5, CONC, -1);   // the upper deck
  wall(0.95, 36.4, 39, GREEN, -1); band(0.9, 40.2, 1.03, 41, 0xdfe2df); band(0.9, 40.1, 1.03, 40.9, 0x6d7470, 0x6d7470, -1);   // its rim and its roof
  wall(1, 0, 24, BRICK, 1); wall(1.004, 7.6, 8.4, 0xd8cfbd, 1); wall(1.004, 15.6, 16.4, 0xd8cfbd, 1); wall(1.012, 23.4, 24.6, 0xd8cfbd, 1); wall(0.97, 24.6, 39.6, GREEN, 1); band(0.95, 24.5, 1, 24.5, CONC);
  for (let i = 0; i + 1 < R.length; i++) { const a = R[i], b = R[i + 1], L = Math.hypot(b[2] - a[2], b[3] - a[3]), n = Math.max(1, Math.round(L / 5)), o = [a[2] - a[0], 0, a[3] - a[1]];   // its brick front's windows
    for (let j = 0; j < n; j++) for (const [y0, y1] of [[1, 6.4], [9.4, 14.2], [17.4, 22]]) { const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t], u = at((j + 0.22) / n), v = at((j + 0.78) / n); K.quad('glass', P(u, 1.008, y0), P(v, 1.008, y0), P(v, 1.008, y1), P(u, 1.008, y1), 0x55666c, o); } }
  for (const r of [R[0], R.at(-1)]) { K.quad('plain', P(r, 0, 0), P(r, 1, 0), P(r, 1, 24), P(r, 0, 2), BRICK, [r[0], 0, r[1]]); K.tri('plain', P(r, 0.55, 20), P(r, 1, 20), P(r, 1, 39), GREEN, [r[0], 0, r[1]]); }
  // the bleachers past center field, and the walk along McCovey Cove behind its arcade
  const row = (a, b, dx, dz, n, y0) => { for (let i = 0; i < n; i++) { const f = t => [[a[0] + dx * t, a[1] + dz * t], [b[0] + dx * t, b[1] + dz * t]], [p, q] = f(i / n), [r, s] = f((i + 1) / n), y = y0 + i * 1.1; K.quad('plain', [p[0], y, p[1]], [q[0], y, q[1]], [s[0], y + 0.8, s[1]], [r[0], y + 0.8, r[1]], i % 4 ? SEAT : SEAT2, [0, 1, 0]); K.quad('plain', [r[0], y + 0.8, r[1]], [s[0], y + 0.8, s[1]], [s[0], y + 1.1, s[1]], [r[0], y + 1.1, r[1]], CONC, [-dx, 0, -dz]); if (!i) K.quad('plain', [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], y, q[1]], [p[0], y, p[1]], GREEN, [-dx, 0, -dz]); if (i === n - 1) K.quad('plain', [r[0], 0, r[1]], [s[0], 0, s[1]], [s[0], y + 1.6, s[1]], [r[0], y + 1.6, r[1]], BRICK, [dx, 0, dz]); } };
  row([50, -62], [90, -25], 22, -22, 9, 2.4);
  K.beam('plain', [50, 0, 61], [94, 0, 39], 0.1, BRICK); { const a = [49, 62], b = [95, 40], n = 9, dx = (b[0] - a[0]) / n, dz = (b[1] - a[1]) / n, t = Math.atan2(-dz, dx); for (let i = 0; i < n; i++) { const x = a[0] + dx * (i + 0.5), z = a[1] + dz * (i + 0.5); K.box('plain', x, z, 5.6, 7.6, 2.56, 0.6, BRICK, t); K.box('plain', x - dx * 0.42, z - dz * 0.42, 0, 5.6, 0.55, 0.6, BRICK, t); K.box('plain', x, z, 7.6, 8, 2.56, 0.9, 0xd8cfbd, t); K.box('plain', x, z, 0, 2.4, 2.56, 0.3, GREEN, t); } }
  // the scoreboard, its back to the bay
  K.box('plain', 137, -10, 0, 9, 3, 20, 0x59615f); K.box('plain', 137, -10, 9, 31, 2.6, 24, 0x2c3a36); K.quad('board', [134.3, 11, 12], [134.3, 11, -32], [134.3, 28, -32], [134.3, 28, 12], 0x27415e, [-1, 0, 0]); K.box('plain', 137, -10, 31, 33.5, 1.4, 9, 0xe8e3d4); K.box('glass', 135.6, -10, 31.4, 33.1, 0.1, 5, 0xf0c060);
  // left field's big glove and bottle
  K.beam('plain', [104, 5, -54], [118, 17, -64], 2.1, 0x2f7a4e, 10); K.beam('plain', [118, 17, -64], [122, 20.5, -67], 1.1, 0x2f7a4e, 10); K.beam('plain', [122, 20.5, -67], [123, 21.3, -67.7], 1.3, 0xc23a2e, 10); for (const [x, z] of [[107, -56], [115, -62]]) K.box('plain', x, z, 0, 11, 0.5, 0.5, 0xdadada);
  K.box('plain', 98, -66, 3, 10, 3.4, 1.4, 0x8a5a33, 0.7); for (let i = 0; i < 4; i++) K.beam('plain', [95.6 + i * 1.5, 10, -64 - i * 1.25], [95.2 + i * 1.6, 14 - Math.abs(i - 1.5) * 0.7, -63.7 - i * 1.35], 0.85, 0x8a5a33, 8); K.box('plain', 98, -66, 0, 3, 1, 1, 0x777777);
  // the brick towers at its two corners on King Street, and the lights
  for (const [x, z] of [[-96, 3], [43, -120]]) { K.box('plain', x, z, 0, 27, 6, 6, BRICK, 0.75); K.box('plain', x, z, 27, 28.2, 6.6, 6.6, 0xd8cfbd, 0.75); K.box('glass', x, z, 20, 25, 6.05, 3.6, 0x55666c, 0.75); const t = (i, r, y) => [x + r * Math.cos(0.75 * -1 + (i + 0.5) * TAU / 4), y, z + r * Math.sin(0.75 * -1 + (i + 0.5) * TAU / 4)]; for (let i = 0; i < 4; i++) { const m = 0.75 * -1 + (i + 1) * TAU / 4; K.tri('plain', t(i, 9, 28.2), t(i + 1, 9, 28.2), [x, 37, z], 0x4d6a60, [Math.cos(m), 0.8, Math.sin(m)]); } K.beam('plain', [x, 37, z], [x, 43, z], 0.15, 0xe8e8e8); }
  for (const [x, z, a] of [[14, 74, 2.2], [-44, 58, 2.7], [-74, 8, 3.2], [-46, -52, 3.9], [4, -96, 4.4], [84, -84, 5.2], [128, 24, 0.4]]) { K.beam('plain', [x, 0, z], [x, 53, z], 0.7, 0xd3d6d4, 8); const c = Math.cos(a), s = Math.sin(a); K.box('plain', x, z, 48, 58, 5.4, 0.5, 0xb8bdbb, a + Math.PI / 2); K.box('flood', x - c * 0.7, z + s * 0.7, 48.5, 57.5, 5, 0.12, 0xf4f4ea, a + Math.PI / 2); }
  return K;
}

// ── the Palace of Fine Arts (Bernard Maybeck, 1915; cast again in concrete, 1965): the open rotunda, eight arches under a dome
const OCHRE = 0xcfa37a, OCHRE2 = 0xb98a62, PINK = 0xc98f6d, DOME = 0xc7764c;
function palace(kit) {
  const K = kit(), n = 96, Q = TAU / 8, ph = 0.16;   // (ph: the middle of an arch)
  const top = (a, half, spring) => { const q = Math.abs((((a - ph) / Q) % 1 + 1.5) % 1 - 0.5) * Q * 19; return q < half ? spring + Math.sqrt(half * half - q * q) : null; };
  const P = (t, y, r) => [Math.cos(t) * r, y, Math.sin(t) * r];
  for (let i = 0; i < n; i++) {   // the drum of piers and arches
    const a = i * TAU / n, b = a + TAU / n, m = (a + b) / 2, o = [Math.cos(m), 0, Math.sin(m)], open = top(m, 5.2, 16) != null, y0 = open ? top(a, 5.2, 16) ?? 16 : 0, y1 = open ? top(b, 5.2, 16) ?? 16 : 0;
    for (const [r, s, c] of [[21, 1, OCHRE], [16.5, -1, OCHRE2]]) K.quad('plain', P(a, y0, r), P(b, y1, r), P(b, 26, r), P(a, 26, r), c, [o[0] * s, 0, o[2] * s]);
    if (open) K.quad('plain', P(a, y0, 21), P(b, y1, 21), P(b, y1, 16.5), P(a, y0, 16.5), OCHRE2, [0, -1, 0]);
    if ((top(m - TAU / n, 5.2, 16) != null) !== open) K.quad('plain', P(a, 0, 21), P(a, 16, 21), P(a, 16, 16.5), P(a, 0, 16.5), OCHRE2, open ? [-Math.sin(a), 0, Math.cos(a)] : [Math.sin(a), 0, -Math.cos(a)]);
  }
  for (let i = 0; i < 8; i++) {   // at each pier a pair of great columns on a plinth, carrying a block of the cornice
    const m = ph + (i + 0.5) * Q, c = Math.cos(m), s = Math.sin(m);
    K.box('plain', c * 23.6, s * 23.6, -1, 3.2, 2.6, 5, OCHRE2, -m); for (const u of [-3, 3]) { const x = c * 24 - s * u, z = s * 24 + c * u; K.turn('plain', x, z, [[1.35, 3.2], [1.2, 3.8], [1.1, 4.2], [0.98, 19.6], [1.1, 19.8], [1.5, 21.6], [1.7, 21.9]], 14, PINK); }
    K.box('plain', c * 23.4, s * 23.4, 21.9, 26.4, 2.9, 5.3, OCHRE, -m); K.box('plain', c * 23.4, s * 23.4, 26.4, 27.4, 3.5, 5.9, 0xdcb58c, -m); K.box('plain', c * 23, s * 23, 27.4, 31, 1.3, 1.6, OCHRE2, -m);   // (and a figure's block on top)
  }
  K.turn('plain', 0, 0, [[21, 25.6], [22, 26.4], [22, 27.4], [18.6, 27.6]], 64, 0xdcb58c);
  const oct = (r, y0, y1, c, rf = r) => { for (let i = 0; i < 8; i++) { const a = ph + (i - 0.5) * Q, b = a + Q, m = ph + i * Q; K.quad('plain', P(a, y0, r), P(b, y0, r), P(b, y1, rf), P(a, y1, rf), c, [Math.cos(m), 0, Math.sin(m)]); } };
  oct(19, 27.4, 38, OCHRE); oct(20, 37.6, 38.6, 0xdcb58c); oct(20, 38.6, 39.6, 0xdcb58c, 17.4); for (let i = 0; i < 8; i++) { const m = ph + i * Q; K.box('plain', Math.cos(m) * 17.75, Math.sin(m) * 17.75, 29.6, 36, 0.12, 5.6, 0xb5744f, -m); for (let j = -4; j <= 4; j++) K.box('plain', Math.cos(m) * 18 - Math.sin(m) * j * 1.2, Math.sin(m) * 18 + Math.cos(m) * j * 1.2, 30.4, 34.8, 0.2, 0.32, 0xe0bd98, -m); }   // (its frieze of figures)
  K.turn('plain', 0, 0, [[17.4, 39.6], [17.2, 41], [16.2, 41.2], ...Array.from({ length: 10 }, (_, i) => { const t = i / 9 * Math.PI / 2; return [15.9 * Math.cos(t), 41.2 + 8.2 * Math.sin(t)]; })], 48, DOME); K.turn('plain', 0, 0, [[16.4, 26], [12, 32], [6, 36], [0, 37]], 32, 0x9a7a66);
  for (const R of ROOFS) {   // the colonnades: a double row of columns, their cornice, and the boxes with their weeping figures
    let A = 0; R.forEach(([x, z], i) => { const [X, Z] = R[(i + 1) % R.length]; A += x * Z - X * z; }); const sg = Math.sign(A);
    K.prism('plain', R, 13.6, 17.4, OCHRE, 0xa98a70); K.prism('plain', R, -0.6, 0.35, 0xc9b9a2, 0xc9b9a2);
    let gap = 2.2; R.forEach((a, i) => { const b = R[(i + 1) % R.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * sg, nz = (b[0] - a[0]) / L * sg; while (gap < L) { const x = a[0] + (b[0] - a[0]) * gap / L + nx * 1.1, z = a[1] + (b[1] - a[1]) * gap / L + nz * 1.1; K.turn('plain', x, z, [[0.85, 0.3], [0.72, 1.2], [0.6, 12.2], [0.95, 13.6]], 9, PINK); gap += 5.2; } gap -= L; });
  }
  return K;
}

// ── Sutro Tower (1973): 298 m on its hill, three legs drawing in to a waist and out again, banded orange and white
function sutro(kit) {
  const K = kit(), RED = 0xd9472b, WHITE = 0xf1f0ea, Y = [0, 57, 113, 171, 201, 232], W = [26.5, 21.4, 16.2, 10.6, 14, 17.5];
  const r = y => { let i = 0; while (i < Y.length - 2 && y > Y[i + 1]) i++; return W[i] + (W[i + 1] - W[i]) * (y - Y[i]) / (Y[i + 1] - Y[i]); }, A = i => Math.PI / 2 + 0.35 + i * TAU / 3, P = (i, y, f = 1) => [Math.cos(A(i)) * r(y) * f, y, Math.sin(A(i)) * r(y) * f], col = y => Math.floor(y / 33.2) % 2 ? WHITE : RED;
  for (let i = 0; i < 3; i++) {
    for (let y = -4; y < 232; y += 11.066) { const t = Math.min(232, y + 11.066); K.beam('plain', P(i, Math.max(0, y)).map((v, j) => j === 1 ? y : v), P(i, t), 2.5 - y / 232 * 0.7, col(Math.max(0, y + 5)), 6); }
    for (const [j, y] of Y.slice(1).entries()) { const h = [6, 6, 5, 4, 5][j]; for (const q of [y - h / 2, y + h / 2 - 2]) K.beam('plain', P(i, q), P((i + 1) % 3, q), 1.1, col(y - 1)); for (let s = 0; s < 4; s++) { const a = P(i, y), b = P((i + 1) % 3, y), f = t => [a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t], u = f(s / 4), v = f((s + 1) / 4); K.beam('plain', [u[0], y + (s % 2 ? h / 2 - 2 : -h / 2), u[2]], [v[0], y + (s % 2 ? -h / 2 : h / 2 - 2), v[2]], 0.6, col(y - 1)); } }
    for (let j = 0; j + 1 < 4; j++) { K.beam('plain', P(i, Y[j] + 3), P((i + 1) % 3, Y[j + 1] - 3), 0.3, 0xb8b4ac); K.beam('plain', P((i + 1) % 3, Y[j] + 3), P(i, Y[j + 1] - 3), 0.3, 0xb8b4ac); }
    const [x, , z] = P(i, 232), H = [298, 290, 290][i]; for (let y = 232, q = 0; y < H; y += 11, q++) K.beam('plain', [x, y, z], [x, Math.min(H, y + 11), z], 1.5 - q * 0.17, q % 2 ? RED : WHITE, 8);
    K.box('lamp', x, z, H, H + 2, 0.8, 0.8, 0xff4a30); const [u, , w] = P(i, 171); K.box('lamp', u * 1.2, w * 1.2, 170, 171.6, 0.7, 0.7, 0xff4a30);
  }
  K.box('plain', 0, 0, -4, 7, 15, 11, 0xc9c5ba, 0.4);
  return K;
}

// ── the Cliff House (the fourth, 1909, made plain white again in 2004) over Seal Rocks, and its Camera Obscura
function cliffHouse(kit) {
  const K = kit(), W = 0xeeebe2, mid = CLIFF.reduce((s, p) => [s[0] + p[0] / CLIFF.length, s[1] + p[1] / CLIFF.length], [0, 0]), sc = k => CLIFF.map(([x, z]) => [mid[0] + (x - mid[0]) * k, mid[1] + (z - mid[1]) * k]);
  K.prism('plain', CLIFF, -16, -1, 0xb8b0a0, 0xb8b0a0); K.prism('plain', CLIFF, -1, 1, W, W); K.prism('glass', sc(0.985), 1, 4.6, 0x50666f, W); K.prism('plain', sc(1.01), 4.6, 6, W, 0xb9b8b2); K.prism('glass', sc(0.72), 6, 9, 0x50666f, W); K.prism('plain', sc(0.75), 9, 9.8, W, 0xb9b8b2);
  const n = CLIFF.length; for (let i = 0; i < n; i++) { const a = CLIFF[i], b = CLIFF[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 3)); for (let j = 0; j < m; j++) K.box('plain', a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m, 1, 4.6, 0.18, 0.18, W); }
  K.box('plain', -17.6, 33.3, -8, 3.4, 4, 4, 0xe9dfb8, 0.4); K.turn('plain', -17.6, 33.3, [[5.8, 3.4], [2, 5.4], [1.1, 6.6], [0, 7.4]], 4, 0x5d5a55, 0.4);
  return K;
}
function lighthouse(kit) {   // Alcatraz's (1909): 84 ft of grey concrete, eight-sided
  const K = kit(); K.turn('plain', 0, 0, [[2.6, -1], [2.5, 1.2], [2.15, 1.5], [1.75, 20.4], [2.7, 21.2], [2.7, 21.7], [0, 21.7]], 8, 0xd8d6cd); K.turn('plain', 0, 0, [[2.62, 22.7], [2.62, 22.8]], 8, 0x33383a);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; K.beam('plain', [2.62 * Math.cos(a), 21.7, 2.62 * Math.sin(a)], [2.62 * Math.cos(a), 22.8, 2.62 * Math.sin(a)], 0.05, 0x33383a); } K.turn('beacon', 0, 0, [[1.25, 21.7], [1.25, 24.2]], 10, 0xe9eef0); K.turn('plain', 0, 0, [[1.55, 24.1], [0.3, 25.4], [0, 26.2]], 10, 0x33383a); return K;
}
function waterTower(kit) {
  const K = kit(), n = 8; for (let i = 0; i < n; i++) { const a = i * TAU / n, b = a + TAU / n, P = (t, y) => { const r = 6.4 - y * 0.075; return [r * Math.cos(t), y, r * Math.sin(t)]; }; K.beam('plain', P(a, -1), P(a, 19), 0.28, 0xd6d4cc, 6); for (const y of [6, 12.5, 19]) K.beam('plain', P(a, y), P(b, y), 0.14, 0xc6c4bc); for (const [u, v] of [[0, 6], [6, 12.5], [12.5, 19]]) { K.beam('plain', P(a, u), P(b, v), 0.07, 0xb6b4ac); K.beam('plain', P(b, u), P(a, v), 0.07, 0xb6b4ac); } }
  K.turn('plain', 0, 0, [[0, 17], [3, 17.4], [5.3, 19.2], [5.3, 26.6], [5.7, 26.7], [2, 28.6], [0, 29]], 24, 0xe4e1d8); K.beam('plain', [0, 0, 0], [0, 17, 0], 0.5, 0xc6c4bc, 8); K.beam('plain', [0, 29, 0], [0, 32, 0], 0.08, 0xc6c4bc); return K;
}

// where the photo's treetops are no trees (an outfield's grass) or would stand in the way: [x, z, radius], in the scene's metres
export function clearings(wx, wz) {
  const at = (lon, lat, L) => L.map(([x, z, r]) => ({ x: wx(lon) + x, z: wz(lat) + z, r }));
  return [...at(-122.38965, 37.77844, [[0, 0, 88], [45, -20, 95], [100, -25, 45]]), ...at(-122.4484, 37.80291, [[0, 0, 29], ...ROOFS.flatMap(R => R.filter((_, i) => i % 5 === 0).map(([x, z]) => [x, z, 8]))]),
    ...at(-122.45283, 37.75522, [[0, 0, 36]]), ...at(-122.51404, 37.77856, [[4, 4, 34]])];
}

export function shore(kit, M, glass) {
  const lamp = () => M({}, 0.5, 2.2), plain = (n, glow) => M({}, 0.1, n, glow);
  const gg = (lat, lon, pier) => ({ name: 'Golden Gate Bridge tower', quiet: true, lon, lat, out: 175, g: 0, y: 230, make: () => gate(kit, pier).meshes({ plain: plain(0.42, 0xffd0a0), lamp: lamp() }) });
  const bb = (lon, lat) => ({ name: 'Bay Bridge tower', quiet: true, lon, lat, out: 220, g: 0, y: 160, make: () => bay(kit).meshes({ plain: plain(0.34, 0xe8f0ff), lamp: lamp() }) });
  return [
    gg(37.8140 - 0.00004, -122.477889, true), gg(37.8255 - 0.00004, -122.479236, false),
    bb(-122.386, 37.79056), bb(-122.3806, 37.795602), bb(-122.375, 37.800832), bb(-122.3699, 37.805594),
    { name: 'Oracle Park', lon: -122.38965, lat: 37.77844, out: 180, g: 3.3, y: 62, make: () => ballpark(kit).meshes({ plain: plain(0.16, 0xffe8c8), glass: glass(0.55), board: M({}, 0.25, 1.3), flood: M({}, 0.2, 1.5, 0xfffbe8) }) },
    { name: 'Palace of Fine Arts', lon: -122.4484, lat: 37.80291, out: 180, g: 2.95, y: 54, make: () => palace(kit).meshes({ plain: plain(0.6, 0xffc88c) }) },
    { name: 'Sutro Tower', lon: -122.45283, lat: 37.75522, out: 180, g: 254, y: 302, make: () => sutro(kit).meshes({ plain: plain(0.08), lamp: lamp() }) },
    { name: 'Cliff House', lon: -122.51404, lat: 37.77856, out: 180, g: 22, y: 14, make: () => cliffHouse(kit).meshes({ plain: plain(0.2, 0xffe0b0), glass: glass(0.7) }) },
    { name: 'Alcatraz lighthouse', quiet: true, lon: -122.4223, lat: 37.82625, out: 180, g: 41.4, y: 27, make: () => lighthouse(kit).meshes({ plain: plain(0.3, 0xfff0d6), beacon: M({}, 0.3, 2.4) }) },
    { name: 'Alcatraz water tower', quiet: true, lon: -122.42394, lat: 37.82757, out: 180, g: 26.7, y: 30, make: () => waterTower(kit).meshes({ plain: plain(0.14, 0xfff0d6) }) },
  ];
}
