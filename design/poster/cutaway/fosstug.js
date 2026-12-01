// A Foss Maritime ASD-90 ship-assist tug for the cutaway poster (asked: "a Foss Maritime tug ... as accurate in detail
// as possible"): Rachael Allen, one of the four ASD-90s (Jensen Maritime design, Nichols Brothers, 2021) that work San
// Francisco Bay. Published figures (Baird Maritime; Professional Mariner; Foss): 103 ft 9 in (31.6 m) long, 40 ft
// (12.2 m) beam, 19.5 ft (5.9 m) draught, two Kongsberg Z-drives. The rest drawn from photographs of her (Baird
// Maritime's review, 2021): the hull black, heavy black fendering (a cylinder round the bow, a fender along the sheer,
// tyres aft), red antifouling under the water; the main deckhouse white with a green band along its top; above it, the
// wheelhouse with windows all round and skylights in its roof, a black mast with two radars; aft of it a casing, green
// above white, with the Foss emblem on its side and two raked stainless exhaust cones; her name and SEATTLE, WA on each
// quarter; the bow winch on the foredeck. Underwater: a skeg forward, the two drives aft in nozzles.
// Model frame: metres, bow towards -z, y up from the waterline, x to starboard.
import * as THREE from 'three';

export function fossTug({ name = 'RACHAEL ALLEN', port = 'SEATTLE, WA' } = {}) {
  const g = new THREE.Group();
  const L = 31.6, B = 12.2, zb = -L / 2, zs = L / 2;
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
  const black = M(0x1b1c1e, { roughness: 0.7 }), rubber = M(0x141414, { roughness: 0.95 }), red = M(0x8e3b26, { roughness: 0.8 });
  const white = M(0xf2f2ee, { roughness: 0.45, emissive: 0x3a3a38 }), green = M(0x0f5a3c, { roughness: 0.45, emissive: 0x06281a }), steel = M(0xc7c9cb, { metalness: 0.75, roughness: 0.28 });
  // (white and green with a little light of their own: on the poster her lit side is the far one)
  const glass = M(0x15202a, { roughness: 0.08, metalness: 0.4 }), deckM = M(0x6d7073, { roughness: 0.85 }), grey = M(0x9a9da0);
  const box = (w, h, d, x, y, z, m) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y, z); g.add(k); return k; };

  // ── the hull: stations along her, each a section from the sheer down to a flat bottom ──
  // half-breadth in plan: a broad elliptical bow (the first 7 m), parallel, a square stern with rounded corners
  const half = z => { const bowL = 7.5, r = 2.6;
    if (z < zb + bowL) { const t = (z - (zb + bowL)) / bowL; return B / 2 * Math.sqrt(Math.max(0, 1 - t * t)) * 0.98 + 0.02 * B / 2; }
    if (z > zs - r) { const t = z - (zs - r); return B / 2 - r + Math.sqrt(Math.max(0, r * r - t * t)); }
    return B / 2; };
  const sheer = z => { const f = (z - zb) / L; return 1.35 + 2.7 * Math.pow(Math.max(0, 1 - f / 0.45), 1.8); };   // (4 m at the bow, 1.35 m aft)
  const keel = z => { const f = (z - zb) / L; return -3.9 + 2.6 * Math.pow(Math.max(0, 1 - f / 0.28), 2) + 1.2 * Math.pow(Math.max(0, (f - 0.78) / 0.22), 1.5); };   // (the forefoot rising; the stern lifting for the drives)
  const NZ = 64, zs_ = [...Array(NZ + 1)].map((_, i) => zb + 0.02 + (L - 0.04) * (1 - Math.cos(Math.PI * i / NZ)) / 2);
  // each section: [x factor, y] pairs from the deck edge round the bilge to the centreline
  const sect = z => { const b = half(z), s = sheer(z), k = keel(z); return [[1, s], [1, 0.4], [0.99, -0.6], [0.94, k + 1.4], [0.8, k + 0.45], [0.55, k + 0.08], [0.0, k]].map(([fx, y]) => [fx * b, y]); };
  { const pos = [], col = []; const cB = new THREE.Color(0x1b1c1e), cR = new THREE.Color(0x8e3b26), cBoot = new THREE.Color(0xb8b8b0);
    const S = zs_.map(sect), NS = S[0].length;
    const put = (x, y, z) => { pos.push(x, y, z); const c = y < -0.15 ? cR : y < 0.05 ? cBoot : cB; col.push(c.r, c.g, c.b); };
    for (const side of [1, -1]) for (let i = 0; i < NZ; i++) for (let j = 0; j < NS - 1; j++) {
      const a = S[i][j], b = S[i + 1][j], c = S[i + 1][j + 1], d = S[i][j + 1], za = zs_[i], zb_ = zs_[i + 1];
      const q = [[a, za], [b, zb_], [c, zb_], [a, za], [c, zb_], [d, za]];
      if (side < 0) q.reverse();
      for (const [[x, y], z] of q) put(side * x, y, z);
    }
    // the transom: the last section closed flat; the deck on top
    const last = S[NZ];
    for (let j = 0; j < NS - 1; j++) for (const side of [1, -1]) { const tri = [[0, keel(zs)], last[j], last[j + 1]]; for (const [x, y] of (side > 0 ? tri : tri.reverse())) put(side * x, y, zs - 0.02); }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); hg.computeVertexNormals();
    g.add(new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, side: THREE.DoubleSide })));
    // the deck: a fan of strips across at a little under the sheer
    const dp = [];
    for (let i = 0; i < NZ; i++) { const z0 = zs_[i], z1 = zs_[i + 1], b0 = half(z0) - 0.25, b1 = half(z1) - 0.25, y0 = sheer(z0) - 0.9, y1 = sheer(z1) - 0.9;
      dp.push(-b0, y0, z0, b0, y0, z0, b1, y1, z1, -b0, y0, z0, b1, y1, z1, -b1, y1, z1); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); dg.computeVertexNormals();
    g.add(new THREE.Mesh(dg, new THREE.MeshStandardMaterial({ color: 0x6d7073, roughness: 0.85, side: THREE.DoubleSide })));
  }
  const deckY = z => sheer(z) - 0.9;
  // ── fendering: the bow's big cylinder, the sheer fender the length of her, tyres along her quarters, the stern's ──
  const edge = (z0, z1, dy, out, n = 40) => { const pts = []; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; pts.push(new THREE.Vector3(half(z) + out, sheer(z) + dy, z)); } return pts; };
  const tube = (pts, r, m) => g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, r, 12), m));
  { const bow = []; for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 + Math.PI * i / 40, z = zb + 7.5 - 7.6 * Math.cos(a) * 1, x = B / 2 * Math.sin(a) * 1.02; bow.push(new THREE.Vector3(x * 1.03, sheer(zb + 0.3) - 0.95, zb + 7.5 - 7.75 * Math.cos(a))); }
    tube(bow, 0.95, rubber); }   // (the bow cylinder: about 1.9 m across)
  for (const s of [1, -1]) {
    const pts = edge(zb + 6.5, zs - 2.2, -0.35, 0.28).map(p => (p.x *= s, p));
    tube(pts, 0.36, rubber);
    for (let z = zs - 15.5; z < zs - 7.6; z += 2.3) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.27, 10, 20), rubber); t.position.set(s * (half(z) + 0.22), -0.42, z); t.rotation.y = Math.PI / 2; g.add(t); }   // tyres
  }
  { const st = []; for (let i = 0; i <= 30; i++) { const a = -Math.PI / 2 + Math.PI * i / 30; const x = (B / 2 - 0.4) * Math.sin(a), z = zs - 0.1 + 0.25 * Math.cos(a); st.push(new THREE.Vector3(x, sheer(zs) - 0.55, z + 0.2)); } tube(st, 0.42, rubber); }
  // bulwarks: a low black wall round the deck, capped
  for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 50; i++) { const z = zb + 3.2 + (zs - zb - 3.6) * i / 50; pts.push([s * (half(z) - 0.12), sheer(z), z]); }
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0, z0] = pts[i], [x1, y1, z1] = pts[i + 1]; const w = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, Math.hypot(x1 - x0, z1 - z0) + 0.02), black); w.position.set((x0 + x1) / 2, (y0 + y1) / 2 - 0.4, (z0 + z1) / 2); w.rotation.y = Math.atan2(x1 - x0, z1 - z0); g.add(w); } }

  // ── the main deckhouse (white, a green band along its top), the wheelhouse over it, the casing aft ──
  const hz0 = zb + 7.9, hz1 = zb + 22.1, hw = B - 3.6, hy0 = deckY(zb + 15), hh = 2.75;
  box(hw, hh, hz1 - hz0, 0, hy0 + hh / 2, (hz0 + hz1) / 2, white);
  box(hw + 0.06, 0.34, hz1 - hz0 + 0.06, 0, hy0 + hh - 0.17, (hz0 + hz1) / 2, green);
  box(hw + 0.5, 0.12, hz1 - hz0 + 0.5, 0, hy0 + hh + 0.06, (hz0 + hz1) / 2, white);   // (its roof, the upper deck, a little overhanging)
  for (const s of [1, -1]) {   // portholes and doors on the house's sides, a life ring
    for (const z of [hz0 + 2.5, hz0 + 5.2, hz0 + 8.0]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), glass); p.position.set(s * (hw / 2 + 0.01), hy0 + 1.7, z); p.rotation.y = s * Math.PI / 2; g.add(p); }
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.9), M(0xdedcd4)); d.position.set(s * (hw / 2 + 0.012), hy0 + 1.0, hz0 + 10.6); d.rotation.y = s * Math.PI / 2; g.add(d);
    const lr = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.09, 8, 20), M(0xe8572a)); lr.position.set(s * (hw / 2 + 0.06), hy0 + 1.5, hz0 + 6.6); lr.rotation.y = Math.PI / 2; g.add(lr);
  }
  // the wheelhouse: a lower white level, then windows all round, the roof overhanging with its skylights
  const wz0 = zb + 11.3, wz1 = zb + 17.5, ww = 6.6, wy0 = hy0 + hh + 0.12;
  box(ww, 1.5, wz1 - wz0, 0, wy0 + 0.75, (wz0 + wz1) / 2, white);
  box(ww - 0.05, 1.55, wz1 - wz0 - 0.05, 0, wy0 + 1.5 + 0.78, (wz0 + wz1) / 2, glass);
  for (const zf of [-1, -0.5, 0, 0.5, 1]) box(0.16, 1.56, 0.16, ww / 2 * zf, wy0 + 2.28, wz0 - 0.01, white);   // mullions, the front
  for (const s of [1, -1]) for (let k = 0; k <= 4; k++) box(0.16, 1.56, 0.16, s * (ww / 2 - 0.02), wy0 + 2.28, wz0 + (wz1 - wz0) * k / 4, white);
  for (const zf of [-1, -0.33, 0.33, 1]) box(0.16, 1.56, 0.16, ww / 2 * zf, wy0 + 2.28, wz1 + 0.01, white);
  box(ww + 1.0, 0.3, wz1 - wz0 + 1.1, 0, wy0 + 3.2, (wz0 + wz1) / 2 - 0.2, white);   // roof
  for (const [x, z] of [[-1.6, -1.5], [0, -1.5], [1.6, -1.5], [-0.8, 0.4], [0.8, 0.4]]) box(1.1, 0.05, 1.1, x, wy0 + 3.38, (wz0 + wz1) / 2 + z, glass);   // skylights
  // rails round the upper deck
  const rail = (x0, z0, x1, z1, y) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, Math.hypot(x1 - x0, z1 - z0), 5), steel); r.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.set(Math.PI / 2, 0, 0); r.rotation.y = 0; r.lookAt(r.position.x + (x1 - x0), y, r.position.z + (z1 - z0)); r.rotateX(Math.PI / 2); g.add(r); };
  const ry = hy0 + hh + 0.12;
  for (const y of [ry + 0.55, ry + 1.05]) { rail(-hw / 2, hz0, hw / 2, hz0, y); rail(-hw / 2, hz0, -hw / 2, hz1 - 5, y); rail(hw / 2, hz0, hw / 2, hz1 - 5, y); }
  for (let z = hz0; z <= hz1 - 5; z += 1.2) for (const s of [1, -1]) box(0.05, 1.05, 0.05, s * hw / 2, ry + 0.52, z, steel);
  // mast: black, from the roof, a yard across, two open-array radars, lights; a white frame for the domes
  const my = wy0 + 3.35, mz = (wz0 + wz1) / 2 + 1.0;
  box(0.28, 7.0, 0.28, 0, my + 3.5, mz, black); box(3.2, 0.14, 0.14, 0, my + 5.2, mz, black); box(0.6, 0.5, 0.5, 0, my + 7.1, mz, black);
  for (const [x, y, w] of [[0, my + 1.25, 3.6], [0, my + 2.55, 2.4]]) { box(w, 0.16, 0.34, x, y, mz - 0.6, white); box(0.2, 0.5, 0.2, x, y - 0.33, mz - 0.6, grey); }
  for (const x of [-2.4, 2.4]) { box(0.12, 1.8, 0.12, x, my + 0.9, mz - 1.6, white); const dm = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), white); dm.position.set(x, my + 1.95, mz - 1.6); g.add(dm); }
  for (const x of [-1.2, 1.2]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.45, 10), grey); l.position.set(x, my + 0.25, (wz0 + wz1) / 2 - 2.3); g.add(l); }   // searchlights
  // the casing aft of the wheelhouse: white below, green above, the Foss emblem on each side; two raked stainless cones
  const cz0 = zb + 17.6, cz1 = zb + 21.9, cw = 5.6, cy0 = hy0 + hh + 0.12, ch = 2.4;
  box(cw, ch * 0.45, cz1 - cz0, 0, cy0 + ch * 0.225, (cz0 + cz1) / 2, white);
  box(cw, ch * 0.55, cz1 - cz0, 0, cy0 + ch * 0.45 + ch * 0.275, (cz0 + cz1) / 2, green);
  for (const s of [1, -1]) {
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshStandardMaterial({ map: emblem(), roughness: 0.5 }));
    lg.position.set(s * (hw / 2 + 0.015), hy0 + 1.35, hz1 - 1.6); lg.rotation.y = s * Math.PI / 2; g.add(lg);   // (on the house's white side, under the casing, as in her photos)
  }
  for (const x of [-1.25, 1.25]) {   // the exhausts: cones raked well aft, wide at the top
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.34, 4.4, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xc4c8cb, metalness: 0.25, roughness: 0.3, emissive: 0x2a2c2e, side: THREE.DoubleSide }));   // (brushed stainless: no reflections to show, so not drawn as a mirror)
    cone.position.set(x, cy0 + ch + 1.6, (cz0 + cz1) / 2 + 0.9); cone.rotation.x = 0.42; g.add(cone);
  }
  // her name boards: on the house front, and on each quarter of the hull in white
  { const nb = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.45), new THREE.MeshStandardMaterial({ map: nameTex(name, '', '#c88a45', '#2a1a0a', 512, 90), roughness: 0.5 })); nb.position.set(0, hy0 + hh - 0.62, hz0 - 0.02); nb.rotation.y = Math.PI; g.add(nb); }
  for (const s of [1, -1]) { const t = nameTex(name, port, null, '#f4f4f0', 1024, 220); const p = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.97), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    const z = zs - 4.6; p.position.set(s * (half(z) + 0.03), sheer(z) - 1.25, z); p.rotation.y = s * Math.PI / 2; g.add(p); }
  // the foredeck: the bow winch (a black drum and its frame), a staple; the aft deck's barge winch and staple
  const fz = zb + 5.6, fy = deckY(fz);
  { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.4, 20), black); d.rotation.z = Math.PI / 2; d.position.set(0, fy + 1.05, fz); g.add(d);
    for (const s of [1, -1]) box(0.25, 2.0, 2.0, s * 1.35, fy + 1.0, fz, black); box(2.0, 1.2, 0.4, 0, fy + 0.6, fz - 2.3, black); }
  { const az = zs - 5.5, ay = deckY(az); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.8, 18), black); d.rotation.z = Math.PI / 2; d.position.set(0, ay + 0.8, az - 2.2); g.add(d);
    for (const s of [1, -1]) box(0.22, 1.5, 1.4, s * 1.0, ay + 0.75, az - 2.2, black);
    const st = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.16, 8, 16, Math.PI), black); st.position.set(0, ay, az + 1.8); g.add(st); }
  // ── under the water: the skeg forward, the two Z-drives aft: a strut, a pod, a nozzle round the propeller ──
  { const sk = new THREE.Shape(); sk.moveTo(0, 0); sk.lineTo(9.5, 0); sk.lineTo(8.5, -1.25); sk.lineTo(1.5, -1.25); sk.lineTo(0, 0);
    const sg = new THREE.ExtrudeGeometry(sk, { depth: 0.6, bevelEnabled: false }); sg.rotateY(-Math.PI / 2); sg.translate(0.3, keel(zb + 10) + 0.1, zb + 6.5);
    g.add(new THREE.Mesh(sg, red)); }
  for (const s of [1, -1]) {
    const dz = zs - 4.2, dx = s * 3.3, top = keel(dz) + 0.3, pod = -5.0;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, top - pod, 16), grey); strut.position.set(dx, (top + pod) / 2, dz); g.add(strut);
    const pd = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.6, 6, 14), grey); pd.rotation.x = Math.PI / 2; pd.position.set(dx, pod, dz); g.add(pd);
    const nz = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.3, 1.6, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a8d90, metalness: 0.4, roughness: 0.5, side: THREE.DoubleSide })); nz.rotation.x = Math.PI / 2; nz.position.set(dx, pod, dz + 0.3); g.add(nz);
    for (let k = 0; k < 4; k++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 0.45), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.8, roughness: 0.3 })); bl.position.set(dx, pod, dz + 0.5); bl.rotation.z = k * Math.PI / 4; bl.rotateX(0.5); g.add(bl); }   // (bronze)
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.L = L; g.userData.B = B;
  return g;
}

