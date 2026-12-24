// A park's bedrock (asked of Central Park: "make it super realistic. Let's start with the rock formations"). The 10 m
// ground smooths Umpire Rock into a lawn's swell. Each real outcrop (design/parks/build_rocks.py: outlines from OpenStreetMap,
// shape from USGS's 1 m lidar, colour from New York State's 15 cm leaf-off photos) is a mesh of its own, half a metre a cell,
// rock and the ground round it as one surface: at its rim it's the 10 m ground exactly, and inside that the 10 m ground is
// cut away (a mask in the tile's shader), so no smoothed slope stands in front of a ledge.
// The rock is Manhattan schist: grey, in thin steep layers that run southwest to northeast (the angle measured off the
// photos), rusty and pale-veined here and there, split by joints, lichened, dark where water runs down a face. The photo gives
// what's really there (each crack and pocket of soil, 15 cm at best); the layers' grain finer than that is the shader's.
import * as THREE from './lib/three/three.module.min.js';
import { sliced, normals, sphere } from './slice.js';

const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const NOISE = `
float rkH1(vec2 p) { vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float rkN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(rkH1(i), rkH1(i + vec2(1, 0)), f.x), mix(rkH1(i + vec2(0, 1)), rkH1(i + vec2(1, 1)), f.x), f.y); }
float rkF(vec2 p) { return 0.5 * rkN(p) + 0.3 * rkN(p * 2.7 + 17.0) + 0.2 * rkN(p * 7.3 + 41.0); }
`;

