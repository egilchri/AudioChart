// Bow Bridge, Central Park (v1346, asked: "Bow Bridge first"): there had been open water where it crosses. Its line and width
// are OpenStreetMap's, the rise of its deck and the water under it lidar's (USGS 3DEP and the city's: 19.4 m at each end,
// 20.16 m in the middle, the Lake at 16.57 m); its parts from the Central Park Conservancy's photographs: a low cast-iron arch
// painted cream, rings within rings along the railing, scrollwork where the arch meets the piers, battered brownstone piers,
// and eight planted urns on their pedestals. The 1860s design is Calvert Vaux's and Jacob Wrey Mould's.
// In its own frame: u metres along it (south-east), v across, y up from sea level.
import * as THREE from 'three';

const BOW = { name: 'Bow Bridge', lon: -73.9717707, lat: 40.7757594, az: 148.77, water: 16.57 };
const IN = 14.6, OUT = 19.7, END = 21.7;                         // the pedestals over the piers, those at the ends, the last of the railing
const HW = 2.32, WALK = 1.95, SPAN = 13.75;                      // the railing's middle line, how far across you can walk, the arch's half span
const deck = u => 19.38 + 0.79 * 0.5 * (1 + Math.cos(Math.PI * Math.min(1, (Math.abs(u) / 14) ** 1.15)));
const APR = 29, floor = u => { const q = Math.abs(u) - END - 0.6; return q <= 0 ? deck(u) : 19.38 - 0.55 * (q / (APR - END - 0.6)) ** 1.5; };   // (and the path beyond, easing to the ground)
const soffit = u => { const q = Math.min(1, Math.abs(u) / SPAN); return BOW.water - 0.1 + (deck(0) - 0.62 - BOW.water + 0.1) * Math.max(0, 1 - q ** 2.3) ** (1 / 2.1); };
const CREAM = 0xf0e8cc, SHADOW = 0xc2ba9c, PATH = 0x7d7a72, STONE = 0x8a7660, PALE = 0x9d8a70, DARK = 0x4a463c, WOOD = 0xb2aea4;

