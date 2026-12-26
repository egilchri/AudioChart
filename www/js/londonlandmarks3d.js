// The Tower of London, Tower Bridge and London Bridge (v1333, asked: "more iconic sites like London Bridge and the Tower of
// London"). The Tower had been plain blocks with a street's windows on them; Tower Bridge two slabs with thin cables; London
// Bridge a deck on posts. Now: the Tower's own outlines and heights (OpenStreetMap's, data/landmarks/tower-of-london.json,
// built by design/london/build_landmarks.py) in rubble stone with battlements, loops and mullioned windows, and the White
// Tower with its pale buttresses, round-headed windows and four lead cupolas under gilt vanes; Tower Bridge's gothic towers,
// its walkways, its blue and white chains (each side span's two unequal crescents), piers and gatehouses; London Bridge's
// three flat spans (260, 340 and 260 ft) on two granite piers. From photographs and published figures.
// Fetched only for a bay with `landmarks` in regions3d.js. Each: x east (or across), y up, z south (or along).
import * as THREE from 'three';

const DEG = Math.PI / 180, TAU = Math.PI * 2;
const RAG = 0xd6c8a8, RAG2 = 0xcbbd9e, PALE = 0xe9e2d0, LEAD = 0x98a1aa, DARK = 0x23282e, GILT = 0xd9a62e, SLATE = 0x4d565f;
const PORT = 0xded9cc, PORTL = 0xf2eee3, GRAN = 0xa8a294, BLUE = 0x5b9fc6, WHITE = 0xeef2f4, CONC = 0xb4b0a6;

