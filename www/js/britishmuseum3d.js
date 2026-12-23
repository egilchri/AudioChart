// The British Museum (v1334, asked: "And after that, the British Museum?"), over the footprints OpenStreetMap has (b.parts):
// Smirke's south front and its 44 Ionic columns, 13.7 m tall, each where OpenStreetMap has it; Westmacott's pediment figures;
// the residences either side; the Reading Room's dome in the Great Court's glass roof; the King Edward VII front on Montague
// Place. Measured from photographs on Wikimedia Commons (the front from the north-east, the pediment, the 2015 aerial view).
// Frame: u along the front (right as you face it), v up, w out toward Great Russell Street, from the middle of its back wall.
import * as THREE from 'three';
import { C3, mat, DEG, frame, canvas, pointIn, masonry } from './masonry3d.js';
import { INTERIORS } from './landmarks3d.js';
import { museumRooms } from './museumrooms3d.js';

const LON = -0.12636624, LAT = 51.51892749, ALONG = 55;
const D = 1.5, V0 = 2, CH = 13.7, VT = V0 + CH, U0 = -55.8, U1 = -31.8, U2 = -16.9, U3 = 17, U4 = 31, U5 = 55.7, WF = 29.6, WR = 5.4, WP = 10.2;
export function clearings(b, wx, wz) { const F = frame(wx(LON), wz(LAT), ALONG, 0), o = []; for (const u of [-50, -25, 0, 25, 50]) for (const w of [18, 42]) o.push([u, w, 17]); o.push([0, 60, 14]); return o.map(([u, w, r]) => { const p = F.at(u, 0, w); return [p.x, p.z, r]; }); }

