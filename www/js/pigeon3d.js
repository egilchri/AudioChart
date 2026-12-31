// The Quality Patrol's pigeon (asked for by name: "yes to the pigeon"; kept after a trial). It flies round Portsmouth's streets, low between the houses,
// and says how much of each street has its real look yet; once a round it comes down on a chimney, looks about and flies on. A town pigeon at its true size, blue-grey, two dark bars on its wings, green and purple at the neck,
// in a small orange-chequered vest, the compass logo on its back, a message tube on one leg. Drawn here, no model or picture of a bird used.
// Its way is data/pigeon/<region>.json (design/pigeon/build_pigeon.mjs). To bay3d.js it's another of its birds, ridden as the drone is.
import * as THREE from 'three';
const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), SPEEDS = [0.6, 0.8, 1, 1.25, 1.5], ease = x => x * x * (3 - 2 * x), hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const CRUISE = 8, STAND = 0.121;   // (m/s; its middle above its feet, m)

// a body turned from rings: [z, y, half its width, half its height], the tail end first
function loft(R, seg, colour, puff = 0) {
  const p = [], n = [], c = [], u = [], ix = [], C = new THREE.Color(), at = (i, a) => { const r = R[i]; return [Math.sin(a) * (r[2] + puff), r[1] + Math.cos(a) * (r[3] + puff), r[0]]; };
  for (let i = 0; i < R.length; i++) for (let k = 0; k <= seg; k++) { const a = k / seg * Math.PI * 2 - Math.PI; p.push(...at(i, a)); u.push(k / seg, i / (R.length - 1)); if (colour) { C.set(colour(i / (R.length - 1), a)); c.push(C.r, C.g, C.b); } if (i && k) { const q = seg + 1, A = (i - 1) * q + k - 1; ix.push(A, A + 1, A + q, A + 1, A + q + 1, A + q); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); if (colour) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i < R.length; i++) { const a = i * (seg + 1), b = a + seg, v = [N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)], l = Math.hypot(...v) || 1; for (const k of [a, b]) N.setXYZ(k, v[0] / l, v[1] / l, v[2] / l); } return g;
}
// (rings made finer, along a smooth curve through them)
function fine(R, n) { const out = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const [a, b, c, d] = [R[Math.max(0, i - 1)], R[i], R[i + 1], R[Math.min(R.length - 1, i + 2)]]; out.push(b.map((_, j) => { const v = cr(a[j], b[j], c[j], d[j], k / n); return j > 1 ? Math.max(0.0005, v) : v; })); } out.push(R.at(-1)); return out; }

