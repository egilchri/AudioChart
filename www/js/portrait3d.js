// AudioChart — portrait3d.js (v1307): two particular people, sculpted, for Northeast Harbor Library's front desk.
// The user asked for the desk's two ("me and Peter Sellers") to be "a couple of orders of magnitude more lifelike", sculpted, no
// photograph. A head is a fine sphere (256 by 192) pushed into a face: a long or oval skull, the jaw narrowing, eye
// sockets, a brow, cheekbones, a nose (bridge, tip, wings), lips, a chin, jowls and the folds of age; skin coloured by
// vertex (warmer on cheek, nose and ear, lips, shade in the sockets, the scalp the hair's colour under the hair). Then
// eyes (whites, irises, pupils) under upper and lower lids, ears, eyebrows and hair of hundreds of tapered clumps,
// shoulders, arms, cuffs, and hands with jointed fingers lying on the counter. Clothes have their weave (a knit, a
// gabardine) drawn on canvases. Lit by the scene (MeshStandard); the desk adds its own warm light over them.
//   portraitPerson({ who: 'user' | 'clouseau', desk }) → a THREE.Group: feet at y 0, facing +z, hands on a counter at desk.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const G = (X, Y, x0, y0, sx, sy) => Math.exp(-((X - x0) ** 2 / (2 * sx * sx) + (Y - y0) ** 2 / (2 * sy * sy)));
const C = hex => new THREE.Color(hex);
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ── who they are ──
const PEOPLE = {
  // the user, from the user's own photograph (2026-12-21): an older man's long face, full in the jaw, jowls, heavy lids,
  // a strong nose, the mouth's corners down a little; short grey-white hair, tousled, fuller on top; heavy black
  // rectangular glasses on a cord; an oatmeal crewneck over a dark navy collared shirt
  user: { h: 1.78, face: { w: 0.077, h: 0.122, d: 0.099, jaw: 0.27, nose: 1.15, old: 1, jowl: 0.004, lids: 0.47, mouthDown: 1, arch: 0.3, eye: 0x6f8090 },
    skin: 0xf2cbb6, lip: 0xc08a80, hair: 0xd9d6d0, hairDark: 0xa9a49c, brow: 0xb8b2a8, hairline: 0.6, style: 'tousle', glasses: true,
    top: 'knit', topCol: 0xd8cab4, collar: 0x1b2334, headTilt: 0.06, headTurn: 0.08 },
  // Inspector Clouseau (the user: "just make him look like Inspector Clouseau"): an oval face, dark eyes, the brows a
  // little raised, a thin pencil moustache, dark hair slicked under a snap-brim trilby; a belted tan trench coat,
  // double-breasted, its collar up behind, over a white shirt and a dark tie
  clouseau: { h: 1.76, face: { w: 0.073, h: 0.118, d: 0.097, jaw: 0.36, nose: 1.05, old: 0.25, jowl: 0, lids: 0.44, mouthDown: 0.2, arch: 1, eye: 0x3a2a20 },
    skin: 0xeec5a8, lip: 0xbf8478, hair: 0x2a1f18, hairDark: 0x1a1410, brow: 0x2a1f18, hairline: 0.42, style: 'slick', tache: true, trilby: true,
    top: 'trench', topCol: 0xbfa173, collar: 0xf2f0ea, headTilt: -0.05, headTurn: -0.12 },
};

