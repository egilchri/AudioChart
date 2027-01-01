// A show for the Exeter campus (2027-01-01, asked: "a demo where we fly in, in a helicopter, from way up high and land in the quad
// between Phillips Hall and Langdell. Stick the landing, and have an old guy ... wearing a cap with the Maine logo, get out and walk
// around"). Where it goes is data/landing/<region>.json: metres east and north of its origin, and up from the quad. The helicopter is the
// Birdseye one's cabin (birdheli3d.js) in a shell with real windows and a door on a hinge; the man has the jogger's head and cap
// (patroljogger3d.js), in a checked shirt and long trousers, and a walker's stride. To bay3d.js it's one more of its birds (`show`), that
// keeps its own camera: F.lookAz, F.lookPitch, F.far round F.x, F.y, F.z.
import * as THREE from 'three';
import { makeHeli } from './heli3d.js';
import { gather, shell, cabin, panel, EYE, NOSE, BOW, ROOF, MID, BACK, SILL, DOOR, RAIL } from './birdheli3d.js';
import { joggerModel, HIP, THIGH, SHIN, ANK, HX } from './patroljogger3d.js';

const DEG = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
const SPEEDS = [0.5, 1, 1.5, 2, 3], FEET = 1.58, TOP = 65, BRAKE = 1.4, PACE = 0.95, STRIDE = 1.05, DUTY = 0.62;   // (FEET: her skids under her middle)
const DOOR_AT = 5.3, OUT_AT = 7.4, OUT = 5.4, SPIN = 13;   // seconds after she's down: the door, the man, how long he takes, her rotor stopping

// ── the helicopter ──
function landingHeli() {
  const base = makeHeli(), group = new THREE.Group(), lit = [], RED = 0xc8202a, CREAM = 0xf4f2ec, pi = Math.PI;
  for (const o of base.group.children.slice(0, 3)) o.visible = false; for (const o of base.group.children) if (Math.abs(Math.abs(o.position.x) - 1.305) < 0.01) o.visible = false;   // (her solid cabin, and the logos on it)
  for (const o of base.group.children) if (Math.abs(Math.abs(o.position.x) - 0.47) < 0.01) { o.position.z = 4.78; o.scale.setScalar(0.94); }   // (her name, clear of the cabin)
  group.add(base.group); base.group.traverse(o => { if (o.material?.emissive) lit.push(o.material); });
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), glass = new THREE.MeshPhongMaterial({ color: 0x9cc0d4, transparent: true, opacity: 0.24, specular: 0xffffff, shininess: 90, side: THREE.DoubleSide, depthWrite: false });
  const room = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xfff2e0, emissiveIntensity: 0.34 }); for (const m of [room, paint]) m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= diffuseColor.rgb;'); };
  paint.emissive.set(0xffffff); paint.emissiveIntensity = 0;
  const K = 1.018, G = gather(), W = gather(), D = gather(), DW = gather(), both = [0, 1];
  // her skin: the belly cream, the rest red, her windows left open; closed behind the back seats
  G.skin(NOSE, BACK, -90, -64, CREAM, K); G.skin(NOSE, -2.36, -64, SILL, RED, K); G.skin(-2.36, -1.5, -28, SILL, RED, K); G.skin(-1.5, BOW, -64, -40, CREAM, K); G.skin(-1.5, BOW, -40, SILL, RED, K);
  for (const [z0, z1, s] of [[BOW, BACK, [0]], [MID, BACK, [1]]]) { G.skin(z0, z1, -64, -40, CREAM, K, s); G.skin(z0, z1, -40, DOOR, RED, K, s); }
  G.skin(ROOF, BACK, RAIL, 90, RED, K); G.skin(BOW, ROOF, RAIL, 60, RED, K); G.skin(BOW, ROOF, 82, 90, RED, K); G.skin(BACK, 3.17, -40, 90, RED, K); G.skin(BACK, 3.17, -90, -40, CREAM, K);
  const bar = (z0, z1, a0, a1, s = both, to = G) => to.skin(z0, z1, a0, a1, RED, K * 1.004, s);
  bar(BOW - 0.05, BOW + 0.05, SILL, 90); bar(MID - 0.05, MID + 0.05, DOOR, RAIL); bar(BACK - 0.08, BACK, DOOR, RAIL); bar(NOSE, BOW, 88, 90); bar(BOW, BACK, RAIL - 3, RAIL + 1);
  W.skin(NOSE, BOW, SILL, 88, 0xffffff, K); W.skin(-2.36, -1.5, -64, -28, 0xffffff, K); W.skin(BOW, ROOF, 60, 82, 0xffffff, K); W.skin(BOW, BACK, DOOR, RAIL, 0xffffff, K, [0]); W.skin(MID, BACK, DOOR, RAIL, 0xffffff, K, [1]);
  // the step on her skid, and his door: front left, hinged at its front edge
  for (const s of [-1, 1]) { G.pad(0.26, 0.035, 0.46, s * 1.12, 0.4 - FEET, -0.42, 0x2a2e33, 0.3); G.rod(new THREE.Vector3(s * 1.05, 0.4 - FEET, -0.42), new THREE.Vector3(s * 0.8, -0.72, -0.42), 0.025, 0x22262a); }
  const z0 = BOW + 0.06, z1 = MID - 0.06, L = [1]; D.skin(z0, z1, -62, -40, CREAM, K * 1.002, L); D.skin(z0, z1, -40, DOOR, RED, K * 1.002, L); D.skin(z0, z1, -62, DOOR, 0xd6d3ca, 0.985, L); for (const [a, b] of [[z0, z0 + 0.07], [z1 - 0.07, z1]]) D.skin(a, b, DOOR, RAIL - 2, RED, K * 1.002, L); D.skin(z0, z1, RAIL - 7, RAIL - 2, RED, K * 1.002, L);
  D.pad(0.09, 0.07, 0.42, -1.09, -0.24, -0.45, 0x59616a, 0.4); D.pad(0.03, 0.03, 0.16, -1.225, -0.16, 0.08, 0xd8dcde, 0.5); DW.skin(z0, z1, DOOR, RAIL - 2, 0xffffff, K, L);
  const body = new THREE.Mesh(G.geo(), paint), inner = new THREE.Mesh(cabin(true), room), win = new THREE.Mesh(W.geo(), glass); win.renderOrder = 5; const shellG = new THREE.Group(); shellG.add(body, win); group.add(shellG, inner);
  const hinge = shell(z0, 180, K), door = new THREE.Group(); door.position.copy(hinge); for (const [g, m] of [[D, paint], [DW, glass]]) { const o = new THREE.Mesh(g.geo().translate(-hinge.x, -hinge.y, -hinge.z), m); if (m === glass) o.renderOrder = 5; door.add(o); } group.add(door);
  // the logo, laid on the curve of her sides behind the windows
  const icon = new THREE.TextureLoader().load('./icons/icon-512.png'); icon.colorSpace = THREE.SRGBColorSpace; icon.anisotropy = 8;
  const patch = (R, k, m, s) => { const P = [], U = [], I = [], n = 10, c = 36, at = (u, v) => { const z = 1.9 - s * u * R * -1, y = 0.1 + v * R, p = Math.sqrt(Math.max(0, 1 - ((z - 0.6) / 2.6) ** 2)) * k, q = clamp((y + 0.05) / ((y > -0.05 ? 1.1 : 0.84) * p), -1, 1), sn = Math.abs(q) ** 1.25; return [s * 1.17 * p * Math.sqrt(Math.max(0, 1 - sn * sn)) ** 0.8, y, z]; };
    for (let i = 0; i <= n; i++) for (let j = 0; j <= c; j++) { const r = i / n, a = j / c * 2 * pi, u = r * Math.cos(a), v = r * Math.sin(a); P.push(...at(-u, v)); U.push(0.5 + u / 2, 0.5 + v / 2); }
    for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) { const a = i * (c + 1) + j, b = a + c + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); shellG.add(new THREE.Mesh(g, m)); };
  const ring = new THREE.MeshLambertMaterial({ color: CREAM, side: THREE.DoubleSide }), logo = new THREE.MeshLambertMaterial({ map: icon, side: THREE.DoubleSide }); for (const s of [-1, 1]) { patch(0.56, K + 0.008, ring, s); patch(0.5, K + 0.014, logo, s); } lit.push(ring);
  const lamp = (c, x, y, z, r = 0.07) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); group.add(m); return m; }; lamp(0xff3a30, -1.2, -0.1, 0.45); lamp(0x37e06a, 1.2, -0.1, 0.45); lamp(0xffffff, 0, 1.0, 7.38); const beacon = lamp(0xff2a20, 0, -0.98, 0.3, 0.1);
  const pan = panel(); group.add(pan.mesh); const disc = base.rotor.children.at(-1);
  return { group, door, shellG, base, rotor: base.rotor, tail: base.tail, disc, beacon, pan, night(k) { room.emissiveIntensity = 0.34 - 0.1 * k; paint.emissiveIntensity = 0.3 * k; for (const m of lit) { m.emissive.copy(m.color); m.emissiveIntensity = 0.25 * k; } } };
}

