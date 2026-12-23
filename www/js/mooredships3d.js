// London's moored ships and houseboats (v1321, asked after v1320's working boats: "start on the moored ships"). They had
// been drawn from their map outlines as plain dark hulls. www/data/moored/london.json (design/london/build_moored.py) says
// where each lies, and which way. From photographs: HMS Belfast in her disruptive camouflage, HMS Wellington, the Cutty
// Sark over her glass canopy, the Golden Hinde, the paddle steamer Tattershall Castle, the Sunborn, the Good Hotel,
// Lightship 95, the SS Robin on her pontoon, Tamesis Dock and St Peter's Barge. The houseboats nobody has described to the
// map are drawn as Dutch barges, floating homes and narrowboats by their size, their colours picked by their map number.
// Each is baked into a few meshes (paint, glass) when first come near. Bow toward −z, waterline y = 0.
import * as THREE from 'three';
import { loftHull, deckhouse } from './vessels.js';
import { M, sm, kit, rail, run, repaint, shell } from './thamesboats3d.js';

const DEG = Math.PI / 180, GLASS = M(0x18222c, { side: THREE.DoubleSide }), GLASS_LIT = M(0x18222d, { side: THREE.DoubleSide, emissive: 0xffd59a, emissiveIntensity: 0 });
const GL = i => (i * 7 + 3) % 5 < 3 ? GLASS_LIT : GLASS;   // (three windows in five lit at night)
const at = (g, o, y) => { o.position.y = y; g.add(o); return o; };
const house = (g, W, zf, za, H, y, col, o = {}) => at(g, deckhouse({ W, zf, za, H, nF: 6, nA: 9, roof: 0.15, roofT: 0.12, ...o, side: M(col), top: M(o.top ?? col) }), y);
// a row of windows along both sides at x from the middle: n of them, w long, h high
function windows(K, x, y, z0, z1, n, w, h, o = {}) { for (let i = 0; i < n; i++) for (const s of [-1, 1]) K.box(0.06, h, w, s * (typeof x === 'function' ? x(z0 + (z1 - z0) * (i + 0.5) / n) : x), y, z0 + (z1 - z0) * (i + 0.5) / n, o.mat || GL(i + (s > 0 ? 2 : 0))); }
const hullOf = (o, sheer, bands) => loftHull({ T: 1.6, sheer, runU: 0.15, rake: 0.05, forefoot: 0.12, transomRake: 0.01, uw: 0.6, wlTip: 0.03, wlAft: 0.8, ud: 0.66, dkTip: 0.06, dkPow: 2.2, dkAft: 0.7, flareP: u => 1 + 0.5 * sm((u - 0.6) / 0.3), bilgeN: () => 2.8, bands, ...o });
const portholes = (K, h, y, u0, u1, n) => { for (let i = 0; i < n; i++) { const u = u0 + (u1 - u0) * i / (n - 1); for (const s of [-1, 1]) K.box(0.08, 0.34, 0.34, s * (h.half(u, y) + 0.02), y, h.z(u, y), GL(i)); } };

// ── the rig of a square-rigged mast: the mast in three lengths, its yards, shrouds to the deck's edge ──
function mast(K, { z, y, H, r = 0.35, yards, beam, wood, yard = wood, rope, top = 0 }) {
  K.rod([0, y, z], [0, y + H * 0.42, z + H * 0.012], r, wood); K.rod([0, y + H * 0.4, z + H * 0.012], [0, y + H * 0.74, z + H * 0.025], r * 0.7, wood); K.rod([0, y + H * 0.72, z + H * 0.025], [0, y + H, z + H * 0.035], r * 0.4, wood);
  for (const [f, w] of yards) K.rod([-w / 2, y + H * f, z - 0.4], [w / 2, y + H * f, z - 0.4], Math.max(0.09, r * 0.45), yard);
  if (top) K.can(top, 0.7, 0, y + H * 0.42, z, wood, 'y');
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) K.rod([s * beam, y, z + 0.6 + i * 1.1], [s * 0.5, y + H * 0.41, z + 0.3], 0.05, rope); for (let i = 0; i < 2; i++) K.rod([s * beam, y, z + 5 + i * 0.9], [0, y + H * 0.73, z + 0.4], 0.04, rope); for (let k = 1; k < 7; k++) { const f = k / 7.4, x = s * (beam + (0.5 - beam) * f); K.rod([x, y + H * 0.41 * f, z + 0.6 - 0.3 * f], [x, y + H * 0.41 * f, z + 3.9 - 3.6 * f], 0.025, rope); } }
}