// the Foss emblem as her photos show it, on a white panel: a green disc split by a white S-curve (the two Fs of the
// mark, dark green and light green), FOSS in green under it
function emblem() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#f2f2ee'; c.fillRect(0, 0, 256, 256);
  c.save(); c.translate(128, 100); c.rotate(-0.5);
  c.fillStyle = '#0f5a3c'; c.beginPath(); c.arc(0, 0, 62, Math.PI / 2, Math.PI * 1.5); c.fill();
  c.fillStyle = '#5fb04a'; c.beginPath(); c.arc(0, 0, 62, -Math.PI / 2, Math.PI / 2); c.fill();
  c.strokeStyle = '#f2f2ee'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, -64); c.bezierCurveTo(-40, -20, 40, 20, 0, 64); c.stroke();
  c.restore();
  c.fillStyle = '#0f5a3c'; c.font = 'bold 46px "Avenir Next", Helvetica, Arial'; c.textAlign = 'center'; c.fillText('FOSS', 128, 222);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function nameTex(a, b, bg, fg, w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
  c.fillStyle = fg; c.textAlign = 'center'; c.font = `bold ${Math.round(h * (b ? 0.46 : 0.62))}px "Helvetica Neue", Helvetica, Arial`; c.fillText(a, w / 2, b ? h * 0.5 : h * 0.72);
  if (b) { c.font = `bold ${Math.round(h * 0.24)}px "Helvetica Neue", Helvetica, Arial`; c.fillText(b, w / 2, h * 0.85); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
