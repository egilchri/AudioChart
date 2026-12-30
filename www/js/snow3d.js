// Snow (asked: "add Snow to the weather widget, where I can pick an amount of snow? I think I'd like to see the streets,
// after plowing. And of course integrate with day and night views"): the storm over, the streets plowed. Portsmouth's
// (regions3d.js `snow`), loaded the first time an amount is picked; with none, nothing here is loaded, drawn or compiled.
//   the ground, roofs, walls' tops, steps and shrubs: white where they face the sky (in every Lambert material's own
//     shader, by a define: SNOW = what the surface is), not under a porch or indoors
//   the streets: wet asphalt, a little left on it; sidewalks shoveled to a path; banks along both, by the amount, open at
//     corners, crosswalks and driveways
//   the trees: bare, snow along their limbs; about one in seven an evergreen, dusted
//   light: the sun's shadows of the buildings, blue; at night the street lamps' pools and the windows' spill. The snow only
//     reflects: none of it glows by itself
import * as THREE from 'three';
import { Floats, normals, sphere, sliced } from './slice.js';
import { spruce } from './terrain3d.js';

export const AMOUNTS = { none: 0, dusting: 0.02, 6: 0.15, 12: 0.3, 24: 0.6 };   // (metres lying)
const GROUND = 2, ROAD = 3, WALK = 4, PAINT = 5, BARE = 6, FIR = 7, BANK = 8, GROWN = 9, ANY = 1;   // (GROWN: Lincoln Avenue's trees, parktrees3d.js: vBark says wood or needles)
const SIZE = 2048, LSIZE = 1024;

const GLSL = `
#ifdef SNOW
uniform float uSnow[ 12 ];   // 0 amount m, 1 night, 2-4 the way to the sun, 5-6 the map's west and north, 7 its width, 8 its top, 9 its depth, 10 the sun's strength, 11 the lamps'
uniform sampler2D uSnowMap[ 2 ];   // how high things stand round here, from over them; the lamps' light on the ground
float sCov = 0.0, sWet = 0.0, sIn = 0.0; vec3 sW = vec3(0.0), sN = vec3(0.0, 1.0, 0.0);
float snH(vec2 p) { p = mod(p, 4096.0); vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float snN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(snH(i), snH(i + vec2(1.0, 0.0)), f.x), mix(snH(i + vec2(0.0, 1.0)), snH(i + 1.0), f.x), f.y); }
float snTop(vec2 p) { return uSnow[8] - textureLod(uSnowMap[0], (p - vec2(uSnow[5], uSnow[6])) / uSnow[7] * vec2(1.0, -1.0) + vec2(0.0, 1.0), 0.0).r * uSnow[9]; }
#endif`;

