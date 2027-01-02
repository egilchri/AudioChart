// The Quality Patrol's jogger, sculpted (2027-01-01: "he looks awful, and fake": he was balls and cylinders). A man of 73 in fair shape, nobody in
// particular: each part a solid described by how far a point is from it (muscles, bones and folds melted together), skinned with a mesh, shaded in its own
// creases, and weighted to the bones patroljogger3d.js already moves. Made here, once, so the page only loads it:
//   node design/jog/sculpt_man.mjs        -> www/data/people/jogger.bin, and visitor.bin for Exeter's (a JSON header's length, the header, then the arrays)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { abs, min, max, hypot, sin, cos, floor, sqrt, PI, atan2, exp, ceil } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; }, smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k0 = hypot(a, b, c), k1 = hypot(a / rx, b / ry, c / rz); return k1 < 1e-9 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, ra, rb = ra) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz)); return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - ra - (rb - ra) * t; };
const hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); };
const noise = (x, y, z) => { const X = floor(x), Y = floor(y), Z = floor(z), f = v => v * v * (3 - 2 * v), u = f(x - X), v = f(y - Y), w = f(z - Z), h = (i, j, k) => hash(X + i, Y + j, Z + k); return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v), mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w) * 2 - 1; };
const fbm = (x, y, z) => noise(x, y, z) * 0.6 + noise(x * 2.1 + 5, y * 2.1, z * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 9, z * 4.3) * 0.15;

// ── his bones, at rest: as patroljogger3d.js hangs them, his arms held out from his sides so a sleeve and his ribs are apart ──
const OUT = 0.72, SHX = 0.166, SHY = 1.335, SHZ = -0.022, HX = 0.095, LY = 0.88, HEAD = [0, 1.472, -0.004], CH = 0.92;   // (model space, hips at 0.9)
const B = { hips: 0, chest: 1, neck: 2, head: 3, S: s => s < 0 ? 4 : 7, E: s => s < 0 ? 5 : 8, H: s => s < 0 ? 6 : 9, L: s => s < 0 ? 10 : 13, K: s => s < 0 ? 11 : 14, A: s => s < 0 ? 12 : 15 };
const fromArm = (s, [x, y, z]) => { const c = cos(s * OUT), n = sin(s * OUT); return [s * SHX + x * c - y * n, SHY + x * n + y * c, SHZ + z]; }, armDir = (s, [x, y, z]) => { const c = cos(s * OUT), n = sin(s * OUT); return [x * c - y * n, x * n + y * c, z]; };
const toArm = (s, x, y, z) => { const c = cos(-s * OUT), n = sin(-s * OUT), a = x - s * SHX, b = y - SHY; return [a * c - b * n, a * n + b * c, z - SHZ]; };

