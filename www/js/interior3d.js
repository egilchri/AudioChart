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
  const plaster = mat(style === 'rockland' ? [240, 226, 184] : [232, 222, 196], 0.45), wood = mat([92, 58, 34], 0.3), woodL = mat([128, 86, 50], 0.3), ceilM = mat([244, 240, 228], 0.55);
  const brass = mat([190, 150, 70], 0.4), green = mat([30, 92, 58], 0.5), leather = mat([96, 40, 28], 0.3), sky = new THREE.MeshBasicMaterial({ color: col([214, 230, 240]) }),
    glassM = new THREE.MeshBasicMaterial({ color: col([200, 220, 230]), transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const OAKB = mat([150, 110, 70], 0.3), white = mat([236, 234, 226], 0.5), lamp = new THREE.MeshBasicMaterial({ color: col([255, 236, 190]) });
  const MAH = mat([86, 40, 24], 0.3), trim = style === 'rockland' ? MAH : white;   // (Rockland: its windows cased in dark mahogany, as the photographs show)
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
    { const fr2 = (dx, dy, sx, sy) => { const [px, pz] = onWall(w.side, w.at + dx, -T + 0.12); put(trim, px, w.y0 + dy, pz, ax ? 0.05 : sx, sy, ax ? sx : 0.05); };
      if (style === 'rockland') { fr2(0, w.h * 0.5, w.w, 0.06); fr2(0, w.h * 0.8, w.w, 0.07); fr2(0, w.h * 0.25, w.w, 0.03); fr2(0, w.h * 0.65, w.w, 0.03); }   // (two sashes, two panes each, and a transom over)
      else { fr2(0, w.h * 0.6, w.w, 0.06); for (const k of [-1, 1]) fr2(k * w.w / 6, 0, 0.03, w.h); for (const f of [0.3, 0.85]) fr2(0, w.h * f, w.w, 0.03); } }
    const fr = (dx, dy, sx, sy) => { const [px, pz] = onWall(w.side, w.at + dx, 0.07); put(trim, px, w.y0 + dy, pz, ax ? 0.06 : sx, sy, ax ? sx : 0.06); };
    fr(0, -0.12, w.w + 0.3, 0.12); fr(0, w.h, w.w + 0.3, 0.14); fr(-w.w / 2 - 0.07, -0.12, 0.14, w.h + 0.26); fr(w.w / 2 + 0.07, -0.12, 0.14, w.h + 0.26);
    { const [px, pz] = onWall(w.side, w.at, 0.16); put(woodL, px, w.y0 - 0.16, pz, ax ? 0.3 : w.w + 0.4, 0.05, ax ? w.w + 0.4 : 0.3); }   // the sill
  }
  // the doors from inside: dark green panels, a fanlight, a white surround
  // (v1276) a half-round window on a wall: its glass, its radiating bars, a moulded arch round it
  const halfRound = (side, u, y, r, m = trim) => {
    const [, , nx, nz] = WALLS[side], [x, z] = onWall(side, u, 0.04), G2 = new THREE.Group(); G2.position.set(x, y, z); G2.rotation.y = Math.atan2(nx, nz); g.add(G2);
    G2.add(new THREE.Mesh(new THREE.CircleGeometry(r, 32, 0, Math.PI), sky));
    for (let k = 1; k < 6; k++) { const a = Math.PI * k / 6, bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, r, 0.03), m); bar.position.set(Math.cos(a) * r / 2, Math.sin(a) * r / 2, 0.02); bar.rotation.z = a - Math.PI / 2; G2.add(bar); }
    { const hub = new THREE.Mesh(new THREE.RingGeometry(r * 0.24, r * 0.3, 16, 1, 0, Math.PI), m); hub.position.z = 0.021; G2.add(hub); }
    { const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.13, 32, 1, 0, Math.PI), m); ring.position.z = 0.03; G2.add(ring); }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2 * r + 0.3, 0.07, 0.08), m); sill.position.set(0, -0.03, 0.03); G2.add(sill);
  };
  for (const d of doors) {
    const [, , nx] = WALLS[d.side], ax = !!nx, [x, z] = onWall(d.side, d.at, 0.05);
    if (style === 'rockland') {   // (v1276) the vestibule, as the photographs show it: mahogany doors and sidelights of glass, the great fanlight over
      const VW = 2.7, at = (u2, o) => onWall(d.side, d.at + u2, o), glassP = (u2, y, w2, h2) => { const [px, pz] = at(u2, 0.06), q = new THREE.Mesh(new THREE.PlaneGeometry(w2, h2), sky); q.position.set(px, y + h2 / 2, pz); q.rotation.y = Math.atan2(nx || 0, WALLS[d.side][3]); g.add(q); };
      { const [px, pz] = at(0, 0.03); put(MAH, px, floor, pz, ax ? 0.05 : VW, d.h + 0.7, ax ? VW : 0.05); }
      for (const k of [-1, 1]) { glassP(k * d.w / 4, floor + 0.95, d.w / 2 - 0.22, d.h - 1.25); glassP(k * (d.w / 2 + (VW - d.w) / 4), floor + 0.95, (VW - d.w) / 2 - 0.2, d.h - 1.25); }
      for (const u2 of [-VW / 2, -d.w / 2, 0, d.w / 2, VW / 2]) { const [px, pz] = at(u2, 0.09); put(MAH, px, floor, pz, ax ? 0.1 : 0.1, d.h + 0.2, ax ? 0.1 : 0.1); }
      { const [px, pz] = at(0, 0.1); put(MAH, px, floor + d.h + 0.05, pz, ax ? 0.14 : VW + 0.2, 0.2, ax ? VW + 0.2 : 0.14); }
      { const [px, pz] = at(d.w * 0.2, 0.12); put(brass, px, floor + 1.0, pz, 0.05, 0.22, 0.05); const [qx, qz] = at(-d.w * 0.2, 0.12); put(brass, qx, floor + 1.0, qz, 0.05, 0.22, 0.05); }
      halfRound(d.side, d.at, floor + d.h + 0.7, 1.1);   // (over the lintel outside: the same fanlight)
      continue;
    }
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
  const keepClear = [];   // (wall lengths a room keeps for other things: Northeast Harbor's fireplace; Rockland's, v1276)
  const FIRE = { side: 'x-', at: 0, w: 6.0, rack: true };
  const NEH_TABLES = [[-xi * 0.25, -zi * 0.45], [-xi * 0.25, zi * 0.15]];
  const DARKN = mat([30, 32, 36], 0.2), SCREENN = new THREE.MeshBasicMaterial({ color: col([150, 176, 200]) });
  if (style === 'neh') keepClear.push(FIRE);
  // (v1276, Rockland) its north wall is the fireplace's; its hall (between the iron screens) keeps its walls for the
  // vestibule, the desk and a painting
  const RZN = -5.4, RZS = -0.8;   // (Rockland's two iron screens, across the room)
  if (style === 'rockland') keepClear.push({ side: 'z-', at: 0, w: 2 * xi }, { side: 'x-', at: (RZN + RZS) / 2, w: RZS - RZN }, { side: 'x+', at: (RZN + RZS) / 2, w: RZS - RZN });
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
  if (style === 'neh') {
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
  if (BAY) {
    const { cx, cz, ox, oz, ux, uz, r } = BAY;
    sofa(cx - ox * 0.2, cz - oz * 0.2, Math.atan2(-ox, -oz));   // (facing out, to the windows)
    for (const s2 of [-1, 1]) easy(cx + ux * s2 * 2.1 + ox * 1.4, cz + uz * s2 * 2.1 + oz * 1.4, Math.atan2(s2 * ux - ox * 0.3, s2 * uz - oz * 0.3));   // (facing each other across the table)
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 24), OAK); tb.position.set(cx + ox * 1.3, floor + 0.42, cz + oz * 1.3); g.add(tb); put(OAK, cx + ox * 1.3, floor, cz + oz * 1.3, 0.08, 0.4, 0.08);
    put(mat(BINDINGS[2], 0.3), cx + ox * 1.3, floor + 0.44, cz + oz * 1.3, 0.22, 0.03, 0.3);   // (a book of birds left open on it)
    const xs = [cx - ox * 0.2, cx + ox * 1.3, cx + ux * 2.1 + ox * 1.4, cx - ux * 2.1 + ox * 1.4, cx + ux * 1.2 - ox * 0.2, cx - ux * 1.2 - ox * 0.2];
    const zs = [cz - oz * 0.2, cz + oz * 1.3, cz + uz * 2.1 + oz * 1.4, cz - uz * 2.1 + oz * 1.4, cz + uz * 1.2 - oz * 0.2, cz - uz * 1.2 - oz * 0.2];
    for (let i = 0; i < xs.length; i++) blocks.push([xs[i] - 0.55, xs[i] + 0.55, zs[i] - 0.55, zs[i] + 0.55]);
  }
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
  // the lights: flat white drums under the ceiling
  for (const [lx, lz] of [[-xi * 0.5, -zi * 0.5], [xi * 0.0, -zi * 0.5], [xi * 0.5, -zi * 0.5], [-xi * 0.5, zi * 0.4], [xi * 0.0, zi * 0.4], [xi * 0.5, zi * 0.4], ...(BAY ? [[BAY.cx, BAY.cz]] : [])]) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 24), lamp); d.position.set(lx, ceil - 0.35, lz); g.add(d); put(brass, lx, ceil - 0.3, lz, 0.02, 0.3, 0.02);
  }
  }
  if (style === 'rockland') {
  // ── (v1276, asked: "I find it unacceptable that you have to guess about the interior of the library. It's very
  // beautiful") the 1903 rooms as the City of Rockland's own photographs of them show (rocklandmaine.gov, Photo Gallery,
  // "Rockland Public Library": the fireplace room, three views; the entryway; the stacks; the front desk). North of the
  // entrance hall, through an arched screen of cast iron: the reading room, its oak floor and its carved mahogany
  // chimneypiece, a landscape in the overmantel and a half-round window over that, a tall window either side, plaster busts
  // on the bookcases in the corners, four green leather club chairs round a low table on an oriental rug, a long oak table
  // with spindle-back chairs, red armchairs by the windows, white glass pendants. The hall: cream walls over a dark
  // wainscot, the vestibule under its great fanlight, a curved mahogany desk, a ship in a gilt frame. South, through a
  // second screen: oak stacks on a green patterned carpet down to the apse's arch, a gilt cartouche over it.
  // Not from the photographs: exact sizes and places (read off them by eye), the paintings' subjects, the busts' sitters.
  const OAK = mat([178, 130, 78], 0.32), OAKD = mat([150, 104, 60], 0.3), IRONM = mat([26, 26, 28], 0.15), CREAM = mat([246, 238, 210], 0.5);
  const tex = (w, h, draw, alpha = false) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); draw(c, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const flat = (t, w, h, x, y, z, rx = 0, ry = 0, m = null) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m || new THREE.MeshLambertMaterial({ map: t, emissive: col([70, 66, 60]), emissiveMap: t })); q.position.set(x, y, z); q.rotation.set(rx, ry, 0, 'YXZ'); g.add(q); return q; };
  // the green carpet of the hall and the stacks: deep green, a small lighter leaf in a half-drop
  const greenT = tex(128, 128, c => { c.fillStyle = '#284236'; c.fillRect(0, 0, 128, 128); let s2 = 9; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 3000; k++) { c.fillStyle = `rgba(20,40,32,${r2() * 0.5})`; c.fillRect(r2() * 128, r2() * 128, 1, 1); }
    c.strokeStyle = 'rgba(120,150,120,0.55)'; c.lineWidth = 1.5;
    for (const [x0, y0] of [[16, 16], [80, 16], [48, 80], [112, 80], [16, 144 - 128], [-16, 80]]) { c.beginPath(); c.ellipse(x0, y0, 7, 3, 0.7, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(x0 + 4, y0 + 6, 6, 2.5, -0.7, 0, Math.PI * 2); c.stroke(); } });
  greenT.wrapS = greenT.wrapT = THREE.RepeatWrapping;
  const GREENM = new THREE.MeshLambertMaterial({ map: greenT, emissive: col([40, 50, 44]), emissiveMap: greenT, polygonOffset: true, polygonOffsetFactor: -2 });
  { const shp = new THREE.Shape([[-xi, RZN], [xi, RZN], [xi, zi + 0.01], [-xi, zi + 0.01]].map(([x, z]) => new THREE.Vector2(x, -z)));
    const parts = [shp]; if (BAY) parts.push(new THREE.Shape(BAY.ring.map(([x, z]) => new THREE.Vector2(x, -z))));
    for (const sh of parts) { const fg = new THREE.ShapeGeometry(sh); fg.rotateX(-Math.PI / 2); const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.4, uv.getY(i) / 1.4); const f = new THREE.Mesh(fg, GREENM); f.position.y = floor + 0.006; g.add(f); } }
  // the oriental rug before the fire: a crimson field, a navy medallion, its borders
  { const t = tex(256, 192, (c, w, h) => {
      c.fillStyle = '#5a2422'; c.fillRect(0, 0, w, h); c.fillStyle = '#2c3048'; c.fillRect(10, 10, w - 20, h - 20); c.fillStyle = '#d9c7a0'; c.fillRect(20, 20, w - 40, h - 40);
      c.fillStyle = '#8e2e2a'; c.fillRect(28, 28, w - 56, h - 56);
      for (let x = 14; x < w - 10; x += 12) { c.fillStyle = '#b89a62'; c.fillRect(x, 13, 5, 4); c.fillRect(x, h - 17, 5, 4); }
      for (let y = 14; y < h - 10; y += 12) { c.fillStyle = '#b89a62'; c.fillRect(13, y, 4, 5); c.fillRect(w - 17, y, 4, 5); }
      c.fillStyle = '#2c3048'; c.beginPath(); c.moveTo(w / 2, 46); c.lineTo(w / 2 + 70, h / 2); c.lineTo(w / 2, h - 46); c.lineTo(w / 2 - 70, h / 2); c.fill();
      c.fillStyle = '#c9a86a'; c.beginPath(); c.moveTo(w / 2, 70); c.lineTo(w / 2 + 38, h / 2); c.lineTo(w / 2, h - 70); c.lineTo(w / 2 - 38, h / 2); c.fill();
      c.fillStyle = '#8e2e2a'; c.beginPath(); c.arc(w / 2, h / 2, 12, 0, Math.PI * 2); c.fill();
      let s2 = 4; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 90; k++) { c.fillStyle = ['#2c3048', '#c9a86a', '#6a3a2a'][k % 3]; c.fillRect(34 + r2() * (w - 74), 34 + r2() * (h - 74), 4, 4); } });
    flat(t, 3.0, 3.8, 0, floor + 0.012, -7.75, -Math.PI / 2, 0); }
  // ── the chimneypiece, on the north wall: a black iron fireplace, carved mahogany round it, the mantel shelf on brackets,
  // the overmantel's fluted pilasters framing a landscape, a dentilled cornice; the hearth; over it all the half-round window
  { const zf = -zi, P = (x, y, o, w2, h2, d2, m = MAH) => put(m, x, y, zf + o, w2, h2, d2);
    P(0, floor, 0.17, 2.3, 1.42, 0.34);   // the surround
    P(0, floor + 0.08, 0.345, 1.15, 1.0, 0.02, mat([20, 18, 18], 0.1));   // the iron face
    P(0, floor + 0.12, 0.35, 0.78, 0.72, 0.02, mat([8, 6, 6], 0.05));   // its opening
    P(0, floor + 0.14, 0.362, 0.55, 0.16, 0.01, new THREE.MeshBasicMaterial({ color: col([255, 140, 50]) })); P(0, floor + 0.18, 0.364, 0.3, 0.3, 0.01, new THREE.MeshBasicMaterial({ color: col([255, 196, 90]) }));   // (a fire)
    for (const k of [-1, 1]) { P(k * 0.92, floor, 0.37, 0.22, 1.32, 0.06, MAH); P(k * 0.92, floor + 1.18, 0.42, 0.2, 0.2, 0.14, mat([110, 54, 32], 0.3)); }   // its pilasters and their carved brackets
    P(0, floor + 1.38, 0.2, 2.55, 0.08, 0.5, mat([104, 50, 30], 0.3));   // the mantel shelf
    P(0, floor + 1.46, 0.08, 2.2, 1.75, 0.16);   // the overmantel's back
    for (const k of [-1, 1]) { P(k * 0.9, floor + 1.46, 0.2, 0.2, 1.75, 0.1, mat([100, 48, 28], 0.3)); for (const f of [-0.06, 0, 0.06]) P(k * 0.9 + f, floor + 1.55, 0.255, 0.02, 1.55, 0.01, mat([60, 26, 14], 0.2)); }   // fluted pilasters
    P(0, floor + 3.21, 0.16, 2.6, 0.16, 0.34, mat([104, 50, 30], 0.3)); for (let k = 0; k < 20; k++) P(-1.24 + k * 0.13, floor + 3.13, 0.31, 0.06, 0.08, 0.04);   // the cornice, its dentils
    // the landscape in its gilt frame: a summer sky, blue hills, a lake, a dark wood
    const t = tex(200, 150, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h * 0.6); gr.addColorStop(0, '#9fb3c4'); gr.addColorStop(1, '#f0dcb0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#e8d6b8'; c.beginPath(); c.ellipse(60, 40, 40, 12, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(140, 30, 30, 9, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7d8ea0'; c.beginPath(); c.moveTo(0, 90); c.lineTo(50, 62); c.lineTo(95, 80); c.lineTo(150, 55); c.lineTo(200, 78); c.lineTo(200, 100); c.lineTo(0, 100); c.fill();
      c.fillStyle = '#c8c4a8'; c.fillRect(0, 96, w, 14); c.fillStyle = '#6c7a46'; c.fillRect(0, 108, w, 42);
      c.fillStyle = '#2e3a22'; c.beginPath(); c.moveTo(0, 150); c.lineTo(0, 70); c.quadraticCurveTo(30, 60, 50, 100); c.lineTo(70, 150); c.fill(); c.beginPath(); c.moveTo(200, 150); c.lineTo(200, 84); c.quadraticCurveTo(170, 80, 160, 115); c.lineTo(150, 150); c.fill(); });
    P(0, floor + 1.78, 0.17, 1.2, 0.92, 0.04, mat([176, 136, 60], 0.45));
    flat(t, 1.04, 0.76, 0, floor + 2.24, zf + 0.195);
    P(0, floor, 0.75, 2.3, 0.03, 0.8, mat([46, 40, 38], 0.25));   // the hearth
    halfRound('z-', 0, floor + 3.62, 0.7);
    const [b0x, b0z] = [-1.3, zf], [b1x, b1z] = [1.3, zf + 1.2]; blocks.push([b0x, b1x, b0z, b1z]); }
  // the bookcases in the north corners, a plaster bust on each
  for (const k of [-1, 1]) {
    bookcase('z-', k > 0 ? 2.85 : -xi + 0.08, k > 0 ? xi - 0.08 : -2.85);
    const bx = k * (2.85 + xi) / 2, bz = -zi + 0.2, B = new THREE.Group(); B.position.set(bx, floor + CASE_H + 0.1, bz); B.rotation.y = -k * 0.3; g.add(B);
    const BM = mat([232, 228, 216], 0.5), sp = (r, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), BM); m.position.set(x, y, z); m.scale.set(sx, sy, sz); B.add(m); };
    put(BM, 0, 0, 0, 0.22, 0.12, 0.2, B); sp(0.2, 0, 0.24, 0, 1.15, 0.7, 0.6); put(BM, 0, 0.3, 0, 0.09, 0.14, 0.09, B); sp(0.1, 0, 0.5, 0.01, 0.95, 1.15, 1.05);
  }
  // ── its furniture: the club chairs, the low table, the rug's two red chairs by the windows, the long table, a settee
  const club = (x, z, face, m = mat([56, 72, 54], 0.3)) => {   // a green leather club chair, low and deep, its arms rolled
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(m, 0, 0.1, 0, 0.82, 0.32, 0.86, c); put(mat([66, 84, 62], 0.3), 0, 0.42, -0.05, 0.56, 0.1, 0.66, c);
    put(m, 0, 0.1, 0.33, 0.82, 0.86, 0.2, c); for (const s2 of [-1, 1]) { put(m, s2 * 0.33, 0.1, 0, 0.16, 0.5, 0.86, c); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.86, 10), m); r.rotation.x = Math.PI / 2; r.position.set(s2 * 0.35, 0.62, 0); c.add(r); }
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(MAH, a * 0.34, 0, b * 0.36, 0.05, 0.1, 0.05, c);
    blocks.push([x - 0.5, x + 0.5, z - 0.5, z + 0.5]); return c;
  };
  const spindle = (x, z, face) => {   // an oak library chair: its seat, turned legs, a curved top rail on spindles
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(OAK, 0, 0.44, 0, 0.46, 0.05, 0.44, c); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) put(OAKD, a, 0, b, 0.045, 0.44, 0.045, c);
    for (const a of [-0.16, -0.08, 0, 0.08, 0.16]) put(OAK, a, 0.49, 0.2, 0.025, 0.36, 0.025, c);
    put(OAK, 0, 0.84, 0.21, 0.5, 0.07, 0.05, c); return c;
  };
  for (const [sx, sz, f] of [[-0.72, -8.7, Math.PI], [0.72, -8.7, Math.PI], [-0.72, -6.85, 0], [0.72, -6.85, 0]]) club(sx, sz, f + (sx < 0 ? 1 : -1) * (f ? -0.25 : 0.25));
  put(MAH, 0, floor + 0.4, -7.78, 1.0, 0.05, 0.62); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(MAH, a * 0.44, floor, -7.78 + b * 0.26, 0.05, 0.4, 0.05);   // the low table
  put(mat(BINDINGS[9], 0.3), 0.15, floor + 0.45, -7.8, 0.28, 0.02, 0.36); put(white, -0.2, floor + 0.45, -7.7, 0.3, 0.01, 0.22);
  blocks.push([-0.55, 0.55, -8.1, -7.45]);
  for (const k of [-1, 1]) {   // red-upholstered armchairs by the two windows, turned to the room
    const c = new THREE.Group(), x = k * 2.0, z = -zi + 1.05; c.position.set(x, floor, z); c.rotation.y = Math.PI - k * 0.5; g.add(c); const RED = mat([150, 58, 56], 0.3);
    put(RED, 0, 0.36, 0, 0.6, 0.12, 0.58, c); put(RED, 0, 0.48, 0.26, 0.56, 0.62, 0.08, c); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(MAH, a * 0.26, 0, b * 0.25, 0.05, 0.36, 0.05, c);
    for (const s2 of [-1, 1]) put(MAH, s2 * 0.3, 0.6, 0, 0.05, 0.05, 0.5, c);
    blocks.push([x - 0.45, x + 0.45, z - 0.45, z + 0.45]);
  }
  { const tx = -2.95, tz = -8.0, TL = 3.3;   // the long oak table down the west side, chairs either side
    put(OAK, tx, floor + 0.72, tz, 1.05, 0.05, TL); put(OAKD, tx, floor + 0.62, tz, 0.95, 0.1, TL - 0.1);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.72, 10), OAKD); l.position.set(tx + a * 0.44, floor + 0.36, tz + b * (TL / 2 - 0.1)); g.add(l); }
    for (const dz of [-1.1, 0, 1.1]) { spindle(tx - 0.8, tz + dz, -Math.PI / 2); spindle(tx + 0.8, tz + dz, Math.PI / 2); }
    put(white, tx + 0.15, floor + 0.775, tz - 0.6, 0.26, 0.02, 0.36); put(mat(BINDINGS[2], 0.3), tx + 0.15, floor + 0.77, tz - 0.6, 0.27, 0.006, 0.37);
    blocks.push([tx - 1.2, tx + 1.2, tz - TL / 2 - 0.15, tz + TL / 2 + 0.15]); }
  { const c = new THREE.Group(); c.position.set(3.55, floor, -7.9); c.rotation.y = Math.PI / 2; g.add(c); const BR = mat([110, 62, 36], 0.3), BR2 = mat([126, 72, 42], 0.3);   // the brown leather settee, facing the fire's group
    put(BR, 0, 0.1, 0, 1.7, 0.32, 0.86, c); for (const s2 of [-0.4, 0.4]) put(BR2, s2, 0.42, -0.05, 0.78, 0.1, 0.64, c); put(BR, 0, 0.1, 0.35, 1.7, 0.78, 0.18, c);
    for (const s2 of [-1, 1]) { put(BR, s2 * 0.78, 0.1, 0, 0.16, 0.52, 0.86, c); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.86, 10), BR); r.rotation.x = Math.PI / 2; r.position.set(s2 * 0.8, 0.62, 0); c.add(r); }
    blocks.push([3.05, 4.05, -8.8, -7.0]); }
  club(3.5, -6.15, Math.PI / 2 + 0.6);
  { const sx = 3.95, sz = -9.7; put(MAH, sx, floor, sz, 0.5, 0.62, 0.5); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.24, 14), CREAM); pot.position.set(sx, floor + 0.74, sz); g.add(pot);   // a side table, a fern on it
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, fr = put(mat([60, 110, 50], 0.35), sx + Math.sin(a) * 0.16, floor + 0.84, sz + Math.cos(a) * 0.16, 0.05, 0.02, 0.5); fr.rotation.set(0.5, a, 0); }
    blocks.push([sx - 0.35, sx + 0.35, sz - 0.35, sz + 0.35]); }
  // ── the two iron screens across the room: a dado of red granite, cast-iron grilles over it, posts with urn finials, and
  // an arched gateway in the middle, scrolls round its arch
  const grilleT = tex(256, 256, (c, w, h) => { c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8); c.lineWidth = 3;
    for (let x = 22; x < w - 10; x += 19) { c.beginPath(); c.moveTo(x, 44); c.lineTo(x, h - 44); c.stroke(); }
    for (const y of [40, h - 40]) { c.beginPath(); c.moveTo(6, y); c.lineTo(w - 6, y); c.stroke(); for (let x = 20; x < w; x += 36) { c.beginPath(); c.arc(x, y < h / 2 ? 22 : h - 22, 11, 0, Math.PI * 1.6); c.stroke(); } }
    c.lineWidth = 4; c.beginPath(); c.arc(w / 2, h / 2, 34, 0, Math.PI * 2); c.stroke(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; c.beginPath(); c.arc(w / 2 + Math.cos(a) * 34, h / 2 + Math.sin(a) * 34, 16, 0, Math.PI * 2); c.stroke(); } });
  const archT = tex(512, 256, (c, w, h) => { c.strokeStyle = '#fff'; c.lineCap = 'round';
    c.lineWidth = 10; c.beginPath(); c.arc(w / 2, h, 200, Math.PI, 0); c.stroke(); c.lineWidth = 6; c.beginPath(); c.arc(w / 2, h, 168, Math.PI, 0); c.stroke();
    c.lineWidth = 4; for (let k = 1; k < 16; k++) { const a = Math.PI + Math.PI * k / 16; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 170, h + Math.sin(a) * 170); c.lineTo(w / 2 + Math.cos(a) * 198, h + Math.sin(a) * 198); c.stroke(); }
    c.lineWidth = 6; for (const s2 of [-1, 1]) { c.beginPath(); c.arc(w / 2 + s2 * 222, h - 60, 30, 0, Math.PI * 2 * 0.8); c.stroke(); c.beginPath(); c.arc(w / 2 + s2 * 120, h - 150, 22, 0, Math.PI * 1.5); c.stroke(); }
    c.beginPath(); c.moveTo(w / 2, h - 200); c.lineTo(w / 2, h - 246); c.stroke(); c.beginPath(); c.arc(w / 2, h - 236, 10, 0, Math.PI * 2); c.stroke(); }, true);
  const ironMat = t => new THREE.MeshLambertMaterial({ map: t, color: col([22, 22, 24]), emissive: col([6, 6, 6]), alphaTest: 0.5, transparent: false, side: THREE.DoubleSide });
  const GRM = ironMat(grilleT), ARM = ironMat(archT), DADO = mat([128, 76, 66], 0.3), GATE = 1.25;
  for (const zs of [RZN, RZS]) {
    for (const s2 of [-1, 1]) {
      const x0 = s2 * GATE, x1 = s2 * (xi - 0.02), xm = (x0 + x1) / 2, Lw = Math.abs(x1 - x0);
      put(DADO, xm, floor, zs, Lw, 0.95, 0.16); put(mat([150, 96, 84], 0.3), xm, floor + 0.95, zs, Lw + 0.04, 0.05, 0.2);
      for (let k = 0, n = Math.max(1, Math.round(Lw / 1.2)); k < n; k++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(Lw / n - 0.04, 1.45), GRM); q.position.set(x0 + s2 * (Lw / n) * (k + 0.5), floor + 1.72, zs); g.add(q); }
      put(IRONM, xm, floor + 2.45, zs, Lw, 0.05, 0.06);
      for (const px of [x0, x0 + s2 * Lw / 2, x1]) { put(IRONM, px, floor, zs, 0.1, 2.75, 0.1); const u = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), IRONM); u.position.set(px, floor + 2.86, zs); g.add(u); put(IRONM, px, floor + 2.92, zs, 0.02, 0.14, 0.02); }
      blocks.push([Math.min(x0, x1) - 0.08, Math.max(x0, x1) + 0.08, zs - 0.2, zs + 0.2]);
    }
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2 * GATE + 0.9, (2 * GATE + 0.9) / 2), ARM); q.position.set(0, floor + 2.75 + (2 * GATE + 0.9) / 4, zs); g.add(q);
  }
  // ── the hall: a dark wainscot, a ship in a gilt frame, the desk, a white globe overhead
  for (const [side, u0, u1] of [['x-', RZN, RZS], ['x+', RZN, -3.1 - 1.4], ['x+', -3.1 + 1.4, RZS]]) { const [, , nx] = WALLS[side], um = (u0 + u1) / 2, [x, z] = onWall(side, um, 0.03); put(mat([74, 46, 30], 0.3), x, floor, z, 0.05, 1.1, u1 - u0); put(mat([96, 62, 40], 0.3), x + nx * 0.02, floor + 1.1, z, 0.08, 0.05, u1 - u0); }
  { const t = tex(200, 140, (c, w, h) => { c.fillStyle = '#c9c2a6'; c.fillRect(0, 0, w, h); c.fillStyle = '#3e5660'; c.fillRect(0, 92, w, 48); c.fillStyle = '#d6cfb5'; for (let k = 0; k < 14; k++) c.fillRect(k * 15, 96 + (k % 3) * 9, 8, 1.5);
      c.fillStyle = '#1e1a18'; c.beginPath(); c.moveTo(40, 96); c.lineTo(160, 96); c.lineTo(150, 108); c.lineTo(52, 108); c.fill();
      c.fillRect(78, 20, 2.5, 76); c.fillRect(118, 14, 2.5, 82); c.fillStyle = '#efe8d4';
      for (const [mx2, top] of [[80, 22], [120, 16]]) { c.beginPath(); c.moveTo(mx2 + 2, top); c.lineTo(mx2 + 28, 90); c.lineTo(mx2 + 2, 90); c.fill(); c.beginPath(); c.moveTo(mx2 - 1, top + 8); c.lineTo(mx2 - 24, 88); c.lineTo(mx2 - 1, 88); c.fill(); }
      c.beginPath(); c.moveTo(121, 30); c.lineTo(166, 94); c.lineTo(124, 94); c.fill(); });
    const [x, z] = onWall('x-', -3.1, 0.04); put(mat([176, 136, 60], 0.45), x, floor + 1.55, z, 0.04, 0.86, 1.18); flat(t, 1.02, 0.72, x + 0.03, floor + 1.98, z, 0, Math.PI / 2); }
  { const cx = -3.2, cz = -3.1, R = 1.15, N = 12;   // the curved mahogany desk, open to the west for the staff
    for (let k = 0; k < N; k++) { const a = -1.75 + 3.5 * (k + 0.5) / N, x = cx + Math.cos(a) * R, z = cz + Math.sin(a) * R, seg = 3.5 / N * R + 0.02;
      put(MAH, x, floor, z, seg, 1.0, 0.1).rotation.y = -a - Math.PI / 2; const tp = put(mat([60, 58, 56], 0.3), cx + Math.cos(a) * (R - 0.12), floor + 1.0, cz + Math.sin(a) * (R - 0.12), seg + 0.05, 0.04, 0.42); tp.rotation.y = -a - Math.PI / 2;
      for (const yy of [0.3, 0.62]) put(mat([112, 56, 32], 0.3), x + Math.cos(a) * 0.055, floor + yy, z + Math.sin(a) * 0.055, seg, 0.03, 0.02).rotation.y = -a - Math.PI / 2; }
    put(DARKN, cx + 0.3, floor + 1.04, cz - 0.4, 0.3, 0.26, 0.04); put(SCREENN, cx + 0.32, floor + 1.06, cz - 0.4, 0.01, 0.22, 0.26).rotation.y = Math.PI / 2;
    for (let k = 0; k < 5; k++) put(mat(BINDINGS[(k * 7) % BINDINGS.length], 0.3), cx + 0.7, floor + 1.04 + k * 0.05, cz + 0.4, 0.22, 0.05, 0.3);
    blocks.push([cx - 0.3, cx + R + 0.25, cz - R - 0.25, cz + R + 0.25]); }
  // ── the stacks: freestanding oak ranges either side of a middle aisle, shelved both faces; green step stools
  const range = (xa, xb, zc) => {
    const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), L = x1 - x0, xm = (x0 + x1) / 2, RH = 2.1, RD = 0.56;
    put(OAKD, xm, floor, zc, L, 0.1, RD); put(OAK, xm, floor + RH, zc, L + 0.04, 0.06, RD + 0.04); put(OAKD, xm, floor, zc, L, RH, 0.03);
    for (const x of [x0, x1]) put(OAK, x, floor, zc, 0.05, RH, RD + 0.02);
    const bays2 = Math.max(1, Math.round(L / 0.9)), bw = L / bays2; for (let k = 1; k < bays2; k++) put(OAK, x0 + k * bw, floor, zc, 0.03, RH, RD);
    for (let s = 0; s < 6; s++) { const y = floor + 0.12 + s * (RH - 0.2) / 6; put(OAK, xm, y - 0.02, zc, L, 0.02, RD);
      for (const f of [-1, 1]) for (let k = 0; k < bays2; k++) { let u = x0 + k * bw + 0.03; const stop = u + (bw - 0.06) * (0.7 + rnd() * 0.28);
        while (u < stop) { const t = 0.02 + rnd() * 0.035, h = Math.min(0.29, 0.17 + rnd() * 0.12), d = 0.17 + rnd() * 0.07; if (u + t > stop) break;
          const c = BINDINGS[rnd() * BINDINGS.length | 0], v = 0.85 + rnd() * 0.3; books.push([u + t / 2, y, zc + f * (0.03 + d / 2), t, h, d, false, c.map(x => Math.min(255, x * v))]); u += t + 0.001; } } }
    blocks.push([x0 - 0.12, x1 + 0.12, zc - RD / 2 - 0.12, zc + RD / 2 + 0.12]);
  };
  const stacksZ = [0.55, 2.05, 3.55, 5.05, 6.55, 8.05];
  for (const zc of stacksZ) { range(-1.0, -3.7, zc); range(1.0, 3.7, zc); }
  for (const [sx, sz] of [[-0.82, 2.55], [0.82, 5.55], [-0.82, 7.05]]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.4, 16), mat([150, 190, 160], 0.4)); st.position.set(sx, floor + 0.2, sz); g.add(st); }
  // the apse's arch: a deep plaster soffit across it, pilasters each side, a gilt cartouche at its crown; in the apse a
  // round oak table and its chairs
  if (BAY) {
    put(plaster, 0, ceil - 0.85, zi, 2 * xi, 0.85, 0.5); put(white, 0, ceil - 0.92, zi, 2 * xi, 0.08, 0.56);
    for (const k of [-1, 1]) { put(CREAM, k * (xi - 0.22), floor, zi - 0.05, 0.44, ceil - floor - 0.9, 0.5); put(white, k * (xi - 0.22), ceil - 1.15, zi - 0.05, 0.58, 0.22, 0.6); }
    const ct = tex(128, 96, (c, w, h) => { c.fillStyle = '#b8902e'; c.beginPath(); c.moveTo(w / 2, 6); c.quadraticCurveTo(w - 6, 6, w - 14, 40); c.quadraticCurveTo(w - 20, 80, w / 2, h - 4); c.quadraticCurveTo(20, 80, 14, 40); c.quadraticCurveTo(6, 6, w / 2, 6); c.fill();
      c.fillStyle = '#5a1e1c'; c.beginPath(); c.moveTo(w / 2, 22); c.lineTo(w - 34, 30); c.lineTo(w - 38, 62); c.lineTo(w / 2, h - 18); c.lineTo(38, 62); c.lineTo(34, 30); c.fill();
      c.fillStyle = '#e8c860'; c.font = 'bold 22px Georgia'; c.textAlign = 'center'; c.fillText('R', w / 2, 58); c.strokeStyle = '#7a5a18'; c.lineWidth = 3; c.beginPath(); c.arc(16, 20, 10, 0, 5); c.stroke(); c.beginPath(); c.arc(w - 16, 20, 10, Math.PI, Math.PI * 2 + 2); c.stroke(); }, true);
    const cm = new THREE.MeshLambertMaterial({ map: ct, emissive: col([90, 70, 30]), emissiveMap: ct, alphaTest: 0.3, transparent: false });
    flat(null, 0.95, 0.72, 0, ceil - 0.45, zi - 0.26, 0, Math.PI, cm);
    const { cx, cz } = BAY, tb = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 32), OAK); tb.position.set(cx, floor + 0.72, cz); g.add(tb);
    put(OAKD, cx, floor, cz, 0.25, 0.72, 0.25); put(OAKD, cx, floor, cz, 0.8, 0.06, 0.8);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; spindle(cx + Math.sin(a) * 1.25, cz + Math.cos(a) * 1.25, a); }
    put(mat(BINDINGS[5], 0.3), cx + 0.2, floor + 0.745, cz - 0.1, 0.3, 0.02, 0.4); blocks.push([cx - 1.65, cx + 1.65, cz - 1.65, cz + 1.65]);
  }
  // pilasters where the screens meet the walls, and in the north corners; a deeper cornice all round
  for (const [x, z, ax] of [[-xi, RZN, 1], [xi, RZN, 1], [-xi, RZS, 1], [xi, RZS, 1]]) { put(CREAM, x - Math.sign(x) * 0.0, floor, z, 0.26, ceil - floor - 0.4, 0.46); put(white, x, ceil - 0.62, z, 0.36, 0.22, 0.6); }
  for (const [side, [x, z, nx, nz, L]] of Object.entries(WALLS)) if (side !== 'z+') put(CREAM, x + nx * 0.22, ceil - 0.18, z + nz * 0.22, nx ? 0.14 : L, 0.18, nx ? L : 0.14);
  // the lights: white glass bowls hung on rods (the reading room's, as photographed); a white globe in the hall
  const bowl = (x, z, drop) => { put(brass, x, ceil - drop, z, 0.025, drop, 0.025); const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lamp); b2.position.set(x, ceil - drop, z); g.add(b2); put(brass, x, ceil - drop - 0.02, z, 0.12, 0.04, 0.12); };
  for (const [x, z] of [[-2.3, -8.0], [2.3, -8.0], [0, 1.3], [0, 4.3], [0, 7.3]]) bowl(x, z, 1.3);
  if (BAY) bowl(BAY.cx, BAY.cz, 1.3);
  { put(brass, 0, ceil - 1.0, -3.1, 0.025, 1.0, 0.025); const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), lamp); s3.position.set(0, ceil - 1.25, -3.1); g.add(s3); }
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