function makeModel() {
  const g = new THREE.Group(), lit = [], keep = m => { m.userData.day = m.emissiveIntensity; lit.push(m); return m; };
  const mat = (o = {}) => keep(new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 12, specular: 0x222428, emissive: 0xffffff, emissiveIntensity: 0.07, ...o }));
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const mesh = (geo, m, to = g) => { const o = new THREE.Mesh(geo, m); to.add(o); return o; };
  // small feathers over the body: rows of soft scallops
  const down = canvas(256, 256, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); for (let r = 0; r < 17; r++) for (let i = -1; i < 17; i++) { const X = i * 16 + (r % 2) * 8, Y = h - r * 16, q = x.createRadialGradient(X + 8, Y, 2, X + 8, Y, 13); q.addColorStop(0, `rgba(255,255,255,${0.5 + hash(r * 31 + i) * 0.4})`); q.addColorStop(0.75, 'rgba(226,229,234,.5)'); q.addColorStop(1, 'rgba(150,156,166,0)'); x.fillStyle = q; x.beginPath(); x.arc(X + 8, Y, 13, 0, 7); x.fill(); x.strokeStyle = 'rgba(70,76,88,.20)'; x.lineWidth = 1; x.beginPath(); x.arc(X + 8, Y, 12, 0.15, 3); x.stroke(); } }); down.wrapS = down.wrapT = THREE.RepeatWrapping; down.repeat.set(2, 1.5);
  const BODY = fine([[0.150, 0.004, 0.006, 0.004], [0.125, 0.004, 0.022, 0.012], [0.085, 0.002, 0.036, 0.026], [0.035, -0.001, 0.049, 0.042], [-0.02, -0.003, 0.055, 0.052], [-0.065, 0, 0.051, 0.050], [-0.098, 0.008, 0.038, 0.039], [-0.118, 0.016, 0.022, 0.024], [-0.126, 0.019, 0.004, 0.005]], 4);
  const grey = (t, a) => { const up = Math.cos(a), c = new THREE.Color(up > 0.2 && t < 0.3 && t > 0.1 ? 0xc3cad2 : 0x8b96a4); if (t > 0.72) c.lerp(new THREE.Color(0x5d6a70), (t - 0.72) * 2.6); return c.multiplyScalar(0.9 + 0.14 * up); };
  mesh(loft(BODY, 28, grey), mat({ vertexColors: true, map: down }));
  // the neck and head on a joint of their own. Its sheen: green, going to purple as you see it more from the side
  const neck = new THREE.Group(); neck.position.set(0, 0.012, -0.088); g.add(neck);
  const NECK = fine([[0.026, -0.006, 0.030, 0.034], [0.0, 0.002, 0.034, 0.035], [-0.024, 0.012, 0.0265, 0.028], [-0.046, 0.021, 0.0195, 0.0205], [-0.058, 0.026, 0.017, 0.018]], 4);
  const sheen = mat({ color: 0x54636a, map: down, shininess: 40, specular: 0x55606a }); sheen.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_phong_fragment>', '#include <lights_phong_fragment>\n  { float f = abs(dot(normalize(normal), normalize(vViewPosition))); vec3 q = mix(vec3(0.30, 0.12, 0.34), vec3(0.07, 0.34, 0.24), smoothstep(0.35, 0.8, f)); material.diffuseColor = mix(material.diffuseColor, q * (0.6 + 0.9 * diffuseColor.g), 0.62); }'); };
  mesh(loft(NECK, 24), sheen, neck);
  const head = new THREE.Group(); head.position.set(0, 0.027, -0.058); neck.add(head);
  const slate = mat({ color: 0x66717f, shininess: 18 }), HEAD = fine([[0.012, -0.003, 0.0155, 0.0165], [0, 0.0, 0.0178, 0.0185], [-0.013, 0.003, 0.0175, 0.0182], [-0.025, 0.001, 0.0135, 0.0142], [-0.033, -0.003, 0.0078, 0.0085], [-0.036, -0.005, 0.004, 0.005]], 4); mesh(loft(HEAD, 20), slate, head);
  const horn = mat({ color: 0x3a3a3e, shininess: 30 }), BEAK = fine([[-0.031, -0.0055, 0.0048, 0.0052], [-0.040, -0.0065, 0.0036, 0.0036], [-0.048, -0.0085, 0.0022, 0.0026], [-0.052, -0.0115, 0.0004, 0.0006]], 3); mesh(loft(BEAK, 10), horn, head);
  const cere = mat({ color: 0xe6e2da }); for (const s of [-1, 1]) { const o = mesh(new THREE.SphereGeometry(0.0034, 8, 6), cere, head); o.scale.set(0.8, 0.75, 1.5); o.position.set(s * 0.002, -0.0018, -0.0365); }
  const lids = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.0158, 0.0045, -0.0165); e.rotation.y = s * (Math.PI / 2 + 0.32); head.add(e); mesh(new THREE.CircleGeometry(0.0052, 18), mat({ color: 0xb9b2ab }), e).position.z = 0.0008; mesh(new THREE.CircleGeometry(0.0041, 18), mat({ color: 0xe2641c, emissiveIntensity: 0.2 }), e).position.z = 0.0013; mesh(new THREE.CircleGeometry(0.0021, 14), new THREE.MeshBasicMaterial({ color: 0x08080a }), e).position.z = 0.0018; const g1 = mesh(new THREE.CircleGeometry(0.0006, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), e); g1.position.set(0.0009, 0.0011, 0.0021); const lid = mesh(new THREE.CircleGeometry(0.0053, 18), mat({ color: 0x8c949e }), e); lid.position.z = 0.0024; lid.visible = false; lids.push(lid); }
  // the vest: a band round it, chequered as the patrol's machines are, piped in white; its logo on a small pad on the back, tipped to be read from behind
  const cheq = canvas(512, 128, (x, w, h) => { x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0641e'; const q = 25.6; for (let i = 0; i < 20; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) x.fillRect(i * q, k * q, q, q); x.fillStyle = '#c94d10'; x.fillRect(0, 0, w, 7); x.fillRect(0, h - 7, w, 7); });
  const VEST = BODY.filter(r => r[0] < 0.052 && r[0] > -0.082); mesh(loft(VEST, 40, null, 0.0028), mat({ map: cheq, side: THREE.DoubleSide, shininess: 5, emissiveIntensity: 0.2 }));
  const icon = new THREE.TextureLoader().load('./icons/icon-512.png'); icon.colorSpace = THREE.SRGBColorSpace; icon.anisotropy = 8;
  const pad = new THREE.Group(); pad.position.set(0, 0.0535, -0.006); pad.rotation.x = 0.27; g.add(pad); mesh(new THREE.CylinderGeometry(0.0318, 0.0335, 0.007, 32), mat({ color: 0xf6f4ee }), pad); const logo = mesh(new THREE.CircleGeometry(0.0305, 36), mat({ map: icon, emissiveIntensity: 0.24 }), pad); logo.rotation.x = -Math.PI / 2; logo.position.y = 0.0038;
  // a feather drawn on a canvas: from its root (x, y), so long, so wide, at an angle
  const feather = (x, X, Y, a, L, W, fill, tip = null) => { x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.moveTo(0, -W * 0.3); x.quadraticCurveTo(L * 0.5, -W * 0.62, L * 0.9, -W * 0.42); x.quadraticCurveTo(L * 1.02, 0, L * 0.9, W * 0.42); x.quadraticCurveTo(L * 0.5, W * 0.6, 0, W * 0.3); x.closePath(); const q = x.createLinearGradient(0, 0, L, 0); q.addColorStop(0, fill); q.addColorStop(tip ? 0.72 : 0.99, fill); if (tip) q.addColorStop(0.78, tip); q.addColorStop(1, tip || fill); x.fillStyle = q; x.fill(); x.strokeStyle = 'rgba(28,32,40,.42)'; x.lineWidth = 1.6; x.stroke(); x.strokeStyle = 'rgba(30,34,42,.45)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, 0); x.lineTo(L * 0.94, 0); x.stroke(); x.restore(); };
  // the open wing, its root at the left, its leading edge at the top: ten primaries, a dozen secondaries, the coverts, two dark bars
  const wingTex = canvas(1024, 512, x => {
    for (let i = 0; i < 12; i++) { const t = i / 11; feather(x, 20 + 500 * t, 150 - 20 * t, Math.PI / 2 - 0.12 * t, 262 - 14 * t, 66, i % 2 ? '#8b94a1' : '#949daa', '#3b3f49'); }
    for (let i = 0; i < 10; i++) { const t = i / 9; feather(x, 520 + 230 * t, 122 - 62 * t, Math.PI / 2 - 0.2 - 1.12 * t, 262 + 60 * Math.sin(t * 2.2), 50 - 8 * t, i % 2 ? '#626975' : '#6b7280', '#343841'); }
    for (const [y, L, n, c] of [[128, 116, 15, ['#a3adb9', '#9ba5b2']], [96, 92, 17, ['#a9b3bf', '#a1abb8']], [66, 72, 19, ['#a5afbb', '#9da7b4']]]) for (let i = 0; i < n; i++) { const t = i / (n - 1), d = 1 - 0.45 * Math.max(0, t - 0.6) / 0.4; feather(x, 8 + 720 * t, (y - 8) * (1 - 0.35 * t * t), Math.PI / 2 - 0.3 * t, L * d, 56 * d, c[i % 2], y > 80 && t < 0.62 ? '#33363f' : null); }
    x.fillStyle = '#98a2af'; x.beginPath(); x.moveTo(0, 66); x.quadraticCurveTo(200, 6, 520, 22); x.quadraticCurveTo(700, 30, 772, 62); x.quadraticCurveTo(600, 84, 420, 84); x.quadraticCurveTo(200, 92, 0, 118); x.fill();
  });
  const SPAN = 0.315, CH = 0.158, NU = 14, NV = 4, wingMat = mat({ map: wingTex, alphaTest: 0.45, side: THREE.DoubleSide, shininess: 6 });
  const wings = [-1, 1].map(s => { const q = new THREE.PlaneGeometry(1, 1, NU, NV), m = mesh(q, wingMat); m.position.set(s * 0.036, 0.026, -0.052); m.frustumCulled = false; return { s, m, p: q.attributes.position, uv: q.attributes.uv }; });
  for (const w of wings) for (let j = 0, i = 0; j <= NV; j++) for (let k = 0; k <= NU; k++, i++) w.uv.setXY(i, k / NU, 1 - j / NV);
  // flap: the arm's angle and the hand's behind it; sweep: folded back along the body, 0 (spread) … 1
  function setWings(arm, hand, sweep, twist) {
    for (const w of wings) { const P = w.p; let X = 0, Y = 0; const pts = []; for (let k = 0; k <= NU; k++) { const t = k / NU, a = t < 0.45 ? arm + (hand - arm) * 0.15 * t / 0.45 : arm + (hand - arm) * Math.min(1, 0.15 + (t - 0.45) / 0.3); if (k) { X += Math.cos(a) * SPAN / NU; Y += Math.sin(a) * SPAN / NU; } pts.push([X, Y, t]); }
      for (let j = 0, i = 0; j <= NV; j++) for (let k = 0; k <= NU; k++, i++) { const [x, y, t] = pts[k], v = j / NV, back = v * CH, camber = 0.016 * Math.sin(Math.PI * Math.min(1, v * 1.25)) * (1 - t * 0.6), z = back - 0.02 * Math.sin(t * 2.6), sw = sweep * 1.32, xx = x * Math.cos(sw) - z * Math.sin(sw) * 0.25 * sweep, zz = z * (1 - 0.45 * sweep) + x * Math.sin(sw); P.setXYZ(i, w.s * xx, y * (1 - 0.7 * sweep) + camber - twist * back * t, zz); }
      P.needsUpdate = true; w.m.geometry.computeVertexNormals(); }
  }
  // the wings closed: a smooth shell each side, its two bars slanting across, the long tips crossed over the tail
  const shutTex = canvas(512, 256, (x, w, h) => { x.fillStyle = '#a2acb8'; x.fillRect(0, 0, w, h); for (let r = 0; r < 9; r++) for (let i = 0; i < 9; i++) feather(x, 500 - r * 42, 14 + i * 28 + (r % 2) * 14, Math.PI, 62, 34, (r + i) % 2 ? '#a6b0bc' : '#9ea8b5'); for (const [X, W] of [[262, 26], [176, 30]]) { x.strokeStyle = '#30333c'; x.lineWidth = W; x.beginPath(); x.moveTo(X + 46, 0); x.quadraticCurveTo(X - 8, 130, X - 34, 256); x.stroke(); } for (let i = 0; i < 9; i++) feather(x, 150, 20 + i * 27, Math.PI, 160, 30, i % 2 ? '#4a4f5a' : '#535965'); });
  const shut = [-1, 1].map(s => { const NZ = 18, NA = 9, p = [], u = [], ix = []; for (let i = 0; i <= NZ; i++) { const t = i / NZ, z = 0.182 - t * 0.262, r = BODY.reduce((m, q) => Math.abs(q[0] - z) < Math.abs(m[0] - z) ? q : m), wide = Math.sin(Math.min(1, t * 1.7 + 0.05) * Math.PI / 2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.72) / 0.28) ** 2)); for (let k = 0; k <= NA; k++) { const v = k / NA, a = 0.62 + (v - 0.5) * 1.75 * wide + (1 - t) * -0.12, R = [Math.max(r[2], 0.016) + 0.0075, Math.max(r[3], 0.012) + 0.006]; p.push(s * Math.sin(a + 0.32) * R[0], r[1] + Math.cos(a + 0.32) * R[1], z); u.push(t, 1 - v); if (i && k) { const q = NA + 1, A = (i - 1) * q + k - 1; ix.push(A, A + 1, A + q, A + 1, A + q + 1, A + q); } } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); q.setIndex(ix); q.computeVertexNormals(); return mesh(q, mat({ map: shutTex, side: THREE.DoubleSide, shininess: 8 })); });
  // the tail: twelve feathers, a dark band near the end
  const tailTex = canvas(256, 256, x => { for (const i of [0, 11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6]) { const t = i / 11 - 0.5; feather(x, 128 + t * 60, 8, Math.PI / 2 - t * 0.92, 232, 40, i === 0 || i === 11 ? '#c5ccd4' : i % 2 ? '#848e9b' : '#8d97a4', '#353943'); } });
  const tg = new THREE.PlaneGeometry(0.2, 0.135, 6, 3).rotateX(-Math.PI / 2).translate(0, 0, 0.0675); { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, -Math.abs(p.getX(i)) * 0.12); tg.attributes.uv.array.forEach((_, i, a) => { if (i % 2) a[i] = a[i]; }); tg.computeVertexNormals(); }
  const tail = mesh(tg, mat({ map: tailTex, alphaTest: 0.45, side: THREE.DoubleSide, shininess: 6 })); tail.position.set(0, 0.006, 0.115);
  // red legs and feet; the message tube on the right one
  const red = mat({ color: 0xc0463c, shininess: 14 }), legs = [-1, 1].map(s => { const L = new THREE.Group(); L.position.set(s * 0.021, -0.038, 0.02); g.add(L); const thigh = mesh(new THREE.CylinderGeometry(0.0135, 0.006, 0.036, 10), mat({ color: 0x8b96a4 }), L); thigh.position.y = -0.012; const sh = new THREE.Group(); sh.position.y = -0.028; L.add(sh); mesh(new THREE.CylinderGeometry(0.0029, 0.0027, 0.05, 8), red, sh).position.y = -0.025;
    const f = new THREE.Group(); f.position.y = -0.05; sh.add(f); for (const [a, l] of [[0, 0.03], [0.55, 0.026], [-0.55, 0.026], [Math.PI, 0.016]]) { const t = new THREE.Group(); t.rotation.y = a; f.add(t); const o = mesh(new THREE.CylinderGeometry(0.0014, 0.0026, l, 6).rotateX(-Math.PI / 2), red, t); o.position.z = -l / 2; const c = mesh(new THREE.ConeGeometry(0.0013, 0.006, 5).rotateX(-Math.PI / 2), horn, t); c.position.set(0, -0.0007, -l - 0.002); }
    if (s > 0) { mesh(new THREE.CylinderGeometry(0.0062, 0.0062, 0.021, 12), mat({ color: 0xf0641e, shininess: 40 }), sh).position.set(0.006, -0.021, 0); for (const y of [-0.0335, -0.0085]) mesh(new THREE.CylinderGeometry(0.0067, 0.0067, 0.005, 12), mat({ color: 0xf6f4ee }), sh).position.set(0.006, y, 0); }
    return { L, sh, f }; });
  return { group: g, lit, neck, head, lids, setWings, wings, shut, tail, legs };
}

