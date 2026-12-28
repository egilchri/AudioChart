// The shops along downtown Portsmouth's streets (v1380, asked: "We need to iterate on the quality of items along the way,
// especially the shops"): a doorway set back from the street, windows you see into, the shop's name over it, its hanging
// sign; and Kaffee Vonsolln's own front, with the girl painted on the boards by its door. Drawn from looking at photographs;
// nothing of theirs is in here. Used by portsmouthhouses3d.js.
import * as THREE from 'three';

const dim = c => '#' + new THREE.Color(c).multiplyScalar(0.72).getHexString();
const GOODS = ['#7d4238', '#3f5a6c', '#a88f55', '#566b50', '#b9b3a4', '#5d4c62', '#94643f', '#33434c'];
// a front from u = a to b along a wall; v is metres from its left end as you face it, e metres out from the wall
function pen(F, a, b, X) {
  const w = b - a, P = (v, y, e) => F.P(b - v, y, e), side = F.P(0, 0, 0).map((p, i) => F.P(1, 0, 0)[i] - p), left = side, right = side.map(v => -v);
  const p = { w, P, pane: (k, v0, v1, y0, y1, e, c) => F.pane(k, b - (v0 + v1) / 2, v1 - v0, y0, y1, e, c), q: (k, A, B, C, D, c, n) => F.q(k, A, B, C, D, c, n),
    end: (k, v, y0, y1, e0, e1, c, s) => F.q(k, P(v, y0, e0), P(v, y0, e1), P(v, y1, e1), P(v, y1, e0), c, s > 0 ? right : left),
    flat: (k, v0, v1, y, e0, e1, c, up) => F.q(k, P(v0, y, e0), P(v1, y, e0), P(v1, y, e1), P(v0, y, e1), c, [0, up, 0]),
    box(k, v0, v1, y0, y1, e0, e1, c, under) { p.pane(k, v0, v1, y0, y1, e1, c); p.end(k, v0, y0, y1, e0, e1, c, -1); p.end(k, v1, y0, y1, e0, e1, c, 1); p.flat(k, v0, v1, y1, e0, e1, c, 1); if (under) p.flat(k, v0, v1, y0, e0, e1, c, -1); },
    rod: (A, B, r, c, n = 5) => X.K.rod(X.pt(P(...A)), X.pt(P(...B)), r, r, c, n),
    // something painted: its four corners, from the bottom left as you look at it
    paint: (o, A, B, C, D) => X.signs.push({ ...o, c: [A, B, C, D].map(q => X.pt(P(...q))) }),
    face: (o, v, y, e, W, H) => p.paint({ ...o, w: W, h: H }, [v - W / 2, y - H / 2, e], [v + W / 2, y - H / 2, e], [v + W / 2, y + H / 2, e], [v - W / 2, y + H / 2, e]) };
  return p;
}
// what you see through the glass: a lit room a step deep, its shelves or its counter and lamps
function room(p, v0, v1, y0, y1, d, kind, X, seed) {
  const h = (a, b) => X.hash(seed + a, b), wall = ['#8a7258', '#7d7a70', '#6f6a62', '#8f7a5c'][Math.floor(h(1, 2) * 4)], w = v1 - v0;
  p.pane('lit', v0, v1, y0 - 0.5, y1, -d, wall); p.end('plain', v0, y0 - 0.5, y1, -d, 0, '#5a4d40', 1); p.end('plain', v1, y0 - 0.5, y1, -d, 0, '#5a4d40', -1); p.flat('plain', v0, v1, y0 - 0.02, -d, 0, '#6a5340', 1); p.flat('plain', v0, v1, y1, -d, 0, '#3a3531', -1);
  if (kind === 'f') { p.box('plain', v0 + 0.1, v1 - 0.1, y0, y0 + 0.5, -d + 0.05, -d + 0.45, '#4a3426'); for (let v = v0 + 0.4, i = 0; v < v1 - 0.3; v += 0.95, i++) { p.box('lit', v - 0.11, v + 0.11, y1 - 0.85, y1 - 0.62, -d * 0.55 - 0.1, -d * 0.55 + 0.1, '#e9b650', true); p.box('plain', v - 0.012, v + 0.012, y1 - 0.62, y1, -d * 0.55 - 0.01, -d * 0.55 + 0.01, '#1f1d1b'); if (i % 2) p.box('plain', v - 0.2, v, y0 + 0.5, y0 + 0.72, -d + 0.12, -d + 0.35, GOODS[Math.floor(h(v, 5) * 8)]); } return; }
  for (const [y, k] of [[y0 + 0.62, 3], [y0 + 1.2, 7]]) { if (y > y1 - 0.5) continue; p.box('plain', v0 + 0.08, v1 - 0.08, y - 0.04, y, -d, -d + 0.26, '#a2947c'); for (let v = v0 + 0.2; v < v1 - 0.25; ) { const g = 0.14 + h(v, k) * 0.2; if (h(v, k + 1) > 0.25) p.box('plain', v, v + g, y, y + 0.14 + h(v, k + 2) * 0.24, -d + 0.04, -d + 0.2, GOODS[Math.floor(h(v, k + 3) * 8)]); v += g + 0.08; } }
  const n = Math.max(1, Math.round(w / 0.9)); for (let i = 0; i < n; i++) { const v = v0 + w * (i + 0.5) / n, H = 0.16 + h(i, 11) * 0.3; p.box('plain', v - 0.2, v + 0.2, y0, y0 + H, -0.55, -0.2, '#a39c8d'); p.box('plain', v - 0.11, v + 0.11, y0 + H, y0 + H + 0.16 + h(i, 13) * 0.24, -0.47, -0.28, GOODS[Math.floor(h(i, 14) * 8)]); }
}
function door(p, v0, v1, y1, e, frame, leaf) {   // a glazed door in its frame, a light over it
  const m = (v0 + v1) / 2; p.pane('plain', v0, v1, -0.4, y1, e, frame); p.pane('plain', m - 0.48, m + 0.48, 0.02, 2.2, e + 0.03, leaf); p.pane('lit', m - 0.34, m + 0.34, 0.5, 2.05, e + 0.045, '#75695a'); if (y1 > 2.55) p.pane('lit', m - 0.44, m + 0.44, 2.3, y1 - 0.12, e + 0.03, '#75695a'); p.box('plain', m + 0.36, m + 0.4, 0.95, 1.25, e + 0.03, e + 0.09, '#c8b27a');
}
function awning(p, L, X, top) {
  const c = X.soft(L.aw), y = top - 0.85, w = p.w, A = [[0.1, y, 0.15], [w - 0.1, y, 0.15], [w - 0.1, y - 0.6, 1.25], [0.1, y - 0.6, 1.25]].map(q => p.P(...q)); p.q('plain', ...A, c, [p.P(0, 0, 1)[0] - p.P(0, 0, 0)[0], 1.6, p.P(0, 0, 1)[2] - p.P(0, 0, 0)[2]]); p.pane('plain', 0.1, w - 0.1, y - 0.84, y - 0.6, 1.25, c);
  for (const v of [0.1, w - 0.1]) { const s = v < 1 ? -1 : 1, D = p.P(v + s, 0, 0), O = p.P(v, 0, 0); p.q('plain', p.P(v, y, 0.15), p.P(v, y - 0.6, 1.25), p.P(v, y - 0.84, 1.25), p.P(v, y - 0.6, 0.15), c, D.map((d, i) => d - O[i])); }
  if (L.at) p.face({ text: L.at, col: L.ac || '#f1ece0' }, w / 2, y - 0.72, 1.262, w - 0.4, 0.23);
}
function hanging(p, L, y) {   // [text, shape, ground, letters, metres from the left]: a board on an iron arm, square to the wall
  const [text, shape, bg, fg, v] = L.hg, W = shape === 'rect' ? 0.95 : 0.85, H = shape === 'round' ? 0.85 : 0.6; p.rod([v, y + H + 0.12, 0], [v, y + H + 0.12, W + 0.35], 0.018, '#1f1f20'); p.rod([v, y + H - 0.25, 0], [v, y + H + 0.1, 0.4], 0.012, '#1f1f20');
  for (const e of [0.35, W + 0.1]) p.rod([v, y + H - 0.04, e], [v, y + H + 0.12, e], 0.008, '#1f1f20', 4);
  const s = { draw: 'board', text, shape, bg, fg, w: W, h: H }, a = 0.22, b = a + W; p.paint(s, [v - 0.012, y, b], [v - 0.012, y, a], [v - 0.012, y + H, a], [v - 0.012, y + H, b]); p.paint(s, [v + 0.012, y, a], [v + 0.012, y, b], [v + 0.012, y + H, b], [v + 0.012, y + H, a]);
}