export function fill(g, b, wx, wz) {
  const G = b.g ?? 26.5, F = frame(wx(LON), wz(LAT), ALONG, G), { K, flag, wallM, M, box, cyl, rod, ball, tri, B, W, pilaster, cornice, pediment, win, pane } = masonry(g);
  const side = (u, w, turn) => { const o = F.at(u, 0, w); return frame(o.x, o.z, ALONG + turn, G); };   // a front facing out another way
  const lit = (c, k = 0.2) => { const m = mat(c); m.emissive = m.color.clone(); m.emissiveIntensity = k; return m; };
  const copper = lit([172, 200, 170]), dome = lit([196, 222, 196], 0.25), sky = lit([226, 232, 234], 0.3), lawn = mat([122, 128, 80]), yard = lit([168, 158, 142], 0.1);

  // the porch's shade: this scene casts none, and it's what makes the columns stand out
  const shade = wallM.p.clone(); shade.color = new THREE.Color(0.5, 0.48, 0.45); shade.emissiveIntensity = 0.06; shade.side = THREE.DoubleSide; const dim = lit([150, 141, 126], 0.22), dimL = lit([150, 141, 125], 0.06);

  // ── the blocks behind: each footprint to its height, plain ashlar (its galleries are lit from above) ──
  const parts = b.parts.map(p => ({ ...p, P: p.p.map(([lo, la]) => [wx(lo), wz(la)]) }));
  const at = p => { let u = 0, w = 0; for (const [x, z] of p.P) { const q = F.to(x, z); u += q[0] / p.P.length; w += q[1] / p.P.length; } return [u, w]; };
  const roof = (P, y, m) => { const q = new THREE.ShapeGeometry(new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)))); q.rotateX(-Math.PI / 2); q.translate(0, G + y, 0); g.add(new THREE.Mesh(q, m)); };
  const solid = parts.filter(p => { const [u, w] = at(p); p.at = [u, w]; p.floor = p.e === 2 && w > 0; p.porch = p.e === 20 && p.mh; return !(p.e === 2 || p.mh || (Math.hypot(u, w + 71.5) < 6)); });
  for (const p of solid) {
    const front = p.P.length === 50, P = p.P, h = front ? 19.4 : p.at[1] > 10 && Math.abs(p.at[0]) > 70 ? 14.4 : p.e; p.h = h; roof(P, h, front ? copper : M.lead);
    let A = 0; P.forEach(([x, z], i) => { const [X, Z] = P[(i + 1) % P.length]; A += x * Z - X * z; }); const Q = A > 0 ? P : [...P].reverse(), pos = [], uv = [], nor = [], low = [];
    Q.forEach(([ax, az], i) => {
      const [bx, bz] = Q[(i + 1) % Q.length], L = Math.hypot(bx - ax, bz - az); if (L < 0.05) return; const nx = (bz - az) / L, nz = -(bx - ax) / L;
      const V = [[ax, G - 3, az, 0, -3], [bx, G - 3, bz, L, -3], [bx, G + h, bz, L, h], [ax, G + h, az, 0, h]]; const [su, sw] = F.to((ax + bx) / 2, (az + bz) / 2); if (front && sw > -0.6 && Math.abs(su) < 52) low.push(pos.length / 3);
      for (const j of [0, 2, 1, 0, 3, 2]) { pos.push(V[j][0], V[j][1], V[j][2]); uv.push(V[j][3] / 4.2, V[j][4] / 4.96); nor.push(nx, 0, nz); }
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, f = frame(mx, mz, 0, G); f.at = (u, v, w) => new THREE.Vector3(mx - (bx - ax) / L * u + nx * w, G + v, mz - (bz - az) / L * u + nz * w); f.yaw = Math.atan2(nx, nz);
      const [fu, fw] = F.to(mx, mz), court = Math.abs(fu) < 37.5 && fw < -19 && fw > -118.5, under = fw > -0.6 && Math.abs(fu) < 52; if (L < 0.8 || court) return;
      if (!under) { B(f, M.pl, 0, h - 0.9, 0.12, L + 0.24, 0.28, 0.6); B(f, M.pl, 0, h, -0.15, L, 0.8, 0.3); }
      // its windows, where a north or a west range has them, and nothing stands against the wall
      const open = !solid.some(q => q !== p && pointIn(q.P, mx + nx * 1.5, mz + nz * 1.5)); if (!open || under || fw > 10 || (fw < -178 && L > 60)) return;
      const n = Math.floor((L - 1.5) / 4.6); for (let j = 0; j < n; j++) for (let v = 1.8; v + 3.4 < h; v += 5.6) win(f, 0, -L / 2 + L / n * (j + 0.5), v, 0, 1.5, 2.6, 0, M.p, M.pl);
    });
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); for (let i = 0; i < pos.length / 3; i += 6) q.addGroup(i, 6, low.includes(i) ? 1 : 0); const k = new THREE.Mesh(q, [wallM.p, shade]); wallM.p.side = THREE.DoubleSide; g.add(k);
  }
  // the galleries' white skylights, round the court
  for (const s of [-1, 1]) for (let w = -112; w < -24; w += 7.4) { const h = 20; B(F, M.lead, s * 43.5, h, w, 6.4, 0.9, 5.6); B(F, sky, s * 43.5, h + 0.9, w, 5.6, 0.25, 4.8); }

  // ── the colonnade ── its floor, its ceiling and flat roof (one outline), then the columns and what they carry
  for (const p of parts) if (p.floor) { roof(p.P, V0, M.pl); p.P.forEach(([ax, az], i) => { const [bx, bz] = p.P[(i + 1) % p.P.length], L = Math.hypot(bx - ax, bz - az); if (L < 0.3) return; const m = new THREE.Mesh(new THREE.PlaneGeometry(L, V0 + 1), wallM.p); m.position.set((ax + bx) / 2, G + V0 / 2 - 0.5, (az + bz) / 2); m.rotation.y = Math.atan2(-(bz - az), bx - ax); g.add(m); }); }
  // (its ceiling and roof stop at the lines of columns: OpenStreetMap's outline is the cornice's, wider)
  dim.side = THREE.DoubleSide; for (const [u0, u1, w0, w1] of [[U0, U1, 24, WF], [U4, U5, 24, WF], [U0, -51, 20.5, 25], [50, U5, 20.5, 25], [-36.8, U1, 0, 25], [U4, 36.8, 0, 25], [U1, U4, -0.2, WR], [U2, U3, WR, WP]]) {
    const P = [[u0, w0], [u1, w0], [u1, w1], [u0, w1]].map(([u, w]) => { const q = F.at(u, 0, w); return [q.x, q.z]; }); roof(P, VT + 0.6, dim); roof(P, 19.4, copper); }
  const shaft = new THREE.CylinderGeometry(0.42, 0.5, 1, 24).translate(0, 0.5, 0), foot = new THREE.LatheGeometry([[0.5, 1], [0.6, 0.8], [0.55, 0.6], [0.58, 0.45], [0.7, 0.3], [0.7, 0.05], [0.66, 0]].reverse().map(p => new THREE.Vector2(...p)), 20);
  const scroll = new THREE.CylinderGeometry(0.5, 0.5, 1, 16).rotateX(Math.PI / 2);
  const ionic = (f, u, v, w, d, h) => {   // base, fluted shaft, the two scrolls each side and the slab over them
    K.put(foot, M.pl, f.at(u, v, w), 0, d, d * 0.5, d); K.put(shaft, M.col, f.at(u, v + d * 0.48, w), f.yaw, d, h - d * 1.2, d);
    for (const s of [-1, 1]) { K.put(scroll, M.pl, f.at(u + s * d * 0.52, v + h - d * 0.46, w), f.yaw, d * 0.56, d * 0.56, d * 1.0); for (const t of [-1, 1]) K.put(scroll, M.pd, f.at(u + s * d * 0.52, v + h - d * 0.46, w + t * d * 0.505), f.yaw, d * 0.2, d * 0.2, 0.06); }
    B(f, M.pl, u, v + h - d * 0.5, w, d * 1.0, d * 0.32, d * 0.9); B(f, M.pl, u, v + h - d * 0.18, w, d * 1.5, d * 0.18, d * 1.12); };
  const L5 = (a, e, n) => Array.from({ length: n }, (_, i) => a + (e - a) * i / (n - 1));
  for (const u of L5(U0, U1, 6)) ionic(F, u, V0, WF, D, CH); for (const u of L5(U4, U5, 6)) ionic(F, u, V0, WF, D, CH);
  for (const u of L5(U2, U3, 8)) { ionic(F, u, V0, WP, D, CH); ionic(F, u, V0, WR, D, CH); }
  for (const u of [-26.8, -21.9, 21.7, 26.3]) ionic(F, u, V0, WR, D, CH);
  for (const u of [U1, U4]) for (const w of [5.4, 10.2, 15, 19.9, 24.7]) ionic(side(u, w, u < 0 ? -90 : 90), 0, V0, 0, D, CH);
  for (const [u, t] of [[U0, 90], [U5, -90]]) for (const w of [21.4, 25.4]) ionic(side(u, w, t), 0, V0, 0, D, CH);
  // the entablature along each line of columns: three fasciae, a plain frieze, dentils, the cornice, a blocking course
  const beam = (f, a, e) => { const c = (a + e) / 2, L = e - a; for (let i = 0; i < 3; i++) B(f, M.pl, c, VT + i * 0.32, 0, L + i * 0.08, 0.32, 1.34 + i * 0.08); B(f, M.p, c, VT + 0.96, 0, L, 1.05, 1.36); B(f, M.pl, c, VT + 0.93, 0, L + 0.2, 0.12, 1.66); cornice(f, M.pd, M.pl, a, e, VT + 1.9, 0.62, 0.95); B(f, M.p, c, VT + 3.1, -0.1, L - 0.2, 1.0, 1.1); B(f, M.pl, c, VT + 4.1, -0.1, L, 0.18, 1.4); };
  const k = 0.68; beam(side(0, WF, 0), U0 - k, U1 + k); beam(side(0, WF, 0), U4 - k, U5 + k); beam(side(0, WR, 0), U1 + k, U2 + k); beam(side(0, WR, 0), U3 - k, U4 - k);
  beam(side(U1, (WR + WF) / 2, -90), -(WF - WR) / 2 - k, (WF - WR) / 2 + k); beam(side(U4, (WR + WF) / 2, 90), -(WF - WR) / 2 - k, (WF - WR) / 2 + k);
  beam(side(U0, 25.2, 90), -4.4 - k, 4.4 + k); beam(side(U5, 25.2, -90), -4.4 - k, 4.4 + k);
  beam(side(U2, 7.8, 90), -2.4 - k, 2.4 + k); beam(side(U3, 7.8, -90), -2.4 - k, 2.4 + k); beam(side(0, WP, 0), U2 - k, U3 + k);

  // ── the pediment and its people ── The Progress of Civilisation (Westmacott, 1852): out of the rock at the left corner, by
  // religion and the arts, to Astronomy in the middle with her gilded globe, and on to the sciences and the animals at the right
  { const v = VT + 3.05, c = (U2 + U3) / 2, L = U3 - U2 + 4.4, h = 5.3; pediment(F, M.pl, M.pd, c, v, WP + 0.2, L, h, 1.2, false);
    K.put(tri, copper, F.at(c, v, -14), F.yaw, L - 0.6, h - 0.2, WP + 13); B(F, M.lead, c, v + h - 1.2, WP - 5, 3.6, 2.4, 3.2);
    K.put(rod, sky, F.at(c, v + h + 1, WP - 5), 0, 0.2, 13.5, 0.2); flag(F, c, v + h + 13, WP - 5);
    const gown = new THREE.LatheGeometry([[0.2, 0], [0.205, 0.03], [0.17, 0.2], [0.135, 0.42], [0.105, 0.58], [0.115, 0.66], [0.135, 0.74], [0.13, 0.8], [0.07, 0.845], [0.042, 0.865], [0.045, 0.885], [0.066, 0.92], [0.06, 0.965], [0.03, 0.995], [0, 1]].map(p => new THREE.Vector2(...p)), 12);
    const y = v + 0.45, z = WP + 0.75, X = q => c + (q - 0.5) * L;
    const stand = (q, H, m = M.marble) => { K.put(gown, m, F.at(X(q), y, z), F.yaw, H * 1.15, H, H * 0.8); for (const s of [-1, 1]) K.put(ball, m, F.at(X(q) + s * H * 0.14, y + H * 0.66, z + H * 0.06), F.yaw, H * 0.08, H * 0.32, H * 0.09, s * 0.5); };
    const sit = (q, H, s) => { K.put(gown, M.marble, F.at(X(q), y + H * 0.22, z - 0.1), F.yaw, H * 1.1, H * 0.82, H * 0.75); K.put(ball, M.marble, F.at(X(q) + s * H * 0.16, y + H * 0.42, z + 0.25), F.yaw, H * 0.5, H * 0.26, H * 0.36, s * -0.2); K.put(ball, M.marbled, F.at(X(q) + s * H * 0.28, y + H * 0.2, z + 0.3), F.yaw, H * 0.24, H * 0.46, H * 0.28); B(F, M.marbled, X(q) - s * 0.1, y, z - 0.2, H * 0.44, H * 0.3, 0.6); };
    const lie = (q, H, s) => { K.put(ball, M.marble, F.at(X(q), y + H * 0.24, z), F.yaw, H * 1.35, H * 0.42, H * 0.4, s * 0.12); K.put(ball, M.marble, F.at(X(q) + s * H * 0.5, y + H * 0.52, z), F.yaw, H * 0.36, H * 0.6, H * 0.36, -s * 0.4); K.put(ball, M.marble, F.at(X(q) + s * H * 0.58, y + H * 0.92, z), F.yaw, H * 0.22, H * 0.26, H * 0.24); };
    lie(0.17, 1.35, 1); stand(0.243, 2.0); stand(0.288, 2.7); stand(0.33, 2.45); sit(0.385, 2.9, -1); sit(0.42, 3.2, -1); stand(0.456, 3.75); stand(0.502, 4.25); sit(0.563, 3.5, 1); stand(0.608, 3.35); sit(0.648, 2.75, -1); sit(0.69, 2.45, 1); lie(0.752, 1.7, -1); lie(0.82, 1.0, 1); lie(0.875, 0.7, -1); lie(0.09, 0.7, 1);
    for (const [q, H] of [[0.482, 3.9], [0.446, 3.1], [0.625, 3.0]]) K.put(rod, M.gold, F.at(X(q), y, z + 0.35), 0, 0.09, H, 0.09); K.put(ball, M.gold, F.at(X(0.521), y + 3.1, z + 0.45), 0, 0.42, 0.42, 0.42); K.put(ball, M.gold, F.at(X(0.525), y + 0.5, z + 0.5), 0, 0.85, 0.85, 0.85); }

  // ── the wall behind the columns: the great door, the windows ──
  { const w = 0; B(F, dimL, 0, V0, w, 5.6, 9.2, 0.5); B(F, M.dark, 0, V0, w + 0.1, 3.7, 8.0, 0.5); B(F, dimL, 0, V0 + 9.2, w + 0.2, 7, 0.5, 1.2); for (const s of [-1, 1]) B(F, M.bronze, s * 1.0, V0, w + 0.15, 1.6, 5.4, 0.55);
    for (const u of [4.9, 9.7, 14.5, 19.4, 24.2, 29]) for (const s of [-1, 1]) win(F, 1, s * u, V0 + 2.4, w, 1.9, 3.9, 1, dimL, dimL);
    B(F, dimL, 0, V0, w, 73, 0.9, 0.4);
    for (const s of [-1, 1]) { const f = side(s * 35.8 + (s > 0 ? -0.3 : 0), 0, s < 0 ? -90 : 90), a = s < 0 ? -1 : 1; for (const x of [16.6, 20.6]) win(f, 1, a * x, V0 + 2.4, 0.05, 1.9, 3.9, 1, dimL, dimL); for (const u of [39.0, 43.4, 47.8]) win(F, 1, s * u, V0 + 2.4, 24.9, 1.9, 3.9, 1, dimL, dimL); } }
  // the steps up to the porch, between the wings
  for (let i = 0; i < 12; i++) B(F, i % 2 ? M.pl : M.p, 0.05, -0.6, 12 + (11 - i) * 0.19, 38, 0.6 + V0 * (i + 1) / 12, (11 - i) * 0.38 + 0.4);

  // ── the residences either side of the forecourt: three floors between pilasters, nine bays ──
  for (const [u, t] of [[-72.45, -90], [72.45, 90]]) { const f = side(u, 38, t), h = 14.4; B(f, M.p, 0, -1, 0.05, 35, h + 1, 0.3);
    for (let i = 0; i < 10; i++) pilaster(f, -16.6 + i * 3.69, 0.9, 0.2, 0.95, h - 2.9); for (let i = 0; i < 9; i++) { const x = -14.76 + i * 3.69; if (i === 4) { B(f, M.pl, x, 0, 0.3, 2.2, 3.7, 0.5); B(f, M.dark, x, 0, 0.45, 1.3, 2.8, 0.4); } else win(f, 0, x, 1.3, 0.2, 1.25, 2.4, 0, M.p, M.pl); win(f, 1, x, 5.4, 0.2, 1.3, 2.9, 1, M.p, M.pl); win(f, 2, x, 9.8, 0.2, 1.25, 1.5, 0, M.p, M.pl); }
    B(f, M.pl, 0, 4.4, 0.3, 35, 0.25, 0.5); B(f, M.p, 0, h - 2, 0.3, 35.2, 1.2, 0.6); cornice(f, M.p, M.pl, -17.6, 17.6, h - 0.9, 0.3, 0.7); B(f, M.p, 0, h, -0.4, 35, 0.9, 0.5); for (const x of [-12, -4, 4, 12]) B(f, M.p, x, h, -7, 2.2, 2.6, 1.1); }

  // ── the Great Court: its glass roof, triangle by triangle, from the walls to the drum (Foster and Partners, 2000) ──
  { const cu = 0.2, cw = -71.5, R = 22.2, X0 = -36.7, X1 = 36.8, W0 = -117.7, W1 = -20.3, N = 144, J = 16, pos = [], idx = [], ln = [];
    for (let j = 0; j <= J; j++) for (let i = 0; i < N; i++) { const t = j / J, a = (i + (j % 2) / 2) / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const e = Math.min(c > 0 ? (X1 - cu) / c : c < 0 ? (X0 - cu) / c : 1e9, s > 0 ? (W1 - cw) / s : s < 0 ? (W0 - cw) / s : 1e9), r = R + (e - R) * t, p = F.at(cu + c * r, 24 - 3 * t + 3.4 * 4 * t * (1 - t) * Math.min(1, (e - R) / 22), cw + s * r); pos.push(p.x, p.y, p.z); }
    for (let j = 0; j < J; j++) for (let i = 0; i < N; i++) { const o = j % 2, a = j * N + i, a1 = j * N + (i + 1) % N, d = (j + 1) * N + i, d1 = (j + 1) * N + (i + 1) % N; const T = o ? [[a, d1, d], [a, a1, d1]] : [[a, a1, d], [a1, d1, d]]; for (const q of T) idx.push(...q); ln.push(a, a1, a, d, ...(o ? [a, d1] : [a1, d])); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals();
    const m = new THREE.Mesh(q, new THREE.MeshPhongMaterial({ color: C3([88, 158, 146]), specular: 0xbfd8d4, shininess: 70, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false, emissive: C3([20, 44, 40]) })); m.renderOrder = 2; g.add(m);
    const l = new THREE.BufferGeometry(); l.setAttribute('position', q.attributes.position); l.setIndex(ln); const w = new THREE.LineSegments(l, new THREE.LineBasicMaterial({ color: C3([186, 214, 206]), transparent: true, opacity: 0.55 })); w.renderOrder = 3; g.add(w);
    const o = F.at(cu, 0, cw), turn = (P, m, n = 48) => { const k = new THREE.Mesh(new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), n), m); k.position.copy(o); g.add(k); };
    roof([[X0, W0], [X1, W0], [X1, W1], [X0, W1]].map(([u, w]) => { const p = F.at(u, 0, w); return [p.x, p.z]; }), V0, M.pl);
    turn([[21.6, 0], [21.6, 22.6], [22.4, 22.8], [22.4, 24.2], [20.4, 24.4]], M.marble, 64);
    // the Reading Room's dome (Sydney Smirke, 1857), ribbed, and its lantern
    const Rd = 19.8, y0 = 24.4, H = 9.4, P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 68 * DEG; P.push([Rd * Math.cos(a), y0 + H * Math.sin(a) / Math.sin(68 * DEG)]); } turn(P, dome, 60);
    const rib = []; for (let k = 0; k < 20; k++) for (let i = 0; i < 14; i++) { const a = k / 20 * Math.PI * 2, [r0, h0] = P[i], [r1, h1] = P[i + 1], A = o.clone().add(new THREE.Vector3(Math.cos(a) * r0, h0 + 0.08, Math.sin(a) * r0)), E = o.clone().add(new THREE.Vector3(Math.cos(a) * r1, h1 + 0.08, Math.sin(a) * r1)), d = E.clone().sub(A); K.put(rod, copper, A, Math.atan2(d.x, d.z), 0.34, d.length(), 0.34, 0, Math.acos(d.y / d.length())); }
    const rt = P[14][0], yt = P[14][1]; turn([[rt + 0.4, yt - 0.2], [rt + 0.4, yt + 1.3], [rt - 0.6, yt + 1.7], [1.6, yt + 3.0], [1.6, yt + 3.6], [0, yt + 3.8]], M.lead, 40); }

  // ── Montague Place: the King Edward VII galleries (Burnet, 1914), twenty engaged Ionic columns over a plain ground floor ──
  { const f = side(0, -180.2, 180), n = 20, a = 47, h = 21; B(f, M.p, 0, -1, 0.3, 98, 6.2, 1.2); B(f, M.pl, 0, 5.1, 0.5, 99, 0.4, 1.7); for (let i = 0; i < n; i++) { const x = -a + 2 * a * i / (n - 1); ionic(f, x, 5.5, 0.35, 1.25, 11.2); if (i < n - 1) { const c = x + a / (n - 1); win(f, 1, c, 6.8, 0, 1.7, 3.4, 1, M.p, M.pl); win(f, 0, c, 12.4, 0, 1.5, 2.4, 0, M.p, M.pl); if (i !== 9) win(f, 2, c, 1.6, 0.9, 1.5, 1.7, 0, M.p, M.pl); } }
    B(f, M.pl, 0, 0, 0.75, 4.2, 5.0, 1.0); B(f, M.dark, 0, 0, 0.95, 2.4, 3.9, 0.7); B(f, M.pl, 0, 16.7, 0.35, 98, 0.9, 1.7); B(f, M.p, 0, 17.6, 0.3, 98, 1.1, 1.4); cornice(f, M.p, M.pl, -49, 49, 18.7, 0.9, 0.9); B(f, M.p, 0, h - 1, -0.1, 98, 1.6, 0.9); }

  // ── the forecourt: paving, two lawns inside low walls, the railings and gates on Great Russell Street ──
  const flat = (m, u0, u1, w0, w1, y) => { const k = new THREE.Mesh(new THREE.PlaneGeometry(u1 - u0, w1 - w0).rotateX(-Math.PI / 2), m); k.position.copy(F.at((u0 + u1) / 2, y, (w0 + w1) / 2)); k.rotation.y = F.yaw; g.add(k); };
  flat(yard, -72, 72, 6, 65.4, 0.28); for (const s of [-1, 1]) { const a = 15, e = 56, w0 = 36, w1 = 57, c = s * (a + e) / 2; flat(lawn, Math.min(s * a, s * e), Math.max(s * a, s * e), w0, w1, 0.5); for (const w of [w0, w1]) B(F, M.p, c, -0.3, w, e - a + 0.8, 1.05, 0.8); for (const u of [a, e]) B(F, M.p, s * u, -0.3, (w0 + w1) / 2, 0.8, 1.05, w1 - w0); }
  { const t0 = canvas(64, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#17181b'; for (let i = 0; i < 4; i++) { x.fillRect(i * 16 + 5, 14, 6, h); x.fillStyle = '#c8982f'; x.beginPath(); x.moveTo(i * 16 + 8, 0); x.lineTo(i * 16 + 13, 16); x.lineTo(i * 16 + 3, 16); x.fill(); x.fillStyle = '#17181b'; } x.fillRect(0, 26, w, 6); x.fillRect(0, 112, w, 8); }); const W1 = 65.4;
    const rails = (a, e, h, y) => { const t = t0.clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set((e - a) / 0.64, 1); t.needsUpdate = true; const k = new THREE.Mesh(new THREE.PlaneGeometry(e - a, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, depthWrite: false })); k.position.copy(F.at((a + e) / 2, y + h / 2, W1)); k.rotation.y = F.yaw; g.add(k); };
    const pier = u => { B(F, M.p, u, -0.5, W1, 1.9, 4.2, 1.9); B(F, M.pl, u, 3.7, W1, 2.4, 0.35, 2.4); B(F, M.pl, u, 0, W1, 2.2, 0.8, 2.2); };
    for (const s of [-1, 1]) { pier(s * 4.4); pier(s * 13); for (const [a, e] of [[5.4, 12], [14, 68]]) { rails(Math.min(s * a, s * e), Math.max(s * a, s * e), 2.9, 0.75); B(F, M.p, s * (a + e) / 2, -0.4, W1, e - a, 1.15, 0.6); } pier(s * 69); rails(...(s < 0 ? [-3.4, -1.9] : [1.9, 3.4]), 3.4, 0.15); } }
  // the forecourt's lamps: a standard with three globes
  for (const [u, w] of [[-13, 34.5], [13, 34.5], [-13, 60], [13, 60]]) { B(F, M.p, u, 0, w, 1.3, 1.3, 1.3); K.put(rod, M.iron, F.at(u, 1.3, w), 0, 0.22, 3.6, 0.22); K.put(rod, M.iron, F.at(u - 0.8, 4.2, w), F.yaw, 0.1, 1.6, 0.1, -Math.PI / 2); for (const [x, y] of [[0, 5.3], [-0.8, 4.6], [0.8, 4.6]]) K.put(ball, M.lamp, F.at(u + x, y, w), 0, 0.55, 0.62, 0.55); }
  K.done();
  // (v1336) inside: the hall, the Great Court and Room 4 (museumrooms3d.js); all of the above out of the way while you're in
  const panes = [...g.children], name = 'British Museum', e = { name, label: 'the Great Court and Room 4', panes, ...museumRooms(g, wx(LON), wz(LAT), ALONG, G) }, i = INTERIORS.findIndex(q => q.name === name);
  if (i >= 0) INTERIORS[i] = e; else INTERIORS.push(e);
}