// ── his head ── (from the top of his neck; eyes at 0.128, chin at 0.01)
const EYE = [0.0315, 0.1275, 0.0795], ER = 0.0122;
function skull(x, y, z) { return smin(ell(x, y, z, 0, 0.15, -0.01, 0.0765, 0.088, 0.097), ell(x, y, z, 0, 0.1, 0.026, 0.0655, 0.078, 0.068), 0.035); }
const hairy = (x, y, z) => { const X = abs(x); return ss(0.026, 0.016, z - (y - 0.11) * 0.25) * ss(0.066, 0.082, y + (z < -0.04 ? 0.022 : 0) + 0.004 * noise(x * 300, y * 200, z * 300)) * (1 - ss(0.005, 0.016, z) * ss(0.106, 0.098, y) * 1) * ss(0.0, 0.006, ell(X, y, z, 0.083, 0.112, -0.004, 0.014, 0.036, 0.023)) * (X > 0.03 || z < 0 ? 1 : 0); };
function face(x, y, z) {
  const X = abs(x), lop = x * 0.02;   // (nobody's quite even)
  let d = skull(x, y, z);
  d = smin(d, cap(X, y, z, 0.05, 0.058, 0.0, 0.012, 0.021, 0.0735, 0.0185, 0.0195), 0.035);                                         // jaw
  d = smin(d, ell(x, y, z, 0, 0.0205, 0.0845, 0.0185, 0.0145, 0.0145), 0.022);                                                // chin
  d = smin(d, ell(X, y, z, 0.043, 0.099, 0.06, 0.02, 0.014, 0.0215), 0.035);                                                   // cheekbones
  d = smin(d, ell(X, y, z, 0.037, 0.072, 0.05, 0.021, 0.028, 0.03), 0.03);                                                 // cheeks, full still
  d = smin(d, ell(X, y, z, 0.041, 0.037, 0.044, 0.0165, 0.0155, 0.026), 0.022);                                              // jowls
  d = smin(d, cap(X, y, z, 0.009, 0.1475, 0.0895, 0.05, 0.1465 + lop, 0.066, 0.0078, 0.008), 0.018);                          // brow
  d = smax(d, -ell(X, y, z, 0.031, 0.1275, 0.1, 0.0215, 0.0125, 0.0165), 0.012);                                             // sockets
  d = smin(d, cap(x, y, z, 0, 0.14, 0.088, 0, 0.104, 0.1075, 0.0062, 0.0082), 0.014);                                        // nose: bridge, tip, wings
  d = smin(d, ell(x, y, z, 0.0006, 0.0965, 0.1085, 0.0098, 0.0088, 0.0098), 0.008); d = smin(d, ell(X, y, z, 0.0118, 0.0925, 0.0975, 0.0062, 0.0066, 0.0095), 0.006);
  d = smax(d, -ell(X, y, z, 0.0062, 0.086, 0.1035, 0.0034, 0.0045, 0.0052), 0.003);
  d = smin(d, ell(x, y, z, 0, 0.063, 0.0795, 0.0285, 0.0235, 0.018), 0.024);                                                    // round the mouth
  const c = 0.0006 + X * X * 5.2;   // (the corners of it, up a little)
  d = smin(d, cap(X, y, z, 0.0035, 0.0658, 0.0966, 0.0235, 0.0612 + c, 0.0906, 0.0038, 0.0022), 0.005); d = smin(d, cap(X, y, z, 0, 0.0548, 0.0956, 0.0215, 0.0583 + c, 0.0904, 0.0047, 0.0024), 0.006);
  d = smax(d, -cap(X, y, z, 0, 0.0604, 0.1026, 0.0235, 0.0602 + c, 0.0925, 0.0019, 0.0015), 0.0042);
  d = smax(d, -cap(x, y, z, 0, 0.083, 0.1025, 0, 0.0725, 0.1022, 0.0016, 0.0018), 0.005); d = smax(d, -ell(x, y, z, 0, 0.041, 0.1005, 0.015, 0.0038, 0.0055), 0.009);
  d = smax(d, -cap(X, y, z, 0.0185, 0.094, 0.0965, 0.036, 0.061, 0.0835, 0.0003, 0.0002), 0.0095);                            // the folds from nose to mouth
  d = smin(d, ell(X, y, z, 0.0315, 0.1135, 0.0835, 0.0135, 0.0048, 0.0052), 0.009);   // bags
  const ex = X - EYE[0], ey = y - EYE[1], ez = z - EYE[2], r = hypot(ex, ey, ez), t = clamp(1 - (ex / 0.0148) ** 2), gap = max(-ey - 0.0041 * sqrt(t), ey - (0.0021 + 0.05 * ex * 0.4) * sqrt(t));   // his lids, over the eyeball
  if (r < 0.03) { let lid = r - ER - 0.0016; lid = smax(lid, -max(gap, -ez), 0.0012); d = smin(d, lid, 0.0045); d = smax(d, -max(r - ER + 0.0006, gap - 0.0008, -ez - 0.002), 0.0008); }
  d = smin(d, cap(X, y, z, 0.0155, 0.1375, 0.09, 0.047, 0.1335, 0.071, 0.0036, 0.0042), 0.006);                               // the brow's skin, come down over the lid
  let e = smax(ell(X - (y - 0.11) * 0.12, y, z + (y - 0.11) * 0.22, 0.0785, 0.1125, -0.006, 0.0072, 0.0285, 0.0165), -ell(X, y, z, 0.0868, 0.1155, -0.0015, 0.0066, 0.0165, 0.0088), 0.004);   // ears
  e = smin(e, ell(X, y, z, 0.0775, 0.1085, 0.006, 0.0042, 0.006, 0.0036), 0.004); e = smin(e, ell(X, y, z, 0.077, 0.087, 0.0035, 0.0045, 0.0075, 0.0066), 0.006); d = smin(d, e, 0.0045);
  const n = neck(x, y, z); d = smin(d, n, 0.022);
  const h = hairy(x, y, z); if (h > 0) d -= h * (0.0042 + 0.0011 * noise(x * 420, y * 130, z * 420) + 0.0012 * noise(x * 150, y * 60, z * 150));
  const br = cap(X, y, z, 0.0145, 0.1455, 0.0955, 0.05, 0.1485, 0.0695, 0.0046, 0.003); d = smin(d, br + 0.0012 * noise(x * 700, y * 300, z * 500), 0.003);
  return d + 0.00045 * noise(x * 90, y * 90, z * 90);
}
function neck(x, y, z) {
  const X = abs(x); let n = cap(x, y, z, 0, 0.055, -0.022, 0, -0.1, -0.03, 0.0515, 0.06);
  n = smin(n, cap(X, y, z, 0.052, 0.078, -0.018, 0.012, -0.075, 0.018, 0.0095, 0.008), 0.014); n = smin(n, ell(x, y, z, 0, -0.018, 0.026, 0.0095, 0.013, 0.01), 0.012);
  n = smin(n, cap(x, y, z, 0, 0.016, 0.052, 0, -0.03, 0.0265, 0.012, 0.007), 0.02); for (const q of [-0.002, -0.021]) n = smax(n, -cap(X, y, z, 0, q, 0.0375, 0.045, q + 0.012, 0.012, 0.0008), 0.005);
  return smin(n, ell(x, y, z, 0, -0.14, -0.02, 0.15, 0.06, 0.07), 0.05);
}
const MAT = { skin: [232, 184, 156], ruddy: [220, 146, 124], lip: [194, 124, 110], hair: [188, 186, 180], dark: [120, 116, 110] };
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function headPaint(x, y, z) {
  const X = abs(x), g = (a, b, c, r) => exp(-((X - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) / (r * r)); let c = MAT.skin;
  c = lerp(c, MAT.ruddy, clamp(0.6 * g(0.042, 0.092, 0.075, 0.02) + 0.75 * g(0, 0.094, 0.114, 0.014) + 0.45 * g(0.08, 0.11, 0, 0.03) + 0.2 * ss(0, -0.05, y)));
  c = lerp(c, [204, 150, 130], 0.45 * g(0.031, 0.112, 0.088, 0.011)); const c2 = 0.0006 + X * X * 5.2, lip = min(cap(X, y, z, 0.0035, 0.0658, 0.0966, 0.0235, 0.0612 + c2, 0.0906, 0.0038, 0.0022), cap(X, y, z, 0, 0.0548, 0.0956, 0.0215, 0.0583 + c2, 0.0904, 0.0047, 0.0024)); c = lerp(c, MAT.lip, 0.85 * ss(0.0022, 0.0002, lip));
  c = lerp(c, [204, 190, 180], 0.22 * ss(0.082, 0.07, y) * ss(0.0, 0.02, y) * ss(0.0, 0.03, z) * (0.75 + 0.25 * noise(x * 900, y * 900, z * 900)) * (1 - ss(0.002, 0.0005, lip)));   // (a day's stubble)
  c = lerp(c, [196, 140, 110], 0.4 * ss(0.56, 0.75, noise(x * 130 + 3, y * 130, z * 130))); c = lerp(c, lerp(c, [214, 148, 124], 0.5), ss(0, 0.6, fbm(x * 60, y * 60, z * 60)) * 0.4);
  c = lerp(c, [112, 62, 54], 0.8 * ss(0.0016, 0, cap(X, y, z, 0, 0.0604, 0.0985, 0.0245, 0.0602 + c2, 0.0905, 0.0006))); c = lerp(c, [96, 56, 48], 0.85 * ss(0.0014, -0.0006, ell(X, y, z, 0.0062, 0.086, 0.1035, 0.0034, 0.0045, 0.0052)));
  { const ex = X - EYE[0], ey = y - EYE[1], ez = z - EYE[2], rr = hypot(ex, ey, ez), t = clamp(1 - (ex / 0.0148) ** 2); if (rr < ER + 0.0042 && ez > 0) c = lerp(c, [128, 84, 72], 0.7 * ss(0.0017, 0.0002, abs(max(-ey - 0.0041 * sqrt(t), ey - (0.0021 + 0.02 * ex) * sqrt(t))))); }
  const h = hairy(x, y, z), br = cap(X, y, z, 0.0145, 0.1455, 0.0955, 0.05, 0.1485, 0.0695, 0.0046, 0.003), st = 0.5 + 0.5 * noise(x * 520, y * 110, z * 520); c = lerp(c, lerp(MAT.dark, [222, 221, 216], st), clamp(ss(0.2, 0.65, h))); return lerp(c, lerp(MAT.dark, MAT.hair, st), 0.8 * ss(0.0016, -0.0006, br));
}

// ── an arm, hanging, from the shoulder: y down it; s: his left 1, his right -1 ──
function hand(x, y, z, s) {   // from the wrist; the palm to his thigh, fingers loosely shut
  const X = -s * x; let d = smin(ell(X, y, z, 0.002, -0.043, 0.0, 0.0155, 0.044, 0.0375), cap(X, y, z, 0, 0.02, 0, 0, -0.02, 0, 0.0235, 0.025), 0.03); d = smin(d, ell(X, y, z, 0.011, -0.035, 0.022, 0.014, 0.027, 0.016), 0.015);
  [[-0.0275, 0.9, 0.0074], [-0.0095, 1, 0.0083], [0.0095, 1.06, 0.0087], [0.028, 0.98, 0.0085]].forEach(([q, l, r], i) => {
    const a = [0.001, -0.077 + (i === 0 ? 0.006 : 0), q], b = [0.007, -0.077 - 0.039 * l, q * 0.96], c = [0.028, -0.077 - 0.05 * l, q * 0.9], e = [0.0405, -0.077 - 0.034 * l, q * 0.86];
    let f = cap(X, y, z, ...a, ...b, r + 0.0008, r); f = smin(f, cap(X, y, z, ...b, ...c, r, r * 0.92), 0.003); f = smin(f, cap(X, y, z, ...c, ...e, r * 0.92, r * 0.8), 0.003); f = smin(f, ell(X, y, z, a[0] - 0.005, a[1], q, 0.008, 0.009, 0.0078), 0.006); d = smin(d, f, 0.0035); });
  let t = cap(X, y, z, 0.006, -0.018, 0.026, 0.013, -0.052, 0.0445, 0.0135, 0.0105); t = smin(t, cap(X, y, z, 0.013, -0.052, 0.0445, 0.026, -0.083, 0.041, 0.0102, 0.0082), 0.004); d = smin(d, t, 0.008);
  for (const q of [-0.018, 0, 0.018]) d = smin(d, cap(X, y, z, -0.0125, -0.022, q * 0.6, -0.012, -0.07, q, 0.0017), 0.006); return d;
}
function arm(x, y, z, s) {
  let d = cap(x, y, z, 0, 0.0, 0, 0, -0.285, -0.002, 0.046, 0.034); d = smin(d, ell(x, y, z, 0, -0.155, 0.016, 0.033, 0.08, 0.029), 0.03); d = smin(d, ell(x, y, z, s * 0.006, -0.15, -0.018, 0.033, 0.095, 0.028), 0.03);
  d = smin(d, cap(x, y, z, 0, -0.285, -0.002, 0, -0.52, 0.001, 0.0345, 0.0215), 0.02); d = smin(d, ell(x, y, z, s * 0.012, -0.34, 0.01, 0.029, 0.078, 0.03), 0.03); d = smin(d, ell(x, y, z, -s * 0.01, -0.355, 0.002, 0.027, 0.085, 0.031), 0.03);
  d = smin(d, ell(x, y, z, 0, -0.283, -0.0295, 0.0125, 0.018, 0.0105), 0.018); d = smin(d, ell(x, y, z, s * 0.0125, -0.508, -0.014, 0.0095, 0.012, 0.009), 0.012);
  d = smin(d, hand(x, y + 0.53, z, s), 0.014); d -= 0.0011 * ss(0.35, 0.8, 1 - abs(noise(x * 34 + 7, y * 11, z * 34))) * ss(-0.3, -0.36, y); return d;   // (and his veins)
}
const armPaint = (x, y, z, s) => { let c = lerp([230, 182, 154], [212, 152, 122], 0.5 * ss(-0.18, -0.3, y)); c = lerp(c, [196, 122, 102], 0.5 * ss(-0.585, -0.61, y) + 0.5 * exp(-((y + 0.285) ** 2 + (z + 0.03) ** 2) / 0.0006)); c = lerp(c, [158, 104, 78], 0.5 * ss(0.5, 0.72, noise(x * 95, y * 95, z * 95 + s * 9)) * ss(-0.25, -0.4, y)); return lerp(c, [182, 128, 106], 0.35 * ss(0, 0.7, fbm(x * 40, y * 40, z * 40))); };

// ── a leg, from the hip ──
function leg(x, y, z, s) {
  let d = cap(x, y, z, 0, -0.06, -0.004, -s * 0.004, -0.42, 0.004, 0.077, 0.048); d = smin(d, ell(x, y, z, s * 0.016, -0.23, 0.028, 0.05, 0.145, 0.045), 0.04); d = smin(d, ell(x, y, z, -s * 0.024, -0.33, 0.026, 0.026, 0.06, 0.026), 0.03); d = smin(d, ell(x, y, z, s * 0.022, -0.335, 0.026, 0.024, 0.065, 0.024), 0.03);
  d = smin(d, cap(x, y, z, 0, -0.43, 0.006, 0, -0.5, 0.008, 0.045, 0.042), 0.03); d = smin(d, ell(x, y, z, 0, -0.428, 0.0445, 0.0225, 0.027, 0.0125), 0.018); d = smin(d, ell(x, y, z, 0, -0.486, 0.041, 0.0125, 0.016, 0.01), 0.018);
  for (const q of [-1, 1]) d = smax(d, -ell(x, y, z, q * 0.034, -0.44, 0.05, 0.011, 0.028, 0.012), 0.022); d = smax(d, -ell(x, y, z, 0, -0.435, -0.062, 0.028, 0.03, 0.016), 0.03);
  d = smin(d, cap(x, y, z, 0, -0.5, 0.008, 0, -0.84, -0.002, 0.039, 0.0285), 0.03); d = smin(d, cap(x, y, z, -s * 0.006, -0.5, 0.034, -s * 0.004, -0.79, 0.016, 0.011, 0.009), 0.02);
  d = smin(d, ell(x, y, z, -s * 0.0165, -0.575, -0.026, 0.0315, 0.088, 0.0335), 0.03); d = smin(d, ell(x, y, z, s * 0.016, -0.555, -0.024, 0.0285, 0.08, 0.031), 0.026); d = smin(d, cap(x, y, z, 0, -0.66, -0.033, 0, -0.84, -0.03, 0.013, 0.0085), 0.03);
  for (const [q, v] of [[1, -0.838], [-1, -0.826]]) d = smin(d, ell(x, y, z, q * s * 0.0295, v, -0.001, 0.0085, 0.013, 0.011), 0.014);
  const k = ss(-0.735, -0.738, y); if (k > 0) { const rib = 0.0007 * sin(atan2(x, z) * 46) * ss(-0.735, -0.737, y) * ss(-0.8, -0.79, y); d -= k * (0.0032 + 0.0014 * ss(-0.772, -0.768, y) + 0.0016 * noise(x * 16, y * 70, z * 16)) + rib; }   // his socks
  return d - 0.0009 * ss(0.5, 0.85, 1 - abs(noise(x * 28, y * 9 + 3, z * 28))) * ss(-0.5, -0.55, y) * (1 - k);
}
const legPaint = (x, y, z, s) => { if (y < -0.7365) return lerp([238, 237, 231], [205, 204, 198], 0.5 + 0.5 * noise(x * 60, y * 60, z * 60) * 0.6); if (y < -0.733) return [214, 211, 203]; let c = lerp([218, 170, 143], [205, 150, 122], ss(-0.3, -0.5, y)); c = lerp(c, [206, 134, 112], 0.6 * exp(-((y + 0.43) ** 2 + (z - 0.055) ** 2) / 0.0016)); return lerp(c, [188, 138, 120], 0.4 * ss(0, 0.7, fbm(x * 32, y * 32, z * 32 + s * 4))); };

// ── his shirt ── (model space)
const TURN = 0.25;   // (the jersey's picture starts a quarter round: patroljogger3d.js offsets it)
const sleeveLen = long => long ? 0.512 : 0.212;
const folds = (x, y, z, long) => {   // cloth: a few long soft creases, hanging from the shoulders and gathering at the waist, and finer ones over them
  const c = y - CH, a = atan2(x, z), X = abs(x); let f = 0.0035 * noise(a * 2.2 + 3, c * 2.4 + X * 7, 1) * ss(0.42, 0.3, c) + 0.0032 * (1 - abs(noise(a * 3.4, c * 5 - X * 9, 7))) * ss(0.24, 0.05, c);
  const u = hypot(X - 0.15, c - 0.335); f += 0.0052 * (sin((X * 0.75 - c) * 92 + 2 * noise(x * 9, c * 9, z * 9)) * 0.5) * exp(-u * u / 0.0052); return f + 0.0012 * fbm(x * 22, y * 16, z * 22); };
function torso(x, y, z, loose = 0) {
  const X = abs(x), c = y - CH; let d = ell(x, c, z, 0, 0.27, -0.012, 0.166, 0.215, 0.113);
  d = smin(d, ell(x, c, z, 0, 0.1, 0.026, 0.153, 0.125, 0.113), 0.09); d = smin(d, ell(x, c, z, 0, -0.06, 0.0, 0.17, 0.12, 0.117), 0.09);                      // ribs, a bit of a middle, hips
  d = smin(d, ell(X, c, z, 0.07, 0.315, 0.066, 0.07, 0.055, 0.03), 0.045); d = smin(d, ell(x, c, z, 0, 0.36, -0.07, 0.125, 0.12, 0.052), 0.06);               // chest; his back, a little round
  d = smin(d, cap(X, c, z, 0.03, 0.452, -0.03, 0.15, 0.418, -0.024, 0.05, 0.053), 0.055); d = smin(d, cap(X, c, z, 0.0, 0.5, -0.036, 0.1, 0.455, -0.032, 0.05, 0.036), 0.04); return d - loose;
}
function shirt(x, y, z, long) {
  const c = y - CH, s = x < 0 ? -1 : 1; let d = torso(x, y, z, 0.006 + 0.008 * ss(0.3, 0, c));
  const hem = -0.096 + 0.006 * sin(atan2(x, z) * 2 + 1) + (long ? -0.03 - 0.02 * abs(z) / 0.11 : 0);
  const [u, v, w] = toArm(s, x, y, z), n = sleeveLen(long); let a;
  if (long) { a = cap(u, v, w, 0, 0, 0, 0, -0.285, -0.003, 0.061, 0.05); a = smin(a, cap(u, v, w, 0, -0.285, -0.003, 0, -0.5, 0.001, 0.0505, 0.0335), 0.02); a -= 0.0042 * (1 - abs(noise(u * 9, v * 30, w * 9))) * ss(-0.05, -0.18, v) + 0.006 * exp(-(((v + 0.285) / 0.05) ** 2)) * noise(u * 24, v * 50, w * 24); if (v < -0.462) a = max(a, hypot(u, w) - 0.0335) ; }
  else { a = cap(u, v, w * 0.96, 0, 0, 0, s * 0.002, -0.235, 0, 0.0585, 0.0625); a -= 0.0035 * noise(atan2(u, w) * 1.5, v * 8, s * 3) * ss(-0.03, -0.14, v); }
  d = smin(d, a, 0.045); d -= folds(x, y, z, long) * (v < -0.1 && hypot(u, w) < 0.09 ? 0.25 : 1);
  d = smax(d, (hem - c), 0.006); if (v < -0.1 && abs(u) < 0.12) d = smax(d, -n - v, 0.005);                                            // hems
  const hx = x, hy = y - HEAD[1], hz = z - HEAD[2]; d = smax(d, -max(cap(hx, hy, hz, 0, 0.05, -0.016, 0, -0.07, -0.02, 0.0655, 0.0655), hy < -0.3 ? 1 : -1), 0.006); return d;   // the neck's opening
}
// ── shorts, or trousers ──
function pants(x, y, z, long) {
  const s = x < 0 ? -1 : 1, X = abs(x), c = y - CH, u = x - s * HX, v = y - LY; let d = smin(ell(x, c, z, 0, -0.06, -0.004, 0.166, 0.11, 0.113), ell(X, c, z, 0.07, -0.085, -0.045, 0.085, 0.085, 0.075), 0.05);
  let l; if (long) { l = cap(u, v, z, 0, -0.02, -0.004, 0, -0.43, 0.002, 0.092, 0.069); l = smin(l, cap(u, v, z, 0, -0.43, 0.002, 0, -0.8, -0.002, 0.07, 0.064), 0.03); l -= 0.0055 * noise(u * 12, v * 20, z * 12) * (0.4 + exp(-(((v + 0.45) / 0.09) ** 2)) + 1.3 * ss(-0.68, -0.8, v)); }
  else { l = cap(u, v, z, 0, -0.02, -0.004, s * 0.006, -0.3, 0.004, 0.089, 0.1); l -= 0.0055 * noise(atan2(u, z) * 1.9 + s * 3, v * 3, 2) * ss(-0.05, -0.2, v) + 0.002 * noise(u * 20, v * 14, z * 20); }
  l = max(l, 0.0035 - X); d = smin(d, l, v > -0.1 ? 0.035 : 0.004); d -= 0.003 * sin((v * 1.1 + X * 0.9) * 75) * exp(-((X - 0.06) ** 2 + (v + 0.05) ** 2) / 0.003) * ss(0, 0.05, z);
  if (!long) d = smax(d, -(v + 0.283 - 0.012 * ss(0, 0.11, s * u + 0.03)), 0.004); else d = smax(d, -(v + 0.825), 0.005); return smax(d, c - 0.02, 0.01);
}
// ── a running shoe, from the ankle; the ground at -0.085 ──
const lastW = z => z < 0.03 ? mix(0.0345, 0.0325, ss(-0.03, 0.03, z)) : mix(0.0325, 0.0465, ss(0.03, 0.115, z));
function shoe(x, y, z, s) {
  const bx = x + s * (-0.006 * ss(0.05, 0.15, z)), spring = 0.016 * ss(0.11, 0.2, z) + 0.005 * ss(-0.03, -0.075, z), q = y + 0.085 - spring;
  const r = lastW(clamp(z, -0.036, 0.142)), zc = clamp(z, -0.036, 0.142), plan = hypot(bx, z - zc) - r;
  let sole = smax(plan - 0.004 + 0.0025 * abs(q - 0.014) / 0.014, abs(q - 0.0145) - 0.0145, 0.007); sole = smax(sole, -(hypot((q - 0.0165) / 1, max(0, -plan - 0.0045)) - 0.0012), 0.002);
  let up = cap(bx, y, z, 0, -0.05, -0.028, 0, -0.056, 0.115, 0.034, 0.03); up = smin(up, ell(bx, y, z, -s * 0.002, -0.056, 0.125, 0.0435, 0.0265, 0.0565), 0.025); up = smin(up, cap(bx, y, z, 0, -0.012, -0.012, 0, -0.045, 0.072, 0.0355, 0.03), 0.03); up = smin(up, cap(bx, y, z, 0, -0.05, -0.036, 0, 0.008, -0.034, 0.031, 0.0225), 0.02);
  up = smax(up, y - 0.006 - 0.014 * ss(-0.02, -0.05, z) - 0.006 * ss(0.01, 0.035, z), 0.006); up = smax(up, plan - 0.0015, 0.008);
  for (let i = 0; i < 5; i++) { const t = i / 4, lz = 0.03 + t * 0.052, ly = 0.0125 - t * 0.0325; up = smin(up, cap(abs(bx), y, z, 0, ly + 0.0015, lz, 0.0145, ly - 0.0045, lz + (i % 2 ? 0.006 : -0.002), 0.0023), 0.0015); }
  return min(up, sole);
}
function shoePaint(x, y, z, s, brown) {
  const spring = 0.016 * ss(0.11, 0.2, z) + 0.005 * ss(-0.03, -0.075, z), q = y + 0.085 - spring, r = lastW(clamp(z, -0.036, 0.142)), plan = hypot(x - s * 0.006 * ss(0.05, 0.15, z), z - clamp(z, -0.036, 0.142)) - r, X = abs(x);
  if (q < 0.0055) return brown ? [44, 34, 28] : [52, 54, 58]; if (q < 0.0285 && plan > -0.006) return brown ? [70, 48, 34] : q < 0.018 && q > 0.0135 ? [214, 96, 34] : [236, 234, 228];
  for (let i = 0; i < 5; i++) { const t = i / 4, lz = 0.03 + t * 0.052, ly = 0.0125 - t * 0.0325; if (cap(X, y, z, 0, ly + 0.0015, lz, 0.0145, ly - 0.0045, lz + (i % 2 ? 0.006 : -0.002), 0.0023) < 0.0011) return brown ? [58, 38, 26] : [244, 243, 238]; }
  if (brown) return [98, 62, 40]; const st = z * 0.9 + (y + 0.05) * 0.75; if (X > 0.024 && ((st > 0.022 && st < 0.032) || (st > 0.043 && st < 0.053))) return [238, 236, 230]; if (z > 0.145 && y < -0.05) return [196, 80, 26]; if (z < -0.048 && y > -0.045) return [60, 66, 72]; return X < 0.0165 && z > 0.02 && z < 0.09 && y > -0.035 ? [70, 74, 80] : [228, 106, 40];
}

// ── the skin of a solid (surface nets), its normals, and the shade in its creases ──
function mesh(d, lo, hi, c, { paint, weight, uv = null, out = p => p, dir = p => p, shade = d, keep = null, onArm = null, floorK = 0.42 }) {
  const N = [0, 1, 2].map(i => ceil((hi[i] - lo[i]) / c) + 2), [X, Y, Z] = N, V = new Float32Array(X * Y * Z).fill(1), id = (i, j, k) => (i * Y + j) * Z + k, Q = 5, rad = c * Q * 1.6 + 0.006;
  for (let i = 0; i < X; i += Q) for (let j = 0; j < Y; j += Q) for (let k = 0; k < Z; k += Q) { const m = d(lo[0] + (i + Q / 2) * c, lo[1] + (j + Q / 2) * c, lo[2] + (k + Q / 2) * c), far = abs(m) > rad; for (let a = i; a < min(X, i + Q); a++) for (let b = j; b < min(Y, j + Q); b++) for (let e = k; e < min(Z, k + Q); e++) V[id(a, b, e)] = far ? m : d(lo[0] + a * c, lo[1] + b * c, lo[2] + e * c); }
  const at = new Int32Array(X * Y * Z).fill(-1), P = [], I = [];
  for (let i = 0; i < X - 1; i++) for (let j = 0; j < Y - 1; j++) for (let k = 0; k < Z - 1; k++) { let m = 0, sx = 0, sy = 0, sz = 0; if (abs(V[id(i, j, k)]) > c * 4) continue;
    for (let e = 0; e < 12; e++) { const ax = e >> 2, p = e & 1, q = (e >> 1) & 1, o = [[0, p, q], [p, 0, q], [p, q, 0]][ax], w = [+(ax === 0), +(ax === 1), +(ax === 2)], a = V[id(i + o[0], j + o[1], k + o[2])], b = V[id(i + o[0] + w[0], j + o[1] + w[1], k + o[2] + w[2])]; if ((a < 0) === (b < 0)) continue; const t = a / (a - b); sx += o[0] + w[0] * t; sy += o[1] + w[1] * t; sz += o[2] + w[2] * t; m++; }
    if (m) { at[id(i, j, k)] = P.length; P.push([lo[0] + (i + sx / m) * c, lo[1] + (j + sy / m) * c, lo[2] + (k + sz / m) * c]); } }
  for (let i = 1; i < X - 1; i++) for (let j = 1; j < Y - 1; j++) for (let k = 1; k < Z - 1; k++) { if (abs(V[id(i, j, k)]) > c * 4) continue; const a = V[id(i, j, k)] < 0, quad = (A, B2, C, D) => { const q = [at[A], at[B2], at[C], at[D]]; if (q.some(v => v < 0)) return; if (a) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2]); };
    if (a !== V[id(i + 1, j, k)] < 0) quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k)); if (a !== V[id(i, j + 1, k)] < 0) quad(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1)); if (a !== V[id(i, j, k + 1)] < 0) quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k)); }
  let T = []; for (let t = 0; t < I.length; t += 3) if (!keep || [0, 1, 2].some(j => keep(...P[I[t + j]]))) T.push(I[t], I[t + 1], I[t + 2]);   // (what's always under his clothes, left out)
  const map = new Map(), pos = [], nor = [], col = [], tex = [], si = [], sw = []; const h = c * 0.5, grad = (x, y, z) => { const a = d(x + h, y, z) - d(x - h, y, z), b = d(x, y + h, z) - d(x, y - h, z), e = d(x, y, z + h) - d(x, y, z - h), L = hypot(a, b, e) || 1; return [a / L, b / L, e / L]; };
  const vert = (v, wrap, arm) => { const key = v * 4 + (wrap ? 2 : 0) + arm; if (map.has(key)) return map.get(key); const p = P[v], n = grad(...p); let ao = 0, t = 0; for (const [s, w] of [[0.004, 1], [0.01, 1], [0.022, 1], [0.045, 0.9]]) { ao += w * clamp(shade(p[0] + n[0] * s, p[1] + n[1] * s, p[2] + n[2] * s) / s); t += w; } const k = floorK + (1 - floorK) * clamp(ao / t) ** 0.9;
    const id = pos.length / 3; map.set(key, id); pos.push(...out(p)); nor.push(...dir(n)); col.push(...paint(...p).map(q => clamp(q / 255) * (0.55 + 0.45 * k) * k)); if (uv) { const q = uv(...p, arm); tex.push(q[0] + wrap, q[1]); } const W = weight(...p).filter(q => q[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), s = W.reduce((a, q) => a + q[1], 0); for (let i = 0; i < 4; i++) { si.push(W[i]?.[0] ?? 0); sw.push((W[i]?.[1] ?? 0) / s); } return id; };
  const ix = []; for (let t = 0; t < T.length; t += 3) { const q = [T[t], T[t + 1], T[t + 2]], arm = onArm && q.filter(v => onArm(...P[v])).length > 1 ? 1 : 0, us = uv ? q.map(v => uv(...P[v], arm)[0]) : null, mx = us ? max(...us) : 0, by = arm ? 0.375 : 1; for (let j = 0; j < 3; j++) ix.push(vert(q[j], us && mx - us[j] > by / 2 ? by : 0, arm)); }
  return { pos, nor, col, uv: tex, si, sw, ix };
}
const join = (...M) => { const o = { pos: [], nor: [], col: [], uv: [], si: [], sw: [], ix: [] }; for (const m of M) { const b = o.pos.length / 3; for (const k of ['pos', 'nor', 'col', 'uv', 'si', 'sw']) for (const v of m[k]) o[k].push(v); for (const i of m.ix) o.ix.push(i + b); } return o; };

