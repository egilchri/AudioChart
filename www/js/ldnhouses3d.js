// London's houses ("mowing the lawn": fly every street, note what looks wrong, fix it by kind). They were one long block to
// a terrace, flat-roofed, the same two sashes all round. Now each knows which of its walls is on a street, on a yard, or
// against its neighbour (b.w, design/london/fit_streets.py), and a street's is drawn house by house: a front door and its
// steps, a stuccoed ground floor on some, sash windows, bays in the suburbs, shopfronts on the main roads; behind the
// parapet a slate roof or a mansard with its dormers, and chimney stacks at the party walls. How many houses a terrace has,
// their doors' colours and the shops' are ours, not surveyed. terrain3d.js calls house() for each one (useCity), and puts
// WALL_GLSL in its walls' shader.
import * as THREE from 'three';

const T0 = 300;   // vHouse: 300 + floors, + 50 × kind: 0 the back, 1 a town house's street front, 2 blank, 3 shops, 4 a bay window's face, 5 a suburban front
export const WALL_GLSL = `
      if (vHouse > 299.5) {
        float hs = vHouse - 300.0, kind = floor((hs + 0.5) / 50.0), fl = floor(hs - kind * 50.0 + 0.5);
        vec2 uv = vMapUv, w = fract(uv), fw = fwidth(uv); float fx = clamp(fw.x, 0.003, 0.5), fy = clamp(fw.y, 0.003, 0.5), near = 1.0 - smoothstep(0.03, 0.12, max(fx, fy));
        float hb = fract(sin(dot(vColor.rgb, vec3(12.9, 78.2, 37.7))) * 43758.5453), hu = fract(sin(floor(uv.x) * 12.99 + hb * 40.0) * 43758.55), hv = fract(hu * 57.31), hw = fract(sin(dot(floor(uv * vec2(2.0, 1.0)), vec2(12.99, 78.23)) + hb * 40.0) * 43758.55);
        vec3 base = vColor.rgb; float hi = max(base.r, max(base.g, base.b)), lo = min(base.r, min(base.g, base.b)), stucco = 1.0 - step(hi * 0.42, hi - lo), front = step(0.5, kind) * (1.0 - step(1.5, kind) * step(kind, 2.5));
        vec3 white = vec3(0.7, 0.68, 0.62), c = base * (0.9 + 0.2 * hu * front);
        if (stucco < 0.5) { vec2 bq = uv * vec2(24.0, 40.0); bq.x += mod(floor(bq.y), 2.0) * 0.5; float fine = 1.0 - smoothstep(0.3, 0.8, max(fwidth(bq.x), fwidth(bq.y))); vec2 f = fract(bq);
          c *= mix(1.0, 0.84 + 0.3 * fract(sin(dot(floor(bq), vec2(12.99, 78.23))) * 43758.55), fine); c = mix(c, vec3(0.3, 0.28, 0.24), fine * 0.5 * max(1.0 - smoothstep(0.0, 0.14, f.y), 1.0 - smoothstep(0.0, 0.06, f.x))); }
        float gf = step(uv.y, 1.0), on = step(0.0, uv.y) * step(uv.y, fl), up = on * (1.0 - gf), glass = 0.0, cas = 0.0, bar = 0.0;
        vec3 trim = mix(white, base * 1.08, stucco), gl = mix(vec3(0.03, 0.036, 0.044), vec3(0.15, 0.19, 0.23), clamp(w.y * 1.3 - 0.4, 0.0, 1.0)) * (0.6 + 0.8 * hw); if (hw > 0.7) gl = mix(gl, vec3(0.42, 0.4, 0.35), 0.5 * step(0.52, w.y));
        float mx = mod(floor(uv.x), 2.0) < 0.5 ? w.x : 1.0 - w.x;   // (doors in pairs)
        if (kind < 0.5) {   // the back: two sashes of different sizes to a house, a drainpipe between
          glass = on * max(stripe(uv.x, 0.16, 0.34, fx) * stripe(uv.y, 0.26, 0.72, fy), stripe(uv.x, 0.62, 0.76, fx) * stripe(uv.y, 0.34, 0.68, fy));
          cas = on * max(stripe(uv.x, 0.145, 0.355, fx) * stripe(uv.y, 0.22, 0.75, fy), stripe(uv.x, 0.605, 0.775, fx) * stripe(uv.y, 0.31, 0.71, fy)); bar = step(abs(w.y - 0.5), 0.016);
          c = mix(c, vec3(0.09), stripe(uv.x, 0.475, 0.495, fx) * on);
        } else if (kind < 1.5 || kind > 4.5) {   // a house's front
          float sub = step(4.5, kind);
          if (gf > 0.5) {
            float plinth = step(0.5, fract(hb * 13.0)) * (1.0 - sub);
            c = mix(c, white * (1.0 - 0.16 * near * step(fract(uv.y * 7.0), 0.08)), plinth * on * (1.0 - stucco));
            float dr = smoothstep(0.1 - fx, 0.1 + fx, mx) * (1.0 - smoothstep(0.27 - fx, 0.27 + fx, mx)) * on * (1.0 - smoothstep(0.8 - fy, 0.8 + fy, w.y)), sur = smoothstep(0.06 - fx, 0.06 + fx, mx) * (1.0 - smoothstep(0.31 - fx, 0.31 + fx, mx)) * on * (1.0 - smoothstep(0.9 - fy, 0.9 + fy, w.y));
            vec3 dc = hv > 0.8 ? vec3(0.02, 0.045, 0.1) : hv > 0.62 ? vec3(0.22, 0.02, 0.018) : hv > 0.48 ? vec3(0.015, 0.075, 0.045) : hv > 0.4 ? vec3(0.4, 0.38, 0.33) : vec3(0.018);
            dc = mix(dc, gl * 1.4, step(0.66, w.y)); dc *= 1.0 - 0.35 * near * (1.0 - step(0.66, w.y)) * step(0.4, fract(w.y * 4.6)) * step(fract(w.y * 4.6), 0.47);   // (its fanlight, its panels)
            c = mix(c, trim, sur); c = mix(c, dc, dr); c = mix(c, vec3(0.4, 0.39, 0.36), sur * step(w.y, 0.07));
            float wx = (mx - 0.42) / 0.5, two = 1.0 - sub; float a = two > 0.5 ? max(smoothstep(0.42 - fx, 0.42 + fx, mx) * (1.0 - smoothstep(0.6 - fx, 0.6 + fx, mx)), smoothstep(0.72 - fx, 0.72 + fx, mx) * (1.0 - smoothstep(0.9 - fx, 0.9 + fx, mx))) : smoothstep(0.45 - fx, 0.45 + fx, mx) * (1.0 - smoothstep(0.87 - fx, 0.87 + fx, mx));
            float b = two > 0.5 ? max(smoothstep(0.4 - fx, 0.4 + fx, mx) * (1.0 - smoothstep(0.62 - fx, 0.62 + fx, mx)), smoothstep(0.7 - fx, 0.7 + fx, mx) * (1.0 - smoothstep(0.92 - fx, 0.92 + fx, mx))) : smoothstep(0.42 - fx, 0.42 + fx, mx) * (1.0 - smoothstep(0.9 - fx, 0.9 + fx, mx));
            glass = on * a * stripe(uv.y, 0.24, 0.8, fy); cas = on * b * stripe(uv.y, 0.19, 0.86, fy); bar = max(step(abs(w.y - 0.52), 0.014), step(abs(fract(mx * 3.333 - 0.4) - 0.5), 0.02) * two);
          } else {   // the sashes over, lower to each floor
            float ht = mix(0.86, 0.62, clamp((floor(uv.y) - 1.0) / max(fl - 1.0, 1.0), 0.0, 1.0)), n = sub > 0.5 ? 2.0 : 3.0, ux = uv.x * n, ff = fx * n, q = fract(ux);
            glass = up * stripe(ux, 0.31, 0.69, ff) * stripe(uv.y, 0.2, ht, fy); cas = up * stripe(ux, 0.26, 0.74, ff) * stripe(uv.y, 0.14, min(ht + 0.07, 0.97), fy); bar = max(step(abs(w.y - (0.2 + ht) * 0.5), 0.014), step(abs(q - 0.5), 0.014));
            if (sub < 0.5) c = mix(c, vec3(0.035), near * step(uv.y, 2.0) * step(0.55, fract(hb * 29.0)) * stripe(ux, 0.22, 0.78, ff) * stripe(uv.y, 0.12, 0.3, fy) * step(0.45, fract(ux * 14.0)));   // (iron balconettes on the first floor)
          }
          c = mix(c, trim, stripe(uv.y, 0.97, 1.03, fy) * step(0.5, uv.y) * step(uv.y, 1.5) * 0.7 * (1.0 - sub));   // the string course
          c *= 1.0 - 0.25 * near * (stripe(uv.x, 0.0, 0.012, fx) + stripe(uv.x, 0.988, 1.0, fx));   // the party wall
        } else if (kind < 2.5) c *= 0.93;
        else if (kind < 3.5) {   // shops under flats
          if (gf > 0.5) {
            vec3 sc = hv > 0.84 ? vec3(0.3, 0.025, 0.02) : hv > 0.7 ? vec3(0.02, 0.07, 0.16) : hv > 0.56 ? vec3(0.02, 0.1, 0.06) : hv > 0.44 ? vec3(0.5, 0.47, 0.4) : hv > 0.36 ? vec3(0.42, 0.24, 0.03) : hv > 0.2 ? vec3(0.05) : vec3(0.16, 0.17, 0.18);
            c = mix(c, sc, on); float pane = stripe(uv.x, 0.06, 0.94, fx) * stripe(uv.y, 0.13, 0.7, fy) * on; bar = max(step(abs(fract(uv.x * 4.0) - 0.5), 0.03), step(abs(w.y - 0.58), 0.01));
            float door = step(0.62, mx) * step(mx, 0.8); vec3 lit = mix(gl * 1.5, mix(vec3(0.3, 0.24, 0.16), vec3(0.24, 0.27, 0.3), hu) * (0.4 + 0.7 * fract(sin(dot(floor(uv * vec2(9.0, 7.0)), vec2(7.1, 3.7))) * 917.3)), 0.55 * near);
            pane = max(pane, door * on * step(w.y, 0.7) * step(0.04, w.y)); c = mix(c, mix(lit, sc * 0.8, bar * near), pane); glass = 0.0; sfGlass = pane;
            float tx = step(0.22, w.x) * step(w.x, 0.78) * stripe(uv.y, 0.8, 0.88, fy); c = mix(c, hi > 0.0 && hv > 0.36 && hv < 0.56 ? vec3(0.08) : vec3(0.62, 0.6, 0.52), near * tx * step(0.45, fract(sin(floor(uv.x * 46.0) * 91.7) * 437.5)));   // (the name on its board)
            c = mix(c, vec3(0.045), stripe(uv.y, 0.7, 0.735, fy) * on);
          } else { float ux = uv.x * 2.0, ff = fx * 2.0; glass = up * stripe(ux, 0.32, 0.68, ff) * stripe(uv.y, 0.2, 0.76, fy); cas = up * stripe(ux, 0.27, 0.73, ff) * stripe(uv.y, 0.14, 0.84, fy); bar = max(step(abs(w.y - 0.48), 0.014), step(abs(fract(ux) - 0.5), 0.014)); }
        } else {   // a bay window's face
          glass = on * stripe(uv.x, 0.14, 0.86, fx) * stripe(uv.y, 0.27, 0.82, fy); cas = on * stripe(uv.x, 0.02, 0.98, fx) * stripe(uv.y, 0.2, 0.92, fy); bar = step(abs(w.y - 0.58), 0.014);
        }
        c = mix(c, trim, cas); c = mix(c, mix(gl, white * 0.95, bar * near), glass);
        if (kind > 0.5 && (kind < 1.5 || kind > 2.5) && kind < 3.5) { float t = uv.y - fl; c = mix(c, trim, smoothstep(-0.12 - fy, -0.12 + fy, t) * (1.0 - smoothstep(-0.02 - fy, -0.02 + fy, t))); c = mix(c, trim * 0.8, step(0.24, t)); c = mix(c, c * 0.62, step(-0.17, t) * step(t, -0.12)); }   // cornice and coping
        c *= 0.82 + 0.18 * smoothstep(-0.2, 0.4, uv.y);
        if (uv.y < 0.0) c = mix(c, vec3(0.2, 0.19, 0.17), 0.7);
        if (sfGlass < 0.0) sfGlass = glass * (1.0 - bar * near);
        diffuseColor.rgb = c / max(vColor.rgb, vec3(0.03));
      } else `;