export function shopfront(F, a, b, top, L, X) {
  const p = pen(F, a, b, X); if (L.kv) return vonsolln(p, top, X);
  const w = p.w, seed = Math.round(a * 7 + w * 31 + top * 5), sf = X.soft(L.sf), sg = X.soft(L.sg || L.sf), y1 = top - 0.95, brick = L.br && X.soft(L.br), skin = brick ? 'brick' : 'plain', body = brick || sf, pier = Math.min(brick ? 0.5 : 0.24, w * 0.12), Y0 = 0.6, D = 1.25, R = 0.95;
  // the doors, from the left; the windows are what's between them
  const nd = L.name ? 1 : Math.max(1, Math.round(w / 9)), dw = Math.min(1.5, w * 0.4), at = L.dr != null ? [L.dr * w] : nd > 1 ? Array.from({ length: nd }, (_, i) => w * (i + 0.5) / nd) : [w < 4.8 ? (X.hash(seed, 3) > 0.5 ? w - pier - dw / 2 : pier + dw / 2) : w / 2], doors = at.map(v => Math.min(w - pier - dw / 2, Math.max(pier + dw / 2, v))), wins = []; let from = pier;
  for (const v of [...doors, w + dw / 2]) { const to = Math.min(w - pier, v - dw / 2), g = to - from; if (g > 0.5) { const n = Math.max(1, Math.round(g / 2.6)); for (let i = 0; i < n; i++) wins.push([from + g * i / n + (i ? pier / 2 : 0), from + g * (i + 1) / n - (i < n - 1 ? pier / 2 : 0)]); } else if (g > 0.01) p.pane(skin, from, to, -1.5, y1, 0.05, body); from = v + dw / 2; }
  p.pane(skin, 0, pier, -1.5, y1, 0.05, body); p.pane(skin, w - pier, w, -1.5, y1, 0.05, body);
  wins.forEach(([v0, v1], i) => {
    const next = wins[i + 1]?.[0]; if (next - v1 > 0.02 && next - v1 < 0.6) p.pane(skin, v1, next, -1.5, y1, 0.05, body);
    p.pane(L.bk || brick ? 'brick' : 'plain', v0, v1, -1.5, Y0, 0.05, L.bk ? X.soft(L.bk) : body); if (!L.bk && !brick) { const n = Math.max(1, Math.round((v1 - v0) / 0.9)), g = (v1 - v0) / n; for (let k = 0; k < n; k++) { p.pane('plain', v0 + g * k + 0.1, v0 + g * (k + 1) - 0.1, 0.1, Y0 - 0.12, 0.062, dim(sf)); p.pane('plain', v0 + g * k + 0.14, v0 + g * (k + 1) - 0.14, 0.14, Y0 - 0.16, 0.068, sf); } }
    p.box('plain', v0, v1, Y0 - 0.06, Y0, 0, 0.13, sf); room(p, v0, v1, Y0, y1, D, L.k, X, seed + i * 17);
    for (const v of [v0, v1]) p.end('plain', v, Y0, y1, -0.1, 0.05, sf, v === v0 ? 1 : -1); const n = Math.max(1, Math.round((v1 - v0) / 1.25)); for (let k = 0; k <= n; k++) { const v = v0 + (v1 - v0) * k / n; p.pane('plain', Math.max(v0, v - 0.03), Math.min(v1, v + 0.03), Y0, y1, 0.045, sf); } p.pane('plain', v0, v1, y1 - 0.56, y1 - 0.49, 0.046, sf); p.pane('plain', v0, v1, y1 - 0.05, y1, 0.046, sf); p.pane('sheen', v0, v1, Y0, y1, 0.03, '#c9d8e2'); });
  for (const v of doors) { const v0 = v - dw / 2, v1 = v + dw / 2; door(p, v0, v1, y1, -R, sf, L.dc || '#2c2b2a'); for (const [q, s] of [[v0, 1], [v1, -1]]) { p.end('plain', q, -0.4, Y0, -R, 0.05, sf, s); p.end('lit', q, Y0, y1, -R, 0.05, '#6f6558', s); p.end('plain', q, y1 - 0.5, y1, -R, 0.05, sf, s); p.pane('plain', Math.min(q, q + s * 0.05), Math.max(q, q + s * 0.05), 0, y1, 0.052, sf); } p.flat('plain', v0, v1, 0.02, -R, 0.12, '#8d8880', 1); p.pane('plain', v0, v1, -1.5, 0.02, 0.12, '#8d8880'); p.flat('plain', v0, v1, y1, -R, 0.05, '#d8d2c4', -1); }
  // the signboard between its brackets, the moulding over it
  p.box('plain', 0, w, y1, top - 0.12, 0, 0.14, sg); p.box('plain', 0, w, top - 0.12, top, 0, 0.3, sf, true); p.box('plain', 0, w, y1 - 0.02, y1 + 0.05, 0, 0.18, sf, true); for (const v of [0, w - 0.2]) p.box('plain', v, v + 0.2, y1 - 0.12, top - 0.1, 0, 0.25, sf, true);
  if (L.aw) awning(p, L, X, top);
  if (L.name) { const W = Math.min(w - 0.7, L.name.length * 0.3); if (L.pn) p.face({ draw: 'panel', bg: L.pn }, w / 2, top - 0.46, 0.146, Math.min(w - 0.5, W + 0.5), 0.56); p.face({ text: L.name, col: L.sc || '#efe9da' }, w / 2, top - 0.46, 0.152, W, 0.4); }
  if (L.hg) hanging(p, L, top + 0.05);
}

