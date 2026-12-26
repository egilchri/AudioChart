// The Thames's bridges as themselves (v1350, asked: "improving the detail and quality of what we see as we fly along these
// tours"). bridges3d.js drew every one as a flat slab on posts, and the river's tours cross one every twenty seconds. It still
// lays their decks, roadways and cars (data/bridges/london.json: OpenStreetMap's lines); here is what carries them, and their
// parapets and lamps: the arches of Westminster, Lambeth, Vauxhall, Blackfriars, Southwark and Battersea in their own paint,
// the stone of Waterloo, Putney, Chiswick and Kew, the suspension bridges at Hammersmith, Chelsea and Albert, the railways'
// lattice girders and bowstrings, Hungerford's footbridges hung from leaning pylons, and the Millennium Bridge on its two
// forked piers. Numbers of spans, widths and paint from published accounts; heights fitted to the deck there already.
// Tower Bridge and London Bridge are londonlandmarks3d.js's.
import * as THREE from 'three';
import { mason, rubble } from './londonlandmarks3d.js';

const GRAN = 0xb3ada0, GRAN2 = 0xc6c0b2, PORT = 0xe2dccd, DARK = 0x3a3f42, WHITE = 0xeef0ee, GILT = 0xd4a636, BRICK = 0x8b6a55;
// kind: arch (iron or steel ribs under an open spandrel), stone (a solid face), truss, bow, susp, blade.
// n: spans over the water; rib, face, trim, rail: paint; dep: the deck's own depth at its edge
const SPEC = {
  'Westminster Bridge': { kind: 'arch', n: 7, rib: 0x5f8f72, face: 0x86ad93, trim: 0xa9c4ae, rail: 0x6d9a7e, web: 'gothic', pier: GRAN, lamps: 'triple', lamp: 0x4f7d63 },
  'Lambeth Bridge': { kind: 'arch', n: 5, rib: 0xa33a34, face: 0xc05a4c, trim: 0xd9b36a, rail: 0xb5483f, web: 'plate', pier: GRAN2, lamps: 'single', lamp: 0xa33a34, ends: 'obelisk' },
  'Vauxhall Bridge': { kind: 'arch', n: 5, rib: 0xb0462f, face: 0xc98a3a, trim: 0xe0b55c, rail: 0xb0462f, web: 'posts', pier: GRAN, lamps: 'single', lamp: 0x8a3a2a, figures: true },
  'Blackfriars Bridge': { kind: 'arch', n: 5, rib: 0xb23f38, face: 0xe9e2d6, trim: 0xb23f38, rail: 0xe9e2d6, web: 'posts', pier: GRAN, column: 0x9c3f37, lamps: 'single', lamp: 0xb23f38 },
  'Southwark Bridge': { kind: 'arch', n: 5, rib: 0x4f7f62, face: 0xd9c25a, trim: 0x4f7f62, rail: 0x5c8a6b, web: 'posts', pier: GRAN2, turret: true, lamps: 'triple', lamp: 0x3f6b52 },
  'Battersea Bridge': { kind: 'arch', n: 5, rib: 0x2f5a48, face: 0x3a6653, trim: GILT, rail: 0x3a6653, web: 'gothic', pier: GRAN, lamps: 'single', lamp: 0x2f4a3e },
  'Grosvenor Bridge': { kind: 'arch', n: 5, rib: 0x7d8f9a, face: 0x93a3ac, trim: 0xb4c0c6, rail: 0x7d8f9a, web: 'posts', pier: GRAN2 },
  'Battersea Railway Bridge': { kind: 'arch', n: 5, rib: 0x8f8a80, face: 0xa59f92, trim: 0xc2bcae, rail: 0x8f8a80, web: 'lattice', pier: GRAN2 },
  'Blackfriars Railway Bridge': { kind: 'arch', n: 5, rib: 0xa04a3c, face: 0xb8b2a6, trim: 0x8c4236, rail: 0xb8b2a6, web: 'posts', pier: GRAN, roof: true, relics: 0xa8382f },
  'Waterloo Bridge': { kind: 'stone', n: 5, face: PORT, soffit: 0xb9b4a8, pier: PORT, slim: true, rail: 0xd2cdbf, metal: true, lamps: 'single', lamp: 0xb9bcb8 },
  'Putney Bridge': { kind: 'stone', n: 5, face: 0xcfc8b8, soffit: 0x9d978a, pier: 0xc6bfae, rail: 0xd6cfbf, lamps: 'triple', lamp: 0x4a4f4c },
  'Chiswick Bridge': { kind: 'stone', n: 3, face: PORT, soffit: 0xb0aa9d, pier: PORT, rail: PORT, lamps: 'single', lamp: 0x6d716d },
  'Kew Bridge': { kind: 'stone', n: 3, face: 0xc9c3b5, soffit: 0x98938a, pier: 0xbfb9ab, rail: 0xd0cabc, lamps: 'single', lamp: 0x4a4f4c },
  'Richmond Bridge': { kind: 'stone', n: 5, face: PORT, soffit: 0xb0aa9d, pier: PORT, rail: PORT, lamps: 'single', lamp: 0x3d4240 },
  'Twickenham Bridge': { kind: 'stone', n: 3, face: 0xc7c1b4, soffit: 0x9b968c, pier: 0xc7c1b4, rail: 0x7f9a86 },
  'Wandsworth Bridge': { kind: 'stone', n: 3, face: 0x8fa6b5, soffit: 0x6d8290, pier: GRAN2, rail: 0x7c94a4, flat: true, lamps: 'single', lamp: 0x7c94a4 },
  'Hungerford Bridge': { kind: 'truss', n: 6, high: 4.6, col: 0x87908c, pier: 0x7b837f, footbridges: true },
  'Cannon Street Railway Bridge': { kind: 'truss', n: 5, plate: true, doric: true, high: 1.9, col: 0x9fb3a2, pier: 0xb9c2b4 },
  'Fulham Railway Bridge': { kind: 'truss', n: 5, high: 4, col: 0x8d9a92, pier: 0x8a8f8a },
  'Kew Railway Bridge': { kind: 'truss', n: 5, high: 3.4, col: 0x7f9a86, pier: 0x8a988c, cap: true },
  'Barnes Railway Bridge': { kind: 'bow', n: 3, high: 7.5, col: 0x8c9691, pier: BRICK },
  'Albert Bridge': { kind: 'susp', look: 'albert', span: 117, top: 25, col: 0xf0dcd6, rail: 0xe9bfc0, lamps: 'single', lamp: 0xe9bfc0 },
  'Chelsea Bridge': { kind: 'susp', look: 'chelsea', span: 101, top: 27, col: 0xf0efe9, rail: 0xb8433c, lamps: 'single', lamp: 0x5c7fa0 },
  'Hammersmith Bridge': { kind: 'susp', look: 'hammersmith', span: 122, top: 25, col: 0x5b7d5c, rail: 0x6b8c69, lamps: 'single', lamp: 0x4f6f50 },
  'Millennium Bridge': { kind: 'blade', col: 0xc9ced1 },
};
// (weathered: the paint a quarter of the way to its own grey, or the picture's tone makes toys of them)
for (const S of Object.values(SPEC)) for (const k of ['rib', 'face', 'trim', 'rail', 'column', 'col', 'relics']) if (S[k] != null) { const c = new THREE.Color(S[k]), g = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; S[k] = c.lerp(new THREE.Color(g, g, g), 0.27).getHex(); }
export const dressed = B => SPEC[B.short];