// what house() wants of terrain3d.js's builder: K = { quad, tri, lid, wall, roof, lin, setHouse }
const FLAT = [0.06, 0.06], O = [0, 0], POT = [0.42, 0.17, 0.08], LEAD = [0.27, 0.28, 0.29];
// is she one of these? (big offices, churches and glass keep terrain3d.js's own walls)
export function mine(b, area) { return !!b.w && !b.cw && !b.lm && !b.bp && !b.nw && !b.mh && !b.z && (b.s === 'flat' || b.s === 'gable') && b.e > 2.4 && b.e < 21 && area < (b.e < 9 ? 1400 : 2600) && !(Math.max(...b.wc) - Math.min(...b.wc) < 34 && area > 520 && b.e > 14); }

export function house(b, P, W, area, g, h, K) {   // P: her corners, her outside on the right going round; W: b.w's letters, in P's order
  const { quad, tri, lid, wall, roof, lin, setHouse } = K, n = P.length;
  const top = b.s === 'gable' ? b.e : b.r, wc = lin(b.wc, 1), H = Math.max(2.4, top), fl = Math.max(1, Math.round(H / (H > 9 ? 3.25 : 2.9))), st = H / fl, foot = g - 3, eave = g + H, sub = H < 9.3 && fl < 4;
  let a2 = 0; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; a2 += p[0] * q[1] - q[0] * p[1]; } const side = a2 > 0 ? -1 : 1;
  const E = P.map((p, i) => { const q = P[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6; return { p, q, L, ux: (q[0] - p[0]) / L, uz: (q[1] - p[1]) / L, nx: -(q[1] - p[1]) / L * side, nz: (q[0] - p[0]) / L * side, k: W[i] }; });
  const inP = (x, z) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const main = E.filter(e => e.k === '1' || e.k === '3').sort((a, b) => b.L - a.L)[0] || E.reduce((a, e) => e.L > a.L ? e : a);
  // the box round her along her front: a the way along it, c the way in
  let a0 = 1e9, a1 = -1e9, c0 = 1e9, c1 = -1e9; for (const [x, z] of P) { const a = x * main.ux + z * main.uz, c = -(x * main.nx + z * main.nz); a0 = Math.min(a0, a); a1 = Math.max(a1, a); c0 = Math.min(c0, c); c1 = Math.max(c1, c); }
  const long = a1 - a0, deep = c1 - c0, full = area / (long * deep), at = (a, c) => [a * main.ux - c * main.nx, a * main.uz - c * main.nz], U = sub ? 5.2 : 5.8, units = Math.max(1, Math.round(long / U));
  const shed = area < 34 && H < 4, pitched = !shed && full > 0.74 && deep < 15.5 && deep > 3.6 && (sub || H < 12.5 && deep < 12) , flats = !pitched && (area > 900 || deep > 22);
  const par = shed ? 0 : pitched ? (sub ? 0 : 0.7) : 0.8, y1 = eave + par, V = y => (y - g) / st;
  const face = (p, q, y0, yy, u0, u1, kind, col = wc) => { setHouse(T0 + Math.min(fl, 45) + 50 * kind); quad(wall, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], yy, q[1]], [p[0], yy, p[1]], [u0, V(y0)], [u1, V(y0)], [u1, V(yy)], [u0, V(yy)], col); };
  for (const e of E) {
    if (e.L < 0.05) continue;
    const street = (e.k === '1' || e.k === '3') && e.L > 3 && !shed, m = Math.max(1, Math.round(e.L / U)), kind = !street ? (e.k === '2' || e.L < 2.4 || shed ? 2 : 0) : e.k === '3' && (fl > 1) && area > 45 ? 3 : sub ? 5 : 1, u0 = Math.floor(h * 97);
    face(e.p, e.q, foot, y1, u0, u0 + (street || e.L > 3 ? m : e.L / U), kind);
    if (kind !== 5 || h > 0.72 || e.L / m < 4) continue;   // (the suburbs' bays, at the window side of each front, as the wall's shader has the door)
    const w = e.L / m, two = fl > 1 && h > 0.3, yb = g - 0.6, yt = g + st * (two ? 1.94 : 0.95), D = 0.75, u = (a, d) => [e.p[0] + e.ux * a + e.nx * d, e.p[1] + e.uz * a + e.nz * d];
    for (let i = 0; i < m; i++) {
      const c = (i + ((u0 + i) % 2 ? 0.34 : 0.66)) * w, r = w * 0.24, Q = [u(c - r, 0), u(c - r * 0.55, D), u(c + r * 0.55, D), u(c + r, 0)];
      for (let j = 0; j < 3; j++) face(Q[j], Q[j + 1], yb, yt, j, j + 1, 4);
      const lid = [Q[0], Q[1], Q[2], Q[3]], a = u(c - r, 0.02), d = u(c + r, 0.02);
      quad(roof, [lid[1][0], yt, lid[1][1]], [lid[2][0], yt, lid[2][1]], [d[0], yt + 0.55, d[1]], [a[0], yt + 0.55, a[1]], O, O, O, O, SLATE); tri(roof, [lid[0][0], yt, lid[0][1]], [lid[1][0], yt, lid[1][1]], [a[0], yt + 0.55, a[1]], O, O, O, SLATE); tri(roof, [lid[2][0], yt, lid[2][1]], [lid[3][0], yt, lid[3][1]], [d[0], yt + 0.55, d[1]], O, O, O, SLATE);
    }
  }
  const two = (T, a, b2, c, d, ua, ub, uc, ud, col) => { quad(T, a, b2, c, d, ua, ub, uc, ud, col); quad(T, d, c, b2, a, ud, uc, ub, ua, col); };
  const cap = (Q, y, col) => { for (const t of THREE.ShapeUtils.triangulateShape(Q.map(([x, z]) => new THREE.Vector2(x, z)), [])) { const v = t.map(i => [Q[i][0], y, Q[i][1]]); tri(roof, v[0], v[1], v[2], FLAT, FLAT, FLAT, col); tri(roof, v[2], v[1], v[0], FLAT, FLAT, FLAT, col); } };
  const rc = h > 0.8 && sub ? TILE : SLATE, S = 2.2; let ridge = eave + 0.2, cm = (c0 + c1) / 2;
  if (pitched) {   // slates (or a suburb's clay tiles), the ridge along the street, whichever way the plan is long
    const half = deep / 2, ins = sub ? -0.3 : 0.15, rise = Math.min(half * (sub ? 0.78 : 0.62), 3.6), ye = eave + (sub ? -0.2 : 0), hip = sub && units < 3 && !W.includes('2') && long > deep * 0.8 ? Math.min(half, long / 2 - 0.1) : 0; ridge = eave + rise;
    const r0 = at(a0 + hip, cm), r1 = at(a1 - hip, cm), sl = Math.hypot(half, rise) / S, rl = long / S;
    for (const c of [c0 + ins, c1 - ins]) { const p = at(a0, c), q = at(a1, c); two(roof, [p[0], ye, p[1]], [q[0], ye, q[1]], [r1[0], ridge, r1[1]], [r0[0], ridge, r0[1]], O, [rl, 0], [rl - hip / S, sl], [hip / S, sl], rc); }
    for (const [a, r] of [[a0, r0], [a1, r1]]) { const p = at(a, c0 + ins), q = at(a, c1 - ins); if (hip) { tri(roof, [p[0], ye, p[1]], [q[0], ye, q[1]], [r[0], ridge, r[1]], O, [deep / S, 0], [half / S, sl], rc); tri(roof, [r[0], ridge, r[1]], [q[0], ye, q[1]], [p[0], ye, p[1]], [half / S, sl], [deep / S, 0], O, rc); }
      else { setHouse(T0 + 100 + fl); const v = [V(ye), V(ridge)]; tri(wall, [p[0], ye, p[1]], [q[0], ye, q[1]], [r[0], ridge - 0.05, r[1]], [0, v[0]], [1, v[0]], [0.5, v[1]], wc); tri(wall, [r[0], ridge - 0.05, r[1]], [q[0], ye, q[1]], [p[0], ye, p[1]], [0.5, v[1]], [1, v[0]], [0, v[0]], wc); } }
    if (full < 0.93) cap(P, eave - 0.05, LEAD);
  } else if (!shed) {
    // a mansard: slates leaning in from behind the parapet to a lead flat; or the flat alone
    const D = flats ? 0 : h < 0.45 ? 1.5 : h < 0.8 ? 3.4 : 0, R = D < 2 ? 2.5 : 1.7, I = D ? inset(E, D) : null;
    if (I) {
      ridge = eave + R; for (let i = 0; i < n; i++) { const j = (i + 1) % n, p = P[i], q = P[j], a = I[i], c = I[j], L = E[i].L / S, sl = Math.hypot(D, R) / S; if (E[i].L < 0.05) continue; two(roof, [p[0], eave, p[1]], [q[0], eave, q[1]], [c[0], ridge, c[1]], [a[0], ridge, a[1]], O, [L, 0], [L - D / S, sl], [D / S, sl], SLATE); }
      cap(I, ridge, LEAD);
      if (D < 2) for (const e of E) if ((e.k === '1' || e.k === '3') && e.L > 5) { const m = Math.round(e.L / 2.9); for (let i = 0; i < m; i++) { const a = (i + 0.5) * e.L / m; if (a < 1.8 || a > e.L - 1.8) continue; const x = e.p[0] + e.ux * a - e.nx * 1.05, z = e.p[1] + e.uz * a - e.nz * 1.05; lid(x, z, e.ux, e.uz, 1.15, 1.1, eave + 0.55, eave + 2.15, WHITE); lid(x + e.nx * 0.545, z + e.nz * 0.545, e.ux, e.uz, 0.85, 0.06, eave + 0.8, eave + 1.95, GLASS); } }
    } else { cap(P, eave, h > 0.5 ? LEAD : lin(b.rc, 0.9)); if (area > 150) for (const [f, k, s] of [[0.2, 0.3, 1], [0.7, 0.6, 0.7], [0.45, 0.5, 0.5]]) { const [x, z] = at(a0 + long * f, c0 + deep * k); if (inP(x + main.ux * 2, z + main.uz * 2) && inP(x - main.ux * 2, z - main.uz * 2) && inP(x + main.nx * 1.5, z + main.nz * 1.5) && inP(x - main.nx * 1.5, z - main.nz * 1.5)) lid(x, z, main.ux, main.uz, 3.6 * s, 2.6 * s, eave - 0.1, eave + 0.6 + 1.8 * s, [0.36, 0.35, 0.33]); } }
  } else cap(P, eave, LEAD);
  // the stacks, at every second party wall, their pots along the top
  if (shed || flats || fl > 6 || (area < 45 && fl < 2)) return;
  const sc = b.wc[0] - b.wc[2] > 34 ? lin(b.wc.map(v => v * 0.86), 1) : [0.3, 0.24, 0.17], lone = units < 2;
  for (let i = lone ? 1 : units % 2; i <= units; i += 2) {
    const a = a0 + long * i / units + (i === 0 ? 0.35 : i === units ? -0.35 : 0), c = pitched ? cm : c0 + Math.min(4.2, deep * 0.45), [x, z] = at(a, c); if (!inP(...at(a + (i === units ? -0.6 : 0.6), c))) continue;
    const y = Math.max(ridge - 0.5, eave), t = ridge + (sub ? 1.15 : 1.5), d = sub ? 1.3 : 1.9; lid(x, z, main.ux, main.uz, 0.62, d, y - 0.9, t, sc); lid(x, z, main.ux, main.uz, 0.26, d * 0.8, t, t + 0.36, POT);
  }
}
// her colours and normals in a byte each, not four: a district's are 65 MB otherwise
export function* pack(g) {
  for (const k of ['color', 'normal']) {
    const a = g.attributes[k].array, n = a.length / 3, up = k === 'color', K = up ? 255 : 127, o = up ? new Uint8Array(n * 4) : new Int8Array(n * 4);
    for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) o[i * 4 + j] = Math.max(-K, Math.min(K, Math.round(a[i * 3 + j] * K))); if (up) o[i * 4 + 3] = 255; if (i % 30000 === 0) yield; }
    g.setAttribute(k, new THREE.BufferAttribute(o, 4, true));
  }
}
const SLATE = [0.105, 0.112, 0.13], TILE = [0.25, 0.1, 0.06], WHITE = [0.6, 0.59, 0.55], GLASS = [0.05, 0.06, 0.07], fract = v => v - Math.floor(v);
// her outline drawn in by d all round, or null where it won't go (too thin, or folding over itself)
function inset(E, d) {
  const n = E.length, I = [];
  for (let i = 0; i < n; i++) {
    const a = E[(i + n - 1) % n], b = E[i], s = 1 + a.nx * b.nx + a.nz * b.nz; if (s < 0.35) return null;
    I.push([b.p[0] - (a.nx + b.nx) / s * d, b.p[1] - (a.nz + b.nz) / s * d]);
  }
  for (let i = 0; i < n; i++) { const p = I[i], q = I[(i + 1) % n], e = E[i]; if ((q[0] - p[0]) * e.ux + (q[1] - p[1]) * e.uz < (e.L > 0.6 ? 0.02 : -0.5)) return null; }
  for (let i = 0; i < n; i++) for (const e of E) { const [x, z] = I[i], t = (x - e.p[0]) * e.ux + (z - e.p[1]) * e.uz, o = -((x - e.p[0]) * e.nx + (z - e.p[1]) * e.nz); if (t > 0 && t < e.L && Math.abs(o) < d * 0.6) return null; }
  return I;
}