// ── HMS Belfast: 187 m of cruiser, four triple 6-inch turrets, two funnels, two tripod masts, blue and grey camouflage ──
function belfast() {
  const L = 187, B = 19.3, half = L / 2, g = new THREE.Group(), K = kit(g), Z = t => -half + t * L, LT = 0xc6cfd2, BL = 0x6d8ca6, DK = 0x55636d, DECK = 0xa39276;
  const sheer = u => u > 0.4 ? 7.6 + 2.6 * Math.max(0, (u - 0.55) / 0.45) ** 1.8 : u < 0.385 ? 5.0 + 0.4 * (1 - u) : 5.2 + 2.4 * (u - 0.385) / 0.015;
  const h = hullOf({ L, B, T: 5, NU: 150, runU: 0.25, rake: 0.045, forefoot: 0.07, uw: 0.45, wlTip: 0.01, wlAft: 0.55, ud: 0.55, dkTip: 0.03, dkPow: 2, dkAft: 0.45, flareP: u => 1 + 1.4 * sm((u - 0.6) / 0.35) }, sheer, [[() => 0.5, 0x20242a, 2], [u => sheer(u), LT, 16]]);
  // (the pattern, much simplified: a blue bow, a long pale panel swept up behind it, dark and blue panels amidships and aft)
  const camo = (y, z) => { const t = (z + half) / L; return t < 0.1 + y * 0.012 ? BL : t < 0.34 - Math.abs(y - 4) * 0.02 ? LT : t < 0.43 + y * 0.008 ? DK : t < 0.6 - y * 0.01 ? BL : t < 0.72 + y * 0.006 ? LT : t < 0.86 ? DK : BL; };
  repaint(h.mesh, (x, y, z) => y > 0.55 ? (y > 5.8 && (z + half) / L > 0.12 && (z + half) / L < 0.3 ? BL : camo(y, z)) : null);
  g.add(h.mesh, h.deck(0.4, u => sheer(u) - 0.05, DECK, 0.995, 0.1), h.deck(0, u => Math.min(5.35, sheer(u) - 0.05), DECK, 0.4, 0.1));
  portholes(K, h, 4.2, 0.62, 0.93, 26); portholes(K, h, 3.4, 0.05, 0.36, 24);
  const F = 7.6, Q = 5.3, box = (w, hh, d, y, t, c, x = 0) => K.box(w, hh, d, x, y + hh / 2, Z(t), M(c));
  const turret = (t, y, dir, c) => {
    const T = new THREE.Group(), k = kit(T); k.can(3.1, 2.2, 0, -0.9, 0, M(LT), 'y'); at(T, deckhouse({ W: 7.4, zf: -4.4, za: 4.6, H: 2.5, rakeF: 1.5, tumble: 0.5, nF: 5, nA: 5, roof: 0, roofT: 0.05, side: M(c), top: M(DK) }), 0.2);
    for (const x of [-2, 0, 2]) { k.rod([x, 1.5, -3.6], [x, 2.9, -11.2], 0.2, M(LT)); k.box(0.9, 0.9, 1, x, 1.5, -3.7, M(0x2b3036)); }
    T.position.set(0, y, Z(t)); T.rotation.y = dir > 0 ? 0 : Math.PI; g.add(T);
  };
  turret(0.165, F + 2.4, 1, LT); house(g, 9, Z(0.2), Z(0.29), 3, F, LT); turret(0.225, F + 5.2, 1, BL);
  // the bridge: stepped, its front round, the director tower on it
  house(g, 13, Z(0.255), Z(0.4), 3, F, LT, { nF: 2.6 }); house(g, 11.5, Z(0.265), Z(0.385), 2.8, F + 3, BL, { nF: 2.4 }); house(g, 10.5, Z(0.272), Z(0.345), 2.8, F + 5.8, LT, { nF: 2.2 }); house(g, 9.5, Z(0.277), Z(0.335), 2.6, F + 8.6, LT, { nF: 2.2 }); house(g, 10.4, Z(0.274), Z(0.33), 1.3, F + 11.2, BL, { nF: 2.2, roof: -1 });
  windows(K, 4.75, F + 10.2, Z(0.29), Z(0.33), 6, 0.8, 0.7); for (let i = -4; i <= 4; i++) K.box(0.8, 0.7, 0.08, i * 0.95, F + 10.2, Z(0.277) + Math.abs(i) ** 2.2 * 0.09 - 0.05, GL(i + 9));
  K.can(2.2, 2.6, 0, F + 13.4, Z(0.315), M(LT), 'y'); K.box(5.6, 1.1, 1.2, 0, F + 15, Z(0.313), M(DK));
  for (const s of [-1, 1]) { K.can(1.3, 2.4, s * 5, F + 10, Z(0.352), M(LT), 'y'); K.can(1.5, 0.5, s * 5, F + 11.5, Z(0.352), M(0xe4e8e8), 'y'); }
  // amidships: the boat deck, funnels, the old hangars, twin 4-inch mounts, boats and cranes
  house(g, 14.5, Z(0.4), Z(0.62), 2.9, F, LT); house(g, 9, Z(0.425), Z(0.6), 2.5, F + 2.9, BL);
  for (const [t, c] of [[0.44, LT], [0.545, LT]]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.05, 12.6, 20), M(c)); f.scale.set(2.3, 1, 3.4); f.position.set(0, F + 9.6, Z(t)); g.add(f); const top = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.03, 1.1, 20), M(0x23282d)); top.scale.copy(f.scale); top.position.set(0, F + 15.6, Z(t)); g.add(top); for (const s of [-1, 1]) K.rod([s * 1.4, F + 5, Z(t) - 3.3], [s * 1.4, F + 16.6, Z(t) - 3.2], 0.16, M(DK)); }
  for (const s of [-1, 1]) for (const t of [0.475, 0.51]) { const m = new THREE.Group(), k = kit(m); k.box(3.2, 2.2, 3, 0, 1.1, 0, M(BL)); for (const x of [-0.5, 0.5]) k.rod([x, 1.4, -1.4], [x, 2.3, -5.6], 0.12, M(DK)); m.position.set(s * 5.6, F + 2.95, Z(t)); m.rotation.y = -s * 70 * DEG; g.add(m); }
  for (const s of [-1, 1]) { K.rod([s * 6, F + 3, Z(0.585)], [s * 6, F + 8, Z(0.585)], 0.3, M(LT)); K.rod([s * 6, F + 7.6, Z(0.585)], [s * 6.5, F + 11, Z(0.535)], 0.18, M(LT)); const bt = loftHull({ L: 9, B: 2.6, T: 0.6, sheer: u => 0.9 + 0.3 * u * u, runU: 0.1, rake: 0.08, forefoot: 0.2, uw: 0.5, wlTip: 0.03, wlAft: 0.8, ud: 0.6, dkTip: 0.08, dkPow: 2, dkAft: 0.8, flareP: () => 1, bilgeN: () => 2, bands: [[u => 2, 0xe4e6e2, 4]] }); bt.mesh.position.set(s * 5.4, F + 3.7, Z(0.61)); g.add(bt.mesh); }
  // the tripod masts, yards and aerials
  for (const [t, H, w] of [[0.385, 40, 9], [0.585, 37, 7]]) { const y0 = F + 3, z = Z(t), G = M(LT); K.rod([0, y0, z], [0, H - 6, z], 0.42, G); for (const s of [-1, 1]) K.rod([s * 3.2, y0, z + 5], [0, H - 12, z + 0.3], 0.28, G); K.box(4.4, 0.5, 3.4, 0, H - 11.5, z, G); K.box(3.2, 2.0, 0.5, 0, H - 9.5, z - 0.8, M(DK)); K.rod([-w / 2, H - 6.5, z], [w / 2, H - 6.5, z], 0.13, G); K.rod([-w / 2.6, H - 4, z], [w / 2.6, H - 4, z], 0.1, G); K.rod([0, H - 6, z], [0, H + 1, z], 0.14, G); K.box(4, 0.7, 0.3, 0, H - 5, z, M(DK), 0.5); }
  // aft: the after control, X and Y turrets, the ensign
  house(g, 11, Z(0.62), Z(0.7), 2.9, Q + 1.6, LT); house(g, 7.5, Z(0.63), Z(0.675), 3, Q + 4.5, BL); K.can(1.8, 2.4, 0, Q + 8.6, Z(0.655), M(LT), 'y'); house(g, 9, Z(0.7), Z(0.755), 2.7, Q, LT);
  turret(0.74, Q + 5, -1, LT); turret(0.8, Q + 2.3, -1, DK);
  const met = M(0x9aa5aa); for (const s of [-1, 1]) { const P = [], P2 = []; for (let k = 0; k <= 34; k++) { const u = 0.42 + 0.57 * k / 34; P.push([s * Math.max(0.1, h.half(u, sheer(u)) - 0.15), h.z(u, sheer(u))]); } for (let k = 0; k <= 22; k++) { const u = 0.005 + 0.37 * k / 22; P2.push([s * (h.half(u, 5.2) - 0.15), h.z(u, 5.2)]); } rail(g, P, z => sheer((half - z) / L) - 0.05, 1.1, met, 2, 0.035); rail(g, P2, Q, 1.1, met, 2, 0.035); }
  K.rod([0, Q, half - 1.5], [0, Q + 7, half + 0.5], 0.09, met); K.box(0.05, 1.7, 3.2, 0, Q + 5.7, half + 2, M(0xe9e9e6)); K.box(0.07, 0.8, 1.4, 0, Q + 6.15, half + 1.2, M(0x23356e)); K.box(0.07, 0.3, 3.2, 0, Q + 5.7, half + 2, M(0xc22a30));
  K.rod([0, sheer(1), -half + 1], [0, sheer(1) + 5.5, -half + 0.4], 0.08, met);
  for (const s of [-1, 1]) K.rod([s * 0.7, sheer(1) - 2, -half + 3], [s * 5, 0, -half - 12], 0.12, M(0x2e3134));   // (her cables)
  return g;
}

