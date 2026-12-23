// London's railway trains in Bird's-eye (v1324), from photographs: the Elizabeth line's Class 345 (nine cars; white, a black
// window band, blue and violet below, a raked nose with a black mask), the Overground's Class 710 (orange nose and doors,
// blue skirt) and Class 378 (flat yellow end, orange doors). Where each one is: tubefeed.js. tube3d.js asks for them.
import * as THREE from 'three';
import { builder, canvasTex, rrect } from './mbta3d.js';

const WHITE = '#eceded', PANE = '#12171c', BAND = '#1a1e23', ROOF = '#a9adb1', ORANGE = '#ee7623', NAVY = '#1c3f94', VIOLET = '#5a2d91', YELLOW = '#f7c600';
const Y0 = 0.95, EAVE = 2.98, H = 3.76, W = 1.4, PX = 52;
const PR = (() => {   // half her cross-section: the skirt up over the roof's middle
  const P = [[W - 0.05, Y0], [W, Y0 + 0.4], [W, 2.85]]; for (let i = 1; i <= 9; i++) { const a = i / 9 * Math.PI / 2; P.push([W * Math.cos(a) ** 0.72, 2.85 + (H - 2.85) * Math.sin(a) ** 0.72]); }
  const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, s, S: s[s.length - 1] };
})();
const sAt = y => { const { P, s, S } = PR; for (let i = 1; i < P.length; i++) if (y <= P[i][1]) return s[i - 1] + (s[i] - s[i - 1]) * (y - P[i - 1][1]) / ((P[i][1] - P[i - 1][1]) || 1); return S; };
const NOSE = { 345: 2.3, 710: 1.8, 378: 0.45 };
// one side of a car, `len` long as painted (a cab car's nose is its own shape); cab: 1 the nose at the left, 2 at the right
function sideTex(L, len, cab) {
  const k = L.rail; return canvasTex(`lrail${k}|${len.toFixed(1)}|${cab}`, Math.round(len * PX), Math.round(PR.S * PX), (c, w, h) => {
    const Y = y => h - sAt(y) * PX, X = m => m * PX, box = (a, b, y0, y1, col, r = 0) => { c.fillStyle = col; if (r) { rrect(c, X(a), Y(y1), X(b - a), Y(y0) - Y(y1), r); c.fill(); } else c.fillRect(X(a), Y(y1), X(b - a), Y(y0) - Y(y1)); };
    c.fillStyle = ROOF; c.fillRect(0, 0, w, h); box(0, len, Y0, EAVE, WHITE);
    const fr = k === 345 ? [0.17, 0.5, 0.83] : [0.3, 0.72], dw = 1.6, off = cab === 1 ? 1 : 0, D = fr.map(f => (cab ? off * 1.2 + f * (len - 1.2) : f * len) - dw / 2);
    if (k === 345) { let g = VIOLET; if (cab) { g = c.createLinearGradient(cab === 1 ? 0 : w, 0, cab === 1 ? w * 0.6 : w * 0.4, 0); g.addColorStop(0, VIOLET); g.addColorStop(0.45, '#4a4bab'); g.addColorStop(1, '#3d62bd'); } else g = '#3d62bd'; box(0, len, Y0, 1.72, g); box(0, len, 1.95, 2.8, BAND); box(0, len, 2.9, 2.95, ORANGE); }
    else { box(0, len, Y0, 1.36, NAVY); box(0, len, k === 710 ? 1.86 : 1.96, 2.78, BAND); box(0, len, 2.88, 2.96, ORANGE); }
    if (cab) { const f = (a, b) => cab === 1 ? [a, b] : [len - b, len - a]; box(...f(0, 1.5), k === 345 ? 1.72 : 1.36, 2.88, k === 345 ? WHITE : k === 378 ? WHITE : ORANGE); box(...f(0.45, 1.15), Y0 + 0.15, 2.8, '#c9cbcc'); box(...f(0.48, 1.12), Y0 + 0.18, 2.78, k === 345 ? WHITE : k === 378 ? WHITE : ORANGE); box(...f(0.62, 0.98), 2.0, 2.68, PANE, 6); }
    const glass = (a, b) => { const g = c.createLinearGradient(0, Y(2.72), 0, Y(2.02)); g.addColorStop(0, '#cfc9b4'); g.addColorStop(0.25, '#5f625f'); g.addColorStop(1, PANE); box(a, b, 2.02, 2.72, g, 6); };
    let m = cab === 1 ? 1.7 : 0.35; const end = len - (cab === 2 ? 1.7 : 0.35);
    for (const a of [...D, null]) {
      const to = a == null ? end : a - 0.3, gap = to - m; if (gap > 0.6) { const n = Math.max(1, Math.round(gap / 1.9)); for (let i = 0; i < n; i++) glass(m + gap * i / n + 0.05, m + gap * (i + 1) / n - 0.05); }
      if (a == null) break;
      const col = k === 345 ? '#f4f5f5' : ORANGE; box(a - 0.04, a + dw + 0.04, Y0 + 0.05, 2.88, '#30353a'); box(a, a + dw, Y0 + 0.09, 2.85, col);
      for (const x of [a, a + dw / 2]) box(x + 0.15, x + dw / 2 - 0.15, 1.72, 2.74, PANE, 8); box(a + dw / 2 - 0.012, a + dw / 2 + 0.012, Y0 + 0.09, 2.85, '#30353a');
      m = a + dw + 0.3;
    }
    // her roundel, amidships under the windows
    const x = X(D[0] + dw + 1.6), y = Y(k === 345 ? 1.42 : 1.6), r = 0.2 * PX, ring = k === 345 ? '#ffffff' : ORANGE; c.strokeStyle = ring; c.lineWidth = r * 0.4; c.beginPath(); c.arc(x, y, r * 0.8, 0, 7); c.stroke(); c.fillStyle = k === 345 ? '#ffffff' : NAVY; c.fillRect(x - r * 1.3, y - r * 0.22, r * 2.6, r * 0.44);
  });
}
// her end as seen from ahead, x across and y up
function faceTex(L) {
  const F = 110, k = L.rail; return canvasTex(`lrailface${L.name}`, Math.round(W * 2 * F), Math.round((H - Y0) * F), (c, w, h) => {
    const X = m => (m + W) * F, Y = y => h - (y - Y0) * F, box = (a, b, y0, y1, col, r = 0) => { c.fillStyle = col; rrect(c, X(a), Y(y1), (b - a) * F, (y1 - y0) * F, r * F); c.fill(); };
    const poly = (P, col) => { c.fillStyle = col; c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.closePath(); c.fill(); };
    if (k === 378) {
      c.fillStyle = YELLOW; c.fillRect(0, 0, w, h); box(-W, W, Y0, 1.3, NAVY); box(-1.18, -0.42, 2.05, 3.05, PANE, 0.12); box(0.42, 1.18, 2.05, 3.05, PANE, 0.12); box(-0.36, 0.36, 1.35, 3.15, '#2a2e33', 0.06); box(-0.27, 0.27, 2.1, 2.95, PANE, 0.05);
    } else {
      c.fillStyle = k === 345 ? WHITE : ORANGE; c.fillRect(0, 0, w, h);
      if (k === 345) { for (const s of [-1, 1]) poly([[s * W, Y0], [s * W, 1.75], [s * 1.12, 1.45], [s * 0.95, Y0]], VIOLET); } else box(-W, W, Y0, 1.32, NAVY);
      poly([[-0.82, 1.5], [0.82, 1.5], [1.12, 1.95], [1.16, 2.9], [0.92, H], [-0.92, H], [-1.16, 2.9], [-1.12, 1.95]], '#171b20');
      box(-0.9, 0.9, 2.12, 3.02, '#2b343c', 0.16); box(-0.6, 0.6, Y0 + 0.02, 1.16, '#2a2d30', 0.05);
    }
    c.fillStyle = '#0a0b0c'; c.fillRect(X(-0.5), Y(3.32), F, 0.19 * F); c.fillStyle = '#ffa51f'; c.font = `bold ${Math.round(0.14 * F)}px Helvetica, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L.name.replace(/ line$/, ''), X(0), Y(3.225));
    c.fillStyle = '#f6f1e2'; for (const s of [-1, 1]) for (const d of [0, 0.19]) { c.beginPath(); c.arc(X(s * (1.02 - d)), Y(1.56), 0.07 * F, 0, 7); c.fill(); }
  });
}
// her nose: rings from the tip back to her body, each narrower and lower toward the tip; painted from ahead
function noseGeo(k, z, d) {   // z: the tip; d: 1 back along +z (the front end), -1 (the rear)
  const R = k === 378 ? 3 : 8, N = NOSE[k], half = PR.P, ring = [...half, ...[...half].reverse().slice(1).map(([x, y]) => [-x, y])], n = ring.length, pos = [], uv = [], idx = [];
  for (let j = 0; j <= R; j++) {
    const t = j / R, back = N * (1 - Math.cos(t * Math.PI / 2)) * 0.55 + N * t * 0.45, wf = (k === 378 ? 0.93 : 0.8) + (k === 378 ? 0.07 : 0.2) * Math.sin(t * Math.PI / 2), top = (k === 378 ? 0.96 : 0.44) + (k === 378 ? 0.04 : 0.56) * Math.sin(t * Math.PI / 2);
    for (const [x, y] of ring) { const X = x * wf, Yy = Y0 + (y - Y0) * top; pos.push(X, Yy, z + d * back); uv.push((-d * X + W) / (2 * W), (Yy - Y0) / (H - Y0)); }
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, e = a + n, f = e + 1; idx.push(...(d > 0 ? [a, b, e, b, f, e] : [a, e, b, b, e, f])); }
  const c = pos.length / 3; let cy = 0; for (let i = 0; i < n; i++) cy += pos[i * 3 + 1] / n; pos.push(0, cy, z); uv.push(0.5, (cy - Y0) / (H - Y0)); for (let i = 0; i < n; i++) { const q = (i + 1) % n; idx.push(...(d > 0 ? [c, q, i] : [c, i, q])); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const f = g.toNonIndexed(); g.dispose(); return f;
}
export function makeLondonRail(L) {
  const k = L.rail, B = builder(0.34), GAP = 0.6, N = NOSE[k], n = L.cars, length = n * L.len + (n - 1) * GAP + N * 2, spans = [];
  const wall = new THREE.Shape([...PR.P, ...[...PR.P].reverse().slice(1).map(([x, y]) => [-x, y])].map(([x, y]) => new THREE.Vector2(x, y)));
  let z = -length / 2;
  for (let i = 0; i < n; i++) {
    const cab = i === 0 ? 1 : i === n - 1 ? 2 : 0, a = z, z0 = a + (cab === 1 ? N : 0), z1 = z0 + L.len, b = z1 + (cab === 2 ? N : 0);
    for (const s of [-1, 1]) {
      const pos = [], uv = [], nor = [], V = (q, e) => { const [x, y] = PR.P[q], p = PR.P[Math.max(0, q - 1)], r = PR.P[Math.min(PR.P.length - 1, q + 1)], l = Math.hypot(r[0] - p[0], r[1] - p[1]); pos.push(s * x, y, e ? z1 : z0); uv.push(e, PR.s[q] / PR.S); nor.push(s * (r[1] - p[1]) / l, -(r[0] - p[0]) / l, 0); };
      for (let q = 1; q < PR.P.length; q++) for (const [v, e] of s > 0 ? [[q - 1, 1], [q - 1, 0], [q, 0], [q - 1, 1], [q, 0], [q, 1]] : [[q - 1, 0], [q - 1, 1], [q, 1], [q - 1, 0], [q, 1], [q, 0]]) V(v, e);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); B.geo(sideTex(L, L.len, cab), g);
    }
    for (const [zz, d, out] of [[z0, -1, cab === 1], [z1, 1, cab === 2]]) {
      if (!out) { const g = new THREE.ShapeGeometry(wall); if (d < 0) g.rotateY(Math.PI); B.put('dark', g, 0, 0, zz); continue; }
      const tip = d < 0 ? a : b; B.geo(faceTex(L), noseGeo(k, tip, -d)); B.box('under', 0.5, 0.35, 0.5, 0, 0.75, tip + d * 0.1);
      for (const s of [-1, 1]) B.put(d < 0 ? 'lamp' : 'tail', new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), s * 0.95, 1.56, tip - d * (k === 378 ? 0.0 : 0.02), Math.PI / 2);
    }
    if (i < n - 1) B.box('dark', 2.3, 2.3, GAP, 0, 2.15, z1 + GAP / 2);   // (you can walk her length)
    B.box('under', 2.3, 0.45, L.len * 0.52, 0, Y0 - 0.15, (z0 + z1) / 2); B.bogies(z0, L.len, [0.14, 0.86], 0.42);
    for (const f of [0.28, 0.72]) B.box('steel', 1.7, 0.22, 3.4, 0, H + 0.06, z0 + f * L.len);   // (her cooling units)
    spans.push([a, b]); z = b + GAP;
  }
  return { group: B.finish(), length, spans, cab: [0, 2.65, -length / 2 + N * 0.75] };
}
