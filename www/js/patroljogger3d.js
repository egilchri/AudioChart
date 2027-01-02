// The Quality Patrol's jogger (2026-12-30, asked: "can we have a jogger with a Quality Patrol jersey? Let's make it a male jogger, of about
// 73 years of age, but in reasonable, but not amazing, shape"): grey hair gone thin on top, a bit of a middle, thin legs, an unhurried stride;
// a cream jersey with the orange chequers and the compass, QUALITY PATROL across it, green shorts, orange shoes. Round a loop of real
// sidewalks (data/jog/<region>.json, design/jog/), over the ground as it's drawn. One of the birds, as the drone and the truck are.
import * as THREE from 'three';

const DEG = Math.PI / 180, SPEEDS = [0.75, 1, 1.2, 1.4], CRUISE = 2.4;   // m/s: eleven minutes to the mile
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
export const HIP = 0.9, THIGH = 0.43, SHIN = 0.415, ANK = 0.085, HX = 0.095, SH = 0.475, DUTY = 0.38, BEAT = 1.32;   // (metres; strides a second)

const OUT = 0.72, casts = new Map();
function sculpture(who) {   // his parts, from www/data/people (design/jog/sculpt_man.mjs says how it's laid out)
  if (!casts.has(who)) casts.set(who, fetch(`./data/people/${who}.bin`).then(r => { if (!r.ok) throw new Error(`${who} ${r.status}`); return r.arrayBuffer(); }).then(b => {
    const n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), at = 4 + n, arr = (T, [o, l]) => new T(b, at + o, l), out = {};
    for (const [k, p] of Object.entries(J.parts)) { const g = new THREE.BufferGeometry(), P = arr(Int16Array, p.pos), F = new Float32Array(P.length); for (let i = 0; i < P.length; i++) F[i] = P[i] / 16000; g.setAttribute('position', new THREE.BufferAttribute(F, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(arr(Int8Array, p.nor), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(arr(Uint8Array, p.col), 4, true)); if (p.uv) { const U = arr(Uint16Array, p.uv), V = new Float32Array(U.length); for (let i = 0; i < U.length; i++) V[i] = U[i] / 65535 * 2; g.setAttribute('uv', new THREE.BufferAttribute(V, 2)); }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(arr(Uint8Array, p.si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(arr(Uint8Array, p.sw), 4, true)); g.setIndex(new THREE.BufferAttribute(arr(Uint16Array, p.ix), 1)); out[k] = g; }
    return out; }));
  return casts.get(who);
}
export function joggerModel({ paint = null, who = 'jogger' } = {}) {   // (paint: another shirt, drawn on the same picture; who: 'visitor', in long sleeves and trousers: landing3d.js)
  const g = new THREE.Group(), lit = [], own = [], keep = x => (own.push(x), x);
  const mat = (color, map = null) => { const m = keep(new THREE.MeshLambertMaterial({ color, map, emissive: map ? 0xffffff : color, emissiveMap: map, emissiveIntensity: 0 })); lit.push(m); return m; };
  const add = (geo, m, x = 0, y = 0, z = 0, to = g) => { const o = new THREE.Mesh(keep(geo), m); o.position.set(x, y, z); to.add(o); return o; }, node = (x, y, z, to) => { const o = new THREE.Group(); o.position.set(x, y, z); to.add(o); return o; };
  const dark = mat(0x23282d), cream = mat(0xf6f1e2);
  const ball = (r, x, y, z, m, to, sx = 1, sy = 1, sz = 1) => { const o = add(new THREE.SphereGeometry(r, 20, 14), m, x, y, z, to); o.scale.set(sx, sy, sz); return o; };
  // the jersey: front in the picture's first half, back in its second
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'), tex = keep(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.wrapS = THREE.RepeatWrapping; tex.offset.x = 0.25;
  const draw = icon => {
    if (paint) { paint(x); tex.needsUpdate = true; return; }
    x.fillStyle = '#f6f1e2'; x.fillRect(0, 0, 2048, 1024); x.fillStyle = '#2f5a48'; for (const s of [0, 1024, 2048]) x.fillRect(s - 62, 400, 124, 624);   // (green down each side)
    for (let i = 0; i < 64; i++) { x.fillStyle = '#f0641e'; x.fillRect(i * 32, 760 + i % 2 * 32, 32, 32); } x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [mid, back] of [[512, 0], [1536, 1]]) {
      x.fillStyle = '#24402f'; x.font = `800 ${back ? 158 : 118}px system-ui, sans-serif`; x.fillText('QUALITY', mid, back ? 335 : 455, back ? 600 : 470); x.fillText('PATROL', mid, back ? 490 : 575, back ? 600 : 470);
      if (icon) { const R = back ? 74 : 62, cy = back ? 655 : 325; x.save(); x.beginPath(); x.ellipse(mid, cy, R * 1.12, R, 0, 0, 7); x.clip(); x.drawImage(icon, mid - R * 1.12, cy - R, R * 2.24, R * 2); x.restore(); }
    } tex.needsUpdate = true;
  }; draw(null); if (!paint) { const im = new Image(); im.onload = () => draw(im); im.src = './icons/icon-512.png'; }
  const jersey = mat(0xffffff, tex);
  // the man himself (2027-01-01, "he looks awful, and fake": he was balls and cylinders): bones here, over them the body, clothes and shoes sculpted whole by
  // design/jog/sculpt_man.mjs and bent by them. His left is +x, as he faces +z.
  const bone = (x, y, z, to) => { const o = new THREE.Bone(); o.position.set(x, y, z); to.add(o); return o; };
  const hips = bone(0, HIP, 0, g), chest = bone(0, 0.02, 0, hips), neck = bone(0, 0.49, -0.018, chest), head = bone(0, 0.062, 0.014, neck);
  const arms = [-1, 1].map(s => { const S = bone(s * 0.166, 0.415, -0.022, chest), E = bone(0, -0.285, 0, S); return { S, E, H: bone(0, -0.245, 0, E), s }; });
  const legs = [-1, 1].map(s => { const L = bone(s * HX, -0.02, 0, hips), K = bone(0, -THIGH, 0, L); return { L, K, A: bone(0, -SHIN, 0, K), s }; });
  for (const { S, s } of arms) S.rotation.z = s * OUT; g.updateMatrixWorld(true);   // (as he was sculpted: his arms out from his sides)
  const sk = keep(new THREE.Skeleton([hips, chest, neck, head, ...arms.flatMap(a => [a.S, a.E, a.H]), ...legs.flatMap(l => [l.L, l.K, l.A])])); for (const { S } of arms) S.rotation.z = 0;
  const flesh = [['head', mat(0xffffff)], ['arms', mat(0xffffff)], ['legs', mat(0xffffff)], ['shirt', jersey], ['pants', mat(0xffffff)], ['shoes', mat(0xffffff)]], glow = { head: 0xc89878, arms: 0xc89878, legs: 0xc89878, pants: who === 'jogger' ? 0x2f5a48 : 0xa58d66, shoes: 0xa05028 };
  let asked = null; const load = () => asked ||= sculpture(who).then(parts => { for (const [k, m] of flesh) if (parts[k]) { m.vertexColors = true; if (glow[k]) m.emissive.set(glow[k]); m.needsUpdate = true; const o = new THREE.SkinnedMesh(parts[k], m); o.frustumCulled = false; o.castShadow = true; g.add(o); o.bind(sk, new THREE.Matrix4()); } }).catch(err => console.warn('[jogger] his body', err));
  {   // his eyes, grey-blue, behind the lids; and a watch on his left wrist
    const k = document.createElement('canvas'); k.width = 512; k.height = 256; const y = k.getContext('2d'); y.fillStyle = '#e4ddd2'; y.fillRect(0, 0, 512, 256); const disc = (r, c) => { y.fillStyle = c; y.beginPath(); y.ellipse(128, 128, r, r, 0, 0, 7); y.fill(); };
    disc(42, '#4c5a63'); disc(38, '#7d919c'); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; y.strokeStyle = i % 2 ? 'rgba(190,205,210,.6)' : 'rgba(60,76,88,.6)'; y.beginPath(); y.moveTo(128 + 18 * Math.cos(a), 128 + 18 * Math.sin(a)); y.lineTo(128 + 37 * Math.cos(a), 128 + 37 * Math.sin(a)); y.stroke(); } disc(17, '#14161a'); y.fillStyle = '#fff'; y.beginPath(); y.arc(138, 116, 5, 0, 7); y.fill();
    const t = keep(new THREE.CanvasTexture(k)); t.colorSpace = THREE.SRGBColorSpace; const em = mat(0xd8d8d8, t); for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.0121, 24, 18), em, s * 0.0315, 0.1275, 0.0795, head).rotation.y = -s * 0.03;
    add(new THREE.CylinderGeometry(0.0285, 0.0295, 0.02, 24, 1, true), dark, 0, -0.208, 0.0005, arms[1].E).scale.x = 0.94; add(new THREE.CylinderGeometry(0.0155, 0.0165, 0.009, 24).rotateZ(Math.PI / 2), dark, 0.0295, -0.208, 0, arms[1].E); }
  { const cap = node(0, 0.151, -0.004, head), navy = mat(0x22395a), under = mat(0x2c4a6e), CX = 0.0905, CZ = 0.112, prof = new THREE.SplineCurve([[1, -0.01], [1.002, 0.012], [0.975, 0.034], [0.895, 0.054], [0.735, 0.072], [0.5, 0.0845], [0.25, 0.0905], [0.001, 0.092]].map(q => new THREE.Vector2(...q)));
    cap.rotation.x = -0.17;   // (v1398, "doesn't sit correctly": down over the back of his head to just above the ears, not level on top of it)
    add(new THREE.LatheGeometry(prof.getSpacedPoints(22), 40), navy, 0, 0, 0, cap).scale.set(CX, 1, CZ); ball(0.0075, 0, 0.092, 0, cream, cap, 1, 0.5, 1);
    const n = 24, m = 6, P = [], I = []; for (const low of [0, 1]) for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const q = i / n * 2 - 1, a = q * 1.2, t = j / m, e = t * Math.max(0, 1 - q * q) ** 0.55, X = CX * Math.sin(a) * (0.99 + 0.05 * e);
      P.push(X, 0.001 - 0.029 * e - 3.2 * X * X * e - low * 0.0035, CZ * 0.99 * Math.cos(a) + 0.07 * e); }   // (the bill, bent down at its sides and running out into the crown)
    const at = (l, i, j) => (l * (n + 1) + i) * (m + 1) + j; for (let i = 0; i < n; i++) { for (let j = 0; j < m; j++) { const [a, b, c2, d] = [at(0, i, j), at(0, i, j + 1), at(0, i + 1, j), at(0, i + 1, j + 1)], o = (n + 1) * (m + 1); I.push(a, b, c2, b, d, c2, a + o, c2 + o, b + o, b + o, c2 + o, d + o); } const e = at(0, i, m), f = at(0, i + 1, m), o = (n + 1) * (m + 1); I.push(e, e + o, f, e + o, f + o, f); }
    const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); B.setIndex(I); B.computeVertexNormals(); add(B, under, 0, 0, 0, cap);
    const k = document.createElement('canvas'); k.width = 768; k.height = 512; const y = k.getContext('2d'); y.fillStyle = '#22395a'; y.fillRect(0, 0, 768, 512); y.fillStyle = '#ecd9a8'; y.strokeStyle = '#f6f1e2'; y.lineWidth = 12; y.beginPath(); y.roundRect(16, 16, 736, 480, 70); y.fill(); y.stroke();
    y.fillStyle = '#6b4a2c'; y.fillRect(371, 300, 26, 48); y.fillStyle = '#1f5b36'; for (let i = 0; i < 5; i++) { const w = 46 + i * 27, t = 46 + i * 48; y.beginPath(); y.moveTo(384, t - 10); y.lineTo(384 + w, t + 74); y.lineTo(384, t + 58); y.lineTo(384 - w, t + 74); y.fill(); }
    y.fillStyle = '#1f4e9c'; y.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 23 : 60, a = i * Math.PI / 5; y.lineTo(158 + r * Math.sin(a), 138 - r * Math.cos(a)); } y.fill();
    y.fillStyle = '#22395a'; y.font = '800 128px system-ui, sans-serif'; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText('MAINE', 384, 420, 560);
    const fine = prof.getPoints(300), face = Array.from({ length: 14 }, (_, i) => { const h = 0.01 + i / 13 * 0.054, q = fine.find(v => v.y >= h); return new THREE.Vector2(q.x, h); });   // (even steps up the front, so the picture isn't stretched)
    const logo = keep(new THREE.CanvasTexture(k)); logo.colorSpace = THREE.SRGBColorSpace; logo.anisotropy = 8; add(new THREE.LatheGeometry(face, 16, -0.43, 0.86), mat(0xffffff, logo), 0, 0, 0, cap).scale.set(CX * 1.014, 1.004, CZ * 1.014); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { group: g, hips, chest, neck, head, arms, legs, lit, load, dispose() { for (const o of own) o.dispose(); } };
}

