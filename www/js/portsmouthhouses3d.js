// Portsmouth's houses and shops street by street, each as it looks: Lincoln Avenue's and Union Street's gable-fronted Victorians,
// Middle Street's three-storey Federals, the brick blocks and shopfronts of Congress and Daniel Streets. Where each
// stands, its size and its roof's heights are the outline's and the lidar's; its colours, doors, windows, bays, porches and
// dormers were read by eye off the City of Portsmouth assessor's photographs (www/data/landmarks/portsmouth-houses.json;
// design/buildings/street_houses.py). Small parts' sizes, the planting and the poles are by eye too, not measured.
// A house's own frame, metres: x to the right as you face it, y up from its ground, z out toward the street, 0 at its front wall.
import * as THREE from 'three';
import { kit } from './landmarkkit3d.js';
import { shopfront, gateway, paintSigns } from './shopfronts3d.js';
import { academy, brickmarket, chestnutarch } from './portsmouthown3d.js';
const OWN = { academy, brickmarket, chestnutarch };
const FH = 0.75, BRICK = '#8f5746', STEP = '#a9a69d', GREY = '#77777a';
const SC = new THREE.Color(), soft = c => { SC.set(c); const l = 0.3 * SC.r + 0.59 * SC.g + 0.11 * SC.b, k = 0.34; return '#' + SC.setRGB(...[SC.r, SC.g, SC.b].map(v => Math.min(1, (v + (l - v) * k) * 1.06 + 0.012))).getHexString(); };   // (the view's own light deepens a colour: a paint chip's, let down a third)
const hash = (a, b = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

// a frame: points and directions from the house's own into the group's
const frame = (o, rx, rz, nx, nz) => ({ pt: ([x, y, z]) => [o[0] + x * rx + z * nx, o[1] + y, o[2] + x * rz + z * nz], dir: ([x, y, z]) => [x * rx + z * nx, y, x * rz + z * nz], sub(p, turn) { const c = Math.cos(turn), s = Math.sin(turn);   // (another, standing at p, turned to face another way)
  const q = this.pt(p), r = this.dir([c, 0, -s]), n = this.dir([s, 0, c]); return frame(q, r[0], r[2], n[0], n[2]); } });

function tools(K, G) {
  const q = (k, a, b, c, d, col, out) => K.quad(k, G.pt(a), G.pt(b), G.pt(c), G.pt(d), col, G.dir(out)), t = (k, a, b, c, col, out) => K.tri(k, G.pt(a), G.pt(b), G.pt(c), col, G.dir(out));
  const H = { q, t,
    box(k, x0, x1, y0, y1, z0, z1, col, under = false) {
      q(k, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, [0, 0, 1]); q(k, [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], col, [0, 0, -1]);
      q(k, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, [-1, 0, 0]); q(k, [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], col, [1, 0, 0]);
      q(k, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], col, [0, 1, 0]); if (under) q(k, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col, [0, -1, 0]);
    },
    // a wall from a to b ([x, z]), its outside on the right going that way: u metres along it, e out from it
    wall(a, b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [d[1], -d[0]], P = (u, y, e) => [a[0] + d[0] * u + n[0] * e, y, a[1] + d[1] * u + n[1] * e], o = [n[0], 0, n[1]];
      return { L, P, o, q, t, cap: (u0, u1, y, out, col, s) => q('plain', P(u0, y, 0), P(u1, y, 0), P(u1, y, out), P(u0, y, out), col, [0, s, 0]), end: (u, y0, y1, out, col, s) => q('plain', P(u, y0, 0), P(u, y0, out), P(u, y1, out), P(u, y1, 0), col, [d[0] * s, 0, d[1] * s]), pane: (k, u, w, y0, y1, e, col) => q(k, P(u - w / 2, y0, e), P(u + w / 2, y0, e), P(u + w / 2, y1, e), P(u - w / 2, y1, e), col, o) }; } };
  return H;
}

function win(F, u, y, w, h, S, sh = S.shut) {   // a sash window in its casing: a head, a sill, two sashes, a bar down each; its shutters
  F.pane('plain', u, w + 0.26, y - 0.1, y + h + 0.17, 0.045, S.t); F.pane('plain', u, w + 0.36, y - 0.14, y - 0.05, 0.09, S.t);
  F.pane(hash(u + S.seed, y) > 0.62 ? 'lit' : 'glass', u, w, y, y + h, 0.06, S.wc || '#5c6a74');
  if (S.old) { const c = S.sa || S.t, n = w > 0.7 ? 3 : 2, m = Math.max(2, Math.round(h / 0.36)); for (const k of [-1, 1]) F.pane('plain', u + k * (w / 2 - 0.03), 0.06, y, y + h, 0.075, c); for (const k of [0.03, h / 2, h - 0.03]) F.pane('plain', u, w, y + k - 0.03, y + k + 0.03, 0.076, c); for (let i = 1; i < n; i++) F.pane('plain', u - w / 2 + w * i / n, 0.028, y, y + h, 0.072, c); for (let i = 1; i < m; i++) F.pane('plain', u, w, y + h * i / m - 0.012, y + h * i / m + 0.012, 0.071, c); }   // (small panes, as they were made then)
  else { F.pane('plain', u, w, y + h / 2 - 0.03, y + h / 2 + 0.03, 0.075, S.t); F.pane('plain', u, 0.035, y, y + h, 0.072, S.t); }
  if (sh && w < 1.4) for (const s of [-1, 1]) F.pane('side', u + s * (w / 2 + 0.32), 0.36, y - 0.04, y + h + 0.05, 0.07, sh);
}
const trimEnds = (F, y0, y1, S) => { for (const u of [0.08, F.L - 0.08]) F.pane('plain', u, 0.16, y0, y1, 0.035, S.t); };

function gable(H, x0, x1, z0, z1, e, r, along, S, { oh = 0.42, end = 0.36, walls = true, wall = S.c } = {}) {   // a gable roof, ridge along 'z' or 'x'; its end walls' triangles, rake boards, returns
  const f = along === 'z' ? (a, y, c) => [c, y, a] : (a, y, c) => [a, y, c], [a0, a1, c0, c1] = along === 'z' ? [z0, z1, x0, x1] : [x0, x1, z0, z1], m = (c0 + c1) / 2, half = (c1 - c0) / 2, sl = (r - e) / half, ye = e - sl * oh;
  for (const [c, s] of [[c0 - oh, -1], [c1 + oh, 1]]) {
    H.q('roof', f(a0 - end, ye, c), f(a1 + end, ye, c), f(a1 + end, r, m), f(a0 - end, r, m), S.rc, f(0, 1, s * 0.6));
    H.q('plain', f(a0 - end, ye - 0.2, c), f(a1 + end, ye - 0.2, c), f(a1 + end, ye, c), f(a0 - end, ye, c), S.t, f(0, 0, s));   // its fascia, its soffit
    H.q('plain', f(a0 - end, ye - 0.2, c), f(a1 + end, ye - 0.2, c), f(a1 + end, e - 0.2, c - s * oh), f(a0 - end, e - 0.2, c - s * oh), S.t, f(0, -1, 0));
    for (const [a, o] of [[a0 - end, -1], [a1 + end, 1]]) { H.q('plain', f(a, ye - 0.2, c), f(a, ye + 0.02, c), f(a, r + 0.02, m), f(a, r - 0.26, m), S.t, f(o, 0, 0));
      H.q('plain', f(a, ye - 0.2, c), f(a - o * end, ye - 0.2, c), f(a - o * end, r - 0.26, m), f(a, r - 0.26, m), S.t, f(0, -1, 0)); }
  }
  if (walls) for (const [a, o] of [[a0, -1], [a1, 1]]) { H.t(S.kind, f(a, e, c0), f(a, e, c1), f(a, r - 0.1, m), wall, f(o, 0, 0)); for (const [c, s] of [[c0, 1], [c1, -1]]) { const p = f(a, 0, c), n = f(a + o * 0.3, 0, c + s * 0.7), x = [p[0], n[0]].sort((u, v) => u - v), z = [p[2], n[2]].sort((u, v) => u - v); H.box('plain', x[0], x[1], e - 0.24, e - 0.02, z[0], z[1], S.t); } }
}
function gambrel(H, x0, x1, z0, z1, e, r, along, S) {   // a barn-shaped roof: steep from the eaves, then shallow to the ridge
  const f = along === 'z' ? (a, y, c) => [c, y, a] : (a, y, c) => [a, y, c], [a0, a1, c0, c1] = along === 'z' ? [z0, z1, x0, x1] : [x0, x1, z0, z1], m = (c0 + c1) / 2, half = (c1 - c0) / 2, yk = e + (r - e) * 0.66, ck = half * 0.4, end = 0.25, oh = 0.3;
  for (const s of [-1, 1]) { const E = m + s * (half + oh), Q = m + s * (half - ck);
    H.q('roof', f(a0 - end, e - 0.12, E), f(a1 + end, e - 0.12, E), f(a1 + end, yk, Q), f(a0 - end, yk, Q), S.rc, f(0, 0.4, s)); H.q('roof', f(a0 - end, yk, Q), f(a1 + end, yk, Q), f(a1 + end, r, m), f(a0 - end, r, m), S.rc, f(0, 1, s * 0.4));
    H.q('plain', f(a0 - end, e - 0.34, E), f(a1 + end, e - 0.34, E), f(a1 + end, e - 0.12, E), f(a0 - end, e - 0.12, E), S.t, f(0, 0, s));
    for (const [a, o] of [[a0, -1], [a1, 1]]) { const A = a + o * end; H.q(S.kind, f(a, e, m), f(a, e, m + s * half), f(a, yk, Q), f(a, yk, m), S.c, f(o, 0, 0)); H.t(S.kind, f(a, yk, m), f(a, yk, Q), f(a, r, m), S.c, f(o, 0, 0));
      H.q('plain', f(A, e - 0.34, E), f(A, e - 0.1, E), f(A, yk + 0.02, Q), f(A, yk - 0.24, Q), S.t, f(o, 0, 0)); H.q('plain', f(A, yk - 0.24, Q), f(A, yk + 0.02, Q), f(A, r + 0.02, m), f(A, r - 0.24, m), S.t, f(o, 0, 0)); } }
}
function hipped(H, x0, x1, z0, z1, e, r, S, oh = 0.5, col = S.rc) {
  const w = x1 - x0, d = z1 - z0, h = Math.min(w, d) / 2, X0 = x0 - oh, X1 = x1 + oh, Z0 = z0 - oh, Z1 = z1 + oh, zm = (z0 + z1) / 2, xm = (x0 + x1) / 2, A = w > d ? [x0 + h, r, zm] : [xm, r, z0 + h], B = w > d ? [x1 - h, r, zm] : [xm, r, z1 - h];
  const c = [[X0, e, Z0], [X1, e, Z0], [X1, e, Z1], [X0, e, Z1]];
  if (w > d) { H.q('roof', c[3], c[2], B, A, col, [0, 1, 0.6]); H.q('roof', c[0], c[1], B, A, col, [0, 1, -0.6]); H.t('roof', c[0], c[3], A, col, [-0.6, 1, 0]); H.t('roof', c[1], c[2], B, col, [0.6, 1, 0]); }
  else { H.q('roof', c[0], c[3], B, A, col, [-0.6, 1, 0]); H.q('roof', c[1], c[2], B, A, col, [0.6, 1, 0]); H.t('roof', c[3], c[2], B, col, [0, 1, 0.6]); H.t('roof', c[0], c[1], A, col, [0, 1, -0.6]); }
  H.box('plain', X0, X1, e - 0.22, e - 0.01, Z0, Z1, S.t, true);
}