export async function makePigeon({ region, which = '', scene, wx, wz, heightAt, turn }) {
  const res = await fetch(`./data/pigeon/${region}${which}.json`); if (!res.ok) throw new Error(`pigeon ${res.status}`); const J = await res.json(), NAME = J.title || `Quality Patrol pigeon${J.bird ? `, ${J.bird}` : ''}`;
  const V = ([lon, lat, y]) => [wx(lon), y, wz(lat)], perch = J.perches.map(p => ({ on: p.on, p: V(p.at), faces: p.faces, see: p.see?.map(s => s.map(V)) }));
  const legs = J.legs.map(l => { const o = [], q = [0, 0, 0]; for (let i = 0; i < l.length; i++) { q[i % 3] += l[i]; if (i % 3 === 2) o.push(V([q[0] / 1e7, q[1] / 1e7, q[2] / 100])); } return o; }), len = legs[0].length * J.step; if (J.back) legs.push([...legs[0]].reverse());   // (v1378: one way, and back the same way)
  const [lon0, lat0] = J.perches[0].at, kx = (wx(lon0 + 0.01) - wx(lon0)) * 100, kz = (wz(lat0 + 0.01) - wz(lat0)) * 100;
  const M = makeModel(), group = new THREE.Group(), model = M.group; group.name = NAME; model.rotation.order = 'YXZ'; group.add(model); scene.add(group); const cabin = new THREE.Object3D(); cabin.rotation.order = 'YXZ';
  const F = { s: 0, dir: 1, v: 0, w: 0, az: perch[0].faces, y: 0, up: 0, lift: 0, want: 0, roll: 0, pitch: 0, speed: 2, pace: CRUISE, x: 0, z: 0, lo: 0, hi: len, shown: true, hold: false, face: null, wait: true, view: perch[0].faces };
  // the streets it goes along, and what it has found on each: buildings, how many have their own look, how many part of it (counted by build_pigeon.mjs)
  const found = n => { const [a, own, part] = J.found[n] || [0, 0, 0]; const plain = a - own - part; return a < 3 ? 'hardly a building drawn beside it' : own === a ? `all ${a} buildings have their real look` : `${own ? own : 'none'} of ${a} buildings ${own === 1 ? 'has its' : 'have their'} real look, ${plain ? `${plain} still plain` : 'none still plain'}`; };
  const spots = J.streets.map(([s0, name], i) => { const s1 = J.streets[i + 1]?.[0] ?? len, s = (s0 + s1) / 2, p = legs[0][Math.min(legs[0].length - 1, Math.round(s / J.step))]; return { name, what: found(name), x: p[0], z: p[2], y: 0, s, s0, s1 }; }), here = () => { const m = at && J.back ? total() - u : u; let k = 0; while (k < spots.length - 1 && spots[k + 1].s0 <= m) k++; return spots[k]; };
  const C = { name: 'Portsmouth', open: true, land: true, step: J.step, len, lo: 0, hi: len, P: legs[0].map(p => [p[0], p[2]]), bridges: [], sights: spots };
  // where it is: on perch `at`, for t seconds; or flying leg `at`, u metres along
  let at = 0, t = 6, u = 0, flying = false, T = 0, inside = false, fold = 1, beat = 0, flap = 0, yaw = perch[0].faces, look = [0, 0, 0], aim = [0, 0, 0], nextLook = 0, blink = 2, brake = 0;
  const along = (L, m) => { const i = clamp(m / J.step, 0, L.length - 1.001), k = Math.floor(i), f = i - k, a = L[k], b = L[k + 1]; return a.map((v, j) => v + (b[j] - v) * f); }, total = () => (legs[at].length - 1) * J.step;
  const heading = m => { const a = along(legs[at], Math.max(0, m - 0.7)), b = along(legs[at], Math.min(total(), m + 1.8)); return { az: (Math.atan2(b[0] - a[0], -(b[2] - a[2])) / DEG + 360) % 360, climb: Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]) || 1e-6) }; };
  const angle = (a, b, k) => (a + turn(a, b) * k + 360) % 360, STAY = 8, SEE = 19, swing = (to, k, dt) => { F.view = (F.view + clamp(turn(F.view, to) * Math.min(1, dt * k), -150 * dt, 150 * dt) + 360) % 360; };
  function pose(dt) {
    const f = ease(clamp(fold, 0, 1)), open = 1 - f; M.shut.forEach(m => { m.visible = fold > 0.55; }); M.wings.forEach(w => { w.m.visible = fold < 0.75; });
    // a beat: down hard, the hand trailing after the arm; gliding between bursts, wings a little raised
    const p = beat * Math.PI * 2, arm = 0.16 + flap * (0.12 + 0.82 * Math.cos(p)), hand = 0.10 + flap * (0.02 + 1.12 * Math.cos(p - 0.75)); if (fold < 0.75) M.setWings(arm, hand, Math.min(1, fold * 1.35), 0.25 * flap * Math.sin(p));
    model.position.set(0, STAND - 0.006 * flap * Math.cos(p) + (f > 0.9 ? 0.0015 * Math.sin(T * 2.2) : 0), 0);   // (its body gives a little to each beat; you, riding, don't)
    const stand = 0.52 * f, up = stand + brake * 0.62 * open + F.pitch * open; model.rotation.set(up, -turn(F.az, yaw) * DEG, -F.roll * open);
    M.tail.scale.set(0.34 + 0.2 * open + 0.62 * Math.max(brake, F.v < 3.5 && flying ? 0.75 : 0) * open, 1, 1); M.tail.rotation.x = -0.05 + 0.42 * brake * open - 0.1 * f;
    // its head stays level whatever its body does, and turns in quick jerks when it's looking about
    M.neck.rotation.set(-up * 0.35 + 0.62 * f, look[0] * 0.45, 0); M.head.rotation.set(-up * 0.65 - 0.62 * f + look[1], look[0] * 0.75, look[2] * 0.6, 'YXZ'); M.neck.position.z = -0.088 + (f > 0.9 ? look[2] * 0.006 : 0);
    const down = Math.max(f, brake), out = 1 - down; for (const { L, sh, f: foot } of M.legs) { L.rotation.x = -up * down + 1.25 * out + brake * open * -0.55; sh.rotation.x = 0.35 * out; foot.rotation.x = 1.0 * out + brake * open * 0.3; }
    for (const l of M.lids) l.visible = blink < 0;
  }
  const put = () => { group.position.set(F.x, F.y, F.z); group.rotation.set(0, -F.az * DEG, 0); cabin.rotation.set(clamp(F.pitch * 0.5, -0.3, 0.3), -F.az * DEG, -F.roll * 0.45); };
  const sit = () => { const p = perch[at].p; [F.x, F.y, F.z] = p; F.v = 0; F.wait = true; };
  // (v1380, asked: "stop at the front door to that cafe, and even show the drawing at the entrance of the little girl") where it
  // comes down with something to see, you look at that too: from one place to the next, a couple of seconds between them
  let shown = 0, seen = 0; const looking = { k: 0, p: [0, 0, 0], q: [0, 0, 0] }, ease = k => k * k * (3 - 2 * k);
  const showing = dt => { const S = flying ? null : perch[at].see; if (S) seen += dt; shown = clamp(shown + (S && (t > 1.7 || F.hold) ? dt : -dt) / 1.7, 0, 1); looking.k = ease(shown); if (!shown) looking.o = looking.dp = null; if (!S || !shown) return; const AT = [0, 5.2, 9.6]; let i = 0; while (i < S.length - 1 && seen > AT[i + 1]) i++; const k = i ? ease(clamp((seen - AT[i]) / 2.4, 0, 1)) : 1, A = S[Math.max(0, i - 1)], B = S[i]; for (const [o, n] of [['p', 0], ['q', 1]]) looking[o] = B[n].map((v, j) => A[n][j] + (v - A[n][j]) * k); };
  sit(); pose(0); put();
  const D = {
    get scene() { return shown > 0 ? looking : null; },
    drone: true, pigeon: true, way: legs[0], round: !J.back, big: 45, far: 1.05, near: 0.45, look: null, group, F, C, body: cabin, label: `🐦 ${NAME}`, name: NAME, trip: J.back ? `Straight from ${spots[0].name} to ${J.place || spots.at(-1).name}: ${(len / 1609.34).toFixed(1)} miles, about ${Math.round(len / CRUISE / 60)} minutes` : '', get seated() { return inside; }, get base() { return Math.max(0, heightAt(lon0 + (F.x - wx(lon0)) / kx, lat0 + (F.z - wz(lat0)) / kz) || 0); }, get on() { return perch[at].on; },
    lit: k => { for (const m of M.lit) m.emissiveIntensity = m.userData.day + (0.34 - m.userData.day) * Math.min(1, k); },
    seat(on) { inside = on; model.visible = !on; }, eye: v => { const a = (F.az) * DEG; return v.set(F.x + Math.sin(a) * 0.17, F.y + STAND + 0.085, F.z - Math.cos(a) * 0.17); },
    hover(on) { F.hold = on; if (!on && !flying) t = Math.min(t, 2.6); }, range() {}, about() {}, start() { if (!J.back) return; at = 0; flying = false; t = 4.5; shown = seen = 0; fold = 1; F.hold = false; u = 0; yaw = F.az = F.view = perch[0].faces; F.w = F.roll = F.pitch = F.s = 0; look = [0, 0, 0]; sit(); },   // (from the beginning, for whoever has just joined it)
    go(s) { shown = 0; u = clamp(s, 1, total() - 1); flying = true; F.wait = false; F.v = CRUISE; F.az = F.view = heading(u).az; },  get flying() { return flying; }, get stay() { return t; },
    update(dt, k = {}) {
      dt = Math.min(dt, 0.1); T += dt; F.pace = CRUISE * SPEEDS[F.speed]; blink = blink < -0.09 ? 1.5 + hash(T) * 4 : blink - dt;
      if (!flying) {   // on a chimney: turned about to face the street, a look round, then off
        t -= F.hold && t < 2.7 ? 0 : dt; const face = perch[at].faces; if (t < STAY - 1.6) { const q = turn(yaw, face), hop = Math.floor(T * 1.6) % 2; if (Math.abs(q) > 1) yaw = angle(yaw, face, Math.min(1, dt * (hop ? 5 : 0.6))); }
        F.az = yaw; if (t < 3) swing(face, 2.6, dt);   // (you see it from the street, then round behind it before it goes)
        fold = Math.min(1, fold + dt * 3.2); flap *= Math.exp(-dt * 9); brake *= Math.exp(-dt * 6); F.roll *= Math.exp(-dt * 6); F.pitch *= Math.exp(-dt * 6);
        if ((nextLook -= dt) < 0) { nextLook = 0.35 + hash(T * 3.1) * 1.5; aim = [(hash(T) - 0.5) * 2.3, (hash(T + 5) - 0.6) * 0.6, (hash(T + 9) - 0.5) * 1.1]; } if (t < 0.7) aim = [0, 0.05, 0];
        look = look.map((v, i) => v + (aim[i] - v) * Math.min(1, dt * 16)); sit(); F.y -= t < 0.28 && t > 0 ? 0.022 * Math.sin((0.28 - t) / 0.28 * Math.PI) : 0;   // (a crouch, and it springs)
        if (t <= 0) { flying = true; u = 0.05; F.v = 1.6; F.wait = false; beat = 0; }
      } else {
        const L = total(), left = L - u, h = heading(u), top = F.hold ? 0 : Math.min(F.pace * (k.fast ? 1.35 : 1), Math.sqrt(2 * 3.1 * left) * 0.92 + 0.45), was = F.az;
        F.v += clamp(top - F.v, -7 * dt, 4.6 * dt); u += F.v * dt; const p = along(legs[at], u); F.x = p[0]; F.y = p[1]; F.z = p[2]; F.s = at && J.back ? L - u : u;
        F.az = angle(F.az, h.az, Math.min(1, dt * 5)); yaw = F.az; F.w += (turn(was, F.az) / Math.max(dt, 0.001) - F.w) * Math.min(1, dt * 5); swing(F.az, 2.4, dt);
        F.roll += (clamp(F.v * F.w * DEG / 9.81 * 1.2, -0.75, 0.75) - F.roll) * Math.min(1, dt * 5); F.pitch += (h.climb * 0.75 + clamp((5 - F.v) * 0.05, 0, 0.2) - F.pitch) * Math.min(1, dt * 5);
        fold = Math.max(0, fold - dt * 7); const slow = left < 5, want = F.hold ? 0.72 : slow ? clamp((5 - left) / 3.4, 0, 1) : 0; brake += (want - brake) * Math.min(1, dt * 9);
        // bursts of beats and short glides; no gliding climbing, setting off or landing
        const work = h.climb > 0.06 || u < 14 || slow || F.v < 5, burst = work ? 1 : (T % 3.1) < 2.0 ? 0.72 : 0; flap += ((work ? (slow ? 1.05 : 1.1) : burst) - flap) * Math.min(1, dt * 7); beat = (beat + dt * (slow ? 8 : u < 6 ? 8.5 : 5.8)) % 1;
        aim = [clamp(F.w * 0.004, -0.3, 0.3), 0, 0]; look = look.map((v, i) => v + (aim[i] - v) * Math.min(1, dt * 6));
        if (u >= L - 0.02) { flying = false; at = (at + 1) % perch.length; t = perch[at].see ? SEE : STAY; seen = 0; sit(); nextLook = 0.9; }
      }
      showing(dt); pose(dt); put(); group.visible = F.shown;
    },
  };
