// The stonework kit (v1333): what London's classical buildings share, each piece drawn from photographs of them: walls,
// fluted columns, pilasters, cornices, pediments, sash windows and arches, as instanced copies. A building asks masonry(g)
// for its kit, lays its pieces out in its own frame (u along the front to the right as you face it, v up, w out toward you)
// and calls K.done() at the end. buckingham3d.js, britishmuseum3d.js.
import * as THREE from 'three';

export const C3 = c => new THREE.Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace);
export const mat = (c, extra = {}) => new THREE.MeshLambertMaterial({ color: C3(c), ...extra });
export const DEG = Math.PI / 180;
export function frame(ox, oz, along, y0) {
  const a = along * DEG, ux = Math.sin(a), uz = -Math.cos(a), nx = Math.cos(a), nz = Math.sin(a);
  return { at: (u, v, w) => new THREE.Vector3(ox + ux * u + nx * w, y0 + v, oz + uz * u + nz * w), yaw: Math.atan2(nx, nz), to: (x, z) => [(x - ox) * ux + (z - oz) * uz, (x - ox) * nx + (z - oz) * nz] };
}
export function canvas(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// many copies of one shape in one draw: put(shape, material, matrix), then done()
export class Kit {
  constructor(g) { this.g = g; this.m = new Map(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.s = new THREE.Vector3(); }
  put(geo, m, pos, yaw, sx, sy, sz, roll = 0, pitch = 0) {
    const k = geo.uuid + m.uuid; let L = this.m.get(k); if (!L) this.m.set(k, L = { geo, m, M: [] });
    this.e.set(pitch, yaw, roll, 'YXZ'); L.M.push(new THREE.Matrix4().compose(pos, this.q.setFromEuler(this.e), this.s.set(sx, sy, sz)));
  }
  done() { for (const { geo, m, M } of this.m.values()) { const I = new THREE.InstancedMesh(geo, m, M.length); M.forEach((x, i) => I.setMatrixAt(i, x)); I.instanceMatrix.needsUpdate = true; I.computeBoundingSphere(); this.g.add(I); } }
}
export const pointIn = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) k = !k; } return k; };

