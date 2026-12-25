// Riverside Church, by Grant's Tomb (nyclandmarks3d.js; v1359): its tower 119.5 m (392 ft), and the nave behind it, a third as high. In
// the plain blocks the whole church was one outline, raised nearly to the tower's top. On its own footprint, x along the nave
// from the tower, z toward Claremont Avenue; the tower's height is published, the nave's and the stonework's shapes are by eye.
export function riversideChurch(K, mats) {
  const S = 0xcabfa8, T = 0xd8cfba, R = 0x6d7a74, box = (x0, x1, z0, z1, y0, y1, col = S, roof = col) => K.prism('plain', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, col, roof);
  // a pointed window in a wall: (ax 'x': the wall runs along x at z = w; 'z': along z at x = w), s the side it faces, h to the spring
  const lancet = (ax, c, w, s, r, y0, h) => { const o = ax === 'x' ? [0, 0, s] : [s, 0, 0], at = (d, y) => ax === 'x' ? [c + d, y, w + s * 0.12] : [w + s * 0.12, y, c + d], t = r * 1.6;
    K.quad('window', at(-r, y0), at(r, y0), at(r, y0 + h), at(-r, y0 + h), 0x2c3338, o); K.tri('window', at(-r, y0 + h), at(r, y0 + h), at(0, y0 + h + t), 0x2c3338, o); };
  // the nave, gabled, on its aisles
  const n0 = 18, n1 = 76, z0 = -20, z1 = 8.8, zm = (z0 + z1) / 2, a0 = z0 + 5, a1 = z1 - 5, E = 27, G = 36;
  box(n0, n1, z0, z1, 0, 13, S, R); box(n0, n1 - 2, a0, a1, 13, E, S, R);
  for (const s of [-1, 1]) { const z = s < 0 ? a0 : a1; K.quad('plain', [n0, E, z], [n1 - 2, E, z], [n1 - 2, G, zm], [n0, G, zm], R, [0, 1, s]);
    for (let x = n0 + 5; x < n1 - 4; x += 8.6) { lancet('x', x, s < 0 ? z0 : z1, s, 1.5, 3, 5); lancet('x', x, z, s, 2, 15, 6.5); const b = x + 4.3, o = s < 0 ? z0 : z1; box(b - 0.7, b + 0.7, Math.min(o, o + s), Math.max(o, o + s), 0, 15.5, T); box(b - 0.5, b + 0.5, Math.min(z, z + s * 1.4), Math.max(z, z + s * 1.4), 13, E + 1.2, T); } }
  K.tri('plain', [n1 - 2, E, a0], [n1 - 2, E, a1], [n1 - 2, G, zm], S, [1, 0, 0]);
  // the low chapel wing beside the tower
  box(4, 18, 17.5, 39.5, 0, 14, S, R); for (const z of [22, 28, 34]) lancet('z', z, 18, 1, 1.3, 3, 6);
  // the tower: shaft, belfry, crown; a buttress up each corner ending in a pinnacle
  const c = 2, H = 15.6, half = [[0, 40, H], [40, 82, H - 0.8], [82, 101, H - 2.2]];
  for (const [y0, y1, h] of half) { box(c - h, c + h, -h, h, y0, y1, S, T); box(c - h - 0.5, c + h + 0.5, -h - 0.5, h + 0.5, y1 - 1.1, y1, T); }
  for (const [ax, s] of [['x', 1], ['x', -1], ['z', 1], ['z', -1]]) { const m = ax === 'x' ? c : 0, w = h => (ax === 'x' ? 0 : c) + s * h;
    for (const d of [-7.2, 0, 7.2]) { for (let y = 20; y < 78; y += 7.2) if (y < 36 || y > 42) for (const e of [-1.5, 1.5]) lancet(ax, m + d + e, w(y < 40 ? H : H - 0.8), s, 0.7, y, 3.4); lancet(ax, m + d, w(H - 2.2), s, 2, 84, 10); }
    lancet(ax, m, w(H), s, 3.6, 2, 9); }
  for (const i of [-1, 1]) for (const j of [-1, 1]) { const x = c + i * (H - 1.2), z = j * (H - 1.2); box(x - 2, x + 2, z - 2, z + 2, 0, 82, T); box(x - i * 1 - 1.6, x - i * 1 + 1.6, z - j * 1 - 1.6, z - j * 1 + 1.6, 82, 103, T); K.rod('plain', [x - i, 103, z - j], [x - i, 110, z - j], 1.7, 0.1, T, 8); }
  box(c - 9, c + 9, -9, 9, 101, 106, S, T); const P = [[c - 9, -9], [c + 9, -9], [c + 9, 9], [c - 9, 9]];
  for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4]; K.tri('plain', [p[0], 106, p[1]], [q[0], 106, q[1]], [c, 116.5, 0], R, [(p[0] + q[0]) / 2 - c, 5, (p[1] + q[1]) / 2]); }
  K.rod('plain', [c, 115.5, 0], [c, 119.5, 0], 0.5, 0.1, R, 6);
  return K.meshes(mats);
}
