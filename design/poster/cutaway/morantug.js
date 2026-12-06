// A Moran harbour tug for the Portsmouth cutaway poster: the tugs that tie up at Moran's pier on Ceres Street (Moran's
// Portsmouth page names Handy-Three and Handy-Four, twin-screw, 3,200 and 3,400 hp; "100-foot tugboats", the city's
// harbour trail). Drawn from photographs of them at the pier (Wikimedia Commons: "Two Portsmouth tugboats", and
// April 2025's; and the asker's own photograph of four nested at the pier): the hull a dark olive green, a white line
// along the sheer; the deckhouses red, white along the rails and the roofs' edges; the wheelhouse raised two decks, windows all round; a black stack
// with Moran's white block M; heavy black rubber fendering at the bow and along the sheer; yellow drums on the after
// deck. A conventional twin-screw harbour tug's lines (approximate): a sheered bow, a long deckhouse with the
// wheelhouse forward, the stack aft of it, a towing bitt and H-bitt aft; under the water a keel deepening aft to a skeg, two open propellers and
// two rudders behind them, red antifouling. Size: 30.5 m (100 ft) long, 9.1 m beam, 4.3 m draught (approximate).
// Revised 2026-12-06 from more photographs (a Gemini image search the user gathered): a greener hull, a strong sheer
// (the bow high, the after deck near the water), a heavy layered bow pudding, separate wheelhouse panes, a roof rail,
// a taller mast, orange life rings, a brighter M. Look test: moran-test.html?view=side|q34|top.
// Model frame: metres, bow towards -z, y up from the waterline, x to starboard.
import * as THREE from 'three';