function steps(H, x, z, w, rail, S, top = FH) {   // front steps down to the walk, a handrail each side
  const n = 4; for (let i = 0; i < n; i++) H.box('plain', x - w / 2, x + w / 2, -0.4, top - (i + 1) * top / (n + 1) + 0.02, z + i * 0.29, z + (i + 1) * 0.29, i % 2 ? '#b4b1a8' : STEP);
  if (!rail) return; const L = n * 0.29;
  for (const s of [-1, 1]) { const u = x + s * (w / 2 + 0.02); H.q('plain', [u, top + 0.82, z], [u, top + 0.9, z], [u, 0.98, z + L], [u, 0.9, z + L], S.rail, [s, 0, 0]); H.box('plain', u - 0.05, u + 0.05, -0.2, 1.05, z + L - 0.05, z + L + 0.05, S.rail); for (let i = 1; i < 6; i++) { const f = i / 6, y = top * (1 - f); H.q('plain', [u, y, z + L * f - 0.02], [u, y, z + L * f + 0.02], [u, y + 0.84, z + L * f + 0.02], [u, y + 0.84, z + L * f - 0.02], S.rail, [s, 0, 0]); } }
}
function rail(H, a, b, y, S, solid) {   // a porch's railing between two posts
  const F = H.wall(a, b); if (F.L < 0.3) return; if (solid) { F.pane('side', F.L / 2, F.L, y, y + 0.85, 0.02, S.c); return; }
  F.pane('plain', F.L / 2, F.L, y + 0.82, y + 0.9, 0, S.rail); F.pane('plain', F.L / 2, F.L, y + 0.1, y + 0.16, 0, S.rail); const n = Math.round(F.L / 0.17); for (let i = 1; i < n; i++) F.pane('plain', F.L * i / n, 0.045, y + 0.14, y + 0.84, 0, S.rail);
}
function porch(H, x0, x1, D, kind, sx, S) {
  const w = x1 - x0, z1 = D, up = Math.min(FH + 2.55, S.y(1) - 0.05), levels = kind === '3' ? 3 : kind === '2' ? 2 : 1, post = (x, z, y0, y1) => H.box('plain', x - 0.085, x + 0.085, y0, y1, z - 0.085, z + 0.085, S.t);
  for (let lv = 0; lv < levels; lv++) {
    const y = lv ? S.y(lv) : FH, top = levels > 1 ? (lv < levels - 1 ? S.y(lv + 1) - 0.3 : S.e - 0.5) : up;
    if (lv) H.box('plain', x0, x1, y - 0.3, y, 0, z1, S.t, true); else { H.box('plain', x0, x1, FH - 0.16, FH, 0, z1, GREY); H.box('lattice', x0 + 0.06, x1 - 0.06, -1.5, FH - 0.16, 0, z1 - 0.06, '#c9c7be'); }
    if (kind === 'e') {   // closed in: a low wall, windows all the way round
      H.box(S.kind, x0, x1, FH - 0.1, FH + 0.75, 0, z1, S.c);
      for (const [a, b] of [[[x0, 0], [x0, z1]], [[x0, z1], [x1, z1]], [[x1, z1], [x1, 0]]]) { const F = H.wall(b, a), n = Math.max(1, Math.round(F.L / 1.05)); F.pane('plain', F.L / 2, F.L, FH + 0.7, top, -0.02, S.t); for (let i = 0; i < n; i++) { const g = F.L / n; F.pane('glass', (i + 0.5) * g, g - 0.2, FH + 0.85, top - 0.3, 0.02, '#66747d'); F.pane('plain', (i + 0.5) * g, g - 0.2, FH + 1.6, FH + 1.65, 0.03, S.t); } }
    } else {
      const n = Math.max(1, Math.round(w / 2.4)), gap = lv ? null : sx, xs = []; for (let i = 0; i <= n; i++) xs.push(x0 + 0.1 + (w - 0.2) * i / n);
      for (const x of xs) post(x, z1 - 0.1, y, top); if (D > 1.6) for (const x of [xs[0], xs[n]]) post(x, 0.09, y, top);
      const solid = kind === 'k', cut = gap == null ? [] : [gap - 0.7, gap + 0.7], seg = (a, b) => rail(H, [b, z1 - 0.1], [a, z1 - 0.1], y, S, solid);
      if (gap != null) for (const x of cut) if (x > x0 + 0.3 && x < x1 - 0.3) H.box('plain', x - 0.06, x + 0.06, y, y + 1.05, z1 - 0.16, z1 - 0.04, S.rail);
      if (gap == null) seg(xs[0], xs[n]); else { if (cut[0] > xs[0] + 0.2) seg(xs[0], cut[0]); if (cut[1] < xs[n] - 0.2) seg(cut[1], xs[n]); }
      for (const [x, s] of [[xs[0], 1], [xs[n], -1]]) rail(H, s > 0 ? [x, z1 - 0.1] : [x, 0], s > 0 ? [x, 0] : [x, z1 - 0.1], y, S, solid);
    }
  }
  const top = levels > 1 ? S.e - 0.5 : up, o = 0.28, col = S.pr || S.rc;
  H.box('plain', x0 - 0.05, x1 + 0.05, top - 0.02, top + 0.26, 0, z1 + 0.05, S.t, true);   // its beam and ceiling, then its roof
  if (kind === 'g' || kind === 'a') gable(H, x0, x1, -0.2, z1, top + 0.3, top + 0.3 + w * 0.32, 'z', { ...S, c: S.t, kind: 'plain' }, { oh: 0.2, end: 0.2 });
  else if (kind === 'b') { H.box('roof', x0 - o, x1 + o, top + 0.26, top + 0.36, 0, z1 + o, col); const y = top + 0.36; rail(H, [x1, z1], [x0, z1], y, S); rail(H, [x0, z1], [x0, 0], y, S); rail(H, [x1, 0], [x1, z1], y, S); }
  else if (levels > 1) H.box('plain', x0 - o, x1 + o, top + 0.2, S.f === 'flat' ? S.e + 0.35 : top + 0.5, 0, z1 + o, S.t, true);
  else { const y0 = top + 0.26, y1 = Math.min(y0 + 0.75, S.y(1) + 0.7), a = [x0 - o, y0, z1 + o], b = [x1 + o, y0, z1 + o], h = Math.min(0.9, w / 4), c = [x1 - h, y1, 0.02], d = [x0 + h, y1, 0.02];
    H.q('roof', a, b, c, d, col, [0, 1, 0.4]); H.t('roof', a, [x0 - o, y0, 0], d, col, [-0.5, 1, 0]); H.t('roof', b, [x1 + o, y0, 0], c, col, [0.5, 1, 0]); H.q('plain', a, b, [x1 + o, y0 - 0.12, z1 + o], [x0 - o, y0 - 0.12, z1 + o], S.t, [0, 0, 1]); }
  if (sx != null) steps(H, sx, z1, 1.3, kind !== 'k', S);
}
function hood(H, x0, x1, D, S, y) {   // a small roof over the door, on brackets; its landing and steps
  const w = x1 - x0, x = (x0 + x1) / 2; H.box('plain', x0, x1, -1, FH, 0, D, STEP); steps(H, x, D, Math.min(w, 1.5), true, S);
  H.box('plain', x0 - 0.1, x1 + 0.1, y, y + 0.16, 0, D + 0.1, S.t, true); gable(H, x0, x1, -0.1, D, y + 0.18, y + 0.18 + w * 0.26, 'z', { ...S, c: S.t, kind: 'plain' }, { oh: 0.14, end: 0.12 });
  for (const u of [x0 + 0.08, x1 - 0.08]) H.q('plain', [u, y, 0], [u, y - 0.65, 0], [u, y - 0.55, 0.12], [u, y, D * 0.8], S.t, [1, 0, 0]);
}
function bay(H, x, w, n, first, S) {
  const d = 0.72, i = Math.min(0.6, w * 0.26), P = [[x - w / 2, 0], [x - w / 2 + i, d], [x + w / 2 - i, d], [x + w / 2, 0]], y0 = first ? S.y(first) - 0.15 : -0.6, last = Math.min(first + n, S.fl) - 1, y1 = Math.min(S.y(last) + S.sh - 0.25, S.e - 0.2);
  for (let k = 0; k < 3; k++) { const F = H.wall(P[k + 1], P[k]); F.pane(S.bc ? 'plain' : S.kind, F.L / 2, F.L, y0, y1, 0, S.bc || S.c); if (!first) F.pane('brick', F.L / 2, F.L, -1, FH - 0.2, 0.02, S.fnd); trimEnds(F, first ? y0 : FH - 0.2, y1, S);
    for (let s = first; s <= last; s++) { const ww = F.L - 0.42; if (ww > 0.35) win(F, F.L / 2, S.y(s) + S.sill, Math.min(ww, 1.5), S.wh, S, null); if (s > first) F.pane('plain', F.L / 2, F.L, S.y(s) - 0.12, S.y(s) + 0.08, 0.06, S.t); } }
  if (first) H.q('plain', [P[0][0], y0, 0], [P[1][0], y0, d], [P[2][0], y0, d], [P[3][0], y0, 0], S.t, [0, -1, 0]);
  const o = 0.16, E = [[P[0][0] - o, 0], [P[1][0] - o * 0.6, d + o], [P[2][0] + o * 0.6, d + o], [P[3][0] + o, 0]], up = y1 + 0.55, I = [[x - w / 2 + 0.45, 0.02], [x + w / 2 - 0.45, 0.02]];
  E.slice(0, 3).forEach((a, k) => { const b = E[k + 1]; H.q('plain', [a[0], y1 - 0.12, a[1]], [b[0], y1 - 0.12, b[1]], [b[0], y1 + 0.08, b[1]], [a[0], y1 + 0.08, a[1]], S.t, [a[0] + b[0] - 2 * x, 0, 1]); });
  if (up < S.e - 0.1) { const v = (p, y) => [p[0], y, p[1]]; H.t('roof', v(E[0], y1 + 0.08), v(E[1], y1 + 0.08), v(I[0], up), S.rc, [-1, 1, 0.5]); H.q('roof', v(E[1], y1 + 0.08), v(E[2], y1 + 0.08), v(I[1], up), v(I[0], up), S.rc, [0, 1, 1]); H.t('roof', v(E[2], y1 + 0.08), v(E[3], y1 + 0.08), v(I[1], up), S.rc, [1, 1, 0.5]); }
  else H.q('plain', ...E.map(p => [p[0], y1 + 0.08, p[1]]), S.t, [0, 1, 0]);
}
function cross(H, x, w, back, S) {   // a gable to this side of the house, standing 0.6 m out of its wall
  const x0 = x - w / 2, x1 = x + w / 2, z = 0.6, r = Math.min(S.r - 0.12, S.e + w * 0.52); for (const [a, b] of [[[x1, z], [x0, z]], [[x0, z], [x0, 0]], [[x1, 0], [x1, z]]]) { const F = H.wall(a, b); F.pane(S.kind, F.L / 2, F.L, FH - 0.2, S.e, 0, S.c); F.pane('brick', F.L / 2, F.L, -3, FH - 0.2, 0.02, S.fnd); trimEnds(F, FH - 0.2, S.e, S); }
  gable(H, x0, x1, -back, z, S.e, r, 'z', S, { walls: false, oh: 0.35, end: 0.3 }); H.t(S.kind, [x0, S.e, z], [x1, S.e, z], [x, r - 0.1, z], S.c, [0, 0, 1]);
  const F = H.wall([x1, z], [x0, z]); for (let s = 0; s < S.fl; s++) for (const u of w > 4.6 ? [0.28, 0.72] : [0.5]) win(F, w * u, S.y(s) + S.sill, 0.85, S.wh, S); if (r - S.e > 1.7) win(F, w / 2, S.e + 0.25, 0.7, Math.min(1.15, (r - S.e) * 0.5), S, null);
}
function dormer(H, x, w, type, sl, half, S) {   // standing on the slope that comes up from this side's eaves
  const t = 0.8, y0 = S.e + t * sl, h = Math.min(1.45, (half - t) * sl * 0.72); if (h < 0.75) return; const y1 = y0 + h, b = Math.min(half, (y1 + (type === 's' ? 0.35 : 0) - S.e) / sl), x0 = x - w / 2, x1 = x + w / 2, F = H.wall([x1, -t], [x0, -t]);
  F.pane(S.kind, w / 2, w, y0 - 0.2, y1, 0, S.c); trimEnds(F, y0, y1, S); for (const [X, s] of [[x0, -1], [x1, 1]]) H.t(S.kind, [X, y0 - 0.1, -t], [X, y1, -t], [X, y1, -b], S.c, [s, 0, 0]);
  const n = w > 2.9 ? 3 : w > 2.3 ? 2 : 1; for (let i = 0; i < n; i++) win(F, w * (i + 0.5) / n, y0 + 0.22, Math.min(0.75, w / n - 0.4), h - 0.42, S, null);
  if (type === 'g') { const r = Math.min(y1 + w * 0.42, S.r - 0.05), back = Math.min(half, (r - S.e) / sl); gable(H, x0, x1, -back, -t, y1, r, 'z', S, { oh: 0.18, end: 0.16 }); }
  else if (type === 'h') hipped(H, x0, x1, -Math.min(half, b + w / 2), -t, y1 + 0.05, Math.min(y1 + w * 0.28, S.r - 0.05), S, 0.22);
  else { const r = y1 + 0.35; H.q('roof', [x0 - 0.15, y1, -t + 0.25], [x1 + 0.15, y1, -t + 0.25], [x1 + 0.15, r, -Math.min(half, (r - S.e) / sl)], [x0 - 0.15, r, -Math.min(half, (r - S.e) / sl)], S.rc, [0, 1, 0.2]); H.box('plain', x0 - 0.15, x1 + 0.15, y1 - 0.14, y1, -t, -t + 0.25, S.t); }
}
function turret(H, x, z, R, n, S) {
  const P = (r, a) => [x + Math.sin(a) * r, z + Math.cos(a) * r], k = Math.PI * 2 / n, top = S.e + 0.9, tip = Math.max(S.r + 1.4, top + R * 2.3), Rc = R / Math.cos(k / 2);
  for (let i = 0; i < n; i++) { const a = P(Rc, (i + 0.5) * k), b = P(Rc, (i - 0.5) * k), F = H.wall(a, b); F.pane(S.kind, F.L / 2, F.L, FH - 0.2, top, 0, S.c); F.pane('brick', F.L / 2, F.L, -3, FH - 0.2, 0.02, S.fnd); trimEnds(F, FH - 0.2, top, S);
    for (let s = 0; s < S.fl; s++) if (F.L > 1) win(F, F.L / 2, S.y(s) + S.sill, Math.min(0.85, F.L - 0.6), S.wh, S, null); if (n === 4) win(F, F.L / 2, S.e - 0.55, 0.8, 1.1, S, null);
    const c = P(Rc + 0.35, (i + 0.5) * k), d = P(Rc + 0.35, (i - 0.5) * k); H.q('plain', [c[0], top - 0.2, c[1]], [d[0], top - 0.2, d[1]], [d[0], top + 0.05, d[1]], [c[0], top + 0.05, c[1]], S.t, F.o); H.t('roof', [c[0], top + 0.05, c[1]], [d[0], top + 0.05, d[1]], [x, tip, z], S.rc, [F.o[0], 0.6, F.o[2]]); }
  H.box('plain', x - 0.04, x + 0.04, tip - 0.1, tip + 0.6, z - 0.04, z + 0.04, '#33363a');
}
// a clump of leaves: a lumpy ball, its shades from place to place the material's
const ICO = new THREE.IcosahedronGeometry(1, 3).attributes.position;
function bush(H, x, y, z, r, h, col, seed = 0) { for (let i = 0; i < ICO.count; i += 3) { const p = [0, 1, 2].map(j => { const a = ICO.getX(i + j), b = ICO.getY(i + j), c = ICO.getZ(i + j), k = 0.84 + 0.3 * hash(Math.round(a * 50) + seed, Math.round(b * 50) + Math.round(c * 50) * 7); return [x + a * r * k, Math.max(-0.4, y + (b * 0.5 + 0.42) * h * k), z + c * r * k]; }); H.t('leaf', ...p, col, [(p[0][0] - x) / r, (p[0][1] - y - h * 0.42) / h + 0.15, (p[0][2] - z) / r]); } }
const GREENS = ['#3f5f2a', '#4a6b30', '#35552a', '#567434'];

