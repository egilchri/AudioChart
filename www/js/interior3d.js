// Inside a building (v1270, asked: "What if we walked up to a library, like the Camden library, and went inside? We could
// see books on the wall, or on tables"): a room drawn inside a landmark's walls, in the landmark's own frame (x across,
// z along, y up from its ground), hidden until a walker comes near its door. The walker goes in through the door
// (bay3d.js stepWalk) and walks the floor, kept off the walls and the furniture (room, blocks).
//
// (v1271, asked: "Can't we do today's version of the library?") the 1928 building as it is now, the library's Reading
// Room, its third floor (the 1996 Centennial Wing under the south lawn below it holds most of the books). From the
// library's own page (librarycamden.org/reading-room): "a quiet reading room ... with tables and window seats for quiet
// reading, and computers for research and reference, it is where the library's collection of periodicals and newspapers
// are found"; from Yankee's 2013 piece (PenBay Pilot, 4 Jan 2013): comfy armchairs, soaring ceilings, the windows to the
// harbour, new carpet and fresh paint. Where those don't say (where each thing stands, colours, the bookcases, the lights,
// the lamps), it's a guess.
import * as THREE from 'three';

const col = rgb => new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
// lit as indoors: its own warm light (emissive), whatever the sun's doing outside
const mat = (rgb, glow = 0.35, extra = {}) => new THREE.MeshLambertMaterial({ color: col(rgb), emissive: col(rgb).multiplyScalar(glow), ...extra });

