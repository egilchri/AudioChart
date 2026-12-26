// The Metropolitan Museum behind its Fifth Avenue front (landmarks3d.js draws that): its wings, courts and glass roofs, in place
// of the one flat slab over the whole of it. Every edge is traced off New York State's aerial photograph (orthos.its.ny.gov),
// laid on the museum's OpenStreetMap outline; the wings' heights are by eye from their shadows, under the 26.8 m the map gives.
// Fetched when the museum's town is built, so a boater's Maine bay never loads it.
import * as THREE from 'three';
import { TOWN_NIGHT } from './terrain3d.js';
import { kit, grow } from './landmarkkit3d.js';

const LON = -73.9635, LAT = 40.77945, S = 460.8 / 1500, TURN = 0.677 * Math.PI / 180, KX = 111320 * Math.cos(LAT * Math.PI / 180), KY = 111132;
const STONE = 0xd8cdb6, DECK = 0x9d8f7c, BROWN = 0x857564, GREY = 0xa9a8a2, PALE = 0xc9c7bf, GLASS = 0x7f97a0, GREEN = 0x8aa39c, WHITE = 0xe2e4e0, DARK = 0x4a4d4e;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

export function metBehind(g, b, wx, wz) {
  const K = kit(), G = b.g ?? 26, ox = wx(LON), oz = wz(LAT);
  // a place in the photograph → the world, about the museum's middle
  const at = ([x, y]) => { const E = (x - 750) * S, N = (750 - y) * S, e = E * Math.cos(TURN) + N * Math.sin(TURN), n = N * Math.cos(TURN) - E * Math.sin(TURN); return [wx(LON + e / KX) - ox, wz(LAT + n / KY) - oz]; };
  const Q = (...P) => P.map(at), up = (p, y) => [p[0], y, p[1]];
  const block = (P, h, wall = STONE, roof = DECK, lip = 0.9) => { K.prism(P, -3, h, wall, roof); if (lip) { const I = grow(P, -0.7); P.forEach((p, i) => { const j = (i + 1) % P.length; for (const [A, B, o] of [[P, P, 1], [I, I, -1]]) { const m = [A[j][1] - A[i][1], 0, A[i][0] - A[j][0]]; K.quad('plain', up(A[i], h), up(A[j], h), up(B[j], h + lip), up(B[i], h + lip), wall, m); } K.quad('plain', up(P[i], h + lip), up(P[j], h + lip), up(I[j], h + lip), up(I[i], h + lip), wall, [0, 1, 0]); }); } };
  // a glass roof in ridges: a, b, c, d its corners, each ridge running a→d, n of them side by side from a to b
  const ridges = ([a, b, c, d], n, y0, y1, lit = GLASS, back = lit) => { for (let i = 0; i < n; i++) { const [p, m, q] = [i / n, (i + 0.5) / n, (i + 1) / n], f = (t, y) => [up(mix(a, b, t), y), up(mix(d, c, t), y)], [A, D] = f(p, y0), [B, C] = f(m, y1), [E, F] = f(q, y0); K.quad('glass', A, D, C, B, lit, [0, 1, 0]); K.quad('glass', B, C, F, E, back, [0, 1, 0]);
    K.tri('glass', A, B, E, lit, [a[0] - d[0], 0, a[1] - d[1]]); K.tri('glass', D, C, F, lit, [d[0] - a[0], 0, d[1] - a[1]]); } };
  // a hipped or pointed one: the outline drawn in to `k` of its size at y1
  const hip = (P, y0, y1, k, col, lid = col, mat = 'glass') => { const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]), I = P.map(p => mix(c, p, k)); P.forEach((p, i) => { const j = (i + 1) % P.length, m = mix(p, P[j], 0.5); K.quad(mat, up(p, y0), up(P[j], y0), up(I[j], y1), up(I[i], y1), col, [m[0] - c[0], 6, m[1] - c[1]]); }); if (k > 0.02) K.prism(I, y1 - 0.05, y1, lid, lid); return I; };
  const gable = ([a, b, c, d], y0, y1, col, mat = 'plain') => { const m = mix(a, b, 0.5), n = mix(d, c, 0.5); K.quad(mat, up(a, y0), up(d, y0), up(n, y1), up(m, y1), col, [0, 1, 0]); K.quad(mat, up(b, y0), up(c, y0), up(n, y1), up(m, y1), col, [0, 1, 0]); K.tri('plain', up(a, y0), up(b, y0), up(m, y1), STONE, [a[0] - d[0], 0, a[1] - d[1]]); K.tri('plain', up(d, y0), up(c, y0), up(n, y1), STONE, [d[0] - a[0], 0, d[1] - a[1]]); };
  const inset = (P, k) => { const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]); return P.map(p => mix(c, p, k)); };
  // glass walls to the park: panes between white bars, along the edge p→q
  const curtain = (p, q, y0, y1, out, n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3)) => { const F = K.wall(p, q, out); F.pane(F.L / 2, F.L, y0, y1, GLASS, 'glass', 0.12); for (let i = 0; i <= n; i++) F.pane(F.L * i / n, 0.22, y0, y1, WHITE, 'plain', 0.2); for (let y = y0; y <= y1 + 0.1; y += 3) F.pane(F.L / 2, F.L, y - 0.1, y + 0.1, WHITE, 'plain', 0.2); };
  const away = (p, q, P) => { const c = P.reduce((s, r) => [s[0] + r[0] / P.length, s[1] + r[1] / P.length], [0, 0]), m = mix(p, q, 0.5), n = [q[1] - p[1], p[0] - q[0]]; return (m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] > 0 ? n : [-n[0], -n[1]]; };
  const units = (P, h, nu, nv, col = GREY) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const r = Math.abs(Math.sin(i * 12.99 + j * 78.23) * 43758.5) % 1; if (r < 0.25) continue; const [x, z] = mix(mix(P[0], P[1], (i + 0.5) / nu), mix(P[3], P[2], (i + 0.5) / nu), (j + 0.5) / nv); K.box(x, z, h, h + 1 + r * 1.8, 0.9 + r, 1.1, col, PALE, 0.51); } };   // (fans and ducts)

  // the ground between everything: the outline without the Lehman Wing, low, so no court shows the grass
  { const P = b.p.map(([lo, la]) => [wx(lo) - ox, wz(la) - oz]), leh = (([x, z]) => { const [cx, cz] = at([530, 640]); return Math.hypot(x - cx, z - cz) < 27.5; }); K.prism(P.filter(p => !leh(p)), -3, 14, STONE, BROWN); }

  // ── along the avenue, south to north ──
  const south = Q([741, 1080], [868, 1140], [775, 1319], [651, 1258]); block(south, 25.8, STONE, BROWN); { const c = inset(south, 0.62), w = inset(south, 0.46); K.prism(c, 25.8, 28.2, 0xcdb994, BROWN); hip(w, 28.3, 30.6, 0.45, GREEN); }   // (the south wing, its court under glass)
  const swing = Q([795, 962], [912, 973], [867, 1062], [836, 1120], [745, 1075]); block(swing, 25.8, STONE, DECK); hip(Q([826, 995], [846, 1004], [815, 1080], [795, 1070]), 26.2, 28, 0.4, GLASS);
  const hall = Q([915, 722], [1022, 777], [926, 961], [822, 912]); block(hall, 28.2, STONE, BROWN, 1.2); hip(inset(hall, 0.93), 29, 32.4, 0.42, BROWN, GREY, 'plain'); hip(Q([955, 775], [985, 790], [915, 915], [885, 898]), 30.4, 33.6, 0.3, GREEN);   // (the Great Hall, behind the columns)
  hip(Q([835, 922], [905, 985], [893, 992], [822, 945]), 26, 28, 0.2, GLASS); hip(Q([955, 700], [1035, 742], [1022, 768], [940, 725]), 26.2, 29, 0.2, GLASS);
  const terrace = Q([850, 672], [925, 712], [830, 915], [800, 962], [712, 915]); block(terrace, 24.6, STONE, DECK); K.prism(Q([870, 700], [905, 718], [880, 765], [846, 748]), 24.6, 25.2, DARK, DARK); units(Q([872, 702], [903, 718], [878, 763], [848, 747]), 25.2, 3, 4);
  const nwing = Q([1022, 565], [1108, 612], [1081, 667], [1034, 755], [945, 705], [975, 655]); block(nwing, 25.8, STONE, DECK); gable(Q([990, 612], [1010, 580], [1080, 620], [1060, 655]), 26.4, 30, BROWN); K.prism(Q([1040, 578], [1078, 597], [1062, 628], [1026, 608]), 25.9, 26.8, DARK, DARK);
  const north = Q([1121, 380], [1240, 449], [1143, 627], [1026, 566]); block(north, 25.8, STONE, BROWN); K.prism(inset(north, 0.66), 25.8, 27.6, PALE, PALE); hip(Q([1112, 448], [1156, 484], [1130, 534], [1082, 512]), 27.7, 33, 0.02, GLASS);   // (the north wing and its pyramid)

  // ── the two long halls under ridged glass, south (Greek and Roman) and north (the Petrie wing's twin) ──
  const gr = Q([560, 985], [727, 1080], [646, 1255], [475, 1138]); block(gr, 19.5, STONE, GREY); ridges(inset(gr, 0.95), 11, 20.4, 23.4, 0x9fb4ba, 0x6f868f);
  const ng = Q([926, 302], [1104, 394], [1030, 540], [866, 434]); block(ng, 19.5, STONE, GREY); ridges(inset(ng, 0.95), 12, 20.4, 23, GREEN, 0x73898a);

  // ── the old museum in the middle: Vaux's gables and the courts about them, inside a ring of glass ──
  const core = Q([692, 525], [858, 612], [706, 915], [543, 800]); block(core, 21.4, STONE, PALE, 0); ridges(Q([692, 530], [846, 612], [828, 645], [676, 560]), 6, 21.6, 24.6, GREEN, WHITE); ridges(Q([846, 612], [828, 645], [700, 885], [716, 895]).reverse(), 1, 21.6, 25, GREEN, WHITE);
  ridges(Q([676, 560], [590, 775], [560, 790], [650, 575]).reverse(), 1, 21.6, 25, GREEN, WHITE); hip(Q([555, 800], [590, 780], [715, 845], [700, 905]), 21.6, 25.4, 0.45, GREEN, WHITE);
  { const old = Q([700, 575], [800, 628], [695, 840], [596, 790]); K.prism(old, 21.4, 24.4, STONE, PALE); gable(Q([645, 655], [612, 725], [728, 782], [760, 712]), 24.4, 29.6, BROWN); K.prism(Q([762, 622], [796, 640], [774, 686], [740, 668]), 24.5, 24.7, DARK, 0x2c2e2f); ridges(Q([722, 600], [760, 620], [736, 672], [700, 652]), 3, 24.5, 26.5, GLASS, WHITE); K.prism(Q([622, 736], [690, 772], [664, 822], [598, 786]), 24.4, 26.2, WHITE, WHITE); units(Q([626, 742], [686, 774], [664, 814], [604, 784]), 26.2, 4, 2); }
  block(Q([858, 635], [945, 690], [925, 712], [848, 672]), 24, STONE, BROWN);
  const petrie = Q([893, 448], [962, 490], [890, 618], [812, 590]); block(petrie, 21, STONE, BROWN, 0); gable(petrie, 21, 26, 0x8c8073); const mech = Q([962, 490], [1026, 545], [970, 660], [882, 612]); block(mech, 21.6, STONE, GREY); units(inset(mech, 0.85), 21.6, 4, 6);

  // ── the American Wing: its courtyard's white pyramids of glass ──
  const am = Q([772, 388], [846, 440], [798, 562], [698, 520]); block(am, 18.6, STONE, PALE, 0); ridges([am[0], am[3], am[2], am[1]], 5, 18.8, 22.6, WHITE, GLASS); block(Q([846, 440], [868, 432], [815, 575], [798, 562]), 21, STONE, DECK); units(Q([775, 392], [845, 432], [838, 450], [768, 410]), 19.5, 6, 1, DARK);

  // ── the Sackler Wing: the Temple of Dendur's hall, a sloping glass wall to the north and louvred glass over it ──
  const sk = Q([740, 224], [852, 284], [786, 408], [659, 362]); block(sk, 17.6, STONE, GREY, 0); ridges([sk[0], sk[3], sk[2], sk[1]], 13, 17.7, 18.8, WHITE, GLASS); for (const [i, j] of [[0, 1], [3, 0]]) curtain(sk[i], sk[j], 1, 17, away(sk[i], sk[j], sk));
  const link = Q([852, 284], [919, 318], [868, 434], [772, 388]); block(link, 20.4, PALE, PALE); hip(Q([842, 365], [868, 378], [856, 402], [830, 390]), 20.6, 22.6, 0.05, GLASS); units(Q([780, 380], [850, 415], [840, 432], [772, 395]), 20.4, 5, 2);

  // ── the park side: one long slope of glass, from the American Wing down to the Wallace ──
  { const [a, b2, c, d] = Q([668, 505], [706, 526], [492, 935], [447, 912]), low = 9.5, high = 21.4; K.prism([a, b2, c, d], -3, low, STONE, PALE); K.quad('glass', up(a, low), up(d, low), up(c, high), up(b2, high), 0x86a0a6, [a[0] - b2[0], 14, a[1] - b2[1]]);
    for (const [p, q, s] of [[a, b2, 1], [d, c, -1]]) K.tri('plain', up(p, low), up(q, low), up(q, high), STONE, [(a[0] - d[0]) * s, 0, (a[1] - d[1]) * s]); for (let i = 0; i <= 44; i++) { const p = mix(a, d, i / 44), q = mix(b2, c, i / 44); K.rod(up(p, low + 0.1), up(q, high + 0.1), 0.09, 0.09, WHITE, 4); } }
  const wal = Q([383, 880], [460, 920], [417, 1085], [305, 1028]); block(wal, 18.4, STONE, GREY, 0); { const s = Q([425, 912], [448, 924], [385, 1052], [360, 1040]); hip(Q([396, 890], [458, 922], [410, 1075], [318, 1028]), 18.5, 21, 0.8, GLASS, GREY); ridges(s, 2, 21, 22.4, WHITE, GREY); } for (const [i, j] of [[3, 0], [2, 3]]) curtain(wal[i], wal[j], 1, 18, away(wal[i], wal[j], wal));   // (the Wallace Wing)
  const roofGarden = Q([474, 938], [560, 985], [478, 1130], [417, 1085]); block(roofGarden, 21.4, STONE, 0xb9a27e, 1.1); for (const e of [0.12, 0.3, 0.5]) { const [x, z] = mix(mix(roofGarden[0], roofGarden[1], 0.35), mix(roofGarden[3], roofGarden[2], 0.35), e); K.box(x, z, 21.4, 22.2, 3, 0.5, BROWN, 0x5d7a48, 0.51); }   // (the Cantor Roof Garden, its hedges)
  const flat = Q([530, 855], [700, 940], [650, 1018], [500, 940]); block(flat, 24, STONE, GREY); units(Q([572, 940], [662, 985], [648, 1012], [556, 965]), 24, 9, 3);
  { const P = Q([706, 940], [790, 975], [745, 1078], [656, 1028]); K.prism(P, 13, 16, STONE, DARK); for (let i = 0; i <= 5; i++) for (const [p, q] of [[mix(P[0], P[1], i / 5), mix(P[3], P[2], i / 5)], [mix(P[0], P[3], i / 5), mix(P[1], P[2], i / 5)]]) K.rod(up(p, 22), up(q, 22), 0.28, 0.28, GREY, 4); units(P, 16, 4, 5); }   // (an open court of ducts under a steel frame)

  // ── the Lehman Wing, out in the park by itself: a low eight-sided brick-and-limestone ring round a glass pyramid ──
  { const L = Q([470, 577], [573, 546], [602, 562], [612, 612], [563, 703], [525, 699], [487, 709], [455, 607]), I = Q([497, 592], [562, 574], [594, 592], [598, 616], [563, 688], [530, 690], [507, 676], [486, 622]); K.prism(L, -3, 7, 0xc9b594, BROWN); hip(I, 7.1, 11.5, 0.62, GLASS, PALE); hip(inset(I, 0.6), 11.6, 17, 0.02, GLASS); for (const s of [0.6, 1]) for (const p of inset(I, s)) { const c = I.reduce((t, r) => [t[0] + r[0] / 8, t[1] + r[1] / 8], [0, 0]); K.rod(up(p, s === 1 ? 7.2 : 11.7), up(mix(c, p, s === 1 ? 0.62 : 0.02), s === 1 ? 11.6 : 17.1), 0.12, 0.12, WHITE, 4); } }

  const plain = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), glass = new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, shininess: 90, specular: 0x5a6468 });
  for (const m of K.meshes({ plain, glass, window: glass })) { m.position.set(ox, G, oz); g.add(m); }
  // after dark: its glass roofs lit from inside, the tall windows on the avenue warm, the stone washed by floodlights
  const own = new Map(), tone = m => { const c = m.color, L = (c.r + c.g + c.b) / 3; return m === glass ? [0xffcf8a, 0.6] : m === plain ? [0xffdcb0, 0.035] : L < 0.07 ? [0xffc77a, 0.55] : L > 0.3 ? [0xffdcb0, 0.09] : null; };
  g.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || !o.material.emissive || o.material.transparent) return; const m0 = o.material, t = tone(m0); if (!t) return;
    let m = own.get(m0); if (!m) { m = m0 === glass || m0 === plain ? m0 : m0.clone(); m.emissive.setHex(t[0]); m.emissiveIntensity = 0; own.set(m0, m); } o.material = m; o.onBeforeRender = () => { m.emissiveIntensity = t[1] * TOWN_NIGHT.value; }; });
}
