// The Quality Patrol's drone, for a small city (Portsmouth's first): it flies low and slow along improved streets, and says what was
// improved. White, with the patrol helicopters' orange chequers (patrol3d.js), the compass logo large on top and on both sides,
// "Quality Patrol" along its arms; floodlit at night. Its round is data/drone/<region>.json (design/drone/build_drone.py), for a region that
// says `drone: true` (regions3d.js): no helicopter tours needed. To bay3d.js it's one more of its birds: the same F, C, patrol and seat.
import * as THREE from 'three';
const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), SPEEDS = [0.6, 1, 1.6, 2.4, 3.2];   // (times its easy pace)

function makeModel() {
  const g = new THREE.Group(), lit = [], tex = new Map();
  const mat = (color, map = null, extra = {}) => { const m = new THREE.MeshLambertMaterial({ color, map, emissive: map ? 0xffffff : color, emissiveMap: map, emissiveIntensity: 0, ...extra }); lit.push(m); return m; };
  const paint = (key, w, h, draw) => { if (tex.has(key)) return tex.get(key); const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; tex.set(key, t); return t; };
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const white = mat(0xf6f4ee), dark = new THREE.MeshLambertMaterial({ color: 0x23282d }), orange = mat(0xf0641e);
  const icon = new THREE.TextureLoader().load('./icons/icon-512.png'); icon.colorSpace = THREE.SRGBColorSpace; icon.anisotropy = 8; const logo = mat(0xffffff, icon);
  const body = add(new THREE.SphereGeometry(0.4, 28, 16), white); body.scale.set(0.86, 0.5, 1.12);
  const cheq = paint('cheq', 512, 32, x => { x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, 512, 32); x.fillStyle = '#f0641e'; for (let i = 0; i < 32; i++) x.fillRect(i * 16, i % 2 * 16, 16, 16); });
  const band = add(new THREE.CylinderGeometry(0.405, 0.405, 0.1, 40, 1, true), mat(0xffffff, cheq), 0, -0.035, 0); band.scale.set(0.87, 1, 1.13);
  // the logo: a disc on a low pedestal on top, tipped back a little to be read from behind; and one on each side
  add(new THREE.CylinderGeometry(0.3, 0.33, 0.1, 36), white, 0, 0.2, 0.02).rotation.x = 0.2; const top = add(new THREE.CircleGeometry(0.285, 40), logo, 0, 0.255, 0.032); top.rotation.x = -Math.PI / 2 + 0.2;
  for (const s of [-1, 1]) { const r = add(new THREE.CylinderGeometry(0.19, 0.19, 0.03, 32), white, s * 0.36, 0.0, 0.03); r.rotation.z = Math.PI / 2; const l = add(new THREE.CircleGeometry(0.175, 32), logo, s * 0.377, 0.0, 0.03); l.rotation.y = s * Math.PI / 2; }
  // its name along the arms, big enough to read from behind: QUALITY on the left ones, PATROL on the right, on top and on the side facing back
  const [quality, patrol] = ['QUALITY', 'PATROL'].map(t => mat(0xffffff, paint(t, 512, 144, x => { x.fillStyle = '#f0641e'; x.fillRect(0, 0, 512, 144); x.fillStyle = '#ffffff'; x.font = '800 112px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 256, 78, 492); })));
  const rotors = [], blur = new THREE.MeshBasicMaterial({ color: 0x2a2e33, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const ax = sx * 0.55, az = sz * 0.55, a = Math.atan2(ax, az), L = 0.6, mx = ax * 0.66, mz = az * 0.66;
    const arm = add(new THREE.BoxGeometry(0.12, 0.115, L), orange, mx, 0.035, mz); arm.rotation.y = a;
    const name = sx < 0 ? quality : patrol, d = Math.SQRT1_2, nx = sx * sz < 0 ? d : -d, wx = sx * d * 0.555, wz = sz * d * 0.555, ry = Math.atan2(nx, d);
    add(new THREE.PlaneGeometry(0.36, 0.101), name, wx + nx * 0.063, 0.035, wz + d * 0.063).rotation.y = ry;
    add(new THREE.PlaneGeometry(0.36, 0.101), name, wx, 0.096, wz).rotation.set(-Math.PI / 2, ry, 0, 'YXZ');
    add(new THREE.CylinderGeometry(0.06, 0.07, 0.13, 14), dark, ax, 0.09, az);
    const r = new THREE.Group(); r.position.set(ax, 0.17, az); r.add(new THREE.Mesh(new THREE.CircleGeometry(0.235, 28).rotateX(-Math.PI / 2), blur)); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.008, 0.03), dark); r.add(bl); g.add(r); rotors.push(r);
    const lamp = add(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: sz < 0 ? (sx < 0 ? 0xff3a30 : 0x37e06a) : 0xffffff }), ax, 0.0, az);
    lamp.name = 'lamp'; const leg = add(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 6), dark, sx * 0.24, -0.24, sz * 0.24); leg.rotation.x = sz * 0.2;
  }
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.03, 0.025, 0.62), dark, s * 0.24, -0.35, 0);
  add(new THREE.SphereGeometry(0.085, 16, 12), dark, 0, -0.17, -0.36); add(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 16).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x16324a }), 0, -0.17, -0.435);
  return { group: g, rotors, lit };
}

