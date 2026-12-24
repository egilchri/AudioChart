// The London Eye (v1331, asked: "that big ferris wheel along the Thames ... much more realistic"). It had been drawn from
// OpenStreetMap's building parts: a ring of stepped slabs, no spokes. Where it stands, its lean, its feet, its hub's height
// and its rim's radii are measured from those parts; the rest is from photographs (the wheel seen from the north bank) and
// published figures: 135 m tall, 32 capsules, a rim of three chords braced into a triangle, 64 spoke cables and 16 rotation cables to two flanges on the hub, held out over the river from one side by two tapered legs
// at 65° and six backstays. It turns clockwise from across the river, the capsules level: once in 30 minutes really, which
// looks like standing still, so 15 times that unless you say (v1339, asked: "can we have the ferris wheel actually turning?").
// Fetched only for a bay with `eye` in regions3d.js. Model frame: the axle along x, +x inland; -z along the rim, north.
import * as THREE from 'three';

const DEG = Math.PI / 180, TAU = Math.PI * 2, TURN = 1800;   // (seconds to a turn)
const WHITE = 0xeef0f0, STEEL = 0xd9dde0, RAIL = 0x7c858c, DARK = 0x3a4249, CABLE = 0x737c84, YELLOW = 0xe9a21c, CONC = 0xb9b6ae;
const HUB = 69.8, RI = 55, RO = 60.4, XO = 3.9, RC = 65.4, NB = 64;   // hub height, inner and outer chords' radii, half the rim's width, the capsules' circle, bays

// geometry gathered into one buffer, a colour to each piece
function gather() {
  const p = [], n = [], c = [], v = new THREE.Vector3(), C = new THREE.Color(), up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), nm = new THREE.Matrix3(), one = new THREE.Vector3(1, 1, 1);
  const put = (g, mat, col) => {
    const P = g.attributes.position, N = g.attributes.normal, ix = g.index, k = ix ? ix.count : P.count; C.set(col); nm.getNormalMatrix(mat);
    for (let i = 0; i < k; i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(P, j).applyMatrix4(mat); p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, j).applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z); c.push(C.r, C.g, C.b); }
    g.dispose();
  };
  const G = {
    put,
    // a tube from a to b, r at a and r2 at b, s-sided, open-ended unless caps
    rod(a, b, r, col, s = 5, r2 = r, caps = false) { A.set(...a); B.set(...b); D.copy(B).sub(A); const L = D.length(); q.setFromUnitVectors(up, D.normalize()); put(new THREE.CylinderGeometry(r2, r, L, s, 1, !caps), m.compose(A.add(B).multiplyScalar(0.5), q, one), col); },
    box(w, h, d, x, y, z, col, rx = 0) { put(new THREE.BoxGeometry(w, h, d), m.compose(A.set(x, y, z), q.setFromAxisAngle(B.set(1, 0, 0), rx), one), col); },
    can(r, l, x, y, z, col, s = 20, r2 = r) { G.rod([x - l / 2, y, z], [x + l / 2, y, z], r, col, s, r2, true); },
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; },
  };
  return G;
}
const on = (x, r, a) => [x, r * Math.cos(a), r * Math.sin(a)];   // a point of the wheel, a from the top, toward the south

