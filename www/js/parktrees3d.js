// A park's own trees (Central Park's, asked: "start on the trees"; then "super fake looking", v1340): each one where the
// city's lidar has it, as high and as wide, and its own green from the USDA's summer photo (www/data/trees/<id>.json/.bin,
// design/parks/build_trees.py). Near: a trunk whose limbs fork and fork again toward the light (grown into the kind's
// outline), each twig's end a spray of its kind's leaves. Farther: that same tree's picture from the side you see it from,
// with its depth and its slopes, so the light and its neighbours fall on it as on the real one. The sun is traced through
// the whole canopy: a crown shades the next, and the ground. Part of the armchair layer (bay3d.js loads it).
import * as THREE from 'three';
import { sliced } from './slice.js';

const NEAR = 105, CELL = 120, FAR = 6500, CARDS = 780;
// h, w: the size a kind is grown at, m (height, crown's radius); base: where its crown starts (of the height); r: its outline
// (0 its foot … 1 its top → of its radius); up: how its limbs climb; leaf, bark: its pictures on the sheet; vars: how many are grown
const dome = t => Math.sqrt(Math.max(0, 1 - (1.7 * t - 0.7) ** 2));
const SHAPES = [
  { h: 18, w: 6.2, base: 0.2, r: dome, up: 0.10, leaf: 0, bark: 0, tint: [0.15, 0.125, 0.10], vars: 2 },
  { h: 19, w: 6.8, base: 0.2, r: t => (0.3 + 0.7 * Math.sin(Math.min(1, t * 1.3) * 1.57)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.55) / 0.45) ** 2.4)), up: 0.4, leaf: 2, bark: 0, tint: [0.17, 0.15, 0.13], vars: 1 },
  { h: 21, w: 6.8, base: 0.24, r: t => (0.72 + 0.28 * Math.sin(t * 3.14)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.4) / 0.6) ** 2.2)), up: 0.18, leaf: 0, bark: 1, tint: [0.42, 0.41, 0.33], vars: 2 },
  { h: 15, w: 3.4, base: 0.07, r: t => Math.max(0.03, (1 - t) ** 0.9), up: 0, leaf: 3, bark: 0, tint: [0.14, 0.10, 0.08], vars: 1, fir: true },
  { h: 7, w: 3.6, base: 0.2, r: t => Math.sqrt(Math.max(0, 1 - (1.5 * t - 0.5) ** 2)), up: 0.05, leaf: 2, bark: 0, tint: [0.13, 0.10, 0.095], vars: 1 },
  { h: 18, w: 5.4, base: 0.14, r: t => Math.sqrt(Math.max(0, 1 - t ** 1.9)) * (0.82 + 0.18 * Math.min(1, t * 5)), up: -0.05, leaf: 1, bark: 0, tint: [0.14, 0.125, 0.11], vars: 1 },
  // (v1344) a shrub on a bank, grown at twice its size and more: leaves from the ground up
  { h: 4.6, w: 3.4, base: 0.03, r: t => Math.sqrt(Math.max(0, 1 - t ** 2.4)), up: 0.12, leaf: 2, bark: 0, tint: [0.12, 0.10, 0.08], vars: 2, cards: 420 },
];
const SHRUB = SHAPES.length - 1;
const AZ = 8, EL = 4, TILE = 160;   // the pictures of a far tree: from so many sides, at 0 30 60 90 degrees up
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ── The sheet: sprays of leaves (maple and plane, pin oak, elm and cherry, fir), and bark (furrowed; the plane's, in flakes) ──
const Q = 512;
function sheet(aniso) {
  const cv = document.createElement('canvas'); cv.width = 4 * Q; cv.height = 2 * Q; const c = cv.getContext('2d', { willReadFrequently: true }), R = rng(911);
  const lobes = (n, deep, wide) => { const p = []; for (let k = 0; k < n; k++) { const a = (k / (n - 1) - 0.5) * wide, l = 1 - Math.abs(k / (n - 1) - 0.5) * 0.75; p.push([a - 0.13, l * 0.72], [a, l], [a + 0.13, l * 0.72]); if (k < n - 1) p.push([a + wide / (n - 1) / 2, deep]); } return p; };
  const outline = [
    () => { const p = lobes(5, 0.42, 3.5); c.moveTo(0, 0); for (const [a, l] of p) c.lineTo(0.34 + Math.cos(a) * l * 0.66, Math.sin(a) * l * 0.62); c.closePath(); },
    () => { c.moveTo(0, 0); for (const s of [1, -1]) { const P = [[0.12, 0.05], [0.16, 0.24], [0.3, 0.06], [0.4, 0.36], [0.52, 0.07], [0.66, 0.33], [0.72, 0.06], [0.88, 0.15], [1, 0]]; for (const [x, y] of s > 0 ? P : P.slice(0, -1).reverse()) c.lineTo(x, y * s); } c.closePath(); },
    () => { c.moveTo(0, 0); c.bezierCurveTo(0.12, -0.34, 0.62, -0.36, 1, 0); c.bezierCurveTo(0.62, 0.36, 0.12, 0.34, 0, 0); },
  ];
  const leaf = (kind, x, y, a, l, v, warm) => {   // one leaf: a light half and a dark, its veins, its shadow on those behind
    c.save(); c.translate(x, y); c.rotate(a); c.scale(l, l * (0.6 + R() * 0.4));
    const col = k => `rgb(${Math.min(255, v * k * (0.93 + warm)) | 0},${Math.min(255, v * k) | 0},${Math.min(255, v * k * (0.88 - warm)) | 0})`;
    const g = c.createLinearGradient(0, -0.35, 0, 0.35); g.addColorStop(0, col(1.1)); g.addColorStop(0.48, col(1)); g.addColorStop(0.52, col(0.8)); g.addColorStop(1, col(0.88));
    c.shadowColor = 'rgba(0,0,0,0.42)'; c.shadowBlur = 7; c.shadowOffsetX = 2; c.shadowOffsetY = 5; c.fillStyle = g; c.beginPath(); outline[kind](); c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(255,255,225,0.30)'; c.lineWidth = 0.022; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.92, 0); for (const s of [0.3, 0.5, 0.68]) for (const m of [-1, 1]) { c.moveTo(s * 0.8, 0); c.lineTo(s * 0.8 + 0.2, m * 0.2); } c.stroke(); c.restore();
  };
  for (let q = 0; q < 3; q++) {   // a twig up from the foot of its square, side twigs, leaves either side
    c.save(); c.beginPath(); c.rect(q * Q + 5, 5, Q - 10, Q - 10); c.clip();
    const cx = q * Q + Q / 2, size = [43, 47, 33][q], at = [];
    const twig = (x, y, a, L, w, d) => {
      const n = Math.round(L / 11.5); c.strokeStyle = 'rgb(112,98,78)'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y);
      for (let k = 1; k <= n; k++) { a += (R() - 0.5) * 0.16; x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; c.lineTo(x, y); const s = k % 2 ? 1 : -1; if (k > 1 || d) at.push([x, y, a + s * (0.75 + R() * 0.5), d], [x + Math.cos(a + s * 1.1) * 20, y + Math.sin(a + s * 1.1) * 20, a + s * (0.4 + R() * 0.7), d]); if (!d && k > 2 && k < n - 2 && k % 3 === 0) at.push([x, y, a + s * 0.8, 'twig', L * (0.52 - 0.3 * k / n) + 50]); }
      c.stroke(); at.push([x, y, a, d]);
    };
    twig(cx, Q - 8, -1.57, Q * 0.72, 6, 0); for (const t of at.filter(t => t[3] === 'twig')) twig(t[0], t[1], t[2], t[4], 3.5, 1);
    const gap = (x, y) => Math.sin(x * 0.041 + q * 2) * Math.sin(y * 0.037 + q) + Math.sin(x * 0.09 + y * 0.07) * 0.4, L = at.filter(t => t[3] !== 'twig' && R() > 0.2 && gap(t[0], t[1]) < 0.42); L.sort(() => R() - 0.5);
    L.forEach(([x, y, a], i) => leaf(q, x, y, a + (R() - 0.5) * 0.7, size * (0.72 + R() * 0.5), 150 + 78 * (i / L.length) + (R() - 0.5) * 40, (R() - 0.35) * 0.14));
    c.restore();
  }
  c.save(); c.beginPath(); c.rect(3 * Q + 5, 5, Q - 10, Q - 10); c.clip();   // fir: flat drooping sprays of needles
  const spray = (x, y, a, L, d) => { const n = Math.round(L / 4); for (let k = 0; k < n; k++) { a += (R() - 0.5) * 0.04; x += Math.cos(a) * 4; y += Math.sin(a) * 4; const v = 130 + R() * 85 | 0; c.lineWidth = 2.6; for (const s of [-1, 1]) { c.strokeStyle = `rgb(${v * 0.92 | 0},${v},${v * 0.94 | 0})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + s * 0.95) * 19, y + Math.sin(a + s * 0.95) * 19); c.stroke(); } if (d && k % 10 === 5 && k < n - 6) for (const s of [-1, 1]) spray(x, y, a + s * 0.85, (n - k) * 2.1 + 24, d - 1); } };
  spray(3.5 * Q, Q - 10, -1.57, Q * 0.86, 2); c.restore();
  // bark: ridges that part and join; and the plane's, olive and cream where it has flaked
  c.fillStyle = 'rgb(130,128,124)'; c.fillRect(0, Q, Q, Q);
  for (let k = 0; k < 520; k++) { let x = R() * Q, y = Q + R() * Q; const v = 130 + R() * 120 | 0, L = 5 + R() * 9; c.strokeStyle = `rgba(${v},${v * 0.97 | 0},${v * 0.92 | 0},0.75)`; c.lineWidth = 3 + R() * 7; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < L; i++) { x += (R() - 0.5) * 7; y += 9; c.lineTo(x, Math.min(2 * Q, y)); } c.stroke(); }
  for (let k = 0; k < 260; k++) { let x = R() * Q, y = Q + R() * Q; c.strokeStyle = 'rgba(48,45,42,0.42)'; c.lineWidth = 1.5 + R() * 2.5; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < 8; i++) { x += (R() - 0.5) * 6; y += 8; c.lineTo(x, Math.min(2 * Q, y)); } c.stroke(); }
  c.save(); c.beginPath(); c.rect(Q, Q, Q, Q); c.clip(); c.fillStyle = 'rgb(196,194,170)'; c.fillRect(Q, Q, Q, Q);
  for (let k = 0; k < 330; k++) { const x = Q + R() * Q, y = Q + R() * Q, a = 9 + R() * 26, p = R(); c.fillStyle = p < 0.35 ? 'rgba(128,128,98,0.85)' : p < 0.6 ? 'rgba(104,96,80,0.8)' : p < 0.85 ? 'rgba(222,218,192,0.85)' : 'rgba(160,162,128,0.85)'; c.beginPath(); for (let i = 0; i < 9; i++) { const g = i / 9 * 6.283, r = a * (0.65 + R() * 0.5); c.lineTo(x + Math.cos(g) * r * 0.75, y + Math.sin(g) * r * 1.25); } c.fill(); }
  c.restore();
  const im = c.getImageData(0, 0, 4 * Q, 2 * Q), D = im.data;   // (the clear parts leaf-coloured, so no dark rim round a leaf)
  for (let i = 0; i < D.length; i += 4) if (D[i + 3] < 90) { D[i] = 168; D[i + 1] = 178; D[i + 2] = 150; if (D[i + 3] < 8) D[i + 3] = 0; }
  const t = new THREE.DataTexture(new Uint8Array(D.buffer.slice(0)), 4 * Q, 2 * Q); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true;
  return t;
}

// ── Growing one ── → its joints { x, y, z, p: the one it grew from, r: how thick }, in metres
function grow(sh, seed) {
  const R = rng(seed), N = [], H = sh.h, W = sh.w, y0 = sh.base * H, yOf = t => y0 + (H - 0.5 - y0) * t;
  const add = (x, y, z, p) => { N.push({ x, y, z, p, kids: 0 }); if (p >= 0) N[p].kids++; return N.length - 1; };
  if (sh.fir) {   // one straight stem, whorls of limbs that sag and lift at the tip
    let p = -1; const stem = []; for (let y = -0.4; y < H; y += 0.42) { p = add(0, y, 0, p); stem.push(p); }
    for (const s of stem) { const y = N[s].y, t = (y - y0) / (H - y0); if (t < 0) continue; const n = t > 0.85 ? 3 : 5, a0 = R() * 6.28; for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.283 + R() * 0.5, L = W * sh.r(t) * (0.75 + R() * 0.3), m = Math.max(1, Math.round(L / 0.6)); let q = s; for (let i = 1; i <= m; i++) { const f = i / m; q = add(Math.cos(a) * L * f, y - 0.24 * L * f + 0.16 * L * f * f, Math.sin(a) * L * f, q); } } }
  } else {
    // where there is light to reach for: thick in a score of clumps out by the crown's skin, thin between
    const P = [], cl = []; for (let k = 0; k < 24; k++) { const t = 0.06 + 0.88 * ((k + R()) / 24), a = k * 2.4 + R(), d = sh.r(t) * W * (0.55 + R() * 0.32); cl.push([Math.cos(a) * d, yOf(t), Math.sin(a) * d, W * (0.2 + R() * 0.13)]); }
    for (let tries = 0; P.length < 620 && tries < 20000; tries++) {
      let x, y, z; if (R() < 0.72) { const [a, b, c, s] = cl[tries % 24], g = () => (R() + R() + R() - 1.5) * 1.25 * s; x = a + g(); y = b + g() * 0.72; z = c + g(); } else { const t = R(), a = R() * 6.283, d = Math.sqrt(0.12 + 0.88 * R()) * sh.r(t) * W; x = Math.cos(a) * d; y = yOf(t); z = Math.sin(a) * d; }
      const t = (y - y0) / (H - 0.5 - y0); if (t > 0 && t < 1 && Math.hypot(x, z) < sh.r(t) * (W - 0.5)) P.push({ x, y, z, n: 0, d: 1e9 });
    }
    const near = i => { const n = N[i]; for (const p of P) { const d = (p.x - n.x) ** 2 + (p.y - n.y) ** 2 + (p.z - n.z) ** 2; if (d < p.d) { p.d = d; p.n = i; } } };
    let p = -1, x = 0, z = 0; const lead = H * (sh.up > 0.3 ? sh.base * 1.15 : sh.base + (1 - sh.base) * 0.34);
    for (let y = -0.4; y < lead; y += 0.55) { x += (R() - 0.5) * 0.09; z += (R() - 0.5) * 0.09; p = add(x, y, z, p); if (y > y0 * 0.8) near(p); }
    if (!N.some((_, i) => P.some(q => q.n === i && q.d < 1e9))) near(p);
    const STEP = 0.55, KILL = 0.8 ** 2;
    for (let it = 0; it < 70 && P.length && N.length < 1900; it++) {
      const G = new Map(); for (const q of P) { const n = N[q.n], d = Math.sqrt(q.d) || 1; let g = G.get(q.n); if (!g) G.set(q.n, g = [0, 0, 0]); g[0] += (q.x - n.x) / d; g[1] += (q.y - n.y) / d; g[2] += (q.z - n.z) / d; }
      const first = N.length;
      for (const [i, g] of G) { const n = N[i], l = Math.hypot(...g) || 1, dx = g[0] / l + (R() - 0.5) * 0.35, dy = g[1] / l + sh.up + (R() - 0.5) * 0.3, dz = g[2] / l + (R() - 0.5) * 0.35, m = STEP / Math.hypot(dx, dy, dz); if (n.kids < 4) add(n.x + dx * m, n.y + dy * m, n.z + dz * m, i); }
      for (let i = first; i < N.length; i++) near(i);
      for (let k = P.length - 1; k >= 0; k--) if (P[k].d < KILL) P.splice(k, 1);
    }
  }
  // each limb as thick as those it carries want
  const E = 2.35, acc = new Float64Array(N.length); for (let i = N.length - 1; i >= 0; i--) { const n = N[i]; n.r = n.kids ? acc[i] ** (1 / E) : 0.014; if (n.p >= 0) acc[n.p] += n.r ** E; }
  const want = H * (sh.fir ? 0.0125 : 0.0185), f = want / N[1].r; for (const n of N) { const k = Math.min(1, n.r / N[1].r); n.r *= 1 + (f - 1) * k ** 0.45; if (n.y < 0.8 && n.r > 0.05) n.r *= 1 + 0.22 * (1 - Math.max(0, n.y) / 0.8) ** 2; }
  return N;
}
// one tree, 1 high and 1 in radius (each tree its own height and radius); wood's thickness and the sprays (aOff) in radii
function makeGeo(sh, seed) {
  const R = rng(seed + 5), N = grow(sh, seed), H = sh.h, W = sh.w, y0 = sh.base * H, P = [], O = [], NN = [], UV = [], C = [], B = [], I = [];
  const v = (x, y, z, ox, oy, oz, nx, ny, nz, u, w, c, b) => { P.push(x / W, y / H, z / W); O.push(ox / W, oy / W, oz / W); NN.push(nx, ny, nz); UV.push(u, w); C.push(...c); B.push(b); return P.length / 3 - 1; };
  const deep = (x, y, z) => { const t = Math.min(1, Math.max(0, (y - y0) / (H - y0))), e = Math.max(0.3, sh.r(t) * W); return Math.min(1, Math.max(Math.hypot(x, z) / e, (t - 0.45) / 0.55)); };   // 0 at the heart … 1 at the skin
  // the wood, limb by limb: the thicker way on is the same limb
  const kids = N.map(() => []); N.forEach((n, i) => { if (n.p >= 0) kids[n.p].push(i); });
  const limb = (i, from) => {
    const path = from >= 0 ? [from] : []; let k = i; for (;;) { path.push(k); const ks = kids[k].slice().sort((a, b) => N[b].r - N[a].r); for (const o of ks.slice(1)) if (N[o].r > 0.017) limb(o, k); if (!ks.length || N[ks[0]].r <= 0.0155) break; k = ks[0]; }
    const r0 = N[i].r, S = r0 > 0.16 ? 9 : r0 > 0.06 ? 5 : 3, thin = r0 < 0.05 ? 2 : 1, pts = path.filter((_, j) => j === 0 || j === path.length - 1 || j % thin === 0); let row = -1, run = 0;
    pts.forEach((j, m) => {
      const n = N[j], a = N[pts[Math.max(0, m - 1)]], b = N[pts[Math.min(pts.length - 1, m + 1)]], d = new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z).normalize(), u = new THREE.Vector3(Math.abs(d.y) > 0.8 ? 1 : 0, Math.abs(d.y) > 0.8 ? 0 : 1, 0).cross(d).normalize(), w = d.clone().cross(u);
      if (m) run += Math.hypot(n.x - a.x, n.y - a.y, n.z - a.z); const r = m === 0 && from >= 0 ? r0 : n.r, base = P.length / 3, vv = run / 2.2 % 2, ao = 0.55 + 0.45 * (n.y < y0 ? 1 : deep(n.x, n.y, n.z)), c = sh.tint.map(x => x * ao);
      for (let s = 0; s <= S; s++) { const g = s / S * 6.283, x = Math.cos(g), z = Math.sin(g), nx = u.x * x + w.x * z, ny = u.y * x + w.y * z, nz = u.z * x + w.z * z, k = r * (r > 0.16 ? 1 + 0.09 * Math.sin(g * 3 + j * 0.2) : 1); v(n.x, n.y, n.z, nx * k, ny * k, nz * k, nx, ny, nz, (sh.bark + 0.02 + 0.96 * Math.min(1, r * 3) * (s / S)) / 4, 0.51 + 0.48 * (vv > 1 ? 2 - vv : vv), c, 1); }
      if (row >= 0) for (let s = 0; s < S; s++) { const p = row + s, q = base + s; I.push(p, q, p + 1, p + 1, q, q + 1); } row = base;
    });
  };
  limb(0, -1);
  // the leaves: a spray on each thin twig, pointing as it does, spread to the light
  const tips = N.map((n, i) => i).filter(i => N[i].p >= 0 && N[i].y > y0 && (sh.fir ? Math.hypot(N[i].x, N[i].z) > 0.12 : N[i].r < 0.034)), want = sh.fir ? Math.max(CARDS, tips.length) : sh.cards || CARDS, S = sh.fir ? 0.62 : sh.h < 10 ? 0.5 : 0.8;
  const wood = I.length;
  for (let k = 0; k < want && tips.length; k++) {
    const i = k < tips.length ? tips[Math.floor(k * tips.length / Math.min(want, tips.length))] : tips[Math.floor(R() * tips.length)], n = N[i], p = N[n.p], t = (n.y - y0) / (H - y0), hr = Math.hypot(n.x, n.z) || 1, out = new THREE.Vector3(n.x / hr, (t - 0.35) * 1.5, n.z / hr).normalize();
    const d = new THREE.Vector3(n.x - p.x, n.y - p.y, n.z - p.z).normalize().multiplyScalar(0.55).addScaledVector(out, 0.45).add(new THREE.Vector3((R() - 0.5) * 1.1, (R() - 0.5) * 0.8 - (sh.fir ? 0.05 : 0.12), (R() - 0.5) * 1.1)).normalize();
    const u = new THREE.Vector3((R() - 0.5) * 1.3, 0.75, (R() - 0.5) * 1.3).addScaledVector(out, 0.5), s = d.clone().cross(u).normalize(), f = s.clone().cross(d), z = S * (0.8 + R() * 0.45);
    const nn = out.clone().multiplyScalar(0.8).addScaledVector(f, 0.55).normalize(), e = deep(n.x, n.y, n.z), ao = (0.46 + 0.54 * e ** 1.6) * (0.74 + 0.26 * Math.min(1, t * 1.6)) * (0.88 + R() * 0.24), c = [ao, ao, ao], tile = sh.leaf, m = P.length / 3;
    for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const lb = (b * 2 - 0.12) * z, dr = b * b * -0.22 * z; v(n.x, n.y, n.z, s.x * a * z + d.x * lb, s.y * a * z + d.y * lb + dr, s.z * a * z + d.z * lb, nn.x, nn.y, nn.z, (tile + 0.5 + a * 0.49) / 4, (0.99 - b * 0.98) / 2, c, 0); }
    I.push(m, m + 1, m + 2, m, m + 2, m + 3);
  }
  const G = new THREE.BufferGeometry(), A = (k, a, n) => G.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
  // (three.js turns a normal by the tree's stretch: so that at the size it was grown it comes out as it was)
  for (let i = 0; i < NN.length; i += 3) { NN[i] *= W; NN[i + 1] *= H; NN[i + 2] *= W; }
  A('position', P, 3); A('aOff', O, 3); A('normal', NN, 3); A('uv', UV, 2); A('color', C, 3); A('aBark', B, 1); G.setIndex(I); G.userData = { wood: wood / 3, joints: N.length }; return G;
}

// ── The sun through the canopy ── uTop: the crowns' tops over the park, m (r), and the ground (g)
const SUNLIT = `uniform sampler2D uTop; uniform vec4 uTopRect; uniform vec3 uSun; uniform float uTopY;
  float sunlit(vec3 w, float bias) { float o = 0.0, s = 1.3; vec3 L = normalize(vec3(uSun.x, max(uSun.y, 0.12), uSun.z));
    for (int i = 0; i < 9; i++) { vec3 p = w + L * s; float h = textureLod(uTop, (p.xz - uTopRect.xy) / uTopRect.zw, 0.0).r + uTopY; o = max(o, smoothstep(0.0, 2.6 + s * 0.05, h - p.y - bias) * (1.0 - 0.012 * s)); s *= 1.52; }
    return 1.0 - o; }`;
const HASH = `float tH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`;
// leaves let light through: brighter, yellower, looked at toward the sun
const LEAFLIGHT = (lit, leaf) => `#include <lights_fragment_end>
  { float su = mix(1.0, ${lit}, 0.9); reflectedLight.directDiffuse *= su; { float dn = smoothstep(0.35, -0.8, dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz))); reflectedLight.indirectDiffuse *= mix(vec3(1.7), mix(vec3(1.35, 1.35, 1.15), vec3(2.7, 2.9, 1.7), dn), ${leaf}); }   // (a leaf seen from below glows)
    #if NUM_DIR_LIGHTS > 0
    vec3 sd = directionalLights[0].direction, vd = normalize(vViewPosition); float back = max(0.0, -dot(sd, vd));
    reflectedLight.directDiffuse += ${leaf} * (0.25 + 0.75 * su) * directionalLights[0].color * diffuseColor.rgb * vec3(1.35, 1.12, 0.6) * RECIPROCAL_PI * (0.25 + 1.0 * back * back);
    #endif
  }`;

function nearMaterial(map, U) {
  const m = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aOff; attribute float aBark; varying float vBark; varying vec3 vTw;')
      // (a spray, and the wood's thickness, are in radii whichever way: the tree's height doesn't stretch them)
      .replace('#include <begin_vertex>', `float hk = length(instanceMatrix[0].xyz) / length(instanceMatrix[1].xyz);
        vec3 transformed = position + aOff * vec3(1.0, hk, 1.0); vBark = aBark; vTw = (instanceMatrix * vec4(transformed, 1.0)).xyz;`)
      .replace('#include <color_vertex>', '#include <color_vertex>\n if (aBark > 0.5) vColor.rgb = color.rgb * 2.6;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vBark; varying vec3 vTw;\n${SUNLIT}`)
      // (smaller copies of a leaf fade out: they are filled in again, or a tree would thin with distance)
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 tx = vMapUv * vec2(${4 * Q}.0, ${2 * Q}.0); float lod = 0.5 * log2(max(1.0, max(dot(dFdx(tx), dFdx(tx)), dot(dFdy(tx), dFdy(tx))))); diffuseColor.a = vBark > 0.5 ? 1.0 : diffuseColor.a * (1.0 + lod * 0.22); }`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);')   // (both faces of a spray lit alike)
      .replace('#include <lights_fragment_end>', LEAFLIGHT('sunlit(vTw, 0.9)', '(1.0 - vBark)'));
  };
  m.customProgramCacheKey = () => 'parktree2';
  return m;
}

// ── A far tree: pictures of the near one ── col: its colour (a: how much is there); nrm: which way it faces (rg), how near (b), leaf or wood (a)
function picture(renderer, geos, map) {
  const w = AZ * EL * TILE, h = geos.length * TILE, opt = { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter };
  const out = [0, 1].map(() => { const t = new THREE.WebGLRenderTarget(w, h, opt); t.texture.anisotropy = 4; return t; }), big = new THREE.WebGLRenderTarget(TILE * 4, TILE * 4, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, glslVersion: THREE.GLSL3, uniforms: { map: { value: map }, nom: { value: new THREE.Vector2() }, what: { value: 0 }, rad: { value: 1 } },
    vertexShader: `in vec3 aOff; in vec3 color; in float aBark; uniform vec2 nom; out vec2 vU; out vec3 vC; out vec3 vN; out float vB; out float vZ;
      void main() { vec3 p = position * nom.xyx + aOff * nom.x; vU = uv; vC = color; vB = aBark; vN = normal / nom.xyx; vec4 mv = modelViewMatrix * vec4(p, 1.0); vZ = mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `precision highp float; uniform sampler2D map; uniform float what; uniform float rad; in vec2 vU; in vec3 vC; in vec3 vN; in float vB; in float vZ; out vec4 o;
      vec2 oct(vec3 n) { n /= abs(n.x) + abs(n.y) + abs(n.z); vec2 s = vec2(n.x >= 0.0 ? 1.0 : -1.0, n.z >= 0.0 ? 1.0 : -1.0); return n.y >= 0.0 ? n.xz : (1.0 - abs(n.zx)) * s; }
      void main() { vec4 t = texture(map, vU); if (vB < 0.5 && t.a < 0.4) discard;
        o = what < 0.5 ? vec4(sqrt(t.rgb * vC * (vB > 0.5 ? 2.6 : 1.0)), 1.0) : vec4(oct(normalize(vN)) * 0.5 + 0.5, clamp(0.5 + (vZ + 100.0) / (2.0 * rad), 0.0, 1.0), 1.0 - vB); }` });
  const blit = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: big.texture } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D t; varying vec2 u; void main() { gl_FragColor = textureLod(t, u, 2.0); }' });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blit), S1 = new THREE.Scene(), S2 = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200), mesh = new THREE.Mesh(geos[0].geo, mat); quad.frustumCulled = mesh.frustumCulled = false; S1.add(mesh); S2.add(quad);
  const was = { t: renderer.getRenderTarget(), c: renderer.getClearColor(new THREE.Color()), a: renderer.getClearAlpha(), auto: renderer.autoClear }; renderer.autoClear = false;
  geos.forEach(({ geo, sh }, row) => {
    mesh.geometry = geo; mat.uniforms.nom.value.set(sh.w, sh.h); const rad = reach(sh); mat.uniforms.rad.value = rad; cam.left = cam.bottom = -rad; cam.right = cam.top = rad; cam.updateProjectionMatrix();
    for (let e = 0; e < EL; e++) for (let a = 0; a < AZ; a++) {
      const el = e / (EL - 1) * Math.PI / 2, az = a / AZ * 2 * Math.PI, d = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)), r = new THREE.Vector3(-Math.sin(az), 0, Math.cos(az)).negate(), u = d.clone().cross(r);
      cam.matrixAutoUpdate = false; cam.matrix.makeBasis(r, u, d).setPosition(d.clone().multiplyScalar(100).add(new THREE.Vector3(0, sh.h / 2, 0))); cam.matrixWorld.copy(cam.matrix); cam.matrixWorldInverse.copy(cam.matrix).invert(); cam.matrixWorldAutoUpdate = false;
      for (const what of [0, 1]) {
        mat.uniforms.what.value = what; renderer.setRenderTarget(big); if (what) renderer.setClearColor(new THREE.Color().setRGB(0.5, 0.5, 0.5, THREE.LinearSRGBColorSpace), 1); else renderer.setClearColor(new THREE.Color().setRGB(0.45, 0.47, 0.42, THREE.LinearSRGBColorSpace), 0); renderer.clear(); renderer.render(S1, cam);
        const T = out[what]; T.viewport.set((e * AZ + a) * TILE, row * TILE, TILE, TILE); T.scissor.copy(T.viewport); T.scissorTest = true; T.texture.generateMipmaps = row === geos.length - 1 && e === EL - 1 && a === AZ - 1; renderer.setRenderTarget(T); renderer.render(S2, cam);
      }
    }
  });
  renderer.setRenderTarget(was.t); renderer.setClearColor(was.c, was.a); renderer.autoClear = was.auto; big.dispose(); mat.dispose(); blit.dispose();
  return out.map(t => t.texture);
}
const reach = sh => Math.hypot(sh.w * 1.12, sh.h / 2) + 0.6;   // the ball a tree fits in, m

