// Landmarks modelled by hand over their measured footprints (v1205, for the Brooklyn-to-the-Met tour video, asked: "I
// expect we'll want to recursively improve the look of the MET"). A building in a town's file with `lm` set is drawn
// here instead of as a plain block of windows (terrain3d.js buildTown). Round 1 of the Met: limestone, the Fifth Avenue
// front's central pavilion (Richard Morris Hunt's, 1902: three great arches between paired Corinthian columns, the
// uncarved blocks over them, the cornice), its banners, the steps down to the avenue, and the two fountains.
import * as THREE from 'three';

const mat = (rgb, extra = {}) => new THREE.MeshLambertMaterial({ color: new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace), ...extra });

// a local frame on a facade: o = its middle at the ground (world x, z), along = the bearing (degrees, 0 = north) the
// facade runs, out = 90° to the right of it, toward the street. Local (u along, v up from y0, w out) → world.
function frame(ox, oz, along, y0) {
  const a = along * Math.PI / 180, o = a + Math.PI / 2;
  const ux = Math.sin(a), uz = -Math.cos(a), nx = Math.sin(o), nz = -Math.cos(o);
  const at = (u, v, w) => new THREE.Vector3(ox + ux * u + nx * w, y0 + v, oz + uz * u + nz * w);
  const yaw = Math.atan2(nx, nz);   // rotation about y that turns a model's +z to face out
  return { at, yaw };
}
// a box of size (du along, dv up, dw out) centred at local (u, v + dv/2, w)
function box(F, g, m, u, v, w, du, dv, dw) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(du, dv, dw), m);
  b.position.copy(F.at(u, v + dv / 2, w)); b.rotation.y = F.yaw; g.add(b); return b;
}

const pointIn = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) k = !k; } return k; };