// one bridge: P its deck's points (metres, the scene's axes), B its record → its mason's meshes about its own middle
function build(P, B, S) {
  const M = mason(), L = mason(), mid = P[P.length >> 1], ox = mid.x, oz = mid.z, len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
  // along the deck: s metres from its start → its place, its way (t) and its side (n)
  const at = s => { let i = 1; while (i < P.length - 1 && len[i] < s) i++; const a = P[i - 1], b = P[i], l = len[i] - len[i - 1] || 1, f = (s - len[i - 1]) / l, t = [(b.x - a.x) / l, (b.z - a.z) / l]; return { x: a.x + (b.x - a.x) * f - ox, z: a.z + (b.z - a.z) * f - oz, h: a.h + (b.h - a.h) * Math.max(0, Math.min(1, f)), t, n: [-t[1], t[0]] }; };
  const V = (s, off, y) => { const q = at(s); return [q.x + q.n[0] * off, y, q.z + q.n[1] * off]; }, nrm = (s, k) => { const n = at(s).n; return [n[0] * k, 0, n[1] * k]; };
  const top = Math.max(...P.map(p => p.h)), wet = P.map((p, i) => p.h > top - 0.6 ? len[i] : -1).filter(v => v >= 0), s0 = Math.max(0, wet[0] - 3), s1 = Math.min(len.at(-1), wet.at(-1) + 3), W = s1 - s0, w2 = B.w / 2, dep = B.depth;
  const strip = (k, a, b, off, y0, y1, col, o, T = M) => T.quad(k, V(a, off, y0(a)), V(b, off, y0(b)), V(b, off, y1(b)), V(a, off, y1(a)), col, o);
  const deck = s => at(s).h, under = s => at(s).h - dep;
  // parapets both sides, their posts, and lamps
  const rails = (col, { solid = false, a = 0, b = len.at(-1), step = 6, h = 1.15 } = {}) => {
    const n = Math.max(2, Math.round((b - a) / step)); for (const k of [-1, 1]) for (let i = 0; i < n; i++) {
      const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, off = k * (w2 - 0.1);
      if (solid) { strip('plain', p, q, off + k * 0.15, s => deck(s) - 0.1, s => deck(s) + h, col, nrm(p, k)); strip('plain', p, q, off - k * 0.2, s => deck(s), s => deck(s) + h, col, nrm(p, -k)); M.quad('plain', V(p, off + k * 0.15, deck(p) + h), V(q, off + k * 0.15, deck(q) + h), V(q, off - k * 0.2, deck(q) + h), V(p, off - k * 0.2, deck(p) + h), col, [0, 1, 0]); }
      else { M.rod(V(p, off, deck(p) + h), V(q, off, deck(q) + h), 0.09, col); strip('plain', p, q, off, s => deck(s) + 0.1, s => deck(s) + h * 0.72, col, nrm(p, k)); }
      M.rod(V(p, off, deck(p)), V(p, off, deck(p) + h + 0.15), 0.13, col);
    }
  };
  const lamps = (kind, col, step = 30) => { const n = Math.max(2, Math.round(W / step)); for (let i = 0; i <= n; i++) for (const k of [-1, 1]) {
    const s = s0 + W * i / n, off = k * (w2 - 0.35), y = deck(s), H = kind === 'triple' ? 4.6 : 6.2, q = at(s); M.rod(V(s, off, y), V(s, off, y + H), 0.09, col, 5); M.rod(V(s, off, y), V(s, off, y + 1.6), 0.2, col, 6);
    const globe = (d, h, r) => { const p = V(s + d, off, y + h); L.turn('plain', p[0], p[2], [[0, p[1] - r], [r * 0.9, p[1] - r * 0.4], [r * 0.9, p[1] + r * 0.4], [0, p[1] + r]], 6, 0xf6f1df); };
    globe(0, H + 0.25, 0.32); if (kind === 'triple') for (const d of [-0.75, 0.75]) { M.rod(V(s, off, y + H - 1), V(s + d, off, y + H - 0.8), 0.05, col); globe(d, H - 0.5, 0.26); }
  } };
  const pierAt = (s, half, long, y1, col, { y0 = -9, nose = true, k = 'stone' } = {}) => {   // a pier across the deck, its ends pointed up and down stream
    const q = at(s), pt = (u, v) => [q.x + q.t[0] * u + q.n[0] * v, q.z + q.t[1] * u + q.n[1] * v], e = nose ? half * 1.5 : 0;
    M.prism(k, [pt(-half, -long), ...(nose ? [pt(0, -long - e)] : []), pt(half, -long), pt(half, long), ...(nose ? [pt(0, long + e)] : []), pt(-half, long)], y0, y1, col, col); };
  const turnAt = (s, off, prof, n, col, T = M) => { const p = V(s, off, 0); T.turn('plain', p[0], p[2], prof, n, col); };
  const box = (s, off, y0, y1, along, across, col, k = 'plain', T = M) => { const q = at(s); T.box(k, q.x + q.n[0] * off, q.z + q.n[1] * off, y0, y1, along, across, col, q.t, true); };

  if (S.kind === 'arch' || S.kind === 'stone') {
    const n = S.n, pw = S.slim ? 1.7 : S.kind === 'stone' ? 2.6 : 2.1, spring = S.flat ? 5.4 : S.kind === 'stone' ? 1.6 : 2.2, crown = u => under(u) - 0.55;
    // the middle spans a little longer than the ends', as they are
    const wts = Array.from({ length: n }, (_, i) => 1 + 0.16 * (1 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2 || 1))), sum = wts.reduce((a, b) => a + b, 0), E = [s0]; for (const w of wts) E.push(E.at(-1) + W * w / sum);
    for (let i = 0; i < n; i++) {
      const a = E[i] + (i ? pw : 0.5), b = E[i + 1] - (i < n - 1 ? pw : 0.5), N = 20, y = s => { const q = Math.max(-1, Math.min(1, (s - a) / (b - a) * 2 - 1)); return spring + (crown((a + b) / 2) - spring) * (S.kind === 'stone' && !S.flat ? Math.sqrt(1 - q * q) ** 0.9 : 1 - q * q); }, rib = S.kind === 'stone' ? 0.8 : 0.9;
      for (let j = 0; j < N; j++) {
        // (closer together at the springing, where a round arch bends hardest)
        const f = t => a + (b - a) * (1 - Math.cos(Math.PI * t)) / 2, p = f(j / N), q = f((j + 1) / N), rt = s => Math.min(under(s), y(s) + rib);
        for (const k of [-1, 1]) {
          const o = nrm(p, k), off = k * w2;
          strip('plain', p, q, off + k * 0.22, y, rt, S.kind === 'stone' ? new THREE.Color(S.face).multiplyScalar(0.86).getHex() : S.rib, o);
          if (S.kind === 'stone' || S.web === 'plate' || S.web === 'gothic') strip(S.kind === 'stone' && !S.flat ? 'stone' : 'plain', p, q, off + k * 0.05, rt, under, S.face, o);
        }
        M.quad('plain', V(p, -w2 - 0.2, y(p)), V(q, -w2 - 0.2, y(q)), V(q, w2 + 0.2, y(q)), V(p, w2 + 0.2, y(p)), S.soffit ?? new THREE.Color(S.rib).multiplyScalar(0.62).getHex(), [0, -1, 0]);
        if (S.kind === 'arch' && S.web !== 'plate' && S.web !== 'gothic') M.quad('plain', V(p, -w2, rt(p)), V(q, -w2, rt(q)), V(q, w2, rt(q)), V(p, w2, rt(p)), S.rib, [0, 1, 0]);
      }
      if (S.kind === 'arch') {   // the spandrels: posts, a lattice, or tracery on a plate
        const m = Math.max(8, Math.round((b - a) / 2.6)); for (let j = 1; j < m; j++) { const s = a + (b - a) * j / m, s2 = a + (b - a) * (j + 1) / m, lo = y(s) + rib, hi = under(s); if (hi - lo < 0.5) continue;
          for (const k of [-1, 1]) { const off = k * (w2 + 0.12); M.rod(V(s, off, lo), V(s, off, hi), 0.13, S.web === 'gothic' ? S.rib : S.face); if (S.web === 'lattice' && j < m - 1) { const l2 = Math.min(under(s2), y(s2) + rib); M.rod(V(s, off, lo), V(s2, off, under(s2)), 0.1, S.face); M.rod(V(s, off, hi), V(s2, off, l2), 0.1, S.face); }
            if (S.web === 'gothic' && hi - lo > 1.6) { const c = V(s + (b - a) / m / 2, off, 0), o = at(s).n; M.light(c[0], c[2], [o[0] * k, o[1] * k], lo + 0.5, 1.5, hi - lo - 0.8, new THREE.Color(S.face).multiplyScalar(0.55).getHex(), 'pointed', 0.05); } } }
      }
    }
    for (let i = 1; i < n; i++) {   // the piers
      const s = E[i], y = deck(s); pierAt(s, pw, w2 + 0.6, spring + 0.3, S.pier); pierAt(s, pw + 0.35, w2 + 1, 0.9, new THREE.Color(S.pier).multiplyScalar(0.8).getHex());
      if (S.slim) { pierAt(s, pw * 0.75, w2 - 1.5, y - dep, S.pier, { nose: false }); continue; }
      pierAt(s, pw * 0.96, w2 - 0.2, y - 0.4, S.pier, { nose: false });
      for (const k of [-1, 1]) {
        const off = k * (w2 + 0.7);
        if (S.column) { turnAt(s, k * (w2 + 1.5), [[1.75, spring], [1.75, spring + 0.8], [1.3, spring + 1.1], [1.2, y - 1.7], [1.9, y - 0.7], [1.9, y - 0.2]], 14, S.column); box(s, k * (w2 + 1), y - 0.4, y + 1.35, 2.3, 1.6, PORT); }
        else { box(s, off, spring, y + 1.3, pw * 0.8, 0.95, S.pier, 'stone'); box(s, off, y + 1.3, y + 1.6, pw * 0.95, 1.1, GRAN2); }
        if (S.turret) { box(s, off, y + 1.3, y + 4.3, 1.5, 1.2, S.pier); box(s, off, y + 4.3, y + 4.8, 1.8, 1.5, GRAN2); }
        if (S.figures) { turnAt(s, k * (w2 + 1.55), [[0.9, y - 5.2], [0.9, y - 4.7], [0.55, y - 4.6], [0.62, y - 3], [0.7, y - 2.2], [0.3, y - 1.5], [0.3, y - 1], [0, y - 0.8]], 8, 0x4b5147); }   // (Drury's and Pomeroy's bronzes, facing up and down stream)
      }
    }
    if (S.kind === 'arch') for (const k of [-1, 1]) { const N = Math.round(W / 8); for (let j = 0; j < N; j++) strip('plain', s0 + W * j / N, s0 + W * (j + 1) / N, k * (w2 + 0.14), s => under(s), s => under(s) + 0.45, S.trim, nrm(s0, k)); }
    for (const s of [s0 - 1.5, s1 + 1.5]) if (s > 0 && s < len.at(-1)) pierAt(s, 3, w2 + 1.4, Math.max(2, deck(s) - 0.3), S.pier, { nose: false });   // the abutments
    if (S.ends === 'obelisk') for (const s of [s0 - 1, s1 + 1]) for (const k of [-1, 1]) { const y = deck(s), p = V(s, k * (w2 + 0.2), 0); box(s, k * (w2 + 0.2), y, y + 3, 1.1, 1.1, GRAN2); M.turn('plain', p[0], p[2], [[1.1, y + 3], [0.55, y + 11]], 4, GRAN2, Math.PI / 4); M.turn('plain', p[0], p[2], [[0.35, y + 11], [0.75, y + 11.6], [0.6, y + 12.4], [0, y + 13.1]], 8, 0xb9a26a); }
    rails(S.rail, { solid: S.kind === 'stone' && !S.metal && !S.flat });
    if (S.relics) for (let i = 1; i < n; i++) for (const d of [0, 1]) { const off = blackfriarsSide * (w2 + 6 + d * 9), s = E[i]; pierAt(s, 2.4, 0.1, 0, GRAN, { nose: false }); turnAt(s, off, [[2.4, -9], [2.4, 1.2], [1.75, 1.6], [1.6, 7.6], [2.3, 8.6], [2.3, 9.4], [0, 9.4]], 16, S.relics); }   // what's left of the first railway bridge (1864, taken down 1985): its red columns, standing by themselves
    if (S.roof) { const N = Math.round(W / 9), a = s0 + 4, b = s1 - 4; for (let j = 0; j < N; j++) { const p = a + (b - a) * j / N, q = a + (b - a) * (j + 0.94) / N; for (const k of [-1, 1]) { const lo = s => deck(s) + 6, hi = s => deck(s) + 8.2; M.quad('plain', V(p, k * (w2 + 0.6), lo(p)), V(q, k * (w2 + 0.6), lo(q)), V(q, k * 0.6, hi(q)), V(p, k * 0.6, hi(p)), 0x2f4256, [0, 1, 0]); M.rod(V(p, k * (w2 - 0.3), deck(p)), V(p, k * (w2 - 0.3), lo(p) + 0.1), 0.16, 0xdfe3e4); } M.rod(V(p, -w2, deck(p) + 6), V(p, w2, deck(p) + 6), 0.14, 0xdfe3e4); } }   // the station's roof, solar panels its whole length
  }
  if (S.kind === 'truss' || S.kind === 'bow') {
    const n = S.n;
    for (let i = 1; i < n; i++) { const s = s0 + W * i / n, y = under(s); for (const k of B.w > 20 ? [-1, -0.33, 0.33, 1] : [-1, 1]) turnAt(s, k * (w2 - 1.2), S.doric ? [[2.5, -9], [2.5, 1.4], [2.1, 1.8], [1.95, 2.2], [1.7, y - 1.9], [1.95, y - 1.8], [1.75, y - 1.6], [2.5, y - 0.8], [2.5, y]] : [[2, -9], [2, 1], [1.6, 1.3], [1.6, y - 1.2], [S.cap ? 2.3 : 1.9, y - 0.6], [S.cap ? 2.3 : 1.9, y]], 12, S.pier); if (S.kind === 'bow') pierAt(s, 1.8, w2 + 0.8, y - 0.2, S.pier); else M.rod(V(s, -w2 + 1.2, y - 2), V(s, w2 - 1.2, y - 2), 0.35, S.pier); }
    for (const s of [s0 - 1, s1 + 1]) pierAt(s, 2.6, w2 + 1, under(s), BRICK, { nose: false });
    for (const k of [-1, 1]) for (let i = 0; i < n; i++) {
      const a = s0 + W * i / n, b = s0 + W * (i + 1) / n, off = k * (w2 + 0.1), m = Math.max(6, Math.round((b - a) / 4)), H = f => S.kind === 'bow' ? 0.6 + S.high * 4 * f * (1 - f) : S.high;
      for (let j = 0; j < m; j++) { const p = a + (b - a) * j / m, q = a + (b - a) * (j + 1) / m, hp = deck(p) + H(j / m), hq = deck(q) + H((j + 1) / m);
        if (S.plate) { strip('plain', p, q, off, s => under(s) - 0.4, s => deck(s) + S.high, S.col, nrm(p, k));
          // (its deep plate girder: a flange top and bottom, a stiffener every two metres, a rail along the top)
          for (const y of [s => under(s) - 0.4, s => deck(s) + S.high]) { const o = off + k * 0.5; M.quad('plain', V(p, off, y(p) + 0.1), V(q, off, y(q) + 0.1), V(q, o, y(q) + 0.1), V(p, o, y(p) + 0.1), S.col, [0, 1, 0]); strip('plain', p, q, o, s => y(s) - 0.12, s => y(s) + 0.1, S.col, nrm(p, k)); }
          M.rod(V((p + q) / 2, off + k * 0.1, under(p)), V((p + q) / 2, off + k * 0.1, hp), 0.14, S.col); M.rod(V(p, off, hp + 1), V(q, off, hq + 1), 0.05, S.col, 3); M.rod(V(p, off, hp), V(p, off, hp + 1), 0.05, S.col, 3);
          M.rod(V(p, off, under(p)), V(p, off, hp), 0.16, S.col); continue; }
        M.rod(V(p, off, hp), V(q, off, hq), 0.3, S.col); M.rod(V(p, off, under(p) + 0.3), V(q, off, under(q) + 0.3), 0.3, S.col); M.rod(V(p, off, under(p) + 0.3), V(p, off, hp), 0.16, S.col);
        if (S.kind === 'truss' || (j && j < m - 1)) { M.rod(V(p, off, deck(p)), V(q, off, hq), 0.12, S.col); M.rod(V(p, off, hp), V(q, off, deck(q)), 0.12, S.col); } }
      M.rod(V(b, off, under(b)), V(b, off, deck(b) + H(1)), 0.4, S.col);
    }
    if (S.footbridges) for (const k of [-1, 1]) {   // the Golden Jubilee Bridges (2002): white decks each side, hung on rods from pylons leaning out over the river
      const c = k * (w2 + 8), N = 40, y = s => deck(s) + 0.4; for (let j = 0; j < N; j++) { const p = s0 - 6 + (W + 12) * j / N, q = s0 - 6 + (W + 12) * (j + 1) / N; for (const [d, col, o] of [[0, 0xd9dad6, 1], [-0.45, 0xb9bdbc, -1]]) M.quad('plain', V(p, c - 2.35, y(p) + d), V(q, c - 2.35, y(q) + d), V(q, c + 2.35, y(q) + d), V(p, c + 2.35, y(p) + d), col, [0, o, 0]); for (const e of [-2.35, 2.35]) { strip('plain', p, q, c + e, s => y(s) - 0.45, s => y(s) + 0.05, WHITE, nrm(p, Math.sign(e))); M.rod(V(p, c + e, y(p) + 1.15), V(q, c + e, y(q) + 1.15), 0.05, 0xc9cdcd); M.rod(V(p, c + e, y(p)), V(p, c + e, y(p) + 1.15), 0.05, 0xc9cdcd); } }
      for (let i = 0; i <= n; i++) { const s = s0 + W * (i + (k > 0 ? 0 : 0)) / n; if (i === 0 || i === n) { if (i) continue; } const f = V(s, c + k * 2.2, -2), t = V(s, c + k * 9.5, 31), g = a => f.map((v, j) => v + (t[j] - v) * a); if (i) turnAt(s, c + k * 1.6, [[2.2, -9], [2.2, 2.6], [0, 2.6]], 12, 0xc4c4bd); M.rod(g(0), g(0.5), 0.5, WHITE, 8); M.rod(g(0.5), g(1), 0.36, WHITE, 8);
        for (const d of [-22, -15, -8, 8, 15, 22]) if (s + d > s0 - 6 && s + d < s1 + 6) M.rod(g(0.98), V(s + d, c + k * 2.35, y(s + d)), 0.07, WHITE, 3); M.rod(g(0.98), V(s, c - k * 2.35, y(s)), 0.08, WHITE, 3); }
    }
  }
  if (S.kind === 'susp') {
    const c = (s0 + s1) / 2, T = [c - S.span / 2, c + S.span / 2], off = w2 + (S.look === 'albert' ? 0.9 : 0.6), y1 = S.top;
    for (const s of T) {
      const d = deck(s); pierAt(s, 2.6, w2 + 2, 3, S.look === 'chelsea' ? GRAN2 : GRAN); box(s, 0, 3, d - dep, 1.6, w2 + 0.6, S.look === 'albert' ? 0xb9c7bd : S.look === 'chelsea' ? GRAN2 : S.col);
      for (const k of [-1, 1]) {
        if (S.look === 'albert') {   // each side a cluster of slim octagonal shafts about a stout one, in pink, cream, blue and green, a lantern on top
          turnAt(s, k * off, [[1.35, 3], [1.35, d], [0.75, d + 0.6], [0.7, y1 - 2.4], [1.2, y1 - 1.6], [1.2, y1 - 0.9]], 8, 0xf2e6df); for (const [u, v] of [[-1.05, -1.05], [1.05, -1.05], [-1.05, 1.05], [1.05, 1.05]]) turnAt(s + u, k * off + v, [[0.3, d], [0.27, y1 - 1.8]], 6, u * v > 0 ? 0xe9b9bf : 0xc3d6cf);
          for (const h of [d + 5, d + 10]) turnAt(s, k * off, [[1.5, h - 0.25], [1.65, h], [1.5, h + 0.25]], 8, 0xc3d6cf); turnAt(s, k * off, [[1.3, y1 - 0.9], [0.9, y1 + 0.3], [0.7, y1 + 1.6], [0.95, y1 + 1.8], [0.25, y1 + 2.9], [0.08, y1 + 4.4]], 8, 0xe9b9bf);
        } else if (S.look === 'hammersmith') {   // iron-cased towers under mansard caps, picked out in gold
          box(s, k * off, d - 1, y1 - 4, 1.7, 1.5, S.col); box(s, k * off, d + 2.4, d + 2.9, 1.95, 1.75, GILT); box(s, k * off, y1 - 4, y1 - 3.3, 2.2, 2, 0x7f9d74); const p = V(s, k * off, 0), a = Math.atan2(at(s).t[1], at(s).t[0]); M.turn('plain', p[0], p[2], [[2.7, y1 - 3.3], [1.7, y1 - 0.4], [0.5, y1 + 0.2], [0.12, y1 + 2.6]], 4, 0x4c6b4e, a + Math.PI / 4); for (const u of [-1, 1]) turnAt(s + u * 1.8, k * off + k * 1.5, [[0.35, y1 - 3.3], [0.1, y1 - 1.4]], 5, GILT);
        } else { box(s, k * off, d - 2, y1, 0.75, 0.65, S.col); box(s, k * off, y1 - 0.2, y1 + 0.5, 1, 0.9, 0xb8433c); turnAt(s, k * off, [[0.5, y1 + 0.5], [0.25, y1 + 1.6], [0, y1 + 2]], 6, GILT); }
      }
      if (S.look === 'albert') { for (const h of [y1 - 3, y1 - 5.4]) M.rod(V(s, -off, h), V(s, off, h), 0.3, 0xf2e6df, 6); for (let j = 0; j < 7; j++) { const a = -off + 2 * off * j / 7, b = a + 2 * off / 7; M.rod(V(s, a, y1 - 5.4), V(s, b, y1 - 3), 0.12, 0xe9b9bf); M.rod(V(s, a, y1 - 3), V(s, b, y1 - 5.4), 0.12, 0xe9b9bf); } }
      else if (S.look === 'hammersmith') { box(s, 0, y1 - 7, y1 - 4, 1.1, off - 1.2, S.col); box(s, 0, y1 - 4.1, y1 - 3.7, 1.3, off - 1.2, GILT); for (const k of [-1, 1]) M.light(V(s + k * 1.15, 0, 0)[0], V(s + k * 1.15, 0, 0)[2], [at(s).t[0] * k, at(s).t[1] * k], y1 - 6.5, 2.2, 2.1, GILT, 'round', 0.05); }
    }
    // the cables, hung between, and the hangers; Albert's straight stays fanning from the tower heads
    for (const k of [-1, 1]) {
      const hang = (a, ya, b, yb, sag, m) => { let prev = null; for (let j = 0; j <= m; j++) { const f = j / m, s = a + (b - a) * f, h = ya + (yb - ya) * f - 4 * sag * f * (1 - f), p = V(s, k * off, h); if (prev) M.rod(prev, p, S.look === 'hammersmith' ? 0.38 : S.look === 'chelsea' ? 0.3 : 0.2, S.col, 6); prev = p; if (j && j < m && h > deck(s) + 1.2) M.rod(p, V(s, k * off, deck(s) - 0.4), 0.09, S.col, 3); } };
      const a = Math.max(1, s0 - 2), b = Math.min(len.at(-1) - 1, s1 + 2), yt = y1 - (S.look === 'hammersmith' ? 3.4 : S.look === 'albert' ? 1.4 : 0.3); hang(T[0], yt, T[1], yt, yt - deck(c) - 1.6, 28); hang(a, deck(a) + 1, T[0], yt, 1.6, 12); hang(T[1], yt, b, deck(b) + 1, 1.6, 12);
      if (S.look === 'albert') for (const s of T) for (const u of [-1, 1]) for (const d of [12, 22, 32, 42]) { const e = Math.max(a, Math.min(b, s + u * d)); M.rod(V(s, k * off, yt), V(e, k * off, deck(e)), 0.13, S.col); }
      const N = Math.round(W / 6); for (let j = 0; j < N; j++) strip('plain', s0 + W * j / N, s0 + W * (j + 1) / N, k * (w2 + 0.12), s => under(s), s => deck(s) + 0.1, S.look === 'albert' ? 0xc3d6cf : S.look === 'chelsea' ? 0x5c7fa0 : S.col, nrm(s0, k));   // the stiffening girder
      if (S.look === 'albert') pierAt(c, 1.4, 0.2, 2, GRAN); }
    if (S.look === 'albert') for (const k of [-1, 1]) turnAt(c, k * (w2 - 1.5), [[1.5, -9], [1.5, 2.4], [1, 2.8], [1, under(c)]], 12, 0xb9b5aa);   // (two concrete props under the middle since 1973)
    rails(S.rail);
  }
  if (S.kind === 'blade') {   // the Millennium Bridge (2000): spans of 81, 144 and 108 m from the north bank; eight cables, four a side, dipping no more than a man's height
    const south = P[0].z > P.at(-1).z, c = (s0 + s1) / 2, d = south ? -1 : 1, T = [c - d * 78, c + d * 66].sort((a, b) => a - b), a = Math.max(0.5, s0 - 8), b = Math.min(len.at(-1) - 0.5, s1 + 8);
    for (const s of T) { pierAt(s, 2.2, 7, 1.4, 0xb9bab4); const h = deck(s); for (const k of [-1, 1]) { M.rod(V(s, 0, 1), V(s, k * 8, h + 1.7), 0.75, 0xc3c8ca, 8); M.rod(V(s, k * 8, h + 1.7), V(s, k * 8.6, h + 2.1), 0.5, 0xc3c8ca, 8); } M.rod(V(s, 0, -4), V(s, 0, 2), 2, 0xb9bab4, 10); }
    const E = [[a, deck(a) + 0.2], ...T.map(s => [s, deck(s) + 2]), [b, deck(b) + 0.2]];
    for (const k of [-1, 1]) for (const e of [0, 0.55, 1.1, 1.65]) for (let i = 0; i < 3; i++) { const [p, yp] = E[i], [q, yq] = E[i + 1], m = 14, sag = i === 1 ? 2.3 : 1, off = f => k * (i === 1 ? 8.4 - e - 3 * 4 * f * (1 - f) : i === 0 ? 3.4 + (5 - e) * f : 8.4 - e - (5 - e) * f); let prev = null; for (let j = 0; j <= m; j++) { const f = j / m, s = p + (q - p) * f, h = V(s, off(f), yp + (yq - yp) * f - 4 * sag * f * (1 - f)); if (prev) M.rod(prev, h, 0.1, 0xdfe3e5); prev = h; } }
    const N = Math.round((b - a) / 8); for (let j = 1; j < N; j++) { const s = a + (b - a) * j / N, i = s < T[0] ? 0 : s < T[1] ? 1 : 2, f = (s - E[i][0]) / (E[i + 1][0] - E[i][0]), sag = i === 1 ? 2.3 : 1, h = E[i][1] + (E[i + 1][1] - E[i][1]) * f - 4 * sag * f * (1 - f), o = i === 1 ? 7.6 - 12 * f * (1 - f) : i === 0 ? 3.4 + 4.2 * f : 7.6 - 4.2 * f; for (const k of [-1, 1]) M.rod(V(s, k * 1.9, deck(s) - 0.7), V(s, k * o, h), 0.14, 0xb9c0c3); M.rod(V(s, -1.9, deck(s) - 0.8), V(s, 1.9, deck(s) - 0.8), 0.14, 0xb9c0c3); }
    rails(0xc9ced1, { step: 5, h: 1.2 });
  }
  if (S.lamps) lamps(S.lamps, S.lamp ?? DARK);
  return { M, L, x: ox, z: oz };
}
// the old railway columns at Blackfriars stand on the road bridge's side of the new one: up river, whichever way its line runs
let blackfriarsSide = 1;