export function makeParkBridges({ scene, wx, wz }) {
  const group = new THREE.Group(); group.name = 'parkbridges'; group.position.set(wx(BOW.lon), 0, wz(BOW.lat)); group.rotation.y = (90 - BOW.az) * Math.PI / 180;   // (u along +x, v along +z)
  const kinds = { iron: [], stone: [], wood: [], scroll: [] }, C = new THREE.Color();
  // faces: [u, y, v] corners, wound to face `out`, coloured, with texture places in metres
  const tri = (k, a, b, c, col, out) => {
    let e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const L = Math.hypot(...n); if (L < 1e-9) return; n = n.map(q => q / L);
    if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) { [b, c] = [c, b]; n = n.map(q => -q); }
    C.set(col); for (const p of [a, b, c]) kinds[k].push(p[0], p[1], p[2], n[0], n[1], n[2], C.r, C.g, C.b, Math.abs(n[0]) > 0.7 ? p[2] : p[0], Math.abs(n[1]) > 0.7 ? p[2] : p[1]);
  };
  const quad = (k, a, b, c, d, col, out) => { tri(k, a, b, c, col, out); tri(k, a, c, d, col, out); };
  const box = (k, u0, u1, y0, y1, v0, v1, col, bat = 0) => {   // (bat: how much wider its foot is, all round)
    const P = (u, y, v) => [u ? u1 + (y ? 0 : bat) : u0 - (y ? 0 : bat), y ? y1 : y0, v ? v1 + (y ? 0 : bat) : v0 - (y ? 0 : bat)];
    for (const s of [0, 1]) { quad(k, P(s, 0, 0), P(s, 0, 1), P(s, 1, 1), P(s, 1, 0), col, [s * 2 - 1, 0, 0]); quad(k, P(0, 0, s), P(1, 0, s), P(1, 1, s), P(0, 1, s), col, [0, 0, s * 2 - 1]); quad(k, P(0, s, 0), P(1, s, 0), P(1, s, 1), P(0, s, 1), col, [0, s * 2 - 1, 0]); }
  };
  // a moulding run along the bridge at the deck's rise: its section as [v, y above the deck] round it, ends open
  const run = (k, sec, u0, u1, col, base = deck, step = 0.7) => {
    const n = Math.max(1, Math.ceil((u1 - u0) / step)), mv = sec.reduce((a, p) => a + p[0], 0) / sec.length, my = sec.reduce((a, p) => a + p[1], 0) / sec.length;
    for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n, ya = base(a), yb = base(b);
      sec.forEach((p, j) => { const q = sec[(j + 1) % sec.length], mid = [(p[0] + q[0]) / 2 - mv, (p[1] + q[1]) / 2 - my], d = [q[1] - p[1], -(q[0] - p[0])], s = d[0] * mid[0] + d[1] * mid[1] < 0 ? -1 : 1;
        quad(k, [a, ya + p[1], p[0]], [b, yb + p[1], p[0]], [b, yb + q[1], q[0]], [a, ya + q[1], q[0]], col, [0, d[1] * s, d[0] * s]); }); }
  };
  const rect = (v0, v1, y0, y1) => [[v0, y0], [v1, y0], [v1, y1], [v0, y1]];

  // the deck: grey pine boards, end to end
  { const n = 64; for (let i = 0; i < n; i++) { const a = -END - 0.6 + (2 * END + 1.2) * i / n, b = a + (2 * END + 1.2) / n; quad('wood', [a, deck(a), -HW], [b, deck(b), -HW], [b, deck(b), HW], [a, deck(a), HW], WOOD, [0, 1, 0]); } }
  // the path up to it at each end, down to the ground's own height
  for (const e of [-1, 1]) { const n = 5, a0 = END + 0.6, b0 = APR; for (let i = 0; i < n; i++) { const a = a0 + (b0 - a0) * i / n, b = a + (b0 - a0) / n, w = 2.3; quad('iron', [e * a, floor(a), -w], [e * b, floor(b), -w], [e * b, floor(b), w], [e * a, floor(a), w], PATH, [0, 1, 0]); for (const f of [-1, 1]) quad('iron', [e * a, floor(a), f * w], [e * b, floor(b), f * w], [e * b, floor(b) - 1.4, f * (w + 0.5)], [e * a, floor(a) - 1.4, f * (w + 0.5)], 0x54503f, [0, 0.3, f]); } }
  for (const s of [-1, 1]) {
    const V = v => s * (HW + v), sec = p => p.map(([v, y]) => [V(v), y]);
    // its edge, top to bottom: the kerb, a cornice, and the flat band over the arch
    run('iron', sec([[-0.13, 0], [0.13, 0], [0.13, 0.12], [0.09, 0.17], [-0.09, 0.17], [-0.13, 0.12]]), -OUT, OUT, CREAM);
    run('iron', sec([[-0.1, -0.12], [0.2, -0.12], [0.26, -0.04], [0.26, 0.01], [-0.1, 0.01]]), -OUT - 0.4, OUT + 0.4, CREAM);
    run('iron', sec(rect(-0.05, 0.12, -0.36, -0.2)), -IN, IN, CREAM); run('iron', sec(rect(-0.05, 0.118, -0.2, -0.12)), -IN, IN, SHADOW);   // (the cornice's own shade under it)
    // the handrail
    run('iron', sec([[-0.1, 0.92], [0.1, 0.92], [0.17, 0.98], [0.17, 1.02], [0.1, 1.06], [-0.1, 1.06], [-0.17, 1.02], [-0.17, 0.98]]), -OUT, OUT, CREAM);
    // the arch's rib, on this face and its fellow a little way in; the band's foot over it, its end posts, and the scrollwork between
    const N = 72, at = i => SPAN * Math.sin(Math.PI / 2 * (i / N * 2 - 1)), dp = u => 0.27 + 0.13 * (Math.abs(u) / SPAN) ** 2, top = u => Math.min(soffit(u) + dp(u) * 1 + 0.5 * Math.max(0, (Math.abs(u) / SPAN - 0.86) / 0.14) ** 2, deck(u) - 0.3);
    for (const [v0, v1, col] of [[-0.1, 0.16, CREAM], [-1.0, -0.8, SHADOW], [-1.95, -1.8, SHADOW]]) for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1), ya = soffit(a), yb = soffit(b), ta = top(a), tb = top(b), A = V(v0), B = V(v1);
      quad('iron', [a, ya, B], [b, yb, B], [b, tb, B], [a, ta, B], col, [0, 0, s]); quad('iron', [a, ya, A], [b, yb, A], [b, tb, A], [a, ta, A], SHADOW, [0, 0, -s]);
      const m = (a + b) / 2; quad('iron', [a, ya, A], [b, yb, A], [b, yb, B], [a, ya, B], SHADOW, [m * 0.05, -1, 0]); quad('iron', [a, ta, A], [b, tb, A], [b, tb, B], [a, ta, B], col, [0, 1, 0]); }
    for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1), ta = top(a), tb = top(b), ca = deck(a) - 0.34, cb = deck(b) - 0.34; if (Math.max(ca - ta, cb - tb) > 0.02) quad('scroll', [a, ta - 0.03, V(0.04)], [b, tb - 0.03, V(0.04)], [b, cb, V(0.04)], [a, ca, V(0.04)], CREAM, [0, 0, s]); }
    for (const e of [-1, 1]) {
      const U = (a, b) => [Math.min(e * a, e * b), Math.max(e * a, e * b)];
      box('iron', ...U(SPAN - 0.28, SPAN + 0.16), BOW.water - 0.2, deck(SPAN) - 0.12, ...[V(-0.12), V(0.17)].sort((a, b) => a - b), CREAM);
      // the pier: battered brownstone with a sunk panel and a boss, its cap under the cornice
      const vv = (a, b) => [V(a), V(b)].sort((x, y) => x - y), base = deck(IN);
      box('stone', ...U(IN - 0.42, IN + 0.42), BOW.water + 0.02, base - 0.3, ...vv(-0.4, 0.26), PALE, 0.22); box('stone', ...U(IN - 0.72, IN + 0.72), BOW.water - 0.8, BOW.water + 0.1, ...vv(-0.4, 0.55), STONE);
      quad('stone', [e * IN - 0.2, base - 0.55, V(0.31)], [e * IN + 0.2, base - 0.55, V(0.31)], [e * IN + 0.22, BOW.water + 0.62, V(0.46)], [e * IN - 0.22, BOW.water + 0.62, V(0.46)], DARK, [0, 0, s]);
      box('stone', ...U(IN - 0.52, IN + 0.52), base - 0.32, base - 0.11, ...vv(-0.2, 0.36), PALE);
      for (let i = 0; i < 12; i++) { const p = q => [e * IN + Math.cos(q * Math.PI / 6) * 0.13, base - 0.74 + Math.sin(q * Math.PI / 6) * 0.13, V(0.36)]; tri('stone', [e * IN, base - 0.74, V(0.44)], p(i), p(i + 1), PALE, [0, 0, s]); }
      // the walls behind it, into the bank
      box('stone', ...U(IN + 0.3, END + 1.2), BOW.water - 1, base - 0.1, ...vv(-0.6, 0.1), STONE); box('stone', ...U(OUT - 0.4, OUT + 0.4), BOW.water - 0.5, base - 0.1, ...vv(-0.4, 0.22), PALE, 0.08);
      // the pedestals: a stepped foot, a panelled die, a cap and its low pyramid
      for (const c of [IN, OUT]) {
        const y = deck(c), B = (h, y0, y1, col = CREAM) => box('iron', e * c - h, e * c + h, y + y0, y + y1, ...vv(-h, h), col);
        B(0.45, -0.02, 0.2); B(0.41, 0.2, 0.26); B(0.37, 0.26, 0.96); B(0.42, 0.96, 1.02); B(0.47, 1.02, 1.09); B(0.43, 1.09, 1.12);
        for (const [f, d] of [[1, s], [-1, -s]]) { const v = V(f * 0.375), fr = (u0, u1, y0, y1) => box('iron', e * c + u0, e * c + u1, y + y0, y + y1, ...[v, v + d * 0.03].sort((a, b) => a - b), CREAM); fr(-0.28, 0.28, 0.36, 0.41); fr(-0.28, 0.28, 0.81, 0.86); fr(-0.28, -0.23, 0.36, 0.86); fr(0.23, 0.28, 0.36, 0.86);
          for (let i = 0; i < 8; i++) { const p = q => [e * c + Math.cos(q * Math.PI / 4) * (q % 2 ? 0.05 : 0.11), y + 0.61 + Math.sin(q * Math.PI / 4) * (q % 2 ? 0.05 : 0.11), v + d * 0.005]; tri('iron', [e * c, y + 0.61, v + d * 0.06], p(i), p(i + 1), CREAM, [0, 0, d]); } }
        for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) quad('iron', [e * c + a[0] * 0.43, y + 1.12, V(0) + a[1] * 0.43], [e * c + b[0] * 0.43, y + 1.12, V(0) + b[1] * 0.43], [e * c + b[0] * 0.15, y + 1.3, V(0) + b[1] * 0.15], [e * c + a[0] * 0.15, y + 1.3, V(0) + a[1] * 0.15], CREAM, [a[0] + b[0], 1.5, a[1] + b[1]]);
      }
      // the last of the railing: curling down to the ground beyond the end pedestals
      const hgt = q => 0.16 + 0.84 * (0.5 + 0.5 * Math.cos(Math.PI * q)) ** 0.8, M = 14;
      for (let i = 0; i < M; i++) { const a = OUT + 0.36 + (END - OUT - 0.36) * i / M, b = a + (END - OUT - 0.36) / M, ha = deck(a) + hgt(i / M), hb = deck(b) + hgt((i + 1) / M);
        for (const [y0a, y0b, y1a, y1b, h] of [[ha - 0.12, hb - 0.12, ha, hb, 0.14], [deck(a) - 0.12, deck(b) - 0.12, deck(a) + 0.12, deck(b) + 0.12, 0.13]]) { for (const f of [-1, 1]) quad('iron', [e * a, y0a, V(f * h)], [e * b, y0b, V(f * h)], [e * b, y1b, V(f * h)], [e * a, y1a, V(f * h)], CREAM, [0, 0, f * s]); quad('iron', [e * a, y1a, V(-h)], [e * b, y1b, V(-h)], [e * b, y1b, V(h)], [e * a, y1a, V(h)], CREAM, [e * 0.2, 1, 0]); }
        quad('scroll', [e * a, deck(a) + 0.1, V(0)], [e * b, deck(b) + 0.1, V(0)], [e * b, hb - 0.1, V(0)], [e * a, ha - 0.1, V(0)], CREAM, [0, 0, s]); }
    }
  }
  // under the deck: its boards on their beams, and the brownstone faces the arch springs from
  { const n = 40; for (let i = 0; i < n; i++) { const a = -IN + 2 * IN * i / n, b = a + 2 * IN / n; quad('iron', [a, deck(a) - 0.14, -HW], [b, deck(b) - 0.14, -HW], [b, deck(b) - 0.14, HW], [a, deck(a) - 0.14, HW], 0x5d584b, [0, -1, 0]); }
    for (let u = -13; u <= 13; u += 1.3) box('iron', u - 0.05, u + 0.05, deck(u) - 0.36, deck(u) - 0.14, -HW, HW, 0x77705e);
    for (const e of [-1, 1]) box('stone', Math.min(e * (SPAN + 0.1), e * (IN + 0.6)), Math.max(e * (SPAN + 0.1), e * (IN + 0.6)), BOW.water - 1, deck(IN) - 0.16, -HW + 0.1, HW - 0.1, STONE); }

  // ── what it's made of ──
  const tex = (w, h, draw, rep = [1, 1]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const speck = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { const v = rnd() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } };
  // ashlar, 2.4 m by 1.6 m: courses 0.4 m high, their joints broken
  const ashlar = tex(384, 256, (g, w, h) => { for (let r = 0; r < 4; r++) for (let k = -1; k < 4; k++) { const l = 205 + rnd() * 50; g.fillStyle = `rgb(${l},${l - 4},${l - 10})`; const x = (k + (r % 2) * 0.5) * w / 3; if (k < 0 && !(r % 2)) continue; g.fillRect(x, r * h / 4, w / 3, h / 4); g.fillStyle = 'rgba(40,34,26,0.55)'; g.fillRect(x, r * h / 4, 2, h / 4); g.fillRect(x, r * h / 4, w / 3, 2); } speck(g, w, h, 2600, 0.12); }, [1 / 2.4, 1 / 1.6]);
  // boards 9 cm wide along the bridge, each its own grey, their ends here and there
  const boards = tex(512, 512, (g, w, h) => { const n = 24; for (let i = 0; i < n; i++) { let x = -rnd() * w; while (x < w) { const L = w * (0.5 + rnd() * 0.5), l = 178 + rnd() * 62; g.fillStyle = `rgb(${l},${l - 3},${l - 8})`; g.fillRect(x, i * h / n, L, h / n); g.fillStyle = 'rgba(30,26,20,0.7)'; g.fillRect(x, i * h / n, 1.5, h / n); x += L; } g.fillStyle = 'rgba(25,22,18,0.65)'; g.fillRect(0, i * h / n, w, 2.5); } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(50,44,36,${rnd() * 0.16})`; g.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 90, 1); } }, [1 / 4.4, 1 / 2.2]);
  // the scrollwork: vines curling both ways, cut from the plate
  const scrolls = tex(512, 512, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round';
    const curl = (x, y, r, a, d) => { for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, q = a + d * t * Math.PI * 3.1, k = r * (1 - t * 0.82); g[i ? 'lineTo' : 'moveTo'](x + ox + Math.cos(q) * k, y + oy + Math.sin(q) * k); } g.lineWidth = 27; g.stroke(); g.beginPath(); const e = a + d * Math.PI * 3.1; g.arc(x + ox + Math.cos(e) * r * 0.18, y + oy + Math.sin(e) * r * 0.18, 17, 0, 7); g.fill();
      for (const m of [0.22, 0.5]) { const q = a + d * m * Math.PI * 3.1, k = r * (1 - m * 0.82); g.beginPath(); g.ellipse(x + ox + Math.cos(q) * (k + 13), y + oy + Math.sin(q) * (k + 13), 32, 15, q + d * 0.9, 0, 7); g.fill(); } } };
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) curl((i + 0.5) * w / 2, (j + 0.5) * w / 2, w * 0.235, (i + j) % 2 ? 0 : Math.PI, (i + j) % 2 ? 1 : -1); g.lineWidth = 18; for (const [x, y] of [[0.5, 0.5], [0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0, 0.5], [1, 0.5], [0.5, 1]]) { g.beginPath(); g.arc(x * w, y * w, 26, 0, 7); g.stroke(); } }, [1 / 0.95, 1 / 0.95]);
  // the paint, not quite clean: faint blotches and rain's streaks
  const paint = tex(256, 256, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const x = rnd() * w, y = rnd() * h, q = 8 + rnd() * 30, G = g.createRadialGradient(x, y, 0, x, y, q); G.addColorStop(0, `rgba(96,88,62,${rnd() * 0.09})`); G.addColorStop(1, 'rgba(96,88,62,0)'); g.fillStyle = G; g.fillRect(x - q, y - q, q * 2, q * 2); } for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(70,64,46,${rnd() * 0.1})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 20 + rnd() * 70); } speck(g, w, h, 700, 0.06); }, [1 / 1.7, 1 / 1.7]);
  const iron = new THREE.MeshLambertMaterial({ vertexColors: true, map: paint }), mats = { iron, stone: new THREE.MeshLambertMaterial({ vertexColors: true, map: ashlar }), wood: new THREE.MeshLambertMaterial({ vertexColors: true, map: boards }), scroll: new THREE.MeshLambertMaterial({ vertexColors: true, map: scrolls, alphaTest: 0.5, side: THREE.DoubleSide }) };
  for (const [k, A] of Object.entries(kinds)) {
    const n = A.length / 11, g = new THREE.BufferGeometry(), pick = (o, w) => { const a = new Float32Array(n * w); for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) a[i * w + j] = A[i * 11 + o + j]; return new THREE.BufferAttribute(a, w); };
    g.setAttribute('position', pick(0, 3)); g.setAttribute('normal', pick(3, 3)); g.setAttribute('color', pick(6, 3)); g.setAttribute('uv', pick(9, 2)); group.add(new THREE.Mesh(g, mats[k]));
  }

  // the railing's rings: one cast unit, repeated: an oval in an oval, tied to the rails and to its neighbours
  const PW = 0.53, PH = 0.77, oval = (rx, ry, P = new THREE.Path()) => { P.absellipse(0, 0, rx, ry, 0, Math.PI * 2, true); return P; };
  const ring = (ox, oy, ix, iy, d, z = 0) => { const s = new THREE.Shape(); s.absellipse(0, 0, ox, oy, 0, Math.PI * 2, false); s.holes.push(oval(ix, iy)); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, z - d / 2); };
  const bar = (x, y, w, h, d, a = 0) => new THREE.BoxGeometry(w, h, d).rotateZ(a).translate(x, y, 0).toNonIndexed();
  const link = (x, y, r0, r1, a0, a1, d) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 4 }).translate(x, y, -d / 2); };
  const parts = [ring(0.262, 0.325, 0.178, 0.232, 0.1), ring(0.21, 0.27, 0.196, 0.254, 0.14), ring(0.13, 0.17, 0.056, 0.082, 0.07)];
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; parts.push(bar(Math.cos(a) * 0.155, Math.sin(a) * 0.205, 0.09, 0.055, 0.06, a)); }
  for (const s of [-1, 1]) { parts.push(bar(0, s * 0.35, 0.2, 0.08, 0.08)); for (const e of [-1, 1]) parts.push(link(e * PW / 2, s * PH / 2, 0.105, 0.185, s > 0 ? (e > 0 ? Math.PI : 1.5 * Math.PI) : (e > 0 ? Math.PI / 2 : 0), s > 0 ? (e > 0 ? 1.5 * Math.PI : 2 * Math.PI) : (e > 0 ? Math.PI : Math.PI / 2), 0.07)); }
  const join = list => { const P = [], Nn = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; P.push(...g.attributes.position.array); Nn.push(...g.attributes.normal.array); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); return g; };
  const seats = []; for (const s of [-1, 1]) for (const [a, b] of [[-OUT + 0.37, -IN - 0.37], [-IN + 0.37, IN - 0.37], [IN + 0.37, OUT - 0.37]]) { const n = Math.round((b - a) / PW), w = (b - a) / n; for (let i = 0; i < n; i++) seats.push([a + (i + 0.5) * w, s, w / PW]); }
  const rings = new THREE.InstancedMesh(join(parts), new THREE.MeshLambertMaterial({ color: CREAM }), seats.length), m = new THREE.Matrix4(), sh = new THREE.Matrix4();
  seats.forEach(([u, s, k], i) => { const e = (deck(u + 0.2) - deck(u - 0.2)) / 0.4; m.makeTranslation(u, deck(u) + 0.545, s * HW).multiply(sh.set(1, 0, 0, 0, e, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)).multiply(new THREE.Matrix4().makeScale(k, 1, 1)); rings.setMatrixAt(i, m); }); rings.frustumCulled = false; group.add(rings);

  // the eight urns, and what grows in them
  const urn = new THREE.LatheGeometry([[0.15, 0], [0.16, 0.05], [0.08, 0.1], [0.07, 0.18], [0.12, 0.23], [0.3, 0.3], [0.41, 0.42], [0.43, 0.54], [0.48, 0.58], [0.47, 0.61], [0.4, 0.6], [0.37, 0.53], [0, 0.52]].map(p => new THREE.Vector2(...p)), 20);
  const spots = []; for (const s of [-1, 1]) for (const c of [-OUT, -IN, IN, OUT]) spots.push([c, deck(c) + 1.29, s * HW]);
  const urns = new THREE.InstancedMesh(urn, new THREE.MeshLambertMaterial({ color: CREAM, side: THREE.DoubleSide }), spots.length); spots.forEach((p, i) => urns.setMatrixAt(i, m.makeTranslation(...p))); urns.frustumCulled = false; group.add(urns);
  { const P = [], Nn = [], K = [], leaf = (p, dir, l, w, col) => { const d = new THREE.Vector3(...dir).normalize(), sd = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(d).normalize().multiplyScalar(w), a = new THREE.Vector3(...p), t = a.clone().addScaledVector(d, l), mid = a.clone().addScaledVector(d, l * 0.5), nn = new THREE.Vector3(d.x * 0.5, 1, d.z * 0.5).normalize(); C.set(col);
      for (const q of [a, mid.clone().add(sd), t, a, t, mid.clone().sub(sd)]) { P.push(q.x, q.y, q.z); Nn.push(nn.x, nn.y, nn.z); K.push(C.r, C.g, C.b); } };
    const G = [0x4d7a2c, 0x64913a, 0x3b6426, 0x7fa648];
    for (const [u, y, v] of spots) { for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.42, h = (1 - (r / 0.45) ** 2) * 0.34 * (0.6 + rnd() * 0.5); leaf([u + Math.cos(a) * r, y + 0.52 + h * rnd(), v + Math.sin(a) * r], [Math.cos(a) * r * 2.4, 0.35 + rnd() * 0.7, Math.sin(a) * r * 2.4], 0.1 + rnd() * 0.09, 0.028, G[(rnd() * 4) | 0]); }
      for (let i = 0; i < 26; i++) { const a = rnd() * 6.283, L = 0.15 + rnd() * 0.4; for (let k = 0; k < 7; k++) { const t = k / 6, r = 0.44 + 0.1 * Math.sin(t * 2); leaf([u + Math.cos(a) * r, y + 0.62 - t * L, v + Math.sin(a) * r], [Math.cos(a) + rnd() - 0.5, -0.4, Math.sin(a) + rnd() - 0.5], 0.09, 0.03, G[1 + ((rnd() * 3) | 0)]); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); group.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))); }
  scene.add(group);

  const x0 = group.position.x, z0 = group.position.z, cs = Math.cos(group.rotation.y), sn = Math.sin(group.rotation.y);
  const local = (x, z) => { const a = x - x0, b = z - z0; return [a * cs - b * sn, a * sn + b * cs]; };
  return {
    group, deck, labels: [{ text: BOW.name, x: x0, y: deck(0) + 3, z: z0, far: 900 }],
    // the boards' height under a point on it, or null off it
    floorAt(x, z) { const [u, v] = local(x, z); return Math.abs(u) <= APR && Math.abs(v) <= HW ? floor(u) : null; },
    // a step from one spot to another: kept between the railings, and not in through them from the side
    step(x, z, nx, nz) {
      const [u0, v0] = local(x, z); let [u, v] = local(nx, nz); if (Math.abs(u) > END || Math.abs(v) > HW + 0.5) return [nx, nz];
      if (Math.abs(v0) <= WALK + 0.05) v = Math.max(-WALK, Math.min(WALK, v)); else if (Math.abs(u0) >= END - 0.3) v = Math.max(-WALK, Math.min(WALK, v)); else return [x, z];
      return [x0 + u * cs + v * sn, z0 - u * sn + v * cs];
    },
    show(on) { group.visible = on; },
  };
}