// faces into two buffers: stone (a rubble texture over the vertex colour) and plain
export function mason() {
  const buf = () => ({ p: [], n: [], c: [], u: [] }), B = { stone: buf(), plain: buf() }, C = new THREE.Color();
  const tri = (T, a, b, c, col, out) => {
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz); if (L < 1e-7) return; nx /= L; ny /= L; nz /= L;
    if (out && nx * out[0] + ny * out[1] + nz * out[2] < 0) { [b, c] = [c, b]; nx = -nx; ny = -ny; nz = -nz; }
    C.set(col); const h = Math.hypot(nx, nz);
    for (const q of [a, b, c]) { T.p.push(q[0], q[1], q[2]); T.n.push(nx, ny, nz); T.c.push(C.r, C.g, C.b); if (h < 0.7) T.u.push(q[0] / 5, q[2] / 5); else T.u.push((q[2] * nx - q[0] * nz) / h / 5, q[1] / 5); }
  };
  const M = {
    quad(k, a, b, c, d, col, out) { tri(B[k], a, b, c, col, out); tri(B[k], a, c, d, col, out); },
    tri(k, a, b, c, col, out) { tri(B[k], a, b, c, col, out); },
    // a box: its middle, its half-lengths along u (level, unit [x, z]) and across it, its bottom and top
    box(k, x, z, y0, y1, hu, hv, col, u = [1, 0], bottom = false) {
      const v = [-u[1], u[0]], P = (a, b, y) => [x + u[0] * a * hu + v[0] * b * hv, y, z + u[1] * a * hu + v[1] * b * hv];
      for (const s of [-1, 1]) { M.quad(k, P(s, -1, y0), P(s, 1, y0), P(s, 1, y1), P(s, -1, y1), col, [u[0] * s, 0, u[1] * s]); M.quad(k, P(-1, s, y0), P(1, s, y0), P(1, s, y1), P(-1, s, y1), col, [v[0] * s, 0, v[1] * s]); }
      M.quad(k, P(-1, -1, y1), P(1, -1, y1), P(1, 1, y1), P(-1, 1, y1), col, [0, 1, 0]); if (bottom) M.quad(k, P(-1, -1, y0), P(1, -1, y0), P(1, 1, y0), P(-1, 1, y0), col, [0, -1, 0]);
    },
    // an outline raised from y0 to y1, roofed
    prism(k, pts, y0, y1, col, roof = null) {
      const s = Math.sign(area(pts)) || 1;
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; M.quad(k, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col, [(b[1] - a[1]) * s, 0, -(b[0] - a[0]) * s]); });
      if (roof != null) for (const [i, j, l] of THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(p[0], p[1])), [])) M.tri('plain', [pts[i][0], y1, pts[i][1]], [pts[j][0], y1, pts[j][1]], [pts[l][0], y1, pts[l][1]], roof, [0, 1, 0]);
    },
    // turned about an upright axis: a profile of [radius, height], n-sided
    turn(k, x, z, prof, n, col, a0 = 0) { for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < n; j++) { const a = a0 + j * TAU / n, b = a + TAU / n, m = (a + b) / 2, [r0, y0] = prof[i], [r1, y1] = prof[i + 1], P = (r, y, t) => [x + r * Math.cos(t), y, z + r * Math.sin(t)]; M.quad(k, P(r0, y0, a), P(r0, y0, b), P(r1, y1, b), P(r1, y1, a), col, [Math.cos(m) * (y1 - y0 || 0.01), r0 - r1, Math.sin(m) * (y1 - y0 || 0.01)]); } },
    rod(a, b, r, col, n = 4) {
      const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new THREE.Vector3(0, 1, 0); if (Math.abs(d.y) > 0.9) u.set(1, 0, 0); u.cross(d).normalize(); const v = d.clone().cross(u);
      for (let j = 0; j < n; j++) { const f = t => [u.x * Math.cos(t) + v.x * Math.sin(t), u.y * Math.cos(t) + v.y * Math.sin(t), u.z * Math.cos(t) + v.z * Math.sin(t)], p = f(j * TAU / n), q = f((j + 1) * TAU / n), o = f((j + 0.5) * TAU / n), A = (e, w) => [e[0] + w[0] * r, e[1] + w[1] * r, e[2] + w[2] * r]; M.quad('plain', A(a, p), A(a, q), A(b, q), A(b, p), col, o); }
    },
    // a flat opening on a wall: at [x, z], facing o (level, unit), w wide from y to y + h, its head round, pointed or square, `off` proud
    light(x, z, o, y, w, h, col, head = 'round', off = 0.06) {
      const t = [-o[1], o[0]], P = (a, yy) => [x + t[0] * a + o[0] * off, yy, z + t[1] * a + o[1] * off], out = [o[0], 0, o[1]], r = w / 2, rise = head === 'round' ? r : head === 'pointed' ? r * 1.6 : 0, ys = y + h - rise, n = 6;
      M.quad('plain', P(-r, y), P(r, y), P(r, ys), P(-r, ys), col, out);
      if (rise) for (let i = 0; i < n; i++) { const f = j => { const q = j / n * 2 - 1; return [r * q, ys + rise * (head === 'round' ? Math.sqrt(Math.max(0, 1 - q * q)) : 1 - Math.abs(q) ** 1.7)]; }, a = f(i), b = f(i + 1); M.tri('plain', P(0, ys), P(...a), P(...b), col, out); M.tri('plain', P(0, ys), P(...a), P(...b), col, out); }
    },
    // battlements round an outline, on its edge at y
    merlons(k, pts, y, col, { pitch = 2.7, len = 1.6, h = 0.95, t = 0.28, skip } = {}) {
      const L = pts.map((a, i) => Math.hypot(pts[(i + 1) % pts.length][0] - a[0], pts[(i + 1) % pts.length][1] - a[1])), per = L.reduce((s, v) => s + v, 0), n = Math.max(3, Math.round(per / pitch)); let i = 0, base = 0;
      for (let j = 0; j < n; j++) { const s = (j + 0.5) * per / n; while (s > base + L[i] && i < pts.length - 1) base += L[i++]; const a = pts[i], b = pts[(i + 1) % pts.length], f = (s - base) / (L[i] || 1), u = [(b[0] - a[0]) / (L[i] || 1), (b[1] - a[1]) / (L[i] || 1)], x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; if (skip?.(x, z)) continue; M.box(k, x, z, y, y + h, len / 2, t, col, u); M.box('plain', x, z, y + h, y + h + 0.12, len / 2 + 0.08, t + 0.08, PALE, u); }
    },
    // walk an outline, calling f(x, z, outward) every `step`, clear of each side's ends
    along(pts, step, f, min = 0) {
      const s = Math.sign(area(pts)) || 1; let carry = 0;
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!L) return; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = [u[1] * s, -u[0] * s];
        if (L >= Math.max(min, 3)) { const n = Math.max(1, Math.round(L / step)); for (let j = 0; j < n; j++) f(a[0] + u[0] * L * (j + 0.5) / n, a[1] + u[1] * L * (j + 0.5) / n, o, j, n); carry = 0; }
        else if (!min) { carry += L; if (carry >= step) { carry = 0; f((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, o, 0, 1); } } });
    },
    // a wall across x with an arched way through it, from z0 to z1: half its opening, the spring and crown of the arch
    gate(k, z0, z1, X, y0, y1, half, spring, crown, col, soffit) {
      const n = 10, arc = i => { const q = i / n * 2 - 1; return [half * q, spring + (crown - spring) * (1 - Math.abs(q) ** 1.9)]; };
      for (const [z, o] of [[z0, -1], [z1, 1]]) { for (const s of [-1, 1]) M.quad(k, [s * half, y0, z], [s * X, y0, z], [s * X, y1, z], [s * half, y1, z], col, [0, 0, o]); for (let i = 0; i < n; i++) { const a = arc(i), b = arc(i + 1); M.quad(k, [a[0], a[1], z], [b[0], b[1], z], [b[0], y1, z], [a[0], y1, z], col, [0, 0, o]); } }
      for (const s of [-1, 1]) { M.quad(k, [s * X, y0, z0], [s * X, y0, z1], [s * X, y1, z1], [s * X, y1, z0], col, [s, 0, 0]); M.quad(k, [s * half, y0, z0], [s * half, y0, z1], [s * half, spring, z1], [s * half, spring, z0], soffit, [-s, 0, 0]); }
      for (let i = 0; i < n; i++) { const a = arc(i), b = arc(i + 1); M.quad('plain', [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], soffit, [0, -1, 0]); }
      for (const [z, o] of [[z0 - 0.12, -1], [z1 + 0.12, 1]]) for (let i = 0; i < n; i++) { const a = arc(i), b = arc(i + 1), g = 1.09; M.quad('plain', [a[0], a[1], z], [b[0], b[1], z], [b[0] * g, spring + (b[1] - spring) * 1.12 + 0.3, z], [a[0] * g, spring + (a[1] - spring) * 1.12 + 0.3, z], PORTL, [0, 0, o]); }
    },
    meshes(mats) { return Object.entries(B).filter(([, b]) => b.p.length).map(([k, b]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); if (k === 'stone') g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); return new THREE.Mesh(g, mats[k]); }); },
  };
  return M;
}
const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