// Kaffee Vonsolln, 79 Daniel Street: black brick and woodwork, the blue board with its gold letters, the shield on its iron
// scroll, the lettering on the glass, blue tables outside, the flag; its door set back, and beside it, on cream boards, the girl
function vonsolln(p, top, X) {
  const w = p.w, K = '#1d1d1f', y1 = top - 0.95, Y0 = 0.62, A = 0.45, W = w * 0.565, B = w * 0.875, R = 1.35, v0 = W + 0.38, v1 = B - 0.82, blk = X.soft('#2b2b2d');
  p.pane('brick', 0, A, -1.5, y1, 0.05, blk); p.pane('brick', B, w, -1.5, y1, 0.05, blk); p.pane('plain', A, W, -1.5, Y0, 0.05, K); for (let i = 0; i < 4; i++) { const g = (W - A) / 4; p.pane('plain', A + g * i + 0.08, A + g * (i + 1) - 0.08, 0.1, Y0 - 0.12, 0.065, '#2e2e31'); } p.box('plain', A, W, Y0 - 0.07, Y0, 0, 0.14, K);
  room(p, A, W, Y0, y1, 1.6, 'f', X, 5); const m = (A + W) / 2; for (const v of [A, m, W]) p.pane('plain', v - (v === A ? 0 : 0.06), v + (v === W ? 0 : 0.06), Y0, y1, 0.05, K); p.pane('plain', A, W, y1 - 0.1, y1, 0.05, K); p.pane('sheen', A, W, Y0, y1, 0.03, '#c9d8e2');
  const gold = '#e0b13c', wh = '#eceae4'; p.face({ text: 'COFFEE ROASTER', col: gold }, (A + m) / 2, 1.52, 0.062, 1.5, 0.2); p.face({ text: 'TEA IMPORTER', col: wh }, (A + m) / 2, 1.14, 0.062, 1.4, 0.2); p.face({ text: 'GERMAN PASTRIES', col: gold }, (m + W) / 2, 1.74, 0.062, 1.35, 0.18); p.face({ text: 'STRUDEL', col: wh }, (m + W) / 2, 0.92, 0.062, 1.0, 0.24);
  // the doorway: glass slanting in on its left, the door, and the boards slanting out on its right
  const O = p.P(0, 0, 0), dir = (v, e) => p.P(v, 0, e).map((q, i) => q - O[i]), slant = (k, a, ea, b, eb, ya, yb, c, n) => p.q(k, p.P(a, ya, ea), p.P(b, ya, eb), p.P(b, yb, eb), p.P(a, yb, ea), c, n), nl = dir(R, 0.38), nr = dir(-R, 0.82);
  slant('plain', W, 0.05, v0, -R, -0.4, Y0, K, nl); slant('lit', W, 0.05, v0, -R, Y0, y1, '#6a5c4c', nl); slant('plain', W, 0.05, v0, -R, y1 - 0.12, y1, K, nl); p.paint({ draw: 'poster', w: 0.6, h: 1 }, [W + 0.1, 1.45, -0.28], [W + 0.26, 1.45, -0.86], [W + 0.26, 2.4, -0.86], [W + 0.1, 2.4, -0.28]);
  p.pane('plain', v0, v1, 0, 0.24, -R + 0.05, K); door(p, v0, v1, y1, -R, K, '#232325'); p.face({ text: 'ARTISAN COFFEE', col: gold }, (v0 + v1) / 2, 1.32, -R + 0.055, 0.6, 0.1); p.face({ text: 'ROASTERS', col: gold }, (v0 + v1) / 2, 1.19, -R + 0.055, 0.42, 0.1);
  slant('plain', v1, -R, B, 0.05, -0.4, y1, '#d8c596', nr); const n = nr.map(q => q / Math.hypot(...nr) * 0.02), up = (v, y, e) => { const q = p.P(v, y, e); return X.pt(q.map((c, i) => c + n[i])); }; X.signs.push({ draw: 'girl', w: Math.hypot(R, 0.82), h: y1, c: [up(v1, 0, -R), up(B, 0, 0.05), up(B, y1, 0.05), up(v1, y1, -R)] });
  p.q('plain', p.P(W, 0.02, 0.1), p.P(B, 0.02, 0.1), p.P(v1, 0.02, -R), p.P(v0, 0.02, -R), '#57524c', [0, 1, 0]); p.pane('plain', W, B, -1.5, 0.02, 0.1, '#57524c'); p.q('plain', p.P(W, y1, 0.05), p.P(B, y1, 0.05), p.P(v1, y1, -R), p.P(v0, y1, -R), '#2a2a2c', [0, -1, 0]); p.paint({ text: 'KAFFEE VONSOLLN', col: wh, w: 1.6, h: 0.2 }, [(W + B) / 2 - 0.8, 0.03, -0.1], [(W + B) / 2 + 0.8, 0.03, -0.1], [(W + B) / 2 + 0.8, 0.03, -0.3], [(W + B) / 2 - 0.8, 0.03, -0.3]);
  // over it: grey panels, the black moulding, the blue board
  p.box('plain', 0, w, y1, top - 0.14, 0, 0.12, '#55575a', true); for (let v = 0; v <= w + 0.01; v += w / 4) p.pane('plain', Math.max(0, v - 0.04), Math.min(w, v + 0.04), y1, top - 0.14, 0.13, K); p.box('plain', 0, w, top - 0.14, top, 0, 0.34, K, true); p.box('plain', 0, w, y1 - 0.03, y1 + 0.05, 0, 0.17, K, true);
  const c = w * 0.47, bw = w * 0.64; p.box('plain', c - bw / 2, c + bw / 2, top - 0.86, top - 0.18, 0.1, 0.2, '#1f3f9c', true); p.face({ draw: 'blueboard', text: 'KAFFEE VONSOLLN' }, c, top - 0.52, 0.206, bw, 0.68);
  const s = 1.25, y = top - 0.35, H = 1.3; p.rod([s, y + H + 0.1, 0], [s, y + H + 0.1, 1.4], 0.025, K); for (let i = 0; i < 9; i++) { const f = k => [s, y + H + 0.1 + 0.34 * Math.sin(k / 9 * Math.PI) * (1 - k / 14), 0.1 + 1.2 * k / 9]; p.rod(f(i), f(i + 1), 0.018, K, 4); } for (const e of [0.45, 1.05]) p.rod([s, y + H - 0.03, e], [s, y + H + 0.1, e], 0.012, K, 4);
  const sh = { draw: 'shield', w: 1.1, h: H }; p.paint(sh, [s - 0.02, y, 1.3], [s - 0.02, y, 0.2], [s - 0.02, y + H, 0.2], [s - 0.02, y + H, 1.3]); p.paint(sh, [s + 0.02, y, 0.2], [s + 0.02, y, 1.3], [s + 0.02, y + H, 1.3], [s + 0.02, y + H, 0.2]);
  // the flag on its slanting pole, hanging in folds
  const fv = B + 0.42, pole = k => [fv, 2.7 + 1.35 * k, 0.1 + 1.15 * k]; p.rod(pole(0), pole(1.03), 0.016, '#e4e0d6'); ['#1c1b1b', '#c0202a', '#e3b43a'].forEach((col, i) => { const E = (h, f) => { const [v, yy, e] = pole(0.98 - h * 0.62); return p.P(v + 0.06 * Math.sin(h * 9 + f * 5) + 0.2 * f, yy - 1.05 * f, e + 0.07 * Math.sin(h * 14 + f * 3) * f); }; for (let f = 0; f < 4; f++) p.q('plain', E(i / 3, f / 4), E((i + 1) / 3, f / 4), E((i + 1) / 3, (f + 1) / 4), E(i / 3, (f + 1) / 4), col, dir(-0.8, 0.6)); });
  // blue tables on the sidewalk, two chairs to each
  const G = 0.2, g = { rod: (A, B, ...o) => p.rod([A[0], A[1] + G, A[2]], [B[0], B[1] + G, B[2]], ...o), box: (k, a, b, y, z, ...o) => p.box(k, a, b, y + G, z + G, ...o) }, T = '#3c68ad', C = '#69aeda', chair = (v, e, d) => { g.box('plain', v - 0.19, v + 0.19, 0.42, 0.45, e - 0.19, e + 0.19, C, true); for (const s of [-1, 1]) { g.rod([v + s * 0.17, 0, e - 0.17], [v + s * 0.17, 0.44, e + 0.17], 0.011, C, 4); g.rod([v + s * 0.17, 0, e + 0.17], [v + s * 0.17, 0.44, e - 0.17], 0.011, C, 4); g.rod([v + d * 0.19, 0.44, e + s * 0.17], [v + d * 0.27, 0.86, e + s * 0.17], 0.011, C, 4); } for (const y of [0.6, 0.72, 0.84]) { const x = v + d * (0.19 + (y - 0.44) * 0.19); g.box('plain', x - 0.008, x + 0.008, y - 0.03, y + 0.03, e - 0.18, e + 0.18, C, true); } };
  for (const v of [1.15, 3.35]) { const e = 1.15; g.box('plain', v - 0.31, v + 0.31, 0.71, 0.74, e - 0.31, e + 0.31, T, true); for (const s of [-1, 1]) for (const t of [-1, 1]) g.rod([v + s * 0.27, 0, e + t * 0.24], [v - s * 0.24, 0.72, e + t * 0.24], 0.013, T, 4); chair(v - 0.62, e, -1); chair(v + 0.62, e, 1); }
  // where a bird comes down, and where to stand to look: the whole front, the doorway, the girl
  const at = (...q) => X.pt(p.P(...q)); X.mark('KAFFEE VONSOLLN', { seat: at(3.35, 0.94, 1.15), out: X.dir(dir(0, 1)), see: [[at(2.6, 2.1, 8.2), at(3.9, 1.95, 0)], [at(3.5, 1.65, 3.5), at(5.55, 1.5, -0.6)], [at((v1 + B) / 2 - 1.95, 1.4, 0.55), at((v1 + B) / 2, 1.32, -R / 2)]] });
}