// ── HMS Wellington: a white sloop, a tall foremast, a buff funnel ──
function wellington(o) {
  const L = 81, B = 11, half = L / 2, g = new THREE.Group(), K = kit(g), Z = t => -half + t * L, W = 0xf1f1ec, wht = M(W);
  const sheer = u => u > 0.52 ? 5.2 + 1.9 * Math.max(0, (u - 0.55) / 0.45) ** 1.7 : u < 0.5 ? 3.4 : 3.4 + 1.8 * (u - 0.5) / 0.02;
  const h = hullOf({ L, B, T: 2.6, NU: 110, uw: 0.5, ud: 0.6, dkAft: 0.6, rake: 0.05 }, sheer, [[() => 0.35, 0x20242a, 2], [u => sheer(u), W, 6]]);
  g.add(h.mesh, h.deck(0.52, u => sheer(u) - 0.05, 0xb59f7c, 0.99, 0.08), h.deck(0, () => 3.36, 0xb59f7c, 0.52, 0.08)); portholes(K, h, 2.3, 0.08, 0.9, 30); portholes(K, h, 4.1, 0.55, 0.88, 12);
  house(g, 8.6, Z(0.29), Z(0.5), 2.5, 5.2, W); house(g, 7.6, Z(0.3), Z(0.4), 2.4, 7.7, W, { nF: 3 }); house(g, 7, Z(0.31), Z(0.375), 2.2, 10.1, W, { nF: 3 }); windows(K, 3.55, 11.3, Z(0.32), Z(0.37), 4, 0.8, 0.8); for (let i = -3; i <= 3; i++) K.box(0.75, 0.8, 0.06, i * 0.9, 11.3, Z(0.31) + Math.abs(i) ** 2.4 * 0.05 - 0.04, GL(i + 5)); windows(K, 4.35, 6.5, Z(0.31), Z(0.49), 8, 0.9, 0.8);
  house(g, 9.2, Z(0.5), Z(0.9), 2.6, 3.35, W, { top: 0xb8bdbd }); windows(K, 4.65, 4.8, Z(0.52), Z(0.89), 17, 1.1, 0.9);
  const f = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.05, 6.6, 18), M(0xd9b566)); f.scale.set(1.35, 1, 1.8); f.position.set(0, 10.6, Z(0.47)); g.add(f); K.can(1.5, 0.4, 0, 13.7, Z(0.47), M(0x2a2c2e), 'y');
  const mz = Z(0.4); K.rod([0, 7.6, mz], [0, 30, mz + 0.6], 0.24, wht); K.rod([-3.6, 23, mz], [3.6, 23, mz], 0.09, wht); for (const s of [-1, 1]) K.rod([s * 4, 5.3, mz + 4], [0, 22, mz + 0.4], 0.04, M(0x55595c)); K.rod([0, 26, mz], [0, 7.2, -half + 1], 0.03, M(0x55595c)); K.can(0.8, 0.9, 0, 18.4, mz, wht, 'y');
  const met = M(0xd9dcdc); for (const s of [-1, 1]) { const P = []; for (let k = 0; k <= 14; k++) { const u = 0.54 + 0.44 * k / 14; P.push([s * Math.max(0.1, h.half(u, sheer(u)) - 0.1), h.z(u, sheer(u))]); } rail(g, P, z => sheer((half - z) / L) - 0.05, 1, met, 2, 0.03); rail(g, run(s * 4.4, Z(0.51), Z(0.9), 16), 6.05, 1, met, 2, 0.03);
    const b = hullOf({ L: 6.4, B: 1.9, T: 0.4 }, u => 0.8 + 0.3 * Math.abs(u - 0.5), [[() => 2, W, 3]]); b.mesh.position.set(s * 3.4, 6.7, Z(0.56)); g.add(b.mesh); }
  K.rod([0, 3.4, half - 1], [0, 8.6, half], 0.06, met); K.box(0.04, 1.3, 2.4, 0, 7.8, half + 1.2, M(0xb3202c));
  return g;
}

// ── The Cutty Sark: black, gold-lined, three square-rigged masts, held up over a skirt of glass ──
function cuttysark() {
  const L = 64, B = 11, half = L / 2, g = new THREE.Group(), K = kit(g), Z = t => -half + t * L, WL = 4.8, wood = M(0xe9e4d6), rope = M(0x2b2826), yard = M(0x2b2826);
  const S = new THREE.Group(); S.position.y = WL; g.add(S); const k = kit(S);
  const sheer = u => 4.7 + 1.7 * Math.max(0, (u - 0.45) / 0.55) ** 2 + 0.9 * Math.max(0, (0.4 - u) / 0.4) ** 2;
  const h = hullOf({ L, B, T: 4.4, NU: 90, runU: 0.3, rake: 0.09, forefoot: 0.13, transomRake: 0.07, uw: 0.5, wlTip: 0.01, wlAft: 0.35, ud: 0.62, dkTip: 0.05, dkAft: 0.62 }, sheer, [[() => 0.35, 0xb08a4e, 4], [u => sheer(u) - 1.35, 0x17181a, 5], [u => sheer(u) - 1.22, 0xd8b25a, 1], [u => sheer(u) - 0.12, 0x17181a, 2], [u => sheer(u), 0xd8b25a, 1]]);
  S.add(h.mesh, h.deck(0, u => sheer(u) - 1.05, 0xb08f64, 0.99, 0.08));
  house(S, 5, Z(0.3), Z(0.42), 2.2, 3.7, 0xf0efe8, { top: 0xc7b48e }); house(S, 5, Z(0.6), Z(0.7), 2.2, 3.7, 0xf0efe8, { top: 0xc7b48e }); windows(k, 2.55, 5, Z(0.31), Z(0.41), 3, 0.7, 0.6); windows(k, 2.55, 5, Z(0.61), Z(0.69), 3, 0.7, 0.6);
  for (const s of [-1, 1]) for (const t of [0.46, 0.55]) { const b = hullOf({ L: 7.4, B: 2, T: 0.4 }, u => 0.8 + 0.3 * Math.abs(u - 0.5) * 2, [[() => 2, 0xf0efe8, 3]]); b.mesh.position.set(s * 2.6, 6.3, Z(t)); S.add(b.mesh); }
  mast(k, { z: Z(0.24), y: 4, H: 40, beam: 5.1, wood, yard, rope, r: 0.42, yards: [[0.33, 23.5], [0.46, 20.5], [0.53, 19], [0.66, 14.5], [0.8, 11]] });
  mast(k, { z: Z(0.51), y: 3.8, H: 43.5, beam: 5.3, wood, yard, rope, r: 0.45, yards: [[0.33, 23.8], [0.45, 20.8], [0.52, 19.5], [0.65, 15], [0.77, 11.5], [0.88, 9]] });
  mast(k, { z: Z(0.77), y: 4, H: 33, beam: 4.4, wood, yard, rope, r: 0.36, yards: [[0.36, 18], [0.5, 15], [0.57, 14], [0.7, 10.5], [0.83, 8]] });
  k.rod([0, 5.4, Z(0.02)], [0, 11.8, Z(0.02) - 17], 0.34, wood); k.rod([0, 13, Z(0.785)], [0, 14.6, Z(0.785) + 14], 0.16, wood); k.rod([0, 24, Z(0.785)], [0, 28, Z(0.785) + 9], 0.13, wood);
  for (const [a, b] of [[[0, 11.6, Z(0.02) - 16.5], [0, 34, Z(0.25)]], [[0, 9, Z(0.02) - 9], [0, 21, Z(0.24)]], [[0, 11.7, Z(0.02) - 16.8], [0, 43, Z(0.26)]], [[0, 5, Z(0.25)], [0, 22, Z(0.51)]], [[0, 21, Z(0.26)], [0, 36, Z(0.52)]], [[0, 5, Z(0.53)], [0, 18, Z(0.77)]], [[0, 21, Z(0.53)], [0, 29, Z(0.78)]]]) k.rod(a, b, 0.045, rope);
  // the canopy: from her waterline out and down over the dry dock, panes between pale bars, its glass wall to the ground
  const N = 44, ring = (a, y) => Array.from({ length: N }, (_, i) => { const t = i / N * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return [Math.sign(c) * Math.abs(c) ** 0.8 * (B / 2 + a), y, Math.sign(s) * Math.abs(s) ** 0.9 * (half + a - 1)]; });
  const R0 = ring(-0.7, WL + 0.15), R1 = ring(4.4, WL - 0.35), R2 = ring(7.4, WL - 1.9), R3 = ring(7.6, 0), bar = M(0xd5dade), tri = (a, b, c, d, m) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); q.computeVertexNormals(); g.add(new THREE.Mesh(q, m)); };
  const pane = [M(0x7ba0b8), M(0x8fb2c6), M(0x6a8ea8)];
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; tri(R0[j], R0[i], R1[i], R1[j], pane[i % 3]); tri(R1[j], R1[i], R2[i], R2[j], pane[(i * 2 + 1) % 3]); tri(R2[j], R2[i], R3[i], R3[j], GL(i)); K.rod(R0[i], R1[i], 0.06, bar); K.rod(R1[i], R2[i], 0.06, bar); K.rod(R2[i], R3[i], 0.07, bar); K.rod(R1[i], R1[j], 0.05, bar); K.rod(R2[i], R2[j], 0.09, bar); }
  return g;
}