// A Cape Cod house of its own shape, its long side to the street: at the left its front roof running on down over a lower room, a one-car
// garage set back beside that, and behind it all a white flat-roofed modern wing in boards and battens, a storey lower at the back where the ground
// falls away; a deck in the corner between. x from its left as you face it, z out from its front; heights from its own ground (o.g).
const CAPE = { x0: -3.2, x1: 6.2, zb: -6.3, zf: 0.3, ridge: [-2.95, 7.7], step: [1.25, 2.3], garage: [-6.3, -6.1, -0.05, 4.6, 6.55, -3.2, 3.65], wing: [-5.6, 3.4, -13.4, 3.95], fl: 1.15 };
function cape(K, o, place) {
  const a = o.faces * Math.PI / 180, G = frame(place, -Math.cos(a), -Math.sin(a), Math.sin(a), -Math.cos(a)), H = tools(K, G), C = CAPE, FL = C.fl, T = '#f3f4f2', BLUE = '#7b848b', ROOF = '#66696c', WING = '#e9ebea', BASE = '#5d5f63', BLACK = '#26282b', CEM = '#a9a595';
  const [zr, yr] = C.ridge, kf = 0.83, kb = 0.88, yf = z => yr - (z - zr) * kf, yb = z => yr - (zr - z) * kb;   // the main roof's height over z, front and back
  // walls by the way they face, u measured from one end: front from x1, back from x0, right from zb, left from its front
  const wall = { f: (x0, x1, z) => [H.wall([x1, z], [x0, z]), x => x1 - x], b: (x0, x1, z) => [H.wall([x0, z], [x1, z]), x => x - x0], r: (z0, z1, x) => [H.wall([x, z0], [x, z1]), z => z - z0], l: (z0, z1, x) => [H.wall([x, z1], [x, z0]), z => z1 - z] };
  const clap = ([F], y1, foot = 0.92, ends = true) => { F.pane('side', F.L / 2, F.L, foot, y1, 0, BLUE); F.pane('plain', F.L / 2, F.L, -3, foot, 0.01, CEM); if (ends) for (const u of [0.07, F.L - 0.07]) F.pane('plain', u, 0.15, foot, y1, 0.035, T); };
  const sash = ([F, at], p, y, w, h) => { const u = at(p); F.pane('plain', u, w + 0.28, y - 0.1, y + h + 0.16, 0.045, T); F.pane('plain', u, w + 0.36, y - 0.15, y - 0.06, 0.09, T); F.pane(hash(p, y) > 0.6 ? 'lit' : 'glass', u, w, y, y + h, 0.06, '#5c6a74');   // six panes over one
    F.pane('plain', u, w, y + h * 0.5 - 0.03, y + h * 0.5 + 0.03, 0.08, T); for (const k of [-1, 1]) F.pane('plain', u + k * w / 6, 0.028, y + h / 2, y + h, 0.075, T); F.pane('plain', u, w, y + h * 0.75 - 0.014, y + h * 0.75 + 0.014, 0.075, T); };
  const cellar = ([F, at], p, y) => { F.pane('plain', at(p), 0.95, y, y + 0.52, 0.03, T); F.pane('glass', at(p), 0.74, y + 0.09, y + 0.43, 0.045, '#343c42'); };
  const tri = (x, s, pts) => { const p = pts.map(([z, y]) => [x, y, z]); for (let i = 1; i < p.length - 1; i++) H.t('side', p[0], p[i], p[i + 1], BLUE, [s, 0, 0]); };
  const slope = (x0, x1, za, ya, zb, yb, s, end = 0.3, gut = true) => {   // one side of a roof, from its eaves (a) to its ridge (b): shingles, eaves board and soffit, a rake board at each end
    const X0 = x0 - end, X1 = x1 + end; H.q('roof', [X0, ya, za], [X1, ya, za], [X1, yb, zb], [X0, yb, zb], ROOF, [0, 1, s * 0.7]); H.q('plain', [X0, ya - 0.22, za], [X1, ya - 0.22, za], [X1, ya, za], [X0, ya, za], T, [0, 0, s]);
    H.q('plain', [X0, ya - 0.22, za], [X1, ya - 0.22, za], [X1, ya - 0.22, za - s * 0.42], [X0, ya - 0.22, za - s * 0.42], T, [0, -1, 0]);
    for (const [x, e, o2] of [[X0, x0, -1], [X1, x1, 1]]) { if (gut !== true && gut !== o2) continue; H.q('plain', [x, ya - 0.24, za], [x, ya + 0.02, za], [x, yb + 0.02, zb], [x, yb - 0.26, zb], T, [o2, 0, 0]); H.q('plain', [x, ya - 0.24, za], [e, ya - 0.24, za], [e, yb - 0.26, zb], [x, yb - 0.26, zb], T, [0, -1, 0]); H.box('plain', Math.min(x, e), Math.max(x, e), ya - 0.32, ya - 0.1, za - (s > 0 ? 0.75 : 0.01), za + (s > 0 ? 0.01 : 0.75), T, true); } };

  // the main house: its long front, the lower room standing out at the left of it, its two gable ends, its back
  const [sx, sz] = C.step, front = wall.f(sx, C.x1, C.zf), room = wall.f(C.x0, sx, sz), east = wall.l(C.zb, sz, C.x0), west = wall.r(C.zb, C.zf, C.x1), back = wall.b(C.x0, C.x1, C.zb);
  clap(front, yf(C.zf)); clap(room, yf(sz)); clap(wall.r(C.zf, sz, sx), yf(sz)); clap(back, yb(C.zb)); clap(east, yf(sz)); clap(west, yb(C.zb));
  tri(sx, 1, [[C.zf, yf(sz)], [sz, yf(sz)], [C.zf, yf(C.zf)]]); tri(C.x0, -1, [[sz, yf(sz)], [zr, yr - 0.08], [C.zb, yb(C.zb)], [C.zb, yf(sz)]]); tri(C.x1, 1, [[C.zf, yb(C.zb)], [C.zf, yf(C.zf)], [zr, yr - 0.08], [C.zb, yb(C.zb)]]);
  slope(sx, C.x1, C.zf + 0.4, yf(C.zf + 0.4), zr, yr, 1, 0.3, 1); slope(C.x0, sx, sz + 0.4, yf(sz + 0.4), zr, yr, 1, 0.3, -1); slope(C.x0, C.x1, C.zb - 0.4, yb(C.zb - 0.4), zr, yr, -1);
  H.q('plain', [sx + 0.3, yf(C.zf + 0.4) - 0.22, C.zf + 0.4], [sx + 0.3, yf(C.zf + 0.4), C.zf + 0.4], [sx + 0.3, yf(sz + 0.4), sz + 0.4], [sx + 0.3, yf(sz + 0.4) - 0.22, sz + 0.4], T, [1, 0, 0]); H.q('plain', [sx + 0.3, yf(C.zf + 0.4) - 0.22, C.zf + 0.4], [sx, yf(C.zf + 0.4) - 0.22, C.zf + 0.4], [sx, yf(sz + 0.4) - 0.22, sz + 0.4], [sx + 0.3, yf(sz + 0.4) - 0.22, sz + 0.4], T, [0, -1, 0]);
  sash(front, 4.55, FL + 0.75, 0.85, 1.5);
  { const [F, at] = front, u = at(2.2); F.pane('plain', u, 1.24, FL, FL + 2.25, 0.05, T); F.pane('plain', u, 0.92, FL + 0.03, FL + 2.08, 0.07, '#3a3f44'); F.pane('lit', u, 0.56, FL + 1.1, FL + 1.92, 0.085, '#59666e'); H.box('plain', 1.45, 2.95, 0.3, FL - 0.02, C.zf, C.zf + 1.1, STEP); for (let i = 1; i < 3; i++) H.box('plain', 1.55, 2.85, 0.3, FL - 0.02 - i * 0.18, C.zf + 1.1, C.zf + 1.1 + i * 0.3, STEP); }
  { const [F, at] = room; for (const x of [-1.42, -0.58]) { const u = at(x), y = FL + 1.15; F.pane('plain', u, 0.95, y - 0.1, y + 0.72, 0.045, T); F.pane('glass', u, 0.7, y, y + 0.6, 0.06, '#5c6a74'); for (const k of [-1, 1]) F.pane('plain', u + k * 0.117, 0.028, y, y + 0.6, 0.075, T); F.pane('plain', u, 0.7, y + 0.29, y + 0.32, 0.075, T); } }
  sash(east, 1.1, FL + 0.7, 0.85, 1.45); { const [F, at] = east, u = at(-0.7), y = 5.0; F.pane('plain', u, 0.86, y - 0.1, y + 0.72, 0.045, T); F.pane('glass', u, 0.58, y, y + 0.6, 0.06, '#5c6a74'); for (const k of [-1, 1]) F.pane('plain', u + k * 0.097, 0.028, y, y + 0.6, 0.075, T); F.pane('plain', u, 0.58, y + 0.29, y + 0.32, 0.075, T); F.pane('plain', at(-2.5), 0.24, 6.5, 6.74, 0.04, T); }
  for (const z of [-1.15, -4.75]) { sash(west, z, FL + 0.75, 0.85, 1.45); cellar(west, z, 0.36); } for (const z of [-1.95, -3.95]) sash(west, z, 4.35, 0.75, 1.4); { const [F, at] = west; F.pane('plain', at(zr), 0.42, 6.55, 7.05, 0.04, T); for (let i = 0; i < 5; i++) F.pane('plain', at(zr), 0.3, 6.61 + i * 0.08, 6.64 + i * 0.08, 0.05, '#9a9da0'); F.pane('plain', at(-0.05), 0.06, 1.9, 4.6, 0.09, '#aeb1b3'); F.pane('plain', at(-0.05), 0.34, 1.2, 2.0, 0.12, '#a4a7a9'); }
  sash(back, 4.95, FL + 0.8, 0.85, 1.4);
  // two dormers in front, a wide low one behind; the white-painted chimney with its dark cap
  for (const x of [-0.75, 3.35]) { const z = -0.75, y0 = yf(z), y1 = y0 + 1.45, w = 0.72, r = y1 + 0.55, bk = y => zr + (yr - y) / kf, F = wall.f(x - w, x + w, z); F[0].pane('side', w, w * 2, y0 - 0.15, y1, 0, BLUE); for (const u of [0.08, w * 2 - 0.08]) F[0].pane('plain', u, 0.17, y0, y1, 0.03, T); sash(F, x, y0 + 0.18, 0.72, 1.12);
    for (const s of [-1, 1]) { H.t('side', [x + s * w, y0 - 0.1, z], [x + s * w, y1, z], [x + s * w, y1, bk(y1)], BLUE, [s, 0, 0]); H.q('roof', [x + s * (w + 0.2), y1 - 0.12, z + 0.22], [x, r, z + 0.22], [x, r, Math.max(zr, bk(r))], [x + s * (w + 0.2), y1 - 0.12, bk(y1 - 0.12)], ROOF, [s, 1.2, 0]); H.q('plain', [x + s * (w + 0.2), y1 - 0.26, z + 0.23], [x, r - 0.16, z + 0.23], [x, r + 0.02, z + 0.23], [x + s * (w + 0.2), y1 - 0.1, z + 0.23], T, [0, 0, 1]); H.q('plain', [x + s * (w + 0.2), y1 - 0.26, z + 0.22], [x + s * (w + 0.2), y1 - 0.1, z + 0.22], [x + s * (w + 0.2), y1 - 0.1, bk(y1)], [x + s * (w + 0.2), y1 - 0.26, bk(y1)], T, [s, 0, 0]); }
    H.t('side', [x - w, y1 - 0.02, z], [x + w, y1 - 0.02, z], [x, r - 0.04, z], BLUE, [0, 0, 1]); }
  { const x0 = -2.4, x1 = 3.4, z = C.zb + 0.35, y0 = yb(z), y1 = 6.35, F = wall.b(x0, x1, z), top = 7.35, zt = zr - (yr - top) / kb; F[0].pane('side', F[0].L / 2, F[0].L, y0 - 0.2, y1, 0, BLUE); for (const x of [-1.2, 0.5, 2.2]) { const h = y1 - y0 - 0.5; if (h > 0.5) sash(F, x, y0 + 0.28, 0.75, h); } for (const [x, s] of [[x0, -1], [x1, 1]]) { H.q('side', [x, y0 - 0.1, z], [x, y1, z], [x, top, zt], [x, top - 0.05, zt], BLUE, [s, 0, 0]); } H.q('roof', [x0 - 0.2, y1 - 0.02, z - 0.3], [x1 + 0.2, y1 - 0.02, z - 0.3], [x1 + 0.2, top + 0.02, zt], [x0 - 0.2, top + 0.02, zt], ROOF, [0, 1, -0.4]); H.box('plain', x0 - 0.2, x1 + 0.2, y1 - 0.24, y1 - 0.04, z - 0.3, z, T, true); }
  H.box('brick', 1.62, 2.42, yr - 1.3, 8.85, zr - 0.75, zr - 0.1, '#dcdbd6'); H.box('plain', 1.54, 2.5, 8.72, 8.9, zr - 0.83, zr - 0.02, '#cfcdc7'); H.box('plain', 1.72, 2.32, 8.9, 9.08, zr - 0.65, zr - 0.2, '#3b3634'); H.box('plain', 1.54, 2.5, 9.08, 9.15, zr - 0.8, zr - 0.05, '#3b3634', true);

  // the garage, its door to the street, its roof lower in front than behind
  { const [g0, gb, gf, eb, gr, gz, ef] = C.garage, F = wall.f(g0, C.x0, gf), E = wall.l(gb, gf, g0); clap(F, ef); clap(E, ef); clap(wall.b(g0, C.x0, gb), eb); tri(g0, -1, [[gf, ef], [gz, gr - 0.08], [gb, eb], [gb, ef]]);
    const k = (gr - ef) / (gf - gz), kk = (gr - eb) / (gz - gb); slope(g0, C.x0 - 0.3, gf + 0.35, ef - k * 0.35, gz, gr, 1, 0.3, -1); slope(g0, C.x0 - 0.3, gb - 0.35, eb - kk * 0.35, gz, gr, -1, 0.3, -1);
    const u = F[1](-4.75); F[0].pane('plain', u, 2.86, 0.2, 3.02, 0.04, T); F[0].pane('plain', u, 2.5, 0.2, 2.84, 0.06, '#2a2c2e'); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const y = 0.72 + r * 0.53, c = u - 0.93 + i * 0.62; F[0].pane('plain', c, 0.5, y, y + 0.36, 0.068, '#36393b'); F[0].pane('plain', c, 0.44, y + 0.03, y + 0.33, 0.074, '#2a2c2e'); }
    sash(E, -3.55, FL + 0.75, 0.85, 1.45); sash(E, gz, 4.3, 0.75, 1.35); }

  // the white wing behind: boards and battens over a dark base, a flat roof with deep eaves, its stove pipe
  const [w0, w1, wb, we] = C.wing, wz = C.zb, by = -0.12, V = { s: wall.b(w0, w1, wb), w: wall.r(wb, wz, w1), e: wall.l(wb, wz, w0) };
  for (const [F] of Object.values(V)) { F.pane('plain', F.L / 2, F.L, by, we, 0, WING); F.pane('plain', F.L / 2, F.L, -3.5, by, -0.03, BASE); F.pane('plain', F.L / 2, F.L, by - 0.05, by + 0.03, 0.03, '#4b4d50'); const n = Math.round(F.L / 0.41); for (let i = 0; i <= n; i++) { const u = Math.min(F.L - 0.03, Math.max(0.03, F.L * i / n)); F.pane('plain', u, 0.05, by + 0.03, we, 0.022, '#f8f9f8'); for (const s of [-1, 1]) F.pane('plain', u + s * 0.032, 0.014, by + 0.03, we, 0.016, '#c3c7c8'); } }
  const pane = ([F, at], p, y0, y1, w, glass = '#4d5a62') => { const u = at(p); F.pane('plain', u, w + 0.2, y0 - 0.1, y1 + 0.1, 0.04, '#f8f9f8'); F.pane('plain', u, w + 0.28, y0 - 0.14, y0 - 0.08, 0.08, '#f8f9f8'); F.pane('plain', u, w + 0.05, y0 - 0.025, y1 + 0.025, 0.05, '#b7bbbd'); F.pane(hash(p, y0) > 0.45 ? 'lit' : 'glass', u, w, y0, y1, 0.06, glass); };
  const lamp = ([F, at], p, y) => { const u = at(p); F.pane('plain', u, 0.17, y, y + 0.4, 0.1, '#e2e4e4'); F.end(u - 0.085, y, y + 0.4, 0.1, '#c9cccc', -1); F.end(u + 0.085, y, y + 0.4, 0.1, '#c9cccc', 1); F.pane('lit', u, 0.1, y - 0.03, y, 0.09, '#d9d2bd'); };
  for (const [x, w] of [[1.95, 0.88], [1.0, 0.88], [0.13, 0.7]]) pane(V.s, x, FL + 0.95, FL + 2.45, w); pane(V.s, 0.95, 0.12, 0.92, 1.12, '#3b454b'); for (const x of [-3.0, -3.78]) pane(V.s, x, FL + 1.2, FL + 2.3, 0.66); pane(V.s, -3.85, 0.18, 0.85, 0.75, '#3b454b');
  { const [F, at] = V.s, u = at(-1.2); F.pane('plain', u, 1.2, -1.6, 1.26, 0.04, '#f8f9f8'); F.pane('plain', u, 0.96, -1.6, 1.08, 0.06, '#e6e8e7'); F.pane('plain', u, 0.99, -1.6, 1.095, 0.05, '#aeb3b4'); F.pane('plain', u - 0.38, 0.13, -0.02, 0.02, 0.1, '#55585a'); lamp(V.s, -0.42, 0.55); }
  pane(V.w, -10.55, FL + 1.1, FL + 2.05, 0.78); lamp(V.w, -8.6, FL + 1.35); lamp(V.w, -12.85, 0.6); { const [F, at] = V.w, u = at(-7.35); F.pane('plain', u, 1.2, FL - 0.1, FL + 2.2, 0.04, '#f8f9f8'); F.pane('plain', u, 0.98, FL - 0.08, FL + 2.08, 0.055, '#2c3033'); F.pane('lit', u, 0.8, FL + 0.12, FL + 1.98, 0.065, '#56636b'); }
  pane(V.e, -10.9, FL + 1.1, FL + 1.95, 0.72); H.box('plain', w0 - 0.42, w0 - 0.08, 0.05, 0.85, -8.35, -7.4, '#dcdcd4'); H.box('plain', w0 - 0.09, w0, 0.0, 0.08, -8.3, -7.45, '#8b8d8c', true); { const F = H.wall([w0 - 0.42, -7.4], [w0 - 0.42, -8.35]); for (let i = 0; i < 9; i++) F.pane('plain', 0.52, 0.66, 0.15 + i * 0.075, 0.18 + i * 0.075, 0.012, '#7c7f7e'); }
  { const oh = 0.62, x0 = w0 - 0.45, x1 = w1 + oh, z0 = wb - oh, y = we + 0.2, top = y; H.box('plain', x0, x1, we, y, z0, wz, '#f1f2f1', true); H.q('plain', [x0, y + 0.02, z0], [x1, y + 0.02, z0], [x1, y + 0.02, wz], [x0, y + 0.02, wz], '#7f8284', [0, 1, 0]);
    H.box('plain', x0, x1, y - 0.1, y + 0.05, z0 - 0.1, z0, '#dfe2e2', true); H.box('plain', x0 - 0.1, x0, y - 0.1, y + 0.05, z0, C.zb + 0.1, '#dfe2e2', true); H.box('plain', x1, x1 + 0.1, y - 0.1, y + 0.05, -10.3, wz, '#3c302b', true); H.box('plain', 0.42, 0.62, top - 0.1, top + 0.85, -9.6, -9.4, '#b4b8ba'); H.box('plain', 0.36, 0.68, top + 0.85, top + 1.12, -9.66, -9.34, '#8d9294', true); }

  // the deck in the corner, its black railing, the steps down beside the wing to two slates in gravel
  { const y = FL - 0.12, z0 = -10.2, x1 = C.x1 - 0.05, xs = w1 + 1.25, n = 8, run = 0.28; H.box('plain', w1, x1, y - 0.28, y - 0.03, z0, wz, T, true); H.box('plain', w1, x1 + 0.05, y - 0.03, y, z0 - 0.05, wz, '#b3aca4'); H.box('plain', x1 - 0.2, x1 - 0.06, -1.8, y - 0.28, z0 + 0.12, z0 + 0.26, '#a88a4c');
    const bar = (p, q, yp, yq, post = true) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / 0.12)), P = f => [p[0] + (q[0] - p[0]) * f, yp + (yq - yp) * f, p[1] + (q[1] - p[1]) * f], dx = (q[1] - p[1]) / L, dz = -(q[0] - p[0]) / L, up = ([X, Y, Z], h) => [X, Y + h, Z];
      for (const [h0, h1] of [[0.92, 0.98], [0.09, 0.13]]) H.q('plain', up(P(0), h0), up(P(1), h0), up(P(1), h1), up(P(0), h1), BLACK, [dx, 0, dz]); for (let i = 1; i < m; i++) { const [X, Y, Z] = P(i / m); H.box('plain', X - 0.01, X + 0.01, Y + 0.11, Y + 0.93, Z - 0.01, Z + 0.01, BLACK); } if (post) for (const f of [0, 1]) { const [X, Y, Z] = P(f); H.box('plain', X - 0.04, X + 0.04, Y - (f && yq < yp ? 0.2 : 0), Y + 1.04, Z - 0.04, Z + 0.04, BLACK); } };
    bar([x1 - 0.06, wz - 0.06], [x1 - 0.06, z0 + 0.06], y, y); bar([x1 - 0.06, z0 + 0.06], [xs, z0 + 0.06], y, y); const rise = (y + 0.72) / (n + 1); for (let i = 0; i < n; i++) { const Y = y - (i + 1) * rise, Z = z0 - (i + 1) * run; H.box('plain', w1, xs, -1.8, Y - 0.03, Z, Z + run, T); H.box('plain', w1, xs + 0.02, Y - 0.03, Y, Z - 0.03, Z + run, '#b3aca4'); }
    bar([xs - 0.04, z0], [xs - 0.04, z0 - n * run], y - rise * 0.4, y - rise * (n + 0.4)); const zs = z0 - n * run;
    H.box('plain', w1 - 0.1, xs + 0.5, -1.8, -0.74, zs - 1.7, zs, '#8f8b80'); for (const k of [0, 1]) H.box('plain', w1 + 0.15, xs + 0.1, -1.8, -0.7, zs - 0.82 - k * 0.78, zs - 0.1 - k * 0.78, '#535c64'); H.box('plain', w0 - 0.2, w1 + 0.1, -1.8, -0.93, wb - 0.75, wb, '#8f8b80'); }

  // in front: the drive to the garage, the walk to the door, the small spruce by it, the rhododendron under the low windows
  const to = o.to - 6.4; H.box('plain', -7.0, -3.1, 0.1, 0.63, -0.05, to + 0.6, '#4b4d50'); bush(H, -0.1, 0.35, sz + 1.0, 0.95, 1.35, '#4a6b30', 3); bush(H, 0.95, 0.35, sz + 1.1, 0.75, 1.1, '#567434', 5);
  for (let i = 0; i < 6; i++) bush(H, 3.35, 0.35 + i * 0.42, C.zf + 1.35, 0.78 * (1 - i / 6.6), 0.72, '#2f4f2b', i + 9);
  if (to > 3) H.box('plain', 1.65, 2.75, 0.2, 0.66, C.zf + 1.7, to, '#a5a29a');
}