// where a foot is through one stride (its ankle fore and aft in strides, and up, metres; its toe's drop), down on the ground from 0 to DUTY
const SWING = [[0, -0.5, 0.075, 42], [0.16, -0.62, 0.27, 62], [0.38, -0.32, 0.4, 48], [0.6, 0.12, 0.31, 12], [0.82, 0.5, 0.13, -12], [1, 0.5, 0, -8]];
export function footAt(ph) {   // ph 0..1; fore/aft in units of the ground covered while it's down
  if (ph < DUTY) { const k = ph / DUTY; return [0.5 - k, 0.075 * ease((k - 0.62) / 0.38), k < 0.14 ? -8 * (1 - k / 0.14) : 42 * ease((k - 0.6) / 0.4)]; }
  const t = (ph - DUTY) / (1 - DUTY); let i = 0; while (i < SWING.length - 2 && t > SWING[i + 1][0]) i++;
  const a = SWING[Math.max(0, i - 1)], b = SWING[i], c = SWING[i + 1], d = SWING[Math.min(SWING.length - 1, i + 2)], k = (t - b[0]) / (c[0] - b[0]), h = c[0] - b[0];
  return [1, 2, 3].map(j => { const m0 = (c[j] - a[j]) / (c[0] - a[0] || 1) * h, m1 = (d[j] - b[j]) / (d[0] - b[0] || 1) * h; return b[j] * (2 * k ** 3 - 3 * k * k + 1) + m0 * (k ** 3 - 2 * k * k + k) + c[j] * (3 * k * k - 2 * k ** 3) + m1 * (k ** 3 - k * k); });
}