const COVER = `
#ifdef SNOW
{ sW = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz; sN = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
  vec2 mu = (sW.xz - vec2(uSnow[5], uSnow[6])) / uSnow[7]; sIn = step(0.01, min(min(mu.x, mu.y), min(1.0 - mu.x, 1.0 - mu.y)));
  float amt = uSnow[0], away = length(vViewPosition), px = max(length(dFdx(sW.xz)), length(dFdy(sW.xz)));
  float n1 = snN(sW.xz * 0.55 + sW.y * 0.3), n2 = snN(sW.xz * 3.1 + sW.y), n = mix(n1 * 0.55 + n2 * 0.45, 0.5, smoothstep(0.5, 6.0, px));
  float deep = smoothstep(0.02, 0.2, amt), lum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 white = vec3(0.93, 0.955, 0.985) * (0.93 + 0.09 * n);
  // under a roof? (all round it, so a wire or a rail overhead keeps nothing off)
  float open = 1.0; if (sIn > 0.5) { float e = 0.35 + uSnow[7] / 2048.0, u = 1.0; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -e : e, i % 2 == 0 ? -e : e); u = min(u, smoothstep(0.35, 0.8, snTop(sW.xz + o) - sW.y)); } open = 1.0 - u; }
  #if SNOW == ${GROUND}
    // the aerial photo, all summer: its paving (grey) as plowed where no street of ours is laid, its woods a little dark from far
    float mx = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), mn = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)), grey = 1.0 - smoothstep(0.10, 0.26, (mx - mn) / max(mx, 0.01));
    float pave = grey * smoothstep(0.045, 0.09, lum) * (1.0 - smoothstep(0.36, 0.55, lum)) * smoothstep(260.0, 900.0, away);
    float wood = (1.0 - smoothstep(0.08, 0.19, lum)) * (1.0 - 0.6 * grey) * smoothstep(700.0, 3200.0, away);
    float blue = smoothstep(1.05, 1.35, diffuseColor.b / max(0.003, diffuseColor.r)) * (1.0 - smoothstep(0.06, 0.12, lum)) * max(1.0 - smoothstep(1.2, 1.9, sW.y), smoothstep(1.02, 1.15, diffuseColor.b / max(0.003, diffuseColor.g)) * (1.0 - smoothstep(2.5, 4.5, sW.y)));   // (higher up, only bluer than it's green: not grass in the shade)
    sCov = smoothstep(0.35, 0.65, sN.y + (n - 0.5) * 0.25) * smoothstep(0.35, 1.05, sW.y + (n - 0.5) * 0.5) * (1.0 - 0.80 * pave) * (1.0 - blue) * mix(smoothstep(0.30, 0.62, n + 0.12), 1.0, deep);
    sWet = pave; white = mix(white, vec3(0.15, 0.14, 0.14) + 0.6 * lum, wood * 0.80); white *= 0.93 + 0.7 * clamp(lum - 0.06, -0.05, 0.12);
  #elif SNOW == ${ROAD}
    { // the plow's leavings: thin streaks the way the road runs, more toward its sides
      vec2 r = vMapUv * 8.0; float s = snN(vec2(r.x * 4.5, r.y * 0.5)) * 0.35 + snN(vec2(r.x * 11.0 + 9.0, r.y * 2.3)) * 0.30 + snN(r * 0.35 + 3.0) * 0.35, side = max(smoothstep(2.2, 4.6, abs(r.x)), 0.35 * (1.0 - smoothstep(0.15, 0.6, abs(r.x)))); s = mix(s, 0.52, smoothstep(0.15, 1.2, px));
      sCov = smoothstep(0.60, 0.92, s + 0.13 * side + 0.03 * deep) * (0.20 + 0.22 * deep); sWet = 1.0; diffuseColor.rgb *= 0.56 + 0.12 * n; }
  #elif SNOW == ${PAINT}
    sCov = smoothstep(0.55, 0.8, n) * 0.4; sWet = 1.0; diffuseColor.rgb *= 0.72;
  #elif SNOW == ${WALK}
    sCov = smoothstep(0.52, 0.72, n) * (0.35 + 0.4 * deep); sWet = 0.6; diffuseColor.rgb *= 0.66;
  #elif SNOW == ${BANK}
    sCov = 1.0; white *= vColor.r; white = mix(white * vec3(0.80, 0.76, 0.70), white, smoothstep(0.55, 0.95, vColor.r + (n2 - 0.5) * 0.35));
  #elif SNOW == ${BARE}
    sCov = smoothstep(0.35, 0.8, sN.y + (n2 - 0.5) * 0.5) * (0.35 + 0.5 * deep) * open * mix(1.0, 0.3, smoothstep(40.0, 200.0, away));
  #elif SNOW == ${GROWN}
    sCov = smoothstep(0.35, 0.8, sN.y + (n2 - 0.5) * 0.5) * mix((0.25 + 0.2 * deep) * smoothstep(0.3, 0.7, n2), (0.35 + 0.5 * deep) * mix(1.0, 0.4, smoothstep(40.0, 200.0, away)), vBark); diffuseColor.rgb *= mix(vec3(0.5, 0.52, 0.6), vec3(1.0), vBark);
  #elif SNOW == ${FIR}
    sCov = smoothstep(0.55, 0.9, sN.y * 0.6 + (n2 - 0.5) * 0.9 + 0.10 + 0.10 * deep) * (0.35 + 0.35 * deep) * mix(1.0, 0.75, smoothstep(100.0, 500.0, away));
  #else
    { float a = mix(0.72, 0.36, deep); sCov = smoothstep(a, a + 0.18, sN.y + (n - 0.5) * 0.12) * open * mix(smoothstep(0.34, 0.6, n + 0.10), 1.0, deep) * smoothstep(0.2, 0.7, sW.y); }
  #endif
  #if SNOW == ${GROUND} || SNOW == ${BANK}   // (lumps and crust, close by)
    { float k = (1.0 - smoothstep(18.0, 70.0, away)) * sCov; if (k > 0.01) { vec2 p = sW.xz + sW.y * 0.4; float e = 0.08, h0 = snN(p * 1.7) * 0.5 + snN(p * 6.0) * 0.14, hx = snN((p + vec2(e, 0.0)) * 1.7) * 0.5 + snN((p + vec2(e, 0.0)) * 6.0) * 0.14, hz = snN((p + vec2(0.0, e)) * 1.7) * 0.5 + snN((p + vec2(0.0, e)) * 6.0) * 0.14;
      vec3 b = vec3(h0 - hx, 0.0, h0 - hz) / e * (SNOW == 8 ? 0.42 : 0.16); normal = normalize(normal + (viewMatrix * vec4(b * k, 0.0)).xyz); white *= 1.0 - 0.10 * k * snN(p * 19.0); } }
  #endif
  diffuseColor.rgb = mix(diffuseColor.rgb, white, sCov); totalEmissiveRadiance *= 1.0 - sCov;
}
#endif
`;

