// London's streets ("mowing the lawn", after San Francisco's: sfstreets3d.js), laid by streets3d.js's own tools, road by
// road: pavements in York stone out to the house fronts, or a narrower one and front gardens behind low walls where the
// houses stand back (gl, gr: design/london/fit_streets.py); grey asphalt; white dashes down the middle and between lanes,
// double yellow lines along the main roads, give-way lines where a side street meets one. The roadways lie over the
// pavements everywhere, so a junction is clear of kerbs whichever way it's drawn. Then the parked cars, on the left, ours
// and never moving; and where the data has them, OpenStreetMap's crossings and bus lanes and the borough's street trees.
import * as THREE from 'three';
import { kit, PAINT, laid } from './sfstreets3d.js';

export const lift = { mall: 0.22, walk: 0.3, road: 0.37, paint: 0.43 };
const WHITE = [0.8, 0.8, 0.76], YELLOW = [0.74, 0.55, 0.1], BUS = [0.17, 0.075, 0.065], WALLS = [[0.33, 0.17, 0.11], [0.4, 0.33, 0.23], [0.6, 0.58, 0.53], [0.05, 0.1, 0.03], [0.045, 0.085, 0.028]];
let M = null;
export function mats(base) {
  if (M) return M;
  const off = (m, k) => { m.polygonOffset = true; m.polygonOffsetFactor = -1 - k; m.polygonOffsetUnits = -2 - 2 * k; return m; };
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { const v = 158 + rnd() * 24 | 0; c.fillStyle = `rgb(${v},${v - 2},${v - 8})`; c.fillRect(x * 21.33 + (y % 2) * 10.6, y * 16, 20.4, 15.2); }   // paving slabs, 60 by 75 cm or so
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 2); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mall = base.mall.clone(); mall.color.setRGB(0.75, 0.62, 0.72); const road = base.road.clone(); road.color.setRGB(1.55, 1.53, 1.5);
  return (M = { mall: off(mall, 0), walk: off(new THREE.MeshLambertMaterial({ map: tex }), 1), curb: off(new THREE.MeshLambertMaterial({ color: 0xa9a69d }), 2), road: off(road, 3), paint: off(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 4) });
}
const hash = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };

