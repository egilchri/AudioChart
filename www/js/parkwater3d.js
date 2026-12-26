// A park's lakes and ponds as water (asked of Central Park: "start on the Lake"). They'd been the ground photo's flat brown.
// Shores, islands, levels and the water's own colour are the real ones (www/data/parkwater/, design/parks/build_waters.py).
// The surface: murky, so what you see into is its own colour, lit by the sun the trees let through; and what's over it
// mirrored, more the lower you look: for the water nearest you a true mirror image (the scene drawn again from under the
// surface), for the others the sky, and the trees by the canopy's heights. Ripples smear the image up and down; puffs of
// wind roughen it in patches. Part of the armchair layer (bay3d.js loads it).
import * as THREE from './lib/three/three.module.min.js';

const LIP = 0.25, PX = 2, SD = 8;   // the ground round a water stands at least LIP over it, m; the map's cell; how far it measures, m
const M_LAT = 111320;
const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const inside = (W, x, y) => W.outer.some(r => inRing(r, x, y)) && !W.inner.some(r => inRing(r, x, y));
const segD = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); };

// the 10 m ground at a water: level just over it (the water's cut out of it there), and never under it on its banks
export function levelGround(g, J) {
  if (!J || g.dy * M_LAT > 60) return g;
  const kx = M_LAT * Math.cos((g.north - g.h * g.dy / 2) * Math.PI / 180), toM = r => r.map(([lo, la]) => [(lo - g.west) * kx, (g.north - la) * M_LAT]), cx = g.dx * kx, cy = g.dy * M_LAT;
  for (const W of J.waters) {
    const V = { outer: W.outer.map(toM), inner: W.inner.map(toM) }, rings = [...V.outer, ...V.inner], xs = V.outer.flat().map(p => p[0]), ys = V.outer.flat().map(p => p[1]), B = 1.6 * Math.max(cx, cy), lo = W.level + LIP;
    const c0 = Math.max(0, Math.floor((Math.min(...xs) - B) / cx)), c1 = Math.min(g.w - 1, Math.ceil((Math.max(...xs) + B) / cx)), r0 = Math.max(0, Math.floor((Math.min(...ys) - B) / cy)), r1 = Math.min(g.h - 1, Math.ceil((Math.max(...ys) + B) / cy));
    // where the two surveys have the water itself at different heights (Harlem Meer: 5.7 m and 3.85), the ground round it is
    // eased down (or up) to meet it, over 40 m; or its shore would be a wall
    const toShore = (x, y) => { let m = 1e9; for (const R of rings) for (let k = 0; k < R.length; k++) m = Math.min(m, segD(x, y, R[k], R[(k + 1) % R.length])); return m; };
    const wet = []; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (inside(V, (c + 0.5) * cx, (r + 0.5) * cy)) wet.push(g.elev[r * g.w + c]);
    const off = wet.length ? wet.sort((a, b) => a - b)[wet.length >> 1] - W.level : 0;
    if (Math.abs(off) > 0.5 && Math.abs(off) < 4) { const m = Math.ceil(40 / Math.min(cx, cy)); for (let r = Math.max(0, r0 - m); r <= Math.min(g.h - 1, r1 + m); r++) for (let c = Math.max(0, c0 - m); c <= Math.min(g.w - 1, c1 + m); c++) { const x = (c + 0.5) * cx, y = (r + 0.5) * cy; if (inside(V, x, y)) continue; const d = toShore(x, y); if (d < 40) g.elev[r * g.w + c] -= off * (1 - d / 40); } }
    // the banks at a bridge (v1346), from lidar where the 10 m survey has them too low: kept to 36 m, eased out by its reach
    for (const K of J.banks || []) { const bx = (K.lon - g.west) * kx, by = (g.north - K.lat) * M_LAT, S = K.step, R = K.reach; if (K.lon < W.outer[0].reduce((a, p) => Math.min(a, p[0]), 180) || K.lon > W.outer[0].reduce((a, p) => Math.max(a, p[0]), -180) || K.lat < W.outer[0].reduce((a, p) => Math.min(a, p[1]), 90) || K.lat > W.outer[0].reduce((a, p) => Math.max(a, p[1]), -90)) continue;
      for (let r = Math.max(0, Math.floor((by - R) / cy)); r <= Math.min(g.h - 1, (by + R) / cy); r++) for (let c = Math.max(0, Math.floor((bx - R) / cx)); c <= Math.min(g.w - 1, (bx + R) / cx); c++) { const x = (c + 0.5) * cx - bx, y = (r + 0.5) * cy - by, w = Math.min(1, (R - Math.hypot(x, y)) / (R - 36)); if (w <= 0) continue;
        const fx = Math.min(K.m - 1.001, (x + R) / S), fy = Math.min(K.m - 1.001, (y + R) / S), a = fx | 0, b = fy | 0, u = fx - a, v = fy - b, q = b * K.m + a, h = (K.h[q] * (1 - u) + K.h[q + 1] * u) * (1 - v) + (K.h[q + K.m] * (1 - u) + K.h[q + K.m + 1] * u) * v, i = r * g.w + c; g.elev[i] += (h - g.elev[i]) * w; } }
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const x = (c + 0.5) * cx, y = (r + 0.5) * cy, i = r * g.w + c;
      if (inside(V, x, y)) g.elev[i] = lo;
      else if (g.elev[i] < lo && rings.some(R => R.some((p, k) => segD(x, y, p, R[(k + 1) % R.length]) < B))) g.elev[i] = lo;
    }
  }
  return g;
}