// ── cloth, drawn once ──
const TEX = {};
function cloth(key, draw, rep) {
  if (TEX[key]) return TEX[key];
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; draw(cv.getContext('2d'), seeded(97));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 4;
  return (TEX[key] = t);
}
// a stockinette knit: columns of little V stitches, light on their upper edge, flecks of darker wool
const knitTex = () => cloth('knit', (c, r) => {
  c.fillStyle = '#d8ccb8'; c.fillRect(0, 0, 128, 128);
  for (let col = 0; col < 16; col++) for (let row = 0; row < 22; row++) {
    const x = col * 8, y = row * 6 - (col % 2) * 0, v = 200 + (r() * 30 | 0);
    c.strokeStyle = `rgb(${v},${v - 10},${v - 26})`; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(x + 0.5, y); c.lineTo(x + 4, y + 5); c.lineTo(x + 7.5, y); c.stroke();
    c.strokeStyle = 'rgba(80,64,44,0.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 4, y + 5.6); c.lineTo(x + 4, y + 6); c.stroke();
  }
  for (let k = 0; k < 160; k++) { c.fillStyle = r() < 0.5 ? 'rgba(120,100,80,0.35)' : 'rgba(255,250,240,0.35)'; c.fillRect(r() * 128, r() * 128, 1.5, 1.5); }
}, [9, 7]);
// ribbing, for the sweater's neck and cuffs
const ribTex = () => cloth('rib', (c) => { for (let x = 0; x < 128; x += 8) { c.fillStyle = '#e0d4c0'; c.fillRect(x, 0, 5, 128); c.fillStyle = '#b8aa94'; c.fillRect(x + 5, 0, 3, 128); } }, [12, 1]);
// gabardine: a fine diagonal twill
const twillTex = () => cloth('twill', (c, r) => {
  c.fillStyle = '#c4a678'; c.fillRect(0, 0, 128, 128);
  for (let k = -128; k < 128; k += 3) { c.strokeStyle = `rgba(${r() < 0.5 ? '120,96,60' : '232,210,170'},0.28)`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(k, 128); c.lineTo(k + 128, 0); c.stroke(); }
}, [10, 8]);
// the navy shirt: small pale flowers on dark navy (as the photo's collar shows)
const printTex = () => cloth('print', (c, r) => {
  c.fillStyle = '#1b2334'; c.fillRect(0, 0, 128, 128);
  for (let k = 0; k < 70; k++) { const x = r() * 128, y = r() * 128; c.fillStyle = r() < 0.5 ? 'rgba(200,210,225,0.7)' : 'rgba(120,140,170,0.6)'; for (let p = 0; p < 4; p++) { c.beginPath(); c.arc(x + Math.cos(p * 1.57) * 1.6, y + Math.sin(p * 1.57) * 1.6, 1.1, 0, 7); c.fill(); } }
}, [4, 4]);
const feltTex = () => cloth('felt', (c, r) => { c.fillStyle = '#3a342e'; c.fillRect(0, 0, 128, 128); for (let k = 0; k < 900; k++) { const v = 40 + (r() * 30 | 0); c.fillStyle = `rgba(${v},${v - 4},${v - 8},0.5)`; c.fillRect(r() * 128, r() * 128, 1, 1); } }, [3, 2]);

const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });

// ── the head ──
// shape(dx, dy, dz): a point of the unit sphere to the face's surface, in metres, the head's centre at 0, facing +z;
// with the weights its colouring needs
function headShape(F) {
  const s = F.h / 0.118;   // (the features' heights scale with the face's length)
  return (dx, dy, dz) => {
    let X = dx * F.w, Y = dy * F.h, Z = dz * F.d;
    if (dy > 0) X *= 1 + 0.05 * dy;                                   // the skull a little wider above
    const t = clamp((-dy - 0.05) / 0.95); X *= 1 - F.jaw * t * t;      // the jaw narrowing to the chin
    if (dz < 0) Z *= 1.1;                                             // the back of the skull, fuller
    if (dz < 0 && dy < -0.2) Z *= 1 - 0.38 * ss(-0.2, -0.95, dy);     // tucking in to the neck
    if (dz > 0) Z *= 1 - 0.22 * dx * dx;                              // a face is flatter than a ball
    const w = ss(0.25, 0.65, dz), ax = Math.abs(X), sg = Math.sign(dx) || 1;
    let f = 0;
    const ey = 0.004 * s;
    f -= 0.0105 * G(ax, Y, 0.031, ey, 0.0125, 0.0085);                // the eye sockets
    f += 0.0042 * G(ax, Y, 0.029, 0.022 * s, 0.017, 0.0055);          // the brow
    f += 0.0022 * G(ax, Y, 0, 0.017 * s, 0.009, 0.008);               // between the brows
    f += 0.005 * G(ax, Y, 0.048, -0.014 * s, 0.014, 0.012);           // cheekbones
    // the nose: a ridge from the brow, growing to its tip, wings either side
    const yt = -0.036 * s, yb = 0.012 * s, u = clamp((yb - Y) / (yb - yt));
    const A = Y > yt ? 0.003 + 0.019 * Math.pow(u, 1.45) : 0.022 * Math.exp(-(((Y - yt) / (0.0055 * s)) ** 2));
    const sw = 0.0058 + 0.0075 * u;
    f += F.nose * A * Math.exp(-(X * X) / (2 * sw * sw));
    f += F.nose * 0.0068 * G(ax, Y, 0.0125, yt + 0.002, 0.0058, 0.0048); // its wings
    f -= 0.0025 * G(ax, Y, 0.0105, yt - 0.003, 0.003, 0.0025);         // nostrils, in under them
    // the mouth: lips, the line between, the corners (turned down a little, by age)
    const ym = -0.0565 * s, dn = F.mouthDown * 0.003 * (ax / 0.02) ** 2;
    f += 0.0048 * G(ax, Y + dn, 0, ym + 0.0058, 0.0175, 0.0038);
    f += 0.0058 * G(ax, Y + dn, 0, ym - 0.0062, 0.0155, 0.0045);
    f -= 0.0026 * G(ax, Y + dn, 0, ym, 0.0195, 0.0013);
    f -= 0.0018 * G(ax, Y, 0, ym + 0.014, 0.0035, 0.006);              // the philtrum
    f += 0.0085 * G(ax, Y, 0, -0.087 * s, 0.016, 0.012);               // the chin
    f -= 0.0022 * G(ax, Y, 0, -0.074 * s, 0.014, 0.0035);              // the dip above it
    // age: the folds from nose to mouth, the bags under the eyes, the jowls
    f -= F.old * 0.0012 * G(ax - 0.006 * (Y - yt) / (ym - yt) * 3, Y, 0.021, (yt + ym) / 2, 0.003, 0.014);
    f += F.old * 0.0026 * G(ax, Y, 0.032, (yt + ym) / 2, 0.009, 0.012);
    f += F.old * 0.0018 * G(ax, Y, 0.03, -0.011 * s, 0.01, 0.0035);
    Z += f * w;
    X += sg * F.jowl * G(ax, Y, 0.05, -0.07 * s, 0.014, 0.014) * ss(0.2, 0.6, Math.abs(dx));
    const cheek = G(ax, Y, 0.043, -0.026 * s, 0.017, 0.016) * w, tip = G(ax, Y, 0, yt + 0.004, 0.009, 0.008) * w;
    const lips = Math.max(G(ax, Y + dn, 0, ym + 0.0058, 0.0165, 0.0034), G(ax, Y + dn, 0, ym - 0.0062, 0.0145, 0.004)) * w;
    const sock = G(ax, Y, 0.031, ey, 0.014, 0.01) * w;
    return { X, Y, Z, cheek, tip, lips, sock, jaw: ss(-0.45, -0.85, dy) * ss(0.0, 0.5, dz) };
  };
}
// where the hair grows (on the unit sphere), the ears left clear
function scalp(dx, dy, dz, hl) {
  if (Math.abs(dx) > 0.78 && dy < 0.28 && dy > -0.4 && dz > -0.4) return false;
  const th = dz > 0 ? hl - (1 - dz) * 0.9 : hl - 0.9 - (-dz) * 0.5;
  return dy > th;
}

