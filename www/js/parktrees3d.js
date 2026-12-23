// A park's own trees (Central Park's, asked: "start on the trees"): each one where the city's lidar has it, as high and as
// wide (www/data/trees/<id>.json/.bin, design/parks/build_trees.py), in place of the guessed round ones there. Near, a trunk,
// its limbs and clumps of leaves on them (cards cut out of a painted sheet, lit as the round of the crown would be); farther
// off fewer, bigger cards; far away one lumpy crown. Six shapes: round (oak, maple, linden), elm (a vase), plane, conifer,
// blossom (cherry, crab apple: small and low), pin oak. Part of the armchair layer (bay3d.js loads it, regions3d.js parkTrees).
import * as THREE from 'three';

const NEAR = 130, MID = 1500, CELL = 120, FAR = 6500;
// where the crown starts (of the height), its outline (0 its foot … 1 its top → of its radius), bark, how thick the trunk
const SHAPES = [
  { base: 0.24, r: t => Math.sqrt(Math.max(0, 1 - (1.75 * t - 0.75) ** 2 * (t < 0.43 ? 0.8 : 1))), bark: [0.115, 0.095, 0.075], leaf: [[0.085, 0.15, 0.035], [0.12, 0.185, 0.045]], clumps: 13 },
  { base: 0.27, r: t => (0.28 + 0.72 * Math.sin(Math.min(1, t * 1.35) * 1.57)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.55) / 0.45) ** 2.4)), bark: [0.12, 0.105, 0.09], leaf: [[0.095, 0.16, 0.04], [0.125, 0.185, 0.05]], clumps: 13, vase: true },
  { base: 0.27, r: t => (0.72 + 0.28 * Math.sin(t * 3.14)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.4) / 0.6) ** 2.2)), bark: [0.34, 0.32, 0.25], leaf: [[0.115, 0.18, 0.05], [0.15, 0.21, 0.065]], clumps: 14 },
  { base: 0.1, r: t => Math.max(0.04, (1 - t) ** 0.85), bark: [0.10, 0.075, 0.06], leaf: [[0.035, 0.075, 0.035], [0.055, 0.095, 0.05]], clumps: 16, needles: true },
  { base: 0.2, r: t => Math.sqrt(Math.max(0, 1 - (1.5 * t - 0.5) ** 2)), bark: [0.10, 0.08, 0.075], leaf: [[0.10, 0.155, 0.045], [0.14, 0.17, 0.06]], clumps: 9, low: true },
  { base: 0.14, r: t => Math.sqrt(Math.max(0, 1 - t ** 1.9)) * (0.82 + 0.18 * Math.min(1, t * 5)), bark: [0.115, 0.10, 0.085], leaf: [[0.075, 0.14, 0.03], [0.10, 0.165, 0.04]], clumps: 14 },
];
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// the sheet: two sprays of leaves, one of needles, and bark (each a quarter of it)
function sheet(aniso) {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = 2 * S; const c = cv.getContext('2d'), R = rng(91);
  const leaf = (x, y, a, l, v) => {
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = `rgb(${v * 0.96 | 0},${v},${v * 0.86 | 0})`; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); c.quadraticCurveTo(l * 0.45, l * 0.42, 0, 0); c.fill();
    c.strokeStyle = `rgba(255,255,235,0.35)`; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, 0); c.lineTo(l * 0.9, 0); c.stroke(); c.restore();
  };
  for (let q = 0; q < 2; q++) {
    c.save(); c.beginPath(); c.rect(q * S + 3, 3, S - 6, S - 6); c.clip(); const cx = q * S + S / 2, cy = S / 2;
    c.strokeStyle = 'rgb(120,105,85)'; for (let k = 0; k < 9; k++) { const a = k * 0.7 + R(); c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(cx + Math.cos(a) * 50, cy + Math.sin(a) * 50, cx + Math.cos(a + 0.3) * 105, cy + Math.sin(a + 0.3) * 105); c.stroke(); }
    for (let k = 0; k < 520; k++) {   // the back ones darker, the front ones light; thin and ragged at the edge
      const a = R() * 6.28, d = Math.pow(R(), 0.62) * 108 * (0.8 + 0.2 * Math.sin(a * 5 + q * 2)), v = 105 + 120 * (k / 520) + R() * 26;
      leaf(cx + Math.cos(a) * d, cy + Math.sin(a) * d, a + (R() - 0.5) * 2.2, 11 + R() * 9, Math.min(255, v));
    }
    c.restore();
  }
  c.save(); c.beginPath(); c.rect(3, S + 3, S - 6, S - 6); c.clip();   // needles: sprays along drooping twigs
  for (let k = 0; k < 46; k++) {
    const a = R() * 6.28, x0 = S / 2 + Math.cos(a) * 20, y0 = S * 1.5 + Math.sin(a) * 20, L = 60 + R() * 42, v = 120 + k * 2.4 | 0;
    for (let s = 0; s < 1; s += 0.035) { const x = x0 + Math.cos(a) * L * s, y = y0 + Math.sin(a) * L * s; c.strokeStyle = `rgb(${v * 0.93 | 0},${v},${v * 0.92 | 0})`; c.lineWidth = 1.7; for (const o of [-0.8, 0.8]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + o) * 17, y + Math.sin(a + o) * 17); c.stroke(); } }
  }
  c.restore();
  c.fillStyle = 'rgb(190,190,190)'; c.fillRect(S, S, S, S);   // bark: ridges and furrows
  for (let k = 0; k < 900; k++) { const v = 95 + R() * 160 | 0; c.fillStyle = `rgba(${v},${v},${v},0.55)`; c.fillRect(S + R() * S, S + R() * S, 2 + R() * 4, 12 + R() * 34); }
  const im = c.getImageData(0, 0, 2 * S, 2 * S), D = im.data;   // (the clear parts leaf-coloured, so no dark rim round a leaf)
  for (let i = 0; i < D.length; i += 4) if (D[i + 3] < 8) { D[i] = 175; D[i + 1] = 180; D[i + 2] = 155; D[i + 3] = 0; }
  const t = new THREE.DataTexture(new Uint8Array(D.buffer.slice(0)), 2 * S, 2 * S); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true;
  return t;
}

