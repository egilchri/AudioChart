// San Francisco's street trees and parked cars (v1364, asked: "systematically fly a drone up the middle of one street, and
// back on the street parallel to it ... note improvements you can make to make the city that much more realistic"). The
// trees are the city's own list, each where it stands, by kind and by its trunk's size (design/sf/build_sf_streets.py);
// the cars are ours, along the kerbs of the streets that have parking, and never move. Laid with a district's streets
// (bay3d.js townStreets), in cells of a few hundred metres, each drawn in full near by, simply further off.
import * as THREE from 'three';

const CELL = 320;
const rng = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
function colour(g, f) {   // a geometry unindexed, coloured vertex by vertex: f(x, y, z) → [r, g, b]
  g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i)), i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g;
}
function merge(list) {
  const n = list.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
  for (const k of ['position', 'color']) { const a = new Float32Array(n * 3); let o = 0; for (const g of list) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(a, 3)); }
  out.computeVertexNormals(); return out;
}
let KIT = null;
export function kit() {   // (ldnstreets3d.js uses her trees and cars too)
  if (KIT) return KIT;
  const BARK = [0.3, 0.25, 0.2], leaf = (x, y, z) => { const k = 0.55 + 0.6 * Math.max(0, Math.min(1, (y - 0.3) / 0.65)); return [k, k, k]; };
  const blob = (r, x, y, z, d = 1, sy = 0.85) => { const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i) / r, Y = p.getY(i) / r, Z = p.getZ(i) / r, k = 1 + 0.16 * Math.sin(X * 5.1 + x * 40) * Math.sin(Z * 4.7 + y * 30) + 0.1 * Math.sin(Y * 7.3 + z * 50); p.setXYZ(i, X * r * k + x, Y * r * k * sy + y, Z * r * k + z); } return colour(g, leaf); };
  const trunk = (r, h, n = 5) => { const g = new THREE.CylinderGeometry(r * 0.7, r, h, n, 1, true); g.translate(0, h / 2, 0); return colour(g, () => BARK); };
  const palm = n => { const L = [trunk(0.028, 0.82, 5)]; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (i % 2) * 0.2, up = i % 3 ? 0.1 : 0.17, c = Math.cos(a), s = Math.sin(a), P = [[0.0, 0.82], [0.14, 0.82 + up], [0.27, 0.8 + up * 0.4], [0.33, 0.66]], w = [0.015, 0.05, 0.04, 0.005], v = [];
      for (let k = 0; k < 3; k++) { const q = (j, t) => [P[j][0] * c - w[j] * t * s, P[j][1], P[j][0] * s + w[j] * t * c]; for (const t of [[q(k, -1), q(k, 1), q(k + 1, 1)], [q(k, -1), q(k + 1, 1), q(k + 1, -1)]]) v.push(...t.flat(), ...[...t].reverse().flat()); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); L.push(colour(g, (x, y) => { const k = 0.7 + 0.5 * (y - 0.65); return [k, k, k]; })); } return merge(L); };
  const cone = (r, y0, y1, n) => { const g = new THREE.ConeGeometry(r, y1 - y0, n, 1, true); g.translate(0, (y0 + y1) / 2, 0); return colour(g, leaf); };
  // a car, its nose to +z: the sills up to the belt line, the cabin's glass over it, its roof, four wheels
  const slab = (w0, w1, z0, z1, z2, z3, y0, y1, c) => {   // a box narrowing upward: w0, z0..z1 at the foot, w1, z2..z3 at the top; no underside
    const a = [[-w0, y0, z0], [w0, y0, z0], [w0, y0, z1], [-w0, y0, z1]], b = [[-w1, y1, z2], [w1, y1, z2], [w1, y1, z3], [-w1, y1, z3]], v = [];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; v.push(...a[i], ...b[j], ...a[j], ...a[i], ...b[i], ...b[j]); } v.push(...b[0], ...b[2], ...b[1], ...b[0], ...b[3], ...b[2]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); return colour(g, () => c); };
  const BODY = [1, 1, 1], GLASS = [0.05, 0.06, 0.075], TYRE = [0.03, 0.03, 0.032];
  const car = (L, H, zc0, zc1, full) => { const h = L / 2, l = [slab(0.88, 0.86, -h, h, -h + 0.08, h - 0.12, 0.28, 0.82, BODY), slab(0.82, 0.66, zc0, zc1, zc0 + 0.35, zc1 - 0.7, 0.82, H - 0.06, GLASS), slab(0.67, 0.62, zc0 + 0.33, zc1 - 0.68, zc0 + 0.4, zc1 - 0.78, H - 0.07, H, BODY)];
    if (full) { for (const x of [-0.8, 0.8]) for (const z of [-h + 0.85, h - 0.85]) { const g = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 8); g.rotateZ(Math.PI / 2); g.translate(x, 0.32, z); l.push(colour(g, () => TYRE)); }
      l.push(slab(0.8, 0.8, h - 0.03, h + 0.015, h - 0.03, h + 0.005, 0.55, 0.7, [0.75, 0.75, 0.7]), slab(0.8, 0.8, -h - 0.015, -h + 0.03, -h - 0.005, -h + 0.03, 0.55, 0.7, [0.4, 0.03, 0.03])); } return merge(l); };
  return (KIT = {
    trees: [
      [merge([trunk(0.03, 0.45), blob(0.3, 0, 0.64, 0), blob(0.21, 0.16, 0.76, 0.08), blob(0.2, -0.15, 0.74, -0.09)]), merge([trunk(0.03, 0.45, 3), blob(0.36, 0, 0.67, 0, 0)])],
      [merge([trunk(0.022, 0.55), blob(0.2, 0.04, 0.55, 0.02), blob(0.23, -0.04, 0.72, 0), blob(0.16, 0.12, 0.74, -0.08), blob(0.15, 0, 0.88, 0.04)]), merge([trunk(0.022, 0.5, 3), blob(0.25, 0, 0.7, 0, 0, 1.15)])],
      [palm(11), palm(5)],
      [merge([trunk(0.03, 0.3), cone(0.26, 0.16, 0.62, 7), cone(0.2, 0.4, 0.84, 7), cone(0.12, 0.64, 1, 6)]), merge([trunk(0.03, 0.3, 3), cone(0.25, 0.16, 1, 5)])],
      [merge([trunk(0.024, 0.48), blob(0.3, 0.03, 0.68, 0), blob(0.2, -0.12, 0.8, 0.07)]), merge([trunk(0.024, 0.45, 3), blob(0.33, 0, 0.7, 0, 0)])],
    ],
    cars: [[car(4.5, 1.45, -1.7, 1.15, true), car(4.5, 1.45, -1.7, 1.15, false)], [car(4.6, 1.72, -2.15, 1.2, true), car(4.6, 1.72, -2.15, 1.2, false)], [car(4.05, 1.52, -1.9, 1.05, true), car(4.05, 1.52, -1.9, 1.05, false)]],
    leaf: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), paint: new THREE.MeshLambertMaterial({ vertexColors: true }),
  });
}
const CAB = [0.8, 0.42, 0.015];   // (New York's: nycstreets3d.js)
export const PAINT = [[0.8, 0.8, 0.79], [0.8, 0.8, 0.79], [0.5, 0.52, 0.54], [0.5, 0.52, 0.54], [0.22, 0.23, 0.25], [0.22, 0.23, 0.25], [0.035, 0.036, 0.04], [0.035, 0.036, 0.04], [0.06, 0.12, 0.27], [0.36, 0.04, 0.04], [0.3, 0.34, 0.3], [0.55, 0.5, 0.42]];