// rubble in rough courses, near white, to lie over a stone's colour (5 m to the tile)
let RUBBLE = null;
export function rubble() {
  if (RUBBLE) return RUBBLE;
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#cbc6bb'; g.fillRect(0, 0, N, N);
  for (let y = 0, row = 0; y < N; row++) { const h = [12, 16, 14, 18, 10, 14, 16, 12][row % 8]; let x = -r() * 20; const x0 = x; while (x < N) { const w = 14 + r() * 26, v = 222 + r() * 33; for (const dx of [0, N]) { g.fillStyle = `rgb(${v},${v - r() * 5},${v - 4 - r() * 14})`; g.fillRect(x + dx + 1, y + 1, w - 2, Math.min(h, N - y) - 2); } x += w; } y += h; }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return RUBBLE = t;
}
const vane = (M, x, z, y) => { M.rod([x, y, z], [x, y + 3.6, z], 0.07, DARK); M.turn('plain', x, z, [[0, y - 0.1], [0.32, y + 0.25], [0, y + 0.6]], 8, LEAD); for (const s of [[0.6, 0], [0, 0.6]]) M.rod([x - s[0], y + 1.5, z - s[1]], [x + s[0], y + 1.5, z + s[1]], 0.05, DARK); M.box('plain', x + 0.35, z, y + 2.4, y + 3.2, 0.42, 0.04, GILT); M.box('plain', x - 0.5, z, y + 2.65, y + 2.85, 0.4, 0.03, GILT); M.turn('plain', x, z, [[0, y + 3.4], [0.2, y + 3.65], [0, y + 3.95]], 6, GILT); };