// ── The Golden Hinde: Drake's galleon, a full-size replica: black and brown, red and yellow diamonds, a high poop ──
function hinde() {
  const L = 31, B = 6.4, half = L / 2, g = new THREE.Group(), K = kit(g), wood = M(0xb9793c), dark = M(0x5a3a22), rope = M(0x2b2420), S = new THREE.Group(); S.position.z = 4.6; g.add(S); const k = kit(S), Z = t => -half + t * L;
  const sheer = u => 2.7 + 1.2 * Math.max(0, (u - 0.68) / 0.32) ** 1.2 + (u < 0.42 ? 1.5 : 0) * sm((0.42 - u) / 0.03) + 2.1 * sm((0.24 - u) / 0.04) + 1.0 * Math.max(0, (0.24 - u) / 0.24);
  const h = hullOf({ L, B, T: 2.2, NU: 110, rake: 0.09, forefoot: 0.2, transomRake: 0.05, uw: 0.6, wlAft: 0.55, ud: 0.72, dkTip: 0.16, dkAft: 0.55 }, sheer, [[() => 0.4, 0x3b2c20, 2], [() => 1.7, 0x241c17, 4], [() => 1.85, 0xc9912f, 1], [u => sheer(u) - 0.9, 0x33251b, 3], [u => sheer(u) - 0.12, 0x33251b, 3], [u => sheer(u), 0xc9912f, 1]]);
  S.add(h.mesh, h.deck(0.42, () => 2.0, 0xa98558, 0.7, 0.04), h.deck(0.7, u => sheer(u) - 0.7, 0xa98558, 0.98, 0.04), h.deck(0.24, () => 3.5, 0xa98558, 0.42, 0.04), h.deck(0, () => 5.7, 0xa98558, 0.24, 0.04));
  for (const s of [-1, 1]) for (let i = 0; i < 38; i++) { const u = 0.02 + 0.95 * i / 37, y = sheer(u) - 0.5, d = k.box(0.07, 0.5, 0.5, s * (h.half(u, y) + 0.03), y, h.z(u, y), M(i % 2 ? 0xc62f24 : 0xe3b32c)); d.rotation.x = Math.PI / 4; }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const u = 0.3 + 0.07 * i; k.box(0.1, 0.5, 0.55, s * (h.half(u, 1.3) + 0.02), 1.3, h.z(u, 1.3), M(0x8d2a20)); k.rod([s * h.half(u, 1.3), 1.3, h.z(u, 1.3)], [s * (h.half(u, 1.3) + 0.7), 1.35, h.z(u, 1.3)], 0.1, M(0x1c1c1c)); }
  // the stern's painted panel and gallery; the beak
  k.box(2.0, 2.2, 0.1, 0, 5.0, h.z(0, 5) + 0.12, M(0x2d62a8)); k.box(0.9, 1.3, 0.12, 0, 5.0, h.z(0, 5) + 0.18, M(0xeae6da)); for (const x of [-1.1, 0, 1.1]) k.box(0.7, 0.6, 0.12, x, 3.1, h.z(0, 3.1) + 0.08, GL(1)); k.box(3.6, 0.2, 0.9, 0, 2.6, h.z(0, 2.6) + 0.3, M(0xc9912f)); k.rod([0, 2.7, -half + 1], [0, 3.5, -half - 3], 0.28, dark); k.box(0.5, 0.7, 0.8, 0, 3.7, -half - 3.1, M(0xc9912f));
  mast(k, { z: Z(0.26), y: 3, H: 18.5, beam: 2.7, wood, rope, r: 0.24, top: 0.85, yards: [[0.36, 11], [0.68, 6.5]] }); mast(k, { z: Z(0.52), y: 2, H: 24, beam: 3.0, wood, rope, r: 0.3, top: 1.0, yards: [[0.36, 14], [0.7, 8]] });
  k.rod([0, 5.7, Z(0.84)], [0, 18, Z(0.85)], 0.19, wood); k.rod([-0.3, 7.6, Z(0.68)], [-0.3, 16.6, Z(0.98)], 0.12, wood); k.rod([0, 3.8, Z(0.06)], [0, 9.4, Z(0.06) - 10], 0.2, wood); k.rod([-2.4, 7.4, Z(0.06) - 6.5], [2.4, 7.4, Z(0.06) - 6.5], 0.09, wood);
  for (const [a, b] of [[[0, 9.2, Z(0.06) - 9.6], [0, 17, Z(0.27)]], [[0, 4, Z(0.1)], [0, 13, Z(0.52)]], [[0, 11, Z(0.27)], [0, 21, Z(0.53)]], [[0, 6, Z(0.84)], [0, 20, Z(0.53)]]]) k.rod(a, b, 0.035, rope);
  for (const [y, z] of [[26, 0.54], [21.5, 0.275], [18, 0.85]]) k.box(0.03, 0.8, 1.6, 0, y - 0.6, Z(z) + 0.9, M(0xe9e6de)), k.box(0.05, 0.18, 1.6, 0, y - 0.6, Z(z) + 0.9, M(0xc22a30));
  return g;
}