function buildHead(P) {
  const F = P.face, shape = headShape(F), g = new THREE.Group();
  const geo = new THREE.SphereGeometry(1, 256, 192, -Math.PI / 2);   // (its seam at the back, under the hair)
  const pos = geo.attributes.position, n = pos.count, cols = new Float32Array(n * 3);
  const skin = C(P.skin), red = C(0xc8786a), lip = C(P.lip), shade = C(0x8a5a48), hairC = C(P.hairDark), stub = C(0x7a7e8a), tmp = new THREE.Color();
  const front = [];
  for (let i = 0; i < n; i++) {
    const dx = pos.getX(i), dy = pos.getY(i), dz = pos.getZ(i), q = shape(dx, dy, dz);
    pos.setXYZ(i, q.X, q.Y, q.Z);
    tmp.copy(skin).lerp(red, 0.28 * q.cheek + 0.32 * q.tip).lerp(shade, 0.22 * q.sock).lerp(lip, clamp(q.lips * 0.75));
    if (P.tache) tmp.lerp(stub, 0.07 * q.jaw);
    if (dy < -0.75) tmp.multiplyScalar(0.92);
    if (scalp(dx, dy, dz, P.hairline - 0.04)) tmp.copy(hairC);
    cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b;
    if (dz > 0.3) front.push(q.X, q.Y, q.Z);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const skinMat = std({ vertexColors: true, roughness: 0.55, emissive: C(P.skin).multiplyScalar(0.1) });
  g.add(new THREE.Mesh(geo, skinMat));
  // the face's depth at (x, y): its nearest front vertex
  const surfZ = (x, y) => { let best = 1e9, z = 0; for (let i = 0; i < front.length; i += 3) { const d = (front[i] - x) ** 2 + (front[i + 1] - y) ** 2; if (d < best) { best = d; z = front[i + 2]; } } return z; };
  const s = F.h / 0.118, ey = 0.004 * s;
  // the eyes: whites, irises, pupils; the lids over them
  const white = std({ color: 0xebe4da, roughness: 0.25, emissive: C(0xebe4da).multiplyScalar(0.12) }), iris = std({ color: F.eye, roughness: 0.3, emissive: C(F.eye).multiplyScalar(0.1) });
  const pupil = std({ color: 0x0a0806, roughness: 0.2 }), lidM = std({ color: C(P.skin).multiplyScalar(0.96), roughness: 0.55, emissive: C(P.skin).multiplyScalar(0.1) });
  for (const sd of [-1, 1]) {
    const ex = sd * 0.031, r = 0.0118, cz = surfZ(ex, ey) - 0.0035, E = new THREE.Group(); E.position.set(ex, ey, cz); g.add(E);
    E.add(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), white));
    const ir = new THREE.Mesh(new THREE.CircleGeometry(0.0054, 24), iris); ir.position.z = r + 0.0002; E.add(ir);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.0023, 18), pupil); pu.position.z = r + 0.0004; E.add(pu);
    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.0008, 8), std({ color: 0xffffff, emissive: 0xffffff })); glint.position.set(0.0015, 0.0016, r + 0.0006); E.add(glint);
    const up = new THREE.Mesh(new THREE.SphereGeometry(r + 0.0011, 24, 14, 0, Math.PI * 2, 0, Math.PI * F.lids), lidM); up.rotation.x = 0.28; E.add(up);
    const lo = new THREE.Mesh(new THREE.SphereGeometry(r + 0.0008, 24, 8, 0, Math.PI * 2, Math.PI * 0.8, Math.PI * 0.2), lidM); lo.rotation.x = -0.25; E.add(lo);
    const crease = new THREE.Mesh(new THREE.TorusGeometry(r + 0.0012, 0.0006, 4, 24, Math.PI), std({ color: C(P.skin).multiplyScalar(0.7) })); crease.rotation.set(-0.1 + Math.PI * (0.5 - F.lids) * 0.9, 0, 0); crease.position.y = 0.001; E.add(crease);
    // the ears
    const ear = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), skinMat.clone()); ear.material.vertexColors = false; ear.material.color = C(P.skin).lerp(red, 0.18);
    ear.scale.set(0.0062, 0.031 * s, 0.019); ear.position.set(sd * F.w * 0.985, -0.006 * s, -0.008); ear.rotation.y = sd * 0.42; g.add(ear);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), std({ color: C(P.skin).multiplyScalar(0.74) })); bowl.scale.set(0.003, 0.022 * s, 0.012); bowl.position.set(sd * (F.w * 0.985 + 0.0042), -0.006 * s, -0.006); bowl.rotation.y = sd * 0.42; g.add(bowl);
  }
  // clumps of hair (eyebrows, the head's, a moustache): tapered blades, instanced, each its own shade
  const clumps = [];   // [position, direction, length, width, colour]
  const rnd = seeded(P.style === 'tousle' ? 11 : 29), hc = C(P.hair), hd = C(P.hairDark);
  for (const sd of [-1, 1]) for (let i = 0; i < 46; i++) {   // eyebrows
    const t = i / 45, x = sd * (0.011 + 0.035 * t), y = (0.0205 + 0.005 * Math.sin(Math.PI * t) * F.arch - 0.002 * t) * s + (rnd() - 0.5) * 0.002;
    clumps.push([V(x, y, surfZ(x, y) + 0.0006), V(sd * (0.8 + 0.2 * t), 0.3 - 0.6 * t, -0.08).normalize(), 0.0045 + rnd() * 0.0025, 0.0017, C(P.brow).multiplyScalar(0.85 + rnd() * 0.3)]);
  }
  if (P.tache) for (let i = 0; i < 60; i++) {   // a pencil moustache, parted at the middle
    const t = rnd() * 2 - 1, x = t * 0.021, y = (-0.0565 + 0.0098) * s + 0.0014 * (1 - t * t) + (rnd() - 0.5) * 0.0012;
    if (Math.abs(x) < 0.0018) continue;
    clumps.push([V(x, y, surfZ(x, y) + 0.0008), V(Math.sign(x) * 0.8, -0.5, 0.2).normalize(), 0.0045 + rnd() * 0.002, 0.0012, hd.clone().multiplyScalar(0.8 + rnd() * 0.3)]);
  }
  const N = P.style === 'tousle' ? 3400 : 1500;
  for (let k = 0; k < N * 3 && clumps.length < N + 160; k++) {   // the head's hair
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, rr = Math.sqrt(1 - u * u), dx = rr * Math.cos(a), dz = rr * Math.sin(a), dy = u;
    if (!scalp(dx, dy, dz, P.hairline)) continue;
    if (P.trilby && dy > 0.3) continue;   // (under the hat, none shows)
    const q = shape(dx, dy, dz), nrm = V(q.X / (F.w * F.w), q.Y / (F.h * F.h), q.Z / (F.d * F.d)).normalize();
    const top = ss(0.35, 0.8, dy);
    let comb, lift, L, W;
    if (P.style === 'tousle') { comb = V((rnd() - 0.5) * 1.4 + dx * 0.8, 0.1 + top * 0.2, 0.6 + (rnd() - 0.3) * 0.9); lift = 0.04 + top * 0.14 + rnd() * 0.08; L = 0.013 + top * (0.009 + rnd() * 0.008); W = 0.0042 + rnd() * 0.003; }
    else { comb = V(dx * 0.3, -0.5, -1); lift = 0.04 + rnd() * 0.05; L = 0.012 + rnd() * 0.008; W = 0.0028 + rnd() * 0.0014; }
    if (dy < 0.2 && Math.abs(dx) > 0.5) { comb = V(0, -0.8, -0.6); lift = 0.08; L *= 0.55; }   // short at the sides
    const tang = comb.clone().sub(nrm.clone().multiplyScalar(comb.dot(nrm))).normalize(), dir = tang.multiplyScalar(Math.cos(lift)).add(nrm.clone().multiplyScalar(Math.sin(lift))).normalize();
    const shadeK = 0.82 + rnd() * 0.3 - (1 - top) * 0.08;
    clumps.push([V(q.X, q.Y, q.Z).add(nrm.clone().multiplyScalar(0.0015)), dir, L, W, (rnd() < 0.3 ? hd.clone() : hc.clone()).multiplyScalar(shadeK)]);
  }
  const blade = new THREE.ConeGeometry(1, 1, 5, 1); blade.translate(0, 0.5, 0);
  const im = new THREE.InstancedMesh(blade, std({ roughness: 0.62, emissive: C(P.hair).multiplyScalar(0.08) }), clumps.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = V(0, 1, 0);
  clumps.forEach(([p, d, L, W, c], i) => { Q.setFromUnitVectors(Y, d); M.compose(p, Q, V(W, L, W * 0.55)); im.setMatrixAt(i, M); im.setColorAt(i, c); });
  g.add(im);
  // heavy black rectangular glasses, on a cord
  if (P.glasses) {
    const F2 = std({ color: 0x0e0e0e, roughness: 0.35 }), lensM = std({ color: 0xdfe8ee, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.16 });
    const gz = surfZ(0.031, ey) + 0.0145;
    for (const sd of [-1, 1]) {
      const cx = sd * 0.0345, w = 0.05, h = 0.036, rr = 0.007, shp = new THREE.Shape();
      shp.moveTo(-w / 2 + rr, -h / 2); shp.lineTo(w / 2 - rr, -h / 2); shp.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rr); shp.lineTo(w / 2, h / 2 - rr); shp.quadraticCurveTo(w / 2, h / 2, w / 2 - rr, h / 2);
      shp.lineTo(-w / 2 + rr, h / 2); shp.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rr); shp.lineTo(-w / 2, -h / 2 + rr); shp.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rr, -h / 2);
      const hole = new THREE.Path(), iw = w - 0.009, ih = h - 0.0085, ir = 0.004;
      hole.moveTo(-iw / 2 + ir, -ih / 2); hole.lineTo(iw / 2 - ir, -ih / 2); hole.quadraticCurveTo(iw / 2, -ih / 2, iw / 2, -ih / 2 + ir); hole.lineTo(iw / 2, ih / 2 - ir); hole.quadraticCurveTo(iw / 2, ih / 2, iw / 2 - ir, ih / 2);
      hole.lineTo(-iw / 2 + ir, ih / 2); hole.quadraticCurveTo(-iw / 2, ih / 2, -iw / 2, ih / 2 - ir); hole.lineTo(-iw / 2, -ih / 2 + ir); hole.quadraticCurveTo(-iw / 2, -ih / 2, -iw / 2 + ir, -ih / 2);
      shp.holes.push(hole);
      const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 0.0045, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0008, bevelSegments: 2, curveSegments: 6 }), F2);
      fr.position.set(cx, ey + 0.002, gz); fr.rotation.y = -sd * 0.08; g.add(fr);
      const lens = new THREE.Mesh(new THREE.PlaneGeometry(iw, ih), lensM); lens.position.set(cx, ey + 0.002, gz + 0.002); lens.rotation.y = -sd * 0.08; g.add(lens);
      const tp = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(sd * 0.059, ey + 0.012, gz + 0.001), V(sd * 0.072, ey + 0.012, gz - 0.03), V(sd * (F.w + 0.004), ey + 0.004, -0.01), V(sd * (F.w - 0.002), -0.012 * s, -0.026)]), 12, 0.0022, 6);
      g.add(new THREE.Mesh(tp, F2));
      // the cord: from the temple's end down behind the ear and round the back of the neck
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(sd * (F.w - 0.002), -0.012 * s, -0.026), V(sd * (F.w + 0.006), -0.06 * s, -0.03), V(sd * 0.06, -0.12, -0.03), V(sd * 0.035, -0.17, -0.055), V(0, -0.18, -0.065)]), 16, 0.0011, 5), F2));
    }
    const br = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-0.0095, ey + 0.008, gz + 0.003), V(0, ey + 0.012, gz + 0.004), V(0.0095, ey + 0.008, gz + 0.003)), 8, 0.0022, 6), F2); g.add(br);
  }
  // a snap-brim trilby: a pinched crown, its black band, the brim down at the front, up at the back
  if (P.trilby) {
    const felt = std({ map: feltTex(), roughness: 0.9, emissive: C(0x3a342e).multiplyScalar(0.12) }), H = new THREE.Group();
    const crown = new THREE.LatheGeometry([[0.093, 0], [0.091, 0.03], [0.088, 0.06], [0.08, 0.085], [0.062, 0.1], [0.03, 0.106], [0.001, 0.104]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
    const cp = crown.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i); let yy = y - 0.022 * Math.exp(-(x * x) / 0.0009) * ss(0.07, 0.1, y); if (z > 0) yy -= 0.012 * ss(0.06, 0.1, y) * Math.exp(-((Math.abs(x) - 0.035) ** 2) / 0.0004); cp.setY(i, yy); }
    crown.computeVertexNormals(); const cm = new THREE.Mesh(crown, felt); cm.scale.set(0.9, 1, 1.06); H.add(cm);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0935, 0.094, 0.024, 40, 1, true), std({ color: 0x141210, roughness: 0.5 })); band.scale.set(0.9, 1, 1.06); band.position.y = 0.014; H.add(band);
    const brim = new THREE.RingGeometry(0.085, 0.155, 48, 3); brim.rotateX(-Math.PI / 2);
    const bp = brim.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i), r = Math.hypot(x, z), out = clamp((r - 0.09) / 0.065); bp.setY(i, (z > 0 ? -0.016 * (z / r) : 0.012 * (-z / r)) * out + 0.006 * out * out * Math.abs(x / r)); }
    brim.computeVertexNormals(); const bm = new THREE.Mesh(brim, felt); bm.material.side = THREE.DoubleSide; bm.scale.set(0.9, 1, 1.06); H.add(bm);
    H.position.set(0, 0.052 * s, -0.004); H.rotation.x = 0.1; g.add(H);
  }
  return g;
}

