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
// (v1274) style: 'camden' (its Reading Room's furniture) or 'neh' (Northeast Harbor's); bay: { side, at, w, s } a bay out
// of that wall, w wide (outside), straight for s and then round (a half circle), windows all round it
export function buildInterior({ W, D, floor, ceil, doors = [], windows = [], seed = 3, book = null, style = 'camden', bay = null }) {
  const special = book ? { ...book } : null;
  const g = new THREE.Group(); g.name = 'interior';
  let sd = seed * 7919 + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const T = 0.35, xi = W / 2 - T, zi = D / 2 - T, H = ceil - floor;   // (the inside faces of the walls)
  const plaster = mat([232, 222, 196], 0.45), wood = mat([92, 58, 34], 0.3), woodL = mat([128, 86, 50], 0.3), ceilM = mat([244, 240, 228], 0.55);
  const brass = mat([190, 150, 70], 0.4), green = mat([30, 92, 58], 0.5), leather = mat([96, 40, 28], 0.3), sky = new THREE.MeshBasicMaterial({ color: col([214, 230, 240]) }),
    glassM = new THREE.MeshBasicMaterial({ color: col([200, 220, 230]), transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const OAKB = mat([150, 110, 70], 0.3), white = mat([236, 234, 226], 0.5), lamp = new THREE.MeshBasicMaterial({ color: col([255, 236, 190]) });
  const put = (m, x, y, z, w, h, d, parent = g) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); parent.add(k); return k; };
  // the floor, ceiling and walls (facing in)
  // (v1274) the floor's outline: the room, and a bay's half circle out of one side → a Shape in (x, -z)
  const BAY = bay && (() => { const [bx, bz, bnx, bnz] = { 'x-': [-xi, 0, 1, 0], 'x+': [xi, 0, -1, 0], 'z-': [0, -zi, 0, 1], 'z+': [0, zi, 0, -1] }[bay.side];
    const ox = -bnx, oz = -bnz, ax = !!bnx, r = bay.w / 2 - T, sgn = ax ? 1 : 1;   // (out of the room; across it)
    const c0 = ax ? [bx, bay.at] : [bay.at, bz], ux = ax ? 0 : 1, uz = ax ? 1 : 0;   // (where it opens, and the way along that wall)
    const ring = [];   // round from one side of the opening to the other, on the inside face
    ring.push([c0[0] - ux * r, c0[1] - uz * r]);
    const cx = c0[0] + ox * (bay.s + T), cz = c0[1] + oz * (bay.s + T), N = bay.n || 12;   // (v1274: Rockland's apse, seven faces)
    for (let k = 0; k <= N; k++) { const a = -Math.PI / 2 + Math.PI * k / N, along = Math.sin(a) * r, out = Math.cos(a) * r; ring.push([cx + ux * along + ox * out, cz + uz * along + oz * out]); }
    ring.push([c0[0] + ux * r, c0[1] + uz * r]);
    return { ring, r, cx, cz, ox, oz, ux, uz, c0, sgn };
  })();
  const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi1, zi1] = P[i], [xj, zj] = P[j]; if ((zi1 > z) !== (zj > z) && x < (xj - xi1) * (z - zi1) / (zj - zi1) + xi1) c = !c; } return c; };
  { const tex = style !== 'camden' ? planks() : carpet(), FM = mat([255, 255, 255], 0.3, { map: tex });   // (Camden: the carpet laid c. 2011; Northeast Harbor: oak boards, a guess)
    const outline = [[-xi, -zi], [xi, -zi], [xi, zi], [-xi, zi]];
    const shp = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)));
    const parts = [shp]; if (BAY) parts.push(new THREE.Shape(BAY.ring.map(([x, z]) => new THREE.Vector2(x, -z))));
    for (const sh of parts) {
      const fg = new THREE.ShapeGeometry(sh); fg.rotateX(-Math.PI / 2);   // (x, -z) → (x, 0, z)
      const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.6, uv.getY(i) / 1.6); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      const f = new THREE.Mesh(fg, FM); f.position.y = floor; g.add(f);
      const cg = new THREE.ShapeGeometry(sh); cg.rotateX(Math.PI / 2); cg.scale(1, 1, -1);   // (facing down)
      const cc = new THREE.Mesh(cg, ceilM); cc.material.side = THREE.DoubleSide; cc.position.y = ceil; g.add(cc);
    }
  }
  // a wall: its middle at (x, z), facing (nx, nz) into the room, its length L
  const WALLS = { 'x-': [-xi, 0, 1, 0, 2 * zi], 'x+': [xi, 0, -1, 0, 2 * zi], 'z-': [0, -zi, 0, 1, 2 * xi], 'z+': [0, zi, 0, -1, 2 * xi] };
  for (const [side, [x, z, nx, nz, L]] of Object.entries(WALLS)) {
    // (v1272, asked: "look out the windows") the wall with its windows cut out of it: you see out through them
    const th = Math.atan2(nx, nz), sgn = nx ? -Math.sin(th) : Math.cos(th);
    // (v1274) in pieces either side of a bay's opening
    const gap = bay && bay.side === side ? [bay.at * sgn - (bay.w / 2 - T), bay.at * sgn + (bay.w / 2 - T)] : null;
    for (const [a, b] of gap ? [[-L / 2, gap[0]], [gap[1], L / 2]] : [[-L / 2, L / 2]]) {
      if (b - a < 0.02) continue;
      const sh = new THREE.Shape(); sh.moveTo(a, -H / 2); sh.lineTo(b, -H / 2); sh.lineTo(b, H / 2); sh.lineTo(a, H / 2); sh.lineTo(a, -H / 2);
      for (const w of windows) if (w.side === side) {
        const u = w.at * sgn, v0 = w.y0 - floor - H / 2, hole = new THREE.Path(); if (u < a || u > b) continue;
        hole.moveTo(u - w.w / 2, v0); hole.lineTo(u - w.w / 2, v0 + w.h); hole.lineTo(u + w.w / 2, v0 + w.h); hole.lineTo(u + w.w / 2, v0); hole.lineTo(u - w.w / 2, v0); sh.holes.push(hole);
      }
      const p = new THREE.Mesh(new THREE.ShapeGeometry(sh), plaster); p.position.set(x, floor + H / 2, z); p.rotation.y = th; g.add(p);
    }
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
  // ── (v1274) the bay: its sides and its half circle glazed, a low shelf of books under the glass, windows to tap
  const bayWins = [];
  if (BAY) {
    const SILL = floor + (bay.sill ?? 0.75), HEAD = ceil - (bay.head ?? 0.45), R = BAY.ring, spines = (() => {   // the shelf's face: book spines, drawn once
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#4a3020'; c.fillRect(0, 0, 256, 64);
      for (const y0 of [4, 34]) for (let x = 2; x < 254; ) { const t = 3 + rnd() * 6, h = 20 + rnd() * 8, b = BINDINGS[rnd() * BINDINGS.length | 0]; c.fillStyle = `rgb(${b})`; c.fillRect(x, y0 + 28 - h, t, h); x += t + 0.6; }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
    const shelfM = new THREE.MeshLambertMaterial({ map: spines, emissive: col([60, 50, 40]), emissiveMap: spines });
    for (let i = 0; i + 1 < R.length; i++) {
      const [ax0, az0] = R[i], [bx0, bz0] = R[i + 1], L = Math.hypot(bx0 - ax0, bz0 - az0); if (L < 0.05) continue;
      const mx = (ax0 + bx0) / 2, mz = (az0 + bz0) / 2; let nx = -(bz0 - az0) / L, nz = (bx0 - ax0) / L;
      if ((BAY.cx - BAY.ox * (BAY.r + 1) - mx) * nx + (BAY.cz - BAY.oz * (BAY.r + 1) - mz) * nz < 0) { nx = -nx; nz = -nz; }   // (facing in)
      const th = Math.atan2(nx, nz), band = (y0, y1, m) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.01, y1 - y0), m); q.position.set(mx, (y0 + y1) / 2, mz); q.rotation.y = th; g.add(q); return q; };
      band(floor, SILL, plaster); band(HEAD, ceil, plaster);
      const ww = bay.win ? Math.min(bay.win, L - 0.5) : L;   // (v1275, Rockland: a 6/6 window in each face, a pilaster between)
      if (bay.win) {
        const tx = (bx0 - ax0) / L, tz = (bz0 - az0) / L, side = (L - ww) / 2;
        for (const k of [-1, 1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(side + 0.01, HEAD - SILL), plaster); q.position.set(mx + tx * k * (ww + side) / 2, (SILL + HEAD) / 2, mz + tz * k * (ww + side) / 2); q.rotation.y = th; g.add(q); }
        const pl = new THREE.Mesh(new THREE.BoxGeometry(0.34, ceil - floor - 0.35, 0.14), white); pl.position.set(ax0 + nx * 0.07, floor + (ceil - floor - 0.35) / 2, az0 + nz * 0.07); pl.rotation.y = th; g.add(pl);   // the Doric pilaster
        for (const f of [1 / 3, 2 / 3]) for (const yy of [SILL + (HEAD - SILL) * 0.25, SILL + (HEAD - SILL) * 0.75]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, (HEAD - SILL) / 2, 0.03), white); m.position.set(mx + tx * (f - 0.5) * ww, yy, mz + tz * (f - 0.5) * ww); g.add(m); }   // (its muntins)
        { const m = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.05, 0.05), white); m.position.set(mx, (SILL + HEAD) / 2, mz); m.rotation.y = th; g.add(m); }
      }
      const gp = new THREE.Mesh(new THREE.PlaneGeometry(ww, HEAD - SILL), glassM); gp.position.set(mx, (SILL + HEAD) / 2, mz); gp.rotation.y = th; gp.renderOrder = 2; g.add(gp);
      if (!bay.win) put(white, ax0, SILL, az0, 0.09, HEAD - SILL, 0.09);   // the mullion
      { const hd = new THREE.Mesh(new THREE.BoxGeometry(L + 0.04, 0.1, 0.08), white); hd.position.set(mx, HEAD, mz); hd.rotation.y = th; g.add(hd); }   // (the head)
      // the shelf of reference books under it: its top, and its face of spines
      const top = new THREE.Mesh(new THREE.BoxGeometry(L + 0.02, 0.04, 0.38), OAKB); top.position.set(mx + nx * 0.19, SILL - 0.06, mz + nz * 0.19); top.rotation.y = th; g.add(top);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(L, SILL - floor - 0.14), shelfM); face.position.set(mx + nx * 0.38, floor + (SILL - floor - 0.14) / 2 + 0.06, mz + nz * 0.38); face.rotation.y = th; g.add(face);
      spines.repeat.set(1, 1);
      bayWins.push({ x: mx, z: mz, nx, nz, half: ww / 2, y0: SILL, y1: HEAD, stand: { u: mx + nx * 1.3, v: mz + nz * 1.3 } });
    }
  }
  const books = [], bands = [];   // [x, y, z, w (along), h, d, along x or z, colour]
  const blocks = [];
  // ── the window seats: a cushioned seat in each window's bay, up to its sill
  const CUSH = mat([92, 104, 120], 0.35);
  for (const w of style === 'camden' ? windows : []) {
    const [, , nx] = WALLS[w.side], ax = !!nx, [x, z] = onWall(w.side, w.at, 0.27), top = Math.min(w.y0 - 0.17, floor + 0.46);
    put(white, x, floor, z, ax ? 0.5 : w.w + 0.2, top - floor - 0.08, ax ? w.w + 0.2 : 0.5);
    put(CUSH, x, top - 0.08, z, ax ? 0.48 : w.w + 0.1, 0.09, ax ? w.w + 0.1 : 0.48);
    const [cx, cz] = onWall(w.side, w.at, 0.06); put(CUSH, cx, top, cz, ax ? 0.1 : w.w, 0.34, ax ? w.w : 0.1);   // (a back cushion against the window)
    blocks.push(ax ? [x - 0.3, x + 0.3, z - w.w / 2 - 0.1, z + w.w / 2 + 0.1] : [x - w.w / 2 - 0.1, x + w.w / 2 + 0.1, z - 0.3, z + 0.3]);
  }
  // ── the bookcases: wherever a wall has 0.9 m clear between its windows and doors, floor to 2.5 m, seven shelves
  const CASE_H = style === 'neh' ? 1.55 : style === 'rockland' ? 2.1 : 2.5, CASE_D = 0.34, SHELVES = style === 'neh' ? 5 : style === 'rockland' ? 6 : 7;   // (Northeast Harbor: lower, the bird paintings over them)
  function bookcase(side, u0, u1, art = false) {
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
    if (art) for (let k = 0, n = Math.max(1, Math.floor(L / 1.6)); k < n; k++) birdPrint(side, u0 + L * (k + 0.5) / n, floor + CASE_H + 0.25);   // (paintings of birds over them)
  }
  // (v1274) a framed painting of a bird: the reading room's Carroll Tyson birds of Mount Desert Island (in spirit: drawn here,
  // not his), each a different bird on a cream ground, in a gilt-and-black frame
  let birdN = 0;
  function birdPrint(side, u, y) {
    const [, , nx, nz] = WALLS[side], [x, z] = onWall(side, u, 0.03), k = birdN++;
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 120; const c = cv.getContext('2d');
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, 96, 120);
    c.strokeStyle = '#6b5a40'; c.lineWidth = 3; c.beginPath(); c.moveTo(8, 92 - (k % 3) * 6); c.quadraticCurveTo(50, 80, 90, 96); c.stroke();   // the branch
    const P = [['#3a5f8f', '#c8683a'], ['#8a2a22', '#3a3028'], ['#e0b830', '#2a2a2a'], ['#5a4a3a', '#e8e0d0'], ['#2f6a5a', '#d8c070'], ['#404850', '#f0ece4']][k % 6];
    c.fillStyle = P[0]; c.beginPath(); c.ellipse(48, 64, 22, 14, -0.4, 0, Math.PI * 2); c.fill();   // body
    c.beginPath(); c.arc(66, 46, 10, 0, Math.PI * 2); c.fill();   // head
    c.fillStyle = P[1]; c.beginPath(); c.ellipse(46, 70, 14, 8, -0.4, 0, Math.PI * 2); c.fill();   // breast
    c.fillStyle = P[0]; c.beginPath(); c.moveTo(30, 70); c.lineTo(8, 84); c.lineTo(14, 72); c.fill();   // tail
    c.fillStyle = '#d0a030'; c.beginPath(); c.moveTo(75, 44); c.lineTo(86, 47); c.lineTo(75, 50); c.fill();   // beak
    c.fillStyle = '#111'; c.beginPath(); c.arc(69, 44, 1.8, 0, Math.PI * 2); c.fill();
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const fw = 0.62, fh = 0.78, ax = !!nx;
    put(mat([40, 34, 28], 0.3), x, y, z, ax ? 0.04 : fw + 0.1, fh + 0.1, ax ? fw + 0.1 : 0.04);   // the frame
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshLambertMaterial({ map: t, emissive: col([90, 86, 76]), emissiveMap: t }));
    pic.position.set(x + nx * 0.025, y + 0.05 + fh / 2, z + nz * 0.025); pic.rotation.y = Math.atan2(nx, nz); g.add(pic);
  }
  const keepClear = [];   // (wall lengths the Northeast Harbor room keeps for other things: its fireplace)
  // (Rockland, v1275: its fireplace at the north end, under one of the nomination's two end chimneys; the tables, a guess)
  const FIRE = style === 'rockland' ? { side: 'z-', at: 0, w: 3.0, rack: false } : { side: 'x-', at: 0, w: 6.0, rack: true };
  const NEH_TABLES = style === 'rockland' ? [[-xi * 0.36, zi * 0.15], [xi * 0.36, zi * 0.15], [-xi * 0.36, zi * 0.53], [xi * 0.36, zi * 0.53]] : [[-xi * 0.25, -zi * 0.45], [-xi * 0.25, zi * 0.15]];
  const DARKN = mat([30, 32, 36], 0.2), SCREENN = new THREE.MeshBasicMaterial({ color: col([150, 176, 200]) });
  if (style !== 'camden') keepClear.push(FIRE);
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
    const L = WALLS[side][4], open = [...windows, ...doors, ...(bay ? [bay] : []), ...keepClear].filter(o => o.side === side).map(o => [o.at - o.w / 2 - 0.3, o.at + o.w / 2 + 0.3]).sort((a, b) => a[0] - b[0]);
    let u = -L / 2 + 0.05;
    for (const [a, b] of [...open, [L / 2 - 0.05, Infinity]]) { if (a - u >= 0.9) (side === 'z+' && style === 'camden' ? magRack : bookcase)(side, u, a, style === 'neh'); u = Math.max(u, b); }
  }
  if (style === 'camden') {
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
  }
  if (style !== 'camden') {
  // ── (v1274) Northeast Harbor Library (2007). From a 2016 visit (libraryvisitsproject.blogspot.com): "A curved window wall
  // embraces a couch and easy chairs", reference shelves under the windows, large Audubon prints between them, five
  // computers on "a hexagonal table in the center of the space", a room with a fireplace and newspapers hung on "classic
  // library newspaper sticks". From the Bangor Daily News (2024): in the reading room, twenty paintings of birds of Mount
  // Desert Island by Carroll Tyson. Gathered here in one room; where each thing stands, the colours and the floor: guesses.
  const SOFA = mat([70, 88, 104], 0.3), SOFA2 = mat([84, 104, 122], 0.3), OAK = mat([150, 110, 70], 0.3);
  const easy = (x, z, face, m = SOFA) => {
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(m, 0, 0.08, 0, 0.84, 0.34, 0.84, c); put(SOFA2, 0, 0.42, -0.04, 0.6, 0.1, 0.64, c);
    put(m, 0, 0.08, 0.34, 0.84, 0.86, 0.16, c); for (const s2 of [-1, 1]) put(m, s2 * 0.35, 0.08, 0, 0.14, 0.56, 0.84, c);
    return c;
  };
  const sofa = (x, z, face) => {
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(SOFA, 0, 0.08, 0, 2.1, 0.34, 0.9, c); for (const s2 of [-0.5, 0.5]) put(SOFA2, s2, 0.42, -0.05, 0.98, 0.1, 0.68, c);
    put(SOFA, 0, 0.08, 0.37, 2.1, 0.84, 0.18, c); for (const s2 of [-1, 1]) put(SOFA, s2 * 0.98, 0.08, 0, 0.16, 0.58, 0.9, c);
  };
  const chairAt = (x, z, face) => {
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(OAK, 0, 0.44, 0, 0.44, 0.05, 0.44, c); for (const [a2, b2] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) put(OAK, a2, 0, b2, 0.04, 0.44, 0.04, c);
    put(OAK, 0, 0.49, 0.2, 0.44, 0.42, 0.04, c);
  };
  // the curved window wall: its shelves of reference books under the windows, a couch and easy chairs in its embrace
  if (BAY && style === 'rockland') {   // (Rockland: a round oak table in the apse, six chairs round it)
    const { cx, cz } = BAY, tb = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 32), OAK); tb.position.set(cx, floor + 0.72, cz); g.add(tb);
    put(OAK, cx, floor, cz, 0.25, 0.72, 0.25); put(OAK, cx, floor, cz, 0.8, 0.06, 0.8);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; chairAt(cx + Math.sin(a) * 1.25, cz + Math.cos(a) * 1.25, a); }
    put(mat(BINDINGS[5], 0.3), cx + 0.2, floor + 0.745, cz - 0.1, 0.3, 0.02, 0.4); blocks.push([cx - 1.65, cx + 1.65, cz - 1.65, cz + 1.65]);
  } else if (BAY) {
    const { cx, cz, ox, oz, ux, uz, r } = BAY;
    sofa(cx - ox * 0.2, cz - oz * 0.2, Math.atan2(-ox, -oz));   // (facing out, to the windows)
    for (const s2 of [-1, 1]) easy(cx + ux * s2 * 2.1 + ox * 1.4, cz + uz * s2 * 2.1 + oz * 1.4, Math.atan2(s2 * ux - ox * 0.3, s2 * uz - oz * 0.3));   // (facing each other across the table)
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 24), OAK); tb.position.set(cx + ox * 1.3, floor + 0.42, cz + oz * 1.3); g.add(tb); put(OAK, cx + ox * 1.3, floor, cz + oz * 1.3, 0.08, 0.4, 0.08);
    put(mat(BINDINGS[2], 0.3), cx + ox * 1.3, floor + 0.44, cz + oz * 1.3, 0.22, 0.03, 0.3);   // (a book of birds left open on it)
    const xs = [cx - ox * 0.2, cx + ox * 1.3, cx + ux * 2.1 + ox * 1.4, cx - ux * 2.1 + ox * 1.4, cx + ux * 1.2 - ox * 0.2, cx - ux * 1.2 - ox * 0.2];
    const zs = [cz - oz * 0.2, cz + oz * 1.3, cz + uz * 2.1 + oz * 1.4, cz - uz * 2.1 + oz * 1.4, cz + uz * 1.2 - oz * 0.2, cz - uz * 1.2 - oz * 0.2];
    for (let i = 0; i < xs.length; i++) blocks.push([xs[i] - 0.55, xs[i] + 0.55, zs[i] - 0.55, zs[i] + 0.55]);
  }
  // (Rockland) the delivery desk, opposite the door: a long oak counter, its top, a lamp and the books on it
  if (style === 'rockland' && doors[0]) { const d0 = doors[0], [kx, kz] = onWall(d0.side, d0.at, 2 * xi - 2.2), ax = d0.side.startsWith('x');
    put(OAK, kx, floor, kz, ax ? 0.8 : 3.6, 1.0, ax ? 3.6 : 0.8); put(mat([110, 74, 44], 0.3), kx, floor + 1.0, kz, ax ? 0.95 : 3.8, 0.06, ax ? 3.8 : 0.95);
    put(brass, kx, floor + 1.06, kz + (ax ? 1.2 : 0), 0.14, 0.02, 0.14); put(green, kx, floor + 1.4, kz + (ax ? 1.2 : 0), 0.3, 0.12, 0.3); put(brass, kx, floor + 1.06, kz + (ax ? 1.2 : 0), 0.02, 0.34, 0.02);
    for (let k = 0; k < 4; k++) put(mat(BINDINGS[(k * 5) % BINDINGS.length], 0.3), kx, floor + 1.06 + k * 0.05, kz - (ax ? 1.1 : 0), 0.22, 0.05, 0.3);
    blocks.push([kx - (ax ? 0.5 : 1.9), kx + (ax ? 0.5 : 1.9), kz - (ax ? 1.9 : 0.5), kz + (ax ? 1.9 : 0.5)]); }
  // the computers: five round a hexagonal table, its middle, near the door
  if (style === 'neh') { const dz = doors[0], [dx0, dz0] = dz ? onWall(dz.side, dz.at, 4.2) : [0, 0], R6 = 0.95;
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(R6, R6, 0.05, 6), OAK); hex.position.set(dx0, floor + 0.72, dz0); g.add(hex);
    put(mat([60, 50, 40], 0.3), dx0, floor, dz0, 0.5, 0.7, 0.5);
    for (let k = 0; k < 5; k++) {
      const a = (k + 0.5) / 6 * Math.PI * 2, sx = Math.sin(a), sz = Math.cos(a);
      const mon = new THREE.Group(); mon.position.set(dx0 + sx * 0.55, floor + 0.745, dz0 + sz * 0.55); mon.rotation.y = a; g.add(mon);
      put(DARKN, 0, 0, 0, 0.2, 0.02, 0.16, mon); put(DARKN, 0, 0, 0, 0.04, 0.16, 0.04, mon); put(DARKN, 0, 0.14, -0.02, 0.5, 0.32, 0.03, mon); put(SCREENN, 0, 0.16, 0.0, 0.46, 0.28, 0.01, mon);
      put(DARKN, dx0 + sx * 0.78, floor + 0.745, dz0 + sz * 0.78, 0.4, 0.015, 0.14).rotation.y = a;
      chairAt(dx0 + sx * 1.35, dz0 + sz * 1.35, a);
    }
    blocks.push([dx0 - 1.7, dx0 + 1.7, dz0 - 1.7, dz0 + 1.7]); }
  // the fireplace: brick, a white mantel, a fire laid and lit; two easy chairs before it; the newspapers on their sticks by it
  { const fs = FIRE.side, [fx, fz] = onWall(fs, FIRE.at, 0), [, , nx, nz] = WALLS[fs], ax = !!nx, along = (o, u2, y, w2, h2, d2, m) => { const [px, pz] = onWall(fs, FIRE.at + u2, o); return put(m, px, y, pz, ax ? d2 : w2, h2, ax ? w2 : d2); };
    const BRICK = mat([150, 74, 56], 0.3);
    along(0.25, 0, floor, 2.0, 1.35, 0.5, BRICK); along(0.52, 0, floor + 0.12, 0.95, 0.85, 0.04, mat([18, 14, 12], 0.1));   // the chimney breast, its opening
    along(0.55, 0, floor + 0.14, 0.7, 0.22, 0.03, new THREE.MeshBasicMaterial({ color: col([255, 140, 50]) })); along(0.56, 0, floor + 0.14, 0.4, 0.4, 0.02, new THREE.MeshBasicMaterial({ color: col([255, 200, 90]) }));   // the fire's glow
    along(0.55, 0, floor + 1.35, 2.3, 0.08, 0.6, white); along(0.25, 0, floor + 1.43, 1.6, ceil - floor - 1.43, 0.5, plaster);   // the mantel, the breast up to the ceiling
    along(0.8, 0, floor, 2.1, 0.03, 0.6, mat([60, 58, 56], 0.3));   // the hearth
    for (const s2 of [-1, 1]) { const [px, pz] = onWall(fs, FIRE.at + s2 * 1.1, 2.3); easy(px, pz, Math.atan2(nx * 0.8 + (ax ? 0 : s2 * 0.6), nz * 0.8 + (ax ? s2 * 0.6 : 0)), mat([128, 62, 48], 0.3)); blocks.push([px - 0.55, px + 0.55, pz - 0.55, pz + 0.55]); }   // (facing the fire, a little in)
    const [b0x, b0z] = onWall(fs, FIRE.at - 1.25, 0), [b1x, b1z] = onWall(fs, FIRE.at + 1.25, 0.9); blocks.push([Math.min(b0x, b1x), Math.max(b0x, b1x), Math.min(b0z, b1z), Math.max(b0z, b1z)]);
    // the newspaper rack, sticks hung over it
    if (FIRE.rack) { const [nx0, nz0] = onWall(fs, FIRE.at + 2.6, 0.5), R = new THREE.Group(); R.position.set(nx0, floor, nz0); R.rotation.y = Math.atan2(nx, nz); g.add(R);
    for (const a2 of [-0.55, 0.55]) put(OAK, a2, 0, 0, 0.06, 1.35, 0.5, R);
    for (let k = 0; k < 4; k++) { const y = 1.25 - k * 0.07; for (const f of [-1, 1]) { put(OAK, 0, y, f * (0.12 + k * 0.03), 1.08, 0.025, 0.025, R); put(mat([226, 222, 210], 0.45), (k % 2 ? 0.05 : -0.04), y - 0.42, f * (0.13 + k * 0.03), 0.42, 0.42, 0.012, R); } }
    blocks.push([nx0 - 0.7, nx0 + 0.7, nz0 - 0.7, nz0 + 0.7]); } }
  // two reading tables, chairs round them
  for (const [tx, tz] of NEH_TABLES) {
    put(OAK, tx, floor + 0.72, tz, 1.0, 0.05, 2.0); for (const [a2, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(OAK, tx + a2 * 0.42, floor, tz + b2 * 0.92, 0.06, 0.72, 0.06);
    for (const dz2 of [-0.5, 0.5]) { chairAt(tx - 0.85, tz + dz2, -Math.PI / 2); chairAt(tx + 0.85, tz + dz2, Math.PI / 2); }
    if (rnd() < 0.8) { put(white, tx - 0.2, floor + 0.775, tz - 0.3, 0.26, 0.02, 0.36); put(mat(BINDINGS[rnd() * BINDINGS.length | 0], 0.3), tx - 0.2, floor + 0.77, tz - 0.3, 0.27, 0.006, 0.37); }
    blocks.push([tx - 1.3, tx + 1.3, tz - 1.25, tz + 1.25]);
  }
  // the lights: flat white drums under the ceiling (Rockland: white globes on rods, of its time)
  if (style === 'rockland') for (const lz of [-zi * 0.6, -zi * 0.2, zi * 0.2, zi * 0.6, ...(BAY ? [BAY.cz - zi] : [])]) for (const lx of [-xi * 0.4, xi * 0.4]) {
    const z2 = lz === BAY?.cz - zi ? BAY.cz : lz; put(brass, lx * (lz === BAY?.cz - zi ? 0 : 1), ceil - 1.2, z2, 0.03, 1.2, 0.03);
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 10), lamp); sp.position.set(lx * (lz === BAY?.cz - zi ? 0 : 1), ceil - 1.35, z2); g.add(sp);
  }
  else for (const [lx, lz] of [[-xi * 0.5, -zi * 0.5], [xi * 0.0, -zi * 0.5], [xi * 0.5, -zi * 0.5], [-xi * 0.5, zi * 0.4], [xi * 0.0, zi * 0.4], [xi * 0.5, zi * 0.4], ...(BAY ? [[BAY.cx, BAY.cz]] : [])]) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 24), lamp); d.position.set(lx, ceil - 0.35, lz); g.add(d); put(brass, lx, ceil - 0.3, lz, 0.02, 0.3, 0.02);
  }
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
  wins.push(...bayWins);
  // where you can stand: the room, and (v1274) its bay, kept 0.45 m off their walls
  const room = { x0: -xi + 0.45, x1: xi - 0.45, z0: -zi + 0.45, z1: zi - 0.45 }; let area = null;
  if (BAY) {
    const { c0, ox, oz, ux, uz, r, cx, cz } = BAY, reach = (bay.s + T) + r - 0.45;
    for (const s2 of [-1, 1]) { const ex = c0[0] + ox * reach + ux * s2 * (r - 0.45), ez = c0[1] + oz * reach + uz * s2 * (r - 0.45); room.x0 = Math.min(room.x0, ex); room.x1 = Math.max(room.x1, ex); room.z0 = Math.min(room.z0, ez); room.z1 = Math.max(room.z1, ez); }
    area = (x, z) => {
      if (x >= -xi + 0.45 && x <= xi - 0.45 && z >= -zi + 0.45 && z <= zi - 0.45) return true;
      const o = (x - c0[0]) * ox + (z - c0[1]) * oz, a = (x - c0[0]) * ux + (z - c0[1]) * uz;
      if (o < -0.5) return false;
      if (o <= bay.s + T) return Math.abs(a) <= r - 0.45;
      return Math.hypot(x - cx, z - cz) <= r - 0.45;
    };
  }
  return { group: g, room, area, blocks, floor, wins, books: books.length, book: special?.mesh ? special : null };
}