// ── The Tattershall Castle: a paddle steamer, now a pub: navy, her paddle boxes amidships, a red, white and blue funnel ──
function tattershall() {
  const L = 63, B = 10, half = L / 2, g = new THREE.Group(), K = kit(g), Z = t => -half + t * L, NV = 0x1c2a4c, W = 0xeceae2, wht = M(W);
  const sheer = u => 2.6 + 0.9 * Math.max(0, (u - 0.6) / 0.4) ** 2 + 0.4 * Math.max(0, (0.3 - u) / 0.3) ** 2;
  const h = hullOf({ L, B, T: 1.6, uw: 0.55, wlAft: 0.45, ud: 0.66, dkAft: 0.6, rake: 0.02 }, sheer, [[() => 0.2, 0x7a2520, 2], [u => sheer(u) - 0.85, NV, 4], [u => sheer(u) - 0.7, 0xc8312b, 1], [u => sheer(u), NV, 2]]);
  g.add(h.mesh, h.deck(0, u => sheer(u) - 0.05, 0x9a8262, 0.99, 0.05)); portholes(K, h, 1.35, 0.08, 0.92, 22);
  for (const s of [-1, 1]) { house(g, 3.0, Z(0.36), Z(0.62), 2.7, 0.5, NV, { nF: 4, nA: 4 }).position.x = s * 6.4; for (let i = 0; i < 7; i++) K.box(0.08, 1.2, 0.25, s * 7.93, 1.9, Z(0.4) + i * 2.2, wht); house(g, 3.0, Z(0.38), Z(0.6), 2.2, 3.2, W).position.x = s * 6.2; windows(K, 7.75, 4.5, Z(0.39), Z(0.59), 6, 1.4, 1.0); }
  house(g, 8.4, Z(0.2), Z(0.84), 2.5, 2.6, W, { top: 0xa58c68, roof: 0.6 }); windows(K, 4.25, 4.0, Z(0.21), Z(0.37), 6, 1.2, 1.1); windows(K, 4.25, 4.0, Z(0.63), Z(0.83), 8, 1.2, 1.1);
  for (const s of [-1, 1]) { K.box(0.1, 0.75, 13, s * 7.85, 5.85, Z(0.49), M(0x20407e)); rail(g, run(s * 4.6, Z(0.17), Z(0.37), 8), 5.25, 1.05, wht, 3, 0.03); rail(g, run(s * 4.6, Z(0.62), Z(0.87), 9), 5.25, 1.05, wht, 3, 0.03); }
  // on the upper deck: the bridge, the blue awnings, the funnel in its bands, two masts
  house(g, 5.6, Z(0.36), Z(0.44), 2.4, 5.6, 0x3a6196, { top: W, roof: 0.4 }); windows(K, 2.85, 7.1, Z(0.365), Z(0.435), 3, 1.2, 0.9); for (const x of [-1.8, 0, 1.8]) K.box(1.4, 0.9, 0.08, x, 7.1, Z(0.36) - 0.02, GL(3));
  for (const [a, b] of [[0.64, 0.76], [0.23, 0.32]]) { K.box(8, 0.14, (b - a) * L, 0, 7.9, (Z(a) + Z(b)) / 2, M(0x2f6f9f)); for (const s of [-1, 1]) for (const t of [a, b]) K.rod([s * 3.8, 5.3, Z(t)], [s * 3.8, 7.9, Z(t)], 0.05, wht); }
  const fz = Z(0.53); for (const [y0, y1, c] of [[5.4, 8.6, 0x20407e], [8.6, 10.6, W], [10.6, 13.2, 0xc8312b], [13.2, 13.9, 0x1d1f22]]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, y1 - y0, 20), M(c)); f.position.set(0, (y0 + y1) / 2, fz + ((y0 + y1) / 2 - 5) * 0.09); f.rotation.x = 0.09; g.add(f); }
  for (const [t, H] of [[0.16, 17], [0.86, 15]]) { K.rod([0, 2.6, Z(t)], [0, H, Z(t) + 0.8], 0.15, M(0xc9a86a)); for (const s of [-1, 1]) K.rod([s * 3.6, 3, Z(t) + 1.6], [0, H * 0.85, Z(t) + 0.6], 0.03, M(0x444444)); }
  for (const s of [-1, 1]) for (const t of [0.7, 0.78]) K.box(1.5, 0.75, 1.5, s * 2.4, 5.65, Z(t), M(0x8a6b45));
  return g;
}

// ── The Sunborn: a five-deck white yacht of a hotel ──
function sunborn(o) {
  const L = o.L, B = o.B, half = L / 2, g = new THREE.Group(), K = kit(g), Z = t => -half + t * L, W = 0xf2f3f3, wht = M(W);
  const sheer = u => 5.2 + 3.4 * Math.max(0, (u - 0.5) / 0.5) ** 1.7;
  const h = hullOf({ L, B, T: 2, rake: 0.13, forefoot: 0.18, uw: 0.6, wlAft: 0.95, ud: 0.66, dkTip: 0.05, dkAft: 0.94 }, sheer, [[() => 0.3, 0x2a3036, 1], [u => sheer(u), W, 8]]);
  g.add(h.mesh, h.deck(0, u => sheer(u) - 0.05, 0xc9b48c, 0.99, 0.02)); for (const y of [1.7, 3.8]) for (let i = 0; i < 34; i++) { const u = 0.06 + 0.78 * i / 33; for (const s of [-1, 1]) K.box(0.08, 0.8, 1.5, s * (h.half(u, y) + 0.02), y, h.z(u, y), GL(i + y * 3)); }
  [[0.2, 0.98, 0.93], [0.26, 0.95, 0.9], [0.33, 0.9, 0.85], [0.41, 0.82, 0.74]].forEach(([a, b, w], k) => { const y = 5.2 + k * 2.9; house(g, B * w, Z(a), Z(b), 2.75, y, W, { rakeF: 4.5, nF: 2.3, roof: 0.7, roofT: 0.16 }); windows(K, B * w / 2 + 0.02, y + 1.4, Z(a) + 9, Z(b) - 2, Math.round((b - a) * 40), 1.9, 1.5); for (const s of [-1, 1]) rail(g, run(s * (B * w / 2 + 0.6), Z(a) + 9, Z(b), 14), y + 2.9, 0.9, wht, 1, 0.04); });
  for (const s of [-1, 1]) { const f = new THREE.Shape([[Z(0.62), 16.8], [Z(0.68), 20.4], [Z(0.76), 20.4], [Z(0.74), 16.8]].map(q => new THREE.Vector2(...q))), m = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.5, bevelEnabled: false }), wht); m.rotation.y = -Math.PI / 2; m.position.x = s * 4 + 0.25; g.add(m); } K.box(8.5, 0.4, 7, 0, 20.4, Z(0.72), wht); K.rod([0, 20.4, Z(0.72)], [0, 25, Z(0.73)], 0.15, wht); K.can(0.9, 1.1, 1.8, 21.4, Z(0.72), wht, 'y');
  return g;
}

// ── The Good Hotel: a black floating block, planting along its roof ──
function goodhotel(o) {
  const L = o.L, B = o.B, half = L / 2, g = new THREE.Group(), K = kit(g), BK = M(0x2a3138); K.box(B + 1, 1.6, L + 1, 0, 0.3, 0, M(0x6b6f70)); K.box(B, 2.9, L, 0, 2.5, 0, M(0x7a5b43)); K.box(B, 6.2, L, 0, 7.05, 0, BK); K.box(B * 0.62, 2.9, L * 0.3, 0, 11.6, L * 0.1, BK);
  const fr = M(0xd6d9d6); for (let f = 0; f < 3; f++) { windows(K, B / 2, 2.6 + f * 3.05, -half + 1, half - 1, 30, 1.45, 1.65, { mat: fr }); windows(K, B / 2 + 0.03, 2.6 + f * 3.05, -half + 1, half - 1, 30, 1.15, 1.35); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) K.box(1.15, 1.35, 0.06, -B / 2 + (i + 0.5) * B / 6, 2.6 + f * 3.05, s * (half + 0.02), GL(i + f)); }
  for (let i = 0; i < 46; i++) for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7 + (i * 7 % 5) * 0.09, 0), M([0x51703a, 0x66803f, 0x44612f][i % 3])); b.position.set(s * (B / 2 - 0.8), 10.4, -half + 1.2 + i * (L - 2.4) / 45); g.add(b); }
  return g;
}