export function masonry(g) {
  const K = new Kit(g);
  // ── stone, glass, metal ──
  const PORT = [212, 203, 186], BATH = [205, 180, 138];
  const grain = c => canvas(128, 128, (x, w, h) => { x.fillStyle = `rgb(${c})`; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let q = 0; q < 4; q++) { const d = ((r * 7 + q * 13) % 9 - 4) * 1.6; x.fillStyle = d > 0 ? `rgba(255,255,255,${d / 120})` : `rgba(60,40,20,${-d / 110})`; x.fillRect(q * 32 + (r % 2) * 16, r * 16, 32, 16); } x.fillStyle = 'rgba(70,55,35,0.16)'; for (let r = 0; r < 8; r++) x.fillRect(0, r * 16, w, 1); }, true);
  const wallM = { p: new THREE.MeshLambertMaterial({ map: grain(PORT) }), b: new THREE.MeshLambertMaterial({ map: grain(BATH) }) };
  const flute = (c, n) => canvas(n * 12, 8, (x, w, h) => { for (let i = 0; i < w; i++) { const k = 0.80 + 0.2 * Math.abs(Math.sin(i / 12 * Math.PI)); x.fillStyle = `rgb(${c.map(v => Math.round(v * k))})`; x.fillRect(i, 0, 1, h); } });
  const M = { p: mat(PORT), pd: mat([188, 178, 160]), pl: mat([226, 219, 204]), b: mat(BATH), bd: mat([182, 156, 114]), bl: mat([220, 198, 158]), groove: mat([158, 147, 128]), groovb: mat([160, 134, 94]),
    pil: new THREE.MeshLambertMaterial({ map: flute(PORT, 7) }), col: new THREE.MeshLambertMaterial({ map: flute([222, 214, 198], 20) }), colb: new THREE.MeshLambertMaterial({ map: flute([212, 188, 146], 20) }),
    lead: mat([150, 152, 150]), slate: mat([108, 110, 116]), copper: mat([158, 186, 150]), dark: mat([34, 32, 34]), iron: mat([26, 27, 30]), gold: new THREE.MeshPhongMaterial({ color: C3([222, 172, 58]), specular: 0xffe6a0, shininess: 60, emissive: C3([70, 46, 6]) }),
    marble: mat([232, 229, 220]), marbled: mat([206, 202, 192]), bronze: mat([66, 60, 46]), water: new THREE.MeshPhongMaterial({ color: C3([120, 164, 164]), specular: 0x99aaaa, shininess: 80 }), tarmac: mat([172, 118, 102]), pave: mat([188, 180, 168]), lamp: new THREE.MeshLambertMaterial({ color: C3([240, 232, 206]), emissive: C3([120, 104, 60]) }), red: mat([178, 28, 34]) };
  for (const m of [wallM.p, wallM.b, ...['p', 'pd', 'pl', 'b', 'bd', 'bl', 'groove', 'groovb', 'pil', 'col', 'colb', 'marble', 'marbled', 'lead', 'copper', 'tarmac', 'pave'].map(k => M[k])]) { if (m.map) { m.emissive = new THREE.Color(1, 1, 1); m.emissiveMap = m.map; } else m.emissive = m.color.clone(); m.emissiveIntensity = 0.2; }   // (pale stone in the shade, lit by the sky and the paving: this scene's shade is near black)
  const sash = (nx, ny) => canvas(64, 128, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f8f98'); gr.addColorStop(1, '#8fb0b4'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(226,232,226,0.45)'; x.fillRect(6, 6, 15, h - 12); x.fillRect(w - 21, 6, 15, h - 12);   // (its net curtains)
    x.fillStyle = '#f2efe6'; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5); x.fillRect(0, 0, 5, h); x.fillRect(w - 5, 0, 5, h);
    for (let i = 1; i < nx; i++) x.fillRect(w * i / nx - 1.5, 0, 3, h); for (let j = 1; j < ny; j++) x.fillRect(0, h * j / ny - (j * 2 === ny ? 3 : 1.5), w, j * 2 === ny ? 6 : 3); });
  const GL = [[3, 4], [2, 3], [3, 2]].map(([a, c]) => new THREE.MeshLambertMaterial({ map: sash(a, c), emissive: 0x0a1214 }));
  // ── shapes, a metre each way, standing on their feet ──
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), pane = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), cyl = new THREE.CylinderGeometry(0.43, 0.5, 1, 18).translate(0, 0.5, 0), rod = new THREE.CylinderGeometry(0.5, 0.5, 1, 8).translate(0, 0.5, 0);
  const balus = new THREE.LatheGeometry([[0.05, 0], [0.09, 0.04], [0.05, 0.12], [0.11, 0.34], [0.055, 0.7], [0.09, 0.82], [0.09, 1]].map(p => new THREE.Vector2(...p)), 6), ball = new THREE.SphereGeometry(0.5, 14, 10);
  const cap = new THREE.CylinderGeometry(0.72, 0.42, 1, 8).translate(0, 0.5, 0), tri = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); })();
  const B = (f, m, u, v, w, du, dv, dw, roll = 0) => K.put(box, m, f.at(u, v, w), f.yaw, du, dv, dw, roll);
  const W = (f, k, u, v, w, du, dv) => K.put(pane, GL[k], f.at(u, v, w), f.yaw, du, dv, 1);
  const column = (f, m, mc, u, v, w, d, h) => { K.put(box, mc, f.at(u, v, w), f.yaw, d * 1.35, 0.35, d * 1.35); K.put(cyl, m, f.at(u, v + 0.35, w), f.yaw, d, h - 0.35 - d, d); K.put(cap, mc, f.at(u, v + h - d, w), f.yaw + Math.PI / 8, d, d * 0.85, d); K.put(box, mc, f.at(u, v + h - d * 0.17, w), f.yaw, d * 1.4, d * 0.17, d * 1.4); };
  const pilaster = (f, u, v, w, d, h) => { B(f, M.p, u, v, w, d * 1.2, 0.4, 0.5); B(f, M.pil, u, v + 0.4, w, d, h - 0.4 - d, 0.36); B(f, M.pl, u, v + h - d, w, d * 1.08, d * 0.4, 0.5); B(f, M.pl, u, v + h - d * 0.6, w, d * 1.22, d * 0.42, 0.66); B(f, M.pd, u, v + h - d * 0.18, w, d * 1.34, d * 0.18, 0.76); };
  const balustrade = (f, m, u0, u1, v, w, h = 1) => { const L = u1 - u0, n = Math.max(1, Math.round(L / 4.4)), c = (u0 + u1) / 2; B(f, m, c, v, w, L, 0.18, 0.42); B(f, m, c, v + h - 0.17, w, L, 0.17, 0.46);
    for (let i = 0; i <= n; i++) B(f, m, u0 + L * i / n, v, w, 0.62, h, 0.44); for (let i = 0; i < n; i++) { const a = u0 + L * i / n + 0.5, e = u0 + L * (i + 1) / n - 0.5, k = Math.floor((e - a) / 0.36); for (let j = 0; j <= k; j++) K.put(balus, m, f.at(a + (e - a) * j / Math.max(1, k), v + 0.16, w), 0, 1.2, h - 0.32, 1.2); } };
  const cornice = (f, m, ml, u0, u1, v, w, k = 1) => { const c = (u0 + u1) / 2, L = u1 - u0; B(f, m, c, v, w, L, 0.55 * k, 0.5); B(f, ml, c, v + 0.55 * k, w + 0.1, L + 0.2, 0.2, 0.9); for (let u = u0 + 0.3; u < u1; u += 0.62) B(f, m, u, v + 0.75 * k, w + 0.35, 0.28, 0.26, 0.8); B(f, ml, c, v + 1.0 * k, w + 0.4, L + 1.1, 0.34, 1.5); };
  const crest = canvas(256, 96, (x, w, h) => { x.fillStyle = 'rgb(196,186,168)'; x.fillRect(0, 0, w, h); const E = (a, c, r, s, t) => { x.fillStyle = 'rgba(90,78,60,0.55)'; x.beginPath(); x.ellipse(a + 2, c + 3, r, s, t, 0, 7); x.fill(); x.fillStyle = 'rgb(222,214,198)'; x.beginPath(); x.ellipse(a, c, r, s, t, 0, 7); x.fill(); };
    E(128, 20, 13, 9, 0); E(128, 56, 22, 28, 0); for (const s of [-1, 1]) { E(128 + s * 42, 50, 12, 26, s * 0.5); E(128 + s * 52, 28, 10, 9, 0); E(128 + s * 62, 72, 26, 8, s * 0.2); E(128 + s * 92, 82, 24, 6, s * 0.1); } });
  const pediment = (f, m, md, u, v, w, L, h, depth, art) => {
    K.put(tri, md, f.at(u, v, w - depth), f.yaw, L - 1.2, h - 0.5, depth); const a = Math.atan2(h, L / 2), S = Math.hypot(h, L / 2);
    for (const s of [-1, 1]) { B(f, m, u + s * L / 4 + s * Math.sin(a) * 0.0, v + h / 2, w - depth / 2 + 0.55, S + 0.3, 0.42, depth + 1.1, -s * a); B(f, md, u + s * L / 4, v + h / 2 - 0.42, w - depth / 2 + 0.3, S - 0.6, 0.34, depth + 0.5, -s * a); }
    if (art) { const s = new THREE.Shape(); s.moveTo(-L * 0.36, 0); s.lineTo(L * 0.36, 0); s.lineTo(0, h * 0.72); const q = new THREE.ShapeGeometry(s), P = q.attributes.position, U = q.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / (L * 0.72) + 0.5, P.getY(i) / (h * 0.72)); const t = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ map: crest })); t.position.copy(f.at(u, v + 0.35, w + 0.04)); t.rotation.y = f.yaw; g.add(t); } };
  const arch = (f, m, u, v, w, r, spring) => { const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, spring); s.absarc(0, spring, r, 0, Math.PI, false); s.lineTo(-r, 0); const k = new THREE.Mesh(new THREE.ShapeGeometry(s, 16), M.dark); k.position.copy(f.at(u, v, w + 0.07)); k.rotation.y = f.yaw; g.add(k);
    for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; K.put(box, m, f.at(u + Math.cos(a) * (r + 0.02), v + spring + Math.sin(a) * (r + 0.02), w), f.yaw, 0.5, i === 5 ? 1.15 : 0.85, 0.34, a - Math.PI / 2); } };
  // a window with its surround: hood 0 none, 1 a flat one on brackets, 2 a small pediment
  const win = (f, k, u, v, w, du, dv, hood, m, ml) => { W(f, k, u, v, w + 0.05, du, dv); for (const s of [-1, 1]) B(f, m, u + s * (du / 2 + 0.13), v, w, 0.26, dv, 0.34); B(f, m, u, v + dv, w, du + 0.52, 0.26, 0.34); B(f, ml, u, v - 0.2, w, du + 0.7, 0.2, 0.55);
    if (hood) B(f, ml, u, v + dv + 0.42, w, du + 1.0, 0.18, 0.9); if (hood === 2) K.put(tri, ml, f.at(u, v + dv + 0.6, w - 0.1), f.yaw, du + 1.05, 0.72, 0.5); };
  // the Union Flag, flying from its hoist at u, v, w
  const flag = (f, u, v, w) => {
    const t = canvas(256, 128, (x, w, h) => { x.fillStyle = '#012169'; x.fillRect(0, 0, w, h); const X = (c, k) => { x.strokeStyle = c; x.lineWidth = k; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke(); }; X('#fff', 26); X('#C8102E', 9); x.fillStyle = '#fff'; x.fillRect(w / 2 - 21, 0, 42, h); x.fillRect(0, h / 2 - 21, w, 42); x.fillStyle = '#C8102E'; x.fillRect(w / 2 - 12.5, 0, 25, h); x.fillRect(0, h / 2 - 12.5, w, 25); });
    const q = new THREE.PlaneGeometry(4.6, 2.3, 14, 1).translate(2.3, 0, 0), P = q.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 1.9) * 0.09 * P.getX(i)); q.computeVertexNormals();
    const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); m.position.copy(f.at(u, v, w)); m.rotation.y = f.yaw + 0.5; g.add(m); };
  return { K, flag, PORT, grain, wallM, flute, M, sash, GL, box, pane, cyl, rod, balus, ball, cap, B, W, column, pilaster, balustrade, cornice, crest, pediment, arch, win, BATH, tri };
}