// ── the man ── a red checked shirt, tan trousers, brown shoes, and the cap
function visitor() {
  const check = x => { const S = 64; x.fillStyle = '#a8282c'; x.fillRect(0, 0, 2048, 1024); x.fillStyle = 'rgba(24,18,20,0.56)'; for (let i = 0; i < 2048 / S; i += 2) x.fillRect(i * S, 0, S, 1024); for (let j = 0; j < 1024 / S; j += 2) x.fillRect(0, j * S, 2048, S);
    x.fillStyle = 'rgba(0,0,0,0.28)'; x.fillRect(494, 0, 36, 1024); x.fillStyle = '#e9e0cc'; for (let y = 210; y < 1000; y += 128) { x.beginPath(); x.arc(512, y, 8, 0, 7); x.fill(); } x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 4; for (const s of [-1, 1]) x.strokeRect(512 + s * 150 - 62, 360, 124, 130); };   // (front in the first half: buttons, two pockets)
  const M = joggerModel({ paint: check }), { mat, ball, limb, shorts, trim, add } = M.parts; shorts.color.set(0xa58d66); shorts.emissive.set(0xa58d66); trim.color.set(0x5b3b25); trim.emissive.set(0x5b3b25);
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#a8282c'; x.fillRect(0, 0, 256, 256); x.fillStyle = 'rgba(24,18,20,0.56)'; x.fillRect(0, 0, 128, 256); x.fillRect(0, 0, 256, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); t.anisotropy = 8; const sleeve = mat(0xffffff, t);
  for (const { S, E } of M.arms) { ball(0.063, 0, 0, 0, sleeve, S); limb([[0, 0.063], [0.06, 0.066], [0.2, 0.066], [0.285, 0.054]], sleeve, S); ball(0.053, 0, 0, 0, sleeve, E); limb([[0, 0.053], [0.1, 0.05], [0.2, 0.041], [0.222, 0.042], [0.224, 0.03]], sleeve, E); }
  for (const { L, K } of M.legs) { limb([[0.0, 0.05], [0.03, 0.068], [0.09, 0.085], [0.17, 0.097], [0.28, 0.096], [0.36, 0.085], [THIGH, 0.073]], shorts, L); ball(0.0735, 0, 0, 0, shorts, K); limb([[0, 0.073], [0.1, 0.07], [0.22, 0.065], [SHIN - 0.022, 0.069], [SHIN - 0.02, 0.05]], shorts, K); }
  limb([[-0.07, 0.17], [-0.02, 0.196], [0.03, 0.2], [0.072, 0.202], [0.073, 0.17]], sleeve, M.hips, 0.7).position.z = 0.01;   // (his shirt tail, out)
  for (const s of [-1, 1]) { const o = add(new THREE.BoxGeometry(0.075, 0.012, 0.05), sleeve, s * 0.04, 0.502, 0.035, M.chest); o.rotation.set(0.75, s * 0.3, -s * 0.45); }   // (his collar)
  return M;
}
// him at any moment: hips so high, leaning, looking, a foot's ankle { f ahead, l to his left, u up, toe down }, and his arms
const _v = new THREE.Vector3(), _e1 = new THREE.Vector3(), _p = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
function pose(M, { hip, sway = 0, lean = 0, twist = 0, look = 0, nod = 0, feet, pole = 0, arms, breath = 0 }) {
  M.hips.position.set(sway, hip, 0); M.hips.rotation.set(lean * 0.25, twist, 0); M.chest.rotation.set(lean * 0.75, -twist * 2, 0); M.chest.scale.set(1 + 0.006 * breath, 1, 1 + 0.02 * breath);
  M.neck.rotation.set(nod * 0.4 - lean * 0.5, twist - look * 0.45 * DEG, 0); M.head.rotation.set(nod * 0.6 - lean * 0.2, -look * 0.5 * DEG, 0);
  _q.setFromEuler(M.hips.rotation); const Qi = _q.clone().invert();
  M.legs.forEach(({ L, K, A, s }, i) => { const f = feet[i]; _v.set(f.l - sway, f.u - hip, f.f).applyQuaternion(Qi); _v.x -= s * HX; _v.y += 0.02; const D = clamp(_v.length(), 0.2, THIGH + SHIN - 0.0015); _e1.copy(_v).normalize(); _p.set(0, pole, 1).normalize(); _p.addScaledVector(_e1, -_p.dot(_e1)).normalize();
    const a = Math.acos(clamp((THIGH ** 2 + D * D - SHIN ** 2) / (2 * THIGH * D), -1, 1)), b = Math.PI - Math.acos(clamp((THIGH ** 2 + SHIN ** 2 - D * D) / (2 * THIGH * SHIN), -1, 1));
    _x.crossVectors(_p, _e1).normalize(); _y.copy(_e1).multiplyScalar(-Math.cos(a)).addScaledVector(_p, -Math.sin(a)); _z.crossVectors(_x, _y); L.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); K.rotation.set(b, 0, 0);
    _q2.copy(_q).multiply(L.quaternion).multiply(K.quaternion).invert(); A.quaternion.copy(_q2).multiply(new THREE.Quaternion().setFromEuler(_e.set((f.toe || 0) * DEG, s * 0.13, 0, 'YXZ'))); });
  M.arms.forEach(({ S, E, H }, i) => { const a = arms[i]; S.rotation.set(a[0], a[1], a[2]); E.rotation.set(a[3], a[4], a[5]); H.rotation.set(a[6] || 0, 0, 0); });
}
// (each arm: shoulder x, y, z, elbow x, y, z, wrist; s: -1 his right, 1 his left)
const ARM = {
  sit: s => [-0.62, 0, s * 0.1, -0.85, 0, -s * 0.15, 0.1], hang: s => [0.02, 0, s * 0.12, -0.22, 0, 0, 0], back: s => [0.62, -s * 1.15, s * 0.1, -1.0, 0, 0, 0],
  cap: s => [-1.72, -s * 0.5, s * 0.25, -2.12, 0, 0, 0.1], hold: s => [-1.15, 0, s * 0.5, -0.5, 0, 0, 0], push: s => [0.35, 0, s * 0.4, -0.3, 0, 0, -0.6],
  wave: (s, t) => [-0.35, 0, s * 2.35, -0.55, 0, s * (0.35 + 0.35 * Math.sin(t * 7)), 0], walk: (s, c) => [0.04 - s * 0.27 * c, 0, s * 0.11, -0.26 - 0.16 * Math.max(0, s * c), 0, 0, 0],
};
const walkFoot = p => {   // through one stride: how far ahead (in steps), up, toe down
  if (p < DUTY) { const k = p / DUTY, e = ease((k - 0.68) / 0.32); return [0.5 - k, 0.055 * e, k < 0.16 ? -14 * (1 - k / 0.16) : 30 * e]; }
  const t = (p - DUTY) / (1 - DUTY), e = ease(t); return [-0.5 + e, 0.055 * (1 - t) ** 1.5 + 0.05 * Math.sin(Math.PI * t), 30 * (1 - ease(t / 0.55)) - 14 * ease((t - 0.5) / 0.5)];
};