// ── put together ──
const two = f => join(f(-1), f(1)), t0 = Date.now(), parts = {};
const capD = (x, y, z) => max(ell(x, y, z, 0, 0.15, -0.006, 0.094, 0.1, 0.117), 0.142 + (z < 0 ? z * 0.17 : 0) - y), bill = (x, y, z) => max(abs(y - 0.149 + (z - 0.1) * 0.35) - 0.004, hypot(x, z - 0.08) - 0.09, 0.09 - z);
const H = (x, y, z) => face(x, y, z); parts.head = mesh(H, [-0.1, -0.1, -0.125], [0.1, 0.25, 0.13], 0.0024, { floorK: 0.66, paint: (x, y, z) => headPaint(x, y, z), out: p => p.map((v, i) => v + HEAD[i]), shade: (x, y, z) => min(H(x, y, z), capD(x, y, z), bill(x, y, z)), keep: (x, y, z) => y > -0.085 && !(y > 0.19),
  weight: (x, y, z) => { const a = ss(-0.03, 0.045, y), b = ss(-0.1, -0.055, y); return [[B.head, a], [B.neck, (1 - a) * b], [B.chest, (1 - a) * (1 - b)]]; } });
parts.arms = two(s => mesh((x, y, z) => arm(x, y, z, s), [-0.062, -0.68, -0.062], [0.062, -0.13, 0.072], 0.0046, { paint: (x, y, z) => armPaint(x, y, z, s), out: p => fromArm(s, p), dir: n => armDir(s, n), shade: (x, y, z) => min(arm(x, y, z, s), y > -0.214 ? -1 : hypot(max(0, 0.03 - 0.03), y + 0.212) + 0.006),
  weight: (x, y, z) => { const e = ss(-0.245, -0.325, y), h = ss(-0.505, -0.545, y); return [[B.S(s), 1 - e], [B.E(s), e * (1 - h)], [B.H(s), e * h]]; } }));