// phase (strides), v (m/s), still (0 running … 1 standing, hands on his hips), t (seconds), look (degrees to his right)
export function poseJogger(M, { ph, v, still, t, look = 0, puff = 0 }) {
  const run = 1 - still, travel = v / BEAT * DUTY * run, sw = Math.sin(ph * 2 * Math.PI), k = 0.55 + 0.45 * clamp(v / CRUISE, 0, 1.2), breath = Math.sin(t * (1.9 + 1.6 * puff)) * (0.4 + 0.6 * puff);
  // lowest as each foot takes his weight, highest between them
  const bob = Math.cos((ph - DUTY * 0.42) * 4 * Math.PI), y = mix(HIP - 0.047 - 0.026 * k * bob, HIP + 0.028, still); M.hips.position.y = y; M.hips.position.x = 0.012 * sw * run + 0.02 * still * Math.sin(t * 0.23); M.hips.rotation.set(0.03 * run, 0.07 * Math.cos(ph * 2 * Math.PI) * run, 0.022 * sw * run);
  M.chest.rotation.set((0.095 * run + 0.05 * still) + breath * 0.01 * still, -0.17 * Math.cos(ph * 2 * Math.PI) * run * k, -0.02 * sw * run); M.chest.scale.set(1 + 0.008 * breath * still, 1, 1 + 0.03 * breath * still);
  M.neck.rotation.set(-0.06 * run + 0.03 * still, 0.1 * Math.cos(ph * 2 * Math.PI) * run * k - look * 0.45 * DEG, 0); M.head.rotation.set(-0.02 + 0.03 * bob * run, -look * 0.5 * DEG, 0);
  for (const { L, K, A, s } of M.legs) {
    let [f, h, toe] = footAt(((ph + (s > 0 ? 0.5 : 0)) % 1 + 1) % 1); const wide = mix(0.012, 0.045, still); f = f * travel + 0.035 * run; h *= run * mix(0.62, 1, clamp(v / CRUISE, 0, 1)); toe *= run * mix(0.5, 1, clamp(v / CRUISE, 0, 1)); if (still) f += (s > 0 ? 0.05 : -0.03) * still;
    // two bones to where the ankle must be: from the hip's joint, the knee forward
    const lift = Math.sin(Math.max(0, toe) * DEG) * 0.03, dy = y - 0.02 - (ANK + h + lift), D = clamp(Math.hypot(f, dy), 0.3, THIGH + SHIN - 0.0015), aim = Math.atan2(f, dy), a = Math.acos(clamp((THIGH ** 2 + D * D - SHIN ** 2) / (2 * THIGH * D), -1, 1)), b = Math.PI - Math.acos(clamp((THIGH ** 2 + SHIN ** 2 - D * D) / (2 * THIGH * SHIN), -1, 1));
    L.rotation.set(-(aim + a), s * 0.09 * still, s * wide); K.rotation.x = b; A.rotation.set(toe * DEG + (aim + a) - b, s * 0.12, -s * wide);
  }
  for (const { S, E, H, s } of M.arms) {   // an arm goes with the other side's leg
    const q = (s > 0 ? 1 : -1) * Math.cos((ph - 0.02) * 2 * Math.PI) * k, fwd = -0.16 + 0.52 * q;
    S.rotation.set(mix(-fwd, 0.42, still), mix(-s * 0.18, 0, still), mix(s * 0.17, s * 0.72, still)); E.rotation.set(mix(-1.62 - 0.22 * q, -0.62, still), 0, mix(-s * 0.32, -s * 1.5, still)); H.rotation.set(mix(-0.1, 0.5, still), 0, 0);
  }
}

