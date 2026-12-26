// Manhattan's streets, on top of what streets3d.js lays ("Have New York and London mow the lawn too"): the sidewalk paved
// out to the building fronts (r.ap, measured: design/nyc/fit_streets.py), its joints and gum; the red bus lanes (r.bl); and
// along the kerbs parked cars, a yellow cab among them now and then, which are ours and never move (sfstreets3d.js makes
// them, and the street trees when data.trees has them). Loaded only for New York (bay3d.js townStreets).
import * as THREE from 'three';
import { sfStreetsJob } from './sfstreets3d.js';
import { Floats, normals, sphere } from './slice.js';

let M = null;
const mats = () => M || (M = ['apron', 'bus'].map((k, i) => { const m = new THREE.MeshLambertMaterial({ color: i ? 0x8a4034 : 0xaeaba3, polygonOffset: true, polygonOffsetFactor: -1 - i * 3, polygonOffsetUnits: -2 - i * 6 }); return m; }));
export function* nycStreetsJob({ data, W, yAt, wx, wz }) {
  const B = [new Floats(), new Floats()]; let n = 0;
  // a strip along a road from o0 to o1 metres right of its middle, s0 to s1 along it
  const strip = (out, Q, N, o0, o1, s0, s1, up) => {
    let last = null;
    const put = (i, t) => { const a = Q[i], b = Q[Math.min(i + 1, Q.length - 1)], x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, m = N[i], k = N[Math.min(i + 1, Q.length - 1)], nx = m.nx + (k.nx - m.nx) * t, nz = m.nz + (k.nz - m.nz) * t;
      const p = [x + nx * o0, 0, z + nz * o0], q = [x + nx * o1, 0, z + nz * o1]; p[1] = yAt(p[0], p[2], up); q[1] = yAt(q[0], q[2], up);
      if (last) { const [c, d] = last; out.push(...c, ...d, ...p, ...d, ...q, ...p); } last = [p, q]; };
    for (let i = 0; i < Q.length - 1; i++) { const a = Q[i].s, b = Q[i + 1].s; if (b <= s0 || a >= s1 || b - a < 1e-3) continue; if (!last) put(i, Math.max(0, (s0 - a) / (b - a))); put(i, Math.min(1, (s1 - a) / (b - a))); }
  };
  for (const { r, Q, N } of W) {
    if (++n % 10 === 0) yield; const L = Q.at(-1).s, hw = r.w / 2; if (L < 3 || (!r.ap && !r.bl)) continue;
    const X = Q.filter(q => q.j).map(q => [q.s - q.j / 2 - 0.5, q.s + q.j / 2 + 0.5]), runs = pad => { const out = []; let from = 0; for (const [a, b] of [...X, [L + pad, L]]) { if (a - pad - from > 1) out.push([from, Math.min(L, a - pad)]); from = Math.max(from, b + pad); } return out; };
    if (r.ap) for (const [a, b] of runs(0)) { if (r.ap[0]) strip(B[0], Q, N, -hw - 4.1 - r.ap[0], -hw - 4.1, a, b, 0.44); if (r.ap[1]) strip(B[0], Q, N, hw + 4.1, hw + 4.1 + r.ap[1], a, b, 0.44); }
    if (r.bl) for (const [a, b] of runs(5)) { const e = hw - (r.pk ? 2.5 : 0.4), w = Math.min(3.1, e - 0.6); if (w < 2) continue; strip(B[1], Q, N, e - w, e, a, b, 0.34); if (r.bl === 2) strip(B[1], Q, N, -e, -e + w, a, b, 0.34); }
  }
  yield;
  const group = yield* sfStreetsJob({ data, W, yAt, wx, wz, cabs: data.cabs ?? 0.09 }); group.name = 'New York streets';
  for (let i = 0; i < 2; i++) if (B[i].length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(yield* B[i].done(), 3)); yield* normals(g); yield* sphere(g); group.add(new THREE.Mesh(g, mats()[i])); yield; }
  return group;
}