// one tree, a metre high and a metre in radius (each tree its own height and radius): cards → how many leaf cards
function makeGeo(sh, seed, cards, limbs, sides) {
  const R = rng(seed), P = [], O = [], NN = [], UV = [], C = [], B = [], I = [];
  const v = (p, o, n, u, c, b) => { P.push(...p); O.push(...o); NN.push(...n); UV.push(...u); C.push(...c); B.push(b); return P.length / 3 - 1; };
  const H = t => sh.base + (0.985 - sh.base) * t;
  // where its clumps of leaves are, out near the crown's skin (and some at its heart)
  const cl = [];
  for (let k = 0; k < sh.clumps; k++) {
    const t = sh.needles ? 0.04 + 0.92 * (k / sh.clumps) : 0.1 + 0.78 * ((k + R() * 0.7) / sh.clumps), a = k * 2.4 + R() * 0.8, e = sh.r(t), d = sh.needles ? e * 0.32 : e * (k % 5 === 4 ? 0.2 : 0.52 + R() * 0.16);
    cl.push({ x: Math.cos(a) * d, y: H(t), z: Math.sin(a) * d, r: sh.needles ? Math.max(0.13, e * 0.72) : 0.34 + 0.2 * e + R() * 0.08, ry: (0.985 - sh.base) * (sh.needles ? 0.075 : 0.125 + R() * 0.045), t, a });
  }
  // the wood: x, z in radii and y in heights; its thickness (o) in radii too
  const tube = (a, b, ra, rb, c) => {
    const base = P.length / 3;
    for (const [p, r, w] of [[a, ra, 0], [b, rb, 1]]) for (let k = 0; k <= sides; k++) { const g = k / sides * 6.283, x = Math.cos(g), z = Math.sin(g); v(p, [x * r, 0, z * r], [x, 0.1, z], [0.52 + 0.46 * (k / sides), 0.52 + 0.46 * w], c, 1); }
    for (let k = 0; k < sides; k++) { const i = base + k, j = i + sides + 1; I.push(i, j, i + 1, i + 1, j, j + 1); }
  };
  const bark = sh.bark, dark = bark.map(x => x * 0.85), top = sh.needles ? 0.95 : sh.base + (0.98 - sh.base) * 0.62, mid = sh.base * 0.95, q = 0.062;
  tube([0, -0.03, 0], [0, 0.045, 0], q * 1.75, q * 1.08, bark); tube([0, 0.045, 0], [0.01, mid, 0.01], q * 1.08, q * 0.82, bark); tube([0.01, mid, 0.01], [0, top, 0], q * 0.8, q * 0.16, dark);
  if (limbs && !sh.needles) for (const c of cl) { const y0 = sh.vase ? mid * (0.85 + R() * 0.3) : Math.min(top * 0.92, mid + (c.y - mid) * 0.42), k = 0.36 + 0.14 * R(), mx = c.x * (sh.vase ? 0.4 : 0.55), mz = c.z * (sh.vase ? 0.4 : 0.55), my = y0 + (c.y - y0) * (sh.vase ? 0.62 : 0.45); tube([0, y0, 0], [mx, my, mz], q * k, q * k * 0.55, dark); tube([mx, my, mz], [c.x, c.y, c.z], q * k * 0.55, q * 0.08, dark); }
  // the leaves
  const n = Math.round(cards / cl.length);
  for (const c of cl) for (let k = 0; k < n; k++) {
    const w = 1 - 2 * (k + 0.5) / n, g = k * 2.39996 + c.a, s = Math.sqrt(1 - w * w), d = 0.5 + 0.5 * Math.pow(R(), 0.5), nx = Math.cos(g) * s, nz = Math.sin(g) * s;
    const x = c.x + nx * c.r * d, z = c.z + nz * c.r * d, y = Math.min(0.99, c.y + w * c.ry * d);
    // lit as the crown's own round, a little of the clump's; darker inside and underneath
    const cy = (y - H(0.42)) / (0.6 * (1 - sh.base)); let N = new THREE.Vector3(x * 0.75 + nx * 0.55, cy * 0.75 + w * 0.6 + 0.12, z * 0.75 + nz * 0.55).normalize();
    const out = Math.min(1, Math.hypot(x, z, cy) / 0.95), ao = (0.5 + 0.5 * out ** 1.5) * (0.62 + 0.38 * Math.min(1, Math.max(0, w * 0.5 + 0.55 + cy * 0.25))) * (0.86 + R() * 0.24);
    const size = (sh.needles ? 0.30 : 0.31) * Math.sqrt(230 / cards) * (0.8 + R() * 0.45) * (sh.needles ? 0.5 + 0.7 * (1 - c.t) : 1);
    // the card faces out, tipped at random
    const f = new THREE.Vector3(nx + (R() - 0.5) * 0.9, w * 0.8 + (R() - 0.3) * 0.7, nz + (R() - 0.5) * 0.9).normalize(), u = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).cross(f).normalize(), t = f.clone().cross(u);
    const q0 = sh.needles ? [0, 0.5] : [R() < 0.5 ? 0 : 0.5, 0], i = P.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) v([x, y, z], [(u.x * a + t.x * b) * size, (u.y * a + t.y * b) * size, (u.z * a + t.z * b) * size], [N.x, N.y, N.z], [q0[0] + (a * 0.49 + 0.5) * 0.5, q0[1] + (b * 0.49 + 0.5) * 0.5], [ao, ao, ao], 0);
    I.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const G = new THREE.BufferGeometry(); const A = (k, a, n) => G.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
  A('position', P, 3); A('aOff', O, 3); A('normal', NN, 3); A('uv', UV, 2); A('color', C, 3); A('aBark', B, 1); G.setIndex(I); return G;
}
// far off: the crown's outline turned, lumpy
function farGeo(sh, seed) {
  const R = rng(seed), P = [], NN = [], C = [], I = [], T = sh.needles ? [0, 0.3, 0.65, 1] : [0, 0.14, 0.42, 0.72, 0.92, 1], S = 8;
  T.forEach((t, j) => { for (let k = 0; k < S; k++) { const a = (k + (j % 2) * 0.5) / S * 6.283, r = (j === T.length - 1 ? 0.12 : Math.max(0.12, sh.r(t))) * (0.84 + R() * 0.3), y = sh.base * 0.9 + (0.99 - sh.base * 0.9) * t + (j ? (R() - 0.5) * 0.05 : 0), up = (t - 0.4) * 1.9; P.push(Math.cos(a) * r, y, Math.sin(a) * r); const L = Math.hypot(1, up); NN.push(Math.cos(a) / L, up / L, Math.sin(a) / L); const c = (0.36 + 0.34 * t) * (0.8 + R() * 0.34); C.push(c, c, c); } });
  for (let j = 0; j < T.length - 1; j++) for (let k = 0; k < S; k++) { const a = j * S + k, b = j * S + (k + 1) % S, c = a + S, d = b + S; if (j % 2) I.push(a, c, d, a, d, b); else I.push(a, c, b, b, c, d); }
  for (const j of [0, T.length - 1]) for (let k = 1; k < S - 1; k++) { const b = j * S; if (j) I.push(b, b + k + 1, b + k); else I.push(b, b + k, b + k + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); return G;
}
function materials(aniso) {
  const near = new THREE.MeshLambertMaterial({ map: sheet(aniso), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
  near.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aOff; attribute float aBark; varying float vBark;')
      // (a card, and the wood's thickness, are in radii whichever way: the tree's height doesn't stretch them)
      .replace('#include <begin_vertex>', `float hk = length(instanceMatrix[0].xyz) / length(instanceMatrix[1].xyz);
        vec3 transformed = position + aOff * vec3(1.0, hk, 1.0); vBark = aBark;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(normal.x, normal.y / max(0.15, length(instanceMatrix[0].xyz) / length(instanceMatrix[1].xyz) * 1.6), normal.z);')
      .replace('#include <color_vertex>', '#include <color_vertex>\n if (aBark > 0.5) vColor.rgb = color.rgb * 2.4;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBark;')
      // (smaller copies of a leaf fade out: they are filled in again, or a tree would thin with distance)
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 tx = vMapUv * 512.0; float lod = 0.5 * log2(max(1.0, max(dot(dFdx(tx), dFdx(tx)), dot(dFdy(tx), dFdy(tx))))); diffuseColor.a = vBark > 0.5 ? 1.0 : diffuseColor.a * (1.0 + lod * 0.3); }`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); normal = normalize(normalize(vNormal) + upV * (vBark > 0.5 ? 0.35 : 0.75));');   // (both faces of a card lit alike)
  };
  near.customProgramCacheKey = () => 'parktree';
  const far = new THREE.MeshLambertMaterial({ vertexColors: true });
  far.onBeforeCompile = s => {   // a far crown's clumps: light and dark a couple of metres across
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTw;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTw = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vTw; float tH(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float tN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(tH(i), tH(i + vec3(1,0,0)), f.x), mix(tH(i + vec3(0,1,0)), tH(i + vec3(1,1,0)), f.x), f.y), mix(mix(tH(i + vec3(0,0,1)), tH(i + vec3(1,0,1)), f.x), mix(tH(i + vec3(0,1,1)), tH(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n { vec3 q = mod(vTw, 512.0); diffuseColor.rgb *= 0.5 + 0.62 * tN(q * 0.62) + 0.38 * tN(q * 1.9); }');
  };
  far.customProgramCacheKey = () => 'parktreefar';
  return { near, far };
}

// → { credit, covers(x, z): this ground's trees are ours, dirty(): the ground has changed, update(camera, on, cut), spots }
// ground(x, z) → the height there, or null while that tile isn't in
export async function makeParkTrees({ scene, url, wx, wz, ground, aniso = 4 }) {
  const [J, buf] = await Promise.all([fetch(url + '.json').then(r => { if (!r.ok) throw new Error(url); return r.json(); }), fetch(url + '.bin').then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })]);
  const D = new DataView(buf), n = J.count, X = new Float32Array(n), Y = new Float32Array(n).fill(NaN), Z = new Float32Array(n), H = new Float32Array(n), Ra = new Float32Array(n), Kd = new Uint8Array(n), Sd = new Uint8Array(n), Col = new Float32Array(n * 3);
  // (across the grid the longitude is even, and so close enough is the latitude: over the park the difference is under 5 cm)
  const cells = new Map(), geoLat = r => { const f = r / J.ny, m = a => Math.log(Math.tan(Math.PI / 4 + a * Math.PI / 360)), y = m(J.north) + (m(J.south) - m(J.north)) * f; return (2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180 / Math.PI; };
  for (let i = 0; i < n; i++) {
    const o = i * 8; X[i] = wx(J.west + (J.east - J.west) * D.getUint16(o, true) / J.nx); Z[i] = wz(geoLat(D.getUint16(o + 2, true)));
    H[i] = D.getUint8(o + 4) / 5; Ra[i] = Math.min(D.getUint8(o + 5) / 10 * 1.12, H[i] * 0.62); Kd[i] = D.getUint8(o + 6); Sd[i] = D.getUint8(o + 7);
    const [a, b] = SHAPES[Kd[i]].leaf, f = (Sd[i] % 16) / 15, g = 0.86 + (Sd[i] >> 4) / 15 * 0.3; for (let k = 0; k < 3; k++) Col[i * 3 + k] = (a[k] + (b[k] - a[k]) * f) * g * 2.6;
    const k = `${Math.floor(X[i] / CELL)},${Math.floor(Z[i] / CELL)}`; (cells.get(k) || cells.set(k, { x: (Math.floor(X[i] / CELL) + 0.5) * CELL, z: (Math.floor(Z[i] / CELL) + 0.5) * CELL, ids: [] }).get(k)).ids.push(i);
  }
  const poly = J.park.map(([lo, la]) => [wx(lo), wz(la)]), bx = [Math.min(...poly.map(p => p[0])), Math.max(...poly.map(p => p[0])), Math.min(...poly.map(p => p[1])), Math.max(...poly.map(p => p[1]))];
  const covers = (x, z) => { if (x < bx[0] || x > bx[1] || z < bx[2] || z > bx[3]) return false; let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
  const M = materials(aniso), group = new THREE.Group(); group.name = 'parktrees'; scene.add(group);
  const mk = (g, m, cap) => { const im = new THREE.InstancedMesh(g, m, cap); im.count = 0; im.visible = false; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.setColorAt(0, new THREE.Color(1, 1, 1)); group.add(im); return im; };
  const of = SHAPES.map((_, k) => Kd.reduce((a, q) => a + (q === k), 0));
  const L = SHAPES.map((sh, k) => ({
    near: [0, 1].map(v => mk(makeGeo(sh, 1201 + k * 37 + v * 911, 540, true, 7), M.near, Math.min(of[k], 700))),
    mid: [0, 1].map(v => mk(makeGeo(sh, 1201 + k * 37 + v * 911, 78, false, 4), M.near, of[k])),
    far: [mk(farGeo(sh, 77 + k * 13), M.far, of[k])],
  }));
  const all = L.flatMap(l => [...l.near, ...l.mid, ...l.far]);
  let at = null, stale = true, cutWas = null;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  return {
    credit: J.credit, covers, count: n, get drawn() { return L.map(l => [l.near[0].count + l.near[1].count, l.mid[0].count + l.mid[1].count, l.far[0].count]); },
    dirty() { stale = true; },
    update(cam, on, cut = -Infinity) {
      const p = cam.position, moved = !at || Math.hypot(p.x - at.x, p.y - at.y, p.z - at.z) > Math.min(60, 6 + Math.max(0, p.y) * 0.06);
      if (!stale && !moved && cut === cutWas && on === group.visible) return;
      if (stale) { for (const c of cells.values()) for (const i of c.ids) { const g = ground(X[i], Z[i]); Y[i] = g == null || g < -3 ? NaN : g - 0.15; } stale = false; }
      at = p.clone(); cutWas = cut; group.visible = on; for (const im of all) im.count = 0;
      if (on) for (const c of cells.values()) {
        const dc = Math.hypot(c.x - p.x, c.z - p.z); if (dc > FAR) continue;
        for (const i of c.ids) {
          if (!(Y[i] > cut)) continue;
          const d = Math.hypot(X[i] - p.x, Y[i] + H[i] * 0.5 - p.y, Z[i] - p.z), l = L[Kd[i]], v = Sd[i] & 1; let im = d < NEAR ? l.near[v] : d < MID ? l.mid[v] : l.far[0];
          if (im.count >= im.instanceMatrix.count) im = l.far[0]; if (im.count >= im.instanceMatrix.count) continue;
          pv.set(X[i], Y[i], Z[i]); sc.set(Ra[i], H[i], Ra[i]); q.setFromAxisAngle(up, Sd[i] * 0.0246 * 7); const k = im.count++;
          im.setMatrixAt(k, m4.compose(pv, q, sc)); im.setColorAt(k, col.setRGB(Col[i * 3], Col[i * 3 + 1], Col[i * 3 + 2]));
        }
      }
      for (const im of all) { im.visible = im.count > 0; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
    },
  };
}
