// London's Underground trains in Bird's-eye (v1322), from photographs: the S stock (District, Circle, Hammersmith & City,
// Metropolitan), full height and walk-through, and the round deep-level trains of the other lines: white, red doors, a
// blue skirt, red ends. Where each one is: tubefeed.js.
import * as THREE from 'three';
import { builder, canvasTex, rrect } from './mbta3d.js';
import { TUBE } from './tubefeed.js';
import { makeLondonRail } from './londonrail3d.js';

const BYNAME = new Map(Object.values(TUBE).map(l => [l.name, l]));
export const isTube = rail => BYNAME.has(rail);
export const tunnelOf = rail => { const l = BYNAME.get(rail); return l && !l.deep && !l.rail ? 'sub' : rail; };   // (v1324) whose tunnels she runs in: the four older lines share theirs
export const tubeLook = rail => { const l = BYNAME.get(rail); return { cars: l.cars, len: l.len, body: 0xe8e9ea, band: parseInt(l.col.slice(1), 16) }; };

// ── her cars ──
const WHITE = '#e9eaeb', RED = '#d5232a', BLUE = '#1b3f94', ROOF = '#b9bdc1', PANE = '#161d24';
// her cross-section from the skirt up over the roof's middle: [x from the middle, height over the rail]
function profile(deep) {
  const P = [], [W, H, y0, y1, n] = deep ? [1.31, 2.88, 0.55, 1.75, 2.0] : [1.46, 3.68, 0.9, 2.95, 2.6];
  P.push([W - (deep ? 0.05 : 0.04), y0], [W, y0 + 0.45], [W, y1]);
  for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; P.push([W * Math.cos(a) ** (2 / n), y1 + (H - y1) * Math.sin(a) ** (2 / n)]); }
  const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, s, S: s[s.length - 1], y0, H, W };
}
const PROF = { deep: profile(true), sub: profile(false) };
const PX = 56;
// one side, skirt to roof's middle: x along her, y the way up round the profile (sAt: how far round height y is)
function sideTex(L, pr, cab) {
  const sAt = y => { for (let i = 1; i < pr.P.length; i++) if (y <= pr.P[i][1]) return pr.s[i - 1] + (pr.s[i] - pr.s[i - 1]) * (y - pr.P[i - 1][1]) / ((pr.P[i][1] - pr.P[i - 1][1]) || 1); return pr.S; };
  return canvasTex(`tube${L.len}${L.deep || 0}${L.face || 's'}${cab}`, Math.round(L.len * PX), Math.round(pr.S * PX), (c, w, h) => {
    const Y = y => h - sAt(y) * PX, X = m => m * PX, box = (a, b, y0, y1, col, r = 0) => { c.fillStyle = col; if (r) { rrect(c, X(a), Y(y1), X(b - a), Y(y0) - Y(y1), r); c.fill(); } else c.fillRect(X(a), Y(y1), X(b - a), Y(y0) - Y(y1)); };
    const deep = L.deep, eave = deep ? 2.35 : 3.05, sk = deep ? 0.98 : 1.35, w0 = deep ? 1.35 : 1.95, w1 = deep ? 2.12 : 2.8, dTop = deep ? 2.42 : 3.0;
    c.fillStyle = ROOF; c.fillRect(0, 0, w, h); box(0, L.len, pr.y0, eave, WHITE); box(0, L.len, pr.y0, sk, BLUE);
    // the doors: S stock three pairs a car, evenly; the deep trains two pairs in the middle and a single at each end
    const D = deep ? [[0.9, 0.8], [L.len * 0.34 - 0.8, 1.6], [L.len * 0.66 - 0.8, 1.6], [L.len - 1.7, 0.8]] : [0.18, 0.5, 0.82].map(f => [L.len * f - 0.8, 1.6]);
    if (cab === 1) { box(0, deep ? 2.1 : 1.7, pr.y0, eave, RED); if (deep) D.shift(); }   // (her cab's side: red, its door)
    if (cab === 2) { box(L.len - (deep ? 2.1 : 1.7), L.len, pr.y0, eave, RED); if (deep) D.pop(); }
    if (cab) { const f = (a, b) => cab === 1 ? [a, b] : [L.len - b, L.len - a], [a, b] = f(0.75, 1.45), [p, q] = f(0.2, 0.62); box(a - 0.02, b + 0.02, pr.y0 + 0.08, dTop, '#8d161b'); box(a, b, pr.y0 + 0.1, dTop - 0.02, RED); box(a + 0.12, b - 0.12, w0, w1, PANE, 6); box(p, q, w0 + 0.1, w1, PANE, 6); }   // (her driver's door and side window)
    const lit = (a, b) => { box(a - 0.05, b + 0.05, w0 - 0.05, w1 + 0.05, '#2a3036', 7); const g = c.createLinearGradient(0, Y(w1), 0, Y(w0)); g.addColorStop(0, '#d9d3bd'); g.addColorStop(0.28, '#6f6e66'); g.addColorStop(1, PANE); box(a, b, w0, w1, g, 6); };
    let m = cab === 1 ? (deep ? 2.3 : 1.9) : 0.25;
    for (const [a, dw] of [...D, [L.len - (cab === 2 ? (deep ? 2.1 : 1.7) : 0), 0]]) {   // the windows, between the doors
      const gap = a - 0.25 - m; if (gap > 0.5) { const n = Math.max(1, Math.round(gap / 1.7)); for (let i = 0; i < n; i++) lit(m + gap * i / n + 0.06, m + gap * (i + 1) / n - 0.06); }
      if (dw) { box(a - 0.03, a + dw + 0.03, pr.y0 + 0.05, dTop + 0.03, '#6b1014'); box(a, a + dw, pr.y0 + 0.08, dTop, RED); const n = dw > 1 ? 2 : 1; for (let i = 0; i < n; i++) { const x = a + dw * i / n; box(x + 0.13, x + dw / n - 0.13, w0 - 0.12, w1, PANE, 7); if (i) box(x - 0.015, x + 0.015, pr.y0 + 0.08, dTop, '#5c0e12'); } }
      m = a + dw + 0.25;
    }
    // the roundel, amidships under the windows
    const x = X(L.len / 2 + (deep ? 0 : 2.6)), y = Y((sk + w0) / 2 + 0.02), r = 0.17 * PX; c.strokeStyle = RED; c.lineWidth = r * 0.42; c.beginPath(); c.arc(x, y, r * 0.8, 0, 7); c.stroke(); c.fillStyle = BLUE; c.fillRect(x - r * 1.35, y - r * 0.24, r * 2.7, r * 0.48);
  });
}
// her end: red, the windscreen's glass, the door in the middle, her destination in amber
function faceTex(L, pr) {
  const F = 110; return canvasTex(`tubeface${L.name}`, Math.round(pr.W * 2 * F), Math.round((pr.H - pr.y0) * F), (c, w, h) => {
    const X = m => (m + pr.W) * F, Y = y => h - (y - pr.y0) * F, box = (a, b, y0, y1, col, r = 0) => { c.fillStyle = col; rrect(c, X(a), Y(y1), (b - a) * F, (y1 - y0) * F, r * F); c.fill(); };
    c.fillStyle = RED; c.fillRect(0, 0, w, h); const W = pr.W;
    if (!L.deep) { box(-W + 0.2, W - 0.2, 1.75, 3.45, '#14181c', 0.3); box(-0.42, 0.42, 1.0, 3.42, RED, 0.06); box(-0.32, 0.32, 1.95, 2.95, '#20282f', 0.05); box(-W + 0.12, W - 0.12, 0.92, 1.12, '#23262a', 0.05); }
    else if (L.face === 'old') { box(-W + 0.1, W - 0.1, 1.55, 2.6, '#4a4f55', 0.25); for (const [a, b] of [[-1.08, -0.45], [-0.33, 0.33], [0.45, 1.08]]) box(a, b, 1.65, 2.35, PANE, 0.08); }
    else if (L.face === '92') { box(-W + 0.14, W - 0.14, 1.2, 2.55, '#8d9299', 0.3); for (const [a, b] of [[-1.05, -0.42], [0.42, 1.05]]) box(a, b, 1.6, 2.42, PANE, 0.1); box(-0.33, 0.33, 0.95, 2.45, '#a9adb2', 0.05); box(-0.26, 0.26, 1.55, 2.35, PANE, 0.05); }
    else { box(-W + 0.12, W - 0.12, 1.42, 2.62, '#191d21', 0.32); box(-0.36, 0.36, 1.42, 2.5, '#2d3338', 0.05); box(-0.27, 0.27, 1.6, 2.36, '#11161a', 0.05); }
    const ty = L.deep ? 2.52 : 3.3; c.fillStyle = '#0b0c0d'; c.fillRect(X(-0.52), Y(ty + 0.08), 1.04 * F, 0.17 * F); c.fillStyle = '#ffa51f'; c.font = `bold ${Math.round(0.12 * F)}px Helvetica, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L.name.replace(/ line$/, ''), X(0), Y(ty));
    c.fillStyle = '#f4efe0'; for (const s of [-1, 1]) for (const d of [0, 0.2]) { c.beginPath(); c.arc(X(s * (W - 0.32 - d)), Y(L.deep ? 1.12 : 1.42), 0.075 * F, 0, 7); c.fill(); }
  });
}
export function makeTubeTrain(rail) {
  const L = BYNAME.get(rail); if (L.rail) return makeLondonRail(L);   // (v1324)
  const pr = L.deep ? PROF.deep : PROF.sub, B = builder(0.34), GAP = 0.7, n = L.cars, length = n * L.len + (n - 1) * GAP, spans = [];
  const face = new THREE.Shape([...pr.P, ...[...pr.P].reverse().slice(1).map(([x, y]) => [-x, y])].map(([x, y]) => new THREE.Vector2(x, y)));
  let z = -length / 2;
  for (let i = 0; i < n; i++) {
    const z0 = z, z1 = z + L.len;
    for (const s of [-1, 1]) {   // each side with its half of the roof; front at the picture's left, on her port side (seen from outside)
      const cab = i === 0 ? 1 : i === n - 1 ? 2 : 0, pos = [], uv = [], nor = [], V = (k, e) => { const [x, y] = pr.P[k], a = pr.P[Math.max(0, k - 1)], b = pr.P[Math.min(pr.P.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); pos.push(s * x, y, e ? z1 : z0); uv.push(e, pr.s[k] / pr.S); nor.push(s * (b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0); };
      for (let k = 1; k < pr.P.length; k++) for (const [q, e] of s > 0 ? [[k - 1, 1], [k - 1, 0], [k, 0], [k - 1, 1], [k, 0], [k, 1]] : [[k - 1, 0], [k - 1, 1], [k, 1], [k - 1, 0], [k, 1], [k, 0]]) V(q, e);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      B.geo(sideTex(L, pr, cab), g);
    }
    for (const [zz, d, out] of [[z0, -1, i === 0], [z1, 1, i === n - 1]]) {
      const g = new THREE.ShapeGeometry(face); if (d < 0) g.rotateY(Math.PI);
      if (out) { const f = g.toNonIndexed(), P = f.attributes.position, uv = []; for (let k = 0; k < P.count; k++) uv.push((d * P.getX(k) + pr.W) / (2 * pr.W), (P.getY(k) - pr.y0) / (pr.H - pr.y0)); f.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); f.translate(0, 0, zz); B.geo(faceTex(L, pr), f);
        for (const s of [-1, 1]) B.put(d < 0 ? 'lamp' : 'tail', new THREE.CylinderGeometry(0.07, 0.07, 0.04, 10), s * (pr.W - 0.32), L.deep ? 1.12 : 1.42, zz + d * 0.02, Math.PI / 2); B.box('under', 0.5, 0.35, 0.5, 0, 0.65, zz + d * 0.15); }
      else B.put('dark', g, 0, 0, zz);
    }
    if (i < n - 1) B.box('dark', L.deep ? 1.2 : 2.5, L.deep ? 1.5 : 2.4, GAP, 0, L.deep ? 1.6 : 2.2, z1 + GAP / 2);   // (the S stock's gangway: you can walk her length)
    B.box('under', 2.1, 0.4, L.len * 0.5, 0, pr.y0 - 0.12, (z0 + z1) / 2); B.bogies(z0, L.len, [0.16, 0.84], L.deep ? 0.35 : 0.42);
    spans.push([z0, z1]); z = z1 + GAP;
  }
  return { group: B.finish(), length, spans, cab: [0, L.deep ? 2.05 : 2.6, -length / 2 + 0.7] };
}