// ── The Tower of London ──
function castle(D) {
  const M = mason();
  for (const { p, g, e, k } of D.parts) {
    const top = g + e, col = k === 'rooms' ? 0xd2c19b : (p.length % 2 ? RAG : RAG2);
    if (k === 'lead') { M.prism('plain', p, g + 13, g + 15.2, LEAD, LEAD); continue; }
    M.prism('stone', p, g - 4, top, col, 0x8f8d88); M.merlons('stone', p, top, col, k === 'rooms' ? { pitch: 3.1, len: 2 } : {});
    M.along(p, 1e9, () => {});
    const s = Math.sign(area(p)) || 1;   // a string course under the battlements
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.3) return; const o = [(b[1] - a[1]) / L * s * 0.14, -(b[0] - a[0]) / L * s * 0.14]; M.quad('plain', [a[0] + o[0], top - 0.35, a[1] + o[1]], [b[0] + o[0], top - 0.35, b[1] + o[1]], [b[0] + o[0], top - 0.08, b[1] + o[1]], [a[0] + o[0], top - 0.08, a[1] + o[1]], PALE, [o[0], 0, o[1]]); });
    if (k === 'rooms') M.along(p, 4.3, (x, z, o) => { for (let f = 0; f < Math.floor((e - 1) / 4.2); f++) { const y = g + 1.3 + f * 4.2; M.light(x, z, o, y - 0.3, 2.1, 3.0, 0xdccfae, 'square', 0.05); const t = [-o[1], o[0]]; for (const q of [-0.45, 0.45]) M.light(x + t[0] * q, z + t[1] * q, o, y, 0.72, 2.3, DARK, 'pointed', 0.09); } }, 4);
    else if (k === 'gate') M.along(p, 5, (x, z, o) => { const t = [-o[1], o[0]]; M.light(x, z, o, g + 4.5, 1.6, 2.3, PALE, 'square', 0.05); for (const q of [-0.35, 0.35]) M.light(x + t[0] * q, z + t[1] * q, o, g + 4.7, 0.5, 1.9, DARK, 'round', 0.09); }, 6);
    else if (k === 'tower') M.along(p, 5.2, (x, z, o) => { for (const y of e > 9 ? [0.38, 0.72] : [0.55]) { M.light(x, z, o, g + e * y - 1, 0.62, 2, PALE, 'square', 0.05); M.light(x, z, o, g + e * y - 0.8, 0.26, 1.6, DARK, 'square', 0.09); } });
    else if (e >= 6) M.along(p, 9, (x, z, o) => { M.light(x, z, o, g + e * 0.45, 0.24, 1.5, DARK, 'square', 0.07); }, 8);
  }
  // Traitors' Gate: the wide low arch under St Thomas's Tower, to the river
  { const o = [-0.357, 0.934], x = -61.8 + o[0] * 0.1, z = 78.6 + o[1] * 0.1; M.light(x, z, o, 1.5, 11.6, 5.6, PALE, 'round', 0.1); M.light(x, z, o, 1.5, 10.2, 4.9, 0x14181b, 'round', 0.16); }
  // the White Tower
  const g = 9.4, top = g + 22.6, P = [[-12.7, -16.6], [-16.5, 18.6], [13.4, 21.4], [15.9, 20.9], [18.1, 19.7], [19.7, 17.8], [20.4, 15.5], [20.2, 13], [19.1, 10.8], [17.2, 9.3], [15.4, 8.7], [17.6, -13.8]];
  M.prism('stone', P, g - 4, top, 0xdccda9, null); M.prism('plain', P, top - 1.2, top - 1.1, RAG, 0x8d949a); M.merlons('stone', P, top, 0xdccda9, { pitch: 2.9, len: 1.75, h: 1.05, t: 0.4 });
  const face = (a, b, n) => {   // a side: its buttresses, and between them the lights of its four floors
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let o = [u[1], -u[0]]; if (o[0] * (c[0] - 1) + o[1] * (c[1] - 1) < 0) o = [-o[0], -o[1]];
    for (let i = 0; i <= n; i++) { const f = i / n * L, x = a[0] + u[0] * f, z = a[1] + u[1] * f; M.box('plain', x + o[0] * 0.15, z + o[1] * 0.15, g - 4, g + 6.2, 0.95, 0.55, 0xe3dac4, u); M.box('plain', x + o[0] * 0.05, z + o[1] * 0.05, g + 6.2, g + 20.4, 0.72, 0.42, 0xe3dac4, u); }
    for (let i = 0; i < n; i++) { const f = (i + 0.5) / n * L, x = a[0] + u[0] * f, z = a[1] + u[1] * f, w = L / n - 1.6; for (const y of [6.4, 13.6, 20.6]) M.box('plain', x, z, g + y, g + y + 0.28, w / 2 + 0.7, 0.13, 0xddd3bb, u);
      M.light(x, z, o, g + 1.6, 1.5, 3.1, PALE, 'round', 0.05); M.light(x, z, o, g + 1.8, 0.95, 2.6, DARK, 'round', 0.1);
      M.light(x, z, o, g + 7.4, Math.min(w, 3.6), 5.7, 0xe3dac4, 'round', 0.04); M.light(x, z, o, g + 7.4, Math.min(w, 3.6) - 0.8, 5.2, 0xc9b792, 'round', 0.07); M.light(x, z, o, g + 8.3, 1.75, 3.4, PALE, 'round', 0.1); M.light(x, z, o, g + 8.6, 1.1, 2.8, DARK, 'round', 0.14);
      M.light(x, z, o, g + 15.2, 1.5, 3, PALE, 'round', 0.05); M.light(x, z, o, g + 15.4, 0.92, 2.5, DARK, 'round', 0.1); }
  };
  face(P[0], P[1], 6); face(P[1], P[2], 5); face(P[10], P[11], 4); face(P[11], P[0], 5);
  M.along(P.slice(2, 11), 5, (x, z, o) => { for (const y of [2, 8.6, 15.4]) { M.light(x, z, o, g + y, 1.3, 2.9, PALE, 'round', 0.05); M.light(x, z, o, g + y + 0.2, 0.8, 2.4, DARK, 'round', 0.1); } });
  const cupola = (x, z, r, y) => { M.turn('plain', x, z, [[r * 1.1, y], [r * 1.12, y + 0.35], [r * 0.98, y + 0.45], [r * 0.93, y + 1.2], [r * 0.78, y + 2.1], [r * 0.5, y + 2.95], [r * 0.24, y + 3.6], [r * 0.1, y + 4.4], [0.1, y + 5]], 16, LEAD); vane(M, x, z, y + 5); };
  const u = [0.994, 0.104];
  for (const [x, z, h] of [[-14, 17, 31], [12.7, 19.4, 31], [-11, -14.6, 30.4]]) {
    M.box('stone', x, z, g - 4, g + h, 3, 3, 0xdccda9, u); M.box('plain', x, z, g + h - 0.5, g + h, 3.25, 3.25, 0x3c4249, u);
    const v = [-u[1], u[0]];
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) M.box('plain', x + u[0] * a * 2.7 + v[0] * b * 2.7, z + u[1] * a * 2.7 + v[1] * b * 2.7, g - 4, g + h - 0.5, 0.42, 0.42, 0xe6decb, u);
    for (const o of [u, v, [-u[0], -u[1]], [-v[0], -v[1]]]) for (const [y, H] of [[h - 3.6, 2], [h - 7.6, 1.8], [h - 15, 2]]) for (const q of y > h - 14 ? [-1, 1] : [0]) { const px = x + o[0] * 3 - o[1] * q, pz = z + o[1] * 3 + o[0] * q; M.light(px, pz, o, g + y, 0.95, H + 0.3, PALE, 'round', 0.05); M.light(px, pz, o, g + y + 0.12, 0.55, H, DARK, 'round', 0.1); }
    cupola(x, z, 2.75, g + h);
  }
  M.turn('stone', 16.4, -13, [[3.7, g - 4], [3.7, g + 30.4]], 20, 0xdccda9); M.turn('plain', 16.4, -13, [[3.95, g + 29.9], [3.95, g + 30.4], [0, g + 30.4]], 20, 0x3c4249); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, o = [Math.cos(a), Math.sin(a)]; for (const y of [26.4, 19]) { M.light(16.4 + o[0] * 3.66, -13 + o[1] * 3.66, o, g + y, 0.95, 2.4, PALE, 'round', 0.08); M.light(16.4 + o[0] * 3.66, -13 + o[1] * 3.66, o, g + y + 0.15, 0.55, 2, DARK, 'round', 0.13); } }
  cupola(16.4, -13, 3.3, g + 30.4);
  // the flag over it
  M.rod([-3, top - 1, 2], [-3, g + 37, 2], 0.11, WHITE, 6); M.box('plain', -1.1, 2, g + 34.6, g + 36.8, 1.8, 0.03, 0x1d2f6f, [1, 0], true); M.box('plain', -1.1, 2, g + 35.35, g + 36.05, 1.82, 0.05, WHITE, [1, 0], true); M.box('plain', -1.1, 2, g + 34.58, g + 36.82, 0.35, 0.05, WHITE, [1, 0], true); M.box('plain', -1.1, 2, g + 35.5, g + 35.9, 1.84, 0.07, 0xc22a35, [1, 0], true); M.box('plain', -1.1, 2, g + 34.56, g + 36.84, 0.2, 0.07, 0xc22a35, [1, 0], true);
  return M;
}