// a job for slice.js's sliced(): → a Group. data: the district's streets file; W: its roads as laid ({ r, Q, N }:
// streets3d.js); yAt(x, z, up): the ground
export function* sfStreetsJob({ data, W, yAt, wx, wz, cabs = 0 }) {
  const cells = new Map(), put = (set, k, x, y, z, q, s, c) => { const id = `${set},${k},${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; (cells.get(id) || cells.set(id, []).get(id)).push([x, y, z, q, s, c]); };
  const Y = new THREE.Vector3(0, 1, 0), rnd = rng(4217), T = data.trees || [], [w, s] = data.o || [0, 0];
  for (let i = 0; i < T.length; i += 4) {
    if (i % 800 === 0) yield;
    const x = wx(w + T[i] / 1e6), z = wz(s + T[i + 1] / 1e6), k = T[i + 2], h = T[i + 3] / 10 * (0.88 + rnd() * 0.24), a = rnd(), b = rnd();
    const c = k === 2 ? [0.16 + a * 0.05, 0.25 + b * 0.05, 0.1] : k === 3 ? [0.075 + a * 0.03, 0.14 + b * 0.04, 0.07] : k === 1 ? [0.14 + a * 0.06, 0.18 + b * 0.05, 0.065 + a * 0.025] : k === 4 && a > 0.88 ? [0.15, 0.075, 0.075] : [0.085 + a * 0.045, 0.135 + b * 0.045, 0.055 + a * 0.02];
    const wide = h * (k === 2 ? Math.min(1, 6 / h) : k === 3 ? 0.9 : 1.0 + rnd() * 0.15);
    put('t', k, x, yAt(x, z, 0.4), z, new THREE.Quaternion().setFromAxisAngle(Y, rnd() * 6.283), new THREE.Vector3(wide, h, wide), c);
  }
  const m = new THREE.Matrix4(), F = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3(); let done = 0;
  for (const { r, Q, N, twin } of W) {
    if (++done % 12 === 0) yield;
    const L = Q.at(-1).s; if (!r.pk || L < 16) continue;
    const js = Q.filter(q => q.j).map(q => [q.s - q.j / 2 - 7, q.s + q.j / 2 + 7]), at = v => { let i = 0; while (i < Q.length - 2 && Q[i + 1].s < v) i++; const a = Q[i], b = Q[i + 1], t = (v - a.s) / ((b.s - a.s) || 1); return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, nx: N[i].nx, nz: N[i].nz, dx: b.x - a.x, dz: b.z - a.z }; };
    for (const sd of twin ? [1] : [-1, 1]) for (let v = 5 + rnd() * 3; v < L - 5; v += 5.7 + rnd() * 1.1) {
      if (rnd() < 0.2 || js.some(([a, b]) => v > a && v < b)) continue;   // (a space, a driveway, or too near the corner)
      const p = at(v), l = Math.hypot(p.nx, p.nz) || 1, o = sd * (r.w / 2 - 1.12) / l, x = p.x + p.nx * o, z = p.z + p.nz * o, g = Math.hypot(p.dx, p.dz) || 1, way = sd < 0 && !r.o ? -1 : 1, fx = p.dx / g * way, fz = p.dz / g * way;
      const y0 = yAt(x - fx * 1.4, z - fz * 1.4, 0.3), y1 = yAt(x + fx * 1.4, z + fz * 1.4, 0.3);
      F.set(fx * 2.8, y1 - y0, fz * 2.8).normalize(); R.crossVectors(Y, F).normalize(); U.crossVectors(F, R); m.makeBasis(R, U, F);
      put('c', rnd() < 0.42 ? 0 : rnd() < 0.6 ? 1 : 2, x, (y0 + y1) / 2 + 0.01, z, new THREE.Quaternion().setFromRotationMatrix(m), null, cabs && rnd() < cabs ? CAB : PAINT[Math.floor(rnd() * PAINT.length)]);
    }
  }
  return yield* laid(cells, 'street trees and cars');
}
// the cells' trees ('t') and cars ('c'), instanced, each full near by and simple further off
export function* laid(cells, name, far = { t: 480, c: 380, gone: 1500 }) {
  const K = kit(), group = new THREE.Group(), m = new THREE.Matrix4(); group.name = name;
  const one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), col = new THREE.Color();
  for (const [id, list] of cells) {
    yield;
    const [set, k] = id.split(','), tree = set === 't', [full, plain] = (tree ? K.trees : K.cars)[+k], mat = tree ? K.leaf : K.paint, n = list.length;
    let cx = 0, cy = 0, cz = 0; for (const [x, y, z] of list) { cx += x / n; cy += y / n; cz += z / n; }
    const near = new THREE.InstancedMesh(full, mat, n), plainer = new THREE.InstancedMesh(plain, mat, n);
    list.forEach(([x, y, z, q, sc, c], i) => { near.setMatrixAt(i, m.compose(p.set(x - cx, y - cy, z - cz), q, sc || one)); near.setColorAt(i, col.setRGB(...c)); });
    plainer.instanceMatrix = near.instanceMatrix; plainer.instanceColor = near.instanceColor;
    const lod = new THREE.LOD(); lod.position.set(cx, cy, cz); lod.addLevel(near, 0); lod.addLevel(plainer, tree ? far.t : far.c); if (!tree || far.trees) lod.addLevel(new THREE.Object3D(), tree ? far.trees : far.gone);
    group.add(lod);
  }
  return group;
}