export function moranTug({ name = 'EUGENIA MORAN' } = {}) {
  const g = new THREE.Group(); g.name = name;
  const L = 30.5, B = 9.1, T = 4.3, FB = 1.7;   // length, beam, draught, freeboard amidships
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05, ...o });
  const black = M(0x1a1b1d, { roughness: 0.7 }), hullG = M(0x5a6c48, { roughness: 0.7 }), red = M(0x8a3424, { roughness: 0.8 }), white = M(0xf0efea, { roughness: 0.45, emissive: 0x333331 }), house = M(0x9c2420, { roughness: 0.55, emissive: 0x2a0806 }), yellow = M(0xd8b11c, { roughness: 0.6 });
  const rubber = M(0x151515, { roughness: 0.95 }), brass = M(0xb08d43, { metalness: 0.7, roughness: 0.35 }), glass = M(0x17222b, { roughness: 0.1, metalness: 0.4 }), deckM = M(0x7a6d5c, { roughness: 0.9 }), rope = M(0x6b5a3f, { roughness: 1 });
  const box = (w, h, d, x, y, z, m) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
  // the hull: stations from bow to stern, each a section (half-breadth at the sheer and at the bilge, the keel's depth)
  const halfAt = t => { const bow = Math.min(1, t / 0.32), st = t > 0.88 ? 1 - (t - 0.88) / 0.12 * 0.25 : 1; return B / 2 * Math.sqrt(Math.max(0, 1 - (1 - bow) * (1 - bow))) * st; };   // t: 0 bow, 1 stern
  const sheer = t => FB + 2.3 * (1 - t) * (1 - t) - 0.5 * t;   // the deck's edge: a strong sheer, the bow high, the after deck near the water (photographs)
  const bilge = t => -T * 0.62 * (t < 0.15 ? t / 0.15 : 1) * (t > 0.92 ? (1 - t) / 0.08 * 0.6 + 0.4 : 1);
  const NS = 40, sec = [];
  for (let i = 0; i <= NS; i++) { const t = i / NS, z = -L / 2 + t * L, hb = halfAt(t) + 0.01, hs = hb, hbil = hb * 0.82, yb = bilge(t), ys = sheer(t);
    sec.push([[-0.05, yb - 0.2, z], [-hbil, yb, z], [-hs, 0.2, z], [-hs, ys, z], [hs, ys, z], [hs, 0.2, z], [hbil, yb, z], [0.05, yb - 0.2, z]]); }
  const pos = [], under = [];
  for (let i = 0; i < NS; i++) for (let j = 0; j < 7; j++) { if (j === 3) continue;
    const a = sec[i][j], b = sec[i][j + 1], c = sec[i + 1][j + 1], d = sec[i + 1][j];
    const tgt = (a[1] + b[1] + c[1] + d[1]) / 4 < 0 ? under : pos; tgt.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const mk = (arr, m) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); geo.computeVertexNormals(); const me = new THREE.Mesh(geo, m); me.material.side = THREE.DoubleSide; me.castShadow = me.receiveShadow = true; g.add(me); };
  mk(pos, hullG); mk(under, red);
  // the transom, the deck
  { const t = 1, z = L / 2, hs = halfAt(t); box(hs * 2, sheer(t) - bilge(t) * 0.4, 0.15, 0, (sheer(t) + bilge(t) * 0.4) / 2, z, hullG); }
  for (let i = 0; i < NS; i++) { const t = (i + 0.5) / NS; box(halfAt(t) * 2 - 0.3, 0.12, L / NS + 0.02, 0, sheer(t) - 0.35, -L / 2 + t * L, deckM); }
  // the bulwark's white rail cap, a boot-top line at the waterline
  for (let i = 0; i < NS; i++) { const t = (i + 0.5) / NS, z = -L / 2 + t * L; for (const sd of [-1, 1]) { box(0.2, 0.12, L / NS + 0.05, sd * halfAt(t), sheer(t) + 0.06, z, white); box(0.06, 0.12, L / NS + 0.05, sd * (halfAt(t) + 0.03), 0.05, z, white); } }
  // fendering: the bow's rope pudding, tyres along the sheer
  for (let k = 0; k < 4; k++) { const y = sheer(0) - 0.75 - k * 1.05, t = Math.max(0, Math.min(0.12, (sheer(0) - y) / 40)), p = new THREE.Mesh(new THREE.TorusGeometry(1.7 - k * 0.15, 0.62, 10, 20, Math.PI), rubber); p.rotation.x = Math.PI / 2; p.rotation.z = Math.PI; p.position.set(0, y, -L / 2 + 1.1 + k * 0.25); g.add(p); }   // the bow's heavy pudding, layered down the stem to the water (photographs)
  for (let z = -L / 2 + 5; z < L / 2 - 2; z += 1.6) { const t = (z + L / 2) / L; for (const sd of [-1, 1]) { const ty = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.16, 8, 14), rubber); ty.rotation.y = Math.PI / 2; ty.position.set(sd * (halfAt(t) + 0.18), sheer(t) - 0.75, z); g.add(ty); } }
  { const p = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.55, 10, 20, Math.PI), rubber); p.rotation.x = Math.PI / 2; p.position.set(0, sheer(1) - 0.7, L / 2 - 0.2); p.scale.set(1.5, 1, 0.6); g.add(p); }   // the stern's
  // the deckhouse: long and low, the wheelhouse raised forward with windows all round, the stack aft of it
  const dz0 = -L / 2 + 8.5, dz1 = L / 2 - 9.5, dw = B - 3.0, dy = sheer(0.5);
  box(dw, 3.4, dz1 - dz0, 0, dy + 0.9, (dz0 + dz1) / 2, house);   // (its foot below the deck, the deck sloping under it)
  box(dw + 0.3, 0.15, dz1 - dz0 + 0.3, 0, dy + 2.65, (dz0 + dz1) / 2, white);   // (its roof's white edge)
  for (let z = dz0 + 1.5; z < dz1 - 1; z += 2.2) for (const sd of [-1, 1]) { const pt = new THREE.Mesh(new THREE.CircleGeometry(0.28, 14), glass); pt.position.set(sd * (dw / 2 + 0.01), dy + 1.6, z); pt.rotation.y = sd * Math.PI / 2; g.add(pt); }   // portholes
  const wz0 = dz0 + 0.5, wd = 4.6;
  box(dw - 0.6, 2.4, wd + 0.6, 0, dy + 3.9, wz0 + wd / 2, house);                  // the upper house under the wheelhouse
  box(dw - 0.3, 0.12, wd + 0.9, 0, dy + 5.15, wz0 + wd / 2, white);
  box(dw - 0.3, 2.3, wd, 0, dy + 6.4, wz0 + wd / 2, house);                        // the wheelhouse, raised two decks
  box(dw - 0.2, 1.1, wd + 0.1, 0, dy + 6.8, wz0 + wd / 2, glass);                  // its windows, all round
  for (const x of [-1.6, 0, 1.6]) box(0.22, 1.12, 0.1, x, dy + 6.8, wz0 - 0.03, house);   // mullions forward
  for (const sd of [-1, 1]) for (const z of [wz0 + 0.9, wz0 + 2.0, wz0 + 3.1, wz0 + 4.2]) box(0.1, 1.12, 0.26, sd * ((dw - 0.2) / 2 + 0.01), dy + 6.8, z, house);   // and aft along each side: separate panes
  box(dw + 0.6, 0.22, wd + 0.8, 0, dy + 7.65, wz0 + wd / 2, white);                 // the roof, its white overhang
  box(0.2, 4.8, 0.2, 0, dy + 10.1, wz0 + wd * 0.6, black); box(2.4, 0.12, 0.12, 0, dy + 10.6, wz0 + wd * 0.6, black); box(1.4, 0.1, 0.1, 0, dy + 11.8, wz0 + wd * 0.6, black);   // the mast, its two yards (photographs: tall)
  box(1.8, 0.18, 0.3, 0, dy + 8.4, wz0 + wd * 0.25, M(0x2a2a2a)); box(0.3, 0.5, 0.3, 0, dy + 8.0, wz0 + wd * 0.25, M(0x2a2a2a));   // a radar on its pedestal
  for (const sd of [-1, 1]) { box(0.05, 0.05, wd + 0.4, sd * (dw / 2 - 0.1), dy + 8.55, wz0 + wd / 2, white); for (let z = wz0; z <= wz0 + wd + 0.1; z += 1.15) box(0.05, 0.8, 0.05, sd * (dw / 2 - 0.1), dy + 8.15, z, white); }   // the wheelhouse roof's white rail
  for (const sd of [-1, 1]) for (const z of [dz0 + 7.2, dz1 - 1.4]) { const lb = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.11, 8, 16), M(0xe8621a, { roughness: 0.6, emissive: 0x3a1404 })); lb.rotation.y = Math.PI / 2; lb.position.set(sd * (dw / 2 + 0.12), dy + 1.75, z); g.add(lb); }   // orange life rings on the house
  for (const sd of [-1, 1]) { box(0.06, 0.06, wd + 5, sd * (dw / 2 + 0.05), dy + 3.75, wz0 + wd / 2 + 1.5, white); for (let z = wz0 - 1; z < wz0 + wd + 4; z += 1.2) box(0.05, 1.0, 0.05, sd * (dw / 2 + 0.05), dy + 3.25, z, white); }   // white railings round the boat deck
  // the stack: black, the white block M each side
  const sz = wz0 + wd + 2.8, sh = 5.0;
  const stack = box(2.6, sh, 3.0, 0, dy + 2.7 + sh / 2, sz, black);   // (big and squarish)
  const mTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#1a1b1d'; x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#f4f4f0'; x.font = 'bold 104px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (const sd of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.7), new THREE.MeshStandardMaterial({ map: mTex, roughness: 0.6, emissive: 0xffffff, emissiveMap: mTex, emissiveIntensity: 0.3 })); pl.position.set(sd * 1.31, dy + 2.7 + sh * 0.55, sz); pl.rotation.y = sd * Math.PI / 2; g.add(pl); }
  // her name on each bow, white
  const nTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#f4f4f0'; x.font = 'bold 46px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, 256, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (const sd of [-1, 1]) { const t = 0.16, pl = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.52), new THREE.MeshBasicMaterial({ map: nTex, transparent: true })); pl.position.set(sd * (halfAt(t) + 0.04), sheer(t) - 0.6, -L / 2 + t * L); pl.rotation.y = sd * Math.PI / 2 + sd * 0.12; g.add(pl); }
  for (const [x, z] of [[-2.2, L / 2 - 9.2], [-1.4, L / 2 - 9.2], [2.2, L / 2 - 9.2]]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 12), yellow); d.position.set(x, sheer(0.75) + 0.1, z); g.add(d); }   // yellow drums
  // the after deck: the towing bitt, an H-bitt, a coil of hawser
  box(0.7, 1.0, 0.7, 0, sheer(0.85) + 0.3, L / 2 - 6.5, black); box(3.0, 0.35, 0.35, 0, sheer(0.92) + 0.55, L / 2 - 2.5, black);
  { const c = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.22, 8, 18), rope); c.rotation.x = Math.PI / 2; c.position.set(1.8, sheer(0.8) - 0.15, L / 2 - 8); g.add(c); }
  // under the water: the skeg, the two propellers (open, four blades) and two rudders behind them
  { const sk = new THREE.Shape(); sk.moveTo(-L * 0.15, -T * 0.62); sk.lineTo(L * 0.3, -T); sk.lineTo(L * 0.42, -T); sk.lineTo(L * 0.42, -T * 0.55); sk.closePath();
    const geo = new THREE.ExtrudeGeometry(sk, { depth: 0.5, bevelEnabled: false }); geo.translate(0, 0, -0.25); geo.rotateY(Math.PI / 2); const me = new THREE.Mesh(geo, red); g.add(me); }
  for (const sd of [-1, 1]) {
    const px = sd * 2.2, pz = L / 2 - 4.2, py = -T * 0.68, R = 1.15;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.7, 12), brass); hub.rotation.x = Math.PI / 2; hub.position.set(px, py, pz); g.add(hub);
    for (let k = 0; k < 4; k++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.42, R, 0.06), brass); const a = k * Math.PI / 2 + 0.4; bl.position.set(px + Math.sin(a) * R / 2, py + Math.cos(a) * R / 2, pz); bl.rotation.z = -a; bl.rotation.y = 0.35; g.add(bl); }
    const sh_ = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6, 8), M(0x777777, { metalness: 0.6 })); sh_.rotation.x = Math.PI / 2 - 0.06; sh_.position.set(px, py + 0.2, pz - 3.2); g.add(sh_);
    box(0.18, 2.2, 1.6, px, py + 0.1, pz + 1.7, red);   // the rudder
  }
  g.userData = { L, B, T };
  return g;
}