function buildMet(b, wx, wz) {
  const g = new THREE.Group(); g.name = 'The Metropolitan Museum of Art';
  const G = b.g ?? 26, stone = mat([224, 214, 194]), stoneD = mat([200, 190, 170]), roofM = mat([140, 140, 134]);
  const dark = mat([38, 36, 40]), glass = mat([70, 78, 84]), water = mat([120, 160, 180]), spray = mat([235, 240, 245], { transparent: true, opacity: 0.7 });
  // the body: the footprint, extruded to its measured roof
  const P = b.p.map(([lo, la]) => [wx(lo), wz(la)]);
  const shape = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)));
  const body = new THREE.ExtrudeGeometry(shape, { depth: b.r + 3, bevelEnabled: false }); body.rotateX(-Math.PI / 2); body.translate(0, G - 3, 0);
  g.add(new THREE.Mesh(body, [roofM, stone]));   // (ExtrudeGeometry's groups: 0 the caps, 1 the sides)
  // the Fifth Avenue front at 82nd Street, facing the avenue (it runs 29° east of north)
  const L = b.front; if (!L) return g;
  const Fe = frame(wx(L[0]), wz(L[1]), 29, G);   // along north-northeast, so out is 119°: toward the avenue
  const W = 58, Hp = 33, proj = 4.5, plat = 3;   // the pavilion: width, height, how far it stands out, the entrance platform's rise
  // (round 2) the wings along the avenue: the footprint's edges that face it, each with a base, a cornice, and tall
  // windows between pilasters at the main floor and shorter ones over them, all of it clear of the pavilion
  {
    const n = [Math.sin(119 * Math.PI / 180), -Math.cos(119 * Math.PI / 180)], top = b.r, C = Fe.at(0, 0, 0);
    for (let i = 0; i < P.length; i++) {
      const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], L = Math.hypot(bx - ax, bz - az); if (L < 6) continue;
      const ex = (bx - ax) / L, ez = (bz - az) / L; if (Math.abs(ex * n[0] + ez * n[1]) > 0.1) continue;   // (running along the avenue)
      // facing it: just outside the edge is outside the footprint, and the edge is on the avenue side of the building
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      if (pointIn(P, mx + n[0] * 1.5, mz + n[1] * 1.5) || !pointIn(P, mx - n[0] * 1.5, mz - n[1] * 1.5)) continue;
      if ((mx - C.x) * n[0] + (mz - C.z) * n[1] < -60) continue;   // (the inner courts' walls)
      const yaw = Math.atan2(n[0], n[1]);
      const put = (m, s, d, v, dv, w, du) => { const k = new THREE.Mesh(new THREE.BoxGeometry(du, dv, w), m); k.position.set(ax + ex * s + n[0] * d, G + v + dv / 2, az + ez * s + n[1] * d); k.rotation.y = yaw; g.add(k); };
      const along = s => { const x = ax + ex * s, z = az + ez * s; return Math.abs((x - C.x) * Math.sin(29 * Math.PI / 180) + (z - C.z) * -Math.cos(29 * Math.PI / 180)); };
      const segs = []; for (let s = 0; s <= L; s += 0.5) segs.push(along(s) > W / 2 + 1);
      if (!segs.some(Boolean)) continue;
      put(stoneD, L / 2, 0.4, -1, 2.6, 0.8, L); put(stoneD, L / 2, 0.5, top - 1.6, 1.2, 1.0, L + 0.6);   // base, cornice
      for (let s = 3.5; s < L - 2.5; s += 7) {
        if (along(s) < W / 2 + 4) continue;
        put(glass, s, 0.04, 4.5, 8.5, 0.1, 2.6); put(glass, s, 0.04, 16, 4.5, 0.1, 2.2);   // main floor, over it
        put(stone, s + 3.5, 0.3, 1.6, top - 3.4, 0.6, 1.3);   // pilaster
      }
    }
  }
  box(Fe, g, stone, 0, -3, proj / 2, W, Hp + 3, proj);   // the pavilion's block
  box(Fe, g, stoneD, 0, Hp - 3.2, proj + 0.6, W + 1.2, 1.4, 1.6);   // the cornice
  box(Fe, g, stoneD, 0, plat + 15.2, proj + 0.4, W, 2.2, 1.2);   // the entablature over the columns
  // three great arched windows: dark, recessed, round-topped
  for (const u of [-14.5, 0, 14.5]) {
    const r = 4.2, s = new THREE.Shape();
    s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, 9.5); s.absarc(0, 9.5, r, 0, Math.PI, false); s.lineTo(-r, 0);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 16), glass);
    m.position.copy(Fe.at(u, plat + 0.3, proj + 0.03)); m.rotation.y = Fe.yaw; g.add(m);
    box(Fe, g, dark, u, plat, proj - 0.5, 4.6, 5.5, 1.2);   // the doors, deep in the arch
    // the banner hung in front of it (the exhibitions')
    const bc = [[178, 34, 52], [32, 72, 140], [212, 160, 40]][Math.round(u / 14.5) + 1];
    box(Fe, g, mat(bc), u, plat + 4, proj + 1.6, 3.2, 10, 0.1);
  }
  // four pairs of Corinthian columns, on pedestals, and the uncarved blocks over each pair
  const colG = new THREE.CylinderGeometry(0.7, 0.8, 13.6, 16);
  for (const u0 of [-21.8, -7.3, 7.3, 21.8]) {
    box(Fe, g, stoneD, u0, plat, proj + 1.1, 4.6, 1.6, 2.6);   // pedestal
    for (const du of [-1.15, 1.15]) {
      const c = new THREE.Mesh(colG, stone); c.position.copy(Fe.at(u0 + du, plat + 1.6 + 6.8, proj + 1.1)); g.add(c);
      box(Fe, g, stoneD, u0 + du, plat + 1.6 + 13.6 - 0.9, proj + 1.1, 2.0, 0.9, 2.0);   // capital
    }
    box(Fe, g, stone, u0, plat + 17.4, proj + 1.1, 4.4, 4.2, 2.6);   // the block meant for sculpture, never carved
  }
  // the steps: from the sidewalk up to the platform, the width of the pavilion and more
  const SW = 66, SD = 15, n = 12;
  for (let i = 0; i < n; i++) box(Fe, g, stoneD, 0, -1, proj + SD - (i + 0.5) * SD / n, SW - i * 0.6, 1 + (i + 1) * plat / n, SD / n + 0.02);
  box(Fe, g, stoneD, 0, -1, proj + 1.2, W, 1 + plat, 2.4);   // the platform
  // the fountains, either side of the steps (the plaza's, 2014)
  for (const u of [-48, 48]) {
    box(Fe, g, stoneD, u, -0.4, 13, 22, 1.1, 8);
    box(Fe, g, water, u, 0.72, 13, 21, 0.02, 7);
    for (let k = -3; k <= 3; k++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 2.2, 6), spray); j.position.copy(Fe.at(u + k * 2.6, 1.8, 13)); g.add(j); }
  }
  return g;
}

