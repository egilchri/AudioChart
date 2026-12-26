// New York's own walls and roofs ("Have New York and London mow the lawn too"): what terrain3d.js buildTownJob draws a
// building with when it knows which of its walls is on a street (b.w, design/nyc/house_walls.py). Brownstones with their
// stoops, brick walk-ups with fire escapes, shopfronts on the shopping streets, a stone base and a cornice; a blank wall
// where the next house touches; tar, silver-painted and gravel roofs with their stair sheds, skylights and water tanks.
// Where each stoop, tank, awning and fire escape stands is ours, by a rule of thumb (its floors, its width, its street);
// the walls, heights and streets are the city's. Loaded only for New York (bay3d.js), handed to terrain3d.js (useCity).
import * as THREE from 'three';

// house = 300 + its floors (up to 99) + 100 × the wall: 0 a yard, 1 a quiet street, 2 blank, 3 a street of shops
export const WALL_GLSL = `if (vHouse > 299.5) {
        float hs = vHouse - 300.0, kind = floor((hs + 0.5) / 100.0), fl = floor(hs - kind * 100.0 + 0.5);
        vec2 uv = vMapUv, w = fract(uv), fw = fwidth(uv); float fx = clamp(fw.x, 0.004, 0.5), fy = clamp(fw.y, 0.004, 0.5), near = 1.0 - smoothstep(0.05, 0.18, max(fx, fy));
        float hb = fract(sin(dot(vColor.rgb, vec3(12.9, 78.2, 37.7))) * 43758.5453), hw = fract(sin(dot(floor(uv), vec2(12.99, 78.23)) + hb * 40.0) * 43758.55), hw2 = fract(hw * 57.31);
        float red = step(1.35, vColor.r / max(vColor.b, 0.01)), loft = step(0.72, hb) * step(5.0, fl), low = step(fl, 5.5), street = step(0.5, kind) * (1.0 - step(1.5, kind) * step(kind, 2.5));
        vec3 base = vColor.rgb, stone = mix(vec3(0.5, 0.46, 0.38), base, 0.25), c = base;
        c *= 1.0 - 0.10 * near * red * step(fract(uv.y * 14.0), 0.14);   // (courses)
        c *= 0.95 + 0.1 * fract(sin(dot(floor(uv * vec2(6.0, 9.0)), vec2(7.1, 3.7))) * 917.3) * near;
        c *= 1.0 - 0.07 * smoothstep(0.4, 1.0, fract(sin(floor(uv.x * 1.5) * 91.7 + hb * 9.0) * 437.5)) * (1.0 - fract(uv.y / 3.0));   // (streaks under the sills)
        float yes = step(kind, 1.5) + step(2.5, kind), up = yes * step(street, uv.y) * step(uv.y, fl - 0.06);
        vec3 gl = mix(vec3(0.035, 0.042, 0.05), vec3(0.16, 0.21, 0.26), clamp(w.y * 1.4 - 0.4, 0.0, 1.0)) * (0.5 + 0.9 * hw); if (hw2 > 0.6) gl = mix(gl, vec3(0.46, 0.44, 0.39), 0.6 * step(0.78 - 0.4 * hw, w.y));   // (blinds, each at its own height)
        float a0 = mix(0.31, 0.12, loft), a1 = 1.0 - a0, glass = up * stripe(uv.x, a0, a1, fx) * stripe(uv.y, 0.27, 0.76, fy);
        float sill = up * stripe(uv.x, a0 - 0.05, a1 + 0.05, fx) * (stripe(uv.y, 0.215, 0.27, fy) + stripe(uv.y, 0.76, 0.845, fy) * street);
        float bar = max(step(abs(w.y - 0.52), 0.02), loft * step(abs(fract(w.x * 4.0) - 0.5), 0.07));
        c = mix(c, stone, sill * 0.8);
        c = mix(c, mix(gl, vec3(0.2, 0.2, 0.19), bar * near), glass);
        float ac = glass * near * step(0.8, hw2) * step(0.36, w.x) * step(w.x, 0.64) * step(w.y, 0.4) * (1.0 - loft); c = mix(c, vec3(0.42, 0.42, 0.4), ac); glass *= 1.0 - ac;   // (an air conditioner)
        if (kind > 2.5 && uv.y < 1.0) {   // a shopfront: a shop every two or three bays, its sign or awning, its panes, its door
          float sx = uv.x / 2.0, shop = fract(sin(floor(sx) * 17.31 + hb * 77.0) * 43758.5), q = fract(sx), s2 = fract(shop * 31.7);
          vec3 sign = s2 > 0.86 ? vec3(0.42, 0.05, 0.04) : s2 > 0.72 ? vec3(0.03, 0.12, 0.07) : s2 > 0.58 ? vec3(0.04, 0.09, 0.24) : s2 > 0.5 ? vec3(0.55, 0.38, 0.06) : s2 > 0.25 ? vec3(0.03, 0.03, 0.032) : vec3(0.42, 0.41, 0.38);
          float bay = stripe(sx, 0.03, 0.97, fx * 0.5), pane = bay * stripe(uv.y, 0.12, 0.7, fy) * step(0.0, uv.y);
          c = mix(stone * 0.9, sign, bay * stripe(uv.y, 0.72, 0.95, fy));
          c = mix(c, vec3(0.6, 0.58, 0.52), near * bay * stripe(uv.y, 0.8, 0.88, fy) * step(0.2, q) * step(q, 0.25 + 0.5 * shop) * step(0.35, fract(uv.x * 7.0 + shop * 5.0)));   // (its lettering, not to be read)
          vec3 g2 = mix(vec3(0.05, 0.05, 0.05), vec3(0.2, 0.18, 0.14), shop) * (0.6 + 0.7 * fract(sin(floor(uv.x * 5.0) * 3.7 + shop) * 91.0)); if (s2 < 0.1) g2 = vec3(0.2, 0.2, 0.2) * (0.85 + 0.3 * step(0.5, fract(uv.y * 16.0)));   // (now and then its shutter down)
          c = mix(c, g2, pane); c = mix(c, vec3(0.06), near * pane * max(step(abs(fract(q * 4.0) - 0.5), 0.03), step(abs(q - 0.68), 0.09) * step(abs(q - 0.68), 0.09) * step(0.075, abs(q - 0.68))));
          glass = pane * step(0.1, s2);
        } else if (kind > 0.5 && kind < 1.5 && uv.y < 1.0) {   // a quiet street's ground floor: stone, coursed, barred windows, and a big house's way in
          c = mix(low > 0.5 ? base * 0.86 : stone, base * 0.6, near * step(fract(uv.y * 5.0), 0.05));
          glass = stripe(uv.x, 0.3, 0.7, fx) * stripe(uv.y, 0.28, 0.74, fy) * step(0.0, uv.y); c = mix(c, mix(gl, vec3(0.03), near * step(fract(uv.x * 14.0), 0.22) * low), glass);
          float door = (1.0 - low) * step(abs(mod(floor(uv.x), 8.0) - 3.0), 0.5) * stripe(uv.x, 0.14, 0.86, fx) * step(0.0, uv.y) * step(uv.y, 0.84); c = mix(c, vec3(0.05, 0.045, 0.04) + 0.12 * step(w.y, 0.7) * near * step(0.1, fract(w.x * 3.0)), door); glass = max(glass * (1.0 - door), door * 0.8);
        }
        if (street > 0.5 && fl > 5.5) c = mix(c, stone, stripe(uv.y, 0.96, 1.05, fy) * step(0.5, uv.y) * step(uv.y, 1.5));
        if (kind > 1.5 && kind < 2.5) c *= 0.9;   // (a party wall: bare brick)
        c *= 0.8 + 0.2 * smoothstep(-0.2, 0.5, uv.y); if (uv.y < 0.0) c = mix(c, vec3(0.27, 0.26, 0.24), 0.7);
        sfGlass = glass * (1.0 - bar * near * step(1.0, uv.y));
        diffuseColor.rgb = c / max(vColor.rgb, vec3(0.03));
      } else `;