export function house(K, o, place, signs = []) {
  if (o.own === 'cape') { cape(K, o, place); return; }
  const a = o.faces * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a), G = frame(place, -Math.cos(a), -Math.sin(a), nx, nz), H = tools(K, G), M = o.m[0], [x0, x1, z0, z1] = M.b, W = x1 - x0, D = z1 - z0, f = M.f, fl = o.fl || 2, seed = Math.round((place[0] + place[2]) * 10) / 10;
  let e = M.e, r = M.r; const run = (f === 'gf' ? W : f === 'gs' ? D : Math.min(W, D)) / 2;
  if (f !== 'flat' && f !== 'mans') { if (!o.lo && !o.gam) { if (fl > 1) e = Math.max(e, 5.5); const want = run * (f === 'hip' ? 0.5 : 0.72); if (r - e < want) e = Math.max(fl > 1 ? 5.5 : 3, r - want); r = Math.max(r, e + run * 0.42); } }   // (a Victorian's pitch, where the points under a tree said nearly flat)
  const rgb = '#' + o.rc.map(v => Math.round(Math.min(120, v * 0.62 + 18)).toString(16).padStart(2, '0')).join(''), sh = Math.min(o.tall ? 6 : 3.1, (e - FH) / fl), KIND = o.brickall ? 'brick' : o.wall || 'side'; o = o.d ? o : { ...o, d: [0.5, '#4a4038'], nd: 1 };
  const S = { f, fl, e, r, sh, seed, y: i => FH + i * sh, sill: Math.min(0.75, sh * 0.27), wh: Math.min(o.tall ? 2.5 : 1.6, sh * 0.58), t: '#efeee8', fnd: '#8b8880', kind: KIND, rail: '#e9e8e2', rc: rgb, shut: o.sh, old: o.old, ...Object.fromEntries(['c', 't', 'bc', 'fnd', 'pr', 'rail', 'wc', 'sa'].filter(k => o[k]).map(k => [k, 'c t bc wc sa'.includes(k) ? soft(o[k]) : o[k]])) }, at = u => x0 + u * W;
  // the main house: its foundation, its clapboards, corner boards and frieze
  const walls = [[[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]], [[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]]].map(([p, q]) => H.wall(p, q));   // front, left, back, right
  for (const F of walls) { if (o.shop && F === walls[0]) { F.pane(S.kind, F.L / 2, F.L, S.y(1) - 0.45, e, 0, S.c); F.pane('plain', F.L / 2, F.L, e - 0.3, e, 0.04, S.t); trimEnds(F, S.y(1) - 0.3, e, S); continue; } F.pane('brick', F.L / 2, F.L, -3, FH - 0.2, 0.02, S.fnd); F.pane(S.kind, F.L / 2, F.L, FH - 0.2, e, 0, S.c); if (o.c2) F.pane('shake', F.L / 2, F.L, S.y(1) - 0.15, e, 0.02, o.c2); trimEnds(F, FH - 0.2, e, S); F.pane('plain', F.L / 2, F.L, e - 0.3, e, 0.04, S.t); F.pane('plain', F.L / 2, F.L, FH - 0.28, FH - 0.12, 0.05, S.t); }
  const front = walls[0], U = u => W * (1 - u);   // (walls run from its right to its left: u from the left)
  if (o.brick) front.pane('brick', U((o.brick[0] + o.brick[1]) / 2), W * (o.brick[1] - o.brick[0]), FH - 0.2, S.y(1) - 0.1, 0.03, BRICK);
  (o.w || []).forEach((us, s) => { if (s < fl) for (const u of us) win(front, U(u), S.y(s) + S.sill, 0.9, S.wh, S); });
  const taken = (o.xg || []).filter(g => g[0] !== 'f');
  walls.slice(1).forEach((F, i) => { const side = 'lbr'[i], n = Math.max(1, Math.round((F.L - 1) / 3.4)), X = taken.find(g => g[0] === side); for (let s = 0; s < fl; s++) for (let k = 0; k < n; k++) { const u = F.L * (k + 0.5) / n + (hash(seed + k, s * 3 + i) - 0.5) * 0.7, fr = side === 'l' ? u / F.L : 1 - u / F.L; if (hash(seed + k * 5, s + i * 7) < 0.14 || (X && Math.abs(fr - X[1]) * F.L < X[2] / 2 + 0.5)) continue; win(F, u, S.y(s) + S.sill, 0.85, S.wh, S, i === 1 ? null : S.shut); } });
  // its roof
  if (o.gam) gambrel(H, x0, x1, z0, z1, e, r, f === 'gf' ? 'z' : 'x', S); else if (f === 'gf') gable(H, x0, x1, z0, z1, e, r, 'z', S); else if (f === 'gs') gable(H, x0, x1, z0, z1, e, r, 'x', S); else if (f === 'hip') hipped(H, x0, x1, z0, z1, e, r, S);
  else if (f === 'flat') { H.box('plain', x0 - 0.45, x1 + 0.45, e - 0.15, e + 0.35, z0 - 0.1, z1 + 0.45, S.t, true); H.q('roof', [x0, e + 0.37, z0], [x1, e + 0.37, z0], [x1, e + 0.37, z1], [x0, e + 0.37, z1], S.rc, [0, 1, 0]); }
  else { const o2 = 0.4, i = 0.95, y1 = Math.max(r - 0.6, e + 2.3), A = [[x0 - o2, z1 + o2], [x1 + o2, z1 + o2], [x1 + o2, z0 - o2], [x0 - o2, z0 - o2]], B = [[x0 + i, z1 - i], [x1 - i, z1 - i], [x1 - i, z0 + i], [x0 + i, z0 + i]], v = (p, y) => [p[0], y, p[1]];   // a mansard, slate, dormers in it
    H.box('plain', x0 - 0.5, x1 + 0.5, e - 0.2, e + 0.06, z0 - 0.5, z1 + 0.5, S.t, true); A.forEach((p, k) => { const n = (k + 1) % 4; H.q('roof', v(p, e + 0.06), v(A[n], e + 0.06), v(B[n], y1), v(B[k], y1), o.mc, [[0, 0.3, 1], [1, 0.3, 0], [0, 0.3, -1], [-1, 0.3, 0]][k]); });
    H.box('plain', x0 + i - 0.12, x1 - i + 0.12, y1 - 0.05, y1 + 0.16, z0 + i - 0.12, z1 - i + 0.12, S.t); hipped(H, x0 + i, x1 - i, z0 + i, z1 - i, y1 + 0.2, y1 + 0.75, S, 0.05);
    const dm = (T, L, us) => { for (const u of us) { const F = T.wall([L * u + 0.6, -0.1], [L * u - 0.6, -0.1]); T.box('plain', L * u - 0.6, L * u + 0.6, e + 0.3, y1 - 0.25, -1.1, -0.1, S.t); win(F, 0.6, e + 0.6, 0.75, Math.max(1, y1 - e - 1.25), S, null); T.box('plain', L * u - 0.75, L * u + 0.75, y1 - 0.3, y1 - 0.16, -1.1, 0.08, S.t); } };
    dm(tools(K, G.sub([x0, 0, z1], 0)), W, o.a || [0.3, 0.7]); dm(tools(K, G.sub([x1, 0, z1], Math.PI / 2)), D, [0.3, 0.7]); dm(tools(K, G.sub([x0, 0, z0], -Math.PI / 2)), D, [0.3, 0.7]); }
  if (f === 'gf') { for (const u of o.a || []) win(front, U(u), e + 0.3, (o.a.length > 1 ? 0.72 : 0.85), Math.min(1.35, (r - e) * (1 - Math.abs(u - 0.5) * 2.2) * 0.62), S, null); if (o.pent) { const p = z1 + 0.4; H.q('roof', [x0 - 0.4, e - 0.1, p], [x1 + 0.4, e - 0.1, p], [x1, e + 0.28, z1], [x0, e + 0.28, z1], S.rc, [0, 1, 0.6]); H.box('plain', x0 - 0.4, x1 + 0.4, e - 0.28, e - 0.1, z1, p, S.t, true); } win(walls[2], W / 2, e + 0.3, 0.8, Math.min(1.2, (r - e) * 0.5), S, null); }
  if (f === 'gs') for (const F of [walls[1], walls[3]]) if (r - e > 2) win(F, D / 2, e + 0.3, 0.8, Math.min(1.25, (r - e) * 0.5), S, null);
  // the doors, porches, bays, gables, dormers, turrets
  const sides = { f: [H, z1, 0], r: [null, 0, Math.PI / 2], l: [null, 0, -Math.PI / 2] }, side = k => k === 'f' ? tools(K, G.sub([x0, 0, z1], 0)) : k === 'r' ? tools(K, G.sub([x1, 0, z1], sides.r[2])) : tools(K, G.sub([x0, 0, z0], sides.l[2])), pos = (k, u) => k === 'f' ? u * W : k === 'r' ? u * D : (1 - u) * D, T = side('f');
  for (const k of o.shop || o.nd ? [] : ['d', 'd2', 'd3', 'd4']) if (o[k]) { const [u, col] = o[k], uu = U(Math.min(0.93, Math.max(0.07, u))), y1 = FH + 2.1; front.pane('plain', uu, 1.32, FH, y1 + 0.42, 0.05, S.t); front.pane('plain', uu, 0.95, FH + 0.03, y1, 0.08, col); front.pane('lit', uu, 0.6, FH + 1.05, y1 - 0.14, 0.095, '#59666e'); front.pane('glass', uu, 0.95, y1 + 0.08, y1 + 0.32, 0.075, '#59666e'); front.pane('gold', uu - 0.37, 0.06, FH + 0.95, FH + 1.03, 0.11, '#b99a4a'); }
  if (o.pd) for (const k of o.pd2 ? ['d', 'd2'] : ['d']) { const u = U(o[k][0]), y = FH + 2.52, c = soft(o.pdc || o.t || '#efeee8'); for (const s of [-1, 1]) front.pane('plain', u + s * 0.66, 0.2, FH - 0.1, y, 0.12, c); ledge(front, u, 1.75, y, y + 0.16, 0.24, c); if (o.pd > 1) { arch(front, u, 1.5, y + 0.16, c, 'plain', { wc: c }, 0.1, 0.5); } else { const P = (a, h, e) => front.P(u + a, y + h, e); H.t('plain', P(-0.88, 0.16, 0.2), P(0.88, 0.16, 0.2), P(0, 0.62, 0.2), c, front.o); for (const s of [-1, 1]) H.q('plain', P(s * 0.95, 0.16, 0), P(0, 0.68, 0), P(0, 0.68, 0.28), P(s * 0.95, 0.16, 0.28), c, [0, 1, 0]); } }   // its door's pilasters and pediment (2: a curved one)
  if (o.st) { const [a, b, c] = o.st, w = (b - a) * W, u = U((a + b) / 2); front.pane('plain', u, w, FH - 0.3, S.y(1) - 0.1, 0.06, c); for (const k of [-0.3, 0.3]) { front.pane('lit', u + k * w, w * 0.3, FH + 0.7, FH + 2, 0.08, '#59666e'); for (const j of [-1, 0, 1]) front.pane('plain', u + k * w + j * w * 0.075, 0.03, FH + 0.7, FH + 2, 0.09, c); } front.pane('plain', u, w * 0.2, FH, FH + 2, 0.08, soft('#46596e')); front.pane('lit', u, w * 0.13, FH + 0.9, FH + 1.85, 0.09, '#59666e'); ledge(front, u, w + 0.2, S.y(1) - 0.16, S.y(1), 0.2, c); }   // a corner store's wooden front, its door between two windows
  if (o.ph) (o.w || []).slice(0, o.ph).forEach((us, s) => { for (const u of us) { const y = S.y(s) + S.sill + S.wh + 0.17, P = (a, h, e) => front.P(U(u) + a, y + h, e); ledge(front, U(u), 1.3, y, y + 0.1, 0.17, S.t); H.t('plain', P(-0.62, 0.1, 0.12), P(0.62, 0.1, 0.12), P(0, 0.4, 0.12), S.t, front.o); } });   // (and its windows' own)
  if (o.qn) for (const F of walls) for (const s of [0, 1]) for (let y = FH; y < e - 0.4; y += 0.46) { const w = Math.round(y / 0.46) % 2 ? 0.52 : 0.34; F.pane('plain', s ? F.L - w / 2 : w / 2, w, y, y + 0.41, 0.06, soft(o.qn)); }
  if (o.bal) { const i = Math.min(W, D) * o.bal, y = e + (r - e) * Math.min(1, i / (Math.min(W, D) / 2)) - 0.1, C = [[x0 + i, z1 - i], [x1 - i, z1 - i], [x1 - i, z0 + i], [x0 + i, z0 + i]]; C.forEach((p, k) => { rail(H, C[(k + 1) % 4], p, y, S); H.box('plain', p[0] - 0.13, p[0] + 0.13, y - 0.2, y + 1.15, p[1] - 0.13, p[1] + 0.13, S.t); }); }   // a railing round the top of its roof
  let porched = false, sx = null;
  for (const [p, q, d, kind, st] of o.p || []) { const X0 = p * W, X1 = q * W;
    if (kind === 'h' || kind === 'n') { const X = (X0 + X1) / 2; if (kind === 'h') hood(T, Math.max(X0, X - 1.1), Math.min(X1, X + 1.1), d, S, FH + 2.6); else { T.box('plain', X - 0.8, X + 0.8, -1, FH, 0, d, STEP); steps(T, X, d, 1.4, true, S); } sx ??= x0 + X; }
    else { const s = st == null ? (kind === 'e' ? (o.d[0] >= p && o.d[0] <= q ? o.d[0] : null) : Math.min(q - 0.1, Math.max(p + 0.1, o.d[0]))) : st, X = s == null ? null : Math.min(X1 - 0.9, Math.max(X0 + 0.9, s * W)); porch(T, X0, X1, d, kind, X, S); if (X != null) sx = x0 + X; if (kind === 'e' && X != null) { const F = T.wall([X1, d], [X0, d]); F.pane('plain', X1 - X, 1.2, FH, FH + 2.25, 0.05, S.t); F.pane('plain', X1 - X, 0.9, FH + 0.02, FH + 2.08, 0.07, o.d[1]); F.pane('glass', X1 - X, 0.6, FH + 0.95, FH + 1.95, 0.085, '#59666e'); } porched = true; } }
  if (o.shop) { sx = 0; shopfront(front, 0, W, S.y(1) - 0.35, { sf: o.shop[0], sg: o.shop[1], name: o.shop[2], sc: '#35414a', k: o.shop[3] }, { K, signs, mark() {}, soft, hash, pt: G.pt, dir: G.dir }); } else if (o.nd) sx = x0 - 2;
  for (const [u, w] of o.gd || []) { front.pane('plain', U(u), w + 0.3, -0.1, 2.6, 0.04, S.t); front.pane('plain', U(u), w, -0.1, 2.4, 0.06, o.gdc || '#e9e7de'); for (const y of [0.5, 1.1, 1.7]) front.pane('plain', U(u), w, y, y + 0.04, 0.07, '#bdbab0'); }
  if (sx == null) { sx = at(Math.min(0.93, Math.max(0.07, o.d[0]))); steps(T, sx - x0, 0, 1.4, true, S); }
  for (const [u, w, n, first] of o.b || []) { const deep = !first && (o.p || []).some(p => 'oegkb'.includes(p[3]) && u > p[0] && u < p[1]); if (!deep || n > 1) bay(T, u * W, w, n, first, S); }
  for (const [k, u, w] of o.xg || []) if (f !== 'flat') cross(side(k), pos(k, u), w, (k === 'f' ? D : W) / 2, S);
  if (f !== 'flat' && f !== 'mans') for (const [k, u, w, type] of o.dm || []) { const along = k === 'f' ? f !== 'gf' : f !== 'gs'; if (along) dormer(side(k), pos(k, u), w, type, o.gam ? (r - e) * 0.66 / (run * 0.4) * 0.8 : (r - e) / run, run, S); }
  for (const [u, v, R, n] of o.tw || []) turret(H, at(u), z1 - v * D, R, n, S);
  // its ells
  for (const L of o.m.slice(1)) { const [a0, a1, b0, b1] = L.b, V = { ...S, e: L.e, r: L.r }, F4 = [[[a1, b1], [a0, b1]], [[a0, b1], [a0, b0]], [[a0, b0], [a1, b0]], [[a1, b0], [a1, b1]]].map(([p, q]) => H.wall(p, q));
    for (const F of F4) { F.pane('brick', F.L / 2, F.L, -3, 0.5, 0.02, S.fnd); F.pane(S.kind, F.L / 2, F.L, 0.5, L.e, 0, S.c); trimEnds(F, 0.5, L.e, S); if (F.L > 2.2) win(F, F.L / 2, 1.5, 0.85, Math.min(1.4, L.e - 2.1), S, null); }
    if (L.f === 'shed') H.box('roof', a0 - 0.25, a1 + 0.25, L.e, L.e + 0.18, b0 - 0.25, b1 + 0.25, S.rc); else gable(H, a0, a1, b0, b1, L.e, Math.max(L.r, L.e + 0.6), L.f === 'gf' ? 'z' : 'x', V, { oh: 0.3, end: 0.25 }); }
  // its chimneys: brick, a mortar cap, a clay flue
  const stack = (x, z, y0, y1, w = 0.42) => { H.box('brick', x - w, x + w, y0, y1 - 0.05, z - 0.38, z + 0.38, BRICK); H.box('brick', x - w - 0.07, x + w + 0.07, y1 - 0.28, y1 - 0.1, z - 0.45, z + 0.45, BRICK); H.box('plain', x - w - 0.03, x + w + 0.03, y1 - 0.1, y1, z - 0.41, z + 0.41, '#a39c90'); H.box('plain', x - 0.14, x + 0.14, y1, y1 + 0.3, z - 0.14, z + 0.14, '#b0714f'); H.box('plain', x - 0.105, x + 0.105, y1 + 0.2, y1 + 0.303, z - 0.105, z + 0.105, '#1c1816'); }, h1 = 0.35 + hash(seed) * 0.3;
  if (o.nc) ; else if (o.ch) for (const [u, v, k = 1, up = 1.05] of o.ch) stack(x0 + W * u, z1 - D * v, e - 0.5, r + up, 0.42 * k); else if (o.chx) stack(o.chx === 'l' ? x0 - 0.4 : x1 + 0.4, z1 - D * 0.5, -1, r + 0.9); else for (const u of o.ch2 ? [0.2, 0.8] : [h1]) stack(f === 'gf' ? (x0 + x1) / 2 : x0 + W * u, f === 'gf' ? z1 - D * Math.max(0.42, u) : (z0 + z1) / 2, r - 1.4, (f === 'mans' ? Math.max(r, e + 2.6) : r) + 1.05);
  // its garden: the walk to the sidewalk, a hedge or a white fence along it, shrubs by the wall
  if (o.shop) return; const edge = o.to - 6.4, deep = Math.max(0, ...(o.p || []).map(p => p[2])) + 1.2; if (edge > deep + 0.2 && !o.nd) H.box('plain', sx - 0.6, sx + 0.6, -0.3, 0.05, z1 + deep, z1 + edge + 0.6, '#a5a29a');
  if (edge > deep + 0.6 && (o.hedge || o.fence || o.arb)) for (const [p, q] of [[x0 - 1.2, sx - 0.95], [sx + 0.95, x1 + 1.2]]) { if (q - p < 0.7) continue; const z = z1 + edge;
    if (o.fence) { H.box('plain', p, q, 0.28, 0.36, z - 0.03, z + 0.01, '#f0efea'); H.box('plain', p, q, 0.78, 0.86, z - 0.03, z + 0.01, '#f0efea'); const n = Math.round((q - p) / 0.17); for (let i = 0; i < n; i++) { const x = p + (q - p) * (i + 0.5) / n; H.q('plain', [x - 0.045, 0.05, z + 0.02], [x + 0.045, 0.05, z + 0.02], [x + 0.045, 1, z + 0.02], [x - 0.045, 1, z + 0.02], '#f0efea', [0, 0, 1]); } for (const x of [p, q]) H.box('plain', x - 0.08, x + 0.08, -0.3, 1.2, z - 0.08, z + 0.08, '#f0efea'); }
    else if (o.arb) for (let x = p; x < q; x += 1.15) bush(H, x, -0.3, z, 0.55, 3.1 + hash(x) * 0.7, '#2c4a2c', x);
    else for (let x = p + 0.4; x < q; x += o.hedge > 1 ? 1.1 : 0.72) bush(H, x, -0.2, z, o.hedge > 1 ? 0.8 : 0.62, (o.hedge > 1 ? 1.15 : 1.05) + hash(x) * 0.14, o.hedge > 1 ? '#6c7f4e' : '#3d5e2b', x); }
  if (o.shrub || (!o.old && hash(seed, 4) > 0.45)) for (let x = x0 + 0.6; x < x1; x += 1.5) { if (Math.abs(x - sx) < 1.5 || hash(x, seed) < 0.25) continue; const u = (x - x0) / W, p = (o.p || []).find(p => u > p[0] - 0.05 && u < p[1] + 0.05 && 'oekgb23a'.includes(p[3])); bush(H, x, -0.25, z1 + (p ? p[2] : (o.b || []).some(b => !b[3] && Math.abs(b[0] - u) * W < b[1] / 2) ? 0.75 : 0) + 0.7, 0.55 + hash(x, 2) * 0.3, 0.8 + hash(x, 3) * 0.6, GREENS[Math.floor(hash(x, 5) * 4)], x); }
}

