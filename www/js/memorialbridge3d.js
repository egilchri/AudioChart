// Portsmouth's Memorial Bridge (2013) close to, for driving over it (patroltruck3d.js): its deck, road and heights are bridges3d.js's and
// data/bridges/'s (design/bridges/memorial_bridge.py, measured by lidar); here its steel, as photographs of it show it: a truss each side with
// struts and bracing from one to the other overhead, a pipe rail inside each; two towers of four legs, cross-braced on every side, the lifting
// span's counterweight hanging high in each and its great sheaves on top; the operator's cabin over the road on the Portsmouth tower's landward
// side; and, over the way on from Portsmouth, the old bridge's memorial panel with its eagle.
import * as THREE from 'three';

// B: the bridge's data; P: its deck's points { x, z, h, tx, tz (along it, to Kittery), nx, nz (to one side) }
export function memorialBridge(B, P) {
  const group = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: 0x8b979d, roughness: 0.6, metalness: 0.25 }), pale = new THREE.MeshStandardMaterial({ color: 0xb4bcbf, roughness: 0.55, metalness: 0.3 }), dark = new THREE.MeshStandardMaterial({ color: 0x4d555a, roughness: 0.7, metalness: 0.2 }), stone = new THREE.MeshStandardMaterial({ color: 0xaaa69b, roughness: 0.9 }), bronze = new THREE.MeshStandardMaterial({ color: 0x3a332a, roughness: 0.55, metalness: 0.4 });
  const mats = [steel, pale, dark, stone, bronze], lists = new Map(), V = (x, y, z) => new THREE.Vector3(x, y, z), bar = (m, a, b, t = 0.4, u = t) => { if (!lists.has(m)) lists.set(m, []); lists.get(m).push([a, b, t, u]); };
  const w2 = B.w / 2, side = (p, s, up, o = w2) => V(p.x + p.nx * s * o, p.h + up, p.z + p.nz * s * o);
  for (const T of B.truss) {
    const top = i => T.above[i - T.i0], n = T.i1;
    for (const s of [-1, 1]) for (let i = T.i0; i < n; i++) {
      const a = P[i], b = P[i + 1], ua = top(i), ub = top(i + 1), odd = (i - T.i0) % 2, first = i === T.i0, last = i + 1 === n;
      bar(steel, side(a, s, first ? 0 : ua), side(b, s, last ? 0 : ub), 0.52); bar(steel, side(a, s, -0.25), side(b, s, -0.25), 0.5, 0.75);   // (chords, the end ones raked down to the deck)
      if (!first) bar(steel, side(a, s, 0), side(a, s, ua), 0.38); if (!first && !last) bar(steel, side(a, s, odd ? 0 : ua), side(b, s, odd ? ub : 0), 0.42);
    }
    for (let i = T.i0 + 1; i < n; i++) {   // overhead
      const a = P[i], u = top(i); bar(steel, side(a, -1, u), side(a, 1, u), 0.36, 0.44); for (const s of [-1, 1]) bar(steel, side(a, s, u - 1.5), side(a, s, u - 0.05, w2 - 1.9), 0.22);
      if (i + 1 < n) { bar(steel, side(a, -1, u), side(P[i + 1], 1, top(i + 1)), 0.2); bar(steel, side(a, 1, u), side(P[i + 1], -1, top(i + 1)), 0.2); }
    }
  }
  // the pipe rails, from end to end, a post every couple of metres
  for (const s of [-1, 1]) for (let i = 0; i < 38; i++) { const a = P[i], b = P[i + 1], o = w2 - 0.45; if (!b) break; for (const y of [0.42, 0.7, 0.98, 1.24]) bar(pale, side(a, s, y, o), side(b, s, y, o), 0.07); const L = Math.hypot(b.x - a.x, b.z - a.z), k = Math.max(1, Math.round(L / 2.2)); for (let j = 0; j < k; j++) { const q = { x: a.x + (b.x - a.x) * j / k, z: a.z + (b.z - a.z) * j / k, h: a.h + (b.h - a.h) * j / k, nx: a.nx, nz: a.nz }; bar(pale, side(q, s, 0.1, o), side(q, s, 1.27, o), 0.1); } }
  const put = (geo, m, p, o, y, along) => { const q = new THREE.Mesh(geo, m); q.position.set(p.x + p.nx * o + p.tx * along, y, p.z + p.nz * o + p.tz * along); q.rotation.y = Math.atan2(p.tx, p.tz); group.add(q); return q; };   // (its own z along the deck, to Kittery)
  B.towers.forEach((T, k) => {
    const i = P.reduce((b, p, j) => Math.hypot(p.lon - T.lon, p.lat - T.lat) < Math.hypot(P[b].lon - T.lon, P[b].lat - T.lat) ? j : b, 0), p = P[i], X = 8.35, Z = 3.7, y0 = 4.6, y1 = T.top - 2.4, at = (sx, sz, y) => V(p.x + p.nx * sx * X + p.tx * sz * Z, y, p.z + p.nz * sx * X + p.tz * sz * Z);
    put(new THREE.BoxGeometry(23, 13.6, 11), stone, p, 0, y0 - 6.8, 0); put(new THREE.BoxGeometry(24, 0.8, 12), stone, p, 0, y0 - 0.2, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bar(steel, at(sx, sz, y0), at(sx, sz, y1), 0.82);
    const road = p.h + 8.6, H = [road]; const n = 4; for (let j = 1; j <= n; j++) H.push(road + (y1 - road) * j / n);
    const X4 = (a, b, c, d, t) => { bar(steel, a, d, t); bar(steel, b, c, t); };
    for (let j = 0; j <= n; j++) { for (const s of [-1, 1]) { bar(steel, at(-1, s, H[j]), at(1, s, H[j]), 0.5); bar(steel, at(s, -1, H[j]), at(s, 1, H[j]), 0.45); if (j < n) { X4(at(-1, s, H[j]), at(1, s, H[j]), at(-1, s, H[j + 1]), at(1, s, H[j + 1]), 0.4); X4(at(s, -1, H[j]), at(s, 1, H[j]), at(s, -1, H[j + 1]), at(s, 1, H[j + 1]), 0.32); } } }
    for (const s of [-1, 1]) { X4(at(s, -1, p.h + 0.3), at(s, 1, p.h + 0.3), at(s, -1, road), at(s, 1, road), 0.32); for (const z of [-1, 1]) bar(steel, at(s, z, road - 2.6), V(p.x + p.nx * s * (X - 3) + p.tx * z * Z, road, p.z + p.nz * s * (X - 3) + p.tz * z * Z), 0.34); }
    // on top: the platform, its rail, the sheaves; under it the counterweight, ribbed; chains hanging in loops from it
    put(new THREE.BoxGeometry(2 * X + 2.6, 0.5, 2 * Z + 2.6), steel, p, 0, y1 + 0.25, 0); for (const s of [-1, 1]) { put(new THREE.BoxGeometry(2 * X + 2.6, 0.08, 0.08), pale, p, 0, y1 + 1.5, s * (Z + 1.25)); put(new THREE.BoxGeometry(0.08, 0.08, 2 * Z + 2.6), pale, p, s * (X + 1.25), y1 + 1.5, 0); for (const z of [-1, 1]) { const w = put(new THREE.CylinderGeometry(1.75, 1.75, 0.55, 30).rotateZ(Math.PI / 2), dark, p, s * (X - 0.6), y1 + 1.2, z * 1.9); const h = put(new THREE.CylinderGeometry(0.5, 0.5, 0.75, 16).rotateZ(Math.PI / 2), pale, p, s * (X - 0.6), y1 + 1.2, z * 1.9); w.renderOrder = h.renderOrder = 0; } }
    const cw = y1 - 7.2; put(new THREE.BoxGeometry(2 * X - 2.2, 7.4, 3.4), dark, p, 0, cw, 0); for (let j = -5; j <= 5; j++) for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.16, 7.2, 0.14), steel, p, j * 1.28, cw, s * 1.76);
    const inn = k ? -1 : 1; for (const s of [-1, 1]) for (let j = 0, q = null; j <= 14; j++) { const u = j / 14, o = s * (1.2 + 5 * u), y = cw - 3.7 - 9 * (4 * u * (1 - u)) - 1.5 * u, r = V(p.x + p.nx * o + p.tx * inn * 1.2, y, p.z + p.nz * o + p.tz * inn * 1.2); if (q) bar(dark, q, r, 0.16); q = r; }   // (the balance chains)
    if (k === 0) {   // the operator's cabin: eight-sided, windows all round, over the road on the side toward Portsmouth
      const y = p.h + 7.4, z = -(Z + 4.4), ring = (r, h, m, yy, f = 1) => { const c = put(new THREE.CylinderGeometry(r * f, r, h, 8).rotateY(Math.PI / 8), m, p, 0, yy, z); c.scale.x = 1.15; return c; }; ring(4.3, 0.45, steel, y); ring(3.7, 1.25, pale, y + 0.8); ring(3.66, 1.35, new THREE.MeshStandardMaterial({ color: 0x27343c, roughness: 0.25, metalness: 0.4 }), y + 2.1); ring(3.72, 0.55, pale, y + 3.05); ring(4.35, 0.3, steel, y + 3.45); ring(4.2, 0.9, dark, y + 4.0, 0.45);
      for (let j = 0; j < 8; j++) { const a = (j + 0.5) * Math.PI / 4 , r = 3.72; put(new THREE.BoxGeometry(0.2, 1.4, 0.2), pale, p, Math.sin(a) * r * 1.15, y + 2.1, z + Math.cos(a) * r); }
      for (const s of [-1, 1]) for (const e of [-1, 1]) bar(steel, V(p.x + p.nx * s * w2 + p.tx * (z + e * 3), p.h + 6.1, p.z + p.nz * s * w2 + p.tz * (z + e * 3)), V(p.x + p.nx * s * 3.4 + p.tx * (z + e * 2.6), y, p.z + p.nz * s * 3.4 + p.tz * (z + e * 2.6)), 0.4);
    }
  });
  {   // the memorial panel, on the portal at Portsmouth's end, read as you come onto the bridge
    const p = P[B.truss[0].i0 + 1], y = p.h + 6.1 + 0.95, c = document.createElement('canvas'); c.width = 1536; c.height = 288; const x = c.getContext('2d'); x.fillStyle = '#2f2a22'; x.fillRect(0, 0, 1536, 288); x.strokeStyle = '#8a7238'; x.lineWidth = 8; x.strokeRect(14, 14, 1508, 260); x.fillStyle = '#d3b25c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 62px Georgia, serif'; x.fillText('MEMORIAL TO THE SAILORS AND SOLDIERS OF', 768, 72, 1440); x.font = '700 92px Georgia, serif'; x.fillText('NEW HAMPSHIRE', 768, 150); x.font = '700 58px Georgia, serif'; x.fillText('WHO PARTICIPATED IN THE WORLD WAR 1917–1919', 768, 226, 1440);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const face = new THREE.MeshLambertMaterial({ map }); put(new THREE.BoxGeometry(8.4, 1.75, 0.4), bronze, p, 0, y, 0); const f = put(new THREE.PlaneGeometry(8.1, 1.52).rotateY(Math.PI), face, p, 0, y, -0.21); f.name = 'memorial panel';
    put(new THREE.BoxGeometry(11.4, 0.3, 0.7), bronze, p, 0, y - 0.98, 0); for (const s of [-1, 1]) { put(new THREE.CylinderGeometry(1.0, 1.0, 0.42, 30).rotateX(Math.PI / 2), bronze, p, s * 5.2, y + 0.05, 0); put(new THREE.TorusGeometry(0.72, 0.09, 8, 28), dark, p, s * 5.2, y + 0.05, -0.23); put(new THREE.TorusGeometry(0.72, 0.09, 8, 28), dark, p, s * 5.2, y + 0.05, 0.23); }
    const sh = new THREE.Shape(); sh.moveTo(0, 0.1); for (const [a, b] of [[0.35, 0.15], [0.9, 0.62], [1.75, 1.3], [1.9, 1.05], [1.78, 0.78], [1.5, 0.5], [1.15, 0.22], [0.62, -0.1], [0.3, -0.35]]) sh.lineTo(a, b); for (const [a, b] of [[0.3, -0.35], [0.62, -0.1], [1.15, 0.22], [1.5, 0.5], [1.78, 0.78], [1.9, 1.05], [1.75, 1.3], [0.9, 0.62], [0.35, 0.15]]) sh.lineTo(-a, b);   // (its wings)
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }); eg.translate(0, 0, -0.08); put(eg, bronze, p, 0, y + 1.42, 0); const bd = put(new THREE.SphereGeometry(0.34, 14, 10), bronze, p, 0, y + 1.42, 0); bd.scale.set(0.9, 1.6, 0.9); put(new THREE.SphereGeometry(0.17, 10, 8), bronze, p, 0, y + 2.05, -0.08); put(new THREE.ConeGeometry(0.07, 0.2, 8).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xa88a45 }), p, 0, y + 2.03, -0.3);
    for (const z of [-0.5]) { put(new THREE.BoxGeometry(1.3, 0.46, 0.24), new THREE.MeshLambertMaterial({ color: 0x15181a }), p, 0, y - 1.42, z); put(new THREE.CircleGeometry(0.15, 18).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0x38e58a }), p, 0.38, y - 1.42, z - 0.13); }
  }
  const box = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), q = new THREE.Quaternion(), R = new THREE.Matrix4(), up = V(0, 1, 0), rx = V(), ry = V(), d = V(), mid = V();
  for (const [m, L] of lists) {
    const im = new THREE.InstancedMesh(box, m, L.length); L.forEach(([a, b, t, u], i) => { d.subVectors(b, a); const l = d.length() || 0.01; d.divideScalar(l); rx.crossVectors(Math.abs(d.y) > 0.99 ? V(P[10].tx, 0, P[10].tz) : up, d).normalize(); ry.crossVectors(d, rx); q.setFromRotationMatrix(R.makeBasis(rx, ry, d)); im.setMatrixAt(i, M.compose(mid.addVectors(a, b).multiplyScalar(0.5), q, V(t, u, l + t * 0.4))); }); im.computeBoundingSphere(); group.add(im);
  }
  return { group, night: k => { for (const m of mats) m.emissive.copy(m.color).multiplyScalar(0.22 * k); } };
}
