// The Statue of Liberty on her pedestal and old Fort Wood's star, and Ellis Island's main hall, for New York's harbor tour
// (nyclandmarks3d.js draws them; `kit` is its). Liberty is to her published measures: 93 m from the ground to the torch, 46 of
// them hers, the tablet 7.2 × 4.1 m; she faces as the mall behind her runs in New York State's aerial photograph. Her folds and
// features are by eye. Ellis Island's hall stands on the photograph's towers and roofs, its heights from lidar.
// Frames: x forward (Liberty), or along the front to its left end (Ellis: z is the way it faces); y up from the ground.
import * as THREE from 'three';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const table = (T, h) => { let i = 0; while (i < T.length - 2 && h > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], t = sm(a[0], b[0], h); return a.map((v, k) => v + (b[k] - v) * t); };

// smooth copper: grids of points, each with how far into a fold it lies (0 deep, 1 proud)
function copper() {
  const p = [], c = [], ix = [], C = new THREE.Color();
  const G = {
    grid(nu, nv, f, wrap = true) { const o = p.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z, k = 0.8] = f(i / nu, j / nv); p.push(x, y, z); C.set(0x3f6f62).lerp(new THREE.Color(0xa9d6c2), clamp(k, 0, 1)); c.push(C.r, C.g, C.b); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i; ix.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); } G.seams.push(...(wrap ? [[o, nu, nv]] : [])); },
    seams: [],
    // a limb through points, [x, y, z, radius], with folds round it
    limb(P, n = 14, folds = 0) { const V = P.map(q => new THREE.Vector3(q[0], q[1], q[2])), cv = new THREE.CatmullRomCurve3(V, false, 'centripetal'), m = 12, U = new THREE.Vector3(1, 0.13, 0.2).normalize();
      G.grid(n, m, (u, v) => { const o = cv.getPoint(v), d = cv.getTangent(v), a = U.clone().addScaledVector(d, -U.dot(d)).normalize(), b = d.clone().cross(a), s = v * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), w = P[i][3] + (P[i + 1][3] - P[i][3]) * (s - i), k = folds * Math.sin(u * TAU * 5 + v * 9), r = w * (1 + 0.09 * k); return [o.x + (a.x * Math.cos(u * TAU) + b.x * Math.sin(u * TAU)) * r, o.y + (a.y * Math.cos(u * TAU) + b.y * Math.sin(u * TAU)) * r, o.z + (a.z * Math.cos(u * TAU) + b.z * Math.sin(u * TAU)) * r, 0.72 + 0.25 * k]; }); },
    mesh(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
      const N = g.attributes.normal; for (const [o, nu, nv] of G.seams) for (let j = 0; j <= nv; j++) { const a = o + j * (nu + 1), b = a + nu, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const q of [a, b]) N.setXYZ(q, x / l, y / l, z / l); }
      g.computeBoundingSphere(); return new THREE.Mesh(g, mat); },
  };
  return G;
}