// ── the body ──
export function portraitPerson({ who, desk }) {
  const P = PEOPLE[who], out = new THREE.Group(), h = P.h, k = h / 1.75;
  const sh = 1.44 * k, hip = 0.94 * k, sw = 0.19;
  const skinM = std({ color: P.skin, roughness: 0.55, emissive: C(P.skin).multiplyScalar(0.1) });
  const knit = P.top === 'knit', topM = std(knit ? { map: knitTex(), color: 0xffffff, roughness: 0.95, emissive: C(P.topCol).multiplyScalar(0.1) } : { map: twillTex(), color: 0xffffff, roughness: 0.85, emissive: C(P.topCol).multiplyScalar(0.1) });
  const legM = std({ color: knit ? 0x2e3240 : 0x2a2622, roughness: 0.85 }), shoeM = std({ color: 0x1a1512, roughness: 0.4 });
  const mesh = (geo, m) => { const x = new THREE.Mesh(geo, m); out.add(x); return x; };
  const limb = (a, b, r, m, r2 = r) => { const d = b.clone().sub(a), L = d.length(); const geo = new THREE.CylinderGeometry(r2, r, L, 20, 4); geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); geo.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); mesh(geo, m); const j = new THREE.SphereGeometry(r2, 20, 14); j.translate(b.x, b.y, b.z); mesh(j, m); };
  // legs and shoes (behind the counter, but a public that leans over sees them)
  for (const sd of [-1, 1]) { limb(V(sd * 0.095, hip, 0), V(sd * 0.1, 0.5 * k, 0.01), 0.075, legM, 0.06); limb(V(sd * 0.1, 0.5 * k, 0.01), V(sd * 0.1, 0.08, 0), 0.058, legM, 0.046); const sg = new THREE.CapsuleGeometry(0.048, 0.16, 4, 12); sg.rotateX(Math.PI / 2); sg.scale(1.1, 0.75, 1); sg.translate(sd * 0.1, 0.045, 0.05); mesh(sg, shoeM); }
  // the torso: hem, waist, chest, shoulders, to the neck's root (a coat's flare below for the trench)
  const prof = [[sw * 0.92, hip - 0.12], [sw * 0.9, hip], [sw * 0.86, hip + 0.14], [sw * 0.93, hip + 0.3], [sw * 1.0, sh - 0.14], [sw * 0.99, sh - 0.06], [sw * 0.82, sh - 0.005], [sw * 0.5, sh + 0.02], [sw * 0.3, sh + 0.035]];
  if (!knit) prof.unshift([sw * 1.12, 0.55 * k], [sw * 1.02, hip - 0.25]);
  const tg = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48); tg.scale(1, 1, 0.6); mesh(tg, topM);
  for (const sd of [-1, 1]) { const d = new THREE.SphereGeometry(0.062, 20, 16); d.scale(1, 0.85, 0.9); d.translate(sd * (sw - 0.025), sh - 0.05, 0); mesh(d, topM); }   // shoulders
  // the neck
  const ng = new THREE.CylinderGeometry(0.052, 0.06, 0.11, 24); ng.translate(0, sh + 0.05, 0.008); mesh(ng, skinM);
  if (knit) {
    const crew = new THREE.TorusGeometry(0.066, 0.014, 10, 32); crew.rotateX(Math.PI / 2); crew.scale(1, 1, 0.85); crew.rotateX(-0.12); crew.translate(0, sh + 0.025, 0.006); mesh(crew, std({ map: ribTex(), roughness: 0.95, emissive: C(P.topCol).multiplyScalar(0.1) }));
    const shirtM = std({ map: printTex(), color: 0xffffff, roughness: 0.7, emissive: C(P.collar).multiplyScalar(0.15) });
    const band = new THREE.CylinderGeometry(0.056, 0.058, 0.03, 24, 1, true); band.translate(0, sh + 0.05, 0.004); mesh(band, shirtM).material.side = THREE.DoubleSide;
    for (const sd of [-1, 1]) { const pt = new THREE.Shape(); pt.moveTo(0, 0); pt.lineTo(sd * 0.05, -0.012); pt.lineTo(sd * 0.022, -0.058); pt.lineTo(0, -0.03); pt.lineTo(0, 0); const cg = new THREE.ExtrudeGeometry(pt, { depth: 0.003, bevelEnabled: false }); cg.rotateX(-0.55); cg.translate(sd * 0.004, sh + 0.06, 0.048); mesh(cg, shirtM); }
    const v = new THREE.CircleGeometry(0.03, 3); v.rotateZ(-Math.PI / 2); v.scale(0.9, 1.2, 1); v.translate(0, sh + 0.02, 0.06); mesh(v, shirtM);   // the shirt in the sweater's neck
  } else {
    // the trench: lapels, the white shirt and dark tie in their V, the collar up behind, epaulets, double-breasted buttons, the belt
    const shirt = std({ color: P.collar, roughness: 0.6, emissive: C(P.collar).multiplyScalar(0.12) }), tie = std({ color: 0x1c1e28, roughness: 0.5 });
    const vee = new THREE.Shape(); vee.moveTo(-0.045, 0.045); vee.lineTo(0.045, 0.045); vee.lineTo(0, -0.17); vee.lineTo(-0.045, 0.045);
    const vg = new THREE.ShapeGeometry(vee); vg.translate(0, sh, 0.118); vg.rotateX(0); mesh(vg, shirt);
    const tg2 = new THREE.Shape(); tg2.moveTo(-0.009, 0.035); tg2.lineTo(0.009, 0.035); tg2.lineTo(0.014, -0.15); tg2.lineTo(0, -0.165); tg2.lineTo(-0.014, -0.15); tg2.lineTo(-0.009, 0.035);
    const tgg = new THREE.ShapeGeometry(tg2); tgg.translate(0, sh, 0.1195); mesh(tgg, tie);
    for (const sd of [-1, 1]) {
      const lp = new THREE.Shape(); lp.moveTo(sd * 0.04, 0.05); lp.lineTo(sd * 0.004, -0.17); lp.lineTo(sd * 0.075, -0.12); lp.lineTo(sd * 0.11, -0.01); lp.lineTo(sd * 0.085, 0.0); lp.lineTo(sd * 0.1, 0.04); lp.lineTo(sd * 0.04, 0.05);
      const lg = new THREE.ExtrudeGeometry(lp, { depth: 0.006, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 }); lg.rotateY(sd * -0.18); lg.translate(0, sh, 0.112); mesh(lg, topM);
      const ep = new THREE.BoxGeometry(0.05, 0.008, 0.13); ep.translate(sd * (sw - 0.04), sh + 0.008, 0); mesh(ep, topM);
      const eb = new THREE.SphereGeometry(0.007, 10, 8); eb.translate(sd * (sw - 0.045), sh + 0.014, 0.05); mesh(eb, std({ color: 0x3a2a1a, roughness: 0.4 }));
      for (const y of [sh - 0.2, sh - 0.31, sh - 0.42]) { const b = new THREE.CylinderGeometry(0.011, 0.011, 0.006, 16); b.rotateX(Math.PI / 2); b.translate(sd * 0.055, y, 0.126); mesh(b, std({ color: 0x3a2a1a, roughness: 0.35 })); }
    }
    const col = new THREE.CylinderGeometry(0.075, 0.072, 0.09, 32, 1, true, Math.PI * 0.6, Math.PI * 0.8); col.translate(0, sh + 0.055, -0.005); mesh(col, topM).material.side = THREE.DoubleSide;   // the collar, up behind
    const belt = new THREE.TorusGeometry(sw * 0.92, 0.022, 6, 40); belt.rotateX(Math.PI / 2); belt.scale(1, 1, 0.62); belt.translate(0, hip + 0.12, 0); mesh(belt, topM);
    const bk = new THREE.TorusGeometry(0.02, 0.004, 6, 4); bk.rotateZ(Math.PI / 4); bk.translate(0, hip + 0.12, sw * 0.62 + 0.02); mesh(bk, std({ color: 0x2a2018, roughness: 0.4 }));
  }
  // the arms, shoulder to elbow to wrist, the hands lying on the counter
  const top2 = desk + 0.006;
  for (const sd of [-1, 1]) {
    const S = V(sd * (sw - 0.015), sh - 0.06, 0), E = V(sd * (sw + 0.04), sh - 0.29 * k, 0.1), W = V(sd * (sw - 0.04), top2 + 0.03, 0.33);
    limb(S, E, 0.052, topM, 0.046); limb(E, W, 0.046, topM, 0.038);
    const fw = V(W.x - E.x, 0, W.z - E.z).normalize(), cuff = new THREE.CylinderGeometry(0.039, 0.04, 0.03, 20, 1, true);
    cuff.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), W.clone().sub(E).normalize())); cuff.translate(W.x, W.y, W.z); mesh(cuff, knit ? std({ map: ribTex(), roughness: 0.95, emissive: C(P.topCol).multiplyScalar(0.1) }) : topM).material.side = THREE.DoubleSide;
    hand(out, W.clone().add(fw.clone().multiplyScalar(0.012)).setY(top2 + 0.013), fw.clone().applyAxisAngle(V(0, 1, 0), sd * 0.25), sd, skinM, top2);
  }
  // the head, on the neck
  const head = buildHead(P); head.position.set(0, sh + 0.056 + P.face.h * 0.72, 0.022); head.rotation.set(P.headTilt, P.headTurn, 0); out.add(head);
  return out;
}

