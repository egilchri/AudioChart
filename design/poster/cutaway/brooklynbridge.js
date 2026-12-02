// The Brooklyn Bridge (1883), drawn for the East River cutaway (nyc-cutaway.html) in place of bridges3d.js's plain
// one. Where it is: Bird's-eye's data (www/data/bridges/new-york-harbor.json: the towers, the anchorages, the deck's
// line). Its figures: the towers 276½ ft (84.3 m) over mean high water, 140 x 59 ft at the water and 136 x 53 at the
// top, battered between; in each a pair of pointed arches 117 ft high (35.7 m) and 33¾ ft wide (10.3 m) that the
// roadways run through; the main span 1,595½ ft (486.3 m), 85 ft wide (26 m), 127 ft (38.7 m) clear over high water
// at its middle; four main cables of 15¾ in (0.4 m); the land spans 930 ft (283.5 m) to the anchorages, 89 ft high.
// Drawn approximate: the stiffening trusses' depth, the spacing of the suspenders and stays, the approaches.
//   brooklynBridge(B, wx, wz, heightAt) → a Group, in world coordinates
import * as THREE from 'three';

export function brooklynBridge(B, wx, wz, heightAt) {
  const g = new THREE.Group();
  const [TM, TB] = B.towers;   // Manhattan's, Brooklyn's
  const o = new THREE.Vector3(wx(TM.lon), 0, wz(TM.lat)), e = new THREE.Vector3(wx(TB.lon), 0, wz(TB.lat));
  const A = e.clone().sub(o); const SPAN = A.length(); A.normalize();
  const C = new THREE.Vector3(-A.z, 0, A.x);   // across, to the right looking from Manhattan
  const tOf = (lon, lat) => new THREE.Vector3(wx(lon), 0, wz(lat)).sub(o).dot(A);
  const at = (t, c, y) => o.clone().addScaledVector(A, t).addScaledVector(C, c).setY(y);
  const groundT = t => { const p = at(t, 0, 0); return heightAt(LON(p.x), LAT(p.z)); };
  // (world → lon/lat, from two known points: wx, wz are linear)
  const kx = (wx(-73) - wx(-74)), x0 = wx(-74), kz = (wz(41) - wz(40)), z0 = wz(40);
  function LON(x) { return -74 + (x - x0) / kx; } function LAT(z) { return 40 + (z - z0) / kz; }
  const [KM, KB] = B.blocks, tAM = tOf(KM.lon, KM.lat), tAB = tOf(KB.lon, KB.lat);
  const t0 = tOf(...B.pts[0]), t1 = tOf(...B.pts.at(-1));

  // ── materials ──
  const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const stoneTex = cv(512, 512, (c, w, h) => {   // granite and limestone in courses, 0.8 m high, the blocks 1.2-2.4 m
    c.fillStyle = '#b9ae98'; c.fillRect(0, 0, w, h);
    const ch = h / 8;
    for (let r = 0; r < 8; r++) { let x = -rnd() * 60; while (x < w) { const bw = 70 + rnd() * 90, v = (rnd() - 0.5) * 26;
      c.fillStyle = `rgb(${185 + v},${174 + v},${152 + v})`; c.fillRect(x, r * ch, bw, ch);
      for (let i = 0; i < 40; i++) { const u = 150 + rnd() * 70; c.fillStyle = `rgba(${u},${u - 8},${u - 24},0.25)`; c.fillRect(x + rnd() * bw, r * ch + rnd() * ch, 2, 2); }
      c.fillStyle = 'rgba(80,70,58,0.55)'; c.fillRect(x, r * ch, 2, ch); x += bw; }
      c.fillStyle = 'rgba(80,70,58,0.55)'; c.fillRect(0, r * ch, w, 2); }
    for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(70,64,56,0.08)'; const x = rnd() * w; c.fillRect(x, 0, 6 + rnd() * 20, h); }   // (weathering, streaked down)
  });
  stoneTex.repeat.set(1 / 13, 1 / 6.4);
  const stone = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xffffff, roughness: 0.9, metalness: 0 });
  const STEEL = 0xbdae8e;   // (the steel's paint: "Brooklyn Bridge tan")
  const steel = new THREE.MeshStandardMaterial({ color: STEEL, roughness: 0.6, metalness: 0.2 });
  const cableM = new THREE.MeshStandardMaterial({ color: 0xb2a487, roughness: 0.55, metalness: 0.25 });
  const darkM = new THREE.MeshStandardMaterial({ color: 0x3c3a36, roughness: 0.9 });
  const woodM = new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.9 });

  // ── the deck's height: the roadway, 36.3 m at the towers, crowned to 40.1 at the middle (the steel's underside
  // there 38.7 m over high water, high water 0.7 m over NAVD88); down the land spans to the anchorages; the approaches
  // down to the streets ──
  const RT = 36.3, RM = 40.1, RA = 30;
  const road = t => {
    if (t >= 0 && t <= SPAN) { const f = (t - SPAN / 2) / (SPAN / 2); return RT + (RM - RT) * (1 - f * f); }
    if (t < 0 && t >= tAM) return RT + (RA - RT) * (t / tAM);
    if (t > SPAN && t <= tAB) return RT + (RA - RT) * ((t - SPAN) / (tAB - SPAN));
    const [ta, te] = t < 0 ? [tAM, t0] : [tAB, t1], gE = Math.max(1, groundT(te)) + 0.5;
    const f = Math.min(1, (t - ta) / (te - ta)); return RA + (gE - RA) * Math.pow(f, 1.15);
  };

  // ── beams: unit boxes, instanced, from p to q ──
  const beams = new Map();
  const beam = (p, q, w, h, mat) => { (beams.get(mat) || beams.set(mat, []).get(mat)).push([p.clone(), q.clone(), w, h]); };
  const flush = () => {
    const box = new THREE.BoxGeometry(1, 1, 1), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1), up = new THREE.Vector3();
    for (const [mat, L] of beams) {
      const im = new THREE.InstancedMesh(box, mat, L.length);
      L.forEach(([p, q, w, h], i) => { const d = q.clone().sub(p), len = d.length(); d.normalize();
        qt.setFromUnitVectors(z, d);
        // (keep the box's height upright where it can)
        const yAx = new THREE.Vector3(0, 1, 0).applyQuaternion(qt); up.set(0, 1, 0).addScaledVector(d, -d.y); if (up.lengthSq() > 1e-6) { up.normalize(); const ang = Math.atan2(yAx.clone().cross(up).dot(d), yAx.dot(up)); qt.premultiply(new THREE.Quaternion().setFromAxisAngle(d, ang)); }
        m4.compose(p.clone().add(q).multiplyScalar(0.5), qt, new THREE.Vector3(w, h, len)); im.setMatrixAt(i, m4); });
      im.castShadow = im.receiveShadow = true; g.add(im);
    }
  };

  // ── the towers: masonry, two pointed arches; battered; the cornice; the saddles' housings; a flag ──
  const HT = 84.3, AW = 10.3, AH = 35.7, CP = 2.75;   // (the central pier between the arches: 5.5 m)
  // the foundations: each tower on a timber caisson sunk through the river's bed, its working chamber (9½ ft high)
  // filled with concrete when it was down. Brooklyn's 168 x 102 ft, its edge 44½ ft under high water, its roof 15 ft of
  // timber; Manhattan's 172 x 102, 78½ ft down, on sand and gravel short of the rock, its roof 22 ft. On the roof the
  // masonry, stepped in to the tower (the steps drawn approximate)
  const CAIS = [{ w: 52.4, d: 31.1, bot: -23.93, h: 9.6 }, { w: 51.2, d: 31.1, bot: -13.56, h: 7.47 }];
  const foot = t => CAIS[t > 0 ? 1 : 0].bot + CAIS[t > 0 ? 1 : 0].h;
  const timberTex = cv(512, 512, (c, w, h) => {   // squared yellow pine in courses a foot deep, water-dark; the iron shoe of the cutting edge at the bottom
    c.fillStyle = '#5a4630'; c.fillRect(0, 0, w, h);
    const n = 32, ch = h / n;
    for (let r = 0; r < n; r++) { let x = -rnd() * 200; while (x < w) { const bw = 120 + rnd() * 260, v = (rnd() - 0.5) * 30;
      c.fillStyle = `rgb(${92 + v},${72 + v},${48 + v})`; c.fillRect(x, r * ch + 1, bw - 2, ch - 2);
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(40,28,18,0.25)'; c.fillRect(x + rnd() * bw, r * ch + rnd() * ch, 20 + rnd() * 50, 1); }
      x += bw; } }
  });
  timberTex.repeat.set(1 / 16, 1 / 9.75);
  const timber = new THREE.MeshStandardMaterial({ map: timberTex, roughness: 0.95 });
  for (const [tt, T] of [[0, TM], [SPAN, TB]]) {
    const K = CAIS[tt > 0 ? 1 : 0], yb = foot(tt);
    { const bas = new THREE.Matrix4().makeBasis(C, new THREE.Vector3(0, 1, 0), A);
      const box = (w, h, d, y, mat) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.applyMatrix4(bas); b.position.copy(at(tt, 0, y)); b.castShadow = b.receiveShadow = true; b.userData.foundation = true; g.add(b); return b; };
      box(K.w, K.h, K.d, K.bot + K.h / 2, timber);
      box(K.w + 0.3, 0.5, K.d + 0.3, K.bot + 0.25, darkM);                // (the cutting edge's iron)
      box(47.5, 2, 25, yb + 1, stone); box(45, 2, 21, yb + 3, stone);   // the masonry's first steps
    }
    const sh = new THREE.Shape(); const X = 21.35;
    sh.moveTo(-X, yb); sh.lineTo(X, yb); sh.lineTo(X, HT); sh.lineTo(-X, HT); sh.closePath();
    for (const s of [-1, 1]) {   // each arch: straight-sided to its springing, then two arcs to its point (an equilateral arch)
      const x0 = s * CP, x1 = s * (CP + AW), xa = Math.min(x0, x1), xb = Math.max(x0, x1), ya = RT, yp = RT + AH, ys = yp - AW * Math.sqrt(3) / 2;
      const P2 = []; P2.push([xa, ya], [xb, ya], [xb, ys]);
      for (let k = 1; k <= 14; k++) { const a = (Math.PI / 3) * (k / 14); P2.push([xa + AW * Math.cos(a), ys + AW * Math.sin(a)]); }   // the right-hand arc, centred on the left springing
      for (let k = 13; k >= 0; k--) { const a = (Math.PI / 3) * (k / 14); P2.push([xb - AW * Math.cos(a), ys + AW * Math.sin(a)]); }   // the left-hand arc, centred on the right springing
      const hp = new THREE.Path(); hp.moveTo(...P2[0]); for (const p of P2.slice(1)) hp.lineTo(...p); hp.closePath();
      sh.holes.push(hp);
    }
    const DEP = 18;
    const geo = new THREE.ExtrudeGeometry(sh, { depth: DEP, bevelEnabled: false, curveSegments: 4 });
    const pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i), f = Math.max(0, y) / HT;   // (the batter: 42.7 x 18 at the water, 41.5 x 16.2 at the top)
      pa.setX(i, pa.getX(i) * (1 - 0.028 * f)); pa.setZ(i, (pa.getZ(i) - DEP / 2) * (1 - 0.1 * f)); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, stone);
    // (local x across, y up, z along the bridge)
    const basis = new THREE.Matrix4().makeBasis(C, new THREE.Vector3(0, 1, 0), A);
    m.applyMatrix4(basis); m.position.copy(at(tt, 0, 0)); m.castShadow = m.receiveShadow = true; g.add(m);
    const put = (w, h, d, c, y, mat = stone) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.applyMatrix4(basis); b.position.copy(at(tt, c, y)); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
    put(42.3, 1.4, 17.4, 0, HT - 4.6); put(41.9, 0.5, 17.0, 0, HT - 3.6);    // the cornice, its moulding
    put(43.6, 1.2, 19.2, 0, RT - 1.6); put(43.4, 0.4, 19.0, 0, RT - 0.8);    // the string course at the roadway
    for (const c of [-1, 1]) for (const s of [-1, 1]) put(5.2, 2.6, 6.5, c * (s > 0 ? 13.5 : 2.2), HT + 1.3, stone);   // the saddles' housings over the cables
    for (const s of [-1, 1]) for (const c of [-17.1, 0, 17.1]) put(c ? 5.4 : 3.6, c ? 34 : 9, 0.6, c, c ? RT + 18 : HT - 9.5, stone).position.addScaledVector(A, s * 8.35 * (1 - 0.1 * (c ? 0.62 : 0.88)));   // the piers' panels, faintly raised
    // the flag on its pole, on the Manhattan side of each tower's middle
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 9, 8), new THREE.MeshStandardMaterial({ color: 0xdedede })); pole.position.copy(at(tt, 0, HT + 4.5)); g.add(pole);
    const fc = document.createElement('canvas'); fc.width = 190; fc.height = 100; const f = fc.getContext('2d');
    for (let i = 0; i < 13; i++) { f.fillStyle = i % 2 ? '#ffffff' : '#b22234'; f.fillRect(0, i * 100 / 13, 190, 100 / 13 + 0.5); }
    f.fillStyle = '#3c3b6e'; f.fillRect(0, 0, 76, 54); f.fillStyle = '#fff'; for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) f.fillRect(4 + k * 12.5 + (r % 2 ? 6 : 0), 3 + r * 5.6, 2, 2);
    const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
    const fg = new THREE.PlaneGeometry(3.6, 1.9, 12, 1), fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i) + 1.8; fp.setZ(i, Math.sin(x * 1.6) * 0.18 * x / 3.6); }
    fg.translate(1.8, 0, 0); fg.computeVertexNormals();
    const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: 0.8 }));
    flag.position.copy(at(tt, 0, HT + 8.0)); flag.rotation.y = Math.atan2(-C.z, C.x) + 0.5; g.add(flag);
  }

  // ── the anchorages: masonry, 119 x 129 ft, 89 ft high, arched vaults under them at the street ──
  for (const [ta, K] of [[tAM, KM], [tAB, KB]]) {
    const gy = Math.max(0, groundT(ta)), top = RA - 1;
    const basis = new THREE.Matrix4().makeBasis(C, new THREE.Vector3(0, 1, 0), A);
    const put = (w, h, d, c, y, along = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stone); b.applyMatrix4(basis); b.position.copy(at(ta + along, c, y)); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
    put(39.3, top - gy + 2, 36.3, 0, (top + gy - 2) / 2);
    put(40.3, 1.4, 37.3, 0, top - 1.2);                     // its cornice
    for (const s of [-1, 1]) put(6, 4, 6, s * 16, top + 2); // (the pylons at its corners, where the cables go in)
  }

  // ── the deck: the roadways, the promenade raised between them; four stiffening trusses (the outer two the ones
  // that show), drawn 5.5 m deep, panels of 3.8 m with diagonals both ways; the floor beams ──
  const DW = 13, TI = 2.7, T_LO = -1.0, T_HI = 4.5;
  const tA0 = tAM - 4, tA1 = tAB + 4;
  for (const c of [-DW, -TI, TI, DW]) {
    const outer = Math.abs(c) === DW;
    let prev = null;
    for (let t = tA0; t <= tA1 + 0.01; t += 3.8) {
      const y = road(t), lo = at(t, c, y + T_LO), hi = at(t, c, y + T_HI);
      // (none inside the towers' masonry)
      const inTower = Math.abs(t) < 9.5 || Math.abs(t - SPAN) < 9.5;
      if (!inTower) beam(lo, hi, 0.35, 0.35, steel);
      if (prev) { beam(prev.lo, lo, 0.5, 0.7, steel); beam(prev.hi, hi, 0.45, 0.55, steel);
        if (!inTower && !prev.inTower) { beam(prev.lo, hi, 0.16, 0.16, steel); beam(prev.hi, lo, 0.16, 0.16, steel); } }
      prev = { lo, hi, inTower };
    }
  }
  // the roadway decks and the promenade's boards; the floor beams under them
  {
    const strip = (c0, c1, dy, mat, th = 0.3) => { const pos = [];
      for (let t = tA0; t < tA1; t += 4) { const a = t, b = Math.min(tA1, t + 4), q = [at(a, c0, road(a) + dy), at(b, c0, road(b) + dy), at(b, c1, road(b) + dy), at(a, c1, road(a) + dy)];
        for (const j of [0, 1, 2, 0, 2, 3]) pos.push(q[j].x, q[j].y, q[j].z);
        for (const j of [0, 1, 2, 0, 2, 3]) pos.push(q[j].x, q[j].y - th, q[j].z); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.computeVertexNormals();
      const m = new THREE.Mesh(gg, mat); m.material.side = THREE.DoubleSide; m.receiveShadow = true; g.add(m); };
    strip(-DW, -TI, 0, darkM); strip(TI, DW, 0, darkM); strip(-TI + 0.2, TI - 0.2, T_HI + 0.1, woodM, 0.15);
    for (let t = tA0; t <= tA1; t += 7.6) { const y = road(t); beam(at(t, -DW, y + T_LO), at(t, DW, y + T_LO), 0.4, 0.9, steel); }
    // the promenade's railings, and its lamps
    for (const s of [-1, 1]) { let prev = null; for (let t = tA0; t <= tA1; t += 4) { const p = at(t, s * (TI - 0.2), road(t) + T_HI + 1.2); if (prev) beam(prev, p, 0.06, 0.06, darkM); prev = p; } }
    for (let t = tA0 + 10; t <= tA1; t += 30) { const s = Math.round(t / 30) % 2 ? 1 : -1, y = road(t) + T_HI; beam(at(t, s * (TI - 0.4), y), at(t, s * (TI - 0.4), y + 4.2), 0.12, 0.12, darkM);
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff6e0 })); l.position.copy(at(t, s * (TI - 0.4), y + 4.4)); g.add(l); }
  }
  // the traffic on the roadways: a car or a van every so often, both ways
  {
    const cols = [0xf2f2f2, 0x1c1c1e, 0x9aa0a6, 0x7a1a1a, 0x23395b, 0xd8c33a, 0xc0c4c8, 0x40464c];
    for (const [c, dir] of [[-10.5, -1], [-7.0, -1], [7.0, 1], [10.5, 1]]) for (let t = tA0 + rnd() * 20; t < tA1; t += 14 + rnd() * 36) {
      const y = road(t), L = rnd() < 0.15 ? 6 : 4.6, H = L > 5 ? 2.4 : 1.5, car = new THREE.Mesh(new THREE.BoxGeometry(1.85, H, L), new THREE.MeshStandardMaterial({ color: cols[Math.floor(rnd() * cols.length)], roughness: 0.35, metalness: 0.4 }));
      car.applyMatrix4(new THREE.Matrix4().makeBasis(C, new THREE.Vector3(0, 1, 0), A)); car.position.copy(at(t, c, y + H / 2 + 0.25)); g.add(car); }
  }

  // ── the cables: four, over saddles on the towers' tops, down into the anchorages; the suspenders hanging from them,
  // every 7.6 m; the stays, Roebling's, fanning out from each tower's top across a third of each span ──
  const HS = HT + 0.6, CM = RM + T_HI + 0.9;   // (at the middle, the cables come down to the trusses' tops)
  const cab = t => {
    if (t >= 0 && t <= SPAN) { const f = (t - SPAN / 2) / (SPAN / 2); return CM + (HS - CM) * f * f; }
    const [ta, ts] = t < 0 ? [tAM, 0] : [tAB, SPAN], f = (t - ts) / (ta - ts), yA = RA + 2;
    return HS + (yA - HS) * f - 9 * 4 * f * (1 - f) * 0.5;   // (a land span's cable: near straight, sagging a little)
  };
  const CX = [-DW - 0.5, -TI + 0.2, TI - 0.2, DW + 0.5];
  const lines = [];
  for (const c of CX) {
    const pts = []; for (let t = tAM; t <= tAB + 0.01; t += 3) pts.push(at(t, c, cab(t)));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, 0.2, 8), cableM); tube.castShadow = true; g.add(tube);
    for (let t = tAM + 7.6; t < tAB - 3; t += 7.6) { if (Math.abs(t) < 10 || Math.abs(t - SPAN) < 10) continue; const top = cab(t), bot = road(t) + T_HI; if (top - bot > 0.6) lines.push(at(t, c, top), at(t, c, bot)); }
    // the stays: from the saddle, to the deck's top chord at 15 to 150 m out, both ways from each tower
    for (const tt of [0, SPAN]) for (const dir of [-1, 1]) for (let d = 15.2; d <= 152; d += 7.6) {
      const t = tt + dir * d; if (t < tAM + 5 || t > tAB - 5) continue;
      lines.push(at(tt, c, HS - 1.5), at(t, c, road(t) + T_HI));
    }
  }
  const lg = new THREE.BufferGeometry().setFromPoints(lines);
  const ls = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x9c8f74, transparent: true, opacity: 0.85 })); g.add(ls);

  // ── the approaches past the anchorages: the deck on steel spans over the streets, stone piers ──
  for (const [ta, te] of [[tAM, t0], [tAB, t1]]) {
    const dir = Math.sign(te - ta);
    for (let t = ta + dir * 18; dir * (te - t) > 0; t += dir * 6) { const y = road(t) - 0.8; if (y - Math.max(0, groundT(t)) < 1) continue;
      beam(at(t, 0, y), at(t + dir * 6.1, 0, road(t + dir * 6) - 0.8), 26, 2.2, steel); }
    for (let t = ta + dir * 20; dir * (te - t) > 10; t += dir * 32) { const y = road(t), gy = Math.max(0, groundT(t)); if (y - gy < 3) continue;
      const basis = new THREE.Matrix4().makeBasis(C, new THREE.Vector3(0, 1, 0), A), b = new THREE.Mesh(new THREE.BoxGeometry(26, y - 1.6 - gy, 4), stone); b.applyMatrix4(basis); b.position.copy(at(t, 0, (y - 1.6 + gy) / 2)); b.castShadow = true; g.add(b); }
  }

  flush();
  g.userData = { SPAN, tAM, tAB, road, at, A, C, CAIS, ground: [groundT(0), groundT(SPAN)] };
  return g;
}