// ── what turns: the rim, its capsules' brackets, the hub, the cables ──
function rim() {
  const G = gather(), st = TAU / NB;
  for (let k = 0; k < NB; k++) {
    const a = k * st, b = a + st, h = a + st / 2, h0 = a - st / 2;
    G.rod(on(0, RI, a), on(0, RI, b), 0.3, WHITE, 7);
    G.can(0.42, 0.5, 0, RI * Math.cos(a), RI * Math.sin(a), STEEL, 6);
    for (const s of [-1, 1]) {
      G.rod(on(s * XO, RO, h0), on(s * XO, RO, h), 0.3, WHITE, 7);
      G.rod(on(s * (XO + 0.1), RO + 0.36, h0), on(s * (XO + 0.1), RO + 0.36, h), 0.17, RAIL, 4);   // (the running rail the drive tyres grip)
      G.rod(on(0, RI, a), on(s * XO, RO, h), 0.14, WHITE); G.rod(on(0, RI, a), on(s * XO, RO, h0), 0.14, WHITE); G.rod(on(0, RI, a), on(s * XO, (RO + RI) / 2 + 2.62, a), 0.11, WHITE);
    }
    G.rod(on(-XO, RO, h), on(XO, RO, h), 0.16, WHITE); G.rod(on(k % 2 ? -XO : XO, RO, h0), on(k % 2 ? XO : -XO, RO, h), 0.1, WHITE);
    if (k % 2 === 0) for (const s of [-1, 1]) {   // a capsule's two mounting rings are held off the outer chords
      const f = on(s * 1.2, RC - 2.1, a); G.rod(on(s * XO, RO, h), f, 0.13, WHITE); G.rod(on(s * XO, RO, h0), f, 0.13, WHITE);
    }
  }
  // the hub: a fat drum between two flanges bristling with the cables' sockets, its nose out over the river
  G.can(1.75, 9.4, 0, 0, 0, WHITE, 28); G.can(1.25, 1.7, -5.7, 0, 0, STEEL, 20); G.can(0.75, 0.5, -6.7, 0, 0, DARK, 16);
  for (const s of [-1, 1]) {
    G.can(2.15, 0.55, s * 4.6, 0, 0, RAIL, 32);
    for (let k = 0; k < 40; k++) { const a = k * TAU / 40; G.rod(on(s * 4.6, 2.05, a), on(s * 4.35, 3.05, a), 0.15, DARK, 4, 0.05); }
  }
  for (const y of [-1.3, 0, 1.3]) G.rod([-7.1, y, -1.3], [-7.1, y, 1.3], 0.05, WHITE, 4);
  for (const z of [-1.3, 1.3]) { G.rod([-7.1, -1.3, z], [-7.1, 1.6, z], 0.05, WHITE, 4); G.rod([-7.1, 1.3, z], [-5.2, 1.3, z], 0.05, WHITE, 4); G.rod([-7.1, -1.3, z], [-5.2, -1.3, z], 0.05, WHITE, 4); }
  return G.geo();
}
function cables() {
  const L = [];
  for (let k = 0; k < NB; k++) { const a = k * TAU / NB; L.push([on(k % 2 ? 4.45 : -4.45, 2.9, a), on(0, RI - 0.3, a)]); }
  for (let k = 0; k < 16; k++) { const a = (k * 4 + 1) * TAU / NB, s = k % 2 ? 1 : -1; L.push([on(k % 4 < 2 ? 4.45 : -4.45, 2.6, a + s * 75 * DEG), on(0, RI - 0.3, a)]); }   // (tangent to the hub, both ways: they turn it with the rim)
  return L;
}
// ── what stands ──
const TOP = [6.9, HUB - 1.6, 0], FOOT = s => [38.8, 0.8, s * 13.4], TAIL = [18.9, HUB - 0.35, 0], ANCHOR = [75.6, 3.2, 0];
function frame() {
  const G = gather(), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // the legs, fattest under halfway, in white; their feet in tapered casings
  const R = t => 1.02 + 0.83 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.02)) ** 0.8;
  for (const s of [-1, 1]) {
    const a = [TOP[0], TOP[1], s * 1.0], b = FOOT(s), n = 14;
    for (let i = 0; i < n; i++) G.rod(mix(a, b, i / n), mix(a, b, (i + 1) / n), R(i / n), WHITE, 18, R((i + 1) / n));
    G.rod(mix(a, b, 1.01), mix(a, b, 0.86), 3.1, WHITE, 4, 1.75, true);
    G.box(8, 1.2, 6.5, 39, 0.6, s * 13.4, CONC);
    for (const t of [0.12, 0.5, 0.75]) G.rod(mix(a, b, t), mix(a, b, t + 0.004), R(t) + 0.05, RAIL, 18);
  }
  // the head they meet in, the spindle tapering back over them, its bracket for the backstays
  G.can(1.9, 2.6, 6.9, HUB, 0, WHITE, 24); G.box(2.5, 2.4, 3.6, 6.9, HUB - 1.7, 0, WHITE);
  G.rod([8, HUB, 0], [19.4, HUB, 0], 1.35, WHITE, 24, 0.72, true); G.box(1.5, 1.5, 1.7, 18.9, HUB - 0.5, 0, WHITE);
  // the maintenance gallery slung under it
  const y = HUB - 3.5;
  G.box(14, 0.2, 2.6, 12.2, y, 0, STEEL);
  for (const z of [-1.3, 1.3]) { for (const h of [0.75, 1.5]) G.rod([5.2, y + h, z], [19.2, y + h, z], 0.06, WHITE, 4); for (let i = 0; i <= 10; i++) G.rod([5.2 + i * 1.4, y, z], [5.2 + i * 1.4, y + 1.5, z], 0.07, WHITE, 4); for (let i = 0; i < 10; i++) G.box(1.15, 1.1, 0.05, 5.9 + i * 1.4, y + 0.75, z, 0x2b3a3c); }
  for (const x of [10.5, 14.5, 18.5]) for (const z of [-1, 1]) G.rod([x, y + 1.5, z * 1.2], [x, HUB - 0.8, z * 0.4], 0.07, WHITE, 4);
  // four drive platforms, sloping with the rim either side of it at each end, on white columns: yellow motors, white rails
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    const x = s * 6.3, z0 = 17.2, z1 = 30.8, y0 = 9, y1 = 15.6, L = Math.hypot(z1 - z0, y1 - y0), a = Math.atan2(y1 - y0, z1 - z0), at = t => [z0 + (z1 - z0) * t, y0 + (y1 - y0) * t], rx = -e * a;
    G.box(4.2, 0.55, L, x, (y0 + y1) / 2, e * (z0 + z1) / 2, WHITE, rx); G.box(4.0, 0.7, L * 0.94, x, (y0 + y1) / 2 - 0.55, e * (z0 + z1) / 2, CONC, rx);
    G.box(4.4, 2.3, 2.6, x, y1 + 0.35, e * (z1 + 0.9), WHITE);
    for (const w of [x - 2, x + 2]) { for (const h of [0.55, 1.1]) G.rod([w, y0 + h, e * z0], [w, y1 + h, e * z1], 0.045, WHITE, 4); for (let i = 0; i <= 9; i++) { const [z, yy] = at(i / 9); G.rod([w, yy, e * z], [w, yy + 1.1, e * z], 0.045, WHITE, 4); } }
    for (let i = 0; i < 4; i++) { const [z, yy] = at(0.16 + i * 0.21); G.box(1.5, 0.9, 1.7, x - s * 0.7, yy + 0.85, e * z, YELLOW, rx); G.can(0.5, 1.5, x + s * 0.5, yy + 1.1, e * z, i % 2 ? YELLOW : 0xc98510, 12); G.can(0.62, 0.45, s * (XO + 0.35), yy + 1.35, e * (z - 0.4), DARK, 14); G.rod([x - s * 0.4, yy + 0.7, e * (z + 0.7)], [x - s * 1.6, yy + 1.9, e * (z - 0.5)], 0.16, YELLOW, 6); }
    for (const [z, h] of [[21.6, 11], [28.4, 14]]) { G.rod([s * 5.7, -4, e * z], [s * 5.7, h, e * z], 0.55, WHITE, 14); G.rod([s * 5.7, 2, e * z], [s * 5.7, 2.3, e * z], 0.62, RAIL, 14); }
    G.rod([s * 5.7, 3, e * 21.6], [s * 5.7, 11.6, e * 28.4], 0.16, WHITE, 6); G.rod([s * 5.7, 10.4, e * 21.6], [s * 5.7, 3, e * 28.4], 0.16, WHITE, 6);
    if (s > 0) for (const h of [3, 10.2]) G.rod([-5.7, h, e * 21.6], [5.7, h, e * 21.6], 0.2, WHITE, 6), G.rod([-5.7, h, e * 28.4], [5.7, h, e * 28.4], 0.2, WHITE, 6);
  }
  // the boarding platform: the deck over the river's edge, the step along the capsules' path rising with it, its canopy
  G.box(6.8, 0.5, 50, 11.3, 1.55, 0, STEEL); G.box(5.8, 0.3, 61, 11.4, 5.5, 2, WHITE); G.box(3, 0.5, 13, 5.9, 2.55, 0, STEEL);
  for (const e of [-1, 1]) { G.box(3, 0.45, 9.4, 5.9, 3.45, e * 11, STEEL, -e * 11 * DEG); for (const w of [4.5, 7.3]) for (const h of [0.6, 1.1]) G.rod([w, 2.6 + h, e * 6.5], [w, 4.4 + h, e * 15.6], 0.04, WHITE, 4); }
  for (let i = 0; i < 9; i++) { const z = -26 + i * 6.8; for (const x of [9.2, 13.8]) { if (Math.abs(z) < 25) G.rod([x, -4, z], [x, 1.5, z], 0.3, CONC, 8); G.rod([x, 1.6, z], [x, 5.4, z], 0.09, WHITE, 6); } }
  for (const h of [0.55, 1.1]) G.rod([14.6, 1.8 + h, -25], [14.6, 1.8 + h, 25], 0.04, WHITE, 4);
  for (let i = 0; i <= 25; i++) G.rod([14.6, 1.8, -25 + i * 2], [14.6, 2.9, -25 + i * 2], 0.04, WHITE, 4);
  for (const z of [-2, 2]) G.box(2, 0.25, 0.8, 16, 1.6, z * 6, STEEL);
  G.box(9, 0.3, 4, 18.5, 1.45, 0, STEEL);   // (the way across from the bank)
  return G.geo();
}
function stays() { const L = []; for (const z of [-1.5, -0.5, 0.5, 1.5]) L.push([[TAIL[0], TAIL[1], z * 0.35], [ANCHOR[0], ANCHOR[1], z]]); for (const s of [-1, 1]) L.push([[TAIL[0], TAIL[1] - 0.5, s * 0.6], [ANCHOR[0] - 1.2, ANCHOR[1] - 0.3, s * 2]]); return L; }