// ── Lightship 95: all red, her lantern on a lattice tower ──
function lightship(o) {
  const L = o.L, B = Math.max(o.B, 7), half = L / 2, g = new THREE.Group(), K = kit(g), Z = t => -half + t * L, R = 0xc3261f, red = M(R);
  const sheer = u => 3.0 + 2.2 * Math.max(0, (u - 0.5) / 0.5) ** 1.8 + 0.7 * Math.max(0, (0.3 - u) / 0.3) ** 2, h = hullOf({ L, B, T: 2, uw: 0.62, ud: 0.72, rake: 0.09, dkTip: 0.1, stemFace: true }, sheer, [[() => 0.3, 0x2a1c1a, 2], [u => sheer(u), R, 6]]);
  g.add(h.mesh, h.deck(0, u => sheer(u) - 0.6, 0x8d3a30, 0.98, 0.04)); portholes(K, h, 1.9, 0.12, 0.85, 12); house(g, 5, Z(0.3), Z(0.44), 2.7, 2.9, R); house(g, 5.2, Z(0.58), Z(0.86), 2.7, 2.6, R); windows(K, 2.65, 4.4, Z(0.6), Z(0.85), 6, 0.6, 0.6); windows(K, 2.55, 4.6, Z(0.31), Z(0.43), 3, 0.6, 0.6);
  const z = Z(0.5), y1 = 12; for (const x of [-1, 1]) for (const s of [-1, 1]) { K.rod([x * 2, 2.6, z + s * 2], [x * 1.1, y1, z + s * 1.1], 0.12, red); for (let k = 0; k < 3; k++) { const a = 1 - k / 3, b = 1 - (k + 1) / 3, w = q => 1.1 + 0.9 * q, Y = q => y1 - (y1 - 2.6) * q; K.rod([x * w(a), Y(a), z + s * w(a)], [-x * w(b), Y(b), z + s * w(b)], 0.05, red); K.rod([x * w(a), Y(a), z + s * w(a)], [x * w(b), Y(b), z - s * w(b)], 0.05, red); } }
  K.can(1.9, 0.2, 0, y1, z, red, 'y'); K.can(1.25, 1.1, 0, y1 + 0.6, z, red, 'y'); K.can(1.15, 1.7, 0, y1 + 2, z, GLASS_LIT, 'y'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; K.rod([1.18 * Math.cos(a), y1 + 1.1, z + 1.18 * Math.sin(a)], [1.18 * Math.cos(a), y1 + 2.9, z + 1.18 * Math.sin(a)], 0.05, red); } const c = new THREE.Mesh(new THREE.ConeGeometry(1.45, 1, 14), red); c.position.set(0, y1 + 3.3, z); g.add(c); K.rod([0, y1 + 3.6, z], [0, y1 + 5, z], 0.05, red);
  for (const s of [-1, 1]) K.rod([s * 0.5, 4, Z(0.13)], [s * 0.3, 14, Z(0.14)], 0.1, red); for (let y = 5; y < 14; y += 1) K.rod([-0.45, y, Z(0.135)], [0.45, y, Z(0.135)], 0.04, red);
  for (const s of [-1, 1]) rail(g, run(s * 2.4, Z(0.58), Z(0.86), 7), 5.35, 0.9, red, 2, 0.03);
  return g;
}

// ── The SS Robin: a Victorian steam coaster, lifted out onto a grey pontoon ──
function robin(o) {
  const L = Math.min(42, o.L - 1), B = 7, half = L / 2, g = new THREE.Group(), K = kit(g), S = new THREE.Group(); K.box(10, 2.6, L + 2, 0, 0.7, 0, M(0x767c80)); for (const s of [-1, 1]) K.box(0.8, 3.4, 5, s * 4.4, 3.4, L * 0.3, M(0x767c80)); S.position.y = 4.6; g.add(S);
  const k = kit(S), Z = t => -half + t * L, sheer = u => 2.6 + 1.5 * Math.max(0, (u - 0.6) / 0.4) ** 2 + 0.7 * Math.max(0, (0.3 - u) / 0.3) ** 2, h = hullOf({ L, B, T: 2.6, uw: 0.62, ud: 0.72, rake: 0.01, forefoot: 0.03, stemFace: true, dkTip: 0.07 }, sheer, [[() => 0.1, 0xb3302a, 5], [u => sheer(u) - 0.12, 0x23272d, 4], [u => sheer(u), 0xe8e5dc, 1]]);
  S.add(h.mesh, h.deck(0, u => sheer(u) - 0.6, 0x8c7454, 0.98, 0.04)); k.box(3.6, 0.8, 8, 0, 2.6, Z(0.3), M(0x9a9c98)); k.box(3.6, 0.8, 6, 0, 2.6, Z(0.52), M(0x9a9c98)); house(S, 4.4, Z(0.66), Z(0.86), 2.2, 2.2, 0xe9e5da); windows(k, 2.25, 3.4, Z(0.67), Z(0.85), 5, 0.5, 0.5);
  for (const [y0, y1, c] of [[4, 8.2, 0xc4342b], [8.2, 9.4, 0x1d1f22]]) k.can(0.75, y1 - y0, 0, (y0 + y1) / 2, Z(0.71), M(c), 'y');
  for (const [t, H] of [[0.12, 14], [0.42, 15], [0.92, 11]]) { k.rod([0, 2, Z(t)], [0, H, Z(t) + 0.4], 0.14, M(0xb98b52)); for (const s of [-1, 1]) k.rod([s * 2.8, 2.6, Z(t) + 1.2], [0, H * 0.8, Z(t) + 0.3], 0.03, M(0x333333)); }
  return g;
}