// one road: o = streets3d.js's { r, Q, N, L, B, strip, at, lights }
export function road({ r, Q, N, L, B, strip, at, lights }) {
  const hw = r.w / 2, svc = r.c === 'ser', big = r.c === 'mot' || r.c === 'tru', quiet = r.c === 'res' || r.c === 'unc' || r.c === 'liv';
  const js = Q.filter(q => q.j).map(q => ({ s: q.s, h: q.j / 2 })), clear = (a, b, m) => js.every(j => b < j.s - j.h - m || a > j.s + j.h + m);
  if (!svc && !big && !r.nw && r.sw) for (const sd of r.sw === 'b' ? [-1, 1] : r.sw === 'l' ? [-1] : [1]) {
    const gap = (sd < 0 ? r.gl : r.gr) ?? 99, far = gap > 90, close = gap <= (r.m || r.ct ? 11 : 4.6), pv = close ? Math.max(1.4, gap + 0.5) : 2.4, o0 = sd * (hw - 0.05), o1 = sd * (hw + pv);
    strip(B.walk, Q, N, o0, o1, 0, L, lift.walk); strip(B.curb, Q, N, sd * hw, sd * (hw + 0.16), 0, L, lift.walk + 0.02);
    if (!close && !far && !r.m && gap < 14) {   // the front gardens, each behind its wall or hedge, a gap at its path
      strip(B.mall, Q, N, o1, sd * (hw + gap + 0.4), 0, L, lift.mall);
      for (let s = 1.5; s + 4.4 < L; s += 5.2) if (clear(s, s + 4.2, 3)) {
        const p = Q[0], v = hash(p.x + Math.floor(s / 26), p.z + sd), u = hash(p.x + s, p.z - sd), c = u > 0.72 ? WALLS[3 + (u > 0.86)] : WALLS[v < 0.45 ? 0 : v < 0.8 ? 1 : 2], hedge = u > 0.72, y = lift.walk + (hedge ? 1.25 : 0.75), t = hedge ? 0.55 : 0.22;
        if (u < 0.14) continue;
        strip(B.paint, Q, N, o1, o1, s, s + 4.2, lift.mall - 0.1, c, y); strip(B.paint, Q, N, o1, o1 + sd * t, s, s + 4.2, y, c.map(k => k * 1.12));
      }
    }
    for (let x = sd > 0 ? 9 : 25; x < L - 4; x += r.m ? 30 : 36) if (clear(x, x, 1.5)) lights.push({ ...at(Q, N, x, o0 + sd * 0.5), sd, s: x, side: sd, r });
  }
  strip(B.road, Q, N, -hw, hw, 0, L, lift.road);
  if (svc || L < 12) return;
  const runs = []; let from = Q[0].j ? Q[0].j / 2 + 1.2 : 0; for (const j of js.concat((r.x || []).map(([x]) => ({ s: x, h: 1.6 }))).sort((a, b) => a.s - b.s)) { if (j.s > 0) { const e = j.s - j.h - 1.2; if (e - from > 3) runs.push([from, e]); from = Math.max(from, j.s + j.h + 1.2); } } if (L - from > 3) runs.push([from, L]);
  const lanes = r.l, travel = Math.min(r.w - 0.6, lanes * 3.4), lw = travel / lanes;
  for (const [s0, s1] of runs) {
    if (!r.o && lanes >= 2 && !quiet) for (let s = s0 + 1; s + 2 < s1; s += 6) strip(B.paint, Q, N, -0.06, 0.06, s, s + 2, lift.paint, WHITE);
    const per = r.o ? lanes : Math.floor(lanes / 2);
    for (const sd of r.o ? [0] : [-1, 1]) for (let k = 1; k < per; k++) { const o = r.o ? -travel / 2 + k * lw : sd * k * lw; for (let s = s0 + 1; s + 2 < s1; s += 8) strip(B.paint, Q, N, o - 0.06, o + 0.06, s, s + 2, lift.paint, WHITE); }
    if (big) for (const sd of [-1, 1]) strip(B.paint, Q, N, sd * (hw - 0.4) - 0.07, sd * (hw - 0.4) + 0.07, s0, s1, lift.paint, WHITE);
    else if (r.m) for (const sd of [-1, 1]) for (const o of [0.22, 0.42]) strip(B.paint, Q, N, sd * (hw - o) - 0.045, sd * (hw - o) + 0.045, s0, s1, lift.paint, YELLOW);
    if (r.bl && s1 - s0 > 14) for (const sd of [-1, 1]) if (r.bl & (sd < 0 ? 1 : 2)) { const a = sd * (hw - 0.5), b = sd * (hw - 3.4); if (hw > 4.4 || r.o) { strip(B.paint, Q, N, Math.min(a, b), Math.max(a, b), s0 + 2, s1 - 2, lift.paint - 0.02, BUS); strip(B.paint, Q, N, b - 0.1, b + 0.1, s0 + 2, s1 - 2, lift.paint + 0.01, WHITE); } }   // (bus lanes: 1 her left, 2 her right)
  }
  // where a side street gives way to a bigger one: the broken line across her left half
  if (quiet && !r.o) for (const [q, d] of [[Q[0], 1], [Q.at(-1), -1]]) if (q.j > r.w + 0.4) { const s = q.s + d * (q.j / 2 + 0.7); if (s > 0.5 && s < L - 0.5) for (let o = 0.15; o + 0.5 < hw; o += 0.8) { const a = d > 0 ? o : -o - 0.5; for (const e of [0, 0.32]) strip(B.paint, Q, N, a, a + 0.5, s + d * e - 0.08, s + d * e + 0.08, lift.paint, WHITE); } }
  // crossings where OpenStreetMap has them: [metres along, 1 a zebra, 2 at signals]
  for (const [s, k] of r.x || []) if (s > 2 && s < L - 2) {
    if (k === 1) for (let o = -hw + 0.3; o + 0.55 < hw; o += 1.15) strip(B.paint, Q, N, o, o + 0.6, s - 1.4, s + 1.4, lift.paint + 0.005, WHITE);
    else for (const d of [-1.5, 1.5]) for (let o = -hw + 0.3; o + 0.25 < hw; o += 0.6) strip(B.paint, Q, N, o, o + 0.25, s + d - 0.08, s + d + 0.08, lift.paint + 0.005, WHITE);
  }
}