// flat roofs, seen from over them: black tar in strips, patched and ponded; silver paint, worn; gravel
export function roofMat(map) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map });
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vRoofP;\nvarying float vRoofN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRoofP = position; vRoofN = abs(normal.y);');
    sh.fragmentShader = `varying vec3 vRoofP;\nvarying float vRoofN;
    float rfH(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
    float rfN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(rfH(i), rfH(i + vec2(1.0, 0.0)), f.x), mix(rfH(i + vec2(0.0, 1.0)), rfH(i + 1.0), f.x), f.y); }\n` + sh.fragmentShader.replace('#include <map_fragment>', `
      if (vRoofN > 0.985) {
        vec2 p = vRoofP.xz, q = vec2(0.875 * p.x + 0.485 * p.y, -0.485 * p.x + 0.875 * p.y);   // (Manhattan's grid)
        float w = max(fwidth(q.x), fwidth(q.y)), near = 1.0 - smoothstep(0.12, 0.6, w), k = 0.88 + 0.18 * rfN(p * 0.15) + 0.12 * (rfN(p * 0.8) - 0.5);
        k *= 1.0 - 0.18 * near * (1.0 - smoothstep(0.03, 0.06, abs(fract(q.x) - 0.5)));
        k *= 1.0 - 0.16 * smoothstep(0.6, 0.85, rfN(p * 0.21 + 19.0));
        k *= mix(1.0, 0.75, step(0.94, rfH(floor(q * vec2(0.5, 0.33)) + 7.0)) * near);
        diffuseColor.rgb *= k;
      } else {
#include <map_fragment>
      }`);
  };
  m.customProgramCacheKey = () => 'nycroof'; return m;
}
// a fire escape's ironwork: one upright sheet along the front, cut through but for its rails, bars and stairs
let IRON = null;
export function ironMat() {
  if (IRON) return IRON;
  IRON = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1) }); IRON.map.needsUpdate = true;
  IRON.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `{
      vec2 u = vMapUv, f = fract(u), d = fwidth(u); float t = max(0.012, d.y * 0.6), tx = max(0.006, d.x * 0.6);
      float flat_ = step(u.x, -1.0);   // (a platform: solid, uv.x under -1)
      float rail = step(f.y, 0.03 + t) + step(abs(f.y - 0.3), t), bars = step(f.y, 0.3) * step(fract(u.x * 14.0), 0.13), dir = mod(floor(u.y), 2.0), sx = dir > 0.5 ? 1.0 - u.x : u.x, st = step(abs(f.y - (sx - 0.2) / 0.6), 0.05 + t) * step(0.2, sx) * step(sx, 0.8);
      float post = step(u.x, tx * 1.5) + step(1.0 - tx * 1.5, u.x);
      if (flat_ + rail + bars * step(d.x, 0.05) + st + post * step(f.y, 0.3) < 0.5) discard; }`); };
  IRON.customProgramCacheKey = () => 'nyciron'; return IRON;
}