export function liberty(K, P, mats) {
  const S = 0xc9bda6, S2 = 0xb3a78f, D = 0x3a3b38, sq = h => [[-h, -h], [h, -h], [h, h], [-h, h]];
  // Fort Wood's eleven points, its terraces, the foundation
  K.prism('plain', P, -4, 7.4, S2, 0xa39a86); K.prism('plain', P.map(([x, z]) => [x * 1.012, z * 1.012]), 6.9, 7.9, S, 0xaaa08c);
  for (const [h, y0, y1] of [[26, 7.4, 9.6], [21, 9.6, 12.2], [16.5, 12.2, 14.4]]) K.prism('plain', sq(h), y0, y1, S, 0xb8ad98);
  K.prism('plain', sq(13.9), 14.4, 20, S, 0xb8ad98, 'plain', sq(10.6));
  // the pedestal: battered granite, a loggia on every side, the shields' band, the parapet
  K.prism('plain', sq(9.4), 20, 26, S, S, 'plain', sq(8.7)); for (const y of [20, 26]) K.prism('plain', sq(y > 22 ? 9.3 : 10), y, y + 0.7, 0xd6cbb5, 0xd6cbb5);
  K.prism('plain', sq(8.3), 26, 41, S, S, 'plain', sq(7.0));
  for (let q = 0; q < 4; q++) { const a = q * TAU / 4, c = Math.cos(a), s = Math.sin(a), at = (d, y, w) => [d * c - w * s, y, d * s + w * c], out = [c, 0, s], face = y => 8.3 - (y - 26) / 15 * 1.3;
    const panel = (w0, w1, y0, y1, col, off = 0.05) => K.quad('plain', at(face(y0) + off, y0, w0), at(face(y0) + off, y0, w1), at(face(y1) + off, y1, w1), at(face(y1) + off, y1, w0), col, out);
    panel(-3.9, 3.9, 29.2, 37.4, D); for (const w of [-3.9, -1.35, 1.35, 3.9]) { const [x0, y0, z0] = at(face(29.2) + 0.12, 29.2, w), [x1, y1, z1] = at(face(37.4) + 0.12, 37.4, w); K.rod('plain', [x0, y0, z0], [x1, y1, z1], 0.52, 0.46, 0xd6cbb5, 8); }   // (the loggia's dark, and its columns)
    panel(-4.5, 4.5, 37.4, 38.6, 0xd6cbb5, 0.4); panel(-4.5, 4.5, 28.4, 29.2, 0xd6cbb5, 0.4); for (const w of [-6, 6]) for (let y = 27.4; y < 40; y += 1.7) panel(w * 0.93 - 0.75, w * 0.93 + 0.75, y, y + 1.15, 0xd9cfba, 0.16);   // (rusticated corners)
    for (const w of [-4.6, -1.55, 1.55, 4.6]) for (let i = 0; i < 12; i++) { const p = j => at(9.25, 23.2 + 1.15 * Math.sin(j * TAU / 12), w + 1.15 * Math.cos(j * TAU / 12)); K.tri('plain', at(9.4, 23.2, w), p(i), p(i + 1), 0xe0d6c0, out); }   // (the shields)
    for (let w = -6.6; w <= 6.61; w += 1.1) K.rod('plain', at(7.2, 43.9, w), at(7.2, 45, w), 0.17, 0.17, S, 5); K.quad('plain', at(7.45, 45, -7.45), at(7.45, 45, 7.45), at(6.95, 45, 7.45), at(6.95, 45, -7.45), S, [0, 1, 0]); }
  K.prism('plain', sq(7.1), 41, 42.6, 0xd6cbb5, S, 'plain', sq(8.0)); K.prism('plain', sq(8.0), 42.6, 43.9, 0xd6cbb5, 0xb8ad98); K.prism('plain', sq(5.6), 43.9, 47, S, S);
  // Liberty, from her heels (y 47)
  const G = copper(), Y = 47, BODY = [[0, 5.5, 5.7, -0.2], [1.5, 5.1, 5.4, -0.2], [7, 4.5, 4.9, -0.1], [13, 4.35, 4.7, 0], [18, 4.1, 4.5, 0], [22, 3.75, 4.55, 0.1], [25, 3.3, 4.6, 0.1], [26.8, 2.7, 4.2, 0], [28, 1.9, 2.7, 0], [28.7, 1.35, 1.6, 0.15], [30, 1.15, 1.25, 0.3]];
  G.grid(128, 110, (u, v) => { const t = u * TAU, h = v * 30, [, rx, rz, ox] = table(BODY, h);
    // her stola falls straight from beneath the cloak, whose hem climbs from her right knee to her left hip, its folds slung the same way
    const hem = 10.5 - 5.5 * Math.sin(t + 0.4), over = sm(hem - 0.35, hem + 0.35, h), top = 1 - sm(24, 28, h);
    const fall = 0.62 * Math.sin(t * 13 + 1.3 * Math.sin(t * 3)) + 0.38 * Math.sin(t * 23 + 2), w = h * 2.3 + 5.6 * Math.sin(t + 0.4) + 0.5 * Math.sin(t * 3 + 1), sling = 0.6 * (1 - 2 * Math.abs(Math.sin(w / 2)) ** 0.7) + 0.4 * Math.sin(t * 11 + h * 0.75 + 0.6 * Math.sin(h));   // (sharp at the ridge, broad in the trough, as cloth hangs)
    const k = fall * (1 - over) + sling * over, amp = ((0.42 - h * 0.008) * (1 - over) + 0.2 * over) * (0.25 + 0.75 * top), knee = 0.75 * Math.exp(-(((h - 11) / 4) ** 2)) * Math.exp(-(((t > Math.PI ? t - TAU : t) - 0.45) ** 2) / 0.12), r = k * amp + over * top * 0.38 + knee;
    return [ox + Math.cos(t) * (rx + r), Y + h, Math.sin(t) * (rz + r), 0.52 + (0.42 - 0.08 * over) * k - (Math.abs(h - hem) < 0.5 ? 0.3 : 0)]; });
  // head, hair drawn back to a knot, face
  const HY = Y + 31.2, HX = 0.45; G.grid(30, 22, (u, v) => { const t = u * TAU, f = (v - 0.5) * Math.PI, c = Math.cos(f), s = Math.sin(f), front = Math.max(0, Math.cos(t)), a = t > Math.PI ? t - TAU : t; let r = 1; const hair = sm(0.55, 0.85, 1 - front * c + s * 0.35);
    r += 0.14 * hair * (1 + 0.35 * Math.sin(t * 17 + s * 6)); r += 0.16 * Math.exp(-(a * a) / 0.012 - ((s + 0.08) ** 2) / 0.035); r -= 0.06 * Math.exp(-((Math.abs(a) - 0.36) ** 2) / 0.02 - ((s - 0.12) ** 2) / 0.006); r += 0.05 * Math.exp(-(a * a) / 0.05 - ((s + 0.42) ** 2) / 0.004) + 0.08 * Math.exp(-(a * a) / 0.08 - ((s + 0.78) ** 2) / 0.02);
    return [HX + Math.cos(t) * c * 1.85 * r, HY + s * 2.62, Math.sin(t) * c * 1.62 * r, hair > 0.5 ? 0.5 + 0.2 * Math.sin(t * 17 + s * 6) : 0.86 - 0.5 * Math.exp(-((Math.abs(a) - 0.36) ** 2) / 0.02 - ((s - 0.12) ** 2) / 0.006)]; });
  G.limb([[-1.2, HY + 0.4, 0, 1.0], [-2.1, HY - 0.3, 0, 0.95], [-2.4, HY - 1.1, 0, 0.5]], 10);
  // the crown: its band, the 25 windows, seven rays
  G.grid(30, 3, (u, v) => { const t = u * TAU, r = 1 + v * 0.16; return [HX - 0.15 + Math.cos(t) * 2.02 * r, HY + 1.0 + v * 1.35 + Math.cos(t) * -0.1, Math.sin(t) * 1.86 * r, 0.9]; });
  for (let i = 0; i < 25; i++) { const a = (i - 12) / 12 * 1.45, b = a + 0.075, at = (t, y, r) => [HX - 0.15 + Math.cos(t) * 2.02 * r, HY + y, Math.sin(t) * 1.86 * r]; K.quad('window', at(a - 0.04, 1.35, 1.075), at(b - 0.04, 1.35, 1.075), at(b - 0.04, 1.95, 1.14), at(a - 0.04, 1.95, 1.14), 0x2c3f3b, [Math.cos(a), 0, Math.sin(a)]); }
  for (let i = -3; i <= 3; i++) { const a = i * 0.46, d = [-0.12, Math.cos(a), Math.sin(a)], o = [HX - 0.1, HY + 0.9, 0], q = r => [o[0] + d[0] * r, o[1] + d[1] * r, o[2] + d[2] * r]; K.rod('verdigris', q(1.9), q(i % 2 ? 4.7 : 5.1), 0.36, 0.05, 0x8fc2ad, 4); }
  // her right arm, up, in its sleeve; the torch
  G.limb([[0, Y + 24.6, 3.0, 2.3], [0.2, Y + 27.4, 4.2, 1.95], [0.5, Y + 30.2, 4.7, 1.55], [0.7, Y + 32.4, 4.8, 1.2]], 18, 1); G.limb([[0.6, Y + 31.4, 4.75, 1.02], [0.9, Y + 34.4, 4.7, 0.9], [1.1, Y + 36.8, 4.5, 0.72], [1.2, Y + 38, 4.45, 0.9], [1.2, Y + 38.9, 4.45, 0.55]], 12);
  const T = [1.25, 4.45], up = (y0, y1, a, b, col = 0x8fc2ad, k = 'verdigris', n = 14) => K.rod(k, [T[0], Y + y0, T[1]], [T[0], Y + y1, T[1]], a, b, col, n); up(36.4, 37.4, 0.12, 0.42); up(37.4, 40.2, 0.42, 0.6); up(40.2, 41, 0.6, 1.75); up(41, 41.25, 1.95, 1.95); K.prism('verdigris', Array.from({ length: 14 }, (_, i) => [T[0] + 1.95 * Math.cos(i * TAU / 14), T[1] + 1.95 * Math.sin(i * TAU / 14)]), Y + 41.2, Y + 41.25, 0x8fc2ad, 0x7aa896, 'verdigris');
  for (let i = 0; i < 14; i++) { const a = i * TAU / 14, b = a + TAU / 14, q = (t, y) => [T[0] + 1.88 * Math.cos(t), Y + y, T[1] + 1.88 * Math.sin(t)]; K.rod('verdigris', q(a, 41.2), q(a, 42.1), 0.07, 0.07, 0x8fc2ad, 4); K.rod('verdigris', q(a, 42.1), q(b, 42.1), 0.08, 0.08, 0x8fc2ad, 4); }
  up(41.25, 42.3, 0.8, 1.05); const F = [[42.3, 1.0], [43, 1.28], [43.9, 1.12], [44.8, 0.62], [45.5, 0.26], [46, 0.03]]; for (let i = 0; i < 5; i++) up(F[i][0], F[i + 1][0], F[i][1], F[i + 1][1], 0xe8b23a, 'gold', 10);
  // her left arm, the tablet on it
  G.limb([[0, Y + 25.4, -3.2, 2.2], [0.3, Y + 22.8, -4.9, 1.9], [1.0, Y + 20.4, -5.4, 1.7], [2.6, Y + 19.4, -5.3, 1.25]], 18, 1); G.limb([[2.2, Y + 19.5, -5.3, 0.95], [3.7, Y + 19.2, -4.9, 0.72], [4.7, Y + 19.5, -4.6, 0.6]], 10);
  { const v = (x, y, z) => new THREE.Vector3(x, y, z), n = v(0.86, 0.16, -0.48).normalize(), u = v(-0.1, 1, -0.1); u.addScaledVector(n, -u.dot(n)).normalize(); const s = u.clone().cross(n), o = v(3.35, Y + 22.4, -5.55), at = (a, b, c) => { const q = o.clone().addScaledVector(s, a * 2.07).addScaledVector(u, b * 3.6).addScaledVector(n, c * 0.3); return [q.x, q.y, q.z]; };
    for (const [e, f] of [[[1, 0, 0], (a, b, c) => at(c, a, b)], [[0, 1, 0], (a, b, c) => at(a, c, b)], [[0, 0, 1], (a, b, c) => at(a, b, c)]]) for (const c of [-1, 1]) { const w = [s, u, n][e.indexOf(1)].clone().multiplyScalar(c); K.quad('verdigris', f(-1, -1, c), f(1, -1, c), f(1, 1, c), f(-1, 1, c), 0x93c6b1, [w.x, w.y, w.z]); }
    for (const b of [0.28, -0.12]) K.quad('verdigris', at(-0.6, b - 0.05, 1.05), at(0.6, b - 0.05, 1.05), at(0.6, b + 0.05, 1.05), at(-0.6, b + 0.05, 1.05), 0x4f7f70, [n.x, n.y, n.z]); }   // (July IV MDCCLXXVI, as lines)
  return [...K.meshes(mats), G.mesh(mats.verdigris)];
}