// ── a capsule: an egg of glass 8 m long over a pale hull, two white hoops round it, people in it; level, its length along x ──
function capsule() {
  const NX = 16, NA = 24, half = 4, prof = x => 1.98 * Math.max(0, 1 - Math.abs(x / half) ** 2.7) ** 0.5, sill = -0.62;
  const G = gather(), glass = { p: [], n: [] }, hull = { p: [], n: [] };
  const X = Array.from({ length: NX + 1 }, (_, i) => -half * Math.cos(Math.PI * i / NX)), pt = (i, a) => { const r = prof(X[i]); return [X[i], r * Math.sin(a), r * Math.cos(a)]; };
  const nor = (i, a) => { const e = 0.02, x = X[i], d = (prof(Math.min(half, x + e)) - prof(Math.max(-half, x - e))) / (2 * e), v = new THREE.Vector3(-Math.max(-6, Math.min(6, d)), Math.sin(a), Math.cos(a)).normalize(); return [v.x, v.y, v.z]; };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) {
    const a = j * TAU / NA, b = (j + 1) * TAU / NA, mid = Math.sin((a + b) / 2), T = mid > sill / 1.98 ? glass : hull;
    for (const [u, w] of [[i, a], [i + 1, a], [i + 1, b], [i, a], [i + 1, b], [i, b]]) { T.p.push(...pt(u, w)); T.n.push(...nor(u, w)); }
  }
  const geo = T => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(T.n, 3)); return g; }, I = new THREE.Matrix4();
  G.put(geo(hull), I, 0xc3c9cd);
  for (const s of [-1, 1]) G.put(new THREE.TorusGeometry(2.07, 0.13, 6, 32), new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(s * 1.2, 0, 0), WHITE);
  // the sill, dark; the glazing bars; the floor, the bench, and some of the 25
  for (const s of [-1, 1]) for (let i = 1; i < NX - 1; i++) { const z = x => s * (Math.sqrt(Math.max(0, prof(x) ** 2 - 0.55 ** 2)) + 0.02); G.rod([X[i], -0.55, z(X[i])], [X[i + 1], -0.55, z(X[i + 1])], 0.09, 0x1d2c44, 4); }
  for (const x of [-2.6, 0, 2.6]) for (let j = 0; j < 12; j++) { const a = -0.28 + j * (Math.PI + 0.56) / 12, b = a + (Math.PI + 0.56) / 12, r = prof(x) + 0.01; G.rod([x, r * Math.sin(a), r * Math.cos(a)], [x, r * Math.sin(b), r * Math.cos(b)], 0.035, STEEL, 3); }
  G.box(6.2, 0.08, 3, 0, -0.75, 0, 0x4a5157); G.box(2.4, 0.4, 0.7, 0, -0.5, 0, 0x8d6f4b);
  [[-2.6, 0.5, 0x2f4d78], [-2.1, -0.8, 0x8a2f2f], [-1.4, 1.1, 0x3d3d44], [0.3, 1.3, 0xb9a43c], [1.5, -1.1, 0x4c6b4a], [2.2, 0.9, 0xc7c7cc], [2.7, -0.3, 0x34343c]].forEach(([x, z, c]) => { G.rod([x, -0.7, z], [x, 0.55, z], 0.2, c, 6, 0.17, true); G.put(new THREE.IcosahedronGeometry(0.14, 0), new THREE.Matrix4().setPosition(x, 0.76, z), 0xb98d72); });
  return { solid: G.geo(), glass: geo(glass) };
}