// the lighthouses modelled here, world x/z and the lantern's height: the views' plain light towers step aside for them
export const LIGHTHOUSES = [];

// ── Camden (v1248, asked: make Camden "hyper-realistic"), each measured in the USGS lidar (ME MidCoast 2021) ──
// (b.at: where it stands, [lon, lat]; b.g: its ground, NAVD88 m)
const ringPts = (r, n, x, z) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * Math.PI * 2), z + r * Math.sin(i / n * Math.PI * 2)]);
// the Chestnut Street Baptist Church's steeple, the one over the harbor: the lidar has it rising from the church's
// front, a square tower ~6.5 m to 18 m, a stage ~5.8 m to 24 m, the belfry ~4.6 m to 27 m, and a slender spire to 40 m.
// White clapboard, the belfry's louvres dark, the spire white to its weathervane. The church itself is drawn as usual.
function buildSteeple(b, wx, wz) {
  const g = new THREE.Group(); g.name = 'Chestnut Street Baptist Church steeple'; g.userData.keepBody = true;
  const G = b.g, x = wx(b.at[0]), z = wz(b.at[1]), white = mat([242, 240, 232]), shade = mat([222, 220, 212]), dark = mat([46, 44, 42]), roofM = mat([92, 92, 96]);
  const blk = (w, y0, y1, m = white) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, y1 - y0, w), m); k.position.set(x, G + y0 + (y1 - y0) / 2, z); k.rotation.y = b.turn || 0; g.add(k); return k; };
  blk(6.5, 0, 18); blk(6.9, 17.6, 18.2, shade);   // the tower, its cornice
  blk(5.8, 18.2, 23.6); blk(6.2, 23.4, 24, shade);   // the clock stage
  blk(4.6, 24, 27.6);   // the belfry: four louvred openings, a corner post each side
  for (let k = 0; k < 4; k++) {
    const a = (b.turn || 0) + k * Math.PI / 2, ox = Math.sin(a) * 2.32, oz = Math.cos(a) * 2.32;
    const l = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.08), dark); l.position.set(x + ox, G + 25.8, z + oz); l.rotation.y = a; g.add(l);
  }
  blk(5.0, 27.6, 28.2, shade);
  const oct = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 1.6, 8), white); oct.position.set(x, G + 29, z); g.add(oct);   // the spire's octagonal base
  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.8, 10.4, 8), white); spire.position.set(x, G + 29.8 + 5.2, z); g.add(spire);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 4), dark); rod.position.set(x, G + 40.6, z); g.add(rod);
  const vane = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.25, 0.04), mat([170, 140, 60])); vane.position.set(x, G + 41, z); g.add(vane);
  return g;
}
// Curtis Island Light (1896), at the harbor's mouth: a round white brick tower ~3.6 m across, its black lantern and
// gallery on top, ~9 m to the lantern's roof (the lidar); the keeper's house is drawn from its own footprint as usual.
function buildLighthouse(b, wx, wz) {
  const g = new THREE.Group(); g.name = b.n || 'lighthouse';
  const G = b.g, x = wx(b.at[0]), z = wz(b.at[1]), H = b.h || 6.2, white = mat([244, 242, 236]), black = mat([30, 30, 32]), glass = mat([200, 215, 210], { transparent: true, opacity: 0.55 });
  const add = (geo, m, y) => { const k = new THREE.Mesh(geo, m); k.position.set(x, G + y, z); g.add(k); return k; };
  add(new THREE.CylinderGeometry(1.55, 1.8, H, 20), white, H / 2);   // the tower, tapering a little
  add(new THREE.CylinderGeometry(2.2, 2.2, 0.18, 20), black, H + 0.09);   // the gallery deck
  const rail = add(new THREE.CylinderGeometry(2.15, 2.15, 0.9, 20, 1, true), black, H + 0.6); rail.material = mat([30, 30, 32], { wireframe: true });
  add(new THREE.CylinderGeometry(1.0, 1.0, 1.4, 10), glass, H + 0.9);   // the lantern's glass
  add(new THREE.CylinderGeometry(1.05, 1.05, 0.3, 10), black, H + 0.15);
  add(new THREE.ConeGeometry(1.25, 0.9, 10), black, H + 2.05);   // its roof
  add(new THREE.SphereGeometry(0.18, 8, 6), black, H + 2.6);   // the ventilator ball
  g.userData.lantern = H + 0.9;   // (where the light shines from, over the ground)
  LIGHTHOUSES.push({ x, z, y: G + H + 0.9 });
  return g;
}
// Mount Battie's tower (1921, the World War I memorial): round, of the summit's own fieldstone, ~5.3 m across and ~8 m to
// the top of its crenellated parapet (OSM, the lidar), a door on the south side
function buildStoneTower(b, wx, wz) {
  const g = new THREE.Group(); g.name = b.n || 'tower';
  const G = b.g, x = wx(b.at[0]), z = wz(b.at[1]), H = b.h || 7.2, R = b.rad || 2.65;
  // fieldstone: a canvas of irregular grey and buff stones, mortar between
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#7f7a70'; c.fillRect(0, 0, 256, 128);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 128; y += 11) for (let x0 = -(rnd() * 14); x0 < 256; ) { const w = 12 + rnd() * 16, v = 120 + rnd() * 70, t = rnd() * 18; c.fillStyle = `rgb(${v + t},${v + t * 0.7},${v - 6})`; c.beginPath(); c.ellipse(x0 + w / 2, y + 5.5, w / 2 - 1, 4.6 + rnd(), 0, 0, Math.PI * 2); c.fill(); x0 += w; }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, H / 3.2);
  const stone = new THREE.MeshLambertMaterial({ map: tex });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 1.06, H, 28, 1, true), stone); body.position.set(x, G + H / 2, z); g.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.45, R - 0.45, 0.2, 24), mat([120, 116, 108])); cap.position.set(x, G + H - 0.1, z); g.add(cap);   // the roof deck
  for (let k = 0; k < 14; k++) {   // the merlons of the parapet
    const a = k / 14 * Math.PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.45), stone);
    m.position.set(x + Math.cos(a) * (R - 0.2), G + H + 0.45, z + Math.sin(a) * (R - 0.2)); m.rotation.y = -a; g.add(m);
  }
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.5, 28, 1, true), stone); ring.position.set(x, G + H + 0.05, z); g.add(ring);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.2), mat([40, 34, 30])); door.position.set(x, G + 1.05, z + R * 1.02); g.add(door);   // (south: +z)
  return g;
}