// for the ground's own shader (bay3d.js treeShade): cut it away where the water is, and dark and wet at its edge
export const POND = { uPond: { value: null }, uPondRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uPondOn: { value: 0 } };

const FRAG = `
uniform sampler2D uPond; uniform vec4 uPondRect; uniform float uLevel; uniform sampler2D uRip; uniform float uT; uniform float uWind;
uniform sampler2D uMir; uniform mat4 uMirVP; uniform float uMirOn; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uSunDir; uniform vec3 uSunCol;
uniform sampler2D uTop; uniform vec4 uTopRect; uniform float uTopY; uniform float uTopOn; uniform sampler2D uShade; uniform vec4 uShadeRect; uniform float uShadeOn;
varying vec3 vPw; float pSd; float pSun;
vec2 rip(vec2 p) { return texture2D(uRip, p).rg * 2.0 - 1.0; }
vec3 away(vec3 R) {   // what a ray off the water comes to, without the mirror: the canopy, or the sky
  vec3 c = mix(uHor, uZen, pow(max(R.y, 0.0), 0.55)); if (uTopOn < 0.5) return c;
  float t = 4.0; for (int i = 0; i < 11; i++) { vec3 q = vPw + R * t; vec2 u = (q.xz - uTopRect.xy) / uTopRect.zw; if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) break;
    vec2 h = textureLod(uTop, u, 0.0).rg; float over = h.r + uTopY - q.y; if (over > 0.0 && h.r - h.g > 2.0) return mix(uHor * vec3(0.10, 0.16, 0.055), c, 1.0 - smoothstep(0.0, 1.5, over)); t *= 1.5; }
  return c;
}
vec3 mirror(vec3 R) { vec4 q = uMirVP * vec4(vPw + R * 70.0, 1.0); vec2 u = q.xy / q.w * 0.5 + 0.5; return texture2D(uMir, clamp(u, 0.002, 0.998)).rgb; }
`;