function farMaterial(pics, rows, U) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, pics);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aRow; attribute vec3 aNom; varying vec2 vQ; varying vec3 vTw; flat varying vec4 vPick; flat varying vec3 vMixr; flat varying vec3 vToCam; flat varying vec2 vTurn;`)
      .replace('#include <begin_vertex>', `
        vec3 iT = instanceMatrix[3].xyz; float iR = length(instanceMatrix[0].xyz), iH = length(instanceMatrix[1].xyz); vec3 ax = instanceMatrix[0].xyz / iR, az_ = instanceMatrix[2].xyz / iR, rel = cameraPosition - iT;
        vec3 mid = vec3(0.0, aNom.y * 0.5, 0.0), to = vec3(dot(rel, ax) / iR, rel.y / iH, dot(rel, az_) / iR) * aNom.xyx - mid; to = normalize(to);
        float el = clamp(asin(clamp(to.y, 0.0, 1.0)) / 1.5707963 * ${(EL - 1).toFixed(1)}, 0.0, ${(EL - 1.001).toFixed(3)}), an = fract(atan(to.z, to.x) / 6.2831853 + 1.0) * ${AZ}.0;
        vec3 rt = length(to.xz) > 0.001 ? normalize(vec3(to.z, 0.0, -to.x)) : vec3(0.0, 0.0, -1.0), u_ = cross(to, rt);
        vec3 transformed = (mid + aNom.z * (position.x * rt + position.y * u_)) / aNom.xyx;
        vQ = position.xy * 0.5 + 0.5; vTw = (instanceMatrix * vec4(transformed, 1.0)).xyz;
        vPick = vec4(floor(an), mod(floor(an) + 1.0, ${AZ}.0), floor(el), floor(el) + 1.0); vMixr = vec3(smoothstep(0.3, 0.7, fract(an)), smoothstep(0.3, 0.7, fract(el)), aRow);
        vToCam = normalize(cameraPosition - (iT + vec3(0.0, iH * 0.5, 0.0))) * aNom.z * iR / aNom.x; vTurn = ax.xz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vQ; varying vec3 vTw; flat varying vec4 vPick; flat varying vec3 vMixr; flat varying vec3 vToCam; flat varying vec2 vTurn; uniform sampler2D uCol; uniform sampler2D uNrm; vec4 tN; float tD; float vBark;
      ${SUNLIT}
      vec3 unoct(vec2 e) { vec3 n = vec3(e.x, 1.0 - abs(e.x) - abs(e.y), e.y); if (n.y < 0.0) n.xz = (1.0 - abs(n.zx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.z >= 0.0 ? 1.0 : -1.0); return normalize(n); }`)
      .replace('#include <color_fragment>', `
        vec2 g = vec2(${(AZ * EL).toFixed(1)}, ${rows.toFixed(1)}), q = clamp(vQ, 0.012, 0.988), gx = dFdx(vQ) / g, gy = dFdy(vQ) / g; vec4 cc = vec4(0.0); tN = vec4(0.0); float ws = 0.0;
        for (int i = 0; i < 4; i++) { float wa = i % 2 == 0 ? 1.0 - vMixr.x : vMixr.x, we = i < 2 ? 1.0 - vMixr.y : vMixr.y, w = wa * we; if (w < 0.02) continue;
          vec2 uv = (vec2((i < 2 ? vPick.z : vPick.w) * ${AZ}.0 + (i % 2 == 0 ? vPick.x : vPick.y), vMixr.z) + q) / g; vec4 a = textureGrad(uCol, uv, gx, gy); float k = w * a.a + 0.0001; cc += vec4(a.rgb * k, a.a * w); tN += textureGrad(uNrm, uv, gx, gy) * k; ws += k; }
        { vec2 tx = vQ * ${TILE}.0; float lod = max(0.0, 0.5 * log2(max(dot(dFdx(tx), dFdx(tx)), dot(dFdy(tx), dFdy(tx))))); if (cc.a * (1.0 + 0.12 * lod) < 0.46) discard; }
        tN /= ws; tD = (tN.b - 0.5) * 2.0; vBark = 1.0 - tN.a; vec3 al = cc.rgb / ws; al *= al; diffuseColor.rgb *= mix(al, al * vColor.rgb, tN.a);`)
      .replace('#include <normal_fragment_begin>', 'vec3 no = unoct(tN.rg * 2.0 - 1.0); no = vec3(no.x * vTurn.x - no.z * vTurn.y, no.y, no.x * vTurn.y + no.z * vTurn.x); vec3 normal = normalize((viewMatrix * vec4(no, 0.0)).xyz); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', LEAFLIGHT('sunlit(vTw + vToCam * tD, 0.9)', 'tN.a'))
      .replace('#include <logdepthbuf_fragment>', '')   // (its own depth, not its card's: crowns run into one another as they do)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      #if defined( USE_LOGARITHMIC_DEPTH_BUFFER ) || defined( USE_LOGDEPTHBUF )
        gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2(max(1.0001, vFragDepth - tD * length(vToCam))) * logDepthBufFC * 0.5;
      #endif`);
  };
  m.customProgramCacheKey = () => 'parktreefar2';
  return m;
}