const LIGHT = `
#ifdef SNOW
{ float flat_ = smoothstep(0.5, 0.8, sN.y); vec3 alb = diffuseColor.rgb;
  // the buildings' shadows on it, and on the streets (they stand in the map: a walk toward the sun)
  if (sIn > 0.5 && uSnow[10] > 0.0 && (sCov > 0.05 || sWet > 0.05)) { vec3 L = vec3(uSnow[2], max(uSnow[3], 0.16), uSnow[4]); L /= length(L.xz); float sh = 0.0, s = 0.8 + uSnow[7] / 900.0 + 0.2 * snH(gl_FragCoord.xy);
    for (int i = 0; i < 14; i++) { vec3 p = sW + L * s; sh = max(sh, smoothstep(0.0, 0.25 + s * 0.02, snTop(p.xz) - p.y - 0.25)); s *= 1.32; if (sh > 0.98) break; }
    reflectedLight.directDiffuse *= 1.0 - sh * 0.92 * uSnow[10]; reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(0.80, 0.93, 1.16), sh * sCov); }
  reflectedLight.indirectDiffuse *= mix(vec3(1.0), mix(vec3(0.84, 0.95, 1.16), vec3(0.93, 0.98, 1.07), smoothstep(0.08, 0.35, uSnow[3])), sCov);   // (and at dawn and sunset the shade is the sky's blue, the light on it warm)
  // wet, it gives back the sky
  #if NUM_HEMI_LIGHTS > 0
    { float f = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 5.0); reflectedLight.indirectDiffuse += hemisphereLights[0].skyColor * f * 0.20 * sWet * (1.0 - sCov); }
  #endif
  if (uSnow[11] > 0.0 && sIn > 0.5) { vec2 mu = (sW.xz - vec2(uSnow[5], uSnow[6])) / uSnow[7]; float top = snTop(sW.xz), roof = step(abs(top - sW.y), 0.9);
    { float e = 0.35 + uSnow[7] / 1400.0; for (int i = 0; i < 4; i++) roof = max(roof, step(abs(snTop(sW.xz + vec2(i < 2 ? -e : e, i % 2 == 0 ? -e : e)) - sW.y), 0.9)); }   // (an eave too)
    float lamp = textureLod(uSnowMap[1], vec2(mu.x, 1.0 - mu.y), 0.0).r * (1.0 - 0.85 * roof), spill = 0.0;
    if (roof < 0.5 && flat_ > 0.0) for (int i = 0; i < 4; i++) { vec2 d = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0); for (int k = 1; k < 4; k++) { float r = float(k) * 1.1; if (snTop(sW.xz + d * r) > sW.y + 2.2) { spill = max(spill, (1.0 - r / 4.0) * smoothstep(0.52, 0.7, snN(sW.xz * 0.21 + 40.0))); break; } } }
    reflectedLight.indirectDiffuse += alb * uSnow[11] * (vec3(1.0, 0.80, 0.55) * lamp * (0.25 + 0.75 * flat_) + vec3(1.0, 0.62, 0.30) * spill * 0.45 * flat_); }
}
#endif
`;

let chunks = false;
const U = new Float32Array(12), MAPS = [null, null];
function patch() {   // three.js's own pieces of the Lambert shader: nothing in them without the define
  if (chunks) return; chunks = true; const C = THREE.ShaderChunk;
  C.lights_lambert_pars_fragment += GLSL; C.lights_lambert_fragment = COVER + C.lights_lambert_fragment; C.aomap_fragment = LIGHT + C.aomap_fragment;
  Object.assign(THREE.ShaderLib.lambert.uniforms, { uSnow: { value: U }, uSnowMap: { value: MAPS } });
}