export async function makeJogger({ region, scene, wx, wz, roadY, turn, traffic, eye }) {
  const res = await fetch(`./data/jog/${region}.json`); if (!res.ok) throw new Error(`jogger ${res.status}`); const J = await res.json();
  const P = J.pts.map(([lon, lat]) => [wx(lon), wz(lat)]), n = P.length, step = J.step, len = n * step, round = s => (s % len + len) % len, mod = i => (i % n + n) % n, on = new Uint8Array(n); J.walk.forEach(([i, k], j) => on.fill(k, i, J.walk[j + 1]?.[0] ?? n));
  const G = new Float32Array(n), survey = i => { i = mod(i); G[i] = roadY(P[i][0], P[i][1]) + (on[i] ? 0.15 : 0) + (J.up?.[i] || 0) / 100; };   // (15 cm up on the kerb; `up`: what the pavement as drawn is off that, in cm: design/jog/footing.mjs)
  const at = s => { const q = round(s) / step, k = Math.floor(q), f = q - k, a = P[mod(k)], b = P[mod(k + 1)]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }, groundAt = s => { const q = round(s) / step, k = Math.floor(q); return mix(G[mod(k)], G[mod(k + 1)], ease((q - k - 0.2) / 0.6)); };
  const M = joggerModel(), group = new THREE.Group(), turned = new THREE.Group(); group.name = 'Quality Patrol jogger'; turned.rotation.y = Math.PI; turned.add(M.group); group.add(turned); scene.add(group);
  const F = { s: 0, dir: 1, v: 0, w: 0, az: 0, y: 0, up: 0, lift: 0, want: 0, roll: 0, pitch: 0, speed: 1, pace: CRUISE, x: 0, z: 0, lo: 0, hi: len, shown: true, hold: false, face: null };
  const C = { name: J.name, open: true, land: true, step, len, lo: 0, hi: len, P, bridges: [], sights: J.stops.map(p => ({ ...p, x: wx(p.at[0]), z: wz(p.at[1]), s: (p.s0 + p.s1) / 2, y: 0 })) };
  const heading = s => { const [ax, az] = at(s + 1.6), [bx, bz] = at(s - 0.8); return (Math.atan2(ax - bx, -(az - bz)) / DEG + 360) % 360; };
  let t = 0, inside = false, ph = 0, still = 0, look = 0, glance = 0, next = 2, puff = 0.4, wait = 0, laps = 0;
  const put = () => { [F.x, F.z] = at(F.s); group.position.set(F.x, F.y, F.z); group.rotation.set(0, -F.az * DEG, 0); };
  const go = s => { F.s = round(s); const k = Math.round(F.s / step); for (let i = -6; i <= 30; i++) survey(k + i); F.v = CRUISE * 0.8; still = 0; wait = 0; F.y = groundAt(F.s); F.az = heading(F.s); put(); };
  // at a kerb, for a car that would be on the crossing as he is
  const blocked = () => { const k = Math.floor(F.s / step); if (!on[mod(k)]) return false; let i = 1; while (i < 5 && on[mod(k + i)]) i++; if (i >= 5 || J.cross && !J.cross.some(c => Math.abs(mod(k + i) - c) < 2)) return false; let j = i; while (j < i + 18 && !on[mod(k + j)]) j++; const [x, z] = P[mod(k + Math.round((i + j) / 2))]; return !!traffic?.(x, z, Math.max(3.2, (j - i) * step / 2 + 0.8), (j - i) / CRUISE + 1.5); };
  for (let i = 0; i < n; i++) survey(i); go(0);
  const A = {
    drone: true, runner: true, big: 60, far: 4.6, near: 2, group, F, C, body: M.group, label: '🏃 Quality Patrol jogger', name: 'Quality Patrol jogger', get seated() { return inside; }, get base() { return F.y; },
    lit: k => { for (const m of M.lit) m.emissiveIntensity = 0.2 * Math.min(1, k); }, seat(on) { inside = on; M.group.visible = !on; }, eye: v => { const a = F.az * DEG; return v.set(F.x + Math.sin(a) * 0.12, F.y + M.hips.position.y * 0.7 + 0.93, F.z - Math.cos(a) * 0.12); },
    hover(on) { F.hold = on; }, range() {}, about() {}, go,
    update(dt, k = {}) {
      dt = Math.min(dt, 0.1); t += dt; for (let i = 0; i < 3; i++) survey(laps++); { const q = Math.round(F.s / step); for (let i = -2; i <= 6; i++) survey(q + i); }
      F.pace = CRUISE * SPEEDS[F.speed = Math.min(F.speed, SPEEDS.length - 1)]; const kerb = !F.hold && wait < 14 && blocked(); wait = kerb ? wait + dt : F.v > 1 ? 0 : wait; F.wait = kerb; { const q = Math.floor(F.s / step); F.road = !on[mod(q)] || (!kerb && !on[mod(q + 2)]); }
      const top = F.hold || kerb ? 0 : F.pace * (k.fast ? 1.3 : 1); F.v = Math.max(0, F.v + clamp(top - F.v, -2.6 * dt, 1.3 * dt)); F.s = round(F.s + F.v * dt); ph = (ph + dt * BEAT * (0.86 + 0.14 * F.v / CRUISE)) % 1;
      still = clamp(still + (F.hold && F.v < 0.5 ? 1.5 : -2.4) * dt, 0, 1); puff = clamp(puff + (F.hold ? -0.05 : 0.03) * dt, 0.15, 1); const a0 = F.az; F.az = (F.az + turn(F.az, heading(F.s)) * Math.min(1, dt * 5) + 360) % 360; F.w = turn(a0, F.az) / Math.max(dt, 1e-3);
      if ((next -= dt) < 0) { next = 2 + Math.random() * 4; const q = A.patrol.stop; glance = Math.random() < 0.45 ? 0 : q && Math.random() < 0.6 ? clamp(turn(F.az, (Math.atan2(q.x - F.x, -(q.z - F.z)) / DEG + 360) % 360), -62, 62) : (Math.random() - 0.5) * 90; } look += (glance - look) * Math.min(1, dt * 3.2);
      F.y += (groundAt(F.s) - F.y) * Math.min(1, dt * 14); put(); turned.rotation.z = -clamp(F.w * F.v * 0.0011, -0.07, 0.07); const off = Math.hypot(F.x - eye.x, F.y - eye.y, F.z - eye.z); if (off < 900) M.load(); if (F.shown && off < 900) poseJogger(M, { ph, v: Math.max(F.v, 0.001), still: ease(still), t, look, puff }); group.visible = F.shown && off < 5000;
    },
  };
  const S = C.sights; A.patrol = { cruise: 1, stop: null, said: null, free: false, places: S, fresh: null, step() { return (A.patrol.stop = S.find(p => F.s >= p.s0 && F.s <= p.s1) || null); }, skip() {},
    next: () => S.filter(p => p !== A.patrol.stop).map(p => ({ p, d: round(p.s0 - F.s) })).sort((a, b) => a.d - b.d)[0]?.p,
    jump(to = A.patrol.next()) { F.hold = false; A.patrol.said = null; go(to.s0 + 1); A.patrol.step(); }, text: p => `${p.name}: ${p.what}`, voice: p => `${p.name}. ${p.what[0].toUpperCase()}${p.what.slice(1)}.` };
  A.reach = az => { if (!J.back) return 99; const i = mod(Math.round(F.s / step)), d = (((az + 180) % 360 + 360) % 360) / 15, a = Math.floor(d), q = (k, j) => parseInt(J.back[mod(i + k) * 24 + j % 24], 36) * 0.2; let m = 99; for (const k of [-1, 0, 1, 2]) for (const j of [a, a + 1]) m = Math.min(m, q(k, j)); return m >= 6.8 ? 99 : Math.max(1.3, m - 0.25); };   // (how far back along that bearing before a wall)
  A.patrol.step(); return A;
}