export async function makeParkRocks({ scene, url, tiles, wx, wz, wrap, aniso = 8 }) {
  const meta = await (await fetch(`${url}.json`)).json(), bin = await (await fetch(`${url}.bin`)).arrayBuffer();
  const { west, north, r, nx, ny, margin, sdq, strike } = meta, patches = meta.patches;
  const base = { x0: wx(west), z0: wz(north), x1: wx(west + nx * r), z1: wz(north - ny * r) };
  const mx = (base.x1 - base.x0) / nx, mz = (base.z1 - base.z0) / ny;   // (metres a cell)
  patches.forEach((P, k) => { const n = P.w * P.h; P.k = k;
    P.h2 = new Int16Array(bin.slice(P.at, P.at + 2 * n)); P.sd = new Int8Array(bin, P.at + 2 * n, n); P.sky = new Uint8Array(bin, P.at + 3 * n, n);
    P.X0 = base.x0 + P.x * mx; P.X1 = P.X0 + P.w * mx; P.Z0 = base.z0 + P.y * mz; P.Z1 = P.Z0 + P.h * mz; P.meshes = []; P.lod = 0; P.tex = null; });
  // the mask: 1 where a loaded patch stands in for the ground, at 2 cells a texel
  const MW = Math.ceil(nx / 2), MH = Math.ceil(ny / 2), maskD = new Uint8Array(MW * MH);
  const mask = new THREE.DataTexture(maskD, MW, MH, THREE.RedFormat); mask.unpackAlignment = 1; mask.minFilter = mask.magFilter = THREE.LinearFilter; mask.needsUpdate = true;
  const maskRect = new THREE.Vector4(base.x0, base.z0, base.x0 + MW * 2 * mx, base.z0 + MH * 2 * mz);
  const paint = (P, on) => {
    for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) if (P.sd[y * P.w + x] * sdq > 2.5 - margin) { const i = ((P.y + y) >> 1) * MW + ((P.x + x) >> 1); maskD[i] = on ? 255 : 0; }
    mask.needsUpdate = true;
  };
  function cut(mat) {   // the tile's ground, with the patches' places left out
    const was = mat.onBeforeCompile, key = mat.customProgramCacheKey;
    mat.onBeforeCompile = (sh, g) => { was?.call(mat, sh, g); sh.uniforms.uCut = { value: mask }; sh.uniforms.uCutR = { value: maskRect };
      sh.vertexShader = 'varying vec2 vCutW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vCutW = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = 'uniform sampler2D uCut;\nuniform vec4 uCutR;\nvarying vec2 vCutW;\n' + sh.fragmentShader.replace('void main() {', `void main() {
  { vec2 c = (vCutW - uCutR.xy) / (uCutR.zw - uCutR.xy); if (c.x > 0.0 && c.y > 0.0 && c.x < 1.0 && c.y < 1.0 && texture2D(uCut, c).r > 0.5) discard; }`); };
    mat.customProgramCacheKey = () => (key ? key.call(mat) : '') + '+cut';
    return mat;
  }
  // a patch's grid at a fractional cell: heights by Catmull-Rom (the lidar's own ledges, not facets), the rest bilinear
  const cl = (v, n) => v < 0 ? 0 : v >= n ? n - 1 : v;
  const cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  const hAt = (P, fx, fy) => { const x = Math.floor(fx), y = Math.floor(fy), tx = fx - x, ty = fy - y, H = P.h2, W = P.w, row = j => { const o = cl(y + j, P.h) * W; return cr(H[o + cl(x - 1, W)], H[o + cl(x, W)], H[o + cl(x + 1, W)], H[o + cl(x + 2, W)], tx); };
    return cr(row(-1), row(0), row(1), row(2), ty) / 100; };
  const bAt = (A, P, fx, fy) => { const x = Math.floor(fx), y = Math.floor(fy), tx = fx - x, ty = fy - y, W = P.w, g = (i, j) => A[cl(y + j, P.h) * W + cl(x + i, W)];
    return (g(0, 0) * (1 - tx) + g(1, 0) * tx) * (1 - ty) + (g(0, 1) * (1 - tx) + g(1, 1) * tx) * ty; };
  // the 10 m ground's own surface (gridMesh's two triangles a cell), so the rim meets it exactly
  const ground = (dem, lon, lat) => { const fx = Math.max(0, Math.min(dem.w - 1.001, (lon - dem.west) / dem.dx - 0.5)), fy = Math.max(0, Math.min(dem.h - 1.001, (dem.north - lat) / dem.dy - 0.5));
    const x = fx | 0, y = fy | 0, tx = fx - x, ty = fy - y, i = y * dem.w + x, E = dem.elev, a = E[i], b = E[i + 1], c = E[i + dem.w], d = E[i + dem.w + 1];
    return tx + ty < 1 ? a + (b - a) * tx + (c - a) * ty : d + (c - d) * (1 - tx) + (b - d) * (1 - ty); };
  const own = sd => ss(1.5 - margin, 6 - margin, sd);   // (how far the lidar has taken over from the 10 m ground)
  const cs = Math.cos(strike), sn = Math.sin(strike);
  // finer than the lidar's metre, which rounds every ledge off: the schist breaks along its layers in low steps, gentle on the
  // northwest where the ice rode up it, sharp on the southeast where it was plucked, and its joints set blocks a hand up or
  // down of their neighbours. Worn smooth in places. (x, z: metres in the patch)
  const H1 = (a, b) => { let v = Math.imul(a, 374761393) + Math.imul(b, 668265263) | 0; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
  const N2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (H1(i, j) * (1 - u) + H1(i + 1, j) * u) * (1 - v) + (H1(i, j + 1) * (1 - u) + H1(i + 1, j + 1) * u) * v; };
  const step = (s, u) => { const i = Math.floor(s), k = s - i; return ss(0.35, 0.8, N2(u + i * 13.7, i * 7.31)) * (k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8); };   // (each layer its own height, dying out along its length)
  const ledges = (x, z) => { const u = x * cs + z * sn, v = -x * sn + z * cs + 2.6 * N2(u * 0.13 + 3, x * 0.05 + z * 0.09) + 0.7 * N2(u * 0.6, z * 0.4 + 7), rough = ss(0.3, 0.62, N2(x * 0.16 + 40, z * 0.16));
    const a = Math.floor(v / 1.5), b = Math.floor(u / 2.3 + 0.9 * H1(a, 5));
    return rough * (0.42 * step(v / 1.5, u * 0.21) + 0.2 * (H1(a, b) - 0.5) * ss(0.45, 0.6, N2(u * 0.3, a * 3.3))) + 0.6 * step(v / 4.3 + 0.5 * N2(x * 0.11, z * 0.11), u * 0.09) - 0.2; };
  // (the patches by 64 m square, in their order: every tree and every height asked for in the park comes through find)
  const QC = 64, near = new Map(), none = []; for (const P of patches) for (let i = Math.floor(P.X0 / QC); i <= Math.floor(P.X1 / QC); i++) for (let j = Math.floor(P.Z0 / QC); j <= Math.floor(P.Z1 / QC); j++) { const k = i * 65536 + j; (near.get(k) || near.set(k, []).get(k)).push(P); }
  const find = (x, z) => { for (const P of near.get(Math.floor(x / QC) * 65536 + Math.floor(z / QC)) || none) if (x > P.X0 && x < P.X1 && z > P.Z0 && z < P.Z1) { const fx = (x - P.X0) / mx - 0.5, fy = (z - P.Z0) / mz - 0.5, sd = bAt(P.sd, P, fx, fy) * sdq; if (sd > 1.5 - margin) return { P, fx, fy, sd }; } return null; };
  const inBox = (x, z) => x > base.x0 && x < base.x1 && z > base.z0 && z < base.z1;

  function rockMat(T, P) {
    const mat = wrap(T.mat.map, true), was = mat.onBeforeCompile, key = mat.customProgramCacheKey;
    const U = { uRk: { value: P.tex }, uRkR: { value: new THREE.Vector4(P.X0, P.Z0, P.X1, P.Z1) }, uRkS: { value: new THREE.Vector2(cs, sn) } };
    mat.onBeforeCompile = (sh, g) => {
      was?.call(mat, sh, g); Object.assign(sh.uniforms, U);
      sh.vertexShader = 'attribute vec2 rk;\nvarying vec2 vRk;\nvarying vec3 vRkP;\nvarying vec3 vRkN;\nuniform vec4 uRkR;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRk = rk; vRkP = position - vec3(uRkR.x, 0.0, uRkR.y); vRkN = normal;');
      sh.fragmentShader = `uniform sampler2D uRk;\nuniform vec4 uRkR;\nuniform vec2 uRkS;\nvarying vec2 vRk;\nvarying vec3 vRkP;\nvarying vec3 vRkN;\nfloat rkOn = 0.0;\nfloat rkSoil = 0.0;\n${NOISE}
// along the layers, and across them (they stand steep, leaning southeast: a face shows them too)
vec2 rkUV(vec3 p) { return vec2(dot(p.xz, uRkS), dot(p.xz, vec2(-uRkS.y, uRkS.x)) + p.y * 0.55); }
// one set of layers, s counting them and u along them: each its own height, dying out along its length (not a ruled line)
float rkStep(float s, float u) { float i = floor(s), k = s - i, a = smoothstep(0.42, 0.85, rkN(vec2(u + i * 13.7, i * 7.31))), w = 0.05 + 0.09 * rkN(vec2(u * 6.0, i * 3.7));   // (w: the riser's width, ragged)
  return a * (k < w ? k / w : 1.0 - (k - w) / (1.0 - w)); }
float rkWarp(vec2 f) { return 1.9 * rkN(f * vec2(0.11, 0.17) + 3.0) + 0.5 * rkN(f * vec2(0.5, 0.6) + 9.0) + 0.1 * rkN(f * 2.3 + 5.0); }
float rkBump(vec3 p, float fine) { vec2 f = rkUV(p); f.y += rkWarp(f);
  float amp = 0.25 + 0.95 * smoothstep(0.3, 0.7, rkN(p.xz * 0.23 + 13.0));   // (the layers stand out in places, are worn smooth in others)
  float a = rkN(f * vec2(0.3, 2.6)), b = rkN(f * vec2(0.9, 8.0) + 7.0);
  float j = 1.0 - smoothstep(0.0, 0.05, abs(rkN(f * vec2(0.31, 0.13) + 21.0) - 0.5));   // joints, across the layers
  return amp * (0.09 * a + 0.035 * b + 0.075 * rkStep(f.y * 1.9 + 1.6 * rkN(f * vec2(0.45, 0.5) + 31.0), f.x * 0.42) + fine * 0.035 * rkStep(f.y * 7.0 + 1.4 * rkN(f * vec2(1.1, 1.5)), f.x * 1.3)) - 0.05 * j + fine * (0.02 * rkN(f * vec2(3.0, 34.0)) + 0.012 * rkN(p.xz * 31.0 + p.y * 17.0)); }
` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec3 p = vRkP; vec2 q = p.xz, uv = q / (uRkR.zw - uRkR.xy); float dd = length(fwidth(q)) + abs(fwidth(p.y)), up = normalize(vRkN).y;
    float e = vRk.x + (rkF(q * 0.9) - 0.5) * 1.3;   // (its edge, wandering as turf does over rock)
    rkOn = smoothstep(-0.15, 0.2, e);
    vec3 ph = texture2D(uRk, uv).rgb, far = textureLod(uRk, uv, 5.5).rgb;
    float l = dot(ph, vec3(0.2126, 0.7152, 0.0722)), lf = dot(far, vec3(0.2126, 0.7152, 0.0722));
    // trodden earth round it, as the photo has it
    vec3 dirt = summer(ph) * vec3(1.06, 1.0, 0.92) * 1.4;
    float worn = smoothstep(-3.2, -0.3, e) * smoothstep(0.3, 0.62, rkF(q * 0.33 + 5.0) + 0.16 * smoothstep(-2.0, 0.0, e));
    diffuseColor.rgb = mix(diffuseColor.rgb, dirt, worn * 0.8 * (1.0 - rkOn));
    if (rkOn > 0.0) {
      vec2 f = rkUV(p); f.y += rkWarp(f);
      float n1 = 1.0 - smoothstep(0.1, 0.6, dd), n2 = 1.0 - smoothstep(0.02, 0.14, dd), n3 = 1.0 - smoothstep(0.004, 0.03, dd);
      float flat1 = smoothstep(0.5, 0.82, up);
      float lay = rkN(f * vec2(0.3, 2.6)), lay2 = rkN(f * vec2(0.9, 8.0) + 7.0), lay3 = rkN(f * vec2(3.0, 34.0));
      vec3 c = mix(vec3(0.215, 0.212, 0.212), vec3(0.42, 0.405, 0.38), 0.35 * mix(0.5, lay, n1) + 0.65 * rkF(q * 0.21 + 3.0));
      c *= 1.0 + n1 * 0.22 * (lay2 - 0.5) + n2 * 0.4 * (lay3 - 0.5) + n2 * 0.3 * (rkN(q * 17.0 + p.y * vec2(13.0, -11.0)) - 0.5) + n3 * 0.5 * (rkN(q * 60.0 + p.y * 43.0) - 0.5);
      c = mix(c, vec3(0.34, 0.235, 0.15), 0.45 * smoothstep(0.56, 0.78, rkF(f * vec2(0.16, 0.5) + 61.0)));   // iron, weathered
      float vein = smoothstep(0.80, 0.86, rkN(f * vec2(0.09, 1.1) + 77.0));
      c = mix(c, vec3(0.60, 0.55, 0.49) * (0.8 + 0.4 * rkN(q * 9.0)), vein * 0.75);   // pegmatite, along the layers
      // the photo's own light and dark, against its surroundings: the cracks and ledges where they are
      float rel = clamp(l / max(lf, 0.01), 0.3, 1.9); c *= mix(1.0, rel, 0.95 * flat1);
      c = mix(c, ph * vec3(1.5, 1.42, 1.3), 0.42 * flat1);
      // soil and turf in its hollows: tan or green in the photo, not grey
      float tan1 = smoothstep(1.32, 1.75, ph.r / max(ph.b, 0.01)), grn = smoothstep(1.02, 1.2, ph.g / max(ph.r, 0.01));
      rkSoil = max(tan1, grn) * smoothstep(0.72, 0.9, up);
      c = mix(c, mix(dirt, vec3(0.10, 0.135, 0.045) * (0.7 + 0.7 * rkF(q * 2.3)), grn) * (1.0 - 0.3 * n2 * rkN(q * 14.0)), rkSoil * 0.85);
      float j = 1.0 - smoothstep(0.0, 0.028 + 0.35 * dd, abs(rkN(f * vec2(0.31, 0.13) + 21.0) - 0.5));
      c *= 1.0 - 0.45 * j * n1 * (1.0 - rkSoil);
      // lichen: pale grey-green crusts, on what stands in the open
      float li = smoothstep(0.60, 0.70, rkF(q * 1.15 + p.y * vec2(0.9, -0.7) + 31.0)) * smoothstep(0.35, 0.65, rkN(q * 6.0 + p.y * vec2(4.7, -3.9) + 3.0));
      c = mix(c, vec3(0.47, 0.49, 0.40), li * 0.5 * (0.35 + 0.65 * n1) * (1.0 - rkSoil));
      // a face: black where water runs down it, moss toward its foot
      float face = 1.0 - smoothstep(0.55, 0.8, up), side = dot(q, vec2(0.7, -0.7)) + dot(q, vec2(0.7, 0.7));
      c *= 1.0 - 0.5 * face * smoothstep(0.45, 0.68, rkF(vec2(side * 1.1, p.y * 0.12)));
      float moss = smoothstep(0.75, 0.45, vRk.y) * smoothstep(0.45, 0.62, rkF(q * 1.7 + p.y * 1.3 + 11.0));
      c = mix(c, vec3(0.075, 0.105, 0.03), moss * 0.6);
      // mica: its flakes catch the sun, close to
      c += n3 * vec3(0.22) * step(0.988, rkH1(floor(vec2(f.x * 190.0, f.y * 230.0)))) * step(0.5, rkH1(floor(cameraPosition.xz * 9.0 + f * 60.0)));
      diffuseColor.rgb = mix(diffuseColor.rgb, c, rkOn);
    }
    // the light a ledge's foot and a cleft lose
    float o = clamp(vRk.y, 0.0, 1.0); diffuseColor.rgb *= mix(1.0, 0.18 + 0.82 * smoothstep(0.3, 0.98, o), smoothstep(-6.0, -1.0, vRk.x));
  }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if (rkOn > 0.0) {
    float dd = length(fwidth(vRkP.xz)) + abs(fwidth(vRkP.y)), amt = rkOn * (1.0 - 0.85 * rkSoil) * (1.0 - smoothstep(0.12, 0.7, dd));
    if (amt > 0.0) { float fine = 1.0 - smoothstep(0.008, 0.05, dd), h = max(0.012, dd * 0.7), b0 = rkBump(vRkP, fine);
      vec3 gw = vec3(rkBump(vRkP + vec3(h, 0, 0), fine) - b0, rkBump(vRkP + vec3(0, h, 0), fine) - b0, rkBump(vRkP + vec3(0, 0, h), fine) - b0) / h;
      gw -= vRkN * dot(gw, vRkN); normal = normalize(normal - (viewMatrix * vec4(gw, 0.0)).xyz * 0.95 * amt); }
  }`);
    };
    mat.customProgramCacheKey = () => (key ? key.call(mat) : '') + '+parkrock';
    return mat;
  }
  function* meshFor(T, P, k) {   // k: vertices a cell each way
    const w = (P.w - 1) * k + 1, h = (P.h - 1) * k + 1, id = new Int32Array(w * h).fill(-1), pos = [], uv = [], rk = [], idx = [];
    const t = T.box, lonOf = x => west + (x - base.x0) / mx * r, latOf = z => north - (z - base.z0) / mz * r;
    for (let y = 0; y < h; y++) { yield; for (let x = 0; x < w; x++) {
      const fx = x / k, fy = y / k, sd = bAt(P.sd, P, fx, fy) * sdq; if (sd < -margin) continue;
      const X = P.X0 + (fx + 0.5) * mx, Z = P.Z0 + (fy + 0.5) * mz, lon = lonOf(X), lat = latOf(Z), o = own(sd), g = o < 1 ? ground(T.dem, lon, lat) : 0;
      const rw = ss(0.15, 1.3, sd) * (P.soil && sd > 0 ? 1 - bAt(P.soil, P, fx, fy) / 255 : 1);
      id[y * w + x] = pos.length / 3; pos.push(X, (o ? hAt(P, fx, fy) * o : 0) + (rw ? rw * ledges(X - P.X0, Z - P.Z0) : 0) + g * (1 - o) - (sd < 1.2 - margin ? 0.05 : 0), Z);
      uv.push((lon - t.west) / (t.east - t.west), (t.north - lat) / (t.north - t.south)); rk.push(sd, bAt(P.sky, P, fx, fy) / 255);
    } }
    for (let y = 0; y < h - 1; y++) { if (y % 8 === 0) yield; for (let x = 0; x < w - 1; x++) { const a = id[y * w + x], b = id[y * w + x + 1], c = id[y * w + w + x], d = id[y * w + w + x + 1]; if (a < 0 || b < 0 || c < 0 || d < 0) continue;
      // (split along whichever diagonal is the flatter, so a ledge's edge isn't sawn across)
      if (Math.abs(pos[a * 3 + 1] - pos[d * 3 + 1]) < Math.abs(pos[b * 3 + 1] - pos[c * 3 + 1])) idx.push(a, c, d, a, d, b); else idx.push(a, c, b, b, c, d); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('rk', new THREE.Float32BufferAttribute(rk, 2)); g.setIndex(idx); yield; if (pos.length) { yield* normals(g); yield* sphere(g); }
    const m = new THREE.Mesh(g, rockMat(T, P)); m.userData.T = T; return m;
  }
  function* meshesFor(Ts, P, k) { const out = []; for (const T of Ts) out.push(yield* meshFor(T, P, k)); return out; }
  const clear = P => { P.job = (P.job || 0) + 1; P.busy = false; if (P.lod) paint(P, false); for (const m of P.meshes) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } P.meshes = []; P.lod = 0; };
  const over = P => P.tiles ||= tiles.filter(T => T.x1 > P.X0 && T.x0 < P.X1 && T.z1 > P.Z0 && T.z0 < P.Z1);
  const loader = new THREE.ImageBitmapLoader(); loader.setOptions({ imageOrientation: 'none' });
  const tex = P => P.loading ||= new Promise((ok, no) => loader.load(`${url}/${P.k}.jpg`, ok, undefined, no)).then(img => {
    const t = new THREE.Texture(img); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.needsUpdate = true;
    // where the photo shows earth or turf on it (tan or green, as the shader reads it), a cell at a time: no ledges there
    try { const cv = document.createElement('canvas'); cv.width = P.w; cv.height = P.h; const g = cv.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, P.w, P.h);
      const d = g.getImageData(0, 0, P.w, P.h).data, lin = v => Math.pow(v / 255, 2.2) + 0.003; P.soil = new Uint8Array(P.w * P.h);
      for (let i = 0; i < P.soil.length; i++) { const R = lin(d[i * 4]), G = lin(d[i * 4 + 1]), B = lin(d[i * 4 + 2]); P.soil[i] = 255 * Math.max(ss(1.2, 1.6, R / B), ss(1.02, 1.2, G / R)); } } catch (err) { console.warn('[parkrocks] soil', err); }
    P.tex = t; }, err => { console.warn('[parkrocks] photo', P.k, err); setTimeout(() => { P.loading = null; }, 15000); });
  const dist = (P, x, z) => Math.hypot(Math.max(P.X0 - x, 0, x - P.X1), Math.max(P.Z0 - z, 0, z - P.Z1));
  return {
    credit: meta.credit, patches,
    // the ground's height there: a walker climbs the rock (g: the 10 m ground's)
    at(x, z, g) { if (!inBox(x, z)) return g; const f = find(x, z); if (!f) return g; const o = own(f.sd); return hAt(f.P, f.fx, f.fy) * o + g * (1 - o); },
    // the tile's trees: none on bare rock, the rest stood on the real ground (n floats a tree: x, y, z ... and last its chance, 9 = never drawn)
    seat(S, n) { for (let i = 0; i < S.length; i += n) { if (!inBox(S[i], S[i + 2])) continue; const f = find(S[i], S[i + 2]); if (!f) continue; if (f.sd > -1) S[i + n - 1] = 9; else { const o = own(f.sd); S[i + 1] = (hAt(f.P, f.fx, f.fy) - 0.5) * o + S[i + 1] * (1 - o); } } },
    // a tile's going, or its photo's changed: its patches with it
    drop(T) { for (const P of patches) if ((P.busy && over(P).includes(T)) || P.meshes.some(m => m.userData.T === T)) clear(P); if (T.cutMat) { T.cutMat.dispose(); T.cutMat = null; } },
    update(view) {
      if (view.x < base.x0 - 3000 || view.x > base.x1 + 3000 || view.z < base.z0 - 3000 || view.z > base.z1 + 3000) { for (const P of patches) if (P.lod) clear(P); return; }
      const R = Math.max(800, Math.min(2200, view.dist * 1.3)); let built = patches.filter(P => P.busy).length;
      for (const P of patches.slice().sort((a, b) => dist(a, view.x, view.z) - dist(b, view.x, view.z))) {
        const d = dist(P, view.x, view.z), Ts = over(P), ready = Ts.length && Ts.every(T => T.state === 'ready' && T.photo === 'done' && T.full.visible);
        if ((P.lod || P.busy) && (!ready || d > R * 1.3)) { clear(P); continue; }
        if (!ready || d > R || P.busy) continue;
        const want = d < 60 && view.dist <= 900 && P.w * P.h < 24000 && (view.dist < 220 || view.foot) ? 3 : d < 450 && view.dist <= 900 ? 2 : 1; if (P.lod >= want || built > 1) continue;
        if (!P.tex) { tex(P); continue; }
        for (const T of Ts) if (!T.cutMat) { T.cutMat = cut(wrap(T.mat.map, false)); T.full.material = T.cutMat; }
        // (made in slices, slice.js, the one there now standing till it's done)
        P.busy = true; built++; const job = P.job = (P.job || 0) + 1;
        sliced(meshesFor(Ts, P, want), -2.5e5, () => P.job === job).then(ms => { if (!ms || P.job !== job) { for (const m of ms || []) { m.geometry.dispose(); m.material.dispose(); } return; }
          clear(P); P.meshes = ms; scene.add(...ms); P.lod = want; paint(P, true); }).catch(err => { P.busy = false; console.warn('[parkrocks]', err); });
      }
    },
  };
}