// a bare tree, a unit high: a trunk and its limbs forking, then twigs; and one far off, a few flat sprays of the same
function bareTree(seed, deep, far = false) {
  let sd = seed; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, P = [], up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3();
  // (far: only blades, few of them)
  const limb = (p, d, L, r, k) => {
    const q = p.clone().addScaledVector(d, L), r2 = r * 0.62, n = k > 1 ? 3 : 4; a.crossVectors(d, Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : up).normalize(); b.crossVectors(d, a); const A = a.clone(), B = b.clone();
    if (k > 2 || (far && k)) { for (const s of far ? [k % 2 ? A : B] : [A, B]) P.push(...p.clone().addScaledVector(s, -r * (far ? 1.6 : 1)), ...p.clone().addScaledVector(s, r * (far ? 1.6 : 1)), ...q); }   // (a twig: two blades)
    else for (let i = 0; i < n; i++) { const c = (t, w, c0) => c0.clone().addScaledVector(A, Math.cos(t) * w).addScaledVector(B, Math.sin(t) * w), t0 = i / n * 6.2832, t1 = (i + 1) / n * 6.2832, p0 = c(t0, r, p), p1 = c(t1, r, p), q0 = c(t0, r2, q), q1 = c(t1, r2, q); P.push(...p0, ...q0, ...p1, ...p1, ...q0, ...q1); }
    if (k >= deep) return;
    const kids = k === 0 ? 6 : k === 1 ? 4 : 4, off = R() * 6.28;
    for (let i = 0; i < kids; i++) { const t = k === 0 ? 0.42 + 0.58 * i / (kids - 1) : 0.35 + 0.65 * (i + R() * 0.6) / kids, at = p.clone().addScaledVector(d, L * t), an = off + i * 2.4, lean = k === 0 ? 0.95 - 0.55 * i / kids : 0.75 + R() * 0.35;
      const nd = d.clone().multiplyScalar(Math.cos(lean)).addScaledVector(A, Math.sin(lean) * Math.cos(an)).addScaledVector(B, Math.sin(lean) * Math.sin(an)); nd.y += 0.16; nd.normalize(); limb(at, nd, L * (k === 0 ? 0.72 - 0.2 * i / kids : 0.62) * (0.85 + R() * 0.3), r * (1 - 0.38 * t) * 0.52, k + 1); }
  };
  limb(new THREE.Vector3(0, 0, 0), up.clone(), 0.56, 0.026, 0);
  let top = 0, wide = 0; for (let i = 0; i < P.length; i += 3) { top = Math.max(top, P[i + 1]); wide = Math.max(wide, Math.hypot(P[i], P[i + 2])); }
  for (let i = 0; i < P.length; i += 3) { P[i] /= wide; P[i + 1] /= top; P[i + 2] /= wide; }   // (its crown a radius of one, as the summer tree's)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}

// the lamps' light, from over them: a soft disc for each, added up; and their heads, lit
const DISC = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  vertexShader: 'varying vec2 q; void main() { q = position.xz; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 q; void main() { float d = dot(q, q); if (d > 1.0) discard; float f = 1.0 / (1.0 + 7.0 * d); gl_FragColor = vec4(vec3((f - 0.125) * 0.9 * (1.0 - d)), 1.0); }' });