// ── Tower Bridge: z along it, + south ──
const TB = 41.4;   // (each tower's middle from the bridge's)
function towerBridge() {
  const M = mason(), I = mason(), lat = (a, b, r, c) => I.rod(a, b, r, c);   // (I: the ironwork, lit white at night)
  const PIER = [[-27.6, -2.5], [-28.4, 0], [-26.8, 3], [-24.6, 6.2], [-21.4, 8.8], [-18, 10.2], [-15, 10.6], [15.5, 10.6], [18.6, 10], [21.6, 8.6], [24.6, 6], [27, 2.6], [28.3, -0.2], [27.2, -3], [25.6, -5], [23, -7.6], [19.6, -9.8], [16, -10.6], [-15, -10.6], [-18.4, -10.2], [-22, -8.4], [-25, -5.8]];
  for (const e of [-1, 1]) {
    const c = e * TB, at = z => c + z;
    const P = PIER.map(([x, z]) => [x, at(z)]), P2 = P.map(([x, z]) => [x * 1.02, c + (z - c) * 1.05]);
    M.prism('stone', P, -9, 8.3, GRAN, null); M.prism('plain', P2, 7.7, 8.4, 0xbab4a6, 0x9b968b); M.merlons('plain', P, 8.4, 0xb6b0a2, { pitch: 3.2, len: 3.1, h: 1.1, t: 0.25, skip: x => Math.abs(x) < 10.8 });
    // the way through, then the shaft over it
    M.gate('stone', at(-5.2), at(5.2), 9.9, 8.4, 23, 6.4, 15.2, 20.6, PORT, 0xc4bdac);
    M.box('stone', 0, c, 23, 47, 9.9, 5.2, PORT);
    for (const y of [11.2, 23, 30.2, 37.2, 44]) for (const s of [-1, 1]) { M.box('plain', s * 10, c, y, y + 0.55, 0.22, 5.4, PORTL); if (y > 20) M.box('plain', 0, c + s * 5.25, y, y + 0.55, 10.1, 0.24, PORTL); }
    M.merlons('plain', [[-10, at(-5.3)], [10, at(-5.3)], [10, at(5.3)], [-10, at(5.3)]], 47, PORTL, { pitch: 1.5, len: 0.85, h: 0.9, t: 0.2 });
    // the narrow sides, up and down river: a panel of lights to each floor; the broad ones: three to a floor
    const win = (x, z, o, y, h, n, w) => { const t = [-o[1], o[0]], W = n * (w + 0.35) + 0.7; M.light(x, z, o, y - 0.4, W, h + 1, PORTL, 'square', 0.12); for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * (w + 0.35); M.light(x + t[0] * q, z + t[1] * q, o, y, w, h, DARK, 'pointed', 0.2); M.light(x + t[0] * q, z + t[1] * q, o, y + h * 0.42, w, 0.16, PORTL, 'square', 0.24); } };
    for (const s of [-1, 1]) {
      for (const [y, h, n] of [[12.6, 3.6, 3], [18.2, 3.3, 3], [25, 3.6, 3], [32.2, 3.4, 3], [39.2, 3.4, 3]]) win(s * 9.9, c, [s, 0], y, h, n, 1.05);
      for (const [y, h] of [[25, 3.6], [32.2, 3.4], [39.2, 3.2]]) for (const x of [-5.4, 0, 5.4]) if (!(y > 38 && s === -e && x)) win(x, c + s * 5.2, [0, s], y, h, x ? 2 : 3, 0.9);
      // the gables, over each side
      const gab = (o, L, d, y0, y1) => { const t = [-o[1], o[0]], X = o[0] * d, Z = c + o[1] * d, a = [X - t[0] * L, y0, Z - t[1] * L], b = [X + t[0] * L, y0, Z + t[1] * L], up = q => [q[0], y1 - 5, q[2]], p = [X, y1, Z], back = [0, y1, c]; M.quad('stone', a, b, up(b), up(a), PORT, [o[0], 0, o[1]]); M.tri('stone', up(a), up(b), p, PORT, [o[0], 0, o[1]]);
        for (const q of [a, b]) { const k = [q[0] - o[0] * d * 0.9, y0, q[2] - o[1] * d * 0.9]; M.quad('stone', q, up(q), up(k), k, PORT, [q[0] - X, 0, q[2] - Z]); M.quad('plain', up(q), p, [p[0] - o[0] * d * 0.9, y1, p[2] - o[1] * d * 0.9], up(k), SLATE, [q[0] - X, 3, q[2] - Z]); M.rod(up(q), p, 0.28, PORTL); }
        win(X, Z, o, y0 + 2.2, 2.8, 2, 0.95); M.rod(p, [p[0], y1 + 1.6, p[2]], 0.1, GILT); };
      gab([s, 0], 2.7, 9.95, 47, 56); gab([0, s], 3.4, 5.25, 47, 56.4);
      // the corner turrets and their spires
      for (const x of [-9.75, 9.75]) { const z = c + s * 5.05; M.turn('stone', x, z, [[1.5, 8.4], [1.45, 52]], 8, PORT, DEG * 22.5); for (const y of [23, 30.2, 37.2, 44, 47.6, 51.8]) M.turn('plain', x, z, [[1.46, y - 0.15], [1.78, y], [1.78, y + 0.45], [1.46, y + 0.6]], 8, PORTL, DEG * 22.5); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, o = [Math.cos(a), Math.sin(a)]; M.light(x + o[0] * 1.36, z + o[1] * 1.36, o, 48.8, 0.5, 2.5, DARK, 'pointed', 0.06); } M.turn('plain', x, z, [[1.8, 52.3], [0.95, 55.3], [0.12, 59]], 8, SLATE, DEG * 22.5); M.rod([x, 58.6, z], [x, 61, z], 0.09, GILT); M.rod([x - 0.5, 60.1, z], [x + 0.5, 60.1, z], 0.08, GILT); }
    }
    // the great roof
    { const A = (x, z, y) => [x, y, c + z], ring = [[8.6, 4.3, 47], [5, 2.7, 54], [1.5, 1.05, 62.5]]; for (let i = 0; i < 2; i++) { const [a, b, y] = ring[i], [p, q, Y] = ring[i + 1]; for (const s of [-1, 1]) { M.quad('plain', A(s * a, -b, y), A(s * a, b, y), A(s * p, q, Y), A(s * p, -q, Y), SLATE, [s, 0.4, 0]); M.quad('plain', A(-a, s * b, y), A(a, s * b, y), A(p, s * q, Y), A(-p, s * q, Y), SLATE, [0, 0.4, s]); } } M.box('plain', 0, c, 62.5, 63.1, 1.7, 1.25, PORTL); M.turn('plain', 0, c, [[1.1, 63.1], [0.15, 65.5]], 8, GILT); M.rod([0, 65, c], [0, 67.6, c], 0.1, GILT); M.rod([-0.6, 66.6, c], [0.6, 66.6, c], 0.09, GILT); }
    // the lookouts' cabins on the pier
    for (const s of [-1, 1]) { const x = s * 14.4; M.box('stone', x, c, 8.4, 12.6, 2.6, 3.4, PORT); M.box('plain', x, c, 12.6, 13, 2.8, 3.6, PORTL); for (const q of [-1, 1]) { M.quad('plain', [x - 2.8, 13, c + q * 3.6], [x + 2.8, 13, c + q * 3.6], [x, 15, c + q * 1], [x, 15, c + q * 1], SLATE, [0, 1, q]); M.quad('plain', [x + q * 2.8, 13, c - 3.6], [x + q * 2.8, 13, c + 3.6], [x, 15, c + 1], [x, 15, c - 1], SLATE, [q, 1, 0]); win(x, c + q * 3.4, [0, q], 9.6, 1.9, 2, 0.8); } }
    // the gatehouse at the bank
    { const z = e * 138.6; M.gate('stone', z - 3.9, z + 3.9, 11.4, -2, 21, 6.4, 13.4, 17.6, PORT, 0xc4bdac); M.merlons('plain', [[-11.4, z - 3.9], [11.4, z - 3.9], [11.4, z + 3.9], [-11.4, z + 3.9]], 21, PORTL, { pitch: 1.8, len: 1.05 }); M.box('plain', 0, z, 20.3, 20.9, 11.7, 4.2, PORTL);
      for (const s of [-1, 1]) { M.quad('plain', [-9, 21, z + s * 3], [9, 21, z + s * 3], [6, 28.6, z], [-6, 28.6, z], SLATE, [0, 0.4, s]); M.tri('plain', [s * 9, 21, z - 3], [s * 9, 21, z + 3], [s * 6, 28.6, z], SLATE, [s, 0.4, 0]); for (const q of [-1, 1]) { const x = s * 11.2, Z = z + q * 3.7; M.turn('stone', x, Z, [[1.35, -2], [1.3, 24]], 8, PORT, DEG * 22.5); M.turn('plain', x, Z, [[1.3, 23.4], [1.65, 23.7], [1.65, 24.1], [1.5, 24.1], [0.08, 28.4]], 8, SLATE, DEG * 22.5); M.light(s * 8.8, z + q * 3.9, [0, q], 11.5, 1.5, 3.4, PORTL, 'square', 0.1); M.light(s * 8.8, z + q * 3.9, [0, q], 11.8, 0.9, 2.7, DARK, 'pointed', 0.16); } } }
    // the chains: a long crescent from the tower down to the deck, a short one up from there to the gatehouse
    for (const x of [-9.3, 9.3]) {
      const seg = (z0, y0, z1, y1, sag, dep, n) => { const T = f => [x, y0 + (y1 - y0) * f - 4 * sag * f * (1 - f), e * (z0 + (z1 - z0) * f)], B = f => { const t = T(f); return [t[0], t[1] - dep * Math.sin(Math.PI * f) ** 0.75, t[2]]; };
        for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; lat(T(a), T(b), 0.36, BLUE); lat(B(a), B(b), 0.36, BLUE); if (i) lat(T(a), B(a), 0.15, WHITE); if (i && i < n - 1) { lat(T(a), B(b), 0.13, WHITE); lat(B(a), T(b), 0.13, WHITE); } const h = B(a); if (i && h[1] > 10.8) lat([h[0], h[1], h[2]], [h[0], 9, h[2]], 0.1, WHITE); } };
      seg(46.7, 39.6, 101, 11, 3.4, 4.4, 15); seg(101, 11, 135, 18.6, 1.3, 2.7, 9); I.turn('plain', x, e * 101, [[0, 10], [0.9, 10.5], [0.9, 11.5], [0, 12]], 10, 0xc23b36);
      // the side span's girder and parapet
      const z = e * (52 + 134.7) / 2, L = (134.7 - 52) / 2; I.box('plain', Math.sign(x) * 9.35, z, 6.9, 9.05, 0.22, L, WHITE, [1, 0], true); I.box('plain', Math.sign(x) * 9.45, z, 6.9, 7.3, 0.25, L, BLUE, [1, 0], true); I.box('plain', Math.sign(x) * 9.2, z, 9.1, 10.2, 0.08, L, BLUE); I.box('plain', Math.sign(x) * 9.2, z, 10.2, 10.35, 0.16, L, WHITE); for (let i = 0; i <= 26; i++) I.box('plain', Math.sign(x) * 9.2, e * (52 + i * 82.7 / 26), 9.05, 10.5, 0.17, 0.17, WHITE);
      // its half of the opening span: an arched girder, deepest at the pier
      const Y = q => 7.2 - 4.2 * (q / 31) ** 2, N = 11; for (let i = 0; i < N; i++) { const a = i * 31 / N, b = (i + 1) * 31 / N; for (const X of [x, x * 0.35]) { lat([X, Y(a), e * a], [X, Y(b), e * b], 0.3, BLUE); if (i > 2) { lat([X, 7.8, e * a], [X, Y(b), e * b], 0.13, WHITE); lat([X, 7.8, e * b], [X, Y(b), e * b], 0.13, WHITE); } } I.box('plain', Math.sign(x) * 9.2, e * (a + b) / 2, 9.1, 10.25, 0.08, (b - a) / 2, i % 2 ? BLUE : 0x6fb0d2); I.box('plain', Math.sign(x) * 9.2, e * b, 9.05, 10.45, 0.17, 0.17, WHITE); } I.box('plain', Math.sign(x) * 9.35, e * 15.5, 7.6, 9.05, 0.2, 15.5, BLUE, [1, 0], true);
    }
  }
  // the two high walkways: lattice sides, a lead roof, the arms in the middle
  for (const s of [-1, 1]) {
    const x = s * 7.4, L = 36.3; I.box('plain', x, 0, 39.7, 40.6, 2.15, L, BLUE, [1, 0], true); I.box('plain', x, 0, 44.5, 45, 2.3, L, 0x7c868e, [1, 0], true); I.box('plain', x, 0, 40.6, 44.5, 1.75, L, 0x4b626e);
    for (const q of [-2.05, 2.05]) { lat([x + q, 40.7, -L], [x + q, 40.7, L], 0.2, BLUE); lat([x + q, 44.3, -L], [x + q, 44.3, L], 0.2, BLUE); lat([x + q, 41.6, -L], [x + q, 41.6, L], 0.12, WHITE); for (let i = 0; i < 33; i++) { const a = -L + i * 2.2, b = a + 2.2; lat([x + q, 41.6, a], [x + q, 44.2, b], 0.1, WHITE); lat([x + q, 44.2, a], [x + q, 41.6, b], 0.1, WHITE); } for (const z of [-24, -12, 12, 24]) I.box('plain', x + q, z, 40.4, 45, 0.18, 0.6, 0x6fb0d2); }
    M.box('plain', x + s * 2.3, 0, 39.9, 45.2, 0.25, 2.2, PORTL); M.turn('plain', x + s * 2.6, 0, [[0, 41], [1.2, 41.6], [1.2, 43.4], [0, 44]], 10, GILT); M.box('plain', x + s * 2.3, 0, 45.2, 46.6, 0.2, 1, GILT);
    for (const z of [-9, 9]) { M.rod([x, 45, z * s], [x, 51, z * s], 0.08, WHITE); M.box('plain', x + 1.1, z * s, 49.3, 50.8, 1.1, 0.03, z > 0 ? 0xc22a35 : 0x1d2f6f, [1, 0], true); }
  }
  return [M, I];
}