// Downtown: a whole outline raised, its walls sorted into fronts on this street and that, plain sides and party walls (o.w, each run going
// round with the outside on its right). Along a front, u runs from its left as you face it, 0 to 1.
const ledge = (F, u, w, y0, y1, out, col) => { F.pane('plain', u, w, y0, y1, out, col); const [a, b] = [u - w / 2, u + w / 2]; F.cap(a, b, y1, out, col, 1); F.cap(a, b, y0, out, col, -1); F.end(a, y0, y1, out, col, -1); F.end(b, y0, y1, out, col, 1); };
function arch(F, u, w, y, col, glass, S, rim = 0.16, k = 1) { const n = 8, fan = (R, e, m, c) => { for (let i = 0; i < n; i++) { const p = Math.PI * i / n, q = Math.PI * (i + 1) / n; F.t(m, F.P(u, y, e), F.P(u + Math.cos(p) * R, y + Math.sin(p) * R * k, e), F.P(u + Math.cos(q) * R, y + Math.sin(q) * R * k, e), c, F.o); } }; fan(w / 2 + rim, 0.05, 'plain', col); fan(w / 2, 0.065, glass, S.wc || '#5c6a74'); }
export function block(K, o, P, place, signs, mark = () => {}) {
  if (o.own) { const [a, b] = P.ax, L = Math.hypot(b[0] - a[0], b[1] - a[1]), rx = (b[0] - a[0]) / L, rz = (b[1] - a[1]) / L, G = frame([place[0] + a[0], place[1], place[2] + a[1]], rx, rz, -rz, rx); OWN[o.own](tools(K, G), { K, at: G.pt, span: L, signs, win, arch, ledge, hipped, soft, hash }); return; }
  const G = frame(place, 1, 0, 0, 1), H = tools(K, G), N = P.length, fl = o.fl, e = o.e, t = soft(o.t || '#e9e6dd'), kind = o.wall || 'brick', up = o.up || 0, shop = up + Math.min(4, fl > 1 ? (e - up) / fl * 1.22 : e - up - 0.7), sh = fl > 1 ? (e - 0.35 - shop) / (fl - 1) : 3, rgb = '#' + o.rc.map(v => Math.round(Math.min(150, v * 0.6 + 26)).toString(16).padStart(2, '0')).join('');
  const S = { f: 'flat', fl, e, r: e, sh, seed: P[0][0], y: i => i ? shop + (i - 1) * sh : 0.55, sill: Math.min(0.85, sh * 0.25), wh: Math.min(2.1, sh * 0.6), t, fnd: '#8b8880', kind, rail: '#e9e8e2', rc: rgb, c: soft(o.c), shut: o.sh }, F_ = P.map((p, i) => H.wall(p, P[(i + 1) % N]));
  for (const [what, ks] of o.w) {
    const Fs = ks.map(k => F_[k]), T = Fs.reduce((a, F) => a + F.L, 0), at = s => { for (const F of Fs) { if (s <= F.L + 1e-6 || F === Fs.at(-1)) return [F, s]; s -= F.L; } }, span = (a, b, fn) => { let s = 0; for (const F of Fs) { const p = Math.max(a, s), q = Math.min(b, s + F.L); if (q - p > 0.02) fn(F, (p + q) / 2 - s, q - p); s += F.L; } };
    const round = what === 'c' /* (a rounded corner) */, party = what === 'x' || round, front = !party && what !== 's', L0 = front ? (what === o.s ? { ...o.D, ...o.R?.[what] } : o.R?.[what] || o.R?.['*'] || { sp: 3.3, ar1: o.D?.ar1 }) : { sp: 3.4 }, segs = (T < 10 && L0.g2 || L0.g || [[0, 1, {}]]).map(([a, b, L]) => [T * (1 - b), T * (1 - a), { ...L0, ...L }]);
    for (const [a, b, L] of segs) { const col = L.c ? soft(L.c) : !front && !round && o.cs ? soft(o.cs) : S.c;
      span(a, b, (F, u, w) => { F.pane(!front && !round && o.cs ? 'brick' : kind, u, w, L.sf && w > 1 ? shop - 0.1 : -2.5, o.c3 ? S.y(fl - 1) - 0.1 : e, 0, col); if (o.c3) { F.pane('side', u, w, S.y(fl - 1) - 0.1, e, 0, soft(o.c3)); ledge(F, u, w, S.y(fl - 1) - 0.3, S.y(fl - 1) - 0.05, 0.16, t); } }); if (party) continue;
      let most = 0; span(a, b, (F, u, w) => { most = Math.max(most, w); }); if (L.gw) { const m = (a + b) / 2, [F, u] = at(m); F.pane(kind, u, b - a, -1.5, shop + 0.1, 0.02, col); gateway(up ? { ...F, P: (x, y, e) => F.P(x, y + up, e), pane: (k, x, w, y0, y1, e, c) => F.pane(k, x, w, y0 + up, y1 + up, e, c) } : F, u, b - a, { soft }); } else if (L.sf) span(a, b, (F, u, w) => w > 1 ? shopfront(F, u - w / 2, u + w / 2, shop, { ...L, up, ...(w === most ? {} : { name: null, hg: null, at: null, as: null, gl: null, kv: 0 }) }, { K, signs, mark, soft, hash, pt: G.pt, dir: G.dir }) : (F.pane('plain', u, w, -1.5, shop - 0.95, 0.05, '#6b7880'), ledge(F, u, w, shop - 0.8, shop, 0.14, soft(L.sg || L.sf)))); }
    if (round) { span(0, T, (F, u, w) => { ledge(F, u, w, e - 0.5, e + 0.2, 0.12, soft(o.cn[0])); ledge(F, u, w + 0.25, e - 0.05, e + 0.28, o.cn[1], soft(o.cn[0])); if (o.bands) for (let s = 1; s < fl; s++) F.pane('plain', u, w, S.y(s) - 0.12, S.y(s) + 0.1, 0.05, soft(o.bands)); }); }
    if (o.mural && ks.includes(o.mural[0])) { const F = F_[o.mural[0]], [, u, w, y0, y1] = o.mural, q = (x, y) => G.pt(F.P(x, y, 0.03)); signs.push({ draw: 'flower', w: w, h: y1 - y0, c: [q(u + w, y0), q(u, y0), q(u, y1), q(u + w, y1)] }); }
    if (party) continue;
    for (const [a, b, q] of segs) if (q.mz) { const y0 = S.y(1) + 0.3, y1 = S.y(2) - 0.35, m = Math.max(1, Math.round((b - a) / 1.6)); span(a, b, (F, u, w) => { F.pane('plain', u, w - 0.5, y0 - 0.1, y1 + 0.1, 0.05, t); F.pane('lit', u, w - 0.7, y0, y1, 0.065, '#7f8c90'); for (let i = 0; i <= m; i++) F.pane('plain', u - w / 2 + 0.35 + (w - 0.7) * i / m, 0.09, y0, y1, 0.08, i % 3 ? '#4b4f52' : t); }); }
    if (L0.ln) span(0, T, (F, u, w) => ledge(F, u, w - 0.4, S.y(2) - 0.05, S.y(2) + 0.13, 0.08, soft(L0.ln)));
    if (L0.bl) { const [F, u] = at(T * (1 - L0.bl)), y = S.y(1) + 0.55, q = (e, h) => F.P(u, y + h, e); H.q('plain', q(0.25, 0), q(1.35, 0), q(1.35, 1.35), q(0.25, 1.35), '#f1f0ec', [F.P(1, 0, 0)[0] - F.P(0, 0, 0)[0], 0, F.P(1, 0, 0)[2] - F.P(0, 0, 0)[2]]); F.end(u, y + 1.35, y + 1.42, 1.5, '#2b2c2e', 1); }
    const L = L0, n = L.n ?? Math.max(0, Math.round(T / L.sp)), ww = Math.min(L.ww || 1.05, T / Math.max(1, n) - 0.5), low = segs.some(s => s[2].sf), doors = [L.d, L.d2].filter(Boolean).map(([u, c]) => [T * (1 - u), c]), bays = L.by || [];
    if (n && ww > 0.45 && T > 1.6) for (let s = low ? 1 : 0; s < fl; s++) for (let i = 0; i < n; i++) {
      const p = T * (i + 0.5) / n, [F, u0] = at(p), u = F.L > ww + 0.3 ? Math.min(F.L - ww / 2 - 0.12, Math.max(ww / 2 + 0.12, u0)) : F.L / 2; if (!s && doors.some(d => Math.abs(d[0] - p) < 0.9 + ww / 2) || bays.some(b => s >= b[2] && s < b[2] + b[3] && Math.abs(T * (1 - b[0]) - p) < b[1] / 2 + ww / 2) || s === 1 && segs.some(([a, b, q]) => (q.gw || q.mz) && Math.abs((a + b) / 2 - p) < (b - a) / 2 + ww / 2) || (L.tb && Math.abs(T * (1 - L.tb[0]) - p) < L.tb[1] / 2 + 0.4)) continue;
      const hi = Math.min(!s ? shop - 1.5 : L.wh || S.wh, 2.7), y = S.y(s) + (s ? S.sill : 0.55), h = s === fl - 1 && fl > 2 && !L.wh ? hi * 0.86 : hi, round = s === 0 && L.ar1 || L.arf?.includes(s); if (ww > 1.5) { F.pane('plain', u, ww + 0.24, y - 0.12, y + h + 0.12, 0.045, t); F.pane(hash(u, y + s) > 0.6 ? 'lit' : 'glass', u, ww, y, y + h, 0.06, '#5c6a74'); for (let k = 1; k < Math.round(ww / 0.8); k++) F.pane('plain', u - ww / 2 + ww * k / Math.round(ww / 0.8), 0.07, y, y + h, 0.075, t); }
      else { win(F, u, y, ww, h, S, s ? S.shut : null); if (kind === 'brick') { F.pane('plain', u, ww + 0.5, y + h + 0.16, y + h + 0.34, 0.05, t); } if (round) arch(F, u, ww, y + h, t, 'glass', S, 0.16, L.ark || 1); } }
    for (const [p, c] of doors) { const [F, u0] = at(p), u = Math.min(F.L - 0.7, Math.max(0.7, u0)); if (low) { F.pane('plain', u, 1.2, -0.3, 2.6, 0.1, t); F.pane('plain', u, 0.95, 0, 2.4, 0.115, c); F.pane('lit', u, 0.6, 1.3, 2.2, 0.13, '#59666e'); continue; } F.pane('plain', u, 1.5, -0.3, 2.75, 0.06, t); F.pane('plain', u, 1, 0.3, 2.4, 0.085, c); F.pane('lit', u, 0.6, 1.4, 2.2, 0.1, '#59666e'); if (L.dar) arch(F, u, 1.1, 2.7, t, 'lit', S); else F.pane('glass', u, 1, 2.44, 2.68, 0.09, '#59666e'); ledge(F, u, 1.7, -0.6, 0.15, 0.7, STEP); ledge(F, u, 1.7, -0.6, -0.02, 1.05, '#b4b1a8'); }
    const cn = o.cn; if (cn && T > 1) span(0, T, (F, u, w) => { ledge(F, u, w, e - 0.5, e + 0.2, 0.12, soft(cn[0])); ledge(F, u, w + cn[1], e - 0.05, e + 0.28, cn[1], soft(cn[0])); if (cn[2]) for (let x = 0.4; x < w; x += 0.8) ledge(F, u - w / 2 + x, 0.16, e - 0.5, e - 0.05, cn[1] * 0.75, soft(cn[0])); });
    if (o.bands) for (let s = 1; s < fl; s++) span(0, T, (F, u, w) => F.pane('plain', u, w, S.y(s) - 0.12, S.y(s) + 0.1, 0.05, soft(o.bands)));
    if (o.q && front) for (const [u, F] of [[0.22, Fs[0]], [Fs.at(-1).L - 0.22, Fs.at(-1)]]) for (let y = shop; y < e - 0.7; y += 0.62) F.pane('plain', u, 0.44, y, y + 0.36, 0.04, soft(o.q));
    if (L.fin) for (let i = 0; i <= L.fin[0]; i++) { const [F, u] = at(T * i / L.fin[0]), x = Math.min(F.L - 0.45, Math.max(0.45, u)), c = soft(L.fin[1]); for (const [w, k, z] of [[0.9, 0.5, 0.14], [0.62, 1.0, 0.2], [0.3, 1.55, 0.26]]) ledge(F, x, w, shop, e + k, z, c); }   // (concrete piers, standing up past the roof in steps)
    if (L.pi && T > 10) for (let i = 0; i <= 4; i++) { const [F, u] = at(T * i / 4); F.pane('brick', Math.min(F.L - 0.4, Math.max(0.4, u)), 0.8, -1, e - 0.1, 0.16, soft(L.pi)); }
    if (L.pb) for (let i = 0; i <= n; i++) { const [F, u] = at(T * i / n); ledge(F, Math.min(F.L - 0.45, Math.max(0.45, u)), 0.9, S.y(2) + 0.13, e - 0.5, 0.14, S.c); F.pane('brick', Math.min(F.L - 0.45, Math.max(0.45, u)), 0.9, S.y(2) + 0.13, e - 0.5, 0.145, S.c); }
    if (L.pil) for (let i = 0; i <= n; i++) { const [F, u] = at(T * i / n); F.pane('plain', Math.min(F.L - 0.2, Math.max(0.2, u)), 0.4, shop, e - 0.4, 0.09, soft(L.pil)); }
    if (L.col) for (const u of [0.3, 0.42, 0.58, 0.7]) { const [F, x] = at(T * (1 - u)), q = F.P(x, 0, 0.55); K.turn('plain', q[0] + place[0], q[2] + place[2], [[0.42, place[1] + 0.6], [0.36, place[1] + e - 1.2], [0.5, place[1] + e - 0.9]], 12, soft(L.col)); if (u === 0.3) { const [g, y] = at(T / 2); ledge(g, y, T * 0.56, e - 0.95, e - 0.3, 1.05, soft(L.col)); ledge(g, y, T * 0.56, -0.6, 0.6, 1.4, '#b3aea2'); } }
    if (L.arc) { for (const F of Fs) for (let m = Math.floor(F.L / 4.8) || +(F.L > 4), i = 0; i < m; i++) { const u = F.L * (i + 0.5) / m; F.pane('plain', u, 3.9, -0.5, 2.6, 0.05, soft(L.arc)); F.pane('glass', u, 3.4, -0.3, 2.6, 0.07, '#4c5860'); arch(F, u, 3.4, 2.6, soft(L.arc), 'glass', { wc: '#4c5860' }, 0.25); } }
    const local = p => { const [F, u] = at(p), q = G.pt(F.P(u, 0, 0)), n = F.o, d = [F.P(1, 0, 0)[0] - F.P(0, 0, 0)[0], F.P(1, 0, 0)[2] - F.P(0, 0, 0)[2]]; return frame(q, -d[0], -d[1], n[0], n[2]); };
    for (const [u, w, k, first, c] of bays) bay(tools(K, local(T * (1 - u))), 0, w, k, first, { ...S, bc: soft(c || '#eceae2'), sill: 0.5, wh: Math.min(2.2, sh * 0.62) });
    if (L.pd) { const f = tools(K, local(T / 2)), w = T / 2 + 0.3, c = L.pc ? soft(L.pc) : S.c, k = L.pc ? 'side' : kind, y = e + 0.28, D = 14; f.t(k, [-w, y, 0.05], [w, y, 0.05], [0, y + L.pd, 0.05], c, [0, 0, 1]); f.t(k, [-w, y, -D], [w, y, -D], [0, y + L.pd, -D], c, [0, 0, -1]); for (const s of [-1, 1]) { f.q('roof', [s * w, y, 0.4], [0, y + L.pd, 0.4], [0, y + L.pd, -D], [s * w, y, -D], S.rc, [s, 1.4, 0]); f.q('plain', [s * w, y - 0.1, 0.42], [0, y + L.pd - 0.1, 0.42], [0, y + L.pd + 0.22, 0.42], [s * w, y + 0.22, 0.42], t, [0, 0, 1]); } if (L.pd > 3) { const A = f.wall([1.5, 0.05], [-1.5, 0.05]); arch(A, 1.5, 1.3, y + L.pd * 0.32, t, 'glass', S); } }
    if (L.tb) { const f = tools(K, local(T * (1 - L.tb[0]))), w = L.tb[1] / 2, top = L.tb[2]; for (const [a, b] of [[[w, 1], [-w, 1]], [[-w, 1], [-w, -3.4]], [[-w, -3.4], [w, -3.4]], [[w, -3.4], [w, 1]]]) { const F = f.wall(a, b); F.pane(kind, F.L / 2, F.L, -1, top - 3, 0, S.c); F.pane('plain', F.L / 2, F.L, top - 3.3, top - 2.9, 0.08, t); for (const y of [4.2, 7.4, 10.6]) if (y < top - 4.6) for (const s of [-0.7, 0.7]) win(F, F.L / 2 + s, y, 0.75, 1.9, S, null); } f.box('plain', -w - 0.4, w + 0.4, top - 3, top - 2.75, -3.8, 1.4, t, true);
      const W2 = w - 0.9; for (const [a, b, c, d, n] of [[[-w, 1], [w, 1], [W2, 0.1], [-W2, 0.1], [0, 0.4, 1]], [[w, -3.4], [-w, -3.4], [-W2, -2.5], [W2, -2.5], [0, 0.4, -1]], [[w, 1], [w, -3.4], [W2, -2.5], [W2, 0.1], [1, 0.4, 0]], [[-w, -3.4], [-w, 1], [-W2, 0.1], [-W2, -2.5], [-1, 0.4, 0]]]) f.q('roof', [a[0], top - 2.75, a[1]], [b[0], top - 2.75, b[1]], [c[0], top, c[1]], [d[0], top, d[1]], soft(o.mans?.[0] || '#77777a'), n); f.box('plain', -W2 - 0.15, W2 + 0.15, top, top + 0.15, -2.65, 0.25, t); porch(f, -1.7, 1.7, 2.6, 'b', 0, { ...S, y: i => 3.6 * i }); }
    if (o.mans && what !== 'x') { const [mc, mh, inn] = o.mans, k = Math.max(1, Math.round(T / 3.6)); if (inn < 3 && T > 3.5) for (let i = 0; i < k; i++) { const f = tools(K, local(T * (i + 0.5) / k)), h = Math.min(1.7, mh - 1.3); f.box('plain', -0.72, 0.72, e + 0.5, e + 1.1 + h, -inn - 0.2, -0.12, t); const A = f.wall([0.72, -0.12], [-0.72, -0.12]); win(A, 0.72, e + 0.8, 0.85, h - 0.2, S, null); f.box('plain', -0.9, 0.9, e + 1.05 + h, e + 1.2 + h, -inn - 0.2, 0.08, t); } }
  }
  // its roof: flat, or a mansard's slopes round a flat top
  const cap = (R, y, col) => { for (const T of THREE.ShapeUtils.triangulateShape(R.map(p => new THREE.Vector2(p[0], p[1])), [])) H.t('roof', ...T.map(i => [R[i][0], y, R[i][1]]), col, [0, 1, 0]); };
  if (o.mans) { const [mc, mh, inn] = o.mans, col = soft(mc), I = P.map((p, i) => { const a = F_[(i + N - 1) % N].o, b = F_[i].o, k = 1 + a[0] * b[0] + a[2] * b[2], s = inn / Math.max(0.35, k); return [p[0] - (a[0] + b[0]) * s, p[1] - (a[2] + b[2]) * s]; });
    P.forEach((p, i) => { const j = (i + 1) % N, n = F_[i].o; H.q('roof', [p[0], e + 0.2, p[1]], [P[j][0], e + 0.2, P[j][1]], [I[j][0], e + mh, I[j][1]], [I[i][0], e + mh, I[i][1]], col, [n[0], inn / mh, n[2]]); }); cap(I, e + mh, rgb); }
  else cap(P, e + 0.06, rgb);
}