// where the photo's trees mustn't stand, in bay3d.js's 4 m cells: a bit a cell, not San Francisco's set of names (2 million of them over London)
export function* cellsJob({ data, bbox: [w, s, e, n], wx, wz }) {
  const x0 = Math.floor(wx(w) / 4) - 50, z0 = Math.floor(wz(n) / 4) - 50, nx = Math.ceil(wx(e) / 4) + 50 - x0, nz = Math.ceil(wz(s) / 4) + 50 - z0, bits = new Uint8Array((nx * nz >> 3) + 1); let k = 0;
  const set = (x, z) => { const i = Math.floor(x / 4) - x0, j = Math.floor(z / 4) - z0; if (i >= 0 && j >= 0 && i < nx && j < nz) { const b = j * nx + i; bits[b >> 3] |= 1 << (b & 7); } };
  for (const r of data.ways) {
    if (r.g) continue; if (++k % 40 === 0) yield; const R = r.w / 2 + (r.c === 'ser' ? 0.5 : 3.5);
    for (let i = 1; i < r.p.length; i++) { const ax = wx(r.p[i - 1][0]), az = wz(r.p[i - 1][1]), dx = wx(r.p[i][0]) - ax, dz = wz(r.p[i][1]) - az, L = Math.hypot(dx, dz) || 1; for (let u = 0; u <= L; u += 3) for (let o = -R; o <= R; o += 3) set(ax + dx * u / L - dz / L * o, az + dz * u / L + dx / L * o); }
  }
  return { at(x, z) { const i = Math.floor(x / 4) - x0, j = Math.floor(z / 4) - z0; if (i < 0 || j < 0 || i >= nx || j >= nz) return false; const b = j * nx + i; return (bits[b >> 3] >> (b & 7) & 1) === 1; } };
}