// getting out, in the helicopter's own frame (x right, z back), heights from the ground: [seconds, hips x, up, z, facing, lean, his right foot, his left]
const GET_OUT = [
  [0, -0.5, 1.33, -0.42, 0, 0.0, [-0.38, 0.845, -0.98], [-0.62, 0.845, -0.98]],
  [0.9, -0.55, 1.34, -0.42, -42, 0.12, [-0.72, 0.86, -0.92], [-0.95, 0.86, -0.72]],
  [1.9, -0.78, 1.31, -0.34, -90, 0.16, [-1.19, 0.52, -0.46], [-1.19, 0.52, -0.22]],
  [3.1, -1.06, 1.1, -0.22, -90, 0.38, [-1.56, 0.086, -0.32], [-1.16, 0.5, -0.1]],
  [4.3, -1.5, 0.89, -0.18, -90, 0.28, [-1.56, 0.085, -0.3], [-1.5, 0.085, -0.06]],
  [OUT, -1.6, 0.925, -0.18, -90, 0.16, [-1.56, 0.085, -0.3], [-1.6, 0.085, -0.06]],
];

export async function makeLanding({ region, scene, wx, wz, heightAt, turn, inBuilding }) {
  const res = await fetch(`./data/landing/${region}.json`); if (!res.ok) throw new Error(`landing ${res.status}`); const J = await res.json(), [o, oa] = J.origin, mx = 111320 * Math.cos(oa * DEG);
  const X = p => wx(o + p[0] / mx), Z = p => wz(oa + p[1] / 110574), at = p => [X(p), Z(p)], up1 = Math.abs(Z([0, 100]) - Z([0, 0])) / 100, ground = (x, z) => { const lo = o + (x - wx(o)) / (wx(o + 0.01) - wx(o)) * 0.01, la = oa + (z - wz(oa)) / (wz(oa + 0.01) - wz(oa)) * 0.01; return Math.max(0, heightAt(lo, la) || 0); };
  const P = at(J.at ? [(J.at[0] - o) * mx, (J.at[1] - oa) * 110574] : J.way.at(-1)), AZ = J.az, A = AZ * DEG, fx = Math.sin(A), fz = -Math.cos(A), local = (x, z) => [P[0] + fx * -z + Math.cos(A) * x, P[1] + fz * -z + Math.sin(A) * x];   // (her own right and back, to the world)
  const LAWN = 0.1, heli = landingHeli(), M = visitor(), man = new THREE.Group(), turned = new THREE.Group(), all = new THREE.Group(); all.name = 'The landing'; turned.rotation.y = Math.PI; turned.add(M.group); man.add(turned); all.add(heli.group); scene.add(all); all.visible = false;
  // soft shadows on the grass: there are none cast here; and bits of grass blown out from under her
  const soft = (w, l, k) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 63); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(0.45, `rgba(0,0,0,${k * 0.7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l, 8, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.renderOrder = 2; m.frustumCulled = false; all.add(m); m.at0 = m.geometry.attributes.position.array.slice(); return m; };
  const drape = (m, x, z, az, k = 1, over = LAWN) => { const a = m.geometry.attributes.position, c = Math.cos(az * DEG), s = Math.sin(az * DEG); for (let i = 0; i < a.count; i++) { const u = m.at0[i * 3] * k, v = m.at0[i * 3 + 2] * k, X = x + c * u - s * v, Z = z + s * u + c * v; a.setXYZ(i, X, ground(X, Z) + over + 0.05, Z); } a.needsUpdate = true; };   // (laid over the rise and fall of the grass)
  const shade = soft(5, 8, 0.85), tailShade = soft(1.3, 8, 0.6), manShade = soft(1.1, 1.1, 0.8);
  const N = 320, bits = Array.from({ length: N }, (_, i) => ({ a: Math.random() * 7, u: i / N, v: 0.55 + Math.random() * 0.5, h: Math.random() ** 2 * 1.1 })), bp = new Float32Array(N * 3), bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); const wash = new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xa9a968, size: 0.075, transparent: true, opacity: 0, depthWrite: false })); wash.frustumCulled = false; all.add(wash);

  // the trees about the quad, for the camera to keep out of
  const TR = J.trees ? await fetch(`./data/trees/${J.trees}.json`).then(r => r.json()).catch(() => null) : null, trees = []; if (TR) for (let i = 0; i < TR.trees.length; i += 4) { const x = wx(TR.boxes[0][0] + TR.trees[i] / 1e6), z = wz(TR.boxes[0][1] + TR.trees[i + 1] / 1e6); if (Math.hypot(x - P[0], z - P[1]) < 90) trees.push([x, z, TR.trees[i + 3] / 10 + 0.5]); }
  const shut = (x, z) => inBuilding(x, z) || trees.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]);

  // her way down: a smooth curve through the sky, slowing all the way so that she's stopped over the spot
  const C = J.way, bs = (u, k) => { const i = Math.min(C.length - 4, Math.floor(u)), t = u - i, w = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3]; return w.reduce((s, q, j) => s + q * C[i + j][k], 0) / 6; }, S = [], n = 1600; let len = 0;
  for (let i = 0; i <= n; i++) { const u = i / n * (C.length - 3), p = [bs(u, 0), bs(u, 1), bs(u, 2)]; if (i) len += Math.hypot(p[0] - S[i - 1][0], p[1] - S[i - 1][1], p[2] - S[i - 1][2]); S.push([...p, len]); }
  const wayAt = s => { let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (S[m][3] <= s) a = m; else b = m; } const k = clamp((s - S[a][3]) / (S[b][3] - S[a][3] || 1), 0, 1); return [0, 1, 2].map(j => mix(S[a][j], S[b][j], k)); };
  const STEP = 0.05, T = []; { let s = 0, az = null, w = 0, v0 = TOP; while (len - s > 0.02 && T.length < 4000) { const left = len - s, v = Math.min(TOP, Math.sqrt(2 * BRAKE * left), left * 0.9 + 0.12), p = wayAt(s), q = wayAt(Math.min(len, s + 6)), d = Math.hypot(q[0] - p[0], q[1] - p[1]), to = left > 25 && d > 0.5 ? (Math.atan2(q[0] - p[0], q[1] - p[1]) / DEG + 360) % 360 : AZ; az ??= to; const tw = clamp(turn(az, to) * 1.4, -24, 24); w += (tw - w) * 0.12; az = (az + w * STEP + 360) % 360; T.push({ p, v, az, w, acc: (v - v0) / STEP, s }); v0 = v; s += v * STEP; } }
  { let roll = 0, pitch = 0; for (const q of T) { roll += (clamp(Math.atan(q.v * q.w * DEG / 9.81), -0.4, 0.4) - roll) * 0.06; pitch += (-(1 + q.v / 67 * 5) * DEG - clamp(q.acc, -3, 1) * 0.062 - pitch) * 0.05; q.roll = roll; q.pitch = pitch; } }
  const HOVER = T.length * STEP, high = C.at(-1)[2], DOWN = 2, fall = []; { let h = high, v = 0; while (h > 0) { v = Math.min(v + 0.9 * STEP, Math.max(0.34, Math.min(1.9, h * 0.42))); h = Math.max(0, h - v * STEP); fall.push([h, v]); } }   // (two seconds' hover; then straight down, slower the lower)
  const DOWN_AT = HOVER + DOWN + fall.length * STEP, OUT0 = DOWN_AT + OUT_AT, WALK = OUT0 + OUT, CUT = (T.findIndex(q => len - q.s < 82)) * STEP, flightAt = t => { const i = clamp(t / STEP, 0, T.length - 1.001), k = Math.floor(i), f = i - k, a = T[k], b = T[k + 1]; return { p: a.p.map((v, j) => mix(v, b.p[j], f)), v: mix(a.v, b.v, f), az: a.az + turn(a.az, b.az) * f, roll: mix(a.roll, b.roll, f), pitch: mix(a.pitch, b.pitch, f) }; };

  // his way: out from her side to the path and up it; then round and round the quad
  const poly = pts => { const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, d, len: d.at(-1), at(s) { let i = 1; while (i < d.length - 1 && d[i] < s) i++; const k = clamp((s - d[i - 1]) / (d[i] - d[i - 1] || 1), 0, 1); return [mix(pts[i - 1][0], pts[i][0], k), mix(pts[i - 1][1], pts[i][1], k)]; } }; };
  const from = local(-1.6, -0.18), lead = poly([from, ...J.lead.map(at)]), loop = poly([...J.round, J.round[0]].map(at)), raw = s => s < lead.len ? lead.at(Math.max(0, s)) : loop.at((s - lead.len) % loop.len), way = s => { let x = 0, z = 0; for (const d of [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2]) { const p = raw(Math.max(0, s) + d * Math.min(1, s / 1.2)); x += p[0] / 7; z += p[1] / 7; } return [x, z]; };
  const nearS = (x, z, a, b) => { let m = 1e9, r = a; for (let s = a; s < b; s += 0.5) { const p = raw(s), d = Math.hypot(p[0] - x, p[1] - z); if (d < m) { m = d; r = s; } } return r; };
  const toPath = lead.d[1], LOOKS = [{ s: toPath - 1.4, x: P[0], z: P[1], y: 2, secs: 4.6, name: 'the helicopter', wave: true }, ...J.looks.map(([a, b, c, d, y, name], i) => { const [x, z] = at([a, b]), [u, v] = at([c, d]); return { s: nearS(x, z, i ? lead.len : toPath, i ? lead.len + loop.len : lead.len), loop: i > 0, x: u, z: v, y, name, secs: 6 }; })].sort((a, b) => a.s - b.s);

  const F = { s: 0, dir: 1, v: 0, w: 0, az: 0, y: 0, up: 0, roll: 0, pitch: 0, speed: 1, pace: 0, x: 0, z: 0, lo: 0, hi: 1, get shown() { return all.visible; }, set shown(v) { all.visible = v; }, hold: false, lookAz: 0, lookPitch: -20, far: 30, seatAz: 0, seatPitch: -10, free: false };
  const stops = J.stops.map((p, i) => ({ ...p, i, s: i, x: P[0], z: P[1], y: 0, t: [0, CUT, DOWN_AT + DOOR_AT - 1, WALK][i] }));
  const W = { s: 0, v: 0, az: 0, ph: 0, still: 1, look: 0, nod: 0, y: null, over: LAWN, wait: 0, done: -1, at: null, cam: 0, r: 5, arms: null, turning: 0 };
  let t = 0, clock = 0, inside = false, gy = 0, spin = 1, drawn = 0, ended = false, glance = 0, next = 3; const cam = new THREE.Vector3(), aim = new THREE.Vector3(), c2 = new THREE.Vector3();
  const stage = () => stops.findLast(p => t >= p.t - 1e-6), groundAt = () => { gy = Math.max(...[[0, 0], [-0.95, -1.9], [0.95, -1.9], [-0.95, 1.5], [0.95, 1.5]].map(q => ground(...local(...q)))) + LAWN; };
  const armsTo = (want, k) => { W.arms ??= want.map(a => [...a]); want.forEach((a, i) => a.forEach((v, j) => { W.arms[i][j] += (v - W.arms[i][j]) * k; })); return W.arms; };

  const putHeli = dt => {
    let q; if (t < HOVER) q = flightAt(t); else { const a = T.at(-1), i = clamp((t - HOVER - DOWN) / STEP, 0, fall.length - 1), h = t < HOVER + DOWN ? high : fall[Math.floor(i)][0], k = ease((t - HOVER) / 1.6), live = clamp(h / 3, 0, 1); q = { p: [C.at(-1)[0], C.at(-1)[1], mix(a.p[2], h, t < HOVER + DOWN ? k : 1)], v: 0, az: a.az + turn(a.az, AZ) * k, roll: a.roll * (1 - k) + Math.sin(t * 1.3) * 0.008 * live, pitch: mix(a.pitch, 0, k) + Math.sin(t * 0.9) * 0.006 * live }; if (t >= DOWN_AT) Object.assign(q, { p: [q.p[0], q.p[1], 0], roll: 0, pitch: 0, az: AZ }); }
    const [x, z] = t < HOVER ? at(q.p) : P, y = gy + FEET + q.p[2]; heli.h = q.p[2]; heli.v = q.v; heli.x = x; heli.y = y; heli.z = z; heli.az = q.az; heli.group.position.set(x, y, z); heli.group.rotation.set(q.pitch, -q.az * DEG, -q.roll, 'YXZ'); heli.q = q;
    spin = t < DOWN_AT ? 1 : Math.max(0, 1 - (t - DOWN_AT) / SPIN) ** 1.4; heli.rotor.rotation.y += dt * 34 * spin; heli.tail.rotation.x += dt * 60 * spin; heli.disc.material.opacity = 0.18 * clamp(spin * 1.6 - 0.3, 0, 1); heli.beacon.visible = spin > 0.02 && clock % 1.1 < 0.12;
    const d = t - DOWN_AT - DOOR_AT; heli.door.rotation.y = -1.72 * (ease(d / 1.5) - ease((t - WALK - 6) / 2.2)); if (d > 1.5 && t < WALK) heli.door.rotation.y -= 0.02 * Math.sin((d - 1.5) * 5) * Math.exp(-(d - 1.5) * 2);   // (the pilot pulls it to again once he's clear)
    const near = clamp(1 - q.p[2] / 26, 0, 1); for (const [m, z0, k] of [[shade, -0.1, 1], [tailShade, 5, 0.9]]) { const [sx, sz] = [x + Math.sin(q.az * DEG) * -z0, z - Math.cos(q.az * DEG) * -z0]; m.material.opacity = near ** 2 * k; m.visible = near > 0.01; if (m.visible && (t < DOWN_AT + 1 || !m.laid)) { drape(m, sx, sz, q.az, 1 + (1 - near) * 1.2); m.laid = t >= DOWN_AT; } }
    const blow = clamp(1 - q.p[2] / 13, 0, 1) * clamp(spin * 1.5 - 0.5, 0, 1); wash.material.opacity = 0.85 * blow; wash.visible = blow > 0.01; if (wash.visible) { bits.forEach((b, i) => { b.u = (b.u + dt * b.v * 0.9) % 1; const r = 1.5 + b.u * 13; bp[i * 3] = x + Math.cos(b.a + b.u * 0.5) * r; bp[i * 3 + 1] = gy + 0.06 + b.h * Math.sin(Math.PI * Math.min(1, b.u * 1.1)) * blow; bp[i * 3 + 2] = z + Math.sin(b.a + b.u * 0.5) * r; }); bg.attributes.position.needsUpdate = true; }
  };
  const putSeat = () => {   // in her seat, and getting out of it
    if (man.parent !== heli.group) heli.group.add(man); const u = clamp(t - OUT0, 0, OUT); let i = 0; while (i < GET_OUT.length - 2 && u > GET_OUT[i + 1][0]) i++; const a = GET_OUT[i], b = GET_OUT[i + 1], r = clamp((u - a[0]) / (b[0] - a[0]), 0, 1), k = ease(r), q = j => mix(a[j], b[j], k), y = q(4) * DEG, hx = q(1), hz = q(3);
    const fx = Math.sin(y), fz = -Math.cos(y), lx = -Math.cos(y), lz = -Math.sin(y), feet = [6, 7].map(j => { const p = a[j].map((v, c) => mix(v, b[j][c], k)), moved = Math.hypot(b[j][0] - a[j][0], b[j][2] - a[j][2]), dx = p[0] - hx, dz = p[2] - hz; return { f: dx * fx + dz * fz, l: dx * lx + dz * lz, u: p[1] + Math.sin(Math.PI * r) * Math.min(0.09, moved * 0.3), toe: 0 }; });
    man.position.set(hx, -FEET, hz); man.rotation.set(0, -y, 0); const out = clamp(u / 1, 0, 1), last = ease((u - 3.9) / 1);
    pose(M, { hip: q(2), lean: q(5), look: u < 0.1 ? -18 * ease(Math.sin(t * 0.5)) : 0, nod: 0.25 * out * (1 - last), feet, pole: mix(0.9, 0, clamp((u - 2.2) / 2, 0, 1)), arms: armsTo(out < 0.5 ? [ARM.sit(-1), ARM.sit(1)] : last < 0.4 ? [ARM.hold(-1), ARM.push(1)] : [ARM.cap(-1), ARM.hang(1)], u > 0 ? 0.07 : 1), breath: Math.sin(clock * 1.7) });
  };
  const startWalk = () => { Object.assign(W, { s: 0, v: 0, az: (AZ + 270) % 360, ph: 0, still: 1, look: 0, nod: 0, y: null, wait: 0, done: -1, at: null, r: 5.2 }); };
  const walk = dt => {
    if (man.parent !== all) all.add(man); const base = W.s < lead.len ? 0 : lead.len + Math.floor((W.s - lead.len) / loop.len) * loop.len, seen = q => q.loop ? q.s + Math.max(0, base - lead.len) + (base ? 0 : 0) : q.s;
    if (!W.at) { const q = LOOKS.find(q => { const s = seen(q); return s > W.done + 0.01 && W.s >= s - 0.35; }); if (q) { const s = seen(q); W.done = s; if (W.s < s + 3) { W.at = q; W.wait = q.secs; } } } else if ((W.wait -= dt) <= 0) W.at = null;
    const top = W.at ? 0 : PACE * (0.9 + 0.1 * Math.sin(W.s * 0.21)); W.v = Math.max(0, W.v + clamp(top - W.v, -1.1 * dt, 0.7 * dt)); W.s += W.v * dt;
    const [x, z] = way(W.s), [ax, az] = way(W.s + 0.9), ahead = (Math.atan2(ax - x, -(az - z)) / DEG + 360) % 360, q = W.at, to = q && (Math.atan2(q.x - x, -(q.z - z)) / DEG + 360) % 360, want = q && W.v < 0.2 ? to - clamp(turn(ahead, to), -14, 14) : ahead, off = turn(W.az, want), rate = clamp(off * 2.4, -75, 75); if (W.v > 0.15 && !q && Math.abs(off) > 60) W.v *= 1 - Math.min(1, dt * 4); W.az = (W.az + rate * dt + 360) % 360; W.turning += ((W.v < 0.3 ? clamp(Math.abs(rate) / 35, 0, 1) : 0) - W.turning) * Math.min(1, dt * 6);
    W.ph = (W.ph + W.v * dt / STRIDE + W.turning * (1 - W.v / PACE) * dt * 0.85) % 1; W.still += ((W.v < 0.08 && W.turning < 0.15 ? 1 : 0) - W.still) * Math.min(1, dt * 4); if ((next -= dt) < 0) { next = 2.5 + Math.random() * 4; glance = Math.random() < 0.4 ? 0 : (Math.random() - 0.5) * 100; }
    const lk = q ? clamp(turn(W.az, to), -70, 70) : glance * (W.s > toPath ? 1 : 0), nd = q ? -clamp(Math.atan2(q.y + gy - (W.y ?? gy) - 1.6, Math.hypot(q.x - x, q.z - z)), -0.2, 0.5) : 0.06; W.look += (lk - W.look) * Math.min(1, dt * 2.6); W.nod += (nd - W.nod) * Math.min(1, dt * 2.4);
    const onPath = ease((W.s - toPath + 1.2) / 0.9), g = ground(x, z) + (W.over = mix(LAWN, 0.175, onPath)); W.y = W.y == null ? g : W.y + (g - W.y) * Math.min(1, dt * 12); man.position.set(x, W.y, z); man.rotation.set(0, -W.az * DEG, 0);
    const go = clamp(W.v / PACE, 0, 1), lp = W.ph + 0.31, c = Math.cos(lp * 2 * Math.PI), travel = STRIDE * DUTY * ease(go * 1.5), lift = Math.max(go, W.turning * 0.6), still = ease(W.still), duck = (1 - ease((W.s - 1.5) / 3.5)) * 0.26;
    const feet = [-1, 1].map(s => { const [f, h, toe] = walkFoot((lp + (s > 0 ? 0.5 : 0)) % 1); return { f: f * travel + 0.02 + (s > 0 ? 0.045 : -0.035) * still, l: s * (HX + 0.008 + 0.03 * still), u: ANK + h * lift, toe: toe * go }; });
    let arms; if (q?.wave && W.wait < 3.4 && W.wait > 0.5) arms = [ARM.wave(-1, clock), ARM.hang(1)]; else if (W.s < 4 && !q) arms = [ARM.cap(-1), ARM.walk(1, c * go)]; else if (q || (!q && W.s > lead.len + 24 && Math.floor((W.s + 20) / 46) % 2)) arms = [ARM.back(-1), ARM.back(1)]; else arms = [ARM.walk(-1, c * go), ARM.walk(1, c * go)];
    pose(M, { hip: HIP + 0.014 - 0.024 * Math.cos(lp * 4 * Math.PI) * go + 0.02 * still, sway: -0.018 * Math.sin(lp * 2 * Math.PI) * go + 0.012 * still * Math.sin(clock * 0.3), lean: 0.085 + duck, twist: 0.055 * c * go, look: W.look, nod: W.nod, feet, arms: armsTo(arms, Math.min(1, dt * (q?.wave ? 7 : 4.5))), breath: Math.sin(clock * 1.7) });
  };
  // the camera: behind and above her all the way down; on the grass as she comes in over the roofs; round to his door; then with him
  const shot = at(J.shot), manAt = () => t < WALK ? local(...(() => { const u = clamp(t - OUT0, 0, OUT); let i = 0; while (i < GET_OUT.length - 2 && u > GET_OUT[i + 1][0]) i++; const a = GET_OUT[i], b = GET_OUT[i + 1], k = ease((u - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], k), mix(a[3], b[3], k)]; })()) : [man.position.x, man.position.z];
  const film = dt => {
    F.free = t >= WALK; const H = aim.set(heli.x, heli.y, heli.z);
    if (t < CUT) { const k = ease(t / 26), b = (heli.az + 180 + mix(24, 8, k)) * DEG, L = mix(38, 31, k), h = mix(25, 9, ease(t / 34)); cam.set(H.x + Math.sin(b) * L, H.y + h, H.z - Math.cos(b) * L); aim.y += 0.8; }
    else if (t < WALK) {
      const g = ground(...shot) + 1.75, k = ease((t - DOWN_AT - 0.9) / (OUT_AT + 0.4)), [dx, dz] = local(-5.9, 2.7), [mxx, mz] = manAt(); cam.set(shot[0], g, shot[1]); aim.y += 0.3; c2.set(dx, gy + 1.55, dz); cam.lerp(c2, k); c2.set(mxx, gy + 1.15, mz); aim.lerp(c2, k);
      if (t > DOWN_AT + OUT_AT) { W.cam = Math.atan2(cam.x - aim.x, -(cam.z - aim.z)) / DEG; W.r = Math.hypot(cam.x - aim.x, cam.z - aim.z); W.h = cam.y - aim.y; } }
    else {
      const side = Math.sin(W.s * 0.045 + 0.6) * 52, best = W.at && !W.at.wave ? (Math.atan2(W.at.x - man.position.x, -(W.at.z - man.position.z)) / DEG + 180 + 24 + 360) % 360 : (W.az + 180 + side + 360) % 360, open = b => [0.6, 0.85, 1.05].every(k => !shut(man.position.x + Math.sin(b * DEG) * 4.8 * k, man.position.z - Math.cos(b * DEG) * 4.8 * k)), want = (W.want = [0, W.dodge || 0, 20, -20, 40, -40, 65, -65, 95, -95, 130, -130].map(d => [d, best + d]).find(([, b]) => open(b)) || [0, best], W.dodge = W.want[0], (W.want[1] + 720) % 360), off = turn((W.cam + 360) % 360, want), slow = W.at?.wave || W.s < toPath ? 0 : 1;
      W.cw = (W.cw || 0) + (clamp(off * 0.55, -26, 26) * slow - (W.cw || 0)) * Math.min(1, dt * 1.2); W.cam += W.cw * dt; W.r += ((W.at && !W.at.wave ? 5.4 : 4.7) - W.r) * Math.min(1, dt * 0.7); W.h += ((W.at && !W.at.wave ? 0.1 : 0.75) - W.h) * Math.min(1, dt * 0.7);
      let r = W.r; const a = W.cam * DEG; for (let i = 0; i < 6 && shut(man.position.x + Math.sin(a) * (r + 0.4), man.position.z - Math.cos(a) * (r + 0.4)); i++) r *= 0.85; W.clip = W.clip == null ? r : W.clip + (r - W.clip) * Math.min(1, dt * 4); r = Math.min(W.r, W.clip); aim.set(man.position.x, W.y + 1.15 + (W.up = (W.up || 0) + ((W.at && !W.at.wave ? 0.7 : 0) - (W.up || 0)) * Math.min(1, dt * 0.9)), man.position.z); cam.set(aim.x + Math.sin(a) * r, W.y + 1.15 + W.h, aim.z - Math.cos(a) * r);
    }
    const dx = aim.x - cam.x, dy = aim.y - cam.y, dz = aim.z - cam.z; F.x = aim.x; F.y = aim.y; F.z = aim.z; F.far = Math.hypot(dx, dy, dz); F.lookAz = (Math.atan2(dx, -dz) / DEG + 360) % 360; F.lookPitch = Math.atan2(dy, Math.hypot(dx, dz)) / DEG;
    if (t < OUT0) { const low = ease(1 - heli.h / 60), k = t < DOWN_AT ? low : 0; F.seatAz = (heli.az - 16 * k + 360) % 360; F.seatPitch = mix(-13 - 11 * ease(heli.h / 700), -17, k); } else if (t < WALK) { const k = ease((t - OUT0) / 1.9); F.seatAz = (AZ - 90 * k + 360) % 360; F.seatPitch = -20 * Math.sin(Math.PI * clamp((t - OUT0) / OUT, 0, 1)) - 4; } else { F.seatAz = (W.az + W.look + 360) % 360; F.seatPitch = -W.nod / DEG * 0.9 - 2; }
    F.az = t < WALK ? heli.az : W.az; F.v = F.pace = t < WALK ? heli.v : W.v;
  };
  const D = {
    drone: true, tour: true, show: true, big: 1e9, near: 3, h8: 0, group: heli.group, F, C: { name: J.name, open: true, land: true, step: 1, len: 1, lo: 0, hi: 1, P: [], bridges: [], sights: [] }, body: heli.group, label: `🚁 ${J.name}`, name: J.name, spot: P,
    get seated() { return inside; }, get base() { return gy + FEET; }, get aboard() { return t < OUT0; }, get out() { return t >= WALK; }, get height() { return heli.h; }, get doing() { return t < DOWN_AT ? null : t < DOWN_AT + DOOR_AT ? 'Down' : t < WALK ? 'Getting out' : W.at ? `Looking at ${W.at.name}` : 'Strolling'; },
    get landing() { return all.visible && t >= WALK && !ended ? { up: false } : null; }, rise() { ended = true; },   // (left to walk about beside him, they stay; gone once you've gone)
    lit: k => { heli.night(Math.min(1, k)); for (const m of M.lit) m.emissiveIntensity = 0.22 * Math.min(1, k); }, seat(on) { inside = on; }, hover(on) { F.hold = on; }, range() {}, about() {},
    eye(v) { if (t < OUT0) { heli.group.updateMatrixWorld(); return heli.group.localToWorld(v.set(...EYE)); } man.updateWorldMatrix(true, true); M.head.getWorldPosition(v); const a = F.seatAz * DEG; v.y += 0.13; v.x += Math.sin(a) * 0.17; v.z -= Math.cos(a) * 0.17; return v; },
    go(to) { ended = false; t = to; clock = 0; W.arms = null; W.up = 0; W.cw = 0; W.clip = null; groundAt(); startWalk(); if (t >= WALK) { const [x, z] = local(-5.9, 2.7), [a, b] = local(-1.6, -0.18); W.cam = Math.atan2(x - a, -(z - b)) / DEG; W.r = Math.hypot(x - a, z - b); W.h = 0.4; } D.update(0); },
    update(dt) {
      dt = Math.min(dt, 0.1); heli.group.visible = true; const k = F.hold ? 0 : SPEEDS[clamp(F.speed, 0, 4)], e = dt * k; clock += dt; if (t < DOWN_AT + 0.5 || t < 1) groundAt(); t += e;
      putHeli(F.hold ? dt * (t < DOWN_AT ? 1 : 0) : e); if (t < WALK) putSeat(); else for (let left = e; left > 0 || e === 0; left -= 0.05) { walk(clamp(left, 0, 0.05)); if (left <= 0.05) break; }
      man.visible = !inside; heli.shellG.visible = !(inside && t < OUT0); const [hx, hz] = manAt(), on = t > OUT0 + 2; manShade.visible = on; if (on) drape(manShade, hx, hz, 0, 1, t < WALK ? LAWN : W.over);
      if (clock - drawn > 0.12 || clock < drawn) { drawn = clock; const q = heli.q; if (inside || t > CUT) heli.pan.draw({ v: heli.v, y: heli.h * (t < DOWN_AT ? 1 : 0), up: 0, az: heli.az, roll: q.roll, pitch: q.pitch, where: 'Exeter campus', next: 'The quad', far: '' }); }
      film(dt);
    },
    times: { CUT, HOVER, DOWN_AT, OUT0, WALK }, get t() { return t; }, W, shut,
  };
  D.patrol = { cruise: 1, stop: null, said: null, free: false, places: stops, fresh: null, step() { return (D.patrol.stop = stage()); }, skip() {}, next: () => stops[(D.patrol.stop?.i ?? 0) + 1] || stops[0],
    jump(to = D.patrol.next()) { F.hold = false; D.patrol.said = null; D.go(to.t); D.patrol.step(); }, text: p => `${p.name}: ${p.what}`, voice: p => `${p.name}: ${p.what}.` };
  groundAt(); D.go(0); all.visible = false; return D;
}