function poles(K, list) {   // the street's wooden poles, their crossarms and transformers, the wires sagging between them
  const at = list.map(([x, y, z], i) => { const a = list[Math.min(i + 1, list.length - 1)], b = list[Math.max(i - 1, 0)], L = Math.hypot(a[0] - b[0], a[2] - b[2]) || 1; return { p: [x, y, z], d: [(a[0] - b[0]) / L, (a[2] - b[2]) / L] }; });
  const spots = [[1.05, 10.1], [0.35, 10.1], [-0.35, 10.1], [-1.05, 10.1], [0.16, 7.6], [0.16, 6.9]], hang = ({ p, d }, [s, y]) => [p[0] - d[1] * s, p[1] + y, p[2] + d[0] * s];
  at.forEach((o, i) => { const { p } = o; K.rod([p[0], p[1] - 1, p[2]], [p[0], p[1] + 10.8, p[2]], 0.17, 0.11, '#85725f', 7); K.rod(hang(o, [-1.2, 9.95]), hang(o, [1.2, 9.95]), 0.06, 0.06, '#8b7763', 4); for (const s of spots.slice(0, 4)) { const h = hang(o, s); K.rod([h[0], h[1] - 0.12, h[2]], h, 0.05, 0.03, '#8d9296', 5); }
    if (i % 3 === 1) { const h = hang(o, [0.42, 8.2]); K.rod(h, [h[0], h[1] + 0.95, h[2]], 0.27, 0.27, '#8f9599', 10); }
    if (i) for (const s of spots) { const a = hang(at[i - 1], s), b = hang(o, s), sag = s[1] > 9 ? 0.5 : 0.75; let q = a; for (let k = 1; k <= 6; k++) { const f = k / 6, c = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - sag * 4 * f * (1 - f), a[2] + (b[2] - a[2]) * f]; K.rod(q, c, s[1] > 9 ? 0.014 : 0.03, s[1] > 9 ? 0.014 : 0.03, '#1d1f21', 3); q = c; } } });
}