// scene parts, handed in: roots() → [{ o, kind }]: what the snow lies on; blocks() → what stands in the map; towns() → [{ data, W, yAt, lights, buildings, group }]
export function makeSnow({ scene, renderer, wx, wz, roots, blocks, towns, trees, treeCap }) {
  patch();
  const depth = new THREE.DepthTexture(SIZE, SIZE, THREE.UnsignedIntType); depth.minFilter = depth.magFilter = THREE.NearestFilter;
  const RT = new THREE.WebGLRenderTarget(SIZE, SIZE, { depthTexture: depth, generateMipmaps: false }), LT = new THREE.WebGLRenderTarget(LSIZE, LSIZE, { depthBuffer: false, generateMipmaps: false });
  MAPS[0] = depth; MAPS[1] = LT.texture;
  const flat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false }), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), lampScene = new THREE.Scene();
  const S = { key: 'none', amount: 0, on: false, meshes: null, banks: new Map() }; const away = new Set(); let marked = new Map(), scan = -1e9, box = null, boxT = 0, seen = 0, lamps = null, heads = null;

  // ── What each material is: its define, put on and taken off ──
  const mark = (m, k) => { if (!m?.isMeshLambertMaterial || marked.get(m) === k) return; if (!marked.has(m)) m.userData.snowWas = m.defines; m.defines = { ...(m.userData.snowWas || {}), SNOW: k }; m.needsUpdate = true; marked.set(m, k); };
  function markAll() { for (const { o, kind } of roots()) o.traverse(q => { if (!q.isMesh || q.userData.snow === 0) return; if (q.material.userData?.summer) { q.visible = false; away.add(q); return; } for (const m of Array.isArray(q.material) ? q.material : [q.material]) mark(m, q.userData.snow ?? kind(m, q)); }); }
  function unmark() { for (const q of away) q.visible = true; away.clear(); for (const m of marked.keys()) { m.defines = m.userData.snowWas; delete m.userData.snowWas; m.needsUpdate = true; } marked = new Map(); }

  // ── The map of what stands round here, from over it ──
  function drawMap(c, look, y0, dist) {
    const w = 320 * 1.4 ** Math.round(Math.log(Math.min(8, Math.max(1, (c.y - y0) * 2.4 / 320))) / Math.log(1.4)), t = w / SIZE, ahead = Math.min(w * 0.3, 90 + (c.y - y0) * 0.8), x = Math.round((c.x + look.x * ahead) / (t * 64)) * t * 64, z = Math.round((c.z + look.z * ahead) / (t * 64)) * t * 64, now = performance.now(), n = blocks().reduce((a, o) => a + o.children.length, 0);
    if (box && box.w === w && Math.hypot(box.x - x, box.z - z) < w * 0.12 && n === seen && now - boxT < 6000) return;
    if (box && now - boxT < 250) return;
    box = { x, z, w }; boxT = now; seen = n; const top = y0 + 130, D = 150;
    cam.left = cam.bottom = -w / 2; cam.right = cam.top = w / 2; cam.near = 0; cam.far = D; cam.position.set(x, top, z); cam.up.set(0, 0, -1); cam.lookAt(x, top - 1, z); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const keep = new Set(blocks()), was = scene.children.map(o => o.visible), hidden = []; for (const o of scene.children) if (!keep.has(o)) o.visible = false;
    for (const o of keep) for (const ch of o.children) if (ch.userData.snowLow && ch.visible) { hidden.push(ch); ch.visible = false; }
    const rt = renderer.getRenderTarget(), ov = scene.overrideMaterial, au = renderer.autoClear, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), bg = scene.background; scene.background = null; renderer.autoClear = true; renderer.setClearColor(0, 0);
    scene.overrideMaterial = flat; renderer.setRenderTarget(RT); renderer.render(scene, cam); scene.overrideMaterial = ov;
    renderer.setRenderTarget(LT); renderer.render(lampScene, cam);
    renderer.setRenderTarget(rt); renderer.autoClear = au; renderer.setClearColor(cc, ca); scene.background = bg; scene.children.forEach((o, i) => { o.visible = was[i]; }); for (const ch of hidden) ch.visible = true;
    U[5] = x - w / 2; U[6] = z - w / 2; U[7] = w; U[8] = top; U[9] = D;
  }

  // ── The streets' lamps ──
  function lampsIn() {
    const L = towns().flatMap(t => t.lights.map(o => { const a = o.lan ? 0 : -o.sd * 2.45, k = Math.hypot(o.nx, o.nz) || 1; return [o.x + o.nx / k * a, t.yAt(o.x, o.z, 0.44), o.z + o.nz / k * a, o.lan ? 3.7 : 9.05]; }));
    if (!L.length || (lamps && lamps.count === L.length)) return; if (lamps) { lampScene.remove(lamps); scene.remove(heads); lamps.dispose(); heads.geometry.dispose(); }
    const m4 = new THREE.Matrix4(); lamps = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), DISC, L.length); lamps.frustumCulled = false; L.forEach((p, i) => lamps.setMatrixAt(i, m4.makeScale(p[3] < 5 ? 10 : 15, 1, p[3] < 5 ? 10 : 15).setPosition(p[0], p[1] + 9, p[2]))); lampScene.add(lamps);
    heads = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap(p => [p[0], p[1] + p[3], p[2]]), 3)), new THREE.PointsMaterial({ color: 0xffd9a0, size: 1.1, map: glow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    heads.name = 'snow lamps'; heads.visible = false; scene.add(heads); box = null;
  }
  let GLOW = null; const glow = () => { if (GLOW) return GLOW; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.18, '#fff'); g.addColorStop(0.4, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return (GLOW = new THREE.CanvasTexture(cv)); };

  // ── The banks the plow and the shovels leave ──
  const bankMat = new THREE.MeshLambertMaterial({ vertexColors: true }); bankMat.defines = { SNOW: BANK };
  const packMat = new THREE.MeshLambertMaterial({ color: 0x8d8b88, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); packMat.defines = { SNOW: WALK };
  function* bankJob(t, amt) {
    const H = amt * 1.75 + 0.05, IN = 0.35 + amt * 1.5, W = t.W, cells = new Map(), pack = [new Floats(), new Floats(Uint32Array)];
    const h2 = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); }, noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };
    // every roadway's pieces by 24 m square: no bank on one
    const grid = new Map(), sq = (x, z) => Math.floor(x / 24) * 65536 + Math.floor(z / 24); let n = 0;
    for (const { r, Q } of W) { if (++n % 40 === 0) yield; for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], e = [a.x, a.z, b.x, b.z, r.w / 2, r], x0 = Math.floor((Math.min(a.x, b.x) - 9) / 24), x1 = Math.floor((Math.max(a.x, b.x) + 9) / 24), z0 = Math.floor((Math.min(a.z, b.z) - 9) / 24), z1 = Math.floor((Math.max(a.z, b.z) + 9) / 24); for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = x * 65536 + z; (grid.get(k) || grid.set(k, []).get(k)).push(e); } } }
    const other = (x, z, not, m) => { for (const [ax, az, bx, bz, h, r] of grid.get(sq(x, z)) || []) { if (r === not) continue; const dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - ax - dx * u, z - az - dz * u) < h + m) return true; } return false; };
    // a driveway to each house on a street of houses: a car's width beside it, by the nearest street
    const drives = new Map(); n = 0;
    const near = new Map(); for (const w of W) if (w.r.c === 'res' || w.r.c === 'unc' || w.r.c === 'ter' || w.r.c === 'sec') w.Q.forEach((q, i) => { const k = sq(q.x, q.z); (near.get(k) || near.set(k, []).get(k)).push([w, i]); });
    for (const b of t.buildings) { if (++n % 200 === 0) yield; if ((b.e || 0) > 9 || b.p.length < 4) continue; let x = 0, z = 0, x0 = 1e9, x1 = -1e9; for (const p of b.p) { const a = wx(p[0]), c = wz(p[1]); x += a / b.p.length; z += c / b.p.length; x0 = Math.min(x0, a); x1 = Math.max(x1, a); } if (x1 - x0 < 6 || x1 - x0 > 22) continue;
      let best = null, bd = 24; for (const ox of [-24, 0, 24]) for (const oz of [-24, 0, 24]) for (const [w, i] of near.get(sq(x + ox, z + oz)) || []) { const d = Math.hypot(w.Q[i].x - x, w.Q[i].z - z); if (d < bd) { bd = d; best = [w, i]; } } if (!best) continue;
      const [w, i] = best, q = w.Q[i], N = w.N[i], k = Math.hypot(N.nx, N.nz) || 1, sd = ((x - q.x) * N.nx + (z - q.z) * N.nz) > 0 ? 1 : -1, s = q.s + (x - q.x) * N.dx + (z - q.z) * N.dz + (h2(x, z) > 0.5 ? 1 : -1) * ((x1 - x0) / 2 + 1.9), off = Math.abs((x - q.x) * N.nx + (z - q.z) * N.nz) / k; if (off < w.r.w / 2 + 4) continue; const L = drives.get(w) || drives.set(w, []).get(w); if (s > 3 && s < w.Q.at(-1).s - 3 && !L.some(d => d.sd === sd && Math.abs(d.s - s) < 6)) L.push({ s, sd, off }); }
    const cell = (x, z) => { const k = `${Math.floor(x / 400)},${Math.floor(z / 400)}`; return cells.get(k) || cells.set(k, [new Floats(), new Floats(), new Floats(Uint32Array)]).get(k); };
    const at = (Q, N, s, o) => { let i = 1; while (i < Q.length - 1 && Q[i].s < s) i++; const a = Q[i - 1], b = Q[i], u = Math.max(0, Math.min(1, (s - a.s) / ((b.s - a.s) || 1))), m = N[i - 1], e = N[i], nx = m.nx + (e.nx - m.nx) * u, nz = m.nz + (e.nz - m.nz) * u; return [a.x + (b.x - a.x) * u + nx * o, a.z + (b.z - a.z) * u + nz * o]; };
    // a ridge along the road, s0 to s1: [offset, height share, lift, shade] across it
    const ridge = (Q, N, s0, s1, prof, hk, seedO) => { const L = s1 - s0; if (L < 1.2) return; const m = Math.max(2, Math.ceil(L / 1.7)), mid = at(Q, N, (s0 + s1) / 2, 0), [pos, col, idx] = cell(mid[0], mid[1]), base = pos.length / 3, K = prof.length;
      for (let i = 0; i <= m; i++) { const s = s0 + L * i / m, end = Math.min(1, Math.min(s - s0, s1 - s) / 1.4), e = Math.sqrt(end); for (const [o, k, lift, sh] of prof) { const w = o[0] + (o[1] - o[0]) * e, [x, z] = at(Q, N, s, w), v = noise(x * 0.8 + seedO, z * 0.8), y = t.yAt(x, z, lift - (k ? 0 : 0.05)) + k * hk * e * (0.62 + 0.76 * v); pos.push(x, y, z); const c = Math.min(1, sh * (0.86 + 0.28 * noise(x * 2.3, z * 2.3))); col.push(c, c, c); } }
      const out = prof.at(-1)[0][1] > prof[0][0][1]; for (let i = 0; i < m; i++) for (let j = 0; j + 1 < K; j++) { const a = base + i * K + j; if (out) idx.push(a, a + 1, a + K, a + 1, a + K + 1, a + K); else idx.push(a, a + K, a + 1, a + 1, a + K, a + K + 1); } };
    n = 0;
    for (const w of W) { const { r, Q, N } = w; if (++n % 3 === 0) yield; if (r.c === 'ser' || r.nw) continue; const L = Q.at(-1).s, hw = r.w / 2; if (L < 4) continue;
      for (const sd of [-1, 1]) { const has = r.sw === 'b' || (r.sw === 'l' && sd < 0) || (r.sw === 'r' && sd > 0), wide = has ? r.k || 4.2 : 0, OUT = has ? Math.min(0.32 * wide, 0.3 + amt * 1.5) : 0.5 + amt * 2.2;
        const cuts = []; for (const q of Q) if (q.j) for (const c of [q.s - q.j / 2 - 2, q.s + q.j / 2 + 2]) cuts.push([c - 1.7, c + 1.7]);
        for (const d of drives.get(w) || []) if (d.sd === sd) { cuts.push([d.s - 1.75, d.s + 1.75, d]); }
        const bad = []; for (let s = 0; s <= L; s += 0.9) for (const o of [hw - IN * 0.5, hw + OUT]) { const [x, z] = at(Q, N, s, sd * o); if (other(x, z, r, 0.7)) { bad.push([s - 0.7, s + 0.7]); break; } }
        const run = (C, f) => { let s = 0; for (const [a, b] of [...C.sort((p, q) => p[0] - q[0]), [L, L]]) { if (a - s > 1.2) f(s, Math.min(a, L)); s = Math.max(s, b); } }, o = x => [sd * hw, sd * x];
        run([...cuts, ...bad], (a, b) => ridge(Q, N, a, b, [[o(hw - IN), 0, 0.31, 0.62], [o(hw - IN * 0.62), 0.5, 0.31, 0.74], [o(hw - IN * 0.12), 0.95, 0.35, 0.93], [o(hw + OUT * 0.4), 0.8, has ? 0.45 : 0.25, 1], [o(hw + OUT), 0, has ? 0.45 : 0.1, 1]], H, 0));
        if (has) { const e = hw + wide, bad2 = []; for (let s = 0; s <= L; s += 0.9) { const [x, z] = at(Q, N, s, sd * (e - 0.4)); if (other(x, z, r, 3.4)) bad2.push([s - 0.7, s + 0.7]); }
          const p = x => [sd * e, sd * x]; run([...cuts.filter(c => c[2]), ...bad2], (a, b) => ridge(Q, N, a, b, [[p(e - 0.35 - amt * 0.8), 0, 0.45, 0.95], [p(e - 0.1), 0.6, 0.45, 1], [p(e + 0.5), 0.55, 0.3, 1], [p(e + 1.3 + amt), 0, 0, 1]], amt * 1.15 + 0.03, 7)); }
      }
      for (const d of drives.get(w) || []) { const a = d.sd * (hw + 0.1), b = d.sd * Math.max(hw + 5.5, d.off - 2), [pos, idx] = pack, m = 5, k0 = pos.length / 3; for (let i = 0; i <= m; i++) for (const e of [-1.35, 1.35]) { const [x, z] = at(Q, N, d.s + e, a + (b - a) * i / m); pos.push(x, t.yAt(x, z, 0.5), z); } for (let i = 0; i < m; i++) { const q = k0 + i * 2; if (d.sd > 0) idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); else idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } }
    const group = new THREE.Group(); group.name = 'snowbanks'; group.userData.snowLow = true;
    for (const [pos, col, idx] of cells.values()) { if (!idx.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(yield* pos.done(), 3)); g.setAttribute('color', new THREE.BufferAttribute(yield* col.done(), 3)); g.setIndex(new THREE.BufferAttribute(yield* idx.done(), 1)); yield* normals(g); yield* sphere(g); const m = new THREE.Mesh(g, bankMat); m.userData.snow = 0; group.add(m); }
    if (pack[1].length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(yield* pack[0].done(), 3)); g.setIndex(new THREE.BufferAttribute(yield* pack[1].done(), 1)); yield* normals(g); yield* sphere(g); const m = new THREE.Mesh(g, packMat); m.userData.snow = 0; group.add(m); }
    return group;
  }
  const drop = g => { g.parent?.remove(g); for (const m of g.children) m.geometry.dispose(); };
  function banks() {
    for (const [k, b] of S.banks) if (!b.t.group || b.amount !== S.amount || !S.on) { if (b.g) drop(b.g); S.banks.delete(k); }
    if (S.on) for (const t of towns()) if (!S.banks.has(t.W)) { const b = { t, amount: S.amount, g: null }; S.banks.set(t.W, b); sliced(bankJob(t, S.amount), 100, () => S.banks.get(t.W) === b).then(g => { if (!g) return; if (S.banks.get(t.W) !== b || !t.group) { drop(g); return; } b.g = g; t.streets.add(g); }, err => console.warn('[snow] banks', err)); }
  }

  // ── The trees: instanced, as the summer's (bay3d.js fills them) ──
  function treeMeshes() {
    if (S.meshes) return S.meshes; const bark = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), F = spruce(), fir = F.mat.clone(); bark.defines = { SNOW: BARE }; fir.defines = { SNOW: FIR };
    const mk = (g, m, cap) => { const q = new THREE.InstancedMesh(g, m, cap); q.count = 0; q.frustumCulled = false; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); q.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); q.userData.snow = 0; scene.add(q); return q; };
    return (S.meshes = { near: mk(bareTree(4711, 3), bark, treeCap), far: mk(bareTree(911, 2, true), bark, treeCap), firNear: mk(F.detailed, fir, treeCap >> 2), firFar: mk(F.simple, fir, treeCap >> 2) });
  }
  return {
    S, U, get trees() { return S.on ? treeMeshes() : null; }, banks: S.banks,
    set(key) { const a = AMOUNTS[key] ?? 0; S.key = key; if (a === S.amount) return; S.amount = U[0] = a; const on = a > 0; if (on !== S.on) { S.on = on; if (!on) { unmark(); if (S.meshes) for (const m of Object.values(S.meshes)) m.count = 0; if (heads) heads.visible = false; } } scan = -1e9; banks(); },
    // each frame: E = { dark, dir, sun (0..1 its strength), camera, look, y0 (the ground under the view) }
    update(E) { if (!S.on) return; const now = performance.now(); if (now - scan > 900) { scan = now; markAll(); banks(); lampsIn(); }
      U[1] = E.dark; U[2] = E.dir.x; U[3] = E.dir.y; U[4] = E.dir.z; U[10] = E.sun; U[11] = E.dark * 2.4; if (heads) { heads.visible = E.dark > 0.05 && E.camera.position.y < 700; heads.material.opacity = E.dark; } drawMap(E.camera.position, E.look, E.y0); },
  };
}
