// Buckingham Palace and the Victoria Memorial (v1332, asked: "Can you start on sharpening up buckingham palace?"), over the
// footprints OpenStreetMap has (b.parts), each front measured from photographs (Wikimedia Commons: the east front from the
// Memorial, the 2016 aerial view, the garden front in 2024): the 1913 east front in Portland stone, its seven bays a side
// between Corinthian pilasters, its pedimented pavilions and its balcony; the older palace behind in Bath stone round its
// courtyard, with the copper-roofed portico; the garden front and its bow; the forecourt's railings, gates and lamps; the
// Memorial in white marble with its gilded Victory. Local frame: u along the front (to the right as you face it), v up from
// the ground, w out toward the Mall, from the middle of the east front.
import * as THREE from 'three';

import { C3, mat, DEG, frame, canvas, pointIn, masonry } from './masonry3d.js';

export function fillPalace(g, b, wx, wz) {
  const G = b.g ?? 6, F = frame(wx(-0.1417704), wz(51.5013611), 326.6, G);
  const { K, PORT, grain, wallM, flute, M, sash, GL, box, pane, cyl, rod, balus, ball, cap, B, W, column, pilaster, balustrade, cornice, crest, pediment, arch, win, BATH, tri, flag } = masonry(g);

  // ── the bodies: every part's footprint, to its height, its walls the old palace's stone, the east wing's the new ──
  const parts = b.parts.map(p => ({ ...p, P: p.p.map(([lo, la]) => [wx(lo), wz(la)]) }));
  const TOP = { east: 22.3 }, topOf = p => p.k === 'east' ? TOP.east : p.k === 'portico' ? 0 : p.e >= 23 ? (p.k === 'ball' ? 18.5 : 20) : p.e >= 17 ? 16.3 : p.e;
  for (const p of parts) {
    if (p.k === 'portico' || p.k === 'bow') continue;
    const h = topOf(p), P = p.P, s = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)));
    const R = new THREE.ShapeGeometry(s); R.rotateX(-Math.PI / 2); R.translate(0, G + h, 0); g.add(new THREE.Mesh(R, M.lead));
    let A = 0; for (let i = 0; i < P.length; i++) { const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length]; A += x1 * z2 - x2 * z1; }
    const pos = [], uv = [], nor = [], Q = A > 0 ? P : [...P].reverse(), sm = p.k === 'east' ? M.p : M.b, sl = p.k === 'east' ? M.pl : M.bl;
    for (let i = 0; i < Q.length; i++) {
      const [ax, az] = Q[i], [bx, bz] = Q[(i + 1) % Q.length], L = Math.hypot(bx - ax, bz - az); if (L < 0.05) continue;
      const nx = (bz - az) / L, nz = -(bx - ax) / L, V = [[ax, G - 3, az, 0, -3], [bx, G - 3, bz, L, -3], [bx, G + h, bz, L, h], [ax, G + h, az, 0, h]];
      for (const j of [0, 2, 1, 0, 3, 2]) { pos.push(V[j][0], V[j][1], V[j][2]); uv.push(V[j][3] / 4.2, V[j][4] / 4.96); nor.push(nx, 0, nz); }
      // what shows of this wall, over whatever stands against it
      const mx = (ax + bx) / 2, mz = (az + bz) / 2; let v0 = 0; for (const q of parts) if (q !== p && pointIn(q.P, mx + nx * 1.2, mz + nz * 1.2)) v0 = Math.max(v0, q.k === 'portico' || q.k === 'bow' ? 99 : topOf(q)); if (h - v0 < 1) continue;
      const f = frame(mx, mz, 0, G); f.at = (u, v, w) => new THREE.Vector3(mx + (bx - ax) / L * -u + nx * w, G + v, mz + (bz - az) / L * -u + nz * w); f.yaw = Math.atan2(nx, nz);
      const [fu, fw] = F.to(mx, mz), out = F.to(mx + nx, mz + nz)[1] - fw, eastFront = p.k === 'east' && out > 0.9 && fw > -4, garden = out < -0.9 && fw < -112;
      if (eastFront || garden) continue;   // (drawn by hand, below)
      if (h > 9 && L > 0.8) { B(f, sl, 0, h - 0.9, 0.15, L + 0.3, 0.3, 0.7); B(f, sm, 0, h, -0.15, L, 0.95, 0.3); B(f, sl, 0, h + 0.95, -0.15, L + 0.1, 0.16, 0.44); if (v0 < 5) B(f, sl, 0, 6.2, 0.05, L, 0.28, 0.34); } else if (L > 0.8) B(f, sl, 0, h - 0.35, 0.1, L + 0.3, 0.35, 0.6);
      const n = Math.floor((L - 1.2) / 3.9); if (n < 1) continue; const sp = L / n;
      const rows = h > 17 && p.k === 'east' ? [[1.6, 2, 0, 0, 1.2], [8, 2.9, 0, 1, 1.35], [13.9, 2.6, 0, 1, 1.3], [18.7, 0.8, 2, 0, 1.2]] : h > 17 ? [[1.4, 2.5, 0, 0, 1.3], [7.2, 3.8, 1, 2, 1.5], [13.4, 1.6, 2, 0, 1.3], [16.6, 1.5, 2, 0, 1.2]] : h > 12 ? [[1.4, 2.5, 0, 0, 1.3], [7.2, 3.6, 1, 1, 1.4], [12.6, 1.5, 2, 0, 1.2]] : h > 9 ? [[1.4, 2.4, 0, 0, 1.3], [6.8, 2.4, 0, 0, 1.3]] : [[1.2, 2.6, 0, 0, 1.4]];
      for (let j = 0; j < n; j++) for (const [v, dv, k, hd, du] of rows) if (v > v0 + 0.4 && v + dv < h - 0.9) win(f, k, -L / 2 + sp * (j + 0.5), v, 0, du, dv, hd, sm, sl);
    }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); const wm = wallM[p.k === 'east' ? 'p' : 'b'].clone(); wm.side = THREE.DoubleSide; g.add(new THREE.Mesh(q, wm));
    if (p.k === 'ball' || p.k === 'slate') {   // the ballroom's hipped slates
      const cx = P.reduce((a, v) => a + v[0], 0) / P.length, cz = P.reduce((a, v) => a + v[1], 0) / P.length, ps = []; const at = (v, k, y) => [cx + (v[0] - cx) * k, y, cz + (v[1] - cz) * k];
      P.forEach((v, i) => { const e = P[(i + 1) % P.length], a = at(v, 0.96, G + h), c = at(e, 0.96, G + h), d = at(e, 0.42, G + h + 3.6), z = at(v, 0.42, G + h + 3.6); ps.push(...a, ...c, ...d, ...a, ...d, ...z, z[0], z[1], z[2], ...d, cx, G + h + 3.7, cz); });
      const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); r.computeVertexNormals(); g.add(new THREE.Mesh(r, mat([112, 112, 118], { side: THREE.DoubleSide }))); }
  }

  // ── the east front ── three planes: the pavilions, the wings set back, the middle standing out
  const PAV = 47.15, wP = 0, wW = -1.5, wC = 1.0, seg = [[-53.9, -40.4, wP], [-40.4, -9.45, wW], [-9.45, 9.45, wC], [9.45, 40.4, wW], [40.4, 53.9, wP]];
  for (const [a, e, w] of seg) {
    const c = (a + e) / 2, L = e - a; B(F, M.pd, c, -1, w + 0.1, L + 0.3, 2.1, 0.5);
    { const q = new THREE.PlaneGeometry(L, 23.4), U = q.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * L / 4.2, U.getY(i) * 23.4 / 4.96); const k = new THREE.Mesh(q, wallM.p); k.position.copy(F.at(c, 10.7, w)); k.rotation.y = F.yaw; g.add(k); for (const x of [a, e]) B(F, M.p, x + (x < c ? 0.05 : -0.05), -1, w - 1.05, 0.1, 23.4, 2.08); }   // (its face, dead flat: the footprint's a hand's breadth out here and there)
    for (let v = 1.7; v < 6.6; v += 0.6) B(F, M.groove, c, v, w, L + 0.02, 0.07, 0.06);   // (the ground floor's cut courses)
    B(F, M.pl, c, 6.75, w + 0.2, L + 0.6, 0.35, 1.0); balustrade(F, M.pl, a + 0.3, e - 0.3, 7.1, w + 0.75, 0.85);
    B(F, M.p, c, 19.75, w + 0.05, L, 1.5, 0.5); B(F, M.pl, c, 20.3, w + 0.1, L + 0.1, 0.12, 0.62); cornice(F, M.p, M.pl, a, e, 21.1, w);
    if (w === wW) { B(F, M.p, c, 22.4, w - 0.3, L, 0.8, 0.6); balustrade(F, M.pl, a, e, 23.2, w - 0.3, 1.05); }
  }
  for (const s of [-1, 1]) {
    const bay = 4.42, u0 = 9.45 + 2.2;
    for (let i = 0; i < 7; i++) {
      const u = s * (u0 + bay * i);
      win(F, 1, u, 7.95, wW, 1.4, 2.9, 2, M.p, M.pl); win(F, 0, u, 13.9, wW, 1.3, 2.6, 1, M.p, M.pl); win(F, 2, u, 18.7, wW, 1.35, 0.62, 0, M.p, M.p); win(F, 2, u, 4.95, wW, 1.15, 0.72, 0, M.p, M.pl);
      if (i === 3) arch(F, M.pl, u, 0, wW, 1.55, 3.4); else win(F, 0, u, 1.6, wW, 1.25, 2, 0, M.p, M.pl);
      if (i < 6) pilaster(F, u + s * bay / 2, 7.95, wW, 1.35, 11.75);
    }
    pilaster(F, s * 40.1, 7.95, wW, 0.9, 11.75); pilaster(F, s * 9.95, 7.95, wW, 0.8, 11.75);
    // the pavilions, two columns between square piers under a pediment
    const P0 = s * PAV; for (const d of [-1, 1]) { B(F, M.p, P0 + d * 5.45, 7.95, wP + 0.3, 2.5, 11.8, 1.1); B(F, M.pl, P0 + d * 5.45, 18.5, wP + 0.35, 2.7, 1.2, 1.3); column(F, M.col, M.pl, P0 + d * 1.72, 7.95, wP + 0.75, 1.25, 11.8); }
    for (const d of [-3.35, 0, 3.35]) { win(F, 1, P0 + d, 7.95, wP, 1.4, 2.9, d ? 1 : 2, M.p, M.pl); win(F, 0, P0 + d, 13.9, wP, 1.3, 2.6, d ? 0 : 1, M.p, M.pl); win(F, 2, P0 + d, 18.7, wP, 1.3, 0.6, 0, M.p, M.p); win(F, 2, P0 + d, 4.95, wP, 1.15, 0.72, 0, M.p, M.pl); if (d) win(F, 0, P0 + d, 1.6, wP, 1.25, 2, 0, M.p, M.pl); }
    B(F, M.dark, P0, 0, wP + 0.05, 1.7, 3.4, 0.2); B(F, M.pl, P0, 3.5, wP + 0.4, 2.8, 0.3, 1.2);
    pediment(F, M.pl, M.p, P0, 22.4, wP + 1.0, 14.8, 2.9, 1.6, true); B(F, M.p, P0, 22.3, wP - 4.2, 13.6, 3.0, 7.0); B(F, M.pl, P0, 25.3, wP - 4.2, 13.9, 0.3, 7.3);
  }
  // the middle: the balcony, four giant supports and the royal arms
  for (const d of [-1, 1]) { column(F, M.col, M.pl, d * 1.85, 7.95, wC + 0.8, 1.3, 11.8); B(F, M.p, d * 5.55, 7.95, wC + 0.3, 1.5, 11.8, 1.1); B(F, M.pl, d * 5.55, 18.5, wC + 0.35, 1.75, 1.2, 1.35); B(F, M.p, d * 8.65, 7.95, wC + 0.3, 1.6, 11.8, 1.0); B(F, M.pl, d * 8.65, 18.5, wC + 0.35, 1.8, 1.2, 1.25);
    K.put(ball, M.pl, F.at(d * 7.1, 16.9, wC + 0.1), F.yaw, 1.3, 1.5, 0.35); K.put(ball, M.p, F.at(d * 7.1, 16.9, wC + 0.24), F.yaw, 0.7, 0.9, 0.35); arch(F, M.pl, d * 5.6, 0, wC, 0.95, 3.0); }
  for (const d of [-3.65, 0, 3.65]) { win(F, 1, d, 7.95, wC, 1.5, 3.0, 2, M.p, M.pl); win(F, 0, d, 13.9, wC, 1.4, 2.7, d ? 1 : 2, M.p, M.pl); win(F, 2, d, 18.7, wC, 1.2, 0.62, 0, M.p, M.p); }
  arch(F, M.pl, 0, 0, wC, 1.9, 3.6);
  B(F, M.pl, 0, 6.6, wC + 1.3, 13.2, 0.5, 2.6); for (let d = -6; d <= 6; d += 2) B(F, M.p, d, 5.7, wC + 0.9, 0.5, 0.95, 1.6); balustrade(F, M.pl, -6.5, 6.5, 7.1, wC + 2.35, 1.05);   // (the balcony)
  pediment(F, M.pl, M.p, 0, 22.5, wC + 1.0, 20.4, 4.0, 1.8, true); B(F, M.p, 0, 22.3, wC - 5, 19.0, 4.9, 8.5); B(F, M.pl, 0, 27.2, wC - 5, 19.3, 0.35, 8.8);
  K.put(rod, M.marbled, F.at(0, 27.4, wC - 5), 0, 0.22, 15, 0.22); K.put(ball, M.gold, F.at(0, 42.5, wC - 5), 0, 0.45, 0.45, 0.45);
  flag(F, 0, 40.9, wC - 5);

  // ── the grand entrance in the courtyard: coupled columns over a glazed porch, a pediment, a copper roof ──
  { const w = -76.4; B(F, M.b, 0, -1, w - 5.4, 17.4, 7.4, 10.8); for (const d of [-5.4, 0, 5.4]) W(F, 0, d, 0.6, w + 0.05, 3.2, 4.9); for (const d of [-8, -2.7, 2.7, 8]) B(F, M.bl, d, 0, w, 1.3, 6.2, 0.5); B(F, M.bl, 0, 6.2, w - 5.2, 18.2, 0.4, 11.6); balustrade(F, M.bl, -8.6, 8.6, 6.6, w + 0.2, 0.9);
    for (const d of [-7.7, -6.3, -2.3, -0.95 + 0, 0.95, 2.3, 6.3, 7.7]) column(F, M.colb, M.bl, d, 6.6, w - 0.9, 0.95, 9.2); for (const s of [-1, 1]) column(F, M.colb, M.bl, s * 7.7, 6.6, w - 5, 0.95, 9.2);
    B(F, M.b, 0, 6.6, w - 10.6, 17.4, 9.4, 0.6); for (const d of [-5.2, 0, 5.2]) win(F, 1, d, 7.0, w - 10.3, 1.7, 4.4, d ? 1 : 2, M.b, M.bl);
    B(F, M.b, 0, 15.8, w - 5.2, 17.6, 1.5, 11); cornice(F, M.b, M.bl, -8.8, 8.8, 16.6, w + 0.2, 0.8); pediment(F, M.bl, M.b, 0, 17.8, w + 0.5, 18.8, 3.4, 11.5, true);
    const a = Math.atan2(3.4, 9.4); for (const s of [-1, 1]) B(F, M.copper, s * 4.8, 19.95, w - 5.2, 10.4, 0.16, 12.2, -s * a); }

  // ── the garden front ── (facing the other way: u runs to the right as you face it from the lawn)
  const c0 = F.at(0, 0, -121.4), Q = frame(c0.x, c0.z, 146.6, G);
  { const wing = 16.3, mid = 20;
    for (const [a, e, h] of [[-53.6, -27.6, wing], [-27.6, 27.6, mid], [27.6, 53.6, wing]]) {
      const c = (a + e) / 2, L = e - a; for (let v = 1.2; v < 5.4; v += 0.62) B(Q, M.groovb, c, v, 0, L, 0.07, 0.08); B(Q, M.bl, c, 5.5, 0.2, L, 0.35, 0.9); balustrade(Q, M.bl, a, e, 5.85, 0.6, 0.85);
      B(Q, M.b, c, 14.2, 0.1, L, 0.9, 0.5); cornice(Q, M.b, M.bl, a, e, 15.0, 0.05, 0.9); if (h === wing) balustrade(Q, M.bl, a, e, 16.4, -0.2, 1.0); else { B(Q, M.bl, c, 19.6, 0.1, L + 0.4, 0.4, 0.9); B(Q, M.b, c, 20, -0.4, L, 0.8, 0.5); } }
    B(Q, M.b, 0, 19.8, -4.5, 13.5, 3.6, 9); B(Q, M.bl, 0, 23.4, -4.5, 14.1, 0.35, 9.6);
    for (const s of [-1, 1]) {
      for (const u of [31.2, 35.6, 40.0]) { win(Q, 0, s * u, 1.4, 0, 1.4, 2.7, 0, M.b, M.bl); win(Q, 1, s * u, 6.7, 0, 1.6, 3.9, 1, M.b, M.bl); win(Q, 2, s * u, 12.1, 0, 1.4, 1.3, 0, M.b, M.bl); }
      win(Q, 0, s * 44, 1.4, 0, 1.4, 2.7, 0, M.b, M.bl);
      for (const u of [10.4, 14.2, 18.0]) { win(Q, 0, s * u, 1.4, 0, 1.4, 2.7, 0, M.b, M.bl); win(Q, 1, s * u, 6.7, 0, 1.6, 3.9, 1, M.b, M.bl); win(Q, 2, s * u, 17.0, 0, 1.4, 1.6, 0, M.b, M.bl); }
      B(Q, M.bl, s * 14.2, 12, 0.05, 10, 1.7, 0.25); for (let k = 0; k < 12; k++) K.put(ball, M.b, Q.at(s * (9.8 + k * 0.8), 12.8, 0.18), 0, 0.42, 1.15, 0.3);   // (the long relief, its figures)
      for (const [m, H] of [[24.2, mid], [50.2, wing]]) {   // the columned pavilions: two pairs, a window between
        B(Q, M.b, s * m, -1, 0.5, 6.9, 6.6, 1.6); B(Q, M.bl, s * m, 5.55, 0.7, 7.3, 0.35, 2.2); for (const d of [-2.9, -1.75, 1.75, 2.9]) column(Q, M.colb, M.bl, s * m + d, 5.9, 0.95, 0.9, 8.4);
        win(Q, 1, s * m, 6.7, 0, 1.6, 3.9, 2, M.b, M.bl); win(Q, 0, s * m, 1.4, 1.3, 1.4, 2.7, 0, M.b, M.bl); B(Q, M.b, s * m, 14.3, 0.75, 7.0, 0.8, 1.6); cornice(Q, M.b, M.bl, s * m - 3.5, s * m + 3.5, 15.0, 1.2, 0.9); B(Q, M.b, s * m, 16.3, 0.3, 6.8, 1.1, 1.5); if (H === mid) win(Q, 2, s * m, 17.0, 1.05, 1.4, 1.6, 0, M.b, M.bl); } }
    // the bow: a half round of columns under a copper saucer
    const R = 6.9, o = Q.at(0, 0, 0), half = (r, h, y, m, o2 = {}) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(o2.top ?? r, r, h, 36, 1), m); k.position.set(o.x, G + y + h / 2, o.z); g.add(k); };
    half(R + 0.35, 6.6, -1, wallM.b); half(R + 0.8, 0.35, 5.5, M.bl); half(R - 0.5, 9, 5.8, wallM.b); half(R + 0.3, 0.9, 14.2, M.b); half(R + 0.95, 0.4, 15.4, M.bl); half(R + 0.3, 0.5, 15, M.b); half(R + 0.1, 0.9, 15.8, M.b); half(R + 0.3, 0.2, 16.7, M.bl);
    { const d = new THREE.Mesh(new THREE.SphereGeometry(R - 0.2, 32, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.copper); d.scale.y = 0.36; d.position.set(o.x, G + 16.8, o.z); g.add(d); }
    const face = a => { const p = a => Q.at(Math.sin(a), 0, Math.cos(a)).sub(Q.at(0, 0, 0)), n = p(a), yaw = Math.atan2(n.x, n.z), t = p(a + Math.PI / 2); return { yaw, at: (u, v, w) => new THREE.Vector3(o.x + n.x * w + t.x * u, G + v, o.z + n.z * w + t.z * u) }; };
    for (const a of [-75, -45, -15, 15, 45, 75]) column(face(a * DEG), M.colb, M.bl, 0, 5.9, R - 0.05, 0.9, 8.3); for (const a of [-60, -30, 0, 30, 60]) { const f = face(a * DEG); win(f, 1, 0, 6.6, R - 0.45, 1.5, 4.6, 0, M.b, M.bl); win(f, 0, 0, 1.3, R + 0.4, 1.4, 2.7, 0, M.b, M.bl); } }

  // ── the forecourt: red asphalt, sentries, the railings with their gilded tips, the gates and lamps ──
  const flat = (m, u0, u1, w0, w1, y) => { const k = new THREE.Mesh(new THREE.PlaneGeometry(u1 - u0, w1 - w0).rotateX(-Math.PI / 2), m); k.position.copy(F.at((u0 + u1) / 2, y, (w0 + w1) / 2)); k.rotation.y = F.yaw; g.add(k); };
  flat(M.tarmac, -58, 58, 0, 37.5, 0.3); flat(M.tarmac, -39.5, 39.5, -77, -15.5, 0.35); flat(M.pave, -55, 55, -1.5, 2.6, 0.34);
  { flat(M.tarmac, -36, 36, 37.5, 97.8, 0.24); const d = new THREE.Mesh(new THREE.CircleGeometry(36, 48).rotateX(-Math.PI / 2), M.tarmac); d.position.copy(F.at(-0.8, 0.26, 97.8)); g.add(d); }   // (the red asphalt runs on out round the Memorial)
  const rail = canvas(64, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#1b1c20'; for (let i = 0; i < 4; i++) x.fillRect(i * 16 + 6, 16, 4, h - 16); x.fillRect(0, 30, w, 5); x.fillRect(0, 100, w, 5); x.fillStyle = '#e2b041'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * 16 + 8, 0); x.lineTo(i * 16 + 13, 14); x.lineTo(i * 16 + 8, 21); x.lineTo(i * 16 + 3, 14); x.fill(); } }, true);
  const fence = (a, e, wa, we, h = 2.7, y = 0.7) => { const A = F.at(a, y, wa), E = F.at(e, y, we), L = A.distanceTo(E), t = rail.clone(); t.repeat.set(L / 0.6, 1); t.needsUpdate = true; const k = new THREE.Mesh(new THREE.PlaneGeometry(L, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide })); k.position.copy(A).add(E).multiplyScalar(0.5); k.position.y += h / 2; k.rotation.y = Math.atan2(-(E.z - A.z), E.x - A.x); g.add(k);
    const s = new THREE.Mesh(new THREE.BoxGeometry(L, 1.2, 0.5), M.pl); s.position.copy(k.position); s.position.y = G + 0.15; s.rotation.y = k.rotation.y; g.add(s); };
  const lantern = (u, v, w, k) => { K.put(rod, M.iron, F.at(u, v, w), 0, 0.14 * k, 1.0 * k, 0.14 * k); K.put(cap, M.lamp, F.at(u, v + 1.0 * k, w), 0, 0.5 * k, 0.62 * k, 0.5 * k); K.put(cap, M.iron, F.at(u, v + 1.62 * k, w), 0, 0.42 * k, 0.12 * k, 0.42 * k); K.put(ball, M.gold, F.at(u, v + 1.85 * k, w), 0, 0.2 * k, 0.3 * k, 0.2 * k); };
  const pier = (u, w, d, h, big) => { B(F, M.pl, u, -0.5, w, d, h + 0.5, d); B(F, M.p, u, 0, w, d + 0.35, 0.8, d + 0.35); B(F, M.pl, u, h, w, d + 0.4, 0.3, d + 0.4); B(F, M.marbled, u, h * 0.45, w, d * 0.55, h * 0.38, d + 0.2);
    if (big) { K.put(ball, M.pl, F.at(u, h + 0.9, w), 0, d * 1.1, 1.5, d * 1.1); lantern(u, h + 2.6, w, 1.25); K.put(rod, M.iron, F.at(u, h + 1.4, w), 0, 0.2, 1.4, 0.2); for (const s of [-1, 1]) { B(F, M.iron, u + s * 0.55, h + 2.3, w, 1.1, 0.09, 0.09); lantern(u + s * 1.1, h + 2.0, w, 0.95); } for (const s of [-1, 1]) lantern(u, h + 2.0, w + s * 1.1, 0.95); } else { K.put(rod, M.iron, F.at(u, h + 0.3, w), 0, 0.2, 0.8, 0.2); lantern(u, h + 0.9, w, 1.1); } };
  const gate = (u0, u1, w, h) => { fence(u0, u1, w, w, h, 0.2); const c = (u0 + u1) / 2; for (const s of [-1, 1]) { K.put(ball, M.gold, F.at(c + s * (u1 - u0) / 4, h * 0.55, w + 0.05), F.yaw, 1.5, 1.7, 0.16); K.put(ball, M.red, F.at(c + s * (u1 - u0) / 4, h * 0.55, w + 0.1), F.yaw, 0.6, 0.8, 0.14); } };
  const w1 = 38; for (const s of [-1, 1]) { pier(s * 4.2, w1, 1.7, 5.6, true); pier(s * 6.9, w1, 0.95, 3.6); pier(s * 19.9, w1, 0.95, 3.6); pier(s * 33.5, w1, 1.6, 5, true); pier(s * 40, w1, 1.6, 5, true); pier(s * 53, w1, 0.95, 3.6); pier(s * 60, w1 - 5, 0.95, 3.6); pier(s * 61, w1 - 20, 0.95, 3.6);
    const L = (a, e, x = w1, y = w1) => s < 0 ? fence(-e, -a, y, x) : fence(a, e, x, y); L(5, 6.5); L(7.4, 19.4); L(20.4, 32.7); L(40.8, 52.5); L(53.5, 59.7, w1, w1 - 5); L(60, 61, w1 - 5, w1 - 20); if (s > 0) gate(34.3, 39.2, w1, 4.3); else gate(-39.2, -34.3, w1, 4.3);
    // a sentry of the King's Guard at his box, either side
    for (const u of [20.6, 29.2]) { const x = s * u; B(F, M.iron, x, 0.3, 0.2, 1.15, 2.5, 1.1); K.put(tri, M.iron, F.at(x, 2.8, -0.4), F.yaw, 1.4, 0.6, 1.3); B(F, M.dark, x, 0.4, 0.76, 0.75, 2.1, 0.06); if (u === 20.6) { B(F, M.iron, x, 0.3, 1.5, 0.38, 0.85, 0.26); K.put(rod, M.red, F.at(x, 1.1, 1.5), 0, 0.5, 0.72, 0.36); K.put(ball, mat([214, 170, 146]), F.at(x, 1.93, 1.5), 0, 0.24, 0.3, 0.26); K.put(ball, M.iron, F.at(x, 2.16, 1.48), 0, 0.36, 0.5, 0.38); } } }
  gate(-3.35, 3.35, w1, 5.2);

  // ── the Victoria Memorial, on the front's own centre line, 98 m out ──
  { const V = F.at(-0.8, 0, 97.8), E = frame(V.x, V.z, 326.6, G - 0.2), ring = (r0, r1, h, y, m) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 56), m); k.position.set(V.x, G - 0.2 + y + h / 2, V.z); g.add(k); return k; };
    for (let i = 0; i < 5; i++) ring(16 - i * 0.45, 16 - i * 0.45, 0.32 + (i ? 0 : 1), i ? i * 0.32 : -1, i % 2 ? M.marble : M.marbled);
    for (let i = 0; i < 6; i++) ring(9.6 - i * 0.42, 9.6 - i * 0.42, 0.24, 1.6 + i * 0.24, i % 2 ? M.marble : M.marbled);
    const bronzes = [];
    for (const s of [-1, 1]) {   // the two crescent pools, either side
      const sh = new THREE.Shape(), r0 = 16.2, r1 = 24, a0 = 62 * DEG, N = 24; for (let i = 0; i <= N; i++) { const a = -a0 + 2 * a0 * i / N; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r1, Math.sin(a) * r1 * 0.92); } for (let i = N; i >= 0; i--) { const a = -a0 + 2 * a0 * i / N; sh.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); }
      const q = new THREE.ShapeGeometry(sh); q.rotateX(-Math.PI / 2); const k = new THREE.Mesh(q, M.water); k.position.set(V.x, G + 0.75, V.z); k.rotation.y = E.yaw + (s > 0 ? 0 : Math.PI); g.add(k);
      for (let i = 0; i < 40; i++) { const a = -a0 + 2 * a0 * (i + 0.5) / 40, u = Math.cos(a) * 24.2 * s, w = Math.sin(a) * 24.2 * 0.92; K.put(box, M.marble, E.at(u, -0.6, w), E.yaw - s * a * 1 + (s > 0 ? Math.PI / 2 : -Math.PI / 2) * -1, 1.5, 1.95, 0.7); const u2 = Math.cos(a) * 16.2 * s, w2 = Math.sin(a) * 16.2; K.put(box, M.marble, E.at(u2, 0, w2), E.yaw - s * a + (s > 0 ? -Math.PI / 2 : Math.PI / 2), 1.0, 2.6, 0.6); }
      for (const t of [-1, 1]) {   // a bronze figure and her lion at each corner
        const u = s * 9.4, w = t * 13.6; B(E, M.marble, u, 0, w, 2.6, 3.4, 3.6); const L = u + 0.55, y = 3.4;   // the lion, walking: legs, body, mane, head, muzzle, tail
        for (const [a, z] of [[-0.28, 0.75], [0.28, 0.95], [-0.28, -0.95], [0.28, -0.7]]) K.put(rod, M.bronze, E.at(L + a, y, w + t * z), 0, 0.3, 1.25, 0.34); K.put(ball, M.bronze, E.at(L, y + 1.45, w - t * 0.1), E.yaw, 0.85, 0.95, 2.5); K.put(ball, M.bronze, E.at(L, y + 1.85, w + t * 1.0), E.yaw, 1.05, 1.35, 1.0); K.put(ball, M.bronze, E.at(L, y + 2.15, w + t * 1.45), E.yaw, 0.62, 0.66, 0.7); K.put(ball, M.bronze, E.at(L, y + 2.0, w + t * 1.78), E.yaw, 0.36, 0.34, 0.45); K.put(rod, M.bronze, E.at(L, y + 0.5, w - t * 1.4), 0, 0.09, 1.2, 0.09);
        bronzes.push([u - 0.55, y, w, s]); } }
    ring(6.6, 6.1, 2.2, 3.0, M.marble); ring(5.6, 5.2, 2.6, 5.2, M.marble); ring(6.0, 6.0, 0.4, 7.8, M.marbled); ring(4.6, 4.2, 0.9, 8.2, M.marble);
    // (the pylon, below)
    // the pylon, tapering, its niche, and its cornice
    { const k = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 3.0, 9.6, 4).rotateY(Math.PI / 4), M.marble); k.position.copy(E.at(0, 13.4, 0)); k.rotation.y = E.yaw; g.add(k); } B(E, M.marbled, 0, 18.0, 0, 4.5, 0.4, 4.5); B(E, M.marble, 0, 18.4, 0, 4.0, 0.7, 4.0);
    const lathe = P => new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), 16), gown = lathe([[0.2, 0], [0.205, 0.03], [0.17, 0.2], [0.135, 0.42], [0.105, 0.58], [0.115, 0.66], [0.135, 0.74], [0.13, 0.8], [0.07, 0.845], [0.042, 0.865], [0.045, 0.885], [0.066, 0.92], [0.06, 0.965], [0.03, 0.995], [0, 1]]);
    const robe = (f, m, u, v, w, h, k = 1) => { K.put(gown, m, f.at(u, v, w), f.yaw, h * k * 1.1, h, h * k * 0.9); for (const s of [-1, 1]) K.put(ball, m, f.at(u + s * h * 0.14 * k, v + h * 0.66, w + h * 0.05), f.yaw, h * 0.075, h * 0.3, h * 0.09, s * 0.35); };
    for (const [u, v, w, s] of bronzes) { robe(E, M.bronze, u, v, w, 3.3, 0.85); K.put(rod, M.bronze, E.at(u, v + 2.4, w), E.yaw, 0.17, 1.2, 0.17, s * 2.2); }
    // Victoria on her throne, facing the Mall; Justice, Truth and Motherhood on the other sides
    B(E, M.marbled, 0, 9.1, 2.6, 2.8, 5.4, 1.3); K.put(rod, M.marbled, E.at(0, 14.5, 1.95), E.yaw, 2.8, 1.3, 2.8, 0, Math.PI / 2); robe(E, M.marble, 0, 9.9, 3.45, 4.9, 1.25);   // (she sits: her lap and knees forward, her gown falling from them)
    K.put(gown, M.marble, E.at(0, 9.1, 4.35), E.yaw, 5.4, 4.1, 4.2); B(E, M.marble, 0, 11.0, 3.95, 1.5, 0.75, 1.5); for (const s of [-1, 1]) { B(E, M.marbled, s * 1.25, 9.1, 3.4, 0.4, 3.0, 2.2); K.put(ball, M.marbled, E.at(s * 1.25, 12.2, 4.4), E.yaw, 0.5, 0.5, 0.5); } K.put(ball, M.gold, E.at(1.2, 12.55, 4.4), E.yaw, 0.32, 0.32, 0.32);
    for (const a of [90, 180, 270]) { const c = Math.cos(a * DEG), s = Math.sin(a * DEG), f = { yaw: E.yaw + a * DEG, at: (u, v, w) => E.at(u * c + w * s, v, -u * s + w * c) }; robe(f, M.marble, 0, 9.1, 3.1, 4.2); robe(f, M.marble, -1.25, 9.1, 3.2, 2.8); robe(f, M.marble, 1.25, 9.1, 3.2, 2.8); }
    // all gilded: Courage and Constancy with their eagles, the globe, and Victory, wings up
    for (const s of [-1, 1]) { robe(E, M.gold, s * 1.25, 19.1, 0, 2.3, 1.2); robe(E, M.gold, 0, 19.1, s * 1.2, 1.7, 1.2); } K.put(ball, M.gold, E.at(0, 21.2, 0), 0, 1.25, 1.25, 1.25); robe(E, M.gold, 0, 21.7, 0, 3.0);
    for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.8, 0.5, 1.7, 2.3); sh.quadraticCurveTo(1.5, 0.6, 1.2, 0.1); sh.quadraticCurveTo(0.7, -0.7, 0, -0.6); const k = new THREE.Mesh(new THREE.ShapeGeometry(sh, 10), M.gold.clone()); k.material.side = THREE.DoubleSide; k.position.copy(E.at(0, 23.9, -0.25)); k.scale.set(s, 1, 1); k.rotation.y = E.yaw + s * 0.25; g.add(k); } K.put(rod, M.gold, E.at(0.35, 23.9, 0.1), E.yaw, 0.13, 1.5, 0.13, -0.3); }
  K.done();
}
// where trees may not stand: the forecourt, the courtyard, the Memorial (world x, z, radius)
export function clearings(b, wx, wz) { const F = frame(wx(-0.1417704), wz(51.5013611), 326.6, 0); return [[0, 97.8, 27], [0, 22, 24], [-34, 22, 24], [34, 22, 24], [0, 60, 24], [0, -46, 28], [-30, -46, 14], [30, -46, 14], [0, -150, 32], [-42, -146, 26], [42, -146, 26], [0, -200, 34], [-45, -195, 26], [45, -195, 26], [0, -260, 40], [-60, -250, 34], [60, -250, 34], [0, -168, 34], [-24, -172, 30], [24, -172, 30], [-70, -165, 22], [70, -165, 22]].map(([u, w, r]) => { const p = F.at(u, 0, w); return [p.x, p.z, r]; }); }