// ── the capsule you ride in (v1338, asked: "drag the little man into a London Eye ferris wheel car and ... looking out
// from that car"): its inside, from photographs: two broad white arches with a solid ceiling between them, a perforated
// panel and round lights in it; glass ends, their ribs rising over a ring to meet at the arch; two rails round; a slatted oval bench; the doors
// at the east end. Same frame and shape as capsule(); its small fittings' sizes are by eye.
const FLOOR = -0.71, EYE = 1.6, XA = 1.35, prof = x => 1.98 * Math.max(0, 1 - Math.abs(x / 4) ** 2.7) ** 0.5;
const halfAt = (x, y) => Math.sqrt(Math.max(0, prof(x) ** 2 - y * y));   // half its width, at x along it and y up
// a point of the glass at an end (s: -1 west, 1 east), y up, f degrees round from straight out, in from it by `inn`
function endAt(s, y, f, inn = 0) { const c = Math.cos(f * DEG), n = Math.sin(f * DEG); let lo = 0, hi = 4; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, x = XA + m * c; if (x < 4 && m * Math.abs(n) < halfAt(x, y) && halfAt(x, y) > 0) lo = m; else hi = m; } lo = Math.max(0, lo - inn); return [s * (XA + lo * c), y, lo * n]; }
function cabin() {
  const G = gather(), W = 0xf1f2f1, F = 0x8b9298, RAILC = 0xd4d8da, line = (P, r, c, n = 6) => G.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q => new THREE.Vector3(...q))), P.length * 3, r, n), new THREE.Matrix4(), c);   // (bent smoothly)
  const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), arc = (x, r, a, b, n) => span(a, b, n).map(t => [x, r * Math.sin(t * DEG), r * Math.cos(t * DEG)]);
  const quad = (a, b, c, d, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); G.put(g, new THREE.Matrix4(), col); };
  // the floor, its edge
  const X = span(-90, 90, 40).map(t => 3.8 * Math.sin(t * DEG));
  for (let i = 0; i < 40; i++) { const a = X[i], b = X[i + 1], za = halfAt(a, FLOOR), zb = halfAt(b, FLOOR); quad([a, FLOOR, -za], [a, FLOOR, za], [b, FLOOR, zb], [b, FLOOR, -zb], F); for (const s of [-1, 1]) G.rod([a, FLOOR + 0.04, s * (za - 0.03)], [b, FLOOR + 0.04, s * (zb - 0.03)], 0.055, W, 6); }
  // the two arches, and the ceiling between them
  const lo = -21, R = prof(XA) - 0.05;
  for (const s of [-1, 1]) { const A = arc(0, R, lo, 180 - lo, 36); for (let i = 0; i < 36; i++) { const [, y, z] = A[i], [, v, w] = A[i + 1], k = 0.9, x0 = s * (XA - 0.17), x1 = s * (XA + 0.17); quad([x0, y * k, z * k], [x1, y * k, z * k], [x1, v * k, w * k], [x0, v * k, w * k], W); for (const x of [x0, x1]) quad([x, y * k, z * k], [x, v * k, w * k], [x, v * 1.02, w * 1.02], [x, y * 1.02, z * 1.02], 0xdfe1e1); } }
  const C = arc(0, 1.86, 42, 138, 16), x0 = -XA + 0.15, x1 = XA - 0.15;
  for (let i = 0; i < 16; i++) quad([x0, C[i][1], C[i][2]], [x1, C[i][1], C[i][2]], [x1, C[i + 1][1], C[i + 1][2]], [x0, C[i + 1][1], C[i + 1][2]], 0xe6e8e7);
  for (const s of [-1, 1]) { G.rod([x0, C[0][1], s * C[0][2]], [x1, C[0][1], s * C[0][2]], 0.05, W, 6); }
  G.box(2.1, 0.05, 1.0, 0, 1.76, 0, 0xa9adad); for (const x of [-0.7, 0, 0.7]) for (const z of [-0.33, 0.33]) G.rod([x, 1.735, z], [x, 1.72, z], 0.06, 0xf7f3e6, 14, 0.06, true);
  for (let i = -12; i <= 12; i++) G.box(0.012, 0.01, 0.92, i * 0.08, 1.732, 0, 0x7d8283);   // (its perforations, as fine dark lines)
  // the glass ends: the ring over the doors' height, the ribs, the rails
  const ring = 1.34, bow = (s, y, inn, n = 24, f0 = -88, f1 = 88) => span(f0, f1, n).map(f => endAt(s, y, f, inn));
  for (const s of [-1, 1]) {
    line(bow(s, ring, 0.03), 0.034, W, 10);
    for (const f of [-56, -20, 20, 56]) line([...span(FLOOR, ring, 7), ...span(ring + 0.08, 1.9, 8)].map(y => endAt(s, y, f, 0.02)), 0.026, W, 10);
    const cut = s > 0 ? [[-88, -21], [21, 88]] : [[-88, 88]];
    for (const [a, b] of cut) for (const [y, r] of [[0.3, 0.021], [-0.22, 0.015]]) line(bow(s, y, 0.13, 16, a, b), r, RAILC, 8);
    for (const f of [-56, -20, 20, 56]) for (const y of [0.3, -0.22]) G.rod(endAt(s, y, f, 0.02), endAt(s, y, f, 0.13), 0.014, RAILC, 5);
  }
  // the doors, east: their meeting edges, their bars, the red strip across them
  for (const f of [-1.2, 1.2]) line(span(FLOOR, ring, 10).map(y => endAt(1, y, f, 0.03)), 0.022, 0x23282c);
  for (const f of [-18.5, 18.5]) line(span(FLOOR, ring, 10).map(y => endAt(1, y, f, 0.05)), 0.03, W);
  for (const [a, b] of [[-17, -2.4], [2.4, 17]]) { for (const y of [0.62, -0.1]) line(bow(1, y, 0.09, 5, a, b), 0.02, RAILC, 6); line(bow(1, 0.3, 0.03, 5, a, b), 0.022, 0xb8322b, 4); }
  // the sides between the arches: the rails, and the sill
  for (const s of [-1, 1]) for (const [y, r, c, inn] of [[0.3, 0.021, RAILC, 0.13], [-0.22, 0.015, RAILC, 0.13]]) line(span(-XA, XA, 6).map(x => [x, y, s * (halfAt(x, y) - inn)]), r, c, 8);
  // the bench: slats across an oval, on a dark plinth
  const BA = 1.15, BB = 0.42, n = 30;
  for (let i = 0; i < n; i++) { const x = -BA + (i + 0.5) * 2 * BA / n, w = BB * Math.sqrt(Math.max(0.02, 1 - (x / BA) ** 2)); G.box(2 * BA / n * 0.72, 0.05, 2 * w, x, FLOOR + 0.45, 0, i % 3 ? 0xb07a45 : 0xa36e3c); G.box(2 * BA / n * 1.02, 0.4, 1.7 * w, x, FLOOR + 0.21, 0, 0x4d4338); }
  // the glass
  const g = { p: [], n: [] }, NX = 28, NA = 28, ax = Array.from({ length: NX + 1 }, (_, i) => -4 * Math.cos(Math.PI * i / NX)), at = (x, a) => { const q = prof(x); return [x, q * Math.sin(a), q * Math.cos(a)]; };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) { const a = -0.36 + j * (Math.PI + 0.72) / NA, b = -0.36 + (j + 1) * (Math.PI + 0.72) / NA; for (const [x, t] of [[ax[i], a], [ax[i + 1], a], [ax[i + 1], b], [ax[i], a], [ax[i + 1], b], [ax[i], b]]) { const P = at(x, t); g.p.push(...P); const v = new THREE.Vector3(-P[0] / 6, -P[1], -P[2]).normalize(); g.n.push(v.x, v.y, v.z); } }
  const glass = new THREE.BufferGeometry(); glass.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); glass.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3));
  return { solid: G.geo(), glass };
}
// the way its end faces, on the ring, as they're marked
function plate(text) { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#f1f2f1'; x.fillRect(0, 0, 128, 32); x.fillStyle = '#30363b'; x.font = '600 22px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 64, 17); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.075), new THREE.MeshBasicMaterial({ map: t })); }

export function makeEye({ wx, wz, lon = -0.119677, lat = 51.503342, bearing = 7.3 }) {
  const group = new THREE.Group(); group.name = 'London Eye'; group.position.set(wx(lon), 0, wz(lat)); group.rotation.y = -bearing * DEG;
  const PINK = 0xff1f8f, paint = o => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });
  const mWheel = paint({ emissive: PINK, emissiveIntensity: 0 }), mStand = paint({ emissive: PINK, emissiveIntensity: 0 }), mCap = paint({ emissive: 0xffc9a0, emissiveIntensity: 0 });
  const mGlass = new THREE.MeshPhongMaterial({ color: 0x2c4a57, specular: 0xbfd4de, shininess: 70, transparent: true, opacity: 0.5, depthWrite: false, emissive: 0xffd9b0, emissiveIntensity: 0 });
  const mCable = new THREE.MeshLambertMaterial({ color: CABLE, emissive: PINK, emissiveIntensity: 0 }), mLine = new THREE.LineBasicMaterial({ color: CABLE, transparent: true, opacity: 0.6, depthWrite: false });
  const wheel = new THREE.Group(); wheel.position.y = HUB; group.add(wheel);
  let built = false, IM = null; const tint = new THREE.Color(); const q0 = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3(), M4 = new THREE.Matrix4();
  // a cable: a thin rod for close to, and a hairline that never drops out between pixels from farther off
  const strand = (L, to) => { const G = gather(), p = []; for (const [a, b] of L) { G.rod(a, b, 0.04, CABLE, 4); p.push(...a, ...b); } to.add(new THREE.Mesh(G.geo(), mCable)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); to.add(new THREE.LineSegments(g, mLine)); };
  const build = () => {
    built = true; wheel.add(new THREE.Mesh(rim(), mWheel)); strand(cables(), wheel); group.add(new THREE.Mesh(frame(), mStand)); strand(stays(), group);
    const c = capsule(); IM = [new THREE.InstancedMesh(c.solid, mCap, 32), new THREE.InstancedMesh(c.glass, mGlass, 32)];
    for (const m of IM) { m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, HUB, 0), 72); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); }
    IM[1].renderOrder = 2;
  };
  // the ride (v1338): which capsule you're in, how fast the wheel's turned (1: as it does), how far that has put it ahead
  let pod = null, rate = 15, ahead = 0, last = 0, room = null, a = 0; const none = new THREE.Matrix4().makeScale(0, 0, 0), V = new THREE.Vector3();
  const angle = () => { const n = Date.now() / 1000; if (last && rate !== 1) ahead += (rate - 1) * Math.min(0.25, n - last) * TAU / TURN; last = n; return (n % TURN) / TURN * TAU + ahead; };
  const mRoom = paint({ emissive: 0xfff4e6, emissiveIntensity: 0.22 }), mClear = new THREE.MeshPhongMaterial({ color: 0x9fc0cc, specular: 0xffffff, shininess: 120, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const podAt = (i, x = 0, y = 0, z = 0) => { const t = a + i * TAU / 32; group.updateMatrixWorld(); return group.localToWorld(V.set(x, y + HUB + RC * Math.cos(t), z + RC * Math.sin(t))); };
  return { group, wheel, get pod() { return pod; }, get rate() { return rate; }, set rate(k) { rate = k; }, podAt, EYE: FLOOR + EYE, FLOOR, bearing, RIM: RC + 4, HUB,
    get built() { return built; }, get turn() { return a; },
    board(i) {   // into capsule i (null: out of it)
      pod = i; if (i == null) { if (room) room.visible = false; return; }
      if (!built) build();
      if (!room) { const c = cabin(); room = new THREE.Group(); const gl = new THREE.Mesh(c.glass, mClear); gl.renderOrder = 3; room.add(new THREE.Mesh(c.solid, mRoom), gl); for (const [s, t] of [[-1, 'West'], [1, 'East']]) { const m = plate(t), P = endAt(s, 1.34, 0, 0.085); m.position.set(...P); m.rotation.y = -s * Math.PI / 2; room.add(m); } group.add(room); }
      room.visible = true;
    },
    // may you stand at (x, z) in it: off the glass and the rails, and not on the bench
    free: (x, z) => Math.abs(x) < 3.25 && Math.abs(z) < Math.min(halfAt(x, FLOOR + EYE), halfAt(x, 0.3) - 0.1) - 0.28 && (x / 1.4) ** 2 + (z / 0.66) ** 2 > 1,
    labels: [{ text: 'London Eye', x: group.position.x, y: 142, z: group.position.z, far: 2600 }],
    night(k) {   // (by day a little light of its own, so white steel in shade stays white; by night the pink it's lit)
      k = Math.min(1, k); for (const m of [mWheel, mStand]) m.emissive.set(0xdfe6ec).lerp(tint.set(PINK), k); mWheel.emissiveIntensity = 0.2 + 0.65 * k; mStand.emissiveIntensity = 0.2 + 0.02 * k;
      mCable.emissiveIntensity = 0.45 * k; mCap.emissiveIntensity = 0.22 * k; mRoom.emissiveIntensity = 0.22 - 0.1 * k; mGlass.emissiveIntensity = 0.3 * k; mLine.color.set(CABLE).lerp(tint.set(0xb02a70), k);
    },
    update(cam) {
      const d = Math.hypot(group.position.x - cam.x, cam.y - HUB, group.position.z - cam.z), near = d < 14000;
      if (near && !built) build();
      group.visible = near; if (!near) return;
      mLine.opacity = 0.42 * Math.min(1, Math.max(0.15, 700 / d));
      a = angle(); wheel.rotation.x = a;   // (+: the top going south, clockwise from across the river)
      for (let i = 0; i < 32; i++) { const t = a + i * TAU / 32; M4.compose(P.set(0, HUB + RC * Math.cos(t), RC * Math.sin(t)), q0, one); if (i === pod) { room.position.copy(P); IM[0].setMatrixAt(i, none); IM[1].setMatrixAt(i, none); } else { IM[0].setMatrixAt(i, M4); IM[1].setMatrixAt(i, M4); } }
      IM[0].instanceMatrix.needsUpdate = IM[1].instanceMatrix.needsUpdate = true;
    } };
}