// laid: [{ P, B }] → { group, night(k), update(cam) }: each built when she's first near, one a frame
export function dressBridges(laid) {
  const group = new THREE.Group(); group.name = "The Thames's bridges";
  const mk = () => { const o = { vertexColors: true, side: THREE.DoubleSide, emissive: 0xe6ddcc, emissiveIntensity: 0.12 }; return { stone: new THREE.MeshLambertMaterial({ ...o, map: rubble() }), plain: new THREE.MeshLambertMaterial(o) }; }, mats = mk(), lamp = { plain: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xffe6b0, emissiveIntensity: 0.1 }) };
  for (const m of [mats.stone, mats.plain, lamp.plain]) m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;'); };
  const list = laid.map(o => { const m = o.P[o.P.length >> 1], g = new THREE.Group(); g.position.set(m.x, 0, m.z); g.visible = false; group.add(g); return { ...o, g, built: false }; });
  return { group,
    night(k) { k = Math.min(1, k); for (const m of [mats.stone, mats.plain]) m.emissiveIntensity = 0.12 + 0.2 * k; lamp.plain.emissiveIntensity = 0.1 + 1.6 * k; },
    update(cam) { let one = false; for (const o of list) { const d = Math.hypot(o.g.position.x - cam.x, cam.y, o.g.position.z - cam.z), near = d < 12000; if (near && !o.built && !one && d < 9000) { one = o.built = true; const a = o.P[0], b = o.P.at(-1); blackfriarsSide = Math.sign(b.z - a.z) || 1; const R = build(o.P, o.B, SPEC[o.B.short]); for (const q of [...R.M.meshes(mats), ...R.L.meshes(lamp)]) o.g.add(q); } o.g.visible = near && o.built; } } };
}