const [n, own, part] = J.all, tally = `${own} of ${n} buildings have their real look, ${part} part of it, ${n - own - part} still plain`;
  const perched = { name: 'Its chimney', what: tally, x: spots[0].x, z: spots[0].z, y: 0, s: 0 }, far = { name: 'The far end', what: tally, x: spots.at(-1).x, z: spots.at(-1).z, y: 0, s: len };
  D.patrol = { cruise: 2, stop: spots[0], said: null, free: false, places: spots, step() { const q = flying ? here() : at ? far : perched; if (q !== this.stop) this.stop = q; return q; }, skip() {}, next() { return spots[(spots.indexOf(here()) + 1) % spots.length]; },
    text: () => flying ? `${here().name}: ${here().what}` : F.hold ? 'Staying put' : J.back ? (at ? `There: ${J.place || spots.at(-1).name}. ${tally} along the way` : `Off to ${J.place || spots.at(-1).name} in a moment, by the shortest way`) : `Back on its chimney. Its report: ${tally}`,
    voice: () => flying ? `${here().name}. ${here().what[0].toUpperCase()}${here().what.slice(1)}.` : J.back ? (at ? `${J.place || spots.at(-1).name}. That's the end of the way.` : `From ${spots[0].name} to ${J.place || spots.at(-1).name}.`) : `The ${NAME}'s report on Portsmouth. ${tally}.` };
  return D;
}