// → { credit, covers(x, z): this ground's trees are ours, dirty(): the ground has changed, update(camera, on, cut), shade }
// ground(x, z) → the height there, or null while that tile isn't in; sun() → where the sun is; shade: { tex, rect, on }
// uniforms for the ground's own shader: how much sun gets down to it (r), how much crown is over it (g)
export async function makeParkTrees({ scene, renderer, url, wx, wz, ground, sun, shade, shrubs = null, aniso = 4 }) {
  const [J, buf] = await Promise.all([fetch(url + '.json').then(r => { if (!r.ok) throw new Error(url); return r.json(); }), fetch(url + '.bin').then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })]);
  const D = new DataView(buf), n0 = J.count, extra = shrubs?.list || [], n = n0 + extra.length, X = new Float32Array(n), Y = new Float32Array(n).fill(NaN), Z = new Float32Array(n), H = new Float32Array(n), Ra = new Float32Array(n), Kd = new Uint8Array(n), Sd = new Uint8Array(n), Col = new Float32Array(n * 3), lin = v => { v /= 255; return v < 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  // (across the grid the longitude is even, and so close enough is the latitude: over the park the difference is under 5 cm)
  const cells = new Map(), geoLat = r => { const f = r / J.ny, m = a => Math.log(Math.tan(Math.PI / 4 + a * Math.PI / 360)), y = m(J.north) + (m(J.south) - m(J.north)) * f; return (2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180 / Math.PI; };
  for (let i = 0; i < n; i++) {
    const o = i * J.stride, B = i < n0 ? null : extra[i - n0];
    if (B) { X[i] = wx(shrubs.west + B[0] / 1e6); Z[i] = wz(shrubs.south + B[1] / 1e6); H[i] = B[2] / 10 * 1.1; Ra[i] = B[3] / 10 * 1.15; Kd[i] = SHRUB; Sd[i] = (i * 97) & 255; }
    else { X[i] = wx(J.west + (J.east - J.west) * D.getUint16(o, true) / J.nx); Z[i] = wz(geoLat(D.getUint16(o + 2, true)));
      H[i] = D.getUint8(o + 4) / 5; Ra[i] = Math.min(D.getUint8(o + 5) / 10 * 1.12, H[i] * 0.62); Kd[i] = D.getUint8(o + 6); Sd[i] = D.getUint8(o + 7); }
    // its colour in the photo, taken back from the photo's haze to a leaf's
    // (a third of the way to the park's mean green, and never browner than a leaf: a path shows through a thin crown)
    const c = [0, 1, 2].map(k => lin(B ? B[4 + k] : D.getUint8(o + 8 + k))), l = 0.21 * c[0] + 0.72 * c[1] + 0.07 * c[2], L = Math.min(0.17, Math.max(0.065, l)) * (0.94 + (Sd[i] >> 4) / 15 * 0.12) * GAIN, M = [0.73, 1.11, 0.50], h = c.map((x, k) => x / Math.max(l, 0.01) * 0.82 + M[k] * 0.18);
    h[0] = Math.min(h[0], h[1] * 0.84); h[2] = Math.min(h[2], h[0] * 0.80); const hl = 0.21 * h[0] + 0.72 * h[1] + 0.07 * h[2]; for (let k = 0; k < 3; k++) Col[i * 3 + k] = h[k] / hl * L;
    const k = `${Math.floor(X[i] / CELL)},${Math.floor(Z[i] / CELL)}`; (cells.get(k) || cells.set(k, { x: (Math.floor(X[i] / CELL) + 0.5) * CELL, z: (Math.floor(Z[i] / CELL) + 0.5) * CELL, ids: [] }).get(k)).ids.push(i);
  }
  const poly = J.park.map(([lo, la]) => [wx(lo), wz(la)]), bx = [Math.min(...poly.map(p => p[0])), Math.max(...poly.map(p => p[0])), Math.min(...poly.map(p => p[1])), Math.max(...poly.map(p => p[1]))];
  const covers = (x, z) => { if (x < bx[0] || x > bx[1] || z < bx[2] || z > bx[3]) return false; let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
  // the canopy's top, every PX metres
  const PX = 2, x0 = bx[0] - 60, z0 = bx[2] - 60, tw = Math.ceil((bx[1] - bx[0] + 120) / PX), th = Math.ceil((bx[3] - bx[2] + 120) / PX), top = new Uint16Array(tw * th * 2), topTex = new THREE.DataTexture(top, tw, th, THREE.RGFormat, THREE.HalfFloatType);
  topTex.minFilter = topTex.magFilter = THREE.LinearFilter; const half = THREE.DataUtils.toHalfFloat, U = { uTop: { value: topTex }, uTopRect: { value: new THREE.Vector4(x0, z0, tw * PX, th * PX) }, uSun: { value: new THREE.Vector3(0.4, 0.7, 0.4) }, uTopY: { value: 0 } };
  const lightRT = new THREE.WebGLRenderTarget(tw, th, { depthBuffer: false, format: THREE.RGFormat }), lightMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 u; ${SUNLIT} void main() { vec2 t = textureLod(uTop, u, 0.0).rg; vec3 w = vec3(u.x * uTopRect.z + uTopRect.x, t.g + uTopY + 0.3, u.y * uTopRect.w + uTopRect.y); gl_FragColor = vec4(sunlit(w, 0.6), smoothstep(1.5, 5.0, t.r - t.g), 0.0, 1.0); }` });
  const lightScene = new THREE.Scene(), lq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lightMat); lq.frustumCulled = false; lightScene.add(lq); const lightCam = new THREE.Camera();
  let loY = 0, bare = false, bared = null;   // (bare: winter, below)
  // the trees stood on the ground as it is now, and the canopy's top from them: a job for slice.js's sliced()
  function* stand() {
    const Yn = new Float32Array(n); for (let i = 0; i < n; i++) { if (i % 256 === 0) yield; const g = ground(X[i], Z[i]); Yn[i] = g == null || g < -3 ? NaN : g - 0.1; }
    yield* canopy(Yn); Y.set(Yn);
  }
  function* canopy(Y) {
    const G0 = 24, gw = Math.ceil(tw * PX / G0) + 2, gh = Math.ceil(th * PX / G0) + 2, g = new Float32Array(gw * gh); let lo = 1e9; for (let r = 0; r < gh; r++) { yield; for (let q = 0; q < gw; q++) { const y = ground(x0 + q * G0, z0 + r * G0); g[r * gw + q] = y ?? NaN; if (y != null) lo = Math.min(lo, y); } } if (lo > 1e8) return;
    const T = new Float32Array(tw * th), Gr = new Float32Array(tw * th); for (let r = 0; r < th; r++) { if (r % 16 === 0) yield; for (let q = 0; q < tw; q++) { const a = (q + 0.5) * PX / G0, b = (r + 0.5) * PX / G0, i = Math.floor(b) * gw + Math.floor(a), f = a % 1, k = b % 1, y = (g[i] * (1 - f) + g[i + 1] * f) * (1 - k) + (g[i + gw] * (1 - f) + g[i + gw + 1] * f) * k; T[r * tw + q] = Gr[r * tw + q] = Number.isNaN(y) ? 0 : y - lo; } }
    for (let i = 0; i < n; i++) { if (i % 256 === 0) yield; if (Number.isNaN(Y[i])) continue; const R = Ra[i] * 0.95, a = (X[i] - x0) / PX, b = (Z[i] - z0) / PX, m = R / PX; for (let r = Math.max(0, Math.floor(b - m)); r <= Math.min(th - 1, b + m); r++) for (let q = Math.max(0, Math.floor(a - m)); q <= Math.min(tw - 1, a + m); q++) { const d2 = ((q + 0.5 - a) ** 2 + (r + 0.5 - b) ** 2) / (m * m); if (d2 < 1) { const y = Y[i] - lo + H[i] * (0.42 + 0.56 * Math.sqrt(1 - d2)), k = r * tw + q; if (y > T[k]) T[k] = y; } } }
    const tp = new Uint16Array(tw * th * 2); for (let i = 0; i < tw * th; i++) { if (i % 16384 === 0) yield; tp[i * 2] = half(T[i]); tp[i * 2 + 1] = half(Gr[i]); } top.set(tp); loY = lo; U.uTopY.value = bare ? lo - 1000 : lo; topTex.needsUpdate = true;
  }
  const light = () => { const was = renderer.getRenderTarget(); renderer.setRenderTarget(lightRT); renderer.render(lightScene, lightCam); renderer.setRenderTarget(was); if (shade) { shade.uShade.value = lightRT.texture; shade.uShadeRect.value.copy(U.uTopRect.value); shade.uShadeOn.value = 1; } };

  const map = sheet(aniso), group = new THREE.Group(); group.name = 'parktrees'; scene.add(group);
  const geos = []; SHAPES.forEach((sh, k) => { sh.row = geos.length; for (let v = 0; v < sh.vars; v++) geos.push({ sh, geo: makeGeo(sh, 1201 + k * 37 + v * 911) }); });
  const [col, nrm] = picture(renderer, geos, map), pics = { uCol: { value: col }, uNrm: { value: nrm } }, rowOf = i => { const s = SHAPES[Kd[i]]; return s.row + (Sd[i] & 1) % s.vars; };
  const mk = (g, m, cap) => { const im = new THREE.InstancedMesh(g, m, cap); im.count = 0; im.visible = false; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.setColorAt(0, new THREE.Color(1, 1, 1)); group.add(im); return im; };
  const nearMat = nearMaterial(map, U), near = geos.map(({ geo }) => mk(geo, nearMat, 260));
  const card = new THREE.PlaneGeometry(2, 2), aRow = new THREE.InstancedBufferAttribute(new Float32Array(n), 1), aNom = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); card.setAttribute('aRow', aRow); card.setAttribute('aNom', aNom); aRow.setUsage(THREE.DynamicDrawUsage); aNom.setUsage(THREE.DynamicDrawUsage);
  const far = mk(card, farMaterial(pics, geos.length, U), n), all = [...near, far];
  let at = null, stale = true, busy = false, fresh = false, cutWas = null; const sunWas = new THREE.Vector3();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3(), sc = new THREE.Vector3(), cc = new THREE.Color();
  return {
    credit: J.credit, covers, count: n, get drawn() { return { near: near.map(m => m.count), far: far.count, tris: geos.map(g => g.geo.index.count / 3), wood: geos.map(g => g.geo.userData.wood) }; }, pictures: [col, nrm], U, far, near,
    dirty() { stale = true; },
    // (for the snow, snow3d.js) the leaves off all but the firs, and what sun they kept off let through
    winter(on) { if (on === bare) return; bare = on; for (const { sh, geo } of geos) geo.setDrawRange(0, on && !sh.fir ? geo.userData.wood * 3 : Infinity);
      if (on) bared ||= picture(renderer, geos, map); [pics.uCol.value, pics.uNrm.value] = on ? bared : [col, nrm]; U.uTopY.value = on ? loY - 1000 : loY; sunWas.set(0, 0, 0); at = null; },
    update(cam, on, cut = -Infinity) {
      const p = cam.position, moved = !at || Math.hypot(p.x - at.x, p.y - at.y, p.z - at.z) > Math.min(40, 5 + Math.max(0, p.y) * 0.05); let relight = false;
      const s = sun ? sun() : null; if (s) { U.uSun.value.copy(s).normalize(); if (U.uSun.value.distanceToSquared(sunWas) > 1e-5) { sunWas.copy(U.uSun.value); relight = true; } }
      if (stale && !busy) { stale = false; busy = true; sliced(stand(), -2.8e5).then(() => { fresh = true; }, err => console.warn('[parktrees]', err)).finally(() => { busy = false; }); }
      if (fresh) relight = true;
      if (relight) light();
      if (!fresh && !moved && cut === cutWas && on === group.visible) return;
      fresh = false; at = p.clone(); cutWas = cut; group.visible = on; for (const im of all) im.count = 0;
      if (on) for (const c of cells.values()) {
        const dc = Math.hypot(c.x - p.x, c.z - p.z); if (dc > FAR) continue;
        for (const i of c.ids) {
          if (!(Y[i] > cut)) continue;
          const d = Math.hypot(X[i] - p.x, Y[i] + H[i] * 0.5 - p.y, Z[i] - p.z), row = rowOf(i); let im = d < NEAR ? near[row] : far; if (im.count >= im.instanceMatrix.count) im = far;
          pv.set(X[i], Y[i], Z[i]); sc.set(Ra[i], H[i], Ra[i]); q.setFromAxisAngle(up, Sd[i] * 0.0246 * 7); const k = im.count++, sh = SHAPES[Kd[i]];
          im.setMatrixAt(k, m4.compose(pv, q, sc)); im.setColorAt(k, cc.setRGB(Col[i * 3], Col[i * 3 + 1], Col[i * 3 + 2]));
          if (im === far) { aRow.setX(k, row); aNom.setXYZ(k, sh.w, sh.h, reach(sh)); }
        }
      }
      aRow.needsUpdate = aNom.needsUpdate = true; for (const im of all) { im.visible = im.count > 0; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
    },
  };
}
const GAIN = 4.2;   // (from what the photo shows, lit, to the leaf itself)