export function makeHouses({ wx, wz, data }) {
  const group = new THREE.Group(); group.name = "Lincoln Avenue's houses"; const mats = []; let dark = 0;
  // each kind of surface: how much it glows by day and by night, and its own pattern, fading out before it's too fine to see
  const M = (night, glow, code = '', day = 0.05) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xffffff });
    m.onBeforeCompile = sh => { sh.vertexShader = 'varying vec3 vHs;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vHs = position;');
      sh.fragmentShader = 'varying vec3 vHs;\nfloat hh(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }\nfloat hn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + 1.0), f.x), f.y); }\n' + sh.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>\n  { vec3 p = vHs; float al = p.x * 0.8 + p.z * 0.6; ${code} }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;'); };
    m.customProgramCacheKey = () => 'pmhouse' + code; m.userData = { day, night, glow: new THREE.Color(glow) }; mats.push(m); return m; };
  const rows = (h, dk) => `float r = p.y / ${h}, w = fwidth(r), fr = fract(r); diffuseColor.rgb *= mix(1.0 - ${dk} * smoothstep(0.76, 0.98, fr), 1.0 - ${dk} * 0.13, smoothstep(0.3, 0.8, w));`;
  const P = { plain: M(0.1, 0xffe8c8, '', 0.16), gold: M(0.4, 0xffe0a0), glass: M(0.02, 0xffffff, 'diffuseColor.rgb *= 0.75 + 0.5 * hn(vec2(al, p.y) * 0.9);'), lit: M(2.6, 0xffc77a, 'diffuseColor.rgb *= 0.75 + 0.5 * hn(vec2(al, p.y) * 0.9);'),
    side: M(0.1, 0xffe8c8, rows('0.125', '0.42') + ' diffuseColor.rgb *= 0.95 + 0.1 * hn(vec2(al * 1.5, p.y * 3.0));', 0.17), shake: M(0.1, 0xffe8c8, 'float r = p.y / 0.16; float c = hh(vec2(floor(al / 0.17), floor(r))); float w = fwidth(r); ' + 'diffuseColor.rgb *= mix((0.86 + 0.24 * c) * (1.0 - 0.4 * smoothstep(0.8, 1.0, fract(r))), 0.95, smoothstep(0.3, 0.8, w));'),
    brick: M(0.08, 0xffe8c8, 'float r = p.y / 0.075, w = fwidth(r), k = fract(al / 0.21 + 0.5 * floor(r)); float j = max(step(0.86, fract(r)), step(0.94, k)); diffuseColor.rgb *= mix(mix(0.85 + 0.3 * hh(vec2(floor(al / 0.21 + 0.5 * floor(r)), floor(r))), 1.25, j), 1.03, smoothstep(0.3, 0.9, w));'),
    lattice: M(0.06, 0xffe8c8, 'float w = fwidth(p.y / 0.13), a = abs(fract((al + p.y) / 0.13) - 0.5), b = abs(fract((al - p.y) / 0.13) - 0.5); diffuseColor.rgb *= mix(max(step(0.3, a), step(0.3, b)) * 0.75 + 0.25, 0.72, smoothstep(0.2, 0.6, w));'),
    roof: M(0.03, 0xffffff, 'float r = p.y / 0.095, w = fwidth(r); float c = hh(vec2(floor(al / 0.3 + 0.37 * floor(r)), floor(r))); diffuseColor.rgb *= mix(0.78 + 0.4 * c, 0.97, smoothstep(0.35, 1.0, w)) * (0.9 + 0.2 * hn(vec2(al, p.y) * 0.35));'),
    leaf: M(0.03, 0xffffff, 'vec2 u = vec2(al * 1.0 + p.y * 0.7, p.y * 1.0 + p.x * 0.6 - p.z * 0.8); float w = fwidth(u.x * 14.0), k = hn(u * 14.0) * 0.6 + hn(vec2(p.x - p.z, p.y * 1.3) * 31.0) * 0.4; diffuseColor.rgb *= mix(0.3 + 1.5 * smoothstep(0.2, 0.85, k), 1.0, smoothstep(0.6, 2.0, w));') };
  Object.assign(P, { pave: M(0.03, 0xffe8c8, 'vec2 q = p.xz / 0.21, c = floor(q); bool o = mod(c.x + c.y, 2.0) > 0.5; vec2 f = fract(q); float s = o ? f.x : f.y, w = fwidth(q.x) + fwidth(q.y), k = hh(c + floor(s * 2.0) * 7.0); diffuseColor.rgb *= mix((0.8 + 0.36 * k) * (1.0 - 0.3 * step(0.86, fract(s * 2.0))), 0.95, smoothstep(0.3, 1.0, w)) * (0.9 + 0.2 * hn(p.xz * 0.7));'),   // (bricks laid in pairs, this way and that)
    earth: M(0.02, 0xffffff, 'float w = fwidth(p.x) + fwidth(p.z); diffuseColor.rgb *= mix(0.74 + 0.5 * hn(p.xz * 22.0), 1.0, smoothstep(0.03, 0.12, w)) * (0.86 + 0.28 * hn(p.xz * 0.9));') });
  P.bloom = M(0.1, 0xffe8c8, '', 0.16); P.bloom.userData.summer = true;   // (flowers, garden rows, a fountain's jets: put away for the snow, snow3d.js)
  P.sheen = M(0, 0xffffff, '', 0.1); Object.assign(P.sheen, { transparent: true, opacity: 0.13, depthWrite: false });   // (the glass over a shop window)
  const white = new THREE.Color(1, 1, 1), light = () => { for (const m of mats) { const { day, night, glow } = m.userData; m.emissive.copy(white).lerp(glow, dark); m.emissiveIntensity = day + (night - day) * dark; } }; light();
  const mid = data.houses[Math.floor(data.houses.length / 2)].at, C = [wx(mid[0]), wz(mid[1])]; group.position.set(C[0], 0, C[1]);
  const L = data.houses.map(o => ({ o, x: wx(o.at[0]) - C[0], z: wz(o.at[1]) - C[1] })).sort((a, b) => a.x - b.x), near = (x, z) => L.reduce((m, h) => { const d = Math.hypot(h.x - x, h.z - z); return d < m[0] ? [d, h.o.g] : m; }, [1e9, 0])[1], todo = [];
  let acc = null, held = 0; const signs = [], marks = {}, B = (data.blocks || []).map(o => ({ o, P: o.p.map(p => [wx(p[0]) - C[0], wz(p[1]) - C[1]]) })); for (let i = 0; i < B.length; i += 3) todo.push(K => { for (const { o, P: Q } of B.slice(i, i + 3)) { const [x, z] = Q[0]; block(K, o, Object.assign(Q.map(p => [p[0] - x, p[1] - z]), { ax: o.ax?.map(p => [wx(p[0]) - C[0] - x, wz(p[1]) - C[1] - z]) }), [x, o.g, z], signs, (n, m) => { const at = ([x, y, z]) => [x + C[0], y, z + C[1]]; marks[n] = { out: m.out, seat: at(m.seat), see: m.see.map(s => s.map(at)) }; }); } });
  for (let i = 0; i < L.length; i += 6) todo.push(K => { for (const { o, x, z } of L.slice(i, i + 6)) house(K, o, [x, o.g, z], signs); }); todo.push(K => poles(K, data.poles.map(p => { const x = wx(p[0]) - C[0], z = wz(p[1]) - C[1]; return [x, near(x, z), z]; })));
  todo.push(() => { const m = paintSigns(signs, m => { mats.push(m); light(); }); if (m) group.add(m); });
  return { group, mats, marks, add(fn) { todo.push(K => fn(K, { C, tools, frame, win, gable, hipped, trimEnds, bush, soft, hash })); }, night(k) { dark = Math.min(1, Math.max(0, k)); light(); },
    // built six at a time, a frame each
    update(cam) { if (!todo.length || Math.hypot(C[0] - cam.x, cam.y, C[1] - cam.z) > 30000) return; const K = acc ??= kit(); todo.shift()(K); if (++held < 4 && todo.length) return; const ms = K.meshes(P); if (ms.length) group.add(...ms); acc = null; held = 0; } };   // (four frames' to a set of meshes)
}