// everything painted, on one sheet: the names, the hanging boards, the lettering on the glass
const SERIF = 'Georgia, "Times New Roman", serif';
const fit = (g, text, x, y, W, H, col, font = SERIF, wt = 700) => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${wt} ${Math.round(H)}px ${font}`; const k = Math.min(1, W / g.measureText(text).width); g.save(); g.translate(x, y); g.scale(Math.max(k, 0.62), 1); if (k < 0.62) { g.font = `${wt} ${Math.round(H * k / 0.62)}px ${font}`; } g.fillText(text, 0, H * 0.04); g.restore(); };
const DRAW = {
  panel(g, W, H, o) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); },
  board(g, W, H, o) {
    const path = d => { g.beginPath(); if (o.shape === 'rect') g.rect(d, d, W - 2 * d, H - 2 * d); else g.ellipse(W / 2, H / 2, W / 2 - d, H / 2 - d, 0, 0, 7); }; path(0.5); g.fillStyle = o.bg; g.fill(); path(W * 0.05); g.strokeStyle = o.fg; g.lineWidth = W * 0.02; g.stroke();
    const L = o.text.split('|'), h = Math.min(H * 0.3, H * 0.62 / L.length); L.forEach((s, i) => fit(g, s, W / 2, H / 2 + (i - (L.length - 1) / 2) * h * 1.08, W * (o.shape === 'rect' ? 0.82 : 0.74), h, o.fg));
  },
  blueboard(g, W, H, o) { g.fillStyle = '#1f3f9c'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e3b440'; g.lineWidth = H * 0.05; g.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H * 0.9); fit(g, o.text, W / 2 + H * 0.03, H * 0.55, W * 0.92, H * 0.72, '#16245c'); fit(g, o.text, W / 2, H * 0.52, W * 0.92, H * 0.72, '#ecc044'); },
  shield(g, W, H) {
    const gold = '#e3b440', blue = '#2148a8', x = k => W * k, y = k => H * k, ribbon = (y0, h) => { g.beginPath(); g.moveTo(x(0.02), y(y0 + 0.03)); g.quadraticCurveTo(x(0.5), y(y0 - 0.03), x(0.98), y(y0 + 0.03)); g.lineTo(x(0.95), y(y0 + h)); g.quadraticCurveTo(x(0.5), y(y0 + h - 0.05), x(0.05), y(y0 + h)); g.closePath(); g.fillStyle = blue; g.fill(); g.strokeStyle = gold; g.lineWidth = W * 0.02; g.stroke(); };
    g.beginPath(); g.moveTo(x(0.16), y(0.34)); g.quadraticCurveTo(x(0.34), y(0.36), x(0.5), y(0.31)); g.quadraticCurveTo(x(0.66), y(0.36), x(0.84), y(0.34)); g.bezierCurveTo(x(0.92), y(0.7), x(0.72), y(0.92), x(0.5), y(0.99)); g.bezierCurveTo(x(0.28), y(0.92), x(0.08), y(0.7), x(0.16), y(0.34)); g.closePath(); g.fillStyle = blue; g.fill(); g.strokeStyle = gold; g.lineWidth = W * 0.045; g.stroke();
    ribbon(0.02, 0.29); fit(g, 'KAFFEE', x(0.5), y(0.095), x(0.62), y(0.12), '#f2d478'); fit(g, 'VONSOLLN', x(0.5), y(0.215), x(0.8), y(0.12), '#f2d478'); fit(g, 'Coffee', x(0.5), y(0.5), x(0.5), y(0.085), '#e8edf6', SERIF, 600); fit(g, 'Roasterie', x(0.5), y(0.59), x(0.5), y(0.085), '#e8edf6', SERIF, 600); ribbon(0.69, 0.16); fit(g, 'KAFFEEHAUS', x(0.5), y(0.755), x(0.82), y(0.1), '#f2d478');
  },
  poster(g, W, H) { g.fillStyle = '#e9dcc2'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8553a'; g.fillRect(0, 0, W, H * 0.16); g.fillStyle = '#8a5a34'; g.beginPath(); g.moveTo(W * 0.34, H * 0.36); g.lineTo(W * 0.66, H * 0.36); g.lineTo(W * 0.6, H * 0.74); g.lineTo(W * 0.4, H * 0.74); g.fill(); g.fillStyle = '#f6efe2'; g.beginPath(); g.ellipse(W * 0.5, H * 0.34, W * 0.19, H * 0.07, 0, 0, 7); g.fill(); g.fillStyle = '#6a4a34'; for (const k of [0.82, 0.88]) g.fillRect(W * 0.2, H * k, W * 0.6, H * 0.02); },
  // the girl by the door: cream boards, the two slats over her, and she herself in black, white and grey, looking straight at you.
  // Our own drawing of her, after the painted one: long dark hair, a white short-sleeved blouse, a dark checked skirt.
  girl(g, W, H) {
    const n = 11; for (let i = 0; i < n; i++) { g.fillStyle = ['#d9c79a', '#d2bf90', '#dccba2'][i * 7 % 3]; g.fillRect(W * i / n, 0, W / n + 1, H); g.fillStyle = '#8f7d55'; g.fillRect(W * i / n, 0, Math.max(1.5, W * 0.006), H); }
    for (const [y, s] of [[0.235, 'ENTERING EUROPE. Willkommen'], [0.315, 'EXITING EUROPE. Auf Wiedersehen']]) { g.fillStyle = '#7d6c48'; g.fillRect(W * 0.03, H * (y - 0.026), W * 0.94, H * 0.058); g.fillStyle = '#ead9a4'; g.fillRect(W * 0.03, H * (y - 0.03), W * 0.94, H * 0.056); fit(g, s, W / 2, H * y, W * 0.86, H * 0.036, '#33301f'); }
    // she stands 1.5 m on boards about 3 m high; a unit here is a hundredth of her height, from between her feet
    const u = H * 0.49 / 100; g.save(); g.translate(W * 0.5, H * 0.895); g.scale(u, -u); g.lineJoin = g.lineCap = 'round';
    const shape = (c, pts, line) => { g.beginPath(); pts.forEach((q, i) => q.length === 2 ? (i ? g.lineTo(...q) : g.moveTo(...q)) : q.length === 4 ? g.quadraticCurveTo(...q) : g.bezierCurveTo(...q)); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (line) { g.strokeStyle = '#1b1b1c'; g.lineWidth = line; g.stroke(); } }, both = f => { f(); g.save(); g.scale(-1, 1); f(); g.restore(); }, K = '#1b1b1c';
    both(() => { shape('#d6d4ce', [[1.4, 8], [1.6, 24], [2, 38], [7.6, 38], [7.4, 26, 6.2, 16], [5.9, 8]], 0.5); shape('#efeeea', [[1.3, 4], [1.5, 13], [6.2, 13], [6, 4]], 0.5); shape(K, [[1, 0], [1, 4], [2.4, 6.4, 5.6, 5.4], [8.4, 3, 8, 0]]); });   // legs, socks, shoes
    shape(K, [[-8.4, 55], [-13, 33], [-6, 31.2, 0, 31.6], [6, 31.2, 13, 33], [8.4, 55]]); g.strokeStyle = '#6f6f70'; g.lineWidth = 0.45; for (const k of [-0.8, -0.48, -0.16, 0.16, 0.48, 0.8]) { g.beginPath(); g.moveTo(k * 8.4, 55); g.lineTo(k * 13, 32.4); g.stroke(); } for (const y of [37, 42.5, 48]) { const s = 13 - (y - 33) * 0.21; g.beginPath(); g.moveTo(-s, y); g.quadraticCurveTo(0, y - 1.4, s, y); g.stroke(); }
    both(() => { shape('#dddbd5', [[11.4, 68], [13.6, 56], [13.4, 46], [12.4, 41], [13.4, 39.4, 14.8, 41], [16.2, 47, 16.2, 56], [15.2, 63, 14.9, 68]], 0.5); });   // arms
    shape('#f6f5f1', [[-8.6, 54], [-9.6, 62], [-9.4, 67], [-15.8, 65.6], [-15, 74, -8, 77.6], [-3, 79], [3, 79], [8, 77.6], [15, 74, 15.8, 65.6], [9.4, 67], [9.6, 62], [8.6, 54]], 0.6); shape('#d2d0ca', [[5.4, 54.5], [6.4, 64], [9.2, 66.4], [9.4, 62], [8.4, 54.5]]); g.strokeStyle = '#8b8984'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(0, 75); g.lineTo(0, 54.6); g.stroke(); g.fillStyle = K; for (const y of [58, 63, 68, 73]) { g.beginPath(); g.arc(1, y, 0.42, 0, 7); g.fill(); }
    shape(K, [[-8.8, 91], [-10, 101, 0, 101.4], [10, 101, 8.8, 91], [9.6, 80, 9, 70], [8.8, 65, 7.4, 62], [5.6, 66, 5, 74], [4.6, 80], [-4.6, 80], [-5, 74, -5.6, 66], [-7.4, 62], [-8.8, 65, -9, 70], [-9.6, 80, -8.8, 91]]);   // the hair, down in front of both shoulders
    shape('#dcdad4', [[-2.4, 77], [-2.3, 83], [2.3, 83], [2.4, 77], [0, 75, -2.4, 77]]); shape('#f2f0eb', [[-6.1, 91], [-6.3, 84.6, -2.4, 81], [0, 79.4, 2.4, 81], [6.3, 84.6, 6.1, 91], [5, 97, 0.3, 98.4], [-5, 97, -6.1, 91]]); shape('#c9c7c1', [[6, 91], [6.2, 84.6, 2.4, 81], [0.8, 80.2], [4.2, 84, 4.4, 91]]);
    both(() => { shape('#f6f5f1', [[0.2, 77.4], [3.4, 80], [6.4, 77.2], [3.8, 74.2]], 0.5); shape('#fbfaf7', [[1.1, 89.9], [2.8, 91.6, 4.7, 90.1], [2.9, 88.7, 1.1, 89.9]]); g.fillStyle = K; g.beginPath(); g.arc(2.9, 90.1, 0.86, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(3.15, 90.4, 0.24, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = 0.42; g.beginPath(); g.moveTo(1, 90); g.quadraticCurveTo(2.8, 91.9, 4.9, 90.1); g.stroke(); g.strokeStyle = '#4c4b49'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(1.3, 92.7); g.quadraticCurveTo(3, 93.7, 5, 92.8); g.stroke(); });
    g.strokeStyle = '#77756f'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(0.5, 89); g.quadraticCurveTo(1.1, 86.8, 0.7, 86.2); g.lineTo(-0.7, 86.1); g.stroke(); shape('#55534f', [[-1.7, 83.9], [-0.6, 84.6, 0, 84.2], [0.6, 84.6, 1.7, 83.9], [0, 82.9, -1.7, 83.9]]); g.strokeStyle = '#4c4b49'; g.lineWidth = 0.35; both(() => { for (const x of [6.6, 7.6]) { g.beginPath(); g.moveTo(x - 0.4, 94); g.quadraticCurveTo(x + 0.7, 82, x - 0.3, 68); g.stroke(); } }); g.beginPath(); g.moveTo(0.4, 101); g.lineTo(0.3, 98.4); g.stroke();
    g.restore();
  },
};
export function paintSigns(list, light) {
  if (!list.length || typeof document === 'undefined') return null; const S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), at = new Map(), pos = [], uv = [], nor = [], idx = []; let x = 2, y = 2, row = 0;
  const size = o => { const k = o.draw === 'girl' ? 260 : o.draw === 'shield' ? 190 : o.draw === 'blueboard' ? 130 : 110; return [Math.ceil(o.w * k), Math.ceil(o.h * k)]; }, key = o => JSON.stringify({ ...o, c: 0 });
  for (const o of [...list].sort((a, b) => size(b)[1] - size(a)[1])) { const k = key(o); if (at.has(k)) continue; const [W, H] = size(o); if (x + W + 3 > S) { x = 2; y += row + 3; row = 0; } if (y + H + 2 > S) { console.warn('[shops] no room for', o.text || o.draw); continue; } g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); if (o.draw) DRAW[o.draw](g, W, H, o); else fit(g, o.text, W / 2, H / 2, W, H * 0.86, o.col); g.restore(); at.set(k, [x, y, W, H]); x += W + 3; row = Math.max(row, H); }
  for (const o of list) { const r = at.get(key(o)); if (!r) continue; const n = pos.length / 3, [A, B, , D] = o.c, u = B.map((q, i) => q - A[i]), v = D.map((q, i) => q - A[i]), N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...N) || 1; for (const q of o.c) { pos.push(...q); nor.push(...N.map(e => e / l)); } const [a, b, W, H] = r, x0 = a / S, x1 = (a + W) / S, y0 = 1 - (b + H) / S, y1 = 1 - b / S; uv.push(x0, y0, x1, y0, x1, y1, x0, y1); idx.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.04, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.16 }); m.userData = { day: 0.16, night: 0.5, glow: new THREE.Color(0xffe2b0) }; light(m); const mesh = new THREE.Mesh(geo, m); mesh.name = 'shop signs'; mesh.renderOrder = 2; return mesh;
}