// Megunticook Falls (Camden round 8): the river leaves its mill pond behind the Main Street blocks over a granite weir
// and runs down two ledge cascades, either side of a wooded islet, into the head of the harbour. Their lines are traced
// from the NAIP photo, their heights from the lidar (b.ch: per cascade, [lon, lat, surface NAVD88 m, width m] down
// the stream; b.g the pond's level; b.p the pond; b.weir the crest's two ends). The water runs: foam streams downhill,
// faster and whiter where it's steep, darker tea-brown where it slides.
function buildFalls(b, wx, wz) {
  const g = new THREE.Group(); g.name = b.n || 'falls';
  const U = { uTime: { value: 0 } };
  const foam = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  foam.onBeforeCompile = s => {
    s.uniforms.uTime = U.uTime;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aFlow; varying vec4 vFlow;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vFlow = aFlow;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uTime; varying vec4 vFlow;
      float fh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float fn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(fh(i), fh(i + vec2(1, 0)), f.x), mix(fh(i + vec2(0, 1)), fh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { float u = vFlow.x, v = vFlow.y, st = vFlow.z, sp = 0.6 + 2.4 * st;
        // streaks drawn out along the flow, two layers sliding at different speeds, and fine churn over them
        float n = fn(vec2(u * 9.0, v * 0.45 - uTime * sp)) * 0.5 + fn(vec2(u * 17.0 + 3.0, v * 0.9 - uTime * sp * 1.6)) * 0.3
                + fn(vec2(u * 40.0, v * 2.5 - uTime * sp * 2.5)) * 0.2;
        float edge = abs(u - 0.5) * 2.0;
        // wet granite breaking through (still: the rocks don't move), the water piling white round each one
        float rk = fn(vec2(u * 9.0 + 13.0, v * 0.7)) * 0.6 + fn(vec2(u * 19.0, v * 1.6 + 5.0)) * 0.4 + edge * edge * 0.3;
        float rock = smoothstep(0.72, 0.76, rk), ring = smoothstep(0.6, 0.71, rk) * (1.0 - rock);
        float fm = clamp(smoothstep(0.38, 0.78, n * 0.9 + st * 0.35 + 0.02 - edge * 0.2) * 0.9 + ring * 0.6, 0.0, 1.0);
        vec3 tea = mix(vec3(0.14, 0.11, 0.07), vec3(0.32, 0.27, 0.18), fn(vec2(u * 6.0, v * 0.5 - uTime * sp * 0.7))), white = vec3(0.9, 0.92, 0.93);
        diffuseColor.rgb = mix(tea, white, fm) * (0.9 + 0.1 * fn(vec2(u * 30.0, v * 4.0 - uTime * sp * 3.0)));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.17, 0.13) * (0.6 + 0.7 * fn(vec2(u * 25.0, v * 3.0))), rock);
        diffuseColor.a = max(mix(0.7, 0.98, fm), rock) * (1.0 - smoothstep(0.75, 1.0, edge)) * (1.0 - smoothstep(0.86, 1.0, vFlow.w)); }`);
  };
  foam.customProgramCacheKey = () => 'falls';
  for (const line of b.ch || []) {
    const pts = line.map(([lo, la, h]) => new THREE.Vector3(wx(lo), h + 0.3, wz(la)));   // (a hand over the lidar's rock: the coarser ground mustn't swallow it)
    const ws = line.map(l => l[3]);
    const cur = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const len = cur.getLength(), N = Math.max(8, Math.ceil(len / 0.4)), A = 6;   // (A: across)
    const pos = [], flow = [], idx = [];
    let run = 0, prev = null;
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = cur.getPointAt(t), d = cur.getTangentAt(t);
      if (prev) run += p.distanceTo(prev); prev = p;
      const hl = Math.hypot(d.x, d.z) || 1, nx = -d.z / hl, nz = d.x / hl;
      const steep = Math.min(1, Math.max(0, -d.y / Math.max(0.05, hl)) * 4);   // (drop per metre along: a quarter is a cascade)
      const f = t * (ws.length - 1), k = Math.min(ws.length - 2, Math.floor(f)), w = ws[k] + (ws[k + 1] - ws[k]) * (f - k);
      for (let j = 0; j <= A; j++) {
        const s = j / A - 0.5, bulge = 0.12 * (1 - 4 * s * s);   // (the water heaps a little mid-stream)
        pos.push(p.x + nx * s * w, p.y + bulge, p.z + nz * s * w); flow.push(j / A, run, steep, t);
      }
      if (i) for (let j = 0; j < A; j++) { const a = (i - 1) * (A + 1) + j, c = a + A + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aFlow', new THREE.Float32BufferAttribute(flow, 4));
    geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, foam); m.renderOrder = 2;
    m.onBeforeRender = () => { U.uTime.value = (performance.now() / 1000) % 3600; };
    g.add(m);
  }
  // the pond, dark and still, at its level
  if (b.p && b.g != null) {
    const shape = new THREE.Shape(b.p.map(([lo, la]) => new THREE.Vector2(wx(lo), -wz(la))));
    const pg = new THREE.ShapeGeometry(shape); pg.rotateX(-Math.PI / 2); pg.translate(0, b.g, 0);
    g.add(new THREE.Mesh(pg, mat([58, 60, 52])));
  }
  // the weir's granite crest
  if (b.weir) {
    const [[lo0, la0], [lo1, la1]] = b.weir, x0 = wx(lo0), z0 = wz(la0), x1 = wx(lo1), z1 = wz(la1), L = Math.hypot(x1 - x0, z1 - z0);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.2, L), mat([150, 146, 138]));
    crest.position.set((x0 + x1) / 2, b.g - 1.5, (z0 + z1) / 2); crest.rotation.y = Math.atan2(x1 - x0, z1 - z0); g.add(crest);
  }
  return g;
}

const BUILDERS = { met: buildMet, steeple: buildSteeple, lighthouse: buildLighthouse, stonetower: buildStoneTower, falls: buildFalls };
export function buildLandmark(b, wx, wz) { const f = BUILDERS[b.lm]; return f ? f(b, wx, wz) : null; }