// a post of boxes: [half width, half depth, z, y0, y1, colour]
const BLK = [0.03, 0.03, 0.032], WHT = [0.75, 0.75, 0.72], BEACON = [0, 1, 2, 3, 4, 5].map(i => [0.05, 0.05, 0, i * 0.4, i * 0.4 + 0.4, i % 2 ? WHT : BLK]).concat([[0.15, 0.15, 0, 2.4, 2.7, [0.85, 0.42, 0.03]]]);
const SIGNAL = [[0.05, 0.05, 0, 0, 2.3, BLK], [0.17, 0.12, 0, 2.2, 3.15, BLK], [0.08, 0.03, 0.12, 2.92, 3.08, [0.3, 0.02, 0.02]], [0.08, 0.03, 0.12, 2.6, 2.76, [0.3, 0.16, 0.01]], [0.08, 0.03, 0.12, 2.28, 2.44, [0.02, 0.5, 0.2]]];
function post(L) {
  const v = [], c = [];
  for (const [w, d, z, y0, y1, k] of L) { const g = new THREE.BoxGeometry(w * 2, y1 - y0, d * 2).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { v.push(p.getX(i), p.getY(i) + (y0 + y1) / 2, p.getZ(i) + z); c.push(...k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3)); g.computeVertexNormals(); return g;
}

// a job for slice.js's sliced(): → a Group: the parked cars, the street trees, the zebras' beacons
const rng = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
export function* streetsJob({ data, W, yAt, wx, wz }) {
  const cells = new Map(), put = (set, k, x, y, z, q, s, c) => { const id = `${set},${k},${Math.floor(x / 320)},${Math.floor(z / 320)}`; (cells.get(id) || cells.set(id, []).get(id)).push([x, y, z, q, s, c]); };
  const Y = new THREE.Vector3(0, 1, 0), rnd = rng(5519), T = data.trees || [], [w, s] = data.o || [0, 0];
  for (let i = 0; i < T.length; i += 4) {   // (kind 1: the London plane and other tall trees)
    if (i % 800 === 0) yield;
    const x = wx(w + T[i] / 1e6), z = wz(s + T[i + 1] / 1e6), k = T[i + 2], h = T[i + 3] / 10 * (0.88 + rnd() * 0.24), a = rnd(), b = rnd(), wide = h * (k === 3 ? 0.8 : k === 1 ? 0.85 + a * 0.15 : 0.95);
    put('t', k, x, yAt(x, z, lift.walk), z, new THREE.Quaternion().setFromAxisAngle(Y, rnd() * 6.283), new THREE.Vector3(wide, h, wide), k === 3 ? [0.06 + a * 0.02, 0.11 + b * 0.03, 0.05] : k === 4 && a > 0.8 ? [0.15, 0.07, 0.07] : k === 1 ? [0.115 + a * 0.05, 0.165 + b * 0.045, 0.06 + a * 0.02] : [0.09 + a * 0.05, 0.15 + b * 0.05, 0.05 + a * 0.02]);
  }
  delete data.trees;   // (planted: the list itself needn't be kept)
  const m = new THREE.Matrix4(), F = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3(); let done = 0;
  for (const { r, Q, N } of W) {
    if (++done % 12 === 0) yield;
    const L = Q.at(-1).s; if (!r.pk || L < 16) continue;
    const js = Q.filter(q => q.j).map(q => [q.s - q.j / 2 - 6, q.s + q.j / 2 + 6]).concat((r.x || []).map(([c]) => [c - 6, c + 6])); let i = 0;
    for (const sd of r.pk === 2 ? [-1, 1] : [-1]) { i = 0; for (let v = 4 + rnd() * 3; v < L - 4; v += 5.3 + rnd() * 1.2) {
      if (rnd() < 0.24 || js.some(([a, b]) => v > a && v < b)) continue;
      while (i < Q.length - 2 && Q[i + 1].s < v) i++;
      const a = Q[i], b = Q[i + 1], t = (v - a.s) / ((b.s - a.s) || 1), g = Math.hypot(b.x - a.x, b.z - a.z) || 1, l = Math.hypot(N[i].nx, N[i].nz) || 1, o = sd * (r.w / 2 - 1.0) / l, x = a.x + (b.x - a.x) * t + N[i].nx * o, z = a.z + (b.z - a.z) * t + N[i].nz * o;
      const way = sd > 0 && !r.o ? -1 : 1, fx = (b.x - a.x) / g * way, fz = (b.z - a.z) / g * way, y0 = yAt(x - fx * 1.4, z - fz * 1.4, lift.road), y1 = yAt(x + fx * 1.4, z + fz * 1.4, lift.road);   // (on the left, nose the way the traffic goes)
      F.set(fx * 2.8, y1 - y0, fz * 2.8).normalize(); R.crossVectors(Y, F).normalize(); U.crossVectors(F, R); m.makeBasis(R, U, F);
      put('c', rnd() < 0.3 ? 0 : rnd() < 0.45 ? 1 : 2, x, (y0 + y1) / 2 + 0.01, z, new THREE.Quaternion().setFromRotationMatrix(m), null, PAINT[Math.floor(rnd() * PAINT.length)]);
    } }
  }
  // a zebra's two Belisha beacons, and the signals either side of the other crossings
  const K = kit(); K.cars[3] = K.cars[3] || [post(BEACON), post(BEACON)]; K.cars[4] = K.cars[4] || [post(SIGNAL), post(SIGNAL)];
  for (const { r, Q, N } of W) for (const [v, k] of r.x || []) {
    let i = 0; while (i < Q.length - 2 && Q[i + 1].s < v) i++; const a = Q[i], b = Q[i + 1]; if (v > b.s) continue;
    const t = (v - a.s) / ((b.s - a.s) || 1), l = Math.hypot(N[i].nx, N[i].nz) || 1, g = Math.hypot(b.x - a.x, b.z - a.z) || 1, fx = (b.x - a.x) / g, fz = (b.z - a.z) / g;
    for (const sd of [-1, 1]) { const o = sd * (r.w / 2 + 0.45) / l, u = -sd * 1.9, x = a.x + (b.x - a.x) * t + N[i].nx * o + fx * u * -1, z = a.z + (b.z - a.z) * t + N[i].nz * o + fz * u * -1; put('c', k === 1 ? 3 : 4, x, yAt(x, z, lift.walk), z, new THREE.Quaternion().setFromAxisAngle(Y, Math.atan2(sd * fx, sd * fz)), null, [1, 1, 1]); }
  }
  return yield* laid(cells, 'street trees and cars', { t: 300, c: 220, gone: 1000, trees: 2600 });
}