function surface(U, own) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, own);
    s.vertexShader = 'varying vec3 vPw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vPw = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uBody;\n' + FRAG)
      .replace('#include <map_fragment>', `
        vec2 pp = texture2D(uPond, (vPw.xz - uPondRect.xy) / uPondRect.zw).rg; pSd = pp.r; if (pSd < -5.0 || abs(pp.g - uLevel) > 0.3) discard;
        pSun = 1.0; if (uShadeOn > 0.0) pSun = texture2D(uShade, (vPw.xz - uShadeRect.xy) / uShadeRect.zw).r;
        // (a shade paler over the shallows by the banks, and in slow drifts of algae)
        float dr = rip(vPw.xz / 190.0).x * 0.6 + rip(vPw.zx / 61.0).y * 0.4;
        diffuseColor.rgb = uBody * (1.0 + 0.28 * dr) * mix(vec3(1.22, 1.16, 1.0), vec3(1.0), smoothstep(0.0, 6.0, pSd));`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n  reflectedLight.directDiffuse *= mix(0.12, 1.0, pSun);')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        {
          vec3 V = cameraPosition - vPw; float far_ = length(V); V /= far_;
          // the wind: puffs drifting over it, calm between them and in the lee of the banks
          float puff = smoothstep(-0.25, 0.75, rip(vPw.xz / 83.0 + uT * vec2(0.006, 0.0035)).x + 0.6 * rip(vPw.zx / 37.0 - uT * 0.004).y); puff = uWind * mix(0.42, 1.0, puff) * smoothstep(-1.0, 7.0, pSd);
          vec2 sl = (rip(vPw.xz / 9.0 + uT * vec2(0.021, 0.013)) * 0.40 + rip(vPw.zx / 3.7 - uT * vec2(0.031, 0.022)) * 0.35 + rip(vPw.xz / 1.3 + uT * vec2(-0.05, 0.06)) * 0.25) * 0.17 * puff / (1.0 + far_ / 350.0);
          float jt = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5, rough = 0.007 + 0.024 * puff + 0.02 * smoothstep(150.0, 900.0, far_); vec2 al = normalize(V.xz + 1e-5);
          vec3 sum = vec3(0.0);
          for (int i = 0; i < 6; i++) { vec2 k = sl + al * rough * ((float(i) + 0.5 + jt) / 3.0 - 1.0); vec3 n = normalize(vec3(k.x, 1.0, k.y)), R = reflect(-V, n); R.y = abs(R.y) + 0.002; sum += uMirOn > 0.5 ? mirror(R) : away(R); }
          vec3 n = normalize(vec3(sl.x, 1.0, sl.y)); float c = max(dot(V, n), 0.03), F = 0.02 + 0.98 * pow(1.0 - c, 5.0);
          F = mix(F, min(F, 0.72), smoothstep(0.0, 1.0, puff));   // (rough water at a low angle mirrors less)
          vec3 R = reflect(-V, n); float g = max(dot(R, uSunDir), 0.0);
          gl_FragColor.rgb = gl_FragColor.rgb * (1.0 - F) + sum / 6.0 * 1.18 * F + uSunCol * pSun * (pow(g, 1400.0) * 9.0 + pow(g, 90.0) * 0.10) * (F + 0.04);
        }`);
  };
  m.customProgramCacheKey = () => 'parkwater1';
  return m;
}

// → { waters, update(camera, dt, wind), before(renderer, scene, camera): the mirror's picture, mirroring, dirty(), credit }
// ground(x, z) → the drawn ground's height there, or null while its tile isn't in; hide: what the mirror leaves out
export function makeParkWater({ scene, J, wx, wz, ground, sky, ripples, light, shade, canopy, hide = [] }) {
  const all = J.waters.map(W => ({ ...W, outer: W.outer.map(r => r.map(([a, b]) => [wx(a), wz(b)])), inner: W.inner.map(r => r.map(([a, b]) => [wx(a), wz(b)])) }));
  for (const W of all) { const p = W.outer.flat(), xs = p.map(q => q[0]), zs = p.map(q => q[1]); W.mid = new THREE.Vector3((Math.min(...xs) + Math.max(...xs)) / 2, W.level, (Math.min(...zs) + Math.max(...zs)) / 2); W.box = new THREE.Box3(new THREE.Vector3(Math.min(...xs), W.level - 0.1, Math.min(...zs)), new THREE.Vector3(Math.max(...xs), W.level + 0.1, Math.max(...zs))); }
  // the map: how far in from the shore (−SD … SD m), and which level
  const bb = all.reduce((b, W) => b.union(W.box), new THREE.Box3()), x0 = bb.min.x - 20, z0 = bb.min.z - 20, w = Math.ceil((bb.max.x - x0 + 20) / PX), h = Math.ceil((bb.max.z - z0 + 20) / PX), d = new Float32Array(w * h).fill(SD), lv = new Float32Array(w * h).fill(-99), neg = new Uint8Array(w * h).fill(1);
  for (const W of all) {
    const rings = [...W.outer, ...W.inner], c0 = Math.floor((W.box.min.x - x0) / PX) - 6, c1 = Math.ceil((W.box.max.x - x0) / PX) + 6, r0 = Math.floor((W.box.min.z - z0) / PX) - 6, r1 = Math.ceil((W.box.max.z - z0) / PX) + 6;
    for (let r = Math.max(0, r0); r <= Math.min(h - 1, r1); r++) { const z = z0 + (r + 0.5) * PX, cut = []; for (const R of rings) for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const a = R[i], b = R[j]; if ((a[1] > z) !== (b[1] > z)) cut.push((b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]); } cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) for (let c = Math.ceil((cut[k] - x0) / PX - 0.5); c <= (cut[k + 1] - x0) / PX - 0.5; c++) { neg[r * w + c] = 0; lv[r * w + c] = W.level; } }
    for (const R of rings) for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const a = R[i], b = R[j], e = SD + 1;
      for (let r = Math.max(0, Math.floor((Math.min(a[1], b[1]) - e - z0) / PX)); r <= Math.min(h - 1, (Math.max(a[1], b[1]) + e - z0) / PX); r++) for (let c = Math.max(0, Math.floor((Math.min(a[0], b[0]) - e - x0) / PX)); c <= Math.min(w - 1, (Math.max(a[0], b[0]) + e - x0) / PX); c++) {
        const q = segD(x0 + (c + 0.5) * PX, z0 + (r + 0.5) * PX, a, b), k = r * w + c; if (q < e) lv[k] = W.level; if (q < d[k]) d[k] = q; } }
  }
  const half = THREE.DataUtils.toHalfFloat, px = new Uint16Array(w * h * 2); for (let i = 0; i < w * h; i++) { px[i * 2] = half(neg[i] ? -d[i] : d[i]); px[i * 2 + 1] = half(lv[i]); }
  const tex = new THREE.DataTexture(px, w, h, THREE.RGFormat, THREE.HalfFloatType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
  POND.uPond.value = tex; POND.uPondRect.value.set(x0, z0, w * PX, h * PX);

  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType }), blank = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGFormat, THREE.HalfFloatType), su = sky.material.uniforms; blank.needsUpdate = true;
  const U = { ...POND, ...shade, uRip: { value: ripples }, uT: { value: 0 }, uWind: { value: 0.7 }, uMir: { value: rt.texture }, uMirVP: { value: new THREE.Matrix4() }, uZen: su.zenith, uHor: su.horizon, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
    uTop: { value: blank }, uTopRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uTopY: { value: 0 }, uTopOn: { value: 0 } };
  const group = new THREE.Group(); group.name = 'parkwater'; scene.add(group);
  const bankMat = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  bankMat.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vBw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vBw = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBw; uniform sampler2D uRip;').replace('#include <map_fragment>', 'vec2 bq = vec2(vBw.x + vBw.z, vBw.y * 2.2); float bn = texture2D(uRip, bq / 5.0).r + texture2D(uRip, bq / 1.7).g - 1.0; diffuseColor.rgb = mix(vec3(0.105, 0.096, 0.058), vec3(0.235, 0.218, 0.155), clamp(0.5 + bn * 1.6, 0.0, 1.0));'); s.uniforms.uRip = U.uRip;
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); };   // (lit from above whichever way a face is wound: half of them had been black)
  bankMat.customProgramCacheKey = () => 'parkbank3';
  for (const W of all) {
    // the water's own colour: the photo's, less its haze and the sky's sheen on the water, and a little stronger
    const c = W.rgb.map(v => Math.max(0.004, v - 0.014)), l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], OL = [0.92, 1.12, 0.42], b = c.map((v, k) => (v / l * 0.5 + OL[k] * 0.5) * l * 1.4);   // (from the ground these waters are olive, as photographs have them)
    W.own = { uBody: { value: new THREE.Vector3(...b) }, uLevel: { value: W.level }, uMirOn: { value: 0 } };
    const s = W.box.getSize(new THREE.Vector3()), g = new THREE.PlaneGeometry(s.x + 12, s.z + 12).rotateX(-Math.PI / 2); W.mesh = new THREE.Mesh(g, surface(U, W.own)); W.mesh.position.set((W.box.min.x + W.box.max.x) / 2, W.level, (W.box.min.z + W.box.max.z) / 2); W.mesh.visible = false; group.add(W.mesh);
    // its bank: from the ground's edge down into it
    const P = [], I = []; for (const R of [...W.outer, ...W.inner]) { const s0 = P.length; for (let i = 0; i < R.length; i++) { const a = R[i], e = R[(i + 1) % R.length], n = Math.max(1, Math.ceil(Math.hypot(e[0] - a[0], e[1] - a[1]) / 4)); for (let k = 0; k < n; k++) P.push([a[0] + (e[0] - a[0]) * k / n, a[1] + (e[1] - a[1]) * k / n]); }
      const m = P.length - s0; for (let i = 0; i < m; i++) { const a = (s0 + i) * 2, e = (s0 + (i + 1) % m) * 2; I.push(a, a + 1, e, e, a + 1, e + 1); } }
    const bg = new THREE.BufferGeometry(); W.pts = P; bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P.length * 6), 3)); bg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length * 6).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); bg.setIndex(I);
    W.bank = new THREE.Mesh(bg, bankMat); W.bank.visible = false; W.bank.frustumCulled = false; group.add(W.bank);
  }
  const cam = new THREE.PerspectiveCamera(), n = new THREE.Vector3(0, 1, 0), pl = new THREE.Plane(), cp = new THREE.Vector4(), q = new THREE.Vector4(), look = new THREE.Vector3(), eye = new THREE.Vector3(), fr = new THREE.Frustum(), vp = new THREE.Matrix4(), size = new THREE.Vector2(), boxes = new WeakMap(), AWAY = 1500;
  let stale = true, on = null, drawn = null, age = 0; const at = new THREE.Matrix4();
  // what stands too far off to be mirrored, behind the trees and the nearer streets: whole districts, a million triangles each
  // (each thing measured once, a few a frame; the sky, the clouds and what has no size of its own stay)
  const tooFar = scn => { const out = [], t0 = performance.now(); let k = 0; for (const o of scn.children) { if (!o.visible || o === sky || o === group || o.isLight || o.isSprite) continue; let b = boxes.get(o); if (!b) { if (++k > 6 || performance.now() - t0 > 3) continue; boxes.set(o, b = new THREE.Box3().setFromObject(o)); }
    if (!b.isEmpty() && b.max.x - b.min.x < 40000 && b.distanceToPoint(on.mid) > AWAY) out.push(o); } return out; };
  return {
    credit: J.credit, waters: all, group, U, get mirroring() { return !!on; }, get mirrored() { return on?.name; },
    dirty() { stale = true; },
    update(camera, dt, { wind = 0.7, show = true } = {}) {
      U.uT.value = (U.uT.value + dt) % 36000; U.uWind.value = wind; group.visible = show; const L = light(); U.uSunDir.value.copy(L.position).normalize(); U.uSunCol.value.copy(L.color).multiplyScalar(L.visible === false ? 0 : L.intensity);
      const C = canopy(); if (C) { U.uTop.value = C.uTop.value; U.uTopRect.value.copy(C.uTopRect.value); U.uTopY.value = C.uTopY.value; U.uTopOn.value = 1; }
      if (stale) { stale = false; let any = false;
        for (const W of all) { const a = W.bank.geometry.attributes.position; let got = true; W.pts.forEach(([x, z], i) => { const y = ground(x, z); if (y == null) got = false; a.setXYZ(i * 2, x, Math.max(W.level + 0.05, (y ?? W.level + LIP) + 0.03), z); a.setXYZ(i * 2 + 1, x, W.level - 0.3, z); }); a.needsUpdate = true; W.mesh.visible = W.bank.visible = got; any ||= got; }
        POND.uPondOn.value = any ? 1 : 0; }
      // the one whose mirror is drawn: the nearest in view, from low enough for it to show
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(vp); let best = 1100; const p = camera.position, was = on; on = null;
      if (show) for (const W of all) { if (!W.mesh.visible || p.y < W.level + 0.2 || !fr.intersectsBox(W.box)) continue; const s = (W.box.distanceToPoint(p) + (p.y - W.level) * 0.6) * (W === was ? 0.85 : 1); if (s < best) { best = s; on = W; } }
      for (const W of all) W.own.uMirOn.value = W === on ? 1 : 0;
    },
    before(renderer, scn, camera) {   // (the scene as the water has it: seen from as far under the surface as you're over it)
      if (!on) return; const y = on.level;
      // (its picture goes with the view it was taken from, so it can lag: drawn every other frame as you move, every fourth when still)
      const still = at.equals(camera.matrixWorld); if (drawn === on && ++age < (still ? 4 : 2)) return; drawn = on; age = 0; at.copy(camera.matrixWorld); renderer.getDrawingBufferSize(size); const k = Math.min(0.5, 1024 / size.x), w = Math.max(64, Math.round(size.x * k)), h = Math.max(64, Math.round(size.y * k)); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
      eye.setFromMatrixPosition(camera.matrixWorld); look.set(0, 0, -1).transformDirection(camera.matrixWorld).add(eye); cam.up.set(0, 1, 0).transformDirection(camera.matrixWorld).reflect(n);
      cam.position.set(eye.x, 2 * y - eye.y, eye.z); look.y = 2 * y - look.y; cam.lookAt(look); cam.near = camera.near; cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix); U.uMirVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      pl.set(n, -(y - 0.05)).applyMatrix4(cam.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = cam.projectionMatrix.elements;   // (nothing under the surface: Lengyel's oblique near plane, as Water.js)
      q.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w;
      const back = [group, ...hide, ...tooFar(scn)].map(o => [o, o.visible]), t = renderer.getRenderTarget(); for (const [o] of back) o.visible = false;
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scn, cam); renderer.setRenderTarget(t); for (const [o, v] of back) o.visible = v;
    },
  };
}