const hash = (x, z) => Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
// the wall's colour, from the one the photo gave: no fire-engine reds, no clapboard whites; a low house on a quiet street
// likely brownstone
const BROWN = [[104, 76, 62], [116, 84, 68], [92, 68, 57], [124, 98, 82]], BRICK = [[134, 82, 66], [122, 74, 60], [146, 98, 78], [112, 72, 62], [152, 116, 92]], PALE = [[176, 164, 142], [186, 176, 156], [164, 152, 134], [158, 156, 148]];
export function wallColour(wc, h, fl, w, area) {
  const [r, g, b] = wc, mx = Math.max(r, g, b), mn = Math.min(r, g, b), pick = L => L[Math.floor(h * 997) % L.length].map(v => v * (0.94 + (h * 131 % 1) * 0.12));
  if (fl <= 5 && fl > 2 && area < 330 && w.includes('1') && h < 0.62) return pick(BROWN);
  if (r > g * 1.25 && r > b * 1.35) return pick(BRICK);
  if (mx - mn < 22 && mn > 190) return h < 0.45 ? pick(BRICK) : pick(PALE);
  const m = (r + g + b) / 3; return wc.map(v => (m + (v - m) * 0.7) * 0.94);
}
const TAR = [[62, 62, 64], [74, 73, 72], [54, 55, 58]], SILVER = [[158, 160, 162], [142, 144, 147]], GRAVEL = [[126, 120, 110], [112, 108, 101]];
export const roofColour = h => { const L = h < 0.45 ? TAR : h < 0.75 ? SILVER : GRAVEL; return L[Math.floor(h * 997) % L.length]; };
export const hashAt = hash;