// ── Dutch barges, floating homes, narrowboats, old tugs ──
const PAL = { hull: [0x1d2024, 0x1f2f4a, 0x23382f, 0x4a1f1f, 0x2d3236, 0x25282c], line: [0xe9e6dc, 0xc8312b, 0xd9a52b, 0x6b9bc0], cabin: [0xece7da, 0x2f5674, 0x6d2a26, 0xd8c89a, 0x3d5c4a, 0x8a5f3c, 0xf0f0ec, 0x59788c], wood: [0x8a5f3c, 0xa77546, 0x6d4a30], home: [0xe9e6dc, 0x56788e, 0x8a6a4c, 0x3c4449, 0xbfc7c4, 0x7a2f2a, 0xc9b88f, 0x4e6b58] };
const of = (a, c, k = 1) => a[Math.floor(c / k) % a.length];
const plants = (g, c, y, pts) => pts.forEach(([x, z], i) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32 + ((c + i * 5) % 4) * 0.08, 0), M(of([0x55773d, 0x6b8a45, 0x3f5e30], c + i))); b.position.set(x, y + 0.5, z); g.add(b); kit(g).box(0.4, 0.35, 0.4, x, y + 0.15, z, M(0x8a5a3c)); });
function barge(o) {
  const c = o.c, look = /Tamesis/.test(o.n || '') ? { hull: 0x2f5a86, line: 0xe3c62c, cabin: 0xe3c62c, wh: 0xe3c62c, bar: 1 } : /Peter/.test(o.n || '') ? { hull: 0x1f3fa0, line: 0xe8731f, cabin: 0xf0f0ec, wh: 0x2a55b0 } : /Dana/.test(o.n || '') ? { hull: 0x1c2748, line: 0xe9e6dc, cabin: 0xece7da, wh: 0x8a5f3c } : { hull: of(PAL.hull, c), line: of(PAL.line, c, 6), cabin: of(PAL.cabin, c, 3), wh: c % 3 ? of(PAL.wood, c) : 0xece7da };
  const L = o.L, B = Math.max(3.4, Math.min(o.B, L * 0.24)), half = L / 2, g = new THREE.Group(), K = kit(g), Z = t => -half + t * L, F = 0.95 + Math.min(0.75, L * 0.016);
  const sheer = u => F + 0.75 * Math.max(0, (u - 0.72) / 0.28) ** 1.6 + 0.5 * Math.max(0, (0.18 - u) / 0.18) ** 1.6, h = hullOf({ L, B, T: 0.9, uw: 0.84, wlTip: 0.12, wlAft: 0.75, ud: 0.86, dkTip: 0.3, dkPow: 2.4, dkAft: 0.7, rake: 0.025, forefoot: 0.05, stemFace: true, flareP: () => 1 }, sheer, [[() => 0.08, 0x3a1f1c, 1], [u => sheer(u) - 0.3, look.hull, 3], [u => sheer(u) - 0.16, look.line, 1], [u => sheer(u), look.hull, 1]]);
  g.add(h.mesh, h.deck(0, u => sheer(u) - 0.08, 0x6b6660, 0.99, 0.04), h.strake(u => sheer(u) - 0.02, 0.07, 0x1b1c1e, 0.01, 0.97, 0.02));
  const w = B - 1.0, H = 1.0 + (c % 3) * 0.12, a = 0.17, b = 0.68; house(g, w, Z(a), Z(b), H, F - 0.06, look.cabin, { nF: 9, tumble: 0.08, top: look.bar ? 0x8a6b45 : of([0x9aa09c, 0x7f4a35, 0xcfcabb, 0x54626a], c, 2), roof: 0.06, roofT: 0.08 }); windows(K, w / 2 - 0.01, F + H * 0.55, Z(a) + 0.8, Z(b) - 0.6, Math.max(3, Math.round((b - a) * L / 2.1)), 0.85, 0.46);
  const y = F + H + 0.05; house(g, Math.min(w, 3.2), Z(0.7), Z(0.7) + Math.min(3.4, L * 0.12), 2.15, F - 0.05, look.wh, { top: 0xece7da, roof: 0.2, rakeF: 0.12 }); { const hw = Math.min(w, 3.2) / 2, d = Math.min(3.4, L * 0.12); windows(K, hw + 0.01, F + 1.45, Z(0.7) + 0.2, Z(0.7) + d - 0.2, 2, d * 0.36, 0.75); for (const x of [-0.5, 0.5]) K.box(hw * 0.8, 0.75, 0.05, x * hw, F + 1.45, Z(0.7) + 0.02, GL(c)); }
  if (c % 5 < 3 || look.bar) { const H2 = L * 0.34, z = Z(0.3), m = M(0xb07a45); K.rod([0, F, z], [0, F + H2, z + 0.3], 0.11, m); K.rod([0, y + 0.5, z + 0.2], [0, y + 1.6, Z(0.66)], 0.08, m); for (const s of [-1, 1]) K.rod([s * (B / 2 - 0.1), F, z + 0.9], [0, F + H2 * 0.85, z + 0.2], 0.02, M(0x333333)); K.rod([0, F + H2 * 0.92, z], [0, sheer(1), -half + 0.4], 0.02, M(0x333333)); }
  if (c % 4 === 1) for (const s of [-1, 1]) { const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 14), M(of(PAL.wood, c))); lb.rotation.z = Math.PI / 2; lb.scale.set(1.7, 1, 0.9); lb.position.set(s * (B / 2 + 0.12), F - 0.1, Z(0.42)); g.add(lb); }   // (a leeboard each side)
  for (const s of [-1, 1]) for (const t of [0.25, 0.5, 0.75]) { const k = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.12, 6, 12), M(0x1a1b1d)); k.rotation.y = Math.PI / 2; k.position.set(s * (B / 2 + 0.1), F - 0.45, Z(t)); g.add(k); }
  if (look.bar) { for (const s of [-1, 1]) rail(g, run(s * w * 0.5, Z(0.2), Z(0.66), 9), y, 1.05, M(0xe3c62c), 2, 0.035); for (let i = 0; i < 5; i++) { K.box(1.3, 0.7, 0.8, (i % 2 ? 1 : -1) * 0.7, y + 0.35, Z(0.25) + i * 2.4, M(0x8a6b45)); } K.box(w, 0.1, 6, 0, y + 2.4, Z(0.52), M(0xd8d2c0)); for (const s of [-1, 1]) for (const d of [-2.9, 2.9]) K.rod([s * w * 0.48, y, Z(0.52) + d], [s * w * 0.48, y + 2.4, Z(0.52) + d], 0.05, M(0x8a6b45)); }
  else plants(g, c, y, [[w * 0.25, Z(0.6)], [-w * 0.3, Z(0.52)], [w * 0.1, Z(0.24)]].slice(0, c % 4));
  if (/Peter/.test(o.n || '')) { K.box(0.14, 1.7, 0.14, 0, F + 2.9, Z(0.72), M(0x9a7a4a)); K.box(0.9, 0.14, 0.14, 0, F + 3.2, Z(0.72), M(0x9a7a4a)); }
  return g;
}
function houseboat(o) {
  const c = o.c, L = o.L, B = Math.min(o.B, L * 0.6), half = L / 2, g = new THREE.Group(), K = kit(g), wall = of(PAL.home, c), trim = wall === 0xe9e6dc ? 0x3c4449 : 0xeeece4, F = 0.85, z0 = -half + L * (0.1 + (c % 3) * 0.03), z1 = half - L * 0.07, W = B - 0.8, H = 2.35;
  if (c % 3) { const h = hullOf({ L, B, T: 0.7, uw: 0.86, wlTip: 0.3, wlAft: 0.95, ud: 0.88, dkTip: 0.5, dkPow: 3, dkAft: 0.96, rake: 0.03, stemFace: true, flareP: () => 1 }, () => F, [[() => F - 0.18, of(PAL.hull, c, 4), 2], [() => F, 0x77706a, 1]]); g.add(h.mesh, h.deck(0, () => F - 0.03, 0x8f7a60, 0.995, 0)); }
  else { K.box(B, 1.3, L, 0, F - 0.65, 0, M(0x5b5f60)); K.box(B, 0.08, L, 0, F + 0.02, 0, M(0x8f7a60)); }
  K.box(W, H, z1 - z0, 0, F + H / 2, (z0 + z1) / 2, M(wall)); const arch = c % 4 === 1;
  if (arch) { const q = new THREE.Shape(); q.moveTo(-W / 2 - 0.25, -0.05); q.quadraticCurveTo(0, 1.7, W / 2 + 0.25, -0.05); const e = new THREE.ExtrudeGeometry(q, { depth: z1 - z0 + 0.5, bevelEnabled: false, curveSegments: 14 }), a = new THREE.Mesh(e, M(of([0x79878c, 0x5e6b62, 0x8d9499], c, 3))); a.position.set(0, F + H, z0 - 0.25); g.add(a); } else K.box(W + 0.4, 0.14, z1 - z0 + 0.4, 0, F + H + 0.07, (z0 + z1) / 2, M(trim));
  const n = Math.max(2, Math.round((z1 - z0) / 2.6)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const z = z0 + (z1 - z0) * (i + 0.5) / n, door = (i + c) % 5 === 0; K.box(0.05, door ? 2.0 : 1.15, door ? 0.95 : 1.55, s * (W / 2 + 0.005), F + (door ? 1.05 : 1.4), z, M(trim)); K.box(0.07, door ? 1.85 : 1.0, door ? 0.8 : 1.4, s * (W / 2 + 0.01), F + (door ? 1.05 : 1.4), z, GL(i + c + (s > 0 ? 1 : 0))); }
  for (const s of [-1, 1]) K.box(W * 0.6, 1.7, 0.07, 0, F + 1.15, s < 0 ? z0 - 0.01 : z1 + 0.01, GL(c + s + 1));
  const R = F + H + 0.14;
  if (!arch && c % 5 < 2 && L > 13) { const d = (z1 - z0) * 0.42, zc = z1 - d / 2 - 0.4; K.box(W - 0.9, 2.1, d, 0, R + 1.05, zc, M(c % 2 ? trim : wall)); K.box(W - 0.5, 0.12, d + 0.4, 0, R + 2.15, zc, M(0x6b7276)); windows(K, (W - 0.9) / 2 + 0.01, R + 1.2, zc - d / 2 + 0.3, zc + d / 2 - 0.3, Math.max(1, Math.round(d / 2.2)), 1.4, 1.0); K.box((W - 0.9) * 0.7, 1.6, 0.06, 0, R + 0.95, zc - d / 2 - 0.01, GL(c)); }
  if (!arch) { const m = M(0x4a5054); for (const s of [-1, 1]) rail(g, run(s * (W / 2 - 0.05), z0 + 0.2, z0 + (z1 - z0) * 0.5, 4), R, 0.95, m, 2, 0.025); rail(g, [[-W / 2 + 0.05, z0 + 0.2], [W / 2 - 0.05, z0 + 0.2]], R, 0.95, m, 2, 0.025); plants(g, c, R, [[W * 0.35, z0 + 0.8], [-W * 0.35, z0 + 1.2], [W * 0.3, z0 + 3], [-W * 0.3, z0 + 3.6]].slice(0, 1 + c % 4)); K.box(1.1, 0.5, 0.7, 0, R + 0.4, z0 + 1.8, M(0x8a6b45)); }
  K.can(0.11, 1.1, W * 0.25, R + 0.6, z1 - 1, M(0x2c2f31), 'y');
  return g;
}
function narrow(o) {
  const c = o.c, L = o.L, B = Math.min(2.3, o.B), half = L / 2, g = new THREE.Group(), K = kit(g), F = 0.75, col = of([0x1f3f6a, 0x7a1f22, 0x23513b, 0x2d3236, 0x5a2c56], c), h = hullOf({ L, B, T: 0.5, uw: 0.9, wlTip: 0.08, wlAft: 0.9, ud: 0.91, dkTip: 0.12, dkAft: 0.95, rake: 0.015, stemFace: true, flareP: () => 1 }, u => F + 0.2 * Math.max(0, (u - 0.9) / 0.1), [[u => 3, 0x1b1d20, 3]]);
  g.add(h.mesh, h.deck(0, () => F - 0.03, 0x4c4a46, 0.99, 0)); const a = -half + 1.8, b = half - 1.4; house(g, B - 0.35, a, b, 1.15, F, col, { nF: 14, nA: 14, tumble: 0.12, top: of([0x8a2a26, 0x6b7276, 0x2f4f42], c, 2), roof: 0.03, roofT: 0.06 });
  for (const s of [-1, 1]) K.box(0.03, 0.05, b - a - 0.6, s * (B / 2 - 0.2), F + 0.92, (a + b) / 2, M(0xd9b13a)); const n = Math.max(3, Math.round((b - a) / 2)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const w = K.can(0.2, 0.07, s * (B / 2 - 0.22), F + 0.6, a + (b - a) * (i + 0.5) / n, GL(i + c)); void w; }
  K.can(0.08, 0.7, 0.3, F + 1.5, a + 1.5, M(0x1d1f22), 'y'); plants(g, c, F + 1.2, [[0, a + 3], [0.2, a + 4.4]].slice(0, c % 3));
  return g;
}
function tug(o) {
  const L = o.L, B = o.B, half = L / 2, g = new THREE.Group(), K = kit(g), Z = t => -half + t * L, sheer = u => 1.3 + 1.3 * Math.max(0, (u - 0.4) / 0.6) ** 2 + 0.25 * Math.max(0, (0.25 - u) / 0.25), h = hullOf({ L, B, T: 1.6, uw: 0.62, ud: 0.74, dkTip: 0.16, dkAft: 0.72, stemFace: true, rake: 0.03 }, sheer, [[() => 0.2, 0x7a2520, 2], [u => sheer(u) - 0.2, 0x1d1f22, 4], [u => sheer(u), 0xd9b13a, 1]]);
  g.add(h.mesh, h.deck(0, u => sheer(u) - 0.4, 0x6e5a48, 0.98, 0.04), h.strake(u => sheer(u) - 0.25, 0.13, 0x15161a, 0.01, 0.97, 0.05)); house(g, B * 0.52, Z(0.27), Z(0.68), 2.1, 1.3, 0x8a5f3c, { top: 0xd8d2c0 }); windows(K, B * 0.26 + 0.01, 2.6, Z(0.3), Z(0.66), 5, 0.4, 0.4);
  house(g, B * 0.44, Z(0.29), Z(0.29) + 2.8, 2.0, 3.5, 0xece7da, { nF: 3, top: 0x8a5f3c }); windows(K, B * 0.22 + 0.01, 4.8, Z(0.3), Z(0.29) + 2.7, 2, 0.8, 0.8); for (const x of [-0.6, 0.6]) K.box(0.95, 0.8, 0.06, x, 4.8, Z(0.29) - 0.01, GL(1));
  for (const [y0, y1, col] of [[3.4, 6, of([0xc8a03a, 0xb3302a, 0x20407e], o.c)], [6, 6.7, 0x1d1f22]]) K.can(0.65, y1 - y0, 0, (y0 + y1) / 2, Z(0.55), M(col), 'y'); K.rod([0, 5.5, Z(0.4)], [0, 10, Z(0.42)], 0.09, M(0xb07a45));
  return g;
}
export const MODELS = { belfast, wellington, cuttysark, hinde, tattershall, sunborn, goodhotel, lightship, robin, barge, houseboat, narrow, tug };

