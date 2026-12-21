// AudioChart — people3d.js (v1306): a person, rounded, in parts (personParts), moved out of platform3d.js so the
// libraries' rooms (interior3d.js, in the boaters' Bird's-eye) can have them without pulling in the stations' layer.
import * as THREE from 'three';

const SKIN = [0xf1c8a8, 0xe0ac86, 0xc68a62, 0x9b6744, 0x6e4a32, 0x4a3224];
const CLOTH = [0x1c1c1e, 0x1c1c1e, 0x2b2f38, 0x3b3d42, 0x24324a, 0x4a5a6e, 0x6b6e72, 0x8b8f94, 0xc9c6bf, 0x7a2a2a, 0x2e4a36, 0xb8945a, 0x5a3a2a, 0xd8d4cc, 0x8a2432, 0x2a4a7a];
const TROUSERS = [0x1c1c1e, 0x23262c, 0x2e3a52, 0x3a4660, 0x4a4a4a, 0x6b5a44, 0x8a8a86];
const pick = a => a[Math.random() * a.length | 0];

// ── a person waiting (v1155, asked of the platforms' people: "can we recursively self improve them?") ──
// Her parts in her own frame: feet at y 0, facing +z, metres; each [geometry, colour]. Rounded (capsules, tapered
// cylinders, an egg of a head), in a few poses (arms down, hands in pockets, looking at her phone, its screen lit),
// a long coat on some, hair long or short, a beanie or a cap, a backpack, a shoulder bag or a roller case. The
// station merges them into its one mesh (put), as it did the boxes they were.
const HAIR = [0x1a1410, 0x1a1410, 0x2a1d14, 0x3a2818, 0x4a3420, 0x6b4a2a, 0x8a6a40, 0x8a8478, 0xb9b2a4];
const BAGS = [0x1c1c1e, 0x24324a, 0x7a2a2a, 0x3b3d42, 0x5a4632, 0x2e4a36];
// (v1164, round 4) o: { sit: on a bench, her hips at its seat; walk: her legs and arms tagged ('L-leg', 'R-leg',
// 'L-arm', 'R-arm') to swing about her hips and shoulders (the returned list's .j: where those joints are); kid; old;
// (v1306, for the library desks) fem, top, hair, skin, shirt: chosen, not drawn; plain: no coat, hood, scarf, hat or bag;
// glasses (frames: 'rect' for heavy black rectangles; cord: a retainer round the neck); collar: a shirt's collar showing at
// the neck of a crewneck sweater; tousle: short hair, fuller on top; trench: a belted trench coat (in top's colour);
// hat: 'trilby'; tache: a thin moustache; legs: trousers' colour; hang: arms up, hanging by her hands (from a beam); desk: a counter's height, her hands on it in front of her }
export function personParts(rnd = Math.random, o = {}) {
  // (v1162, round 2: limbs between real joints, so arms meet the shoulders and the elbows join; a turned torso, waist
  // to chest; a rounded pelvis under the shirt's hem; hair swept back from the brow; eyes, ears, a smaller nose; a
  // collar, and a jacket worn open over a shirt on some)
  let tag = null; const pk = a => a[rnd() * a.length | 0], out = [], add = (g, hex) => out.push([g, hex, tag]);
  const fem = o.fem ?? rnd() < 0.5, h = o.kid ? 1.05 + rnd() * 0.3 : (fem ? 1.6 : 1.7) + rnd() * 0.18 - (o.old ? 0.04 : 0), k = h / 1.75;
  const top = o.top ?? pk(o.kid ? [0xd04a3a, 0x3a7ad0, 0xf2c40f, 0x2e8b57, 0x8a4ab0, 0xe8e6e0] : CLOTH), skin = o.skin ?? pk(SKIN), shoe = pk([0x1a1a1a, 0x1a1a1a, 0x3a2a1c, 0xd8d8d4, 0x5a5a5e]);
  const hairC = o.hair ?? (o.old ? pk([0xb9b2a4, 0xd8d4cc, 0x9a958a, 0xe6e2da]) : pk(HAIR));
  const coat = o.trench || !o.plain && !o.sit && !o.kid && rnd() < (o.old ? 0.6 : 0.35), open = !o.plain && !coat && !o.kid && rnd() < 0.3, shirt = o.shirt ?? pk([0xe8e6e0, 0xd9d4c8, 0x2a2d33, 0x8aa0b8]);
  const skirt = fem && !coat && !o.walk && rnd() < 0.35, hood = !o.plain && !coat && !open && rnd() < 0.18, scarf = !o.plain && !o.kid && rnd() < (coat ? 0.35 : 0.1);
  const legsC = skirt ? pk([0x2a2626, 0x1c1c1e, skin]) : o.legs ?? pk(TROUSERS);   // (under a skirt: her tights, or bare legs)
  const pose = o.hang ? 'hang' : o.desk ? 'desk' : o.walk ? 'down' : o.sit ? pk(['lap', 'lap', 'phone']) : o.old ? pk(['down', 'cane', 'cane']) : o.kid ? pk(['down', 'down', 'pockets']) : pk(['down', 'down', 'pockets', 'phone', 'phone', 'both']);
  const sw = (fem ? 0.175 : 0.2) * (0.95 + rnd() * 0.1) * (o.kid ? 0.82 : 1);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), _q = new THREE.Quaternion(), Y = V(0, 1, 0);
  const limb = (a, b, r, hex, r2 = r) => {   // a capsule from joint a to joint b (tapering to r2 at b)
    const d = b.clone().sub(a), L = d.length(); if (L < 1e-4) return;
    const g = r2 === r ? new THREE.CapsuleGeometry(r, L, 3, 8) : new THREE.CylinderGeometry(r2, r, L, 9);
    g.applyQuaternion(_q.setFromUnitVectors(Y, d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); add(g, hex);
    if (r2 !== r) { const j = new THREE.SphereGeometry(r2, 9, 7); j.translate(b.x, b.y, b.z); add(j, hex); }
  };
  const ball = (r, x, y, z, hex, sx = 1, sy = 1, sz = 1, th = Math.PI, tilt = 0) => { const g = new THREE.SphereGeometry(r, 14, 10, 0, Math.PI * 2, 0, th); g.scale(sx, sy, sz); g.rotateX(tilt); g.translate(x, y, z); add(g, hex); };
  const lathe = (pts, hex, sz = 0.62, y0 = 0) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 14); g.scale(1, 1, sz); g.translate(0, y0, 0); add(g, hex); };
  const hip = o.sit ? 0.48 : 0.9 * k, knee = 0.49 * k, ank = 0.075, sh = hip + 0.54 * k, lx = sw * 0.47, bend = !o.walk && !o.sit && rnd() < 0.4 ? (rnd() < 0.5 ? -1 : 1) : 0;   // (bend: her weight on one leg, the other knee a little forward)
  // her shoes, legs (hip to knee to ankle; sitting, her thighs along the seat) and a rounded pelvis
  for (const s of [-1, 1]) {
    tag = o.walk ? (s < 0 ? 'L-leg' : 'R-leg') : null;
    const kn = o.sit ? V(s * lx * 1.05, hip + 0.02, 0.44 * k) : V(s * lx * 0.95, knee, bend === s ? 0.05 : 0), an = o.sit ? V(s * lx, ank, 0.5 * k) : V(s * lx * 0.9, ank, bend === s ? 0.02 : 0);
    limb(V(s * lx, hip, 0), kn, 0.072 * k, legsC, 0.058 * k); limb(kn, an, 0.056 * k, legsC, 0.045 * k);
    const g = new THREE.CapsuleGeometry(0.047 * Math.max(0.8, k), 0.15 * Math.max(0.75, k), 2, 8); g.rotateX(Math.PI / 2); g.scale(1.1, 0.8, 1); g.translate(an.x, 0.045, an.z + 0.05); add(g, shoe);
  }
  tag = null;
  if (skirt) { const sk = pk([0x2a2d38, 0x6b2a2a, 0x3a4a3a, 0x8a7a5a, 0x1c1c1e]); if (o.sit) { const g = new THREE.CylinderGeometry(sw * 0.95, sw * 0.98, 0.42 * k, 12, 1, true); g.rotateX(Math.PI / 2); g.scale(1, 0.4, 1); g.translate(0, hip + 0.03, 0.2 * k); add(g, sk); } else lathe([[sw * 0.92, 0], [sw * 1.08, -(hip - knee) * 0.6], [sw * 1.16, -(hip - knee) - 0.04]], sk, 0.7, hip + 0.02); }   // her skirt
  ball(sw * 0.78, 0, hip - 0.03, 0, legsC, 1, 0.5, 0.6);   // (under the shirt's hem, not through it)
  // her body: a turned profile, the shirt's hem over her hips, waist, chest, shoulders, to her neck's root
  const T = [[sw * 0.88, -0.1], [sw * 0.88, 0.0], [sw * 0.8, 0.16], [sw * 0.9, 0.3], [sw * 0.98, sh - hip - 0.16], [sw * 0.96, sh - hip - 0.06], [sw * 0.72, sh - hip + 0.01], [sw * 0.3, sh - hip + 0.035]];
  lathe(T, open ? shirt : top, 0.6, hip);
  if (open) { lathe(T.map(([r, y]) => [r * 1.04, y]), top, 0.62, hip); const g = new THREE.BoxGeometry(sw * 0.5, sh - hip - 0.06, 0.02); g.translate(0, (hip + sh) / 2 - 0.02, sw * 0.62 + 0.005); add(g, shirt); }   // (her jacket, open over her shirt)
  if (coat) lathe([[sw * 0.9, 0], [sw * 0.98, -(hip - knee) * 0.5], [sw * 1.05, -(hip - knee) - 0.06]], top, 0.66, hip + 0.02);
  if (o.trench) { const bt = new THREE.TorusGeometry(sw * 0.86, 0.018, 6, 20); bt.rotateX(Math.PI / 2); bt.scale(1, 0.62, 1); bt.translate(0, hip + 0.16, 0); add(bt, 0x6a5232); for (const s of [-1, 1]) { const l = new THREE.BoxGeometry(0.06, 0.24, 0.012); l.rotateZ(s * 0.32); l.translate(s * 0.05, sh - 0.1, sw * 0.6 + 0.01); add(l, top); } }   // its belt, its lapels
  if (hood) ball(0.085, 0, sh + 0.02, -0.075, top, 1.1, 0.75, 0.7);   // her hoodie's hood, down on her back
  if (scarf) { const sc = pk([0xb02a2a, 0x2a5a9a, 0xd8b860, 0x3a6a4a, 0xe0d8c8, 0x5a2a5a]), g = new THREE.TorusGeometry(0.075, 0.03, 6, 14); g.rotateX(Math.PI / 2); g.translate(0, sh + 0.03, 0.01); add(g, sc); limb(V(0.04, sh + 0.02, sw * 0.6), V(0.06, sh - 0.25, sw * 0.62), 0.028, sc); }   // a scarf, an end hanging
  { const g = new THREE.TorusGeometry(0.06, 0.016, 6, 14); g.rotateX(Math.PI / 2); g.translate(0, sh + 0.02, 0.005); add(g, o.collar ?? (open || rnd() < 0.3 ? shirt : top)); }   // her collar
  if (o.collar) for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(0.05, 0.012, 0.045); g.rotateZ(s * 0.5); g.rotateX(-0.5); g.translate(s * 0.032, sh + 0.035, 0.055); add(g, o.collar); }   // (its points, over the sweater's neck)
  for (const s of [-1, 1]) ball(0.05, s * (sw - 0.02), sh - 0.05, 0, top, 1, 1, 0.9);   // her shoulders, rounded
  // her arms, shoulder to elbow to wrist, by her pose
  const arm = (s, kind) => {
    tag = o.walk ? (s < 0 ? 'L-arm' : 'R-arm') : null;
    const S = V(s * (sw - 0.01), sh - 0.06, 0); let E, W;
    if (kind === 'lap') { E = V(s * (sw + 0.02), sh - 0.28 * k, 0.04); W = V(s * sw * 0.55, hip + 0.07, 0.3 * k); limb(S, E, 0.05, top, 0.046); limb(E, W, 0.045, top, 0.038); ball(0.042, W.x, W.y - 0.01, W.z + 0.04, skin, 0.8, 0.6, 1.3); tag = null; return; }   // (her hands in her lap)
    if (kind === 'cane' && s > 0) { E = V(s * (sw + 0.04), sh - 0.3 * k, 0.03); W = V(s * (sw + 0.08), sh - 0.55 * k, 0.12); limb(S, E, 0.05, top, 0.046); limb(E, W, 0.045, top, 0.038); ball(0.042, W.x, W.y - 0.03, W.z, skin, 0.9, 1, 0.9); limb(V(W.x, W.y - 0.02, W.z), V(W.x + 0.04, 0.0, W.z + 0.08), 0.012, 0x3a2a1c); tag = null; return; }   // (her cane)
    if (kind === 'cane') kind = 'down';
    if (kind === 'pockets') { E = V(s * (sw + 0.035), sh - 0.32 * k, -0.03); W = V(s * sw * 0.72, hip + 0.03, 0.07); limb(S, E, 0.05, top, 0.046); limb(E, W, 0.045, top, 0.04); return; }
    if (kind === 'hang') { E = V(s * (sw + 0.05), sh + 0.26 * k, 0.01); W = V(s * sw * 0.85, sh + 0.52 * k, 0.0); limb(S, E, 0.05, top, 0.046); limb(E, W, 0.045, top, 0.038); ball(0.042, W.x, W.y + 0.04, W.z, skin, 0.8, 1.3, 0.7); tag = null; return; }   // (her arms up, her hands round a beam)
    if (kind === 'desk') { E = V(s * (sw + 0.03), sh - 0.27 * k, 0.12); W = V(s * sw * 0.8, o.desk + 0.045, 0.34); limb(S, E, 0.05, top, 0.046); limb(E, W, 0.045, top, 0.038); ball(0.042, W.x, W.y - 0.01, W.z + 0.05, skin, 0.8, 0.55, 1.35); tag = null; return; }   // (her hands on the counter)
    if (kind === 'phone') { E = V(s * (sw + 0.015), sh - 0.3 * k, 0.03); W = V(s * 0.05, sh - 0.33, 0.25); }
    else { E = V(s * (sw + 0.03), sh - 0.3 * k, -0.015); W = V(s * (sw + 0.035), sh - 0.56 * k, 0.025); }
    limb(S, E, 0.05, top, 0.046); limb(E, W, 0.045, top, 0.038);
    ball(0.042, W.x, W.y - 0.045, W.z + 0.01, skin, 0.8, 1.35, 0.6);   // her hand
    if (kind === 'phone' && s > 0) { const ph = new THREE.BoxGeometry(0.07, 0.14, 0.01); ph.rotateX(-0.85); ph.translate(0, W.y + 0.03, W.z + 0.02); add(ph, 0x9fc8ff); }   // (her phone, its screen lit)
  };
  arm(-1, pose === 'both' ? 'phone' : pose === 'phone' ? (o.sit ? 'lap' : 'down') : pose); arm(1, pose === 'both' ? 'phone' : pose); tag = null;
  // her neck and head: an egg, tipped down a little at her phone; eyes, ears, a nose; her hair swept back from her brow
  limb(V(0, sh, 0.005), V(0, sh + 0.075, 0.01), 0.05, skin);
  const look = pose === 'phone' || pose === 'both', hy = sh + 0.17, hz = (look ? 0.03 : 0.012) + (o.old ? 0.03 : 0), tip = look ? 0.3 : 0;
  ball(0.098, 0, hy, hz, skin, 0.84, 1.12, 1.0);
  ball(0.016, 0, hy - 0.012 - tip * 0.02, hz + 0.098, skin, 0.75, 1.2, 0.9);   // her nose
  for (const s of [-1, 1]) { ball(0.011, s * 0.033, hy + 0.018 - tip * 0.03, hz + 0.088, 0x1d1712); ball(0.022, s * 0.083, hy, hz - 0.005, skin, 0.5, 1, 0.8); }   // eyes, ears
  if (o.glasses && o.frames === 'rect') { const F = 0x111111; for (const s of [-1, 1]) { const cx = s * 0.036, cy = hy + 0.016, cz = hz + 0.1, w = 0.044, h2 = 0.03, t = 0.006;
      for (const [bw, bh, dx, dy] of [[w, t, 0, h2 / 2], [w, t * 0.8, 0, -h2 / 2], [t, h2, -w / 2, 0], [t, h2, w / 2, 0]]) { const g = new THREE.BoxGeometry(bw, bh, 0.006); g.translate(cx + dx, cy + dy, cz); add(g, F); }
      limb(V(s * 0.058, hy + 0.024, hz + 0.098), V(s * 0.084, hy + 0.016, hz + 0.0), 0.0035, F); }
    limb(V(-0.014, hy + 0.024, hz + 0.101), V(0.014, hy + 0.024, hz + 0.101), 0.0035, F); }   // heavy black rectangular frames
  else if (o.glasses) { for (const s of [-1, 1]) { const g = new THREE.TorusGeometry(0.019, 0.0035, 6, 14); g.translate(s * 0.034, hy + 0.017, hz + 0.1); add(g, 0x2a2420); } limb(V(-0.016, hy + 0.019, hz + 0.101), V(0.016, hy + 0.019, hz + 0.101), 0.003, 0x2a2420); for (const s of [-1, 1]) limb(V(s * 0.053, hy + 0.019, hz + 0.095), V(s * 0.082, hy + 0.012, hz + 0.0), 0.003, 0x2a2420); }   // her glasses
  if (o.tache) { const g = new THREE.BoxGeometry(0.05, 0.007, 0.012); g.translate(0, hy - 0.038, hz + 0.094); add(g, hairC); }   // a thin moustache
  if (o.cord) for (const s of [-1, 1]) { limb(V(s * 0.084, hy + 0.016, hz), V(s * 0.07, hy - 0.1, hz - 0.03), 0.003, 0x111111); limb(V(s * 0.07, hy - 0.1, hz - 0.03), V(s * 0.03, sh + 0.04, -0.06), 0.003, 0x111111); }   // the glasses' cord, round behind her neck
  const hat = o.plain ? 1 : rnd();
  if (o.hat === 'trilby') { const H = 0x2a2622; ball(0.104, 0, hy + 0.006, hz - 0.018, hairC, 0.89, 1.12, 1.05, Math.PI * 0.56, -0.42); const cr = new THREE.CylinderGeometry(0.085, 0.1, 0.09, 16); cr.scale(0.92, 1, 1.05); cr.translate(0, hy + 0.1, hz - 0.01); add(cr, H); const pinch = new THREE.SphereGeometry(0.085, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); pinch.scale(0.9, 0.35, 1.0); pinch.translate(0, hy + 0.145, hz - 0.01); add(pinch, H);
    const br = new THREE.CylinderGeometry(0.16, 0.16, 0.008, 22); br.scale(0.92, 1, 1.05); br.rotateX(-0.08); br.translate(0, hy + 0.058, hz); add(br, H); const bd = new THREE.CylinderGeometry(0.097, 0.1, 0.02, 16, 1, true); bd.scale(0.92, 1, 1.05); bd.translate(0, hy + 0.072, hz - 0.01); add(bd, 0x111111); }   // a trilby, its band
  else if (hat < 0.12) ball(0.103, 0, hy + 0.012, hz - 0.006, pk([0x1c1c1e, 0x7a2a2a, 0x3a4a6a, 0xb9b2a4, 0x2e4a36]), 0.88, 1.15, 1.03, Math.PI * 0.55);   // a beanie
  else if (hat < 0.2) { ball(0.102, 0, hy + 0.02, hz - 0.005, 0x23262c, 0.88, 1.05, 1.03, Math.PI * 0.5); const b = new THREE.BoxGeometry(0.14, 0.012, 0.09); b.translate(0, hy + 0.035, hz + 0.12); add(b, 0x23262c); }   // a cap
  else {
    if (o.tousle) { ball(0.1, 0, hy + 0.035, hz - 0.01, hairC, 0.92, 0.8, 1.04, Math.PI * 0.42, -0.15); for (let t = 0; t < 9; t++) ball(0.036, (rnd() - 0.5) * 0.12, hy + 0.074 + rnd() * 0.012, hz - 0.03 + (rnd() - 0.45) * 0.11, hairC, 1.3, 0.55, 1.25); }   // (fuller on top, a little wild)
    ball(0.104, 0, hy + 0.006, hz - 0.018, hairC, 0.89, 1.12, 1.05, Math.PI * (fem ? 0.62 : 0.56), -0.42);   // (swept back: the hairline high at her brow, low at her nape)
    if (fem && rnd() < 0.7) limb(V(0, hy - 0.02, hz - 0.07), V(0, hy - 0.2 - rnd() * 0.12, hz - 0.08), 0.072, hairC, 0.06);   // long hair, down her back
  }
  // what she carries
  const bag = o.plain ? 1 : o.walk || o.sit ? rnd() * 0.48 : o.kid ? 0.2 + rnd() : rnd();   // (walking or sitting: a backpack or a shoulder bag at most; a child seldom anything)
  if (bag < 0.3) { const g = new THREE.CapsuleGeometry(0.11, 0.2, 3, 8); g.scale(1.2, 1, 0.6); g.translate(0, sh - 0.28, -sw * 0.62 - 0.07); add(g, pk(BAGS)); for (const s of [-1, 1]) { limb(V(s * sw * 0.5, sh + 0.005, -0.06), V(s * sw * 0.55, sh - 0.08, sw * 0.6), 0.012, 0x1a1a1a); limb(V(s * sw * 0.55, sh - 0.08, sw * 0.6), V(s * sw * 0.9, sh - 0.3, sw * 0.5), 0.012, 0x1a1a1a); } }   // (its straps over her shoulders and down under her arms)   // a backpack, its straps over her shoulders
  else if (bag < 0.48) { const s = rnd() < 0.5 ? -1 : 1, g = new THREE.BoxGeometry(0.07, 0.24, 0.3); g.translate(s * (sw + 0.1), hip - 0.02, 0); add(g, pk(BAGS)); limb(V(-s * sw * 0.6, sh - 0.01, 0.02), V(s * (sw + 0.08), hip + 0.12, 0.02), 0.012, 0x1a1a1a); }   // a shoulder bag, its strap across her
  else if (bag < 0.52) { const g = new THREE.BoxGeometry(0.38, 0.55, 0.22); g.translate(0.42, 0.33, 0.05); add(g, pk([0x1c1c1e, 0x24324a, 0x6b6e72, 0x7a2a2a])); limb(V(0.42, 0.6, 0.05), V(0.42, 0.95, 0.05), 0.012, 0x8b8f94); }   // a roller case at her side
  out.j = { hip, sh, sw, lx, grip: sh + 0.52 * k + 0.07 };
  return out;
}