// D: { quad, lin, wall, roof, chim, iron, house(v) } ; b's ring P, outside on SIDE of each edge
export function drawBuilding(D, { P, k, foot, eave, g, wc, rc, fl, h, area, SIDE }) {
  const storey = (eave - g) / fl, v = y => (y - g) / storey, top = eave + (fl > 1 ? 0.9 : 0.4), O = [0, 0], low = fl >= 3 && fl <= 5, tenement = fl >= 4 && fl <= 7;
  const q = (G, a, b, c, d, col) => D.quad(G, a, b, c, d, O, O, O, O, col), iron = D.lin([44, 46, 46]);
  for (let i = 0; i < P.length; i++) {
    const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], L = Math.hypot(bx - ax, bz - az); if (L < 0.02) continue;
    let kind = +k[i] || 0; if (L < 2.2 && kind !== 2) kind = 2;
    const street = kind === 1 || kind === 3, n = Math.max(1, Math.round(L / (street ? 2.5 : 3)));
    D.house(300 + fl + 100 * kind);
    D.quad(D.wall, [ax, foot, az], [bx, foot, bz], [bx, top, bz], [ax, top, az], [0, v(foot)], [n, v(foot)], [n, v(top)], [0, v(top)], wc);
    if (!street || L < 4) continue;
    const ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz * SIDE, nz = ux * SIDE, at = (a, d, y) => [ax + ux * a + nx * d, y, az + uz * a + nz * d], hh = hash(ax + bz, az);
    if (fl >= 3 && fl <= 9) {   // its cornice, standing out from the wall
      const o = fl > 7 ? 0.6 : 0.45, y0 = top - 0.95, y1 = top + 0.1, cc = h < 0.3 ? D.lin([74, 66, 58]) : h < 0.5 ? D.lin([64, 78, 68]) : wc.map(x => x * 0.82);
      q(D.chim, at(0, o * 0.55, y0), at(L, o * 0.55, y0), at(L, o, y1), at(0, o, y1), cc); q(D.chim, at(0, o, y1), at(L, o, y1), at(L, 0, y1), at(0, 0, y1), cc.map(x => x * 0.8));
    }
    if (kind === 1 && low && L > 4.2 && L < 9.5 && area < 330) {   // a stoop, up to the parlour floor, its cheek walls and its door
      const s = Math.min(1.0, L * 0.17), m = hh > 0.5 ? L * 0.24 : L * 0.76, H = Math.min(1.7, storey * 0.52), E2 = 2.3, st = wc.map(x => x * 0.95), N = 5;
      for (let j = 0; j < N; j++) { const y0 = g + H * j / N, y1 = g + H * (j + 1) / N, d0 = E2 * (1 - j / N), d1 = E2 * (1 - (j + 1) / N); q(D.chim, at(m - s, d0, y0), at(m + s, d0, y0), at(m + s, d0, y1), at(m - s, d0, y1), st); q(D.chim, at(m - s, d0, y1), at(m + s, d0, y1), at(m + s, d1, y1), at(m - s, d1, y1), st.map(x => x * 1.15)); }
      for (const e of [-1, 1]) { const x = m + e * (s + 0.12), p = [at(x, 0, foot), at(x, E2 + 0.2, foot), at(x, E2 + 0.2, g + 0.75), at(x, 0, g + H + 0.75)]; q(D.chim, ...p, st); q(D.chim, ...[...p].reverse(), st); }
      const dy = g + H; q(D.chim, at(m - 0.72, 0.05, dy), at(m + 0.72, 0.05, dy), at(m + 0.72, 0.05, dy + 2.6), at(m - 0.72, 0.05, dy + 2.6), wc.map(x => x * 1.25)); q(D.chim, at(m - 0.5, 0.08, dy), at(m + 0.5, 0.08, dy), at(m + 0.5, 0.08, dy + 2.3), at(m - 0.5, 0.08, dy + 2.3), D.lin(hh > 0.6 ? [44, 30, 24] : hh > 0.3 ? [28, 40, 34] : [90, 30, 26]));
    } else if (tenement && L > 5 && L < 32 && (kind === 3 ? h < 0.62 : h > 0.62 && h < 0.85)) {   // a fire escape down its front
      for (const m of L > 15 ? [L * 0.27, L * 0.73] : [L / 2]) {
        const s = Math.min(2.1, L * 0.36), d = 1.05, y0 = g + storey * 1.12, y1 = g + storey * (fl - 0.62);
        D.quad(D.iron, at(m - s, d, y0), at(m + s, d, y0), at(m + s, d, y1), at(m - s, d, y1), [0, 0], [1, 0], [1, fl - 1.74], [0, fl - 1.74], iron);
        for (let f = 0; f < fl - 1.8; f++) { const y = y0 + f * storey; D.quad(D.iron, at(m - s, 0, y), at(m + s, 0, y), at(m + s, d, y), at(m - s, d, y), [-2, 0.5], [-2, 0.5], [-2, 0.5], [-2, 0.5], iron); }
      }
    }
  }
  roofTop(D, P, eave, area, fl, h, wc);
}
function roofTop(D, P, y, area, fl, h, wc) {
  if (area < 60) return;
  const inP = (x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  let ux = 1, uz = 0, bl = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; P.forEach(([x, z], i) => { const [x2, z2] = P[(i + 1) % P.length], L = Math.hypot(x2 - x, z2 - z); if (L > bl) { bl = L; ux = (x2 - x) / L; uz = (z2 - z) / L; } x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); });
  let sd = Math.floor(h * 2147480000) + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, O = [0, 0], taken = [];
  const spot = (w, d) => { for (let t = 0; t < 9; t++) { const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(), r = Math.hypot(w, d) / 2; if (taken.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + r)) continue; if ([[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([a, c]) => inP(x + ux * a * (w / 2 + 0.7) - uz * c * (d / 2 + 0.7), z + uz * a * (w / 2 + 0.7) + ux * c * (d / 2 + 0.7)))) { taken.push([x, z, r]); return [x, z]; } } return null; };
  const box = (x, z, w, d, y0, y1, col, top = col) => { const c = (s, t) => [x + ux * s * w / 2 - uz * t * d / 2, z + uz * s * w / 2 + ux * t * d / 2], q = [c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)];
    for (let i = 0; i < 4; i++) { const [ax, az] = q[i], [bx, bz] = q[(i + 1) % 4]; D.quad(D.chim, [ax, y1, az], [bx, y1, bz], [bx, y0, bz], [ax, y0, az], O, O, O, O, col); } D.quad(D.chim, [q[3][0], y1, q[3][1]], [q[2][0], y1, q[2][1]], [q[1][0], y1, q[1][1]], [q[0][0], y1, q[0][1]], O, O, O, O, top); };
  const put = (w, d, up, col, top) => { const s = spot(w, d); if (s) box(s[0], s[1], w, d, y - 0.05, y + up, col, top); return s; };
  const TIN = [0.36, 0.37, 0.38], SKY = [0.16, 0.22, 0.26], shed = wc.map(x => x * 0.85), dark = [0.06, 0.06, 0.06];
  if (fl > 5) { const k = area ** 0.5; put(Math.min(8, k * 0.3), Math.min(6, k * 0.22), 3.4, shed, dark); } else if (fl > 2 && rnd() < 0.6) put(2.6, 1.8, 2.3, shed, dark);   // the stair's shed, or the lift's
  if (area > 420) for (let i = 0, n = Math.min(5, Math.floor(area / 450)); i < n; i++) put(2.2 + rnd() * 1.6, 1.6, 1.1 + rnd() * 0.6, TIN);
  else { if (rnd() < 0.6) put(1.6, 1.1, 0.35, TIN, SKY); if (rnd() < 0.5) put(0.6, 0.6, 1.0, shed); }
  // its water tank: cedar staves on a steel stand, a pointed lid (the city asks for one over six floors, near enough)
  if (fl > 6 && fl < 45 && area > 150 && h < 0.8) { const s = spot(4.2, 4.2); if (s) {
    const r = fl > 14 ? 2.0 : 1.7, b = y + 3.2, t = b + r * 2, W = [0.17, 0.115, 0.075].map(v => v * (0.8 + rnd() * 0.6)), N = 9, R = i => [s[0] + Math.cos(i / N * 6.2832) * r, s[1] + Math.sin(i / N * 6.2832) * r];
    for (let i = 0; i < N; i++) { const [ax, az] = R(i), [bx, bz] = R(i + 1), f = 0.85 + 0.3 * (i % 2); D.quad(D.chim, [bx, b, bz], [ax, b, az], [ax, t, az], [bx, t, bz], O, O, O, O, W.map(v => v * f)); D.tri(D.chim, [bx + (bx - s[0]) * 0.08, t, bz + (bz - s[1]) * 0.08], [ax + (ax - s[0]) * 0.08, t, az + (az - s[1]) * 0.08], [s[0], t + r * 0.75, s[1]], O, O, O, [0.11, 0.105, 0.1]); }
    for (const [a, c] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) box(s[0] + ux * a * r * 0.62 - uz * c * r * 0.62, s[1] + uz * a * r * 0.62 + ux * c * r * 0.62, 0.22, 0.22, y - 0.05, b, dark);
    box(s[0], s[1], r * 1.7, r * 1.7, b - 0.2, b, dark); } }
}