parts.hands = two(s => mesh((x, y, z) => arm(x, y, z, s), [-0.062, -0.68, -0.062], [0.062, -0.46, 0.072], 0.0046, { paint: (x, y, z) => armPaint(x, y, z, s), out: p => fromArm(s, p), dir: n => armDir(s, n), weight: (x, y, z) => { const h = ss(-0.505, -0.545, y); return [[B.E(s), 1 - h], [B.H(s), h]]; } }));
parts.legs = two(s => mesh((x, y, z) => leg(x, y, z, s), [-0.085, -0.87, -0.085], [0.085, -0.2, 0.085], 0.0072, { paint: (x, y, z) => legPaint(x, y, z, s), out: p => [p[0] + s * HX, p[1] + LY, p[2]], shade: (x, y, z) => min(leg(x, y, z, s), y > -0.285 ? -1 : hypot(y + 0.283) + 0.004),
  weight: (x, y, z) => { const k = ss(-0.375, -0.485, y), a = ss(-0.815, -0.86, y); return [[B.L(s), 1 - k], [B.K(s), k * (1 - a)], [B.A(s), k * a]]; } }));
for (const long of [false, true]) {
  const D = (x, y, z) => shirt(x, y, z, long), n = sleeveLen(long), L = long ? 'Long' : '';
  parts['shirt' + L] = mesh(D, [long ? -0.56 : -0.36, 0.78, -0.17], [long ? 0.56 : 0.36, 1.5, 0.19], 0.0092, { floorK: 0.55, paint: (x, y, z) => { const s = x < 0 ? -1 : 1, v = toArm(s, x, y, z)[1]; return !long && v < -n + 0.017 && abs(toArm(s, x, y, z)[0]) < 0.1 && toArm(s, x, y, z)[1] > -n - 0.01 && abs(x) > 0.2 ? [240, 104, 34] : !long && cap(x, y - HEAD[1], z - HEAD[2], 0, 0.05, -0.016, 0, -0.07, -0.02, 0.0655, 0.0655) < 0.011 ? [240, 104, 34] : [255, 255, 255]; },
    shade: (x, y, z) => min(D(x, y, z), cap(x, y - HEAD[1], z - HEAD[2], 0, 0.1, 0, 0, -0.08, -0.02, 0.055, 0.055)),
    onArm: (x, y, z) => { const [u, v, w] = toArm(x < 0 ? -1 : 1, x, y, z); return v < -0.035 && hypot(u, w) < 0.1 && abs(x) > 0.15; },
    uv: (x, y, z, arm) => { const s = x < 0 ? -1 : 1, [u, v, w] = toArm(s, x, y, z); if (arm) return long ? [0.55 + atan2(u, w) * 0.375 / (2 * PI), 0.06 - v * 1.7] : [0.13, 0.93]; let a = atan2(x, (z + 0.005) / 0.7) / (2 * PI) + 0.25 + TURN; a -= floor(a); return [a, clamp((y - CH + 0.1) / 0.605, 0.002, 0.998)]; },
    weight: (x, y, z) => { const s = x < 0 ? -1 : 1, c = y - CH, [u, v, w] = toArm(s, x, y, z), near = ss(0.17, 0.1, hypot(u, w)), a = ss(0.045, -0.075, v) * near * ss(0.1, 0.17, abs(x)), e = ss(-0.235, -0.335, v), q = ss(0.13, -0.07, c) * (1 - a) * 0.75, t = ss(0.485, 0.53, c) * (1 - a) * 0.5; return [[B.S(s), a * (1 - e)], [B.E(s), a * e], [B.hips, q], [B.neck, t], [B.chest, max(0, 1 - a - q - t)]]; } });
  const E = (x, y, z) => pants(x, y, z, long); parts[long ? 'trousers' : 'shorts'] = mesh(E, [-0.23, long ? 0.03 : 0.57, -0.15], [0.23, 0.96, 0.15], 0.0096, { floorK: 0.6, paint: (x, y, z) => { const v = y - LY + 0.283 - 0.012 * ss(0, 0.11, abs(x) - HX + 0.03); return long ? [165, 141, 102] : v < 0.014 ? [240, 104, 34] : abs(x) > 0.1 && abs(z - 0.004) < 0.0095 && v > 0 ? [246, 241, 226] : [54, 102, 80]; }, shade: (x, y, z) => min(E(x, y, z), y > 0.845 ? 0.004 : 0.845 - y + 0.004), 
    weight: (x, y, z) => { const s = x < 0 ? -1 : 1, v = y - LY, l = ss(0.045, -0.13, v) * (0.5 + 0.5 * ss(0.0, 0.05, abs(x))), k = long ? ss(-0.375, -0.485, v) : 0; return [[B.hips, 1 - l], [B.L(s), l * (1 - k)], [B.K(s), l * k]]; } });
  parts['shoes' + (long ? 'Brown' : '')] = two(s => mesh((x, y, z) => shoe(x, y, z, s), [-0.062, -0.095, -0.085], [0.062, 0.035, 0.2], 0.0039, { paint: (x, y, z) => shoePaint(x, y, z, s, long), out: p => [p[0] + s * HX, p[1] + LY - 0.845, p[2]], weight: () => [[B.A(s), 1]] }));
}
const lin = v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
for (const [file, names] of [['jogger', { head: 'head', arms: 'arms', legs: 'legs', shirt: 'shirt', pants: 'shorts', shoes: 'shoes' }], ['visitor', { head: 'head', arms: 'hands', shirt: 'shirtLong', pants: 'trousers', shoes: 'shoesBrown' }]]) {
  const head = { out: OUT, parts: {} }, bufs = []; let off = 0; const put = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - b.length % 4) % 4, o = off; bufs.push(b, Buffer.alloc(pad)); off += b.length + pad; return [o, a.length]; };
  for (const [as, k] of Object.entries(names)) { const m = parts[k], n = m.pos.length / 3, sw = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { let r = 255; for (let j = 3; j > 0; j--) { sw[i * 4 + j] = Math.round(m.sw[i * 4 + j] * 255); r -= sw[i * 4 + j]; } sw[i * 4] = r; }
    const four = (f, w) => Array.from({ length: n * 4 }, (_, i) => i % 4 === 3 ? w : Math.round(f((i >> 2) * 3 + i % 4)));
    head.parts[as] = { n, pos: put(Int16Array.from(m.pos, v => Math.round(v * 16000))), nor: put(Int8Array.from(four(i => m.nor[i] * 127, 0))), col: put(Uint8Array.from(four(i => lin(m.col[i]) * 255, 255))), ...(m.uv.length ? { uv: put(Uint16Array.from(m.uv, v => Math.round(clamp(v / 2) * 65535))) } : {}), si: put(Uint8Array.from(m.si)), sw: put(sw), ix: put(Uint16Array.from(m.ix)) }; if (n > 65535) throw new Error(k + ' has too many points'); console.log(file, as.padEnd(6), n, 'points', m.ix.length / 3, 'triangles'); }
  const j = Buffer.from(JSON.stringify(head)), pad = Buffer.alloc((4 - j.length % 4) % 4, 32), len = Buffer.alloc(4); len.writeUInt32LE(j.length + pad.length); const f = path.join(path.dirname(fileURLToPath(import.meta.url)), `../../www/data/people/${file}.bin`);
  fs.writeFileSync(f, Buffer.concat([len, j, pad, ...bufs])); console.log((fs.statSync(f).size / 1024 | 0) + ' KB in', (Date.now() - t0) / 1000, 's'); }