// ── London Bridge (1973): z along it, + south. Its deck and roadway are bridges3d.js's; here what carries them ──
function londonBridge() {
  const M = mason(), S = mason(), top = z => 11.6 - 1.6 * Math.min(1, Math.abs(z) / 131) ** 2, P = 52, E = 131;
  const soffit = z => { const a = Math.abs(z); const f = a < P ? a / P : 1 - (a - P) / (E - P), d = a < P ? 2.2 + 4.3 * f ** 2.3 : 2.2 + 4.3 * Math.max(0, f) ** 2; return top(z) - 0.2 - d; };
  const N = 66, zs = Array.from({ length: N + 1 }, (_, i) => -E + i * 2 * E / N);
  for (let i = 0; i < N; i++) {
    const a = zs[i], b = zs[i + 1];
    for (let k = 0; k < 4; k++) { const c = -12 + k * 8, l = c - 3.1, r = c + 3.1; S.quad('plain', [l, soffit(a), a], [r, soffit(a), a], [r, soffit(b), b], [l, soffit(b), b], CONC, [0, -1, 0]); for (const [x, o] of [[l, -1], [r, 1]]) if (!((k === 0 && o < 0) || (k === 3 && o > 0))) S.quad('plain', [x, soffit(a), a], [x, top(a) - 1, a], [x, top(b) - 1, b], [x, soffit(b), b], 0x8e8b83, [o, 0, 0]); }
    for (const s of [-1, 1]) {
      M.quad('plain', [s * 15.1, soffit(a), a], [s * 15.1, soffit(b), b], [s * 16.25, top(b) - 0.5, b], [s * 16.25, top(a) - 0.5, a], CONC, [s, 0, 0]);
      const g = i % 2 ? 0x8b8e91 : 0x94979a;   // the parapet, in polished granite slabs, a steel rail on it
      M.quad('plain', [s * 16.35, top(a) - 0.6, a], [s * 16.35, top(b) - 0.6, b], [s * 16.35, top(b) + 1.05, b], [s * 16.35, top(a) + 1.05, a], g, [s, 0, 0]); M.quad('plain', [s * 16, top(a), a], [s * 16, top(b), b], [s * 16, top(b) + 1.05, b], [s * 16, top(a) + 1.05, a], g, [-s, 0, 0]); M.quad('plain', [s * 16, top(a) + 1.05, a], [s * 16, top(b) + 1.05, b], [s * 16.35, top(b) + 1.05, b], [s * 16.35, top(a) + 1.05, a], 0xa6a9ab, [0, 1, 0]);
      M.rod([s * 16.17, top(a) + 1.32, a], [s * 16.17, top(b) + 1.32, b], 0.05, 0xc4c8cb); M.rod([s * 16.17, top(a) + 1, a], [s * 16.17, top(a) + 1.32, a], 0.04, 0xc4c8cb); M.rod([s * 16.42, top(a) - 0.6, a], [s * 16.42, top(a) + 1.05, a], 0.05, 0x5d6063);
    }
  }
  for (const e of [-1, 1]) {
    const z = e * P; M.box('stone', 0, z, -9, 4.6, 16.4, 3.1, 0xc9c4b8); M.box('plain', 0, z, 4.6, 5, 16.1, 2.5, CONC); for (const y of [1.6, 3.1]) M.box('plain', 0, z, y, y + 0.08, 16.46, 3.15, 0x9c978b);
    for (const s of [-1, 1]) { M.box('plain', s * 16.4, z, 4.6, top(z) + 0.2, 0.55, 0.55, 0xbfbab0); M.turn('plain', s * 16.4, z, [[0.75, top(z) + 0.2], [0, top(z) + 0.9]], 4, 0xbfbab0, DEG * 45); }
    M.box('stone', 0, e * (E + 3), -6, top(E) - 0.9, 16.3, 3.4, 0xc2bdb0);
  }
  for (let z = -120; z <= 120; z += 24) for (const s of [-1, 1]) { const y = top(z), x = s * 13.4; M.rod([x, y, z], [x, y + 9.5, z], 0.11, 0x4a4f53, 6); for (const q of [-1, 1]) { M.rod([x, y + 9.3, z], [x + q * 1.7, y + 9.75, z], 0.07, 0x4a4f53); S.box('plain', x + q * 2, z, y + 9.65, y + 9.85, 0.55, 0.2, 0xcfd3d4, [1, 0], true); } }
  return [M, S];
}