function carpet() {   // a low wool carpet, oatmeal with a faint fleck and a darker border-less weave; repeating every 1.6 m
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#7d715f'; c.fillRect(0, 0, 128, 128);
  for (let k = 0; k < 5000; k++) { const v = 95 + rnd() * 45 | 0; c.fillStyle = `rgba(${v},${v * 0.9 | 0},${v * 0.74 | 0},0.35)`; c.fillRect(rnd() * 128, rnd() * 128, 1, 1); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function planks() {   // a floor of narrow oak boards, 8 cm wide, ends staggered; repeating every 1.6 m
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row < 20; row++) {
    let x = -rnd() * 120;
    while (x < 256) { const L = 60 + rnd() * 110, v = 0.85 + rnd() * 0.3; c.fillStyle = `rgb(${150 * v | 0},${100 * v | 0},${60 * v | 0})`; c.fillRect(x, row * 12.8, L, 12.8); c.fillStyle = 'rgba(40,25,12,0.6)'; c.fillRect(x, row * 12.8, 1, 12.8); x += L; }
    c.fillStyle = 'rgba(40,25,12,0.5)'; c.fillRect(0, row * 12.8, 256, 1);
  }
  for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(60,35,15,${rnd() * 0.12})`; c.fillRect(rnd() * 256, rnd() * 256, 6 + rnd() * 30, 1); }   // (the grain)
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// cloth and leather bindings, faded a little
const BINDINGS = [[110, 30, 32], [70, 22, 26], [28, 42, 78], [22, 30, 52], [32, 66, 44], [24, 48, 34], [150, 118, 72], [120, 84, 50], [34, 30, 28],
  [176, 140, 60], [214, 204, 178], [90, 60, 40], [60, 80, 96], [130, 60, 30], [96, 34, 60], [190, 170, 130], [40, 90, 100], [160, 50, 40]];

// → { group, room: { x0, x1, z0, z1 } (where you can stand), blocks: [[x0, x1, z0, z1], ...] (the furniture), floor (y) }
// W × D: the walls' outsides; floor, ceil: heights over the frame's origin; doors: [{ side: 'x-'|'x+'|'z-'|'z+', at, w,
// h }]; windows: [{ side, at, y0, h, w }] (as the outside draws them, so the light comes in at the same places)
export function buildInterior({ W, D, floor, ceil, doors = [], windows = [], seed = 3, book = null }) {
  const special = book ? { ...book } : null;
  const g = new THREE.Group(); g.name = 'interior';
  let sd = seed * 7919 + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const T = 0.35, xi = W / 2 - T, zi = D / 2 - T, H = ceil - floor;   // (the inside faces of the walls)
  const plaster = mat([232, 222, 196], 0.45), wood = mat([92, 58, 34], 0.3), woodL = mat([128, 86, 50], 0.3), ceilM = mat([244, 240, 228], 0.55);
  const brass = mat([190, 150, 70], 0.4), green = mat([30, 92, 58], 0.5), leather = mat([96, 40, 28], 0.3), sky = new THREE.MeshBasicMaterial({ color: col([214, 230, 240]) }),
    glassM = new THREE.MeshBasicMaterial({ color: col([200, 220, 230]), transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const white = mat([236, 234, 226], 0.5), lamp = new THREE.MeshBasicMaterial({ color: col([255, 236, 190]) });
  const put = (m, x, y, z, w, h, d, parent = g) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); parent.add(k); return k; };
  // the floor, ceiling and walls (facing in)
  { const tex = carpet(); tex.repeat.set(2 * xi / 1.6, 2 * zi / 1.6);   // (the carpet laid c. 2011)
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2 * xi, 2 * zi), mat([255, 255, 255], 0.3, { map: tex })); f.rotation.x = -Math.PI / 2; f.position.y = floor; g.add(f);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(2 * xi, 2 * zi), ceilM); c.rotation.x = Math.PI / 2; c.position.y = ceil; g.add(c); }
  // a wall: its middle at (x, z), facing (nx, nz) into the room, its length L
  const WALLS = { 'x-': [-xi, 0, 1, 0, 2 * zi], 'x+': [xi, 0, -1, 0, 2 * zi], 'z-': [0, -zi, 0, 1, 2 * xi], 'z+': [0, zi, 0, -1, 2 * xi] };
  for (const [side, [x, z, nx, nz, L]] of Object.entries(WALLS)) {
    // (v1272, asked: "look out the windows") the wall with its windows cut out of it: you see out through them
    const th = Math.atan2(nx, nz), sgn = nx ? -Math.sin(th) : Math.cos(th), sh = new THREE.Shape();
    sh.moveTo(-L / 2, -H / 2); sh.lineTo(L / 2, -H / 2); sh.lineTo(L / 2, H / 2); sh.lineTo(-L / 2, H / 2); sh.lineTo(-L / 2, -H / 2);
    for (const w of windows) if (w.side === side) {
      const u = w.at * sgn, v0 = w.y0 - floor - H / 2, hole = new THREE.Path();
      hole.moveTo(u - w.w / 2, v0); hole.lineTo(u - w.w / 2, v0 + w.h); hole.lineTo(u + w.w / 2, v0 + w.h); hole.lineTo(u + w.w / 2, v0); hole.lineTo(u - w.w / 2, v0); sh.holes.push(hole);
    }
    const p = new THREE.Mesh(new THREE.ShapeGeometry(sh), plaster); p.position.set(x, floor + H / 2, z); p.rotation.y = th; g.add(p);
    // the oak wainscot, up to the windows' sills, and its moulding; the cornice at the ceiling
    const along = nx ? [0.06, 0.32, L] : [L, 0.32, 0.06];
    put(wood, x + nx * 0.03, floor, z + nz * 0.03, ...along);
    put(woodL, x + nx * 0.06, floor + 0.3, z + nz * 0.06, nx ? 0.08 : L, 0.05, nx ? L : 0.08);
    put(white, x + nx * 0.1, ceil - 0.3, z + nz * 0.1, nx ? 0.2 : L, 0.3, nx ? L : 0.2);
  }
  // a point on a wall: u along it (its own z for x walls, x for z walls), off it by o into the room
  const onWall = (side, u, o) => { const [x, z, nx, nz] = WALLS[side]; return nx ? [x + nx * o, u] : [u, z + nz * o]; };
  // the windows: daylight in white frames, a sill, the sash's meeting rail and its muntins
  for (const w of windows) {
    const [, , nx] = WALLS[w.side], [x, z] = onWall(w.side, w.at, 0.04), ax = !!nx;
    // its glass, out at the wall's outer face, all but clear; and the reveal, the wall's thickness, lining the opening
    { const [gx, gz] = onWall(w.side, w.at, -T + 0.08), pane = new THREE.Mesh(new THREE.PlaneGeometry(w.w, w.h), glassM); pane.position.set(gx, w.y0 + w.h / 2, gz); pane.rotation.y = Math.atan2(nx || 0, WALLS[w.side][3]); pane.renderOrder = 2; g.add(pane); }
    for (const k of [-1, 1]) { const [rx, rz] = onWall(w.side, w.at + k * (w.w / 2 + 0.02), -T / 2); put(plaster, rx, w.y0, rz, ax ? T : 0.04, w.h, ax ? 0.04 : T); }
    for (const yy of [w.y0 - 0.04, w.y0 + w.h]) { const [rx, rz] = onWall(w.side, w.at, -T / 2); put(plaster, rx, yy, rz, ax ? T : w.w + 0.08, 0.04, ax ? w.w + 0.08 : T); }
    // the sash: its meeting rail and muntins (six over six), out in the opening
    { const fr2 = (dx, dy, sx, sy) => { const [px, pz] = onWall(w.side, w.at + dx, -T + 0.12); put(white, px, w.y0 + dy, pz, ax ? 0.05 : sx, sy, ax ? sx : 0.05); };
      fr2(0, w.h * 0.6, w.w, 0.06); for (const k of [-1, 1]) fr2(k * w.w / 6, 0, 0.03, w.h); for (const f of [0.3, 0.85]) fr2(0, w.h * f, w.w, 0.03); }
    const fr = (dx, dy, sx, sy) => { const [px, pz] = onWall(w.side, w.at + dx, 0.07); put(white, px, w.y0 + dy, pz, ax ? 0.06 : sx, sy, ax ? sx : 0.06); };
    fr(0, -0.12, w.w + 0.3, 0.12); fr(0, w.h, w.w + 0.3, 0.14); fr(-w.w / 2 - 0.07, -0.12, 0.14, w.h + 0.26); fr(w.w / 2 + 0.07, -0.12, 0.14, w.h + 0.26);
    { const [px, pz] = onWall(w.side, w.at, 0.16); put(woodL, px, w.y0 - 0.16, pz, ax ? 0.3 : w.w + 0.4, 0.05, ax ? w.w + 0.4 : 0.3); }   // the sill
  }
  // the doors from inside: dark green panels, a fanlight, a white surround
  for (const d of doors) {
    const [, , nx] = WALLS[d.side], ax = !!nx, [x, z] = onWall(d.side, d.at, 0.05);
    put(mat([62, 88, 72], 0.45), x, floor, z, ax ? 0.08 : d.w, d.h, ax ? d.w : 0.08);
    for (const [du, dy, hh] of [[-d.w / 4, 0.25, 1.0], [d.w / 4, 0.25, 1.0], [-d.w / 4, 1.45, 1.0], [d.w / 4, 1.45, 1.0]]) { const [px, pz] = onWall(d.side, d.at + du, 0.1); put(mat([78, 106, 88], 0.45), px, floor + dy, pz, ax ? 0.03 : d.w / 2 - 0.18, hh, ax ? d.w / 2 - 0.18 : 0.03); }   // (its raised panels)
    const [fx, fz] = onWall(d.side, d.at, 0.05); const fan = new THREE.Mesh(new THREE.PlaneGeometry(d.w, 0.6), sky); fan.position.set(fx + (nx || 0) * 0.03, floor + d.h + 0.42, fz + WALLS[d.side][3] * 0.03); fan.rotation.y = Math.atan2(nx || 0, WALLS[d.side][3]); g.add(fan);
    for (const k of [-1, 1]) { const [px, pz] = onWall(d.side, d.at + k * (d.w / 2 + 0.12), 0.08); put(white, px, floor, pz, ax ? 0.12 : 0.24, d.h + 0.9, ax ? 0.24 : 0.12); }
    { const [px, pz] = onWall(d.side, d.at, 0.08); put(white, px, floor + d.h + 0.75, pz, ax ? 0.14 : d.w + 0.5, 0.18, ax ? d.w + 0.5 : 0.14); }
    { const [px, pz] = onWall(d.side, d.at + d.w * 0.35, 0.12); put(brass, px, floor + 1.0, pz, 0.06, 0.06, 0.06); }
  }
  const books = [], bands = [];   // [x, y, z, w (along), h, d, along x or z, colour]
  const blocks = [];
  // ── the window seats: a cushioned seat in each window's bay, up to its sill
  const CUSH = mat([92, 104, 120], 0.35);
  for (const w of windows) {
    const [, , nx] = WALLS[w.side], ax = !!nx, [x, z] = onWall(w.side, w.at, 0.27), top = Math.min(w.y0 - 0.17, floor + 0.46);
    put(white, x, floor, z, ax ? 0.5 : w.w + 0.2, top - floor - 0.08, ax ? w.w + 0.2 : 0.5);
    put(CUSH, x, top - 0.08, z, ax ? 0.48 : w.w + 0.1, 0.09, ax ? w.w + 0.1 : 0.48);
    const [cx, cz] = onWall(w.side, w.at, 0.06); put(CUSH, cx, top, cz, ax ? 0.1 : w.w, 0.34, ax ? w.w : 0.1);   // (a back cushion against the window)
    blocks.push(ax ? [x - 0.3, x + 0.3, z - w.w / 2 - 0.1, z + w.w / 2 + 0.1] : [x - w.w / 2 - 0.1, x + w.w / 2 + 0.1, z - 0.3, z + 0.3]);
  }
  // ── the bookcases: wherever a wall has 0.9 m clear between its windows and doors, floor to 2.5 m, seven shelves
  const CASE_H = 2.5, CASE_D = 0.34, SHELVES = 7;
  function bookcase(side, u0, u1) {
    const [, , nx, nz] = WALLS[side], ax = !!nx, L = u1 - u0, um = (u0 + u1) / 2;
    const at = (u, o) => onWall(side, u, o);
    { const [x, z] = at(um, CASE_D / 2); put(wood, x, floor, z, ax ? CASE_D : L, 0.12, ax ? L : CASE_D); }   // its plinth
    { const [x, z] = at(um, CASE_D / 2 + 0.02); put(wood, x, floor + CASE_H, z, ax ? CASE_D + 0.06 : L + 0.06, 0.1, ax ? L + 0.06 : CASE_D + 0.06); }   // its top
    { const [x, z] = at(um, 0.02); put(mat([70, 44, 26], 0.25), x, floor, z, ax ? 0.03 : L, CASE_H, ax ? L : 0.03); }   // its back
    const bays = Math.max(1, Math.round(L / 0.9)), bw = L / bays;
    for (let k = 0; k <= bays; k++) { const [x, z] = at(u0 + k * bw, CASE_D / 2); put(woodL, x, floor, z, ax ? CASE_D : 0.04, CASE_H, ax ? 0.04 : CASE_D); }   // the uprights
    for (let s = 0; s < SHELVES; s++) {
      const y = floor + 0.12 + s * (CASE_H - 0.2) / SHELVES;
      { const [x, z] = at(um, CASE_D / 2); put(woodL, x, y - 0.025, z, ax ? CASE_D : L, 0.025, ax ? L : CASE_D); }
      for (let k = 0; k < bays; k++) {   // the books along this bay's shelf, now and then a gap or one lying flat
        let u = u0 + k * bw + 0.03; const end = u0 + (k + 1) * bw - 0.03;
        const fill = 0.75 + rnd() * 0.25, stop = u + (end - u) * fill;
        while (u < stop) {
          const t = 0.018 + rnd() * 0.035, h = Math.min(0.3, 0.17 + rnd() * 0.13), d = 0.16 + rnd() * 0.08;
          if (u + t > stop) break;
          const c = BINDINGS[rnd() * BINDINGS.length | 0], v = 0.8 + rnd() * 0.35, colr = c.map(x => Math.min(255, x * v));
          const [x, z] = at(u + t / 2, 0.06 + d / 2);
          books.push([x, y, z, t, h, d, ax, colr]);
          if (rnd() < 0.45) bands.push([x, y + h * (0.72 + rnd() * 0.12), z, t + 0.002, 0.012, d + 0.004, ax]);   // (gilt lettering's band, up the spine)
          u += t + (rnd() < 0.04 ? 0.03 + rnd() * 0.08 : 0.001);
        }
      }
    }
    const [bx0, bz0] = at(u0, 0), [bx1, bz1] = at(u1, CASE_D + 0.05);
    blocks.push([Math.min(bx0, bx1), Math.max(bx0, bx1), Math.min(bz0, bz1), Math.max(bz0, bz1)]);
  }
  // the periodicals: display shelves of magazines face out, five sloping tiers, each with a masthead along its top
  const mast = [];
  function magRack(side, u0, u1) {
    const [, , nx] = WALLS[side], ax = !!nx, L = u1 - u0, um = (u0 + u1) / 2, at = (u, o) => onWall(side, u, o), RH = 1.9;
    { const [x, z] = at(um, 0.02); put(mat([70, 44, 26], 0.25), x, floor, z, ax ? 0.03 : L, RH, ax ? L : 0.03); }
    { const [x, z] = at(um, 0.2); put(wood, x, floor, z, ax ? 0.4 : L, 0.12, ax ? L : 0.4); put(wood, x, floor + RH, z, ax ? 0.42 : L + 0.04, 0.06, ax ? L + 0.04 : 0.42); }
    for (const u of [u0, u1]) { const [x, z] = at(u, 0.2); put(woodL, x, floor, z, ax ? 0.4 : 0.04, RH, ax ? 0.04 : 0.4); }
    const n = Math.max(1, Math.floor((L - 0.08) / 0.27));
    for (let t = 0; t < 5; t++) {
      const y = floor + 0.2 + t * 0.34;
      { const [x, z] = at(um, 0.3); put(woodL, x, y, z, ax ? 0.04 : L, 0.05, ax ? L : 0.04); }   // (the lip the magazines stand on)
      for (let k = 0; k < n; k++) {
        if (rnd() < 0.08) continue;
        const u = u0 + 0.04 + (L - 0.08) * (k + 0.5) / n, [x, z] = at(u, 0.27), c = BINDINGS[rnd() * BINDINGS.length | 0].map(v => Math.min(255, v * (1.1 + rnd() * 0.5)));
        books.push([x, y + 0.02, z, 0.21, 0.28, 0.012, ax, c]);
        mast.push([x, y + 0.24, z, 0.2, 0.035, 0.016, ax]);
      }
    }
    const [bx0, bz0] = at(u0, 0), [bx1, bz1] = at(u1, 0.45);
    blocks.push([Math.min(bx0, bx1), Math.max(bx0, bx1), Math.min(bz0, bz1), Math.max(bz0, bz1)]);
  }
  for (const side of Object.keys(WALLS)) {
    const L = WALLS[side][4], open = [...windows, ...doors].filter(o => o.side === side).map(o => [o.at - o.w / 2 - 0.3, o.at + o.w / 2 + 0.3]).sort((a, b) => a[0] - b[0]);
    let u = -L / 2 + 0.05;
    for (const [a, b] of [...open, [L / 2 - 0.05, Infinity]]) { if (a - u >= 0.9) (side === 'z+' ? magRack : bookcase)(side, u, a); u = Math.max(u, b); }
  }
  // ── the reading tables: two long oak tables down the room's middle, chairs either side, a green-shaded lamp to each pair
  const tableAt = [], chair = (x, z, face) => {
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(woodL, 0, 0.44, 0, 0.44, 0.05, 0.44, c); for (const [a, b] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) put(wood, a, 0, b, 0.04, 0.44, 0.04, c);
    put(woodL, 0, 0.49, 0.2, 0.44, 0.45, 0.04, c); put(leather, 0, 0.49, 0, 0.4, 0.03, 0.38, c);
  };
  for (const zc of [-zi * 0.42, zi * 0.42]) {
    const TL = Math.min(4.2, zi * 0.55), TW = 1.2, x = 0.6;
    put(woodL, x, floor + 0.72, zc, TW, 0.05, TL); put(wood, x, floor + 0.62, zc, TW - 0.1, 0.1, TL - 0.1);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(wood, x + a * (TW / 2 - 0.08), floor, zc + b * (TL / 2 - 0.08), 0.08, 0.72, 0.08);
    for (let k = 0; k < 3; k++) {
      const z = zc - TL / 2 + TL * (k + 0.5) / 3;
      chair(x - TW / 2 - 0.35, z, -Math.PI / 2); chair(x + TW / 2 + 0.35, z, Math.PI / 2);
      // the lamp: brass foot and stem, the green glass shade lying long, lit
      put(brass, x, floor + 0.77, z, 0.16, 0.02, 0.12); put(brass, x, floor + 0.77, z, 0.02, 0.32, 0.02);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.42, 12, 1, false, Math.PI / 2, Math.PI), green); sh.material.side = THREE.DoubleSide; sh.rotation.x = Math.PI / 2; sh.position.set(x, floor + 1.06, z); g.add(sh);   // (its upper half, lying along the table)
      put(lamp, x, floor + 1.02, z, 0.1, 0.02, 0.36);
      // and open books and a stack here and there on the table
      if (special && !special.mesh && k === 1) {   // (v1273) the one book you can open: Millay's Renascence, red cloth, open at its first page, a ribbon, a glow
        const bx = x - 0.32, cov = mat([128, 26, 30], 0.35), pg = new THREE.MeshLambertMaterial({ color: col([246, 238, 216]), emissive: col([60, 54, 40]) });
        put(cov, bx, floor + 0.77, z, 0.32, 0.008, 0.46); const pages = put(pg, bx, floor + 0.778, z, 0.3, 0.018, 0.44);
        put(mat([200, 160, 60], 0.4), bx + 0.02, floor + 0.797, z + 0.12, 0.012, 0.002, 0.3);   // (the ribbon)
        const glow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: col([255, 224, 150]), transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }));
        glow.rotation.x = -Math.PI / 2; glow.position.set(bx, floor + 0.8, z); g.add(glow);
        special.mesh = pages; special.glow = glow; special.u = bx; special.v = z; special.stand = { u: x - TW / 2 - 1.05, v: z };
      }
      for (const side of [-1, 1]) if (!(special && special.u === x - 0.32 && special.v === z && side === -1) && rnd() < 0.7) {
        const bx = x + side * 0.32, c = BINDINGS[rnd() * BINDINGS.length | 0];
        if (rnd() < 0.6) { put(white, bx, floor + 0.775, z + (rnd() - 0.5) * 0.3, 0.26, 0.02, 0.36); put(mat(c, 0.3), bx, floor + 0.77, z, 0.27, 0.006, 0.37); }   // (open: its pages)
        else for (let s = 0, y = floor + 0.775; s < 2 + (rnd() * 3 | 0); s++) { const h = 0.03 + rnd() * 0.03; const k = put(mat(BINDINGS[rnd() * BINDINGS.length | 0], 0.3), bx, y, z + (rnd() - 0.5) * 0.3, 0.17 + rnd() * 0.05, h, 0.24 + rnd() * 0.04); k.rotation.y = (rnd() - 0.5) * 0.4; y += h; }
      }
    }
    tableAt.push([x - TW / 2 - 0.6, x + TW / 2 + 0.6, zc - TL / 2 - 0.15, zc + TL / 2 + 0.15]);
  }
  blocks.push(...tableAt);
  // ── the computers "for research and reference": two tables of them by the door, monitors and keyboards, office chairs
  const door = doors[0], DARK = mat([30, 32, 36], 0.2), SCREEN = new THREE.MeshBasicMaterial({ color: col([150, 176, 200]) });
  if (door && door.side.startsWith('x')) {
    const sx = door.side === 'x-' ? 1 : -1, tx = sx * (-xi + 2.6);
    for (const tz of [door.at - 3.4, door.at + 3.4]) {
      put(woodL, tx, floor + 0.72, tz, 0.8, 0.04, 2.4); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(DARK, tx + a * 0.34, floor, tz + b * 1.12, 0.04, 0.72, 0.04);
      for (const dz of [-0.6, 0.6]) {
        const mx = tx - sx * 0.22;
        put(DARK, mx, floor + 0.76, tz + dz, 0.18, 0.02, 0.22); put(DARK, mx, floor + 0.76, tz + dz, 0.04, 0.16, 0.04);
        put(DARK, mx, floor + 0.9, tz + dz, 0.03, 0.34, 0.56); put(SCREEN, mx + sx * 0.02, floor + 0.92, tz + dz, 0.01, 0.3, 0.52);
        put(DARK, tx + sx * 0.12, floor + 0.745, tz + dz, 0.15, 0.015, 0.44);   // (the keyboard)
        const ch = new THREE.Group(); ch.position.set(tx + sx * 0.75, floor, tz + dz); g.add(ch);   // an office chair: its five-star base, seat and back
        put(DARK, 0, 0.05, 0, 0.55, 0.04, 0.06, ch); put(DARK, 0, 0.05, 0, 0.06, 0.04, 0.55, ch); put(DARK, 0, 0.07, 0, 0.05, 0.36, 0.05, ch);
        put(mat([40, 50, 64], 0.3), 0, 0.43, 0, 0.48, 0.07, 0.46, ch); put(mat([40, 50, 64], 0.3), sx * 0.24, 0.5, 0, 0.06, 0.5, 0.44, ch);
      }
      blocks.push([tx - 0.5, tx + 0.5, tz - 1.25, tz + 1.25]);
    }
  }
  // ── the newspapers, hung on wooden poles in their rack, by the periodicals
  { const nx0 = -xi * 0.55, nz0 = zi - 2.0;
    for (const a of [-0.55, 0.55]) put(wood, nx0 + a, floor, nz0, 0.06, 1.35, 0.5);
    for (let k = 0; k < 4; k++) { const y = floor + 1.25 - k * 0.07;
      for (const f of [-1, 1]) { put(woodL, nx0, y, nz0 + f * (0.12 + k * 0.03), 1.08, 0.025, 0.025); put(mat([226, 222, 210], 0.45), nx0 + (k % 2 ? 0.05 : -0.04), y - 0.42, nz0 + f * (0.13 + k * 0.03), 0.42, 0.42, 0.012); } }
    blocks.push([nx0 - 0.65, nx0 + 0.65, nz0 - 0.45, nz0 + 0.45]); }
  // ── armchairs "comfy": two pairs, each round a little table, in the harbour end of the room
  const UPH = mat([120, 64, 50], 0.3);
  const armchair = (x, z, face) => {
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(UPH, 0, 0.08, 0, 0.78, 0.34, 0.78, c); put(mat([138, 76, 60], 0.3), 0, 0.42, -0.04, 0.56, 0.1, 0.62, c);   // its base and seat cushion
    put(UPH, 0, 0.08, 0.32, 0.78, 0.9, 0.16, c); for (const a of [-1, 1]) put(UPH, a * 0.33, 0.08, 0, 0.13, 0.58, 0.78, c);   // back and arms
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(wood, a * 0.33, 0, b * 0.33, 0.05, 0.08, 0.05, c);
  };
  for (const zs of [-1, 1]) {
    const zc = zs * (zi - 1.75), x0 = xi * 0.25, x1 = xi * 0.25 + 1.9;
    armchair(x0, zc, -Math.PI / 2); armchair(x1, zc, Math.PI / 2);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20), woodL); t.position.set((x0 + x1) / 2, floor + 0.55, zc); g.add(t); put(wood, (x0 + x1) / 2, floor, zc, 0.06, 0.53, 0.06);
    put(mat(BINDINGS[zs > 0 ? 3 : 9], 0.3), (x0 + x1) / 2, floor + 0.57, zc, 0.2, 0.012, 0.27);   // (a magazine left on it)
    blocks.push([x0 - 0.5, x1 + 0.5, zc - 0.5, zc + 0.5]);
  }
  // ── the lights: white glass globes hung on brass rods, two rows down the room
  for (const zc of [-zi * 0.55, 0, zi * 0.55]) for (const x of [-xi * 0.4, xi * 0.4]) {
    put(brass, x, ceil - 1.3, zc, 0.03, 1.3, 0.03);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10), lamp); s.position.set(x, ceil - 1.45, zc); g.add(s);
  }
  // the books, one instanced mesh of boxes and one of their gilt bands
  const unit = new THREE.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const inst = (list, m, colour) => {
    const I = new THREE.InstancedMesh(unit, m, list.length);
    list.forEach(([x, y, z, t, h, d, ax, c], i) => {   // (t along the wall; on an x wall along is z)
      q.setFromAxisAngle(Y, 0); I.setMatrixAt(i, m4.compose(p.set(x, y, z), q, ax ? sc.set(d, h, t) : sc.set(t, h, d)));
      if (colour) I.setColorAt(i, col(c));
    });
    g.add(I); return I;
  };
  if (books.length) inst(books, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: col([50, 44, 36]) }), true);
  if (bands.length) inst(bands, mat([196, 160, 72], 0.5), false);
  if (mast.length) inst(mast, mat([240, 238, 232], 0.6), false);
  // the windows, for a tap on one (bay3d.js indoorTap): the opening at the wall's inner face, and where to stand at it
  const wins = windows.map(w => { const [, , nx, nz] = WALLS[w.side], [x, z] = onWall(w.side, w.at, 0), [fx, fz] = onWall(w.side, w.at, 1.2); return { x, z, nx, nz, half: w.w / 2, y0: w.y0, y1: w.y0 + w.h, stand: { u: fx, v: fz } }; });
  return { group: g, room: { x0: -xi + 0.45, x1: xi - 0.45, z0: -zi + 0.45, z1: zi - 0.45 }, blocks, floor, wins, books: books.length, book: special?.mesh ? special : null };
}