// (v1390) which: '-high', its tour of the whole city from high up (design/drone/build_high.py): a loop, its heights above the sea, its own pace at each
// point, and a camera that keeps itself on the place it's come to see (F.lookAz, F.lookPitch)
export async function makeDrone({ region, which = '', scene, wx, wz, heightAt, turn }) {
  const res = await fetch(`./data/drone/${region}${which}.json`); if (!res.ok) throw new Error(`drone ${res.status}`); const J = await res.json();
  const P = J.pts.map(([lon, lat]) => [wx(lon), wz(lat)]), n = P.length, step = J.step, len = (n - 1) * step;
  const height0 = i => Math.max(0, heightAt(...J.pts[i]) || 0), G = J.pts.map((_, i) => height0(i)), along = (A, s) => { const i = clamp(s / step, 0, A.length - 1.001), k = Math.floor(i); return A[k] + (A[k + 1] - A[k]) * (i - k); };
  const base = s => { let t = 0; for (const d of [-16, -8, 0, 8, 16]) t += along(G, clamp(s + d, 0, len)); return t / 5; };
  const at = s => { let x = 0, z = 0; for (const d of [-5, -2.5, 0, 2.5, 5]) { const i = clamp((s + d) / step, 0, n - 1.001), k = Math.floor(i), f = i - k; x += (P[k][0] + (P[k + 1][0] - P[k][0]) * f) / 5; z += (P[k][1] + (P[k + 1][1] - P[k][1]) * f) / 5; } return [x, z]; };
  const { group: model, rotors, lit } = makeModel(), group = new THREE.Group(); group.name = 'Quality Patrol drone'; group.add(model); scene.add(group);
  const high = !!J.high, KL = high && J.look.map(([lon, lat, h]) => [wx(lon), wz(lat), h]), round = s => (s % len + len) % len, name = high ? J.name : 'Quality Patrol drone';
  const F = { s: high ? 0 : Math.min(len, J.start || 30), dir: 1, v: 0, w: 0, az: 0, y: 0, up: 0, lift: 0, want: 0, roll: 0, pitch: 0, speed: 1, pace: J.pace, x: 0, z: 0, lo: 0, hi: len, shown: true, hold: false, face: null };
  const C = { name: J.name, open: true, land: true, step, len, lo: 0, hi: len, P, bridges: [], sights: J.stops.map(p => ({ ...p, x: wx(p.at[0]), z: wz(p.at[1]), s: (p.s0 + p.s1) / 2, y: Math.max(0, heightAt(...p.at) || 0) })) };
  const near = high ? round : s => clamp(s, 0, len), aim = () => { const a = at(near(F.s - 6)), b = at(near(F.s + 6)); return (Math.atan2((b[0] - a[0]) * F.dir, -(b[1] - a[1]) * F.dir) / DEG + 360) % 360; };
  const survey = (a = 0, b = n) => { for (let i = Math.max(0, a); i < Math.min(n, b); i++) G[i] = height0(i); };   // (the ground under it as it's drawn now: finer as you come near)
  let t = 0, inside = false, ahead = 0, spin = 1, land = null;
  // (2026-12-30, asked: "when you land a drone, you should show it going straight down") land: { x, z, y (its feet's ground), t, x0, z0, y0, over (seconds level
  // to the spot first, when it can't come down where it is), up (going back up) }. Straight down, slower the lower it is; its rotors wind down; and straight up again
  const FEET = 0.362, landing = dt => {
    const L = land; L.t += dt; F.v = 0; const e = Math.min(1, dt * 3), calm = () => { F.roll *= 1 - e; F.pitch *= 1 - e; F.w *= 1 - e; };
    if (L.up) {
      spin = Math.min(1, spin + dt * 0.8); if (spin > 0.85) F.up = Math.min(Math.max(3.5, (L.y0 - L.y) / 7), F.up + 2.2 * dt, 0.3 + (L.y0 - F.y) * 1.4); F.y += F.up * dt; calm();
      if (F.y > L.y0 - 0.15) { const k = L.over ? Math.min(1, (L.back = (L.back || 0) + dt) / L.over) : 1, u = k * k * (3 - 2 * k); F.x = L.x + (L.x0 - L.x) * u; F.z = L.z + (L.z0 - L.z) * u; F.up = 0; if (k === 1) land = null; }
    } else if (L.t < L.over) { const k = L.t / L.over, u = k * k * (3 - 2 * k); F.x = L.x0 + (L.x - L.x0) * u; F.z = L.z0 + (L.z - L.z0) * u; F.pitch += (-0.12 * Math.sin(k * 2 * Math.PI) - F.pitch) * e; }
    else {
      F.x = L.x; F.z = L.z; const h = F.y - (L.y + FEET), top = h > 0.002 ? Math.max(0.45, Math.min(h * 0.8, Math.max(3.2, (L.y0 - L.y) / 5))) : 0; F.up = -Math.min(top, -F.up + 6 * dt + (L.y0 - L.y) / 5 * dt); F.y = Math.max(L.y + FEET, F.y + F.up * dt); calm();
      if (h <= 0.002) { L.down = (L.down || 0) + dt; F.up = F.roll = F.pitch = 0; spin = Math.max(0, spin - dt * 0.42); }
    }
    put(); group.visible = F.shown; for (let i = 0; i < 4; i++) { const r = rotors[i]; r.rotation.y += dt * (i % 3 ? 47 : -47) * spin; r.children[0].visible = spin > 0.35; }
  };
  const put = () => { group.position.set(F.x, F.y, F.z); group.rotation.set(F.pitch, -F.az * DEG, -F.roll, 'YXZ'); };
  const place = () => { [F.x, F.z] = at(F.s); }, height = () => (high ? 0 : base(F.s)) + along(J.h, F.s) + F.lift;
  const look = () => { if (!high) return; const q = [0, 1, 2].map(c => { const i = clamp(F.s / step, 0, n - 1.001), k = Math.floor(i); return KL[k][c] + (KL[k + 1][c] - KL[k][c]) * (i - k); }), dx = q[0] - F.x, dz = q[1] - F.z; F.lookAz = (Math.atan2(dx, -dz) / DEG + 360) % 360; F.lookX = q[0]; F.lookZ = q[1]; F.lookPitch = Math.atan2(q[2] - F.y, Math.hypot(dx, dz)) / DEG; };
  place(); F.az = aim(); F.y = height(); look(); put();
  const D = {
    drone: true, tour: high, big: 26, far: 7, group, F, C, body: model, label: `🛸 ${name}`, name, get seated() { return inside; }, get base() { return base(F.s); },
    lit: k => { for (const m of lit) m.emissiveIntensity = 0.62 * Math.min(1, k); },   // (floodlit)
    seat(on) { inside = on; model.visible = !on; }, eye: v => group.updateMatrixWorld() || group.localToWorld(v.set(0, -0.17, -0.45)),
    get landing() { return land; }, land(x, z, y) { const d = Math.hypot(x - F.x, z - F.z); land = { x, z, y, t: 0, x0: F.x, z0: F.z, y0: F.y, over: d < 0.05 ? 0 : clamp(d / 7, 1.2, 3.5) }; F.v = F.up = 0; }, rise() { if (land && !land.up) { land.up = true; F.up = 0; } }, stay() { land = null; spin = 1; },   // (down on the ground there; and off again)
    hover(on) { F.hold = on; }, range() {}, about() { F.dir = -F.dir; }, go(s, dir) { land = null; spin = 1; F.s = clamp(s, 0, len); F.dir = dir; F.lift = 0; survey(Math.floor(F.s / step) - 12, Math.floor(F.s / step) + 40); place(); F.az = aim(); F.y = height(); look(); put(); },
    // down the round and, at its end, about and back again; turning on the spot; no faster than it can stop
    update(dt, k = {}) {
      dt = Math.min(dt, 0.1); t += dt; if (land) { landing(dt); return; } ahead = (ahead + 1) % 40; { const i = Math.floor(F.s / step) + (ahead - 8) * F.dir; survey(i, i + 1); } if (high) ; else if (F.s >= len - 0.5 && F.dir > 0) F.dir = -1; else if (F.s <= 0.5 && F.dir < 0) F.dir = 1;
      const off = turn(F.az, aim()), left = F.dir > 0 ? len - F.s : F.s; F.pace = (high ? along(J.v, F.s) : J.pace) * SPEEDS[F.speed];
      F.w += (clamp(off * 1.4, -48, 48) - F.w) * Math.min(1, dt * 3); F.az = (F.az + F.w * dt + 360) % 360;
      const go = F.hold ? (k.edge || 0) * 2 : Math.min(F.pace * (k.fast ? 1.8 : 1), high ? 1e9 : Math.sqrt(2 * 0.9 * left) + 0.25) * (Math.abs(off) > 50 ? 0 : Math.cos(off * DEG)), v0 = F.v;
      F.v += clamp(F.dir * go - F.v, -(high ? 9 : 2.2) * dt, (high ? 9 : 2.2) * dt); F.s = high ? round(F.s + F.v * dt) : clamp(F.s + F.v * dt, 0, len); place();
      F.lift = clamp(F.lift + (k.up || 0) * (high ? 15 : 4) * dt, 0, high ? 200 : 60);   // (you may take it higher, never lower than its round)
      const vy = clamp((height() - F.y) * 1.2, high ? -40 : -3, high ? 40 : 3); F.up += (vy - F.up) * Math.min(1, dt * 2.5); F.y = Math.max(F.y + F.up * dt, height() - 1); look();
      const e = Math.min(1, dt * 3), acc = (Math.abs(F.v) - Math.abs(v0)) / Math.max(dt, 0.001); F.roll += (clamp(Math.abs(F.v) * F.w * DEG / 9.81, -0.2, 0.2) - F.roll) * e; F.pitch += (-(Math.min(12, Math.abs(F.v)) * 0.010 + clamp(acc, -2, 2) * 0.03) - F.pitch) * e;
      put(); group.visible = F.shown; for (let i = 0; i < 4; i++) rotors[i].rotation.y += dt * (i % 3 ? 47 : -47);
    },
  };
  D.patrol = { cruise: 1, stop: null, said: null, free: false, places: C.sights, looks: !high && J.stops.some(p => p.look),
    step() { return (D.patrol.stop = C.sights.find(p => F.s >= p.s0 && F.s <= p.s1) || null); }, skip() {},
    // on to the next place, there and then, the way it's going; from the last one, back to the first
    jump(to = D.patrol.next()) { const p = to || (F.dir > 0 ? C.sights[0] : C.sights.at(-1)); F.hold = false; D.patrol.said = null; F.v = 0; D.go(clamp(F.dir > 0 || to === D.patrol.fresh ? p.s0 + 1 : p.s1 - 1, 0, len), to === D.patrol.fresh ? 1 : F.dir); D.patrol.step(); }, fresh: C.sights.find(p => p.s0 === J.start) || null,
    next: () => C.sights.filter(p => p !== D.patrol.stop).map(p => ({ p, d: (p.s - F.s) * F.dir })).filter(o => o.d > 0).sort((a, b) => a.d - b.d)[0]?.p,
    text: p => `${p.name}: ${p.what}`, voice: p => `${p.name}. ${p.what[0].toUpperCase()}${p.what.slice(1)}.` };
  D.patrol.step(); return D;
}