export function ellisHall(K, mats) {   // red brick banded with limestone, three great arched windows, four copper-capped towers
  const B = 0xa4604a, L = 0xd8ccb4, R = 0xa8543c, G = 0x86b7a4, D = 0x39454b, box = (x0, x1, z0, z1, y0, y1, col, roof) => K.prism('plain', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, col, roof ?? col);
  const windows = (x0, x1, z, s, rows, step = 5) => { for (let x = x0 + step / 2; x < x1; x += step) for (const [a, b] of rows) K.quad('window', [x - 1.1, a, z + s * 0.08], [x + 1.1, a, z + s * 0.08], [x + 1.1, b, z + s * 0.08], [x - 1.1, b, z + s * 0.08], D, [0, 0, s]); };
  for (const [x0, x1] of [[-65.5, -27], [19, 53]]) { box(x0, x1, -21, 28.5, 0, 14.5, B, 0x55504c); box(x0 - 0.4, x1 + 0.4, -21.4, 28.9, 4.6, 5.5, L); box(x0 - 0.5, x1 + 0.5, -21.5, 29, 13.6, 14.7, L, 0x55504c); box(x0 + 7, x1 - 7, -10, 17, 14.7, 16.6, 0x9fb3b3, 0x8da7a6);   // (their skylights)
    for (const [z, s] of [[28.5, 1], [-21, -1]]) windows(x0 + 1, x1 - 1, z, s, [[1.2, 4], [6.6, 12.2]]); for (const [x, s] of [[x0, -1], [x1, 1]]) for (let z = -17; z < 27; z += 5) for (const [a, b] of [[1.2, 4], [6.6, 12.2]]) K.quad('window', [x + s * 0.08, a, z - 1.1], [x + s * 0.08, a, z + 1.1], [x + s * 0.08, b, z + 1.1], [x + s * 0.08, b, z - 1.1], D, [s, 0, 0]); }
  box(-32, 24, -14, 21, 0, 21.5, B, R); box(-32.5, 24.5, -14.5, 21.5, 4.6, 5.6, L); box(-32.6, 24.6, -14.6, 21.6, 20.2, 21.7, L, R);
  { const A = [-32.6, 21.7, -14.6], Bq = [24.6, 21.7, -14.6], C = [24.6, 21.7, 21.6], E = [-32.6, 21.7, 21.6], a = [-17, 30.5, 3.5], b = [9, 30.5, 3.5]; K.quad('plain', A, Bq, b, a, R, [0, 1, -1]); K.quad('plain', E, C, b, a, R, [0, 1, 1]); K.tri('plain', A, E, a, R, [-1, 1, 0]); K.tri('plain', Bq, C, b, R, [1, 1, 0]); }
  for (const [z, s] of [[21, 1], [-14, -1]]) for (const x of [-18.5, -4, 10.5]) for (const [r, col, k, off] of [[6.1, L, 'plain', 0.55], [4.9, D, 'window', 0.62]]) { const y = 12.4, N = 12, pt = i => [x + r * Math.cos(Math.PI * i / N), y + r * Math.sin(Math.PI * i / N), z + s * off]; K.quad(k, [x - r, 6, z + s * off], [x + r, 6, z + s * off], [x + r, y, z + s * off], [x - r, y, z + s * off], col, [0, 0, s]); for (let i = 0; i < N; i++) K.tri(k, [x, y, z + s * off], pt(i), pt(i + 1), col, [0, 0, s]); }
  for (const x of [-18.5, -4, 10.5]) for (const w of [-1.6, 1.6]) K.quad('plain', [x + w - 0.22, 6, 21.68], [x + w + 0.22, 6, 21.68], [x + w + 0.22, 16.8, 21.68], [x + w - 0.22, 16.8, 21.68], L, [0, 0, 1]);   // (the great windows' mullions)
  windows(-26, 18, 21, 1, [[0.8, 4]], 4.9); box(-11, 3, 21.6, 46, 4.2, 4.8, G, G); for (const x of [-10.5, 2.5]) for (let z = 24; z < 46; z += 5) K.rod('plain', [x, 0, z], [x, 4.2, z], 0.22, 0.22, 0x5d7f73, 6);   // (the way in, under its canopy)
  for (const x of [-32, 24]) for (const z of [-13.5, 19.5]) { box(x - 3.5, x + 3.5, z - 3.5, z + 3.5, 0, 29, B, L); for (const y of [20.3, 24.4, 28.4]) box(x - 3.9, x + 3.9, z - 3.9, z + 3.9, y, y + 0.8, L); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) K.quad('plain', [x + dx * 3.58 - dz * 1.1, 25.4, z + dz * 3.58 - dx * 1.1], [x + dx * 3.58 + dz * 1.1, 25.4, z + dz * 3.58 + dx * 1.1], [x + dx * 3.58 + dz * 1.1, 28.1, z + dz * 3.58 + dx * 1.1], [x + dx * 3.58 - dz * 1.1, 28.1, z + dz * 3.58 - dx * 1.1], D, [dx, 0, dz]);
    K.rod('plain', [x, 29.2, z], [x, 32, z], 3.1, 3.1, L, 8); const T = [[32, 3.4], [33.6, 3.2], [35.2, 2.5], [36.4, 1.4], [37, 0.8]]; for (let i = 0; i < 4; i++) K.rod('plain', [x, T[i][0], z], [x, T[i + 1][0], z], T[i][1], T[i + 1][1], G, 12); K.rod('plain', [x, 37, z], [x, 38.4, z], 0.75, 0.75, G, 8); K.rod('plain', [x, 38.4, z], [x, 43, z], 0.7, 0.05, G, 8); }
  return K.meshes(mats);
}