// ── one ship baked: her paint in one mesh (its colours in the vertices), her glass in two (lit at night, and not) ──
const PAINT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
export function bake(g) {
  g.updateMatrixWorld(true); const out = new THREE.Group(), B = new Map([[PAINT, { p: [], n: [], c: [] }], [GLASS_LIT, { p: [], n: [] }], [GLASS, { p: [], n: [] }]]);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3(), C = new THREE.Color();
  g.traverse(o => {
    if (!o.isMesh || !o.visible) return;
    const G = o.geometry, P = G.attributes.position, N = G.attributes.normal, ix = G.index, n = ix ? ix.count : P.count, mats = Array.isArray(o.material) ? o.material : null; nm.getNormalMatrix(o.matrixWorld);
    for (const [from, to, m] of mats ? G.groups.map(q => [q.start, Math.min(n, q.start + q.count), mats[q.materialIndex]]) : [[0, n, o.material]]) {
      const VC = m.vertexColors && G.attributes.color, b = B.get(m) || B.get(PAINT);
      for (let i = from; i < to; i++) { const k = ix ? ix.getX(i) : i; v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z); if (b.c) { if (VC) C.fromBufferAttribute(VC, k); else C.copy(m.color); b.c.push(C.r, C.g, C.b); } }
    }
    G.dispose();
  });
  for (const [m, b] of B) if (b.p.length) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); if (b.c) q.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); out.add(new THREE.Mesh(q, m)); }
  return out;
}
export const nightGlass = k => { GLASS_LIT.emissiveIntensity = k; };

// ── a region's: group, update(camera position) (each built when first come near, one a frame), night(k), labels ──
export function makeMoored({ data, wx, wz, heightAt }) {
  const group = new THREE.Group(); group.name = 'moored';
  const S = data.ships.map(s => ({ s, x: wx(s.p[0]), z: wz(s.p[1]), g: null, far: Math.max(1400, s.L * 55) }));
  const named = new Set(['belfast', 'wellington', 'cuttysark', 'tattershall', 'hinde', 'sunborn', 'goodhotel', 'lightship', 'robin']), top = { belfast: 46, cuttysark: 56, wellington: 34, hinde: 32, tattershall: 21, sunborn: 29, goodhotel: 17, lightship: 21, robin: 23 };
  return { group, credit: data.credit, night: nightGlass, count: S.length,
    labels: S.filter(q => named.has(q.s.k) || /Tamesis|Peter/.test(q.s.n || '')).map(q => ({ text: q.s.n, x: q.x, y: top[q.s.k] || 12, z: q.z, far: Math.max(1200, q.s.L * 18) })),
    update(cam) {
      let built = false;
      for (const q of S) {
        const near = Math.hypot(q.x - cam.x, q.z - cam.z, cam.y) < q.far;
        if (near && !q.g && !built) { built = true; q.g = bake(MODELS[q.s.k](q.s)); q.g.position.set(q.x, q.s.k === 'cuttysark' ? Math.max(0, heightAt(q.s.p[0], q.s.p[1])) : 0, q.z); q.g.rotation.y = -q.s.h * DEG; group.add(q.g); }
        if (q.g) q.g.visible = near;
      }
    } };
}
