// The Bay Bridge's west spans for the cutaway poster (bay-cutaway.html), closer to the real thing than Bird's-eye's
// generic bridge (bridges3d.js): built on the same data (www/data/bridges/sf-bay.json: the deck's line and heights, the
// four towers, the anchorages, the two main cables' lines and their suspenders' feet).
// What it adds, from the bridge as built (1936; Caltrans, HAER CA-32): the deck a double-decked steel truss, about
// 9 m deep, its sides a lattice of posts and diagonals; the towers steel, two legs joined by struts with X bracing in
// each panel above and below the deck, on concrete piers at the water; the main cables 0.73 m across, a suspender at
// every panel point; the centre anchorage a tall concrete block; all painted the bridge's silver grey. Traffic both
// ways on the upper deck (westbound: the lower deck's is inside the truss and barely shows).
import * as THREE from 'three';

const GREY = 0xa7abae, CONCRETE = 0xb9b4a8;
export function westSpan(B, wx, wz, heightAt) {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: GREY, roughness: 0.5, metalness: 0.45 });
  const conc = new THREE.MeshStandardMaterial({ color: CONCRETE, roughness: 0.9, metalness: 0 });
  const road = new THREE.MeshStandardMaterial({ color: 0x55575a, roughness: 0.9 });
  const boxes = { steel: [], conc: [], road: [] };   // [ax, ay, az, bx, by, bz, w, d] members from a to b, w x d across
  const member = (k, a, b, w, d = w) => boxes[k].push([a, b, w, d]);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ── the deck line, its heights filled in (the ends on the ground, gaps ramped) ──
  const P = B.pts.map(([lon, lat, h]) => ({ x: wx(lon), z: wz(lat), h, lon, lat }));
  const ground = p => Math.max(0, heightAt(p.lon, p.lat)) + 0.4;
  // (San Francisco's end: the data's heights stop at the anchorage, but the deck goes on high over Rincon Hill on its
  // viaduct, down to the Fremont Street ramps a kilometre on: held level here, then down gently, on concrete bents)
  { const k = P.findIndex(p => p.h != null); for (let i = 0; i < k; i++) P[i].h = Math.max(ground(P[i]) + 6, P[k].h - (k - i) * 0.35); }
  if (P.at(-1).h == null) P.at(-1).h = ground(P.at(-1));
  for (let i = 1; i < P.length - 1; i++) if (P[i].h == null) { let j = i; while (P[j].h == null) j++; const a = P[i - 1], b = P[j]; for (let k = i; k < j; k++) P[k].h = a.h + (b.h - a.h) * (k - i + 1) / (j - i + 1); }
  // resample it every PANEL metres along (the truss's panel length)
  const PANEL = 9.4, cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
  const LEN = cum.at(-1);
  const along = s => { let i = 1; while (i < P.length - 1 && cum[i] < s) i++; const a = P[i - 1], b = P[i], f = Math.min(1, Math.max(0, (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)));
    const L = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, h: a.h + (b.h - a.h) * f, tx: (b.x - a.x) / L, tz: (b.z - a.z) / L }; };
  const W2 = B.w / 2, DEPTH = 9.2, LOWER = 6.9;   // half the width between the trusses; the truss's depth; the lower deck under the upper
  const onLand = s => { const p = along(s); return heightAt(...lonlat(p)) > p.h - DEPTH - 1; };
  function lonlat(p) { return [B.pts[0][0] + 0, 0].map((_, k) => k === 0 ? lonOf(p.x) : latOf(p.z)); }
  const LON0 = -122.35, LAT0 = 37.8, MX = 111320 * Math.cos(LAT0 * Math.PI / 180), MY = 111120;
  const lonOf = x => LON0 + x / MX, latOf = z => LAT0 - z / MY;

  const n = Math.floor(LEN / PANEL);
  const side = (p, s, dy = 0) => V(p.x - p.tz * s * W2, p.h + dy, p.z + p.tx * s * W2);   // (the left side: s = -1... its normal (-tz, tx))
  for (let i = 0; i <= n; i++) {
    const s0 = i * PANEL, s1 = Math.min(LEN, (i + 1) * PANEL), a = along(s0), b = along(s1);
    if (a.h < 12 && b.h < 12) continue;   // (on the ground at San Francisco's end: the approach, not drawn)
    { const gy = heightAt(lonOf(a.x), latOf(a.z)); if (gy > 0.5 && i % 7 === 0) for (const sd of [-0.6, 0.6]) member('conc', V(a.x - a.tz * sd * W2, gy - 2, a.z + a.tx * sd * W2), V(a.x - a.tz * sd * W2, a.h - DEPTH, a.z + a.tx * sd * W2), 2.4, 2.4); }   // (bents under the viaduct)
    for (const sd of [-1, 1]) {
      const at = side(a, sd), bt = side(b, sd), ab = side(a, sd, -DEPTH), bb = side(b, sd, -DEPTH);
      member('steel', at, bt, 0.9, 1.1); member('steel', ab, bb, 0.9, 1.1);              // chords
      member('steel', at, ab, 0.55);                                                        // post
      member('steel', i % 2 ? at : ab, i % 2 ? bb : bt, 0.5);                               // diagonal, alternating
    }
    // the decks: the upper's slab and its parapets; the lower's slab; a floor beam under each
    const mid = (p, dy) => V(p.x, p.h + dy, p.z);
    member('road', mid(a, -0.35), mid(b, -0.35), B.w - 1.2, 0.7);
    member('road', mid(a, -LOWER), mid(b, -LOWER), B.w - 1.2, 0.6);
    member('steel', side(a, -1, -DEPTH + 0.5), side(a, 1, -DEPTH + 0.5), 0.6, 0.9);       // lower lateral strut
    member('steel', side(a, -1, -DEPTH + 0.5), side(b, 1, -DEPTH + 0.5), 0.35);           // lateral bracing, a zigzag under her
    for (const sd of [-1, 1]) member('steel', side(a, sd * 0.97, 1.0), side(b, sd * 0.97, 1.0), 0.25, 1.0);   // railings
  }

  // ── the towers: two legs, struts, X bracing in each panel; a concrete pier under, to the water ──
  for (const T of B.towers) {
    const x = wx(T.lon), z = wz(T.lat), a = T.az * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);   // (ca, sa): across the deck
    const across = T.w / 2 + 3.5, top = T.top, deckB = T.deck - DEPTH - 1.5;
    const gy = heightAt(T.lon, T.lat), pierTop = 8, base = Math.min(-40, gy);
    const legAt = (sd, y) => { const k = 1 - (y - pierTop) / (top - pierTop) * 0.16; return V(x + ca * sd * across * k, y, z + sa * sd * across * k); };   // (leaning in a little towards the top)
    for (const sd of [-1, 1]) { const N = 8; for (let i = 0; i < N; i++) { const y0 = pierTop + (top - pierTop) * i / N, y1 = pierTop + (top - pierTop) * (i + 1) / N, w = 7.2 - i * 0.35; member('steel', legAt(sd, y0), legAt(sd, y1 + 0.2), 5.0, w); } }
    // struts (the panels' tops and bottoms), X bracing between, above the deck and below it
    const ys = [pierTop + 4, (pierTop + deckB) / 2, deckB, T.deck + 3, T.deck + (top - T.deck) * 0.36, T.deck + (top - T.deck) * 0.66, top - 3];
    ys.forEach(y => member('steel', legAt(-1, y), legAt(1, y), 2.6, 4.2));
    for (let i = 0; i < ys.length - 1; i++) {
      if (i === 2) continue;   // (the deck passes through here)
      const y0 = ys[i] + 1.3, y1 = ys[i + 1] - 1.3;
      member('steel', legAt(-1, y0), legAt(1, y1), 1.3, 2.6); member('steel', legAt(1, y0), legAt(-1, y1), 1.3, 2.6);
    }
    // the cable saddles on top
    for (const sd of [-1, 1]) member('steel', legAt(sd, top), legAt(sd, top + 3.2), 3.6, 9);
    // the pier: a concrete block from the bay floor to over the water, wider than the tower
    const pb = V(x, base, z), pt = V(x, pierTop, z);
    const pw = across * 2 + 12;
    boxes.conc.push([pb, pt, pw, 30, ca, sa]);
  }
  // ── the anchorages: the centre one, tall, its top under the deck where the cables meet; the ends' at the shores ──
  for (const K of B.blocks) {
    const a = K.az * Math.PI / 180, x = wx(K.lon), z = wz(K.lat), g = Math.min(-40, heightAt(K.lon, K.lat));
    if (K.top < 5) continue;
    boxes.conc.push([V(x, g, z), V(x, K.top - 6, z), K.w + 4, K.len, Math.cos(a), Math.sin(a)]);
    boxes.conc.push([V(x, K.top - 6, z), V(x, K.top + 6, z), K.w, K.len - 6, Math.cos(a), Math.sin(a)]);
  }

  // ── build the members: each a box from a to b (w across, d the other way), oriented by the deck's or tower's frame ──
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), up = V(0, 1, 0);
  for (const [k, mat] of [['steel', steel], ['conc', conc], ['road', road]]) {
    const L = boxes[k]; if (!L.length) continue;
    const im = new THREE.InstancedMesh(geo, mat, L.length);
    L.forEach((e, i) => {
      const [a, b, w, d, ca, sa] = e, dir = b.clone().sub(a), len = dir.length(); dir.normalize();
      // the box's y along a→b; its x across: horizontal, square to the member (or the given (ca, sa))
      let xa = ca != null ? V(ca, 0, sa) : V(0, 1, 0).cross(dir); if (xa.lengthSq() < 1e-6) xa = V(1, 0, 0); xa.normalize();
      if (ca == null && Math.abs(dir.y) < 0.98) { xa = V(-dir.z, 0, dir.x).normalize(); }
      const za = xa.clone().cross(dir).normalize(); xa = dir.clone().cross(za).normalize();
      m4.makeBasis(xa, dir, za); q.setFromRotationMatrix(m4);
      m4.compose(a.clone().add(b).multiplyScalar(0.5), q, sc.set(w, len, d)); im.setMatrixAt(i, m4);
    });
    group.add(im);
  }

  // ── the main cables (0.73 m across) and suspenders ──
  for (const C of B.cables) {
    const pts = C.map(([lon, lat, h]) => V(wx(lon), h, wz(lat)));
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, 0.42, 8), steel));
    const sus = [];
    C.forEach(([lon, lat, h, dh]) => { if (h - dh > 1.5) sus.push([V(wx(lon), h, wz(lat)), V(wx(lon), dh, wz(lat))]); });
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 5), steel, sus.length);
    sus.forEach(([a, b], i) => { m4.compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion(), sc.set(1, a.y - b.y, 1)); im.setMatrixAt(i, m4); });
    group.add(im);
  }

  // ── traffic on the upper deck: cars and a few trucks and buses, in lanes, a little bunched ──
  let sd = 29; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const CAR = [0xf2f2f0, 0x1d1f22, 0x8d9297, 0x5a6168, 0xb8bcc0, 0x7a1f1f, 0x23395d, 0xc9c2b4, 0x3c4a3a, 0x9a2a2a];
  const cars = [];
  for (let lane = 0; lane < 5; lane++) {
    let s = rnd() * 40; const off = -W2 + 2.2 + lane * ((B.w - 4.4) / 4);
    while (s < LEN) {
      const p = along(s); if (p.h > 20) {
        const truck = rnd() < 0.12, l = truck ? 16 : 4.6, w = truck ? 2.5 : 1.85, h = truck ? 3.8 : 1.45;
        cars.push({ x: p.x - p.tz * off, z: p.z + p.tx * off, y: p.h + h / 2, l, w, h, ry: Math.atan2(p.tx, p.tz), c: truck ? (rnd() < 0.5 ? 0xe8e8e4 : 0x9a9fa4) : CAR[Math.floor(rnd() * CAR.length)] });
      }
      s += (rnd() < 0.25 ? 9 : 16) + rnd() * 40;
    }
  }
  const cm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.5 }), cars.length), col = new THREE.Color();
  cars.forEach((c, i) => { m4.compose(V(c.x, c.y, c.z), new THREE.Quaternion().setFromAxisAngle(up, c.ry), sc.set(c.w, c.h, c.l)); cm.setMatrixAt(i, m4); cm.setColorAt(i, col.setHex(c.c)); });
  group.add(cm);
  return group;
}