export function makeLandmarks({ wx, wz, castleData, docks = [] }) {
  const group = new THREE.Group(); group.name = "London's landmarks";
  const stone = () => new THREE.MeshLambertMaterial({ vertexColors: true, map: rubble(), side: THREE.DoubleSide, emissive: 0xffe2b4, emissiveIntensity: 0, emissiveMap: rubble() }), plain = em => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: em, emissiveIntensity: 0 });
  const mk = { castle: { stone: stone(), plain: plain(0xffe2b4) }, bridge: { stone: stone(), plain: plain(0xffe2b4) }, iron: { plain: plain(0xf4f8ff) }, lb: { stone: stone(), plain: plain(0xffe2b4) }, under: { plain: plain(0xe0302c) }, docks: { stone: stone(), plain: plain(0xf0f2f4) }, lit: { stone: stone(), plain: plain(0xffedcf) } };
  // (the light falls on the thing's own colour: a dark window or a slate roof stays dark in it)
  for (const m of Object.values(mk)) for (const q of Object.values(m)) q.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;'); };
  const list = [
    { name: 'Tower of London', lon: -0.0761, lat: 51.5081, brg: 0, y: 58, make: () => castleData ? castle(castleData).meshes(mk.castle) : [] },
    { name: 'Tower Bridge', lon: -0.0754 + 2.35 / 69290, lat: 51.5055 + 1.6 / 111260, brg: 22.7, y: 0, make: () => { const [M, I] = towerBridge(); return [...M.meshes(mk.bridge), ...I.meshes(mk.iron)]; } },
    { name: 'London Bridge', lon: -0.0877095, lat: 51.507928, brg: 11.2, y: 0, make: () => { const [M, S] = londonBridge(); return [...M.meshes(mk.lb), ...S.meshes(mk.under)]; } },
    ...docks,   // (v1357: the O2 and the Barrier)
  ].map(o => { const g = new THREE.Group(); g.position.set(wx(o.lon), 0, wz(o.lat)); g.rotation.y = -o.brg * DEG; g.visible = false; group.add(g); return { ...o, g, built: false }; });
  const tint = new THREE.Color();
  return { group, labels: list.filter(o => o.y).map(o => ({ text: o.name, x: o.g.position.x, y: o.y, z: o.g.position.z, far: 2600 })),
    night(k) { k = Math.min(1, k); const set = (m, v) => { for (const q of Object.values(m)) { q.userData.night ??= q.emissive.getHex(); q.emissive.set(0xe6ddcc).lerp(tint.set(q.userData.night), k); q.emissiveIntensity = 0.12 + (v - 0.12) * k; } };   // (by day a little light of its own, so pale stone in shade stays pale)
      set(mk.castle, 0.42); set(mk.bridge, 0.6); set(mk.iron, 0.85); set(mk.lb, 0.1); set(mk.under, 0.8); set(mk.docks, 0.4); set(mk.lit, 1.15); },
    update(cam) {   // each built when first within reach, one to a frame
      let one = false;
      for (const o of list) { const d = Math.hypot(o.g.position.x - cam.x, cam.y, o.g.position.z - cam.z), near = d < 14000; if (near && !o.built && !one) { one = o.built = true; for (const m of o.make(mk)) o.g.add(m); } o.g.visible = near && o.built; }
    } };
}