// a hand lying on a counter at top: a palm, four fingers of three joints, a thumb (f: toward the fingertips, along the counter)
function hand(out, C0, f, sd, m, top) {
  const up = V(0, 1, 0), r = up.clone().cross(f).normalize(), add = (g) => out.add(new THREE.Mesh(g, m));
  const basis = new THREE.Matrix4().makeBasis(r, up, f);
  const palm = new THREE.SphereGeometry(1, 24, 16); palm.scale(0.041, 0.0125, 0.05); palm.applyMatrix4(basis); palm.translate(C0.x + f.x * 0.035, top + 0.0135, C0.z + f.z * 0.035); add(palm);
  const seg = (a, b, rad) => { const d = b.clone().sub(a), L = d.length(), g = new THREE.CapsuleGeometry(rad, L, 4, 12); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); add(g); };
  const base = C0.clone().add(f.clone().multiplyScalar(0.078)).setY(top + 0.016);
  [[-0.026, 0.06, 0.0078], [-0.0088, 0.071, 0.0083], [0.0088, 0.067, 0.0081], [0.025, 0.054, 0.0074]].forEach(([o, L, rad]) => {
    const k0 = base.clone().add(r.clone().multiplyScalar(o * sd)).add(f.clone().multiplyScalar(-Math.abs(o) * 0.25));
    const spread = f.clone().applyAxisAngle(up, o * sd * 2.2);
    const k1 = k0.clone().add(spread.clone().multiplyScalar(L * 0.44)).setY(top + 0.0135);
    const k2 = k1.clone().add(spread.clone().multiplyScalar(L * 0.3)).setY(top + 0.0095);
    const k3 = k2.clone().add(spread.clone().multiplyScalar(L * 0.24)).setY(top + rad * 0.95);
    seg(k0, k1, rad); seg(k1, k2, rad * 0.93); seg(k2, k3, rad * 0.86);
  });
  const tb = C0.clone().add(r.clone().multiplyScalar(-sd * 0.034)).add(f.clone().multiplyScalar(0.015)).setY(top + 0.014), td = f.clone().applyAxisAngle(up, -sd * 0.75);
  const t1 = tb.clone().add(td.clone().multiplyScalar(0.035)).setY(top + 0.011), t2 = t1.clone().add(td.clone().multiplyScalar(0.03)).setY(top + 0.0095);
  seg(tb, t1, 0.0105); seg(t1, t2, 0.0095);
}
