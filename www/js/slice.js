// Long work in short slices (New York froze for up to several seconds at a time while it loaded: whole districts, the
// ground's meshes and the railways each built in one go). A job is a generator that yields between small pieces of itself;
// sliced() runs the jobs waiting, the lowest pri first, for at most BUDGET ms at a turn, then lets the page draw and
// answer the mouse before the next. now() runs one straight through, for callers that need the answer at once.
import * as THREE from 'three';

const BUDGET = 8;   // ms: half a frame at 60 a second
const jobs = [], ch = new MessageChannel(); let going = false;
ch.port1.onmessage = turn;
const post = () => { going = true; ch.port2.postMessage(0); };   // (not a timer: those are slowed to one a second in a hidden tab)
const priOf = j => typeof j.pri === 'function' ? j.pri() : j.pri;
function turn() {
  const t0 = performance.now(); let j = null, bp = Infinity;
  for (const k of jobs) { const p = priOf(k); if (p < bp) { bp = p; j = k; } }
  j ||= jobs[0];
  while (j && performance.now() - t0 < BUDGET) {
    let r;
    try { if (j.live && !j.live()) { j.gen.return(); r = { done: true, value: undefined }; } else r = j.gen.next(); }
    catch (err) { jobs.splice(jobs.indexOf(j), 1); j.fail(err); break; }
    if (r.done) { jobs.splice(jobs.indexOf(j), 1); j.ok(r.value); break; }   // (whoever waits on it runs next, before another job)
  }
  if (jobs.length) post(); else going = false;
}
// → a promise of what the generator returns; undefined if live() turned false on the way (what it was for has gone).
// pri: a number, or a function asked again each turn (a district's distance from the view)
export function sliced(gen, pri = 1, live = null) {
  return new Promise((ok, fail) => { jobs.push({ gen, pri, live, ok, fail }); if (!going) post(); });
}
export function now(gen) { let r; do r = gen.next(); while (!r.done); return r.value; }

// A few million numbers to be a Float32Array (or another kind), taken in blocks (growing one array instead means copying it over and over, and
// on a Mac short of memory a district's copies alone held the page for half a second)
const BLOCK = 49152;   // (a multiple of 6 and of 4: no vertex or quad is split)
export class Floats {
  constructor(Kind = Float32Array) { this.Kind = Kind; this.full = []; this.a = new Kind(BLOCK); this.n = 0; }
  get length() { return this.full.length * BLOCK + this.n; }   // (every block but the last is full: room() is asked for what divides one)
  room(k) { if (this.n + k > BLOCK) { this.full.push(this.a); this.a = new this.Kind(BLOCK); this.n = 0; } }
  push(...v) { if (this.n + v.length > BLOCK) { for (const x of v) { this.room(1); this.a[this.n++] = x; } return; } for (let i = 0; i < v.length; i++) this.a[this.n++] = v[i]; }
  *done() { const r = new this.Kind(this.length); let o = 0; for (let k = 0; k < this.full.length; k++) { r.set(this.full[k], o); o += BLOCK; this.full[k] = null; yield; } r.set(this.a.subarray(0, this.n), o); this.a = null; return r; }
}

// three.js's computeVertexNormals and computeBoundingSphere, the same sums, in pieces
const PIECE = 6000;
export function* normals(g) {
  const p = g.attributes.position.array, ix = g.index?.array, N = p.length, n = new Float32Array(N), T = ix ? ix.length : N / 3;
  for (let t = 0; t + 2 < T; t += 3) {
    const a = (ix ? ix[t] : t) * 3, b = (ix ? ix[t + 1] : t + 1) * 3, c = (ix ? ix[t + 2] : t + 2) * 3;
    const cx = p[c] - p[b], cy = p[c + 1] - p[b + 1], cz = p[c + 2] - p[b + 2], ax = p[a] - p[b], ay = p[a + 1] - p[b + 1], az = p[a + 2] - p[b + 2];
    const x = cy * az - cz * ay, y = cz * ax - cx * az, z = cx * ay - cy * ax;
    if (ix) { n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z; }
    else { n[a] = n[b] = n[c] = x; n[a + 1] = n[b + 1] = n[c + 1] = y; n[a + 2] = n[b + 2] = n[c + 2] = z; }
    if (t % (PIECE * 3) === 0) yield;
  }
  for (let i = 0; i < N; i += 3) {
    const x = n[i], y = n[i + 1], z = n[i + 2], k = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); n[i] = x * k; n[i + 1] = y * k; n[i + 2] = z * k;
    if (i % (PIECE * 9) === 0) yield;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
}
export function* sphere(g) {   // (else three.js takes it at the first drawing, all at once)
  const p = g.attributes.position.array, N = p.length; if (!N) return;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < N; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; if (i % (PIECE * 9) === 0) yield; }
  const c = new THREE.Vector3((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5); let r2 = 0;
  for (let i = 0; i < N; i += 3) { const x = c.x - p[i], y = c.y - p[i + 1], z = c.z - p[i + 2], d = x * x + y * y + z * z; if (d > r2) r2 = d; if (i % (PIECE * 9) === 0) yield; }
  g.boundingSphere = new THREE.Sphere(c, Math.sqrt(r2)); g.boundingBox = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
}
