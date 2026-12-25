// Landmarks modelled by hand over their measured footprints (v1205, for the Brooklyn-to-the-Met tour video, asked: "I
// expect we'll want to recursively improve the look of the MET"). A building in a town's file with `lm` set is drawn
// here instead of as a plain block of windows (terrain3d.js buildTown). Round 1 of the Met: limestone, the Fifth Avenue
// front's central pavilion (Richard Morris Hunt's, 1902: three great arches between paired Corinthian columns, the
// uncarved blocks over them, the cornice), its banners, the steps down to the avenue, and the two fountains.
import * as THREE from 'three';
import { buildInterior, buildWingRoom, buildCorridor, buildChildren, buildSomes, buildBernard, buildNEH, buildRocklandAtrium } from './interior3d.js';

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
  // (v1365) its wings, courts and glass roofs are met3d.js's, fetched when it's built; the plain slab only if that fails
  import('./met3d.js').then(m => { m.metBehind(g, b, wx, wz); g.updateMatrixWorld(true); }).catch(e => { console.warn('[landmark] met', e);
    const shape = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z))), body = new THREE.ExtrudeGeometry(shape, { depth: b.r + 3, bevelEnabled: false }); body.rotateX(-Math.PI / 2); body.translate(0, G - 3, 0);
    g.add(new THREE.Mesh(body, [roofM, stone])); });   // (ExtrudeGeometry's groups: 0 the caps, 1 the sides)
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
// (v1260) clearings the views' trees keep out of (the photo's canopy put spruce on the amphitheatre's lawn): world x/z, radius
export const CLEARINGS = [];
// (v1270) the rooms you can walk into: { name, frame (its Group: local x across, z along), inside (the room's group), room,
// blocks, floor (local y), door: { x, z, w, out (the way out along local x) } }
export const INTERIORS = [];
const clear = (x, z, r) => { if (!CLEARINGS.some(c => c.x === x && c.z === z)) CLEARINGS.push({ x, z, r }); };   // (a town built again adds none twice)
export const inClearing = (x, z) => { for (const c of CLEARINGS) if ((x - c.x) ** 2 + (z - c.z) ** 2 < c.r * c.r) return true; return false; };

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
  clear(x, z, b.clear || 45);   // (v1273: the summit's open ledge round it, no trees standing on it, the view out as from the top)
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

// a hip roof over a w × l rectangle (local x across, z along), eaves at 0, ridge at h, centred at the origin
function hipRoof(w, l, h, m) {
  const a = w / 2, c = l / 2, r = Math.max(0, c - a), E = [[-a, 0, -c], [a, 0, -c], [a, 0, c], [-a, 0, c]], R1 = [0, h, -r], R2 = [0, h, r];
  const t = [E[0], R1, E[1], E[1], R2, E[2], E[1], R1, R2, E[2], R2, E[3], E[3], R1, E[0], E[3], R2, R1];   // (wound to face out)
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(t.flat(), 3)); geo.computeVertexNormals();
  return new THREE.Mesh(geo, m);
}
// Camden Public Library (1928, Charles Loring; round 9): Georgian Revival in red brick, white trim, a slate hip roof and the
// white cupola over it. Its shape is the lidar's (the map's footprint sits a couple of metres off): a 12 × 20.5 m block
// turned 5° west of north, its ridge 12 m up and the cupola to ~15.7 m over Main Street's ground, a lower wing to the
// harbour side; the entrance faces Main Street.
function buildLibrary(b, wx, wz) {
  const g = new THREE.Group(); g.name = b.n || 'library';
  const L = new THREE.Group(); L.position.set(wx(b.at[0]), b.g, wz(b.at[1])); L.rotation.y = b.turn || 0; g.add(L);
  clear(wx(b.at[0]), wz(b.at[1]), 13);
  const brick = mat([150, 78, 60]), white = mat([240, 238, 230]), glass = mat([34, 40, 46]), slate = mat([74, 76, 82]), granite = mat([150, 146, 138]), door = mat([40, 52, 44]);
  const put = (m, x, y, z, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); L.add(k); return k; };
  const W = b.w || 12, D = b.l || 20.5, E = b.e || 6.5, H = b.r || 12;
  put(brick, 0, -3.5, 0, W, E + 3.5, D);   // the body, down into the slope (the ground falls ~2.5 m to the harbour side)
  put(granite, 0, -3.5, 0, W + 0.3, 4.4, D + 0.3);   // its granite base course, the main floor raised over it
  put(white, 0, E - 0.7, 0, W + 0.5, 0.7, D + 0.5);   // the cornice
  const roof = hipRoof(W + 0.9, D + 0.9, H - E, slate); roof.position.y = E; L.add(roof);
  // tall sash windows in white frames, a flat arch over each; on the long sides between the corners, on the ends three
  const panes = [];   // (v1272: the main floor's glass, hidden while you're inside looking out)
  const win = (x, z, nx, nz, y0 = 1.6, h = 3.0, w = 1.3) => {
    const ax = Math.abs(nx) > 0, fw = ax ? 0.12 : w + 0.3, fd = ax ? w + 0.3 : 0.12, gw = ax ? 0.1 : w, gd = ax ? w : 0.1;
    const fp = put(white, x + nx * 0.04, y0 - 0.2, z + nz * 0.04, fw, h + 0.4, fd); if (y0 > 0) panes.push(fp);   // (its frame's a solid block behind the glass: out of the way too, inside)
    const gp = put(glass, x + nx * 0.1, y0, z + nz * 0.1, gw, h, gd); if (y0 > 0) panes.push(gp);
    put(white, x + nx * 0.12, y0 + h * 0.62, z + nz * 0.12, ax ? 0.04 : w, 0.07, ax ? w : 0.04);   // (the meeting rail)
    put(white, x + nx * 0.06, y0 + h + 0.2, z + nz * 0.06, ax ? 0.14 : w + 0.5, 0.45, ax ? w + 0.5 : 0.14);   // the lintel
  };
  for (const z of [-7.6, -4.2, 4.2, 7.6]) { win(-W / 2, z, -1, 0); win(W / 2, z, 1, 0); win(W / 2, z, 1, 0, -1.6, 1.4, 1.1); }   // (and the lower floor's, to the harbour)
  // (v1282) the ends, as the library's map of the floor and the photographs show them: north, a window either side of the
  // fireplace; south, to the harbour, a round-arched window between two tall ones
  for (const x of [-2.9, 2.9]) win(x, -D / 2, 0, -1);
  win(0, D / 2, 0, 1, 1.6, 2.7, 1.5); for (const x of [-1.45, 1.45]) win(x, D / 2, 0, 1, 1.6, 2.7, 0.85);
  { const ar = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24, 0, Math.PI), glass); ar.position.set(0, 1.6 + 2.7, D / 2 + 0.11); L.add(ar); panes.push(ar);
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 24, 1, 0, Math.PI), white); rim.position.set(0, 1.6 + 2.7, D / 2 + 0.12); L.add(rim); }
  win(W / 2, 0, 1, 0);
  // the Main Street door: a white surround with pilasters and a pediment, a fanlight, granite steps up to it
  const x0 = -W / 2;
  put(white, x0 - 0.15, 0.9, 0, 0.3, 4.2, 3.4);
  put(door, x0 - 0.32, 1.1, 0, 0.1, 2.7, 1.7);
  put(glass, x0 - 0.32, 3.9, 0, 0.1, 0.8, 1.7);
  for (const z of [-1.45, 1.45]) put(white, x0 - 0.45, 0.9, z, 0.4, 4.3, 0.4);
  { const s = new THREE.Shape(); s.moveTo(-2.1, 0); s.lineTo(2.1, 0); s.lineTo(0, 1.1); s.lineTo(-2.1, 0);
    const pd = new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false }); pd.rotateY(Math.PI / 2); pd.translate(x0 - 0.6, 5.2, 0); L.add(new THREE.Mesh(pd, white)); }
  for (let i = 0; i < 4; i++) put(granite, x0 - 0.9 - i * 0.4, -0.6, 0, 0.4 + 0.02, 1.5 - i * 0.37, 4.6 + (3 - i) * 0.2);
  // the harbour-side wing, lower, its own hip roof
  if (b.wing) { const [wxc, wzc, ww, wl, we, wr] = b.wing;
    put(brick, wxc, -3.5, wzc, ww, we + 3.5, wl); put(white, wxc, we - 0.6, wzc, ww + 0.4, 0.6, wl + 0.4);
    const wr2 = hipRoof(ww + 0.7, wl + 0.7, wr - we, slate); wr2.position.set(wxc, we, wzc); L.add(wr2);
    for (const z of [-3.5, 0, 3.5]) win(wxc + ww / 2, wzc + z, 1, 0, -1.2, 2.6, 1.2); }
  // (v1270, asked: "walk up to a library, like the Camden library, and went inside") the 1928 building's floor, today the
  // library's Reading Room (v1271), in through the Main Street door (interior3d.js); hidden till you're inside, bay3d.js
  { const sides = [];
    for (const z of [-7.6, -4.2, 4.2, 7.6]) sides.push({ side: 'x-', at: z }, { side: 'x+', at: z });
    sides.push({ side: 'x+', at: 0 }); for (const x of [-2.9, 2.9]) sides.push({ side: 'z-', at: x });
    // (v1272) a window the harbour-side wing is built against looks into its brick: wall, inside
    const walled = o => b.wing && o.side === 'x+' && o.at > b.wing[1] - b.wing[3] / 2 && o.at < b.wing[1] + b.wing[3] / 2;
    const I = buildInterior({ W, D, floor: 1.1, ceil: E - 1.9, doors: [{ side: 'x-', at: 0, w: 1.7, h: 2.7 }], windows: [...sides.filter(o => !walled(o)).map(o => ({ ...o, y0: 1.6, h: 2.75, w: 1.3 })), { side: 'z+', at: 0, y0: 1.6, h: 2.3, w: 1.5, arch: true }, { side: 'z+', at: -1.45, y0: 1.6, h: 2.55, w: 0.85 }, { side: 'z+', at: 1.45, y0: 1.6, h: 2.55, w: 0.85 }], vault: 1.1 });   // (v1285: the Renascence book taken out, asked)   // (v1282: the vault under the cornice's slab, E - 0.7)
    I.group.visible = false; L.add(I.group);
    const name = b.n || 'the library', i = INTERIORS.findIndex(e => e.name === name);
    const e = { name, label: 'the Reading Room', panes, frame: L, inside: I.group, room: I.room, blocks: I.blocks, floor: I.floor, wins: I.wins, book: I.book, door: { x: -W / 2, z: 0, w: 1.7, out: -1 }, start: { x: W / 2 - 2.6, z: 7.6, dx: 1, dz: 0 } };   // (v1309, asked: in, the harbour out of the east window at the south end)
    if (i >= 0) INTERIORS[i] = e; else INTERIORS.push(e); }
  // the cupola: a square base on the ridge, an octagonal lantern with arched openings, a dome and the weathervane
  const cz = b.cz || 0;
  put(white, 0, H - 1.2, cz, 2.6, 2.4, 2.6);
  put(white, 0, H + 1.1, cz, 2.9, 0.25, 2.9);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.9, 8), white); lan.position.set(0, H + 2.3, cz); L.add(lan);
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2, o = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.2, 0.06), glass);
    o.position.set(Math.sin(a) * 0.99, H + 2.25, cz + Math.cos(a) * 0.99); o.rotation.y = a; L.add(o); }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.2, 8), white); cap.position.set(0, H + 3.35, cz); L.add(cap);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat([96, 132, 116])); dome.position.set(0, H + 3.45, cz); dome.scale.y = 0.8; L.add(dome);   // (copper, gone green)
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 4), mat([46, 44, 42])); rod.position.set(0, H + 4.6, cz); L.add(rod);
  const vane = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.04), mat([170, 140, 60])); vane.position.set(0, H + 4.9, cz); L.add(vane);
  return g;
}
// The Camden Amphitheatre (1928–31, Fletcher Steele; round 9), behind the library: a horseshoe of turf terraces edged in
// granite round a level lawn, open to the south-east, where granite steps go down to Atlantic Avenue and Harbor Park.
// From the lidar: the lawn at 10.75 m, ~22 m across; six terraces ~2.6 m deep, each ~0.5 m over the one inside it, out
// to the wooded bank; the horseshoe runs from south-south-west round by the north to east.
function buildAmphitheatre(b, wx, wz) {
  const g = new THREE.Group(); g.name = b.n || 'amphitheatre';
  const cx = wx(b.at[0]), cz = wz(b.at[1]), G = b.g, [a0, a1] = b.arc, rad = d => d * Math.PI / 180;
  const at = (brg, r, y) => [cx + Math.sin(rad(brg)) * r, y, cz - Math.cos(rad(brg)) * r];
  clear(cx, cz, b.clear || 22);   // (the lawn and the inner terraces open; the big trees round its rim stay)
  const turf = { pos: [], col: [] }, stone = { pos: [], col: [] };
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const push = (S, tri, base) => { for (const p of tri) { S.pos.push(...p); const v = 0.9 + rnd() * 0.16; S.col.push(base[0] * v, base[1] * v, base[2] * v); } };
  const quad = (S, a, b2, c, d, base) => { push(S, [a, b2, c], base); push(S, [a, c, d], base); push(S, [c, b2, a], base); push(S, [d, c, a], base); };
  const grass = [0.2, 0.3, 0.1], gran = [0.5, 0.48, 0.44];
  const yb = G - 1.2;   // (each terrace a solid down into the ground, so no gap shows under it)
  b.ter.forEach(([r0, r1, h, t0 = a0, t1 = a1], i) => {   // (the outer ones end sooner, where the bank falls away)
    const span = (t1 - t0 + 360) % 360, n = Math.ceil(span / 3), cap = 0.35;   // (cap: the granite edge, a coping across the riser's top)
    // the terraces die down into the slope at the horseshoe's two tips, as the bank does
    const yAt = p => { const e = Math.min(p - t0, t0 + span - p), f = Math.min(1, e / 25); return G + (h + 0.4 - G) * (0.55 + 0.45 * f * f * (3 - 2 * f)); };
    for (let k = 0; k < n; k++) {
      const p = t0 + span * k / n, q = t0 + span * (k + 1) / n, yp = yAt(p), yq = yAt(q);
      quad(turf, at(p, r0 + cap, yp), at(q, r0 + cap, yq), at(q, r1, yq), at(p, r1, yp), grass);   // the tread
      quad(stone, at(p, r0, yp + 0.03), at(q, r0, yq + 0.03), at(q, r0 + cap, yq + 0.03), at(p, r0 + cap, yp + 0.03), gran);   // the coping
      quad(stone, at(p, r0, yb), at(q, r0, yb), at(q, r0, yq + 0.03), at(p, r0, yp + 0.03), gran);   // the riser, facing the lawn
      if (i === b.ter.length - 1) quad(turf, at(p, r1, yp), at(q, r1, yq), at(q, r1 + 6, yq - 3.5), at(p, r1 + 6, yp - 3.5), grass);   // the bank behind, down into the ground
    }
    // each tip: a turf cheek sloping away into the ground, not a cut end
    for (const [e, sg] of [[t0, -1], [t0 + span, 1]]) { const y = yAt(e), d = r => sg * 5 / r * 180 / Math.PI;
      quad(turf, at(e, r0, y), at(e, r1, y), at(e + d(r1), r1, y - 3), at(e + d(r0), r0, y - 3), grass); }
  });
  // the lawn (a little proud of the coarser ground, as the falls are)
  { const R = b.ter[0][0], pts = [];
    for (let k = 0; k < 48; k++) { const p = k / 48 * 360, q = (k + 1) / 48 * 360; pts.push(at(0, 0, G + 0.1), at(p, R, G + 0.1), at(q, R, G + 0.1)); }
    for (let i = 0; i < pts.length; i += 3) { for (const p of [pts[i], pts[i + 2], pts[i + 1]]) { turf.pos.push(...p); turf.col.push(0.2, 0.3, 0.1); } } }   // (one even green: noise on a fan's vertices made a starburst)
  // the granite steps down to the avenue: a broad flight, its treads along the street
  if (b.steps) { const s = b.steps, sx = wx(s.at[0]), sz = wz(s.at[1]), ux = Math.sin(rad(s.along)), uz = -Math.cos(rad(s.along)), dx = -uz, dz = ux;   // (d: down the flight, 90° right of along)
    for (let i = 0; i < s.n; i++) {
      const y = s.top - (s.top - s.bot) * (i + 1) / s.n + 0.1, o = -s.d / 2 + s.d * (i + 0.5) / s.n, w2 = s.w / 2, t = s.d / s.n / 2;
      const c = (u, v, yy) => [sx + ux * u + dx * v, yy, sz + uz * u + dz * v];
      const yb2 = s.bot - 1.5, back = -s.d / 2 - 0.5;   // (each step solid, from its nose back under the ones above it, down into the ground)
      quad(stone, c(-w2, o - t, y), c(w2, o - t, y), c(w2, o + t, y), c(-w2, o + t, y), [0.56, 0.54, 0.5]);
      quad(stone, c(-w2, o + t, yb2), c(w2, o + t, yb2), c(w2, o + t, y), c(-w2, o + t, y), gran);
      for (const u of [-w2, w2]) quad(stone, c(u, back, yb2), c(u, o + t, yb2), c(u, o + t, y), c(u, back, y), gran);
    } }
  for (const [S, m] of [[turf, new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })], [stone, new THREE.MeshLambertMaterial({ vertexColors: true })]]) {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(S.pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(S.col, 3));
    geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, m));
  }
  return g;
}

// (v1274, asked: "let's go do Rockland Library and after that, North Haven Library, and after that, Southwest Harbor
// Library, then Northeast Harbor Library. Actually, do Northeast Harbor first.") a library you can walk into whose outside
// is the town's own drawing of it (its footprint, lidar heights, wall colours): its body's meshes handed back here
// (terrain3d buildTown, userData.ownBody) to be hidden while you're inside, so its room's windows look out on the town.
// b.in: { at: [lon, lat] (the room's middle), turn, w × l (x across, z along: the room's walls' outsides), fl, ce (its floor
// and ceiling over b.g), door: { side: 'x-'|'x+', at, w, h }, wins: [{ side, at, w?, h? }], bay, style, label }
function buildLibroom(b, wx, wz) {
  const S = b.in, g = new THREE.Group(); g.name = b.n || 'library';
  const L = new THREE.Group(); L.position.set(wx(S.at[0]), b.g, wz(S.at[1])); L.rotation.y = S.turn || 0; g.add(L);
  const W = S.w, D = S.l, fl = S.fl ?? 0.45, ce = S.ce ?? 3.4, dr = { w: 1.8, h: 2.4, ...S.door }, out = dr.side === 'x+' ? 1 : -1, x0 = out * W / 2;
  // its front door, on the outside: white trim, a pair of doors, a little gable over them, a granite step up
  const white = mat([240, 238, 230]), door = mat([66, 86, 74]), granite = mat([150, 146, 138]), roofM = mat([74, 76, 82]);
  const put = (m, x, y, z, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); L.add(k); return k; };
  if (S.front === 'carnegie') {
    // (v1275) Rockland's front, as its National Register nomination (1979) gives it: a gabled projection, granite, holding
    // the recessed entrance; a double door with clear glass, sidelights, a pair of Doric columns in the recess; tall narrow
    // windows either side; "PUBLIC LIBRARY" in raised letters on the lintel; an arched window with a keystone in the gable;
    // an acroterion at each corner and the peak. Steps up to the main floor (over its full basement).
    const gran = mat(S.stone || [176, 172, 164]), dark = mat([34, 40, 46]), PW = 5.6, PD = 1.1, E = S.eave ?? 5.2, ox = x0 + out * PD / 2;
    const pz = dr.at, rw = 2.7;   // (the recess's width)
    for (const k of [-1, 1]) put(gran, ox, -0.3, pz + k * (rw / 2 + (PW - rw) / 4), PD, E + 0.3, (PW - rw) / 2);   // its two sides
    const RT = fl + dr.h + 0.25;   // (the recess's top: the lintel over it, the fanlight over that, as the photographs show)
    put(gran, ox, RT, pz, PD, E - RT, rw);   // over the recess
    { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#b0aca4'; c.fillRect(0, 0, 512, 64);
      c.font = 'bold 40px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#6e6a62'; c.fillText('PUBLIC LIBRARY', 258, 48); c.fillStyle = '#d6d2ca'; c.fillText('PUBLIC LIBRARY', 255, 45);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      const lt = new THREE.Mesh(new THREE.PlaneGeometry(rw + 0.6, 0.42), new THREE.MeshLambertMaterial({ map: t })); lt.position.set(x0 + out * (PD + 0.01), RT + 0.24, pz); lt.rotation.y = out * Math.PI / 2; L.add(lt); }
    // the gable over it, and its arched window with a keystone
    { const sh = new THREE.Shape(); sh.moveTo(-PW / 2 - 0.2, 0); sh.lineTo(PW / 2 + 0.2, 0); sh.lineTo(0, 2.1); sh.lineTo(-PW / 2 - 0.2, 0);
      const gg = new THREE.ExtrudeGeometry(sh, { depth: PD + 0.2, bevelEnabled: false }); gg.rotateY(out > 0 ? Math.PI / 2 : -Math.PI / 2); gg.translate(x0 - out * 0.1, E, pz); L.add(new THREE.Mesh(gg, mat([86, 88, 94])));
      const tri = new THREE.Shape(); tri.moveTo(-PW / 2, 0); tri.lineTo(PW / 2, 0); tri.lineTo(0, 1.95); tri.lineTo(-PW / 2, 0);
      const tg = new THREE.ShapeGeometry(tri); tg.rotateY(out * Math.PI / 2); tg.translate(x0 + out * (PD + 0.005), E, pz); L.add(new THREE.Mesh(tg, gran));
      // (v1276) the great fanlight over the lintel: dark glass, white radiating bars, a ring of voussoirs, the keystone
      const FR = 1.15, FY = RT + 0.55, F = new THREE.Group(); F.position.set(x0 + out * (PD + 0.012), FY, pz); F.rotation.y = out * Math.PI / 2; L.add(F);
      F.add(new THREE.Mesh(new THREE.CircleGeometry(FR, 32, 0, Math.PI), dark));
      for (let k = 1; k < 8; k++) { const a = Math.PI * k / 8, bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, FR, 0.03), white); bar.position.set(Math.cos(a) * FR / 2, Math.sin(a) * FR / 2, 0.01); bar.rotation.z = a - Math.PI / 2; F.add(bar); }
      for (const [r0, r1, m] of [[FR * 0.3, FR * 0.36, white], [FR - 0.05, FR, white], [FR, FR + 0.32, mat([160, 152, 144])]]) { const rg = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 32, 1, 0, Math.PI), m); rg.position.z = 0.012; F.add(rg); }
      { const sl = new THREE.Mesh(new THREE.BoxGeometry(2 * FR + 0.7, 0.1, 0.06), white); sl.position.set(0, -0.02, 0.02); F.add(sl); }
      { const ks = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, 0.1), gran); ks.position.set(0, FR + 0.16, 0.04); F.add(ks); }   // the keystone
      for (const [az2, ay] of [[-PW / 2, E], [PW / 2, E], [0, E + 2.0]]) put(gran, x0 + out * PD / 2, ay, pz + az2, 0.4, 0.55, 0.35); }   // the acroteria
    // in the recess: the double door, its sidelights, the columns
    put(mat([70, 52, 34]), x0 + out * 0.05, fl, pz, 0.08, dr.h, dr.w); for (const k of [-1, 1]) put(dark, x0 + out * 0.1, fl + 0.9, pz + k * dr.w / 4, 0.02, dr.h - 1.2, dr.w * 0.34);
    for (const k of [-1, 1]) put(dark, x0 + out * 0.06, fl + 0.4, pz + k * (dr.w / 2 + 0.3), 0.06, dr.h - 0.4, 0.4);   // the sidelights
    for (const k of [-1, 1]) { const CH = RT - fl - 0.14, col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, CH, 16), gran); col.position.set(x0 + out * (PD - 0.3), fl + CH / 2, pz + k * (rw / 2 - 0.4)); L.add(col);
      put(gran, x0 + out * (PD - 0.3), RT - 0.14, pz + k * (rw / 2 - 0.4), 0.55, 0.14, 0.55); put(gran, x0 + out * (PD - 0.3), fl, pz + k * (rw / 2 - 0.4), 0.55, 0.12, 0.55); }
    for (const k of [-1, 1]) { const wz2 = pz + k * (rw / 2 + (PW - rw) / 4); put(white, x0 + out * (PD + 0.01), fl + 0.35, wz2, 0.03, 2.7, 0.55); put(dark, x0 + out * (PD + 0.02), fl + 0.42, wz2, 0.03, 2.56, 0.43); put(white, x0 + out * (PD + 0.03), fl + 1.7, wz2, 0.03, 0.05, 0.45); }   // the tall narrow windows, white-framed
    for (let i2 = 0; i2 < 5; i2++) { const h2 = fl * (1 - i2 / 5), dp = 0.38 * (i2 + 1); put(gran, x0 + out * (PD + dp / 2), -0.3, pz, dp, h2 + 0.3 - 0.02, rw + 1.2); }   // the steps, up to the main floor
    // (v1276) its slate roof (the generic body's top is flat): a gable down the long block, the apse's half-cone at the
    // south, a granite chimney at each end; and its windows from outside, where the rooms have them (hidden while you're in)
    const RIDGE = E + W / 2 * 0.84, slate = new THREE.MeshLambertMaterial({ color: new THREE.Color().setRGB(...(S.roof || [78, 80, 88]).map(v => (v / 255) ** 2.2)), side: THREE.DoubleSide });
    { const oh = 0.4, xa = W / 2 + oh, ya = E - oh * 0.84, z0 = -D / 2 - 0.3, z1 = D / 2, pos = [];
      for (const sx of [-1, 1]) pos.push(sx * xa, ya, z0, sx * xa, ya, z1, 0, RIDGE, z1, sx * xa, ya, z0, 0, RIDGE, z1, 0, RIDGE, z0);
      const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.computeVertexNormals(); L.add(new THREE.Mesh(rg, slate));
      const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, RIDGE - E); tri.lineTo(-W / 2, 0);   // the north gable, granite
      const tg = new THREE.ShapeGeometry(tri); tg.rotateY(Math.PI); tg.translate(0, E, -D / 2 - 0.01); L.add(new THREE.Mesh(tg, gran)); }
    if (S.bay) { const R0 = S.bay.w / 2 + 0.4, cone = new THREE.Mesh(new THREE.ConeGeometry(R0, RIDGE - E + 0.34, (S.bay.n || 7) * 2, 1, true, -Math.PI / 2, Math.PI), slate); cone.position.set(0, E - 0.34 + (RIDGE - E + 0.34) / 2, D / 2 + (S.bay.s || 0)); L.add(cone); }
    for (const cz of [-D / 2 + 0.45, D / 2 - 0.7]) put(gran, 0, E, cz, 1.3, RIDGE - E + 1.3, 0.8);
    const outside = [], OUT = new THREE.Group(); L.add(OUT);
    const owin = (x, z, nx, nz, w2, y0, h2) => { const G2 = new THREE.Group(); G2.position.set(x + nx * 0.03, 0, z + nz * 0.03); G2.rotation.y = Math.atan2(nx, nz); OUT.add(G2);
      const bx = (m, u, y, ww, hh, d = 0.04) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), m); k.position.set(u, y + hh / 2, d / 2); G2.add(k); };
      bx(dark, 0, y0, w2, h2, 0.02); bx(white, 0, y0 - 0.05, w2 + 0.16, 0.08); bx(white, 0, y0 + h2 - 0.03, w2 + 0.16, 0.08); for (const k of [-1, 1]) bx(white, k * (w2 / 2 + 0.04), y0, 0.08, h2);
      bx(white, 0, y0 + h2 * 0.5, w2, 0.05); bx(white, 0, y0 + h2 * 0.8, w2, 0.05); bx(gran, 0, y0 + h2 + 0.05, w2 + 0.5, 0.32, 0.1); bx(gran, 0, y0 - 0.16, w2 + 0.3, 0.12, 0.14); };
    for (const o of S.wins || []) { const ax = o.side[0] === 'x', sg = o.side[1] === '+' ? 1 : -1, w2 = o.w || 1.1, h2 = o.h || 1.9, y0 = fl + (o.y0 ?? 0.8);
      if (ax) owin(sg * W / 2, o.at, sg, 0, w2, y0, h2); else owin(o.at, sg * D / 2, 0, sg, w2, y0, h2); }
    if (S.bay?.win) { const n = S.bay.n || 7, R1 = S.bay.w / 2, cz = D / 2 + (S.bay.s || 0); for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + Math.PI * (k + 0.5) / n, rr = R1 * Math.cos(Math.PI / 2 / n);
      owin(Math.sin(a) * rr, cz + Math.cos(a) * rr, Math.sin(a), Math.cos(a), S.bay.win, fl + (S.bay.sill ?? 0.75), (S.ce ?? 3.4) - fl - (S.bay.head ?? 0.45) - (S.bay.sill ?? 0.75)); } }
    for (const u of [-2.0, 2.0]) { const G2 = new THREE.Group(); G2.position.set(u, fl + 3.78, -D / 2 - 0.03); G2.rotation.y = Math.PI; OUT.add(G2);   // (v1277) the two half-round windows over the north room's tall ones
      G2.add(new THREE.Mesh(new THREE.CircleGeometry(0.62, 24, 0, Math.PI), dark)); const rg2 = new THREE.Mesh(new THREE.RingGeometry(0.64, 0.9, 24, 1, 0, Math.PI), gran); rg2.position.z = 0.02; G2.add(rg2); }
    outside.push(OUT); S._outside = outside;
  } else if (S.front === 'nh') {
    // (v1278) North Haven's front, as the library's photograph of it shows: white clapboard (terrain3d's plain wall, b.cb),
    // its 9-over-12 sash windows in white frames, the middle of the triple a fixed sash; the entrance a little enclosed porch
    // of its own, white, pilastered, a flat roof, the door glazed, sidelights and a transom; granite steps up, black rails
    const dark = mat([40, 46, 54]), white2 = mat([246, 246, 240]), PD = 1.5, PW = 2.8, PH = fl + 2.62, outside = [], OUT = new THREE.Group(); L.add(OUT);
    put(white2, x0 + out * PD / 2, -0.3, dr.at, PD, PH + 0.3, PW);
    put(white2, x0 + out * (PD / 2 + 0.05), PH, dr.at, PD + 0.2, 0.22, PW + 0.3); put(mat([90, 92, 96]), x0 + out * (PD / 2 + 0.05), PH + 0.22, dr.at, PD + 0.22, 0.05, PW + 0.32);   // its cornice, its roof
    for (const k of [-1, 1]) put(white2, x0 + out * (PD + 0.02), -0.3, dr.at + k * (PW / 2 - 0.08), 0.06, PH + 0.3, 0.2);   // pilasters
    const F = x0 + out * (PD + 0.03);
    put(white2, F, fl, dr.at, 0.04, 2.2, 0.95); put(dark, F + out * 0.01, fl + 1.2, dr.at, 0.03, 0.8, 0.6);   // the door, its glass
    for (const k of [-1, 1]) put(dark, F, fl + 0.5, dr.at + k * 0.72, 0.03, 1.65, 0.32);   // sidelights
    put(dark, F, fl + 2.24, dr.at, 0.03, 0.28, 1.75); for (let i = 1; i < 5; i++) put(white2, F + out * 0.01, fl + 2.24, dr.at - 0.875 + i * 0.35, 0.02, 0.28, 0.03);   // the transom, its bars
    for (let i = 0; i < 4; i++) { const h2 = fl * (1 - i / 4), dp = 0.34 * (i + 1); put(granite, x0 + out * (PD + dp / 2), -0.4, dr.at, dp, h2 + 0.4 - 0.02, 1.9); }   // the steps
    for (const k of [-1, 1]) { const rz = dr.at + k * 0.9; put(dark, x0 + out * (PD + 0.7), fl - 0.3, rz, 1.4, 0.04, 0.04).rotation.z = out * 0.45; put(dark, x0 + out * (PD + 1.3), -0.2, rz, 0.04, 0.9, 0.04); }   // the rails
    const owin = (x, z, nx, nz, w2, y0, h2, cols, rows) => { const G2 = new THREE.Group(); G2.position.set(x + nx * 0.03, 0, z + nz * 0.03); G2.rotation.y = Math.atan2(nx, nz); OUT.add(G2);
      const bx = (m, u, y, ww, hh, d = 0.04) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), m); k.position.set(u, y + hh / 2, d / 2); G2.add(k); };
      bx(dark, 0, y0, w2, h2, 0.02); bx(white2, 0, y0 - 0.08, w2 + 0.26, 0.1, 0.06); bx(white2, 0, y0 + h2, w2 + 0.26, 0.14, 0.06); for (const k of [-1, 1]) bx(white2, k * (w2 / 2 + 0.06), y0, 0.12, h2, 0.06);
      for (let i = 1; i < cols; i++) bx(white2, -w2 / 2 + w2 * i / cols, y0, 0.025, h2, 0.03); for (let j = 1; j < rows; j++) bx(white2, 0, y0 + h2 * j / rows, w2, j === rows * 3 / 7 ? 0.05 : 0.025, 0.03); };
    for (const o of S.wins || []) { const ax = o.side[0] === 'x', sg = o.side[1] === '+' ? 1 : -1, w2 = o.w || 1.1, h2 = o.h || 1.9, y0 = fl + (o.y0 ?? 0.8), fixed = (o.w || 1.1) > 1.2, fd = h2 > 2.2, cols = fd ? 4 : fixed ? 5 : 3, rows = fd ? 5 : fixed ? 4 : 7;
      if (ax) owin(sg * W / 2, o.at, sg, 0, w2, y0, h2, cols, rows); else owin(o.at, sg * D / 2, 0, sg, w2, y0, h2, cols, rows); }
    { const G2 = new THREE.Group(); G2.position.set(0, fl + 2.85, D / 2 + 0.03); OUT.add(G2); G2.add(new THREE.Mesh(new THREE.CircleGeometry(0.55, 24, 0, Math.PI), dark));   // the west gable's half-round window
      const rg2 = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.7, 24, 1, 0, Math.PI), white2); rg2.position.z = 0.02; G2.add(rg2); }
    outside.push(OUT); S._outside = outside;
  } else if (S.front === 'swh') {
    // (v1279) Southwest Harbor's 1895 library, as the library's photographs show it (1896, 1898, its 2020 snow picture):
    // weathered cedar shingles (terrain3d's wall, b.sh), white trim, a hip roof (its shape the 2021 lidar's: eaves ~4 m, the
    // peak ~7.85 m, a short ridge); a brick chimney through the south slope; the entrance a white gabled portico on round
    // columns, "PUBLIC LIBRARY" on its pediment, a glazed white door with sidelights, wooden steps with white rails
    const dark = mat([36, 42, 50]), white2 = mat([244, 242, 236]), shing = mat([184, 182, 176]), outside = [], OUT = new THREE.Group(); L.add(OUT);   // (v1288: silver-grey, as photographed 2019-24)
    const E = S.eave ?? 3.95, PK = S.peak ?? 7.85, roofS = mat(S.roof || [66, 68, 74]);
    { const hr = hipRoof(W + 0.8, D + 0.8, PK - E + 0.1, roofS); hr.position.y = E - 0.1; L.add(hr); }
    for (const sx of [-1, 1]) put(white2, sx * (W / 2 + 0.02), E - 0.3, 0, 0.05, 0.3, D + 0.08);   // the frieze boards at the eaves
    for (const sz of [-1, 1]) put(white2, 0, E - 0.3, sz * (D / 2 + 0.02), W + 0.08, 0.3, 0.05);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(white2, sx * (W / 2 - 0.05), -0.3, sz * (D / 2 - 0.05), 0.2, E + 0.3, 0.2);   // corner boards
    { const cx = S.chimney?.[0] ?? 1.0, cz = S.chimney?.[1] ?? 4.45, ctop = S.chimney?.[2] ?? 7.4, BR = mat([150, 72, 56]);   // (from the roof up, clear of the room's ceiling)
      put(BR, cx, E + 0.85, cz, 0.85, ctop - E - 0.85, 0.55); put(mat([110, 54, 42]), cx, ctop - 0.12, cz, 0.95, 0.12, 0.65); }
    // the portico
    const PD = 2.0, PW = 3.3, PT = fl + 2.5, at = dr.at, xf = x0 + out * PD;
    put(mat([150, 146, 140]), x0 + out * PD / 2, fl - 0.1, at, PD, 0.1, PW);   // its floor
    put(mat([214, 210, 200]), x0 + out * PD / 2, -0.3, at, PD - 0.1, fl + 0.2, PW - 0.1);   // the lattice skirt (pale)
    // (v1280) the porch is closed in (a 2022 photograph on Google Maps; the 2016 panorama from inside): white boarded walls, a window in each side,
    // the glazed door in its front between two tall narrow windows, round columns at its front corners
    const colm = (x, z) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, PT - fl, 16), white2); k.position.set(x, fl + (PT - fl) / 2, z); L.add(k); put(white2, x, fl, z, 0.34, 0.1, 0.34); put(white2, x, PT - 0.08, z, 0.32, 0.08, 0.32); };
    const pane = (x, z, ax, w2, y0, h2) => { put(dark, x, y0, z, ax ? 0.03 : w2, h2, ax ? w2 : 0.03); put(white2, x, y0 - 0.08, z, ax ? 0.06 : w2 + 0.16, 0.08, ax ? w2 + 0.16 : 0.06); put(white2, x, y0 + h2, z, ax ? 0.06 : w2 + 0.16, 0.1, ax ? w2 + 0.16 : 0.06);
      for (const k of [-1, 1]) put(white2, ax ? x : x + k * (w2 / 2 + 0.04), y0, ax ? z + k * (w2 / 2 + 0.04) : z, ax ? 0.06 : 0.08, h2, ax ? 0.08 : 0.06); put(white2, x, y0 + h2 / 2, z, ax ? 0.05 : w2, 0.03, ax ? w2 : 0.05); };
    put(white2, xf - out * 0.06, fl, at, 0.1, PT - fl, PW - 0.1);   // the front wall
    for (const k of [-1, 1]) { put(white2, x0 + out * PD / 2, fl, at + k * (PW / 2 - 0.06), PD - 0.1, PT - fl, 0.1); pane(x0 + out * PD / 2, at + k * (PW / 2 + 0.0), false, 0.6, fl + 1.0, 0.95);
      colm(xf - out * 0.02, at + k * (PW / 2 - 0.05)); pane(xf + out * 0.01, at + k * 0.92, true, 0.42, fl + 0.85, 1.2); }
    { const F = xf + out * 0.01; put(white2, F, fl, at, 0.06, 2.1, 0.95); put(dark, F + out * 0.035, fl + 1.2, at, 0.02, 0.72, 0.6); for (const y of [1.44, 1.68]) put(white2, F + out * 0.045, fl + y, at, 0.02, 0.025, 0.6);
      for (const y of [0.25, 0.7]) put(white2, F + out * 0.04, fl + y, at, 0.02, 0.36, 0.6); put(mat([200, 170, 80]), F + out * 0.05, fl + 1.0, at - 0.38, 0.04, 0.05, 0.05); }
    put(white2, x0 + out * PD / 2, PT, at, PD + 0.1, 0.36, PW + 0.1);   // the entablature
    { const RH = 1.15, sh = new THREE.Shape(); sh.moveTo(-PW / 2 - 0.15, 0); sh.lineTo(PW / 2 + 0.15, 0); sh.lineTo(0, RH); sh.lineTo(-PW / 2 - 0.15, 0);   // the pediment, its roof back to the main one
      const gg = new THREE.ExtrudeGeometry(sh, { depth: PD + 0.1, bevelEnabled: false }); gg.rotateY(out > 0 ? Math.PI / 2 : -Math.PI / 2); gg.translate(x0 + out * 0.02, PT + 0.36, at); L.add(new THREE.Mesh(gg, roofS));
      const tri = new THREE.Shape(); tri.moveTo(-PW / 2, 0); tri.lineTo(PW / 2, 0); tri.lineTo(0, RH - 0.12); tri.lineTo(-PW / 2, 0);
      const tg = new THREE.ShapeGeometry(tri); tg.rotateY(out * Math.PI / 2); tg.translate(xf + out * 0.15, PT + 0.36, at); L.add(new THREE.Mesh(tg, shing));   // (v1288: clear of the pediment roof's end, which hid it)
      for (const k of [-1, 1]) { const rk = put(white2, xf + out * 0.17, PT + 0.36 + RH / 2 - 0.06, at + k * PW / 4, 0.08, 0.1, Math.hypot(PW / 2, RH) + 0.1); rk.rotation.x = k * Math.atan2(RH, PW / 2); }
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const c = cv.getContext('2d'); c.fillStyle = '#f4f0dc'; c.fillRect(0, 0, 512, 96); c.strokeStyle = '#222'; c.lineWidth = 6; c.strokeRect(4, 4, 504, 88);
      c.fillStyle = '#f6f4ee'; c.fillRect(14, 14, 484, 68); c.font = 'bold 54px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#141414'; c.fillText('PUBLIC LIBRARY', 256, 68);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.36), new THREE.MeshLambertMaterial({ map: t })); sg.position.set(xf + out * 0.18, PT + 0.36 + 0.32, at); sg.rotation.y = out * Math.PI / 2; L.add(sg); }
    // the landing before the door, the steps down, wooden; white rails with square balusters
    const LD = 0.9, xs = xf + out * LD; put(mat([128, 124, 118]), xf + out * LD / 2, fl - 0.1, at, LD, 0.1, 1.7); put(mat([214, 210, 200]), xf + out * LD / 2, -0.3, at, LD - 0.06, fl + 0.2, 1.64);
    for (let i = 0; i < 4; i++) { const h2 = fl * (1 - (i + 1) / 5), dp = 0.3 * (i + 1); put(white2, xs + out * dp / 2, -0.3, at, dp, h2 + 0.27, 1.45); put(mat([160, 158, 152]), xs + out * (dp / 2 + 0.015), h2 - 0.03, at, dp + 0.03, 0.04, 1.47); }   // (v1288: white risers, grey treads)
    for (const k of [-1, 1]) { const rz = at + k * 0.8, run = 1.2;
      put(white2, xf + out * LD / 2, fl, rz, LD, 0.85, 0.04); put(white2, xf + out * LD / 2, fl + 0.85, rz, LD + 0.1, 0.06, 0.08); put(white2, xs, -0.2, rz, 0.1, fl + 1.1, 0.1);
      const rl = put(white2, xs + out * run / 2, fl + 0.55, rz, Math.hypot(run, fl) + 0.1, 0.07, 0.07); rl.rotation.z = out * Math.atan2(fl, run); rl.position.y = fl * 0.5 + 0.5;
      put(white2, xs + out * (run + 0.05), -0.2, rz, 0.1, 1.05, 0.1); for (let b = 1; b < 5; b++) { const xb = run * b / 5, yb = fl * (1 - b / 5); put(white2, xs + out * xb, yb, rz, 0.035, 0.85, 0.035); } }
    // its windows from outside: white-cased six-over-six, dark glass
    const owin = (x, z, nx, nz, w2, y0, h2) => { const G2 = new THREE.Group(); G2.position.set(x + nx * 0.03, 0, z + nz * 0.03); G2.rotation.y = Math.atan2(nx, nz); OUT.add(G2);
      const bx = (m, u, y, ww, hh, d = 0.04) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), m); k.position.set(u, y + hh / 2, d / 2); G2.add(k); };
      bx(dark, 0, y0, w2, h2, 0.02); bx(white2, 0, y0 - 0.08, w2 + 0.26, 0.1, 0.06); bx(white2, 0, y0 + h2, w2 + 0.26, 0.14, 0.06); for (const k of [-1, 1]) bx(white2, k * (w2 / 2 + 0.06), y0, 0.12, h2, 0.06);
      for (let i = 1; i < 3; i++) bx(white2, -w2 / 2 + w2 * i / 3, y0, 0.025, h2, 0.03); for (let j = 1; j < 4; j++) bx(white2, 0, y0 + h2 * j / 4, w2, j === 2 ? 0.05 : 0.025, 0.03); };
    for (const o of S.wins || []) { const ax = o.side[0] === 'x', sg = o.side[1] === '+' ? 1 : -1, w2 = o.w || 1.1, h2 = o.h || 1.9, y0 = fl + (o.y0 ?? 0.8);
      if (ax) owin(sg * W / 2, o.at, sg, 0, w2, y0, h2); else owin(o.at, sg * D / 2, 0, sg, w2, y0, h2); }
    // (v1289) the 2001 wing's south gable end, over the parking lot, as Street View shows it (Village Green Way, 2018 and
    // 2023): white corner boards and white trim up the gambrel; at the second floor an arched window of many panes between two
    // narrow ones; a white band at the first floor, a bay of three tall windows between white posts under it; round the
    // corner on the west side, a porch on white columns, its door; the chimney astride the ridge near this end. (The wing's
    // walls, roof and shingles are terrain3d's, b.gb, b.sh 2; b.nwa keeps that texture's windows off it.)
    if (S.wing) { const Wg = S.wing, wox = wx(Wg.o[0]), woz = wz(Wg.o[1]), zx = wx(Wg.out[0]) - wox, zz = wz(Wg.out[1]) - woz, zn = Math.hypot(zx, zz), th = Math.atan2(zx / zn, zz / zn);
      const sgn = Math.sign((wx(Wg.west[0]) - wox) * Math.cos(th) - (wz(Wg.west[1]) - woz) * Math.sin(th)) || 1;   // (local +x, made the west)
      const WT = mat([252, 252, 248], { emissive: new THREE.Color(0x3a3a38) }), G = new THREE.Group(); G.position.set(wox, Wg.g, woz); G.rotation.y = th; g.add(G); S._wingG = { G, sgn, H: Wg.half };
      const P = (m, x, y, z, w, h, d) => { const k2 = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k2.position.set(sgn * x, y + h / 2, z); G.add(k2); return k2; };
      const H = Wg.half, E2 = Wg.e, R2 = Wg.r, rise = R2 - E2, bk = H * 0.3, yb = E2 + rise * 0.62;
      for (const sx of [-1, 1]) P(WT, sx * (H - 0.08), 0, 0.03, 0.2, E2, 0.08);   // the corner boards
      { const pts = [[-H - 0.1, E2 - 0.15], [-H + bk, yb], [0, R2 + 0.05], [H - bk, yb], [H + 0.1, E2 - 0.15]];   // the trim up the gambrel
        for (let k2 = 0; k2 < 4; k2++) { const [ax, ay] = pts[k2], [bx, by] = pts[k2 + 1], len = Math.hypot(bx - ax, by - ay), m2 = P(WT, (ax + bx) / 2, (ay + by) / 2 - 0.1, 0.4, len + 0.12, 0.22, 0.06); m2.rotation.z = sgn * Math.atan2(by - ay, bx - ax); } }
      P(WT, 0, 2.95, 0.12, 2 * H + 0.2, 0.26, 0.26);   // the band at the first floor
      const win = (x, y0, w2, h2, cols, rows) => { P(dark, x, y0, 0.04, w2, h2, 0.02); P(WT, x, y0 - 0.1, 0.06, w2 + 0.24, 0.1, 0.06); P(WT, x, y0 + h2, 0.06, w2 + 0.24, 0.12, 0.06);
        for (const k2 of [-1, 1]) P(WT, x + k2 * (w2 / 2 + 0.06), y0, 0.06, 0.12, h2, 0.06);
        for (let c2 = 1; c2 < cols; c2++) P(WT, x - w2 / 2 + w2 * c2 / cols, y0, 0.055, 0.03, h2, 0.03); for (let r2 = 1; r2 < rows; r2++) P(WT, x, y0 + h2 * r2 / rows, 0.055, w2, 0.03, 0.03); };
      // the arched window: its sash, its half-round head, the panes' bars radiating in it; a narrow window either side
      { const AW = 1.3, y0 = 4.15, ah = 1.0; win(0, y0, AW, ah, 4, 2);
        const hd = new THREE.Mesh(new THREE.CircleGeometry(AW / 2, 20, 0, Math.PI), dark); hd.position.set(0, y0 + ah, 0.05); G.add(hd);
        const rg = new THREE.Mesh(new THREE.RingGeometry(AW / 2, AW / 2 + 0.13, 20, 1, 0, Math.PI), WT); rg.position.set(0, y0 + ah, 0.07); G.add(rg);
        for (let k2 = 1; k2 < 4; k2++) { const a2 = Math.PI * k2 / 4, bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, AW / 2, 0.03), WT); bar.position.set(Math.cos(a2) * AW / 4, y0 + ah + Math.sin(a2) * AW / 4, 0.06); bar.rotation.z = a2 - Math.PI / 2; G.add(bar); }
        for (const k2 of [-1, 1]) win(k2 * 1.25, y0, 0.6, 1.25, 2, 3); }
      // under the band: three tall windows between white posts
      { for (const x of [-1.0, 0, 1.0]) win(x, 0.55, 0.82, 2.05, 2, 4); for (const x of [-1.5, -0.5, 0.5, 1.5]) P(WT, x, 0.3, 0.1, 0.2, 2.65, 0.14); P(WT, 0, 0.3, 0.1, 3.3, 0.25, 0.16); }
      // (v1290) its west side, the library's entrance, from Street View (19 Village Green Way, 2018), measured northwards
      // from the south corner: upstairs, pairs of windows at 2.2 and 6.9 m; a low pair under the band at 4.8; the entrance
      // at 11.7, double doors with sidelights on a granite base between two pairs of white columns, "SOUTHWEST HARBOR PUBLIC
      // LIBRARY" on the band over them; over that a cross gable (its peak ~8.7 m) with an arched three-part window; north of
      // the entrance the ground floor is a porch set in under the upper floor, a white rail across it. (A porch I'd put at the
      // south-west corner, v1289, was these columns misread; gone.)
      { const ax = (o) => sgn * (H + o), PL = (m, s2, y, o, w2, h2, d2) => P(m, H + o + d2 / 2 - d2 / 2, y, -s2, d2, h2, w2);
        const winW = (s2, y0, w2, h2, cols, rows) => { PL(dark, s2, y0, 0.02, w2, h2, 0.02); PL(WT, s2, y0 - 0.1, 0.04, w2 + 0.24, 0.1, 0.06); PL(WT, s2, y0 + h2, 0.04, w2 + 0.24, 0.12, 0.06);
          for (const k2 of [-1, 1]) PL(WT, s2 + k2 * (w2 / 2 + 0.06), y0, 0.04, 0.12, h2, 0.06);
          for (let c2 = 1; c2 < cols; c2++) PL(WT, s2 - w2 / 2 + w2 * c2 / cols, y0, 0.035, 0.03, h2, 0.03); for (let r2 = 1; r2 < rows; r2++) PL(WT, s2, y0 + h2 * r2 / rows, 0.035, w2, 0.03, 0.03); };
        const L2 = 2 * (Math.hypot(wx(Wg.o[0]) - wx(Wg.out[0]), 0) * 0 + 9.55);   // (the side's length, the lidar's 19.1 m)
        PL(WT, L2 / 2, 2.95, 0.02, L2 + 0.2, 0.28, 0.26);   // the band
        for (const sw of [2.15, 6.9]) for (const k2 of [-1, 1]) winW(sw + k2 * 0.5, 4.8, 0.82, 1.35, 2, 3);   // upstairs, two pairs
        for (const k2 of [-1, 1]) winW(4.8 + k2 * 0.55, 2.2, 0.9, 0.55, 3, 1);   // the low pair under the band
        // the entrance
        { const se = 11.7, GR = mat([168, 166, 160]);
          PL(GR, se, -0.3, 0.02, 4.6, 0.8, 1.9); for (let k2 = 0; k2 < 2; k2++) PL(GR, se, -0.3, 1.9 + k2 * 0.32, 2.4, 0.55 - k2 * 0.25, 0.32);   // the granite base, its steps
          PL(WT, se, 0.5, 0.02, 2.6, 2.4, 0.05); PL(dark, se, 0.55, 0.05, 1.5, 2.15, 0.03); PL(WT, se, 0.55, 0.07, 0.06, 2.15, 0.03); for (const k2 of [-1, 1]) { PL(dark, se + k2 * 1.0, 0.9, 0.05, 0.36, 1.75, 0.03); PL(WT, se + k2 * 0.4, 1.45, 0.07, 0.6, 0.05, 0.03); }
          for (const sc of [-2.0, -1.5, 1.5, 2.0]) { const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.45, 14), WT); cl.position.set(ax(1.25), 0.5 + 1.225, -(se + sc)); G.add(cl); }
          PL(WT, se, 2.85, 0.02, 4.7, 0.18, 1.5);   // (the soffit over the columns)
          const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#f6f6f2'; c.fillRect(0, 0, 1024, 64); c.font = 'bold 40px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#2a2a2a'; c.fillText('SOUTHWEST HARBOR PUBLIC LIBRARY', 512, 48);
          const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.26), new THREE.MeshLambertMaterial({ map: t, emissive: new THREE.Color(0x5a5a5a), emissiveMap: t })); sg.position.set(ax(0.3), 3.09, -se); sg.rotation.y = sgn * Math.PI / 2; G.add(sg); }
        // the cross gable over it, the arched three-part window under it
        { const sg2 = 12.1, GW = 4.9, GH = 2.0, y0 = E2;
          const rs = new THREE.Shape(); rs.moveTo(-GW / 2 - 0.25, 0); rs.lineTo(GW / 2 + 0.25, 0); rs.lineTo(0, GH + 0.2); rs.lineTo(-GW / 2 - 0.25, 0);
          const rg2 = new THREE.ExtrudeGeometry(rs, { depth: 2.4, bevelEnabled: false }); rg2.rotateY(-sgn * Math.PI / 2); rg2.translate(ax(0.3), y0 - 0.15, -sg2); G.add(new THREE.Mesh(rg2, roofS));
          const ts = new THREE.Shape(); ts.moveTo(-GW / 2, 0); ts.lineTo(GW / 2, 0); ts.lineTo(0, GH); ts.lineTo(-GW / 2, 0); const tg2 = new THREE.ShapeGeometry(ts); tg2.rotateY(sgn * Math.PI / 2); tg2.translate(ax(0.32), y0 - 0.15, -sg2); G.add(new THREE.Mesh(tg2, shing));
          for (const k2 of [-1, 1]) { const rk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, Math.hypot(GW / 2, GH) + 0.2), WT); rk.position.set(ax(0.36), y0 - 0.15 + GH / 2, -sg2 + k2 * GW / 4); rk.rotation.x = k2 * Math.atan2(GH, GW / 2); G.add(rk); }
          PL(WT, sg2, y0 - 0.25, 0.02, GW + 0.3, 0.14, 0.34);   // (its eave band)
          const AW = 1.7, AY = 4.45, AH = 1.3; winW(sg2, AY, AW, AH, 5, 3); for (const k2 of [-1, 1]) winW(sg2 + k2 * 1.35, AY, 0.65, AH, 2, 3);
          const rise = 0.4, R3 = (AW * AW / 4 + rise * rise) / (2 * rise), a3 = Math.asin(AW / 2 / R3);
          const fan = new THREE.Mesh(new THREE.CircleGeometry(R3, 24, Math.PI / 2 - a3, 2 * a3), dark); fan.position.set(ax(0.025), AY + AH + rise - R3, -sg2); fan.rotation.y = sgn * Math.PI / 2; G.add(fan);
          const arc = new THREE.Mesh(new THREE.RingGeometry(R3, R3 + 0.12, 24, 1, Math.PI / 2 - a3, 2 * a3), WT); arc.position.set(ax(0.05), AY + AH + rise - R3, -sg2); arc.rotation.y = sgn * Math.PI / 2; G.add(arc); }
        // the porch set in under the upper floor, north of the entrance: in shadow behind a white rail on posts
        { const s0 = 14.1, s1 = 18.3, sm = (s0 + s1) / 2; PL(mat([84, 86, 88]), sm, 0.3, 0.025, s1 - s0, 2.6, 0.02); PL(mat([150, 146, 140]), sm, 0.25, 0.02, s1 - s0, 0.08, 0.9);
          PL(WT, sm, 1.15, 0.8, s1 - s0, 0.07, 0.08); PL(WT, sm, 0.35, 0.8, s1 - s0, 0.06, 0.06); for (let k2 = 0; k2 <= 24; k2++) PL(WT, s0 + (s1 - s0) * k2 / 24, 0.35, 0.8, 0.035, 0.8, 0.035);
          for (const sp of [s0, s1]) PL(WT, sp, 0.3, 0.7, 0.24, 2.65, 0.24); PL(WT, sm, 2.85, 0.02, s1 - s0 + 0.3, 0.12, 0.95); } }
      { const BR = mat([150, 72, 56]); P(BR, 0, R2 - 1.3, -2.0, 0.75, 2.3, 0.95); P(mat([110, 54, 42]), 0, R2 + 0.88, -2.0, 0.85, 0.12, 1.05); }   // the chimney
    }
    // (v1288, the Google Maps photographs 2019-24) the grounds: the granite walk from the street, the lattice under the
    // landing; on the right of the steps (as you face the door) the two tall carved stone figures side by side; on the
    // left by the walk the little free library, a white book cabinet on a post; along the street a low fieldstone wall
    // under a white-flowering ground cover
    { const GR = mat([168, 166, 160]), STONE = mat([226, 210, 184]), run = 1.3, xw0 = xs + out * run, WL = 3.2, xw1 = xw0 + out * WL;
      put(GR, (xw0 + xw1) / 2, -0.25, at, WL, 0.27, 1.5);   // the walk
      for (let k = 0; k < 6; k++) { const lt = put(white2, xf + out * LD / 2, 0.05 + k * 0.1, at + 0.83, LD, 0.02, 0.02); lt.rotation.x = 0; }
      const figure = (x, z, h, lean, r0) => {   // (rounded, a head's swell at the top)
        const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, rr = r0 * (t < 0.7 ? 1 - 0.15 * t + 0.12 * Math.sin(t * 9) : (0.9) * Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 2))); pts.push(new THREE.Vector2(Math.max(0.01, rr), t * h)); }
        const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), STONE); m.scale.z = 0.7; m.position.set(x, -0.1, z); m.rotation.z = lean; L.add(m);
        put(mat([150, 140, 124]), x, -0.2, z, 0.62, 0.22, 0.5); };
      const zr = at - out * 3.6, xr = x0 + out * 1.4; figure(xr, zr, 1.95, 0.04, 0.27); figure(xr + out * 0.15, zr - out * 0.72, 2.05, -0.03, 0.29);
      { const zl = at + out * 1.6, xl = xw1 - out * 1.9; put(dark, xl, -0.2, zl, 0.08, 0.9, 0.08); put(white2, xl, 0.7, zl, 0.5, 0.95, 0.75);
        put(mat([170, 190, 200], { transparent: true, opacity: 0.25 }), xl + out * 0.26, 0.75, zl, 0.02, 0.85, 0.65); put(mat([70, 60, 50]), xl - out * 0.2, 0.75, zl, 0.02, 0.85, 0.65); for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) put(mat([[150, 40, 40], [40, 70, 130], [200, 170, 60], [60, 110, 70], [120, 80, 50], [230, 226, 214]][(r * 2 + k) % 6]), xl + out * 0.2, 0.8 + r * 0.27, zl - 0.28 + k * 0.11, 0.04, 0.2, 0.08);
        put(white2, xl, 1.65, zl, 0.6, 0.08, 0.85); }
      for (const k of [-1, 1]) { const z0 = at + k * 1.0, z1 = at + k * 6.0, zm = (z0 + z1) / 2, xwall = xw1 - out * 1.3;
        put(mat([150, 146, 138]), xwall, -0.7, zm, 0.55, 1.15, Math.abs(z1 - z0)); put(mat([92, 128, 80]), xwall - out * 0.35, -0.6, zm, 0.75, 1.05, Math.abs(z1 - z0));
        for (let n = 0; n < 16; n++) put(mat([232, 236, 226]), xwall - out * (0.15 + (n % 3) * 0.2), 0.42, z0 + k * (0.15 + n * 0.3), 0.14, 0.05, 0.14); } }
    outside.push(OUT); S._outside = outside;
  } else if (S.front === 'somes') {
    // (v1296) the Somesville Library (1896), as Traveler Tina's photograph of it (2023) shows it from the lawn: white
    // clapboard (terrain3d's wall, b.cb), white corner boards and frieze, a hip roof in dark grey shingles with LIBRARY on
    // a board along its ridge; at the front, on Main Street, the door under its own small LIBRARY sign, two windows, a
    // porch and a ramp along the front behind white rails; along the west side, scalloped shingles below the windows, the
    // meeting room's side door near the Millpond end with its steps down; a granite underpinning where the ground falls away
    const dark = mat([40, 46, 54]), white2 = mat([248, 248, 244]), OUT = new THREE.Group(); L.add(OUT);
    const op = (m, x, y, z, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); OUT.add(k); return k; };
    const E = S.eave ?? 3.75, PK = S.peak ?? 6.6, roofS = mat(S.roof || [70, 72, 78]);
    { const hr = hipRoof(D + 0.7, W + 0.7, PK - E, roofS); hr.rotation.y = Math.PI / 2; hr.position.y = E - 0.05; L.add(hr); }
    for (const sx of [-1, 1]) op(white2, sx * (W / 2 + 0.02), E - 0.32, 0, 0.05, 0.32, D + 0.08); for (const sz of [-1, 1]) op(white2, 0, E - 0.32, sz * (D / 2 + 0.02), W + 0.08, 0.32, 0.05);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) op(white2, sx * (W / 2 - 0.04), -0.2, sz * (D / 2 - 0.04), 0.18, E + 0.2, 0.18);
    op(mat([150, 146, 138]), 0, -3.6, 0, W + 0.04, 3.55, D + 0.04);   // the granite underpinning (deep: the ground falls to the Millpond)
    { const sg = (txt, w, h) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#f6f6f2'; c.fillRect(0, 0, 256, 64); c.strokeStyle = '#1a1a1a'; c.lineWidth = 5; c.strokeRect(5, 5, 246, 54); c.font = 'bold 40px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#141414'; c.fillText(txt, 128, 47);
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); };
      for (const k of [0, 1]) { const r1 = sg('LIBRARY', 1.9, 0.48); r1.material.side = THREE.FrontSide; r1.position.set(0, PK + 0.42, k ? -0.01 : 0.01); r1.rotation.y = k * Math.PI; OUT.add(r1); }   // (a face each side, each reading right)
      for (const k of [-0.7, 0.7]) op(white2, k, PK - 0.1, 0, 0.06, 0.32, 0.06);   // (on the ridge)
      const r2 = sg('LIBRARY', 0.9, 0.24); r2.position.set(x0 + out * 0.06, fl + 2.45, dr.at); r2.rotation.y = out * Math.PI / 2; OUT.add(r2); }
    // the windows from outside: white casings, two-over-two, dark glass
    const owin = (x, z, nx, nz, w2, y0, h2) => { const G2 = new THREE.Group(); G2.position.set(x + nx * 0.03, 0, z + nz * 0.03); G2.rotation.y = Math.atan2(nx, nz); OUT.add(G2);
      const bx = (m, u, y, ww, hh, d = 0.04) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), m); k.position.set(u, y + hh / 2, d / 2); G2.add(k); };
      bx(dark, 0, y0, w2, h2, 0.02); bx(white2, 0, y0 - 0.08, w2 + 0.26, 0.1, 0.06); bx(white2, 0, y0 + h2, w2 + 0.26, 0.16, 0.06); for (const k of [-1, 1]) bx(white2, k * (w2 / 2 + 0.06), y0, 0.12, h2, 0.06);
      bx(white2, 0, y0 + h2 / 2 - 0.025, w2, 0.05, 0.03); bx(white2, 0, y0, 0.025, h2, 0.03); };
    for (const o of S.wins || []) { const ax = o.side[0] === 'x', sg2 = o.side[1] === '+' ? 1 : -1, w2 = o.w || 1.0, h2 = o.h || 1.55, y0 = fl + (o.y0 ?? 0.85);
      if (ax) owin(sg2 * W / 2, o.at, sg2, 0, w2, y0, h2); else owin(o.at, sg2 * D / 2, 0, sg2, w2, y0, h2); }
    // the front door, white, a window in its top; the porch along the front and the ramp down from it, white rails
    { const F = x0 + out * 0.04; op(white2, F, fl, dr.at, 0.06, 2.15, dr.w + 0.24); op(white2, F + out * 0.02, fl, dr.at, 0.04, 2.05, dr.w - 0.08); op(dark, F + out * 0.045, fl + 1.15, dr.at, 0.02, 0.75, 0.55);
      const PDp = 1.7, z0 = -D / 2 + 0.2, z1 = dr.at + 1.2, deck = mat([200, 196, 188]);
      op(deck, x0 + out * PDp / 2, fl - 0.08, (z0 + z1) / 2, PDp, 0.08, z1 - z0); op(mat([220, 218, 210]), x0 + out * PDp / 2, -0.4, (z0 + z1) / 2, PDp - 0.1, fl + 0.32, z1 - z0 - 0.1);
      const RL = D / 2 - 0.3 - z1, slope = Math.atan2(fl, RL);   // the ramp, down along the front to the east corner
      const rp = op(deck, x0 + out * (PDp - 0.6), 0, (z1 + D / 2 - 0.3) / 2, 1.1, 0.08, Math.hypot(RL, fl)); rp.position.y = fl / 2 - 0.04; rp.rotation.x = slope;
      const post = (x, z, h) => op(white2, x, -0.3, z, 0.1, h + 0.3, 0.1);
      for (let z = z0; z <= z1 + 0.01; z += (z1 - z0) / 3) post(x0 + out * PDp, z, fl + 0.95); op(white2, x0 + out * PDp, fl + 0.9, (z0 + z1) / 2, 0.08, 0.07, z1 - z0 + 0.1);
      for (let z = z0 + 0.1; z < z1; z += 0.12) op(white2, x0 + out * PDp, fl + 0.05, z, 0.035, 0.85, 0.035);
      op(white2, x0 + out * PDp / 2, fl + 0.9, z0, PDp, 0.07, 0.08);
      for (const xr of [x0 + out * (PDp - 0.05), x0 + out * (PDp - 1.15)]) { for (let k = 0; k <= 4; k++) { const zz = z1 + RL * k / 4, hh = fl * (1 - k / 4) + 0.95; post(xr, zz, hh); }
        const rr = op(white2, xr, 0, (z1 + D / 2 - 0.3) / 2, 0.07, 0.07, Math.hypot(RL, fl) + 0.1); rr.position.y = fl / 2 + 0.92; rr.rotation.x = slope; } }
    // the west side: the scalloped shingles below the windows; the meeting room's side door, its steps down to the lawn
    { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#f2f2ee'; c.fillRect(0, 0, 128, 64); c.strokeStyle = 'rgba(120,118,110,0.55)'; c.lineWidth = 2;
      for (let r = 0; r < 4; r++) for (let k = -1; k < 9; k++) { c.beginPath(); c.arc(k * 16 + (r % 2) * 8, r * 16 + 16, 8, 0, Math.PI); c.stroke(); }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10.5 / 1.0, 1.2); const sh = new THREE.Mesh(new THREE.PlaneGeometry(10.5, fl + 0.85), new THREE.MeshLambertMaterial({ map: t }));
      sh.position.set(W / 2 - 5.3, (fl + 0.85) / 2, -D / 2 - 0.035); sh.rotation.y = Math.PI; OUT.add(sh); }
    { const DX = S.sideDoor ?? -5.6, zf = -D / 2 - 0.04; op(white2, DX, fl, zf, dr.w - 0.1, 2.05, 0.05); op(dark, DX, fl + 1.15, zf - 0.03, 0.55, 0.7, 0.02);
      op(mat([200, 196, 188]), DX, fl - 0.08, zf - 0.6, 1.2, 0.08, 1.1); const ST = 5; for (let i = 0; i < ST; i++) { const hh = fl * (1 - (i + 1) / (ST + 1)); op(mat([196, 192, 184]), DX - 0.6 - 0.28 * (i + 0.5), -0.6, zf - 0.85, 0.28, hh + 0.6, 0.9); }
      for (const zr of [zf - 0.42, zf - 1.28]) { const rr = op(dark, DX - 0.6 - 0.7, 0, zr, Math.hypot(1.4, fl) + 0.1, 0.05, 0.05); rr.position.y = fl / 2 + 0.85; rr.rotation.z = Math.atan2(fl, 1.4); op(dark, DX - 2.0, -0.4, zr, 0.05, 1.3, 0.05); op(dark, DX - 0.6, fl - 0.1, zr, 0.05, 1.05, 0.05); } }
    S._outside = [OUT];
  } else if (S.front === 'bernard') {
    // (v1297) the Bass Harbor Memorial Library in Bernard, as Traveler Tina's photograph (2023) and the National Register
    // nomination (2009) give it: the 1922 block in red brick (terrain3d's plain brick wall, b.bp), a hip roof of weathered
    // wood shingles, a boxed white cornice, the chimney in the middle of the north wall; on Bernard Road, the portico (an
    // open gable on two Doric columns and two against the wall, on low brick walls), the door in its stucco surround, the
    // painted name over it and the fanlight with its keystone over that; a three-part window each side (six-over-six
    // between two-over-two), soldier-brick lintels, rowlock sills; hydrangeas in granite-curbed beds. Behind, the 1991
    // addition (b.wb): casements south and north, four tall picture windows and a door at the back. To the south the
    // children's wing (b.wb), white clapboard, the round window in its gable, its band of windows high on the south; the
    // entry between, its glass door, the book return by it, the walk to it; the flagpole off the north-east corner
    const OUT = new THREE.Group(); L.add(OUT);
    const op = (m, x, y, z, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); OUT.add(k); return k; };
    const white2 = mat([246, 246, 240]), dark = mat([30, 36, 42]), brick = mat([150, 72, 58]), brick2 = mat([128, 58, 46]), E = S.eave ?? 3.4, PK = S.peak ?? 5.6;
    { const hr = hipRoof(W + 0.7, D + 0.7, PK - E, mat(S.roof || [118, 112, 104])); hr.position.y = E - 0.02; L.add(hr); }
    op(white2, 0, E - 0.08, 0, W + 0.66, 0.06, D + 0.66);   // (the soffit)
    for (const sx of [-1, 1]) op(white2, sx * (W / 2 + 0.03), E - 0.34, 0, 0.06, 0.34, D + 0.12); for (const sz of [-1, 1]) op(white2, 0, E - 0.34, sz * (D / 2 + 0.03), W + 0.12, 0.34, 0.06);
    op(brick, 0, E - 0.6, -D / 2 + 0.32, 0.95, PK + 0.55 - E + 0.6, 0.62); op(mat([96, 94, 90]), 0, PK + 0.55, -D / 2 + 0.32, 1.05, 0.08, 0.72);   // (the chimney)
    // windows from outside: [face (+x / -x / +z / -z of which wall plane), at, w, y0 (over the ground), h, kind, plane]
    const pane = (nx, nz, wp, at, w, y0, h, kind, TR = white2) => { const G2 = new THREE.Group(); G2.position.set(nx ? wp + nx * 0.03 : at, 0, nz ? wp + nz * 0.03 : at); G2.rotation.y = Math.atan2(nx, nz); OUT.add(G2);
      const bx = (m, u, y, ww, hh, d = 0.04) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), m); k.position.set(u, y + hh / 2, d / 2); G2.add(k); };
      bx(dark, 0, y0, w, h, 0.02); bx(TR, 0, y0 - 0.08, w + 0.22, 0.1, 0.07); bx(TR, 0, y0 + h, w + 0.22, 0.12, 0.06); for (const k of [-1, 1]) bx(TR, k * (w / 2 + 0.06), y0, 0.12, h, 0.06);
      if (kind === 'tri') { for (const k of [-1, 1]) { bx(TR, k * 0.5, y0, 0.08, h, 0.05); bx(TR, k * 0.72, y0, 0.02, h, 0.03); } for (const u of [-0.15, 0.15]) bx(TR, u, y0, 0.02, h, 0.03); bx(TR, 0, y0 + h / 2 - 0.025, w, 0.05, 0.04); for (const f of [0.25, 0.75]) bx(TR, 0, y0 + h * f, 0.92, 0.02, 0.03);
        bx(brick2, 0, y0 + h + 0.12, w + 0.3, 0.22, 0.03); bx(brick2, 0, y0 - 0.14, w + 0.2, 0.08, 0.14); }
      else if (kind === 'twelve') { for (const f of [0.25, 0.5, 0.75]) bx(TR, 0, y0 + h * f, w, 0.025, 0.03); for (const u of [-w / 6, w / 6]) bx(TR, u, y0, 0.025, h, 0.03); bx(brick2, 0, y0 + h + 0.12, w + 0.3, 0.22, 0.03); }
      else if (kind === 'case') { bx(TR, 0, y0, 0.07, h, 0.05); }
      else if (kind === 'band') { for (const k of [-1, 1]) bx(TR, k * w / 6, y0, 0.07, h, 0.05); }
      else if (kind === 'tall') { bx(TR, 0, y0 + h * 0.72, w, 0.05, 0.04); }
      else if (kind === 'door') { bx(mat([236, 236, 230]), 0, y0, w - 0.04, h, 0.04); bx(dark, 0, y0 + h * 0.55, w * 0.5, h * 0.3, 0.05); }
      else if (kind === 'glass') { bx(mat([70, 96, 110]), 0, y0, w - 0.1, h - 0.1, 0.03); bx(TR, 0, y0 + 1.0, w, 0.08, 0.05); bx(mat([200, 200, 196]), w / 2 - 0.15, y0 + 1.0, 0.04, 0.04, 0.09); } };
    for (const z of [-3.15, 3.15]) pane(1, 0, W / 2, z, 1.9, fl + 1.0, 1.55, 'tri');
    for (const x of [-2.0, 2.0]) pane(0, -1, -D / 2, x, 0.95, fl + 1.5, 1.15, 'twelve');
    const AX = -W / 2 - 8.37;   // the 1991 addition's back wall
    for (const x of [-9.0, -5.7]) pane(0, 1, D / 2, x, 1.6, fl + 1.15, 1.1, 'case'); pane(0, 1, D / 2, -11.5, 0.95, fl, 2.1, 'door');
    for (const z of [-3.8, -1.9, 1.9, 3.8]) pane(-1, 0, AX, z, 1.0, fl + 0.1, 2.4, 'tall'); pane(-1, 0, AX, 0, 0.95, fl, 2.1, 'door');
    for (const x of [-6.6, -10.5]) pane(0, -1, -D / 2, x, 0.8, fl + 1.15, 1.1, 'case');
    pane(0, 1, 12.8, 0.4, 2.1, fl + 2.2, 0.62, 'band');                    // (the children's wing's band, high on its south)
    pane(1, 0, 1.6, 6.1, 1.0, fl, 2.2, 'glass'); pane(1, 0, 1.6, 6.75, 0.3, fl + 0.1, 2.0, 'case');   // (the entry's glass door, its sidelight)
    for (const [x, z] of [[2.6, 7.0], [2.6, 12.8], [-7.5, 12.8], [1.6, 5.15], [1.6, 7.0]]) op(white2, x - 0.05, 0, z, 0.14, x === 1.6 ? 3.2 : 3.3, 0.14);   // (corner boards)
    // the round window in the wing's gable: a white ring, dark glass, bars out from its middle above, a grid below
    { const R2 = new THREE.Group(); R2.position.set(2.6 + 0.04, fl + 2.2, 9.9); R2.rotation.y = Math.PI / 2; OUT.add(R2);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.07, 8, 40), white2); R2.add(ring); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.86, 40), dark); gl.position.z = -0.01; R2.add(gl);
      for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8, b = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.025, 0.02), white2); b.position.set(Math.cos(a) * 0.43, Math.sin(a) * 0.43, 0); b.rotation.z = a; R2.add(b); }
      for (const r of [0.3, 0.6]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 4, 24, Math.PI), white2); R2.add(t); }
      for (const u of [-0.43, 0.43]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.76, 0.02), white2); b.position.set(u, -0.42, 0); R2.add(b); }
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.86, 0.02), white2); b2.position.set(0, -0.43, 0); R2.add(b2); }
    // the portico: low brick walls, the columns on them and against the wall, the entablature, the open gable, its roof
    { const PX = W / 2, PD = 1.6, PZ = 1.35, shing = mat(S.roof || [118, 112, 104]);
      op(mat([168, 166, 158]), PX + PD / 2, -0.3, 0, PD, fl + 0.28, 2 * PZ - 0.3);
      for (const s of [-1, 1]) { op(brick, PX + PD / 2, -0.3, s * PZ, PD, fl + 0.7, 0.36); op(mat([150, 146, 138]), PX + PD / 2, fl + 0.4, s * PZ, PD + 0.04, 0.06, 0.42);
        for (const [x, r] of [[PX + PD - 0.22, 0.12], [PX + 0.1, 0.11]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r, E - 0.35 - (fl + 0.46), 16), white2); c.position.set(x, (E - 0.35 + fl + 0.46) / 2, s * PZ); OUT.add(c); op(white2, x, fl + 0.46, s * PZ, 0.3, 0.08, 0.3); op(white2, x, E - 0.45, s * PZ, 0.3, 0.1, 0.3); } }
      op(white2, PX + PD / 2, E - 0.35, 0, PD + 0.05, 0.32, 2 * PZ + 0.45);
      const PH = 0.95, PW = PZ + 0.32, sh = new THREE.Shape(); sh.moveTo(-PW, 0); sh.lineTo(PW, 0); sh.lineTo(0, PH); sh.lineTo(-PW, 0);
      const pg = new THREE.ExtrudeGeometry(sh, { depth: PD + 0.12, bevelEnabled: false }); pg.rotateY(Math.PI / 2); const pm = new THREE.Mesh(pg, white2); pm.position.set(PX - 0.05, E - 0.04, 0); OUT.add(pm);
      const sl = Math.hypot(PW + 0.1, PH); for (const s of [-1, 1]) { const k = op(shing, PX + PD / 2 + 0.02, 0, s * (PW + 0.1) / 2, PD + 0.22, 0.07, sl); k.position.y = E - 0.04 + PH / 2 + 0.03; k.rotation.x = s * Math.atan2(PH, PW + 0.1); }
      // the door in its stucco surround; the painted name; the fanlight and its keystone; the lantern
      op(mat([232, 228, 214]), PX + 0.02, fl, 0, 0.04, E - 0.4 - fl, 2.0);
      op(white2, PX + 0.06, fl, 0, 0.05, 2.28, 1.12); op(mat([240, 240, 234]), PX + 0.09, fl, 0, 0.03, 2.22, 1.04);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) op(dark, PX + 0.11, fl + 1.35 + r * 0.36, -0.3 + c * 0.3, 0.01, 0.3, 0.24);
      for (const z of [-0.26, 0.26]) op(mat([228, 228, 222]), PX + 0.11, fl + 0.2, z, 0.01, 0.9, 0.36);
      { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 80; const c = cv.getContext('2d'); c.fillStyle = '#16181a'; c.fillRect(0, 0, 256, 80); c.fillStyle = '#f2f0e8'; c.font = 'bold 22px Georgia, serif'; c.textAlign = 'center'; c.fillText('BASS HARBOR', 128, 34); c.fillText('MEMORIAL LIBRARY', 128, 64);
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.31), new THREE.MeshLambertMaterial({ map: t })); sg.position.set(PX + 0.1, fl + 2.46, 0); sg.rotation.y = Math.PI / 2; OUT.add(sg); }
      { const F = new THREE.Group(); F.position.set(PX + 0.08, fl + 2.66, 0); F.rotation.y = Math.PI / 2; OUT.add(F); const fg = new THREE.Mesh(new THREE.CircleGeometry(0.52, 24, 0, Math.PI), dark); F.add(fg);
        const fr = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.05, 6, 24, Math.PI), white2); F.add(fr); for (let k = 1; k < 8; k++) { const a = Math.PI * k / 8, b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.02), white2); b.position.set(Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.01); b.rotation.z = a; F.add(b); }
        const ks = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.06), white2); ks.position.set(0, 0.6, 0.02); F.add(ks); }
      op(dark, PX + 0.85, E - 0.62, 0, 0.02, 0.3, 0.02); op(mat([40, 40, 36]), PX + 0.85, E - 0.92, 0, 0.2, 0.3, 0.2); op(mat([255, 236, 190], { emissive: new THREE.Color(0.5, 0.42, 0.28) }), PX + 0.85, E - 0.88, 0, 0.14, 0.2, 0.14);
      op(mat([150, 146, 138]), PX + PD + 0.25, -0.3, 0, 0.5, 0.42, 1.6); }   // (the step)
    // the beds either side, granite-curbed, the hydrangeas; the walk to the entry's door; the book return; the flagpole
    { const gran = mat([150, 146, 138]), leaf = mat([66, 96, 52]), bloom = [mat([226, 196, 190]), mat([236, 222, 200]), mat([196, 140, 140])];
      for (const s of [-1, 1]) { const z0 = s > 0 ? 1.8 : -5.0, z1 = s > 0 ? 5.0 : -1.8; for (const [x, z, w, d] of [[W / 2 + 1.3, (z0 + z1) / 2, 0.15, z1 - z0], [W / 2 + 0.65, z0, 1.3, 0.15], [W / 2 + 0.65, z1, 1.3, 0.15]]) op(gran, x, -0.2, z, w, 0.35, d);
        op(mat([70, 52, 36]), W / 2 + 0.65, -0.2, (z0 + z1) / 2, 1.2, 0.3, z1 - z0 - 0.15);
        for (const [z, r] of [[s * 4.3, 0.75], [s * 2.6, 0.45], [s * 3.5, 0.4]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), leaf); b.position.set(W / 2 + 0.6, 0.1 + r * 0.8, z); b.scale.y = 0.85; OUT.add(b);
          for (let k = 0; k < Math.round(r * 16); k++) { const a = k * 2.4, e = 0.2 + (k % 5) * 0.25, f = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 7, 5), bloom[k % 3]); f.position.set(W / 2 + 0.6 + Math.cos(a) * Math.cos(e) * r, 0.1 + r * 0.8 + Math.sin(e) * r * 0.85, z + Math.sin(a) * Math.cos(e) * r); OUT.add(f); } } }
      op(mat([186, 184, 178]), 6.0, -0.15, 6.15, 8.8, 0.17, 1.3);
      op(mat([140, 96, 58]), 2.15, 0, 6.85, 0.55, 0.95, 0.5); op(mat([118, 80, 48]), 2.15, 0.95, 6.85, 0.62, 0.06, 0.58);
      const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 8, 8), white2); fp.position.set(W / 2 + 2.4, 4, -D / 2 - 1.6); OUT.add(fp);
      const ft = document.createElement('canvas'); ft.width = 48; ft.height = 32; { const c = ft.getContext('2d'); for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#f4f4f4' : '#b02030'; c.fillRect(0, k * 32 / 7, 48, 32 / 7 + 1); } c.fillStyle = '#203070'; c.fillRect(0, 0, 22, 18); }
      const t = new THREE.CanvasTexture(ft); t.colorSpace = THREE.SRGBColorSpace; const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); fm.position.set(W / 2 + 2.4 + 0.78, 7.4, -D / 2 - 1.6); OUT.add(fm); }
    S._outside = [OUT];
  } else if (S.front === 'neh') {

    // (v1286) Northeast Harbor's entrance, as the photographs show it (travelertina.blog 2023; Google Maps 2023-24): grey
    // cedar shingles (terrain3d's wall, b.sh), white trim; a gabled porch out of the one-storey front range, a broad white
    // segmental arch over its recess, the pediment boxed in white, shingles in it; red double doors with glass and
    // sidelights, set back; granite steps up, black rails, lamp posts. Over the porch, out of the two-storey mass, a
    // hip-roofed bay of four windows. The reading room's half-round bay at the east end under a low half cone of roof
    const dark = mat([40, 46, 54]), white2 = mat([246, 246, 242]), shing = mat([196, 196, 192]), roofN = mat([128, 128, 126]), red = mat([110, 30, 34]), outside = [], OUT = new THREE.Group(); L.add(OUT);
    const E = S.eave ?? 4.4, PD = 4.0, PW = 4.4, at = dr.at, xf = x0 + out * PD, PH = fl + 3.25, RH = 1.7;
    // the porch's sides, shingled, white corner boards
    for (const k of [-1, 1]) { put(shing, x0 + out * PD / 2, -0.3, at + k * (PW / 2 - 0.3), PD, PH + 0.3, 0.6); put(white2, xf - out * 0.06, -0.3, at + k * (PW / 2 - 0.06), 0.14, PH + 0.3, 0.14); }
    // its front: a white arch over the recess (segmental), shingles over it to the cornice
    { const AW = PW - 1.2, SP = fl + 2.35, AR = 0.55, sh = new THREE.Shape(); sh.moveTo(-PW / 2 + 0.6, 0); sh.lineTo(PW / 2 - 0.6, 0); sh.lineTo(PW / 2 - 0.6, PH - SP + 0.01); sh.lineTo(-PW / 2 + 0.6, PH - SP + 0.01); sh.lineTo(-PW / 2 + 0.6, 0);
      const hole = new THREE.Path(); const R = (AW * AW / 4 + AR * AR) / (2 * AR), c0 = AR - R, a0 = Math.asin(AW / 2 / R); hole.moveTo(-AW / 2 + 0.001, -0.01); hole.absarc(0, c0, R, Math.PI / 2 + a0, Math.PI / 2 - a0, true); hole.lineTo(AW / 2 - 0.001, -0.01); hole.lineTo(-AW / 2 + 0.001, -0.01);
      sh.holes.push(hole); const fg = new THREE.ShapeGeometry(sh, 24); fg.rotateY(out * Math.PI / 2); fg.translate(xf, SP, at); const fm = new THREE.Mesh(fg, shing); fm.material.side = THREE.DoubleSide; L.add(fm);
      const ring = new THREE.Mesh(new THREE.RingGeometry(R - 0.02, R + 0.24, 32, 1, Math.PI / 2 - a0, 2 * a0), white2); ring.rotation.y = out * Math.PI / 2; ring.position.set(xf + out * 0.03, SP + c0, at); L.add(ring);
      for (const k of [-1, 1]) put(white2, xf + out * 0.03, -0.3, at + k * (AW / 2 + 0.14), 0.08, SP + 0.3, 0.28); }   // (the arch's jambs)
    put(white2, x0 + out * PD / 2, PH, at, PD + 0.2, 0.3, PW + 0.25);   // the cornice
    // the pediment: shingles in a white box, its roof back into the range
    { const sh = new THREE.Shape(); sh.moveTo(-PW / 2 - 0.25, 0); sh.lineTo(PW / 2 + 0.25, 0); sh.lineTo(0, RH); sh.lineTo(-PW / 2 - 0.25, 0);
      const gg = new THREE.ExtrudeGeometry(sh, { depth: PD + 0.3, bevelEnabled: false }); gg.rotateY(out > 0 ? Math.PI / 2 : -Math.PI / 2); gg.translate(x0 - out * 0.1, PH + 0.3, at); L.add(new THREE.Mesh(gg, roofN));
      const tri = new THREE.Shape(); tri.moveTo(-PW / 2, 0); tri.lineTo(PW / 2, 0); tri.lineTo(0, RH - 0.14); tri.lineTo(-PW / 2, 0);
      const tg = new THREE.ShapeGeometry(tri); tg.rotateY(out * Math.PI / 2); tg.translate(xf + out * 0.22, PH + 0.3, at); L.add(new THREE.Mesh(tg, shing));
      for (const k of [-1, 1]) { const rk = put(white2, xf + out * 0.24, PH + 0.3 + RH / 2 - 0.12, at + k * PW / 4, 0.1, 0.24, Math.hypot(PW / 2, RH) + 0.3); rk.rotation.x = k * Math.atan2(RH, PW / 2); } }
    // in the recess: its ceiling, floor; the red doors and their glass, the sidelights, a transom
    put(white2, x0 + out * (PD / 2 + 0.5), fl + 2.9, at, PD - 1.0, 0.08, PW - 1.2); put(mat([150, 146, 138]), x0 + out * PD / 2, fl - 0.08, at, PD, 0.08, PW - 0.6);
    { const F = x0 + out * 1.4; put(white2, F, fl, at, 0.12, 2.75, PW - 1.2); put(red, F + out * 0.07, fl, at, 0.04, 2.25, 1.7);
      for (const k of [-1, 1]) { put(dark, F + out * 0.095, fl + 0.9, at + k * 0.42, 0.02, 1.15, 0.5); put(dark, F + out * 0.07, fl + 0.3, at + k * 1.1, 0.03, 1.95, 0.36); put(red, F + out * 0.065, fl, at + k * 1.1, 0.04, 2.25, 0.46); put(dark, F + out * 0.09, fl + 0.3, at + k * 1.1, 0.02, 1.85, 0.3); }
      put(dark, F + out * 0.07, fl + 2.32, at, 0.03, 0.36, 2.9); put(mat([200, 170, 80]), F + out * 0.1, fl + 1.05, at - 0.1, 0.04, 0.3, 0.03); }
    // the granite steps down to the brick walk, black rails, two lamp posts
    for (let i = 0; i < 4; i++) { const h2 = fl * (1 - (i + 1) / 5), dp = 0.34 * (i + 1); put(mat([170, 168, 162]), xf + out * dp / 2, -0.4, at, dp, h2 + 0.4, 2.6); }
    for (const k of [-1, 1]) { const rz = at + k * 1.25, run = 1.4; put(mat([170, 168, 162]), xf + out * run / 2, -0.4, rz + k * 0.12, run, 0.7, 0.3);
      const rl = put(dark, xf + out * run / 2, fl + 0.55, rz, Math.hypot(run, fl) + 0.15, 0.05, 0.05); rl.rotation.z = out * Math.atan2(fl, run); rl.position.y = fl * 0.5 + 0.75;
      put(dark, xf + out * 0.1, fl, rz, 0.05, 0.9, 0.05); put(dark, xf + out * (run + 0.1), 0, rz, 0.05, 0.9, 0.05);
      put(dark, xf + out * (run + 1.0), -0.2, at + k * 2.2, 0.22, 1.1, 0.22); put(mat([255, 236, 190]), xf + out * (run + 1.0), 0.85, at + k * 2.2, 0.18, 0.12, 0.18); }
    put(mat([150, 92, 76]), xf + out * 4.0, -0.25, at, 5.0, 0.27, 2.4);   // the brick walk
    // the sign by the walk: white, an arched top, "NORTHEAST HARBOR LIBRARY / WELCOME"
    { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const c = cv.getContext('2d'); c.fillStyle = '#9aa4ae'; c.beginPath(); c.moveTo(6, 186); c.lineTo(6, 40); c.quadraticCurveTo(128, -8, 250, 40); c.lineTo(250, 186); c.fill();
      c.fillStyle = '#f2f2ee'; c.beginPath(); c.moveTo(16, 176); c.lineTo(16, 46); c.quadraticCurveTo(128, 4, 240, 46); c.lineTo(240, 176); c.fill(); c.fillStyle = '#2c3e5a'; c.textAlign = 'center';
      c.font = 'bold 24px Georgia, serif'; c.fillText('NORTHEAST HARBOR', 128, 76); c.font = 'bold 40px Georgia, serif'; c.fillText('LIBRARY', 128, 124); c.font = '18px Georgia, serif'; c.fillText('WELCOME', 128, 160);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.98), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
      const sx = xf + out * 3.2, sz = at - 3.0; sg.position.set(sx, 1.3, sz); sg.rotation.y = out * Math.PI / 2; L.add(sg); put(white2, sx, -0.2, sz, 0.1, 1.05, 0.1); }
    // (v1299, the user's photographs of 2026-12-19) over the porch, out of the two-storey mass: a bowed bay of five windows, white-cased, in
    // shingles, under its own curved roof (it was a square bay of four)
    { const BR = 2.3, Y0 = 5.45, Y1 = 7.85, NB = 5, cz = at, cx = x0 - out * 0.75, A0 = -Math.PI * 0.36, A1 = Math.PI * 0.36;
      for (let i = 0; i < NB; i++) { const a0 = A0 + (A1 - A0) * i / NB, a1 = a0 + (A1 - A0) / NB, am = (a0 + a1) / 2, ch = 2 * BR * Math.sin((a1 - a0) / 2) + 0.02;
        const fx = cx + out * Math.cos(am) * BR * Math.cos((a1 - a0) / 2), fz = cz + Math.sin(am) * BR * Math.cos((a1 - a0) / 2), nx = out * Math.cos(am), nz = Math.sin(am), ry = Math.atan2(nx, nz);
        const fb = put(shing, fx - nx * 0.05, Y0, fz - nz * 0.05, ch, Y1 - Y0, 0.1); fb.rotation.y = ry;
        const G = new THREE.Group(); G.position.set(fx, 0, fz); G.rotation.y = ry; L.add(G); const B = (m, u, y, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(u, y + h / 2, d / 2); G.add(k); };
        const ww = ch - 0.26; B(dark, 0, Y0 + 0.55, ww, 1.4, 0.02); for (const k of [-1, 1]) B(white2, k * (ww / 2 + 0.06), Y0 + 0.45, 0.12, 1.6, 0.05); B(white2, 0, Y0 + 0.45, ww + 0.24, 0.1, 0.06); B(white2, 0, Y0 + 1.95, ww + 0.24, 0.12, 0.05); B(white2, 0, Y0 + 1.22, ww, 0.05, 0.03); }
      put(white2, cx + out * (BR - 0.1) / 2, Y0 - 0.12, cz, BR + 0.1, 0.16, 2 * BR * Math.sin(A1) + 0.2);   // (its white sill board)
      const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.15, BR + 0.35, 0.75, 20, 1, false, out > 0 ? A0 + Math.PI / 2 - 0.05 : -A1 - Math.PI / 2 - 0.05, (A1 - A0) + 0.1), roofN); rf.position.set(cx, Y1 + 0.37, cz); L.add(rf);
      const fr = new THREE.Mesh(new THREE.CylinderGeometry(BR + 0.08, BR + 0.08, 0.28, 20, 1, true, out > 0 ? A0 + Math.PI / 2 : -A1 - Math.PI / 2, A1 - A0), white2); fr.material.side = THREE.DoubleSide; fr.position.set(cx, Y1 - 0.2, cz); L.add(fr); }
    // (v1299) the windows, outside, where the photographs and the room inside put them: white casings, dark glass, the meeting rail;
    // twin with transoms along the front range; tall round the reading room's round end. In OUT, so out of the way when you're inside
    { const op = (m, x, y, z, w, h, d, ry = 0) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); k.rotation.y = ry; OUT.add(k); return k; };
      const owin = (x, z, nx, nz, w, y0, h, { tr = 0, n = 1 } = {}) => { const G = new THREE.Group(); G.position.set(x + nx * 0.02, 0, z + nz * 0.02); G.rotation.y = Math.atan2(nx, nz); OUT.add(G);
        const B = (m, u, y, ww, hh, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), m); k.position.set(u, y + hh / 2, d / 2); G.add(k); }, TW = n * w + (n - 1) * 0.12, Ht = h + (tr ? tr + 0.08 : 0);
        B(dark, 0, y0, TW, Ht, 0.02); B(white2, 0, y0 - 0.1, TW + 0.3, 0.1, 0.07); B(white2, 0, y0 + Ht, TW + 0.3, 0.16, 0.06); for (const k of [-1, 1]) B(white2, k * (TW / 2 + 0.07), y0, 0.14, Ht, 0.06);
        for (let i = 0; i < n; i++) { const u = -TW / 2 + w / 2 + i * (w + 0.12); B(white2, u, y0 + h / 2 - 0.025, w, 0.05, 0.035); if (i) B(white2, u - w / 2 - 0.06, y0, 0.12, Ht, 0.05); }
        if (tr) B(white2, 0, y0 + h, TW, 0.08, 0.05); };
      const AX = -1.24, AZ = -11.55, AR = 5.47, NF = 11, DA = Math.PI / NF, SY = fl + 0.95;
      for (let k = 0; k < NF; k += 2) { const am = -Math.PI / 2 + (k + 0.5) * DA; owin(AX + AR * Math.sin(am), AZ - AR * Math.cos(am), Math.sin(am), -Math.cos(am), 0.84, SY, 1.85); }
      owin(4.21, -10.55, 1, 0, 0.9, SY, 1.85); owin(-W / 2 - 0.04, -10.95, -1, 0, 0.9, SY, 1.85);
      for (const z of [-6.2, -3.0]) owin(9.25, z, 1, 0, 0.7, fl + 0.95, 1.75, { tr: 0.5, n: 2 }); owin(9.25, 2.4, 1, 0, 0.7, fl + 1.0, 1.5, { n: 3 });
      for (const z of [-5.5, -1.0]) owin(W / 2 + 0.01, z, 1, 0, 0.75, 5.0, 1.35, { n: 2 }); for (const z of [16.0, 19.0, 22.0]) owin(W / 2 + 0.01, z, 1, 0, 0.8, 5.0, 1.45, { n: 1 });
      // white trim: the front range's frieze along its front and round its east end; corner boards; the two-storey mass's frieze over its front
      op(white2, 9.28, 3.9, -2.2, 0.06, 0.3, 15.2); op(white2, 7.95, 3.9, -9.78, 2.7, 0.3, 0.06); for (const z of [-9.72, 5.32]) op(white2, 9.22, -0.2, z, 0.16, 4.1, 0.16); op(white2, 6.62, -0.2, -9.72, 0.16, 4.1, 0.16);
      op(white2, W / 2 + 0.03, 7.88, -0.95, 0.06, 0.32, 16.0); for (const z of [-8.92, 7.02]) op(white2, W / 2, 4.2, z, 0.16, 4.0, 0.16); }
    // the reading room's bay: a low half cone of roof over its half circle; white trim at the eaves
    if (S.bay) { const R0 = S.bay.w / 2 + 0.3, h = 1.5, zc = -(D / 2 + (S.bay.s || 0) + 0.25), cone = new THREE.Mesh(new THREE.ConeGeometry(R0, h, 24, 1, true, Math.PI / 2, Math.PI), roofN); cone.material.side = THREE.DoubleSide;
      cone.position.set(-S.bay.at * 0 + (S.bay.at || 0) * 0, E + h / 2, zc); cone.position.x = S.bay.at || 0; L.add(cone);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(R0 - 0.3, R0 - 0.3, 0.3, 24, 1, true, Math.PI / 2, Math.PI), white2); band.material.side = THREE.DoubleSide; band.position.set(S.bay.at || 0, E - 0.3, zc); L.add(band); }
    outside.push(OUT); S._outside = outside;
  } else {
  put(white, x0 + out * 0.06, fl - 0.05, dr.at, 0.12, dr.h + 0.35, dr.w + 0.4);
    put(door, x0 + out * 0.13, fl, dr.at, 0.06, dr.h, dr.w);
    put(mat([36, 44, 52]), x0 + out * 0.17, fl + dr.h * 0.45, dr.at - dr.w / 4, 0.02, dr.h * 0.45, dr.w * 0.36); put(mat([36, 44, 52]), x0 + out * 0.17, fl + dr.h * 0.45, dr.at + dr.w / 4, 0.02, dr.h * 0.45, dr.w * 0.36);   // (their glass)
    { const s = new THREE.Shape(); s.moveTo(-(dr.w / 2 + 0.6), 0); s.lineTo(dr.w / 2 + 0.6, 0); s.lineTo(0, 0.9); s.lineTo(-(dr.w / 2 + 0.6), 0);
    const pd = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: false }); pd.rotateY(out > 0 ? Math.PI / 2 : -Math.PI / 2); pd.translate(x0, fl + dr.h + 0.35, dr.at); L.add(new THREE.Mesh(pd, roofM));
    for (const k of [-1, 1]) put(white, x0 + out * 1.15, -0.3, dr.at + k * (dr.w / 2 + 0.45), 0.16, fl + dr.h + 0.65, 0.16); }   // (its posts)
    put(granite, x0 + out * 0.9, -0.4, dr.at, 1.6, fl + 0.4 - 0.02, dr.w + 1.6);   // the step, up to the floor
  }
  // its room, inside (interior3d.js), hidden till you're in
  const I = S.style === 'somes' ? buildSomes({ W, D, floor: fl, ceil: ce, door: dr }) : S.style === 'bernard' ? buildBernard({ W, D, floor: fl }) : S.style === 'neh' ? buildNEH({ W, D, floor: fl, ceil: ce, door: dr }) : buildInterior({ W, D, floor: fl, ceil: ce, doors: [{ side: dr.side, at: dr.at, w: dr.w, h: dr.h }], style: S.style || 'neh', bay: S.bay || null, ridge: S.ridge ?? null, part: S.part ?? null, hip: S.hip ?? null,
    windows: (S.wins || []).map(o => ({ side: o.side, at: o.at, w: o.w || 1.1, h: o.h || 1.9, y0: fl + (o.y0 ?? 0.8) })), seed: 5 });
  I.group.visible = false; L.add(I.group);
  const name = b.n || 'the library', i = INTERIORS.findIndex(e => (e.key || e.name) === name);
  const e = { name, label: S.label || 'the reading room', panes: [], frame: L, inside: I.group, room: I.room, area: I.area, blocks: I.blocks, floor: I.floor, wins: I.wins, book: I.book, door: { x: x0, z: dr.at, w: dr.w, out }, start: S.start || null };   // (v1309, asked: start: where Go inside stands you, if not just inside the door)
  if (i >= 0) INTERIORS[i] = e; else INTERIORS.push(e);
  if (S._outside) { e.panes.push(...S._outside); delete S._outside; }
  // (v1313) Northeast Harbor's upstairs: its own room to walk, a floor up, reached by the stair (bay3d.js goStair)
  if (I.up) { e.stairs = I.stairs; const U = I.up, ug = new THREE.Group(); ug.visible = false; L.add(ug);
    const eu = { name, key: 'neh-up', label: 'upstairs: the Garden Room', panes: e.panes, frame: L, inside: ug, room: U.room, area: U.area, blocks: U.blocks, floor: U.floor, wins: U.wins, door: e.door, inner: true, upper: true, stairs: U.stairs };
    const ju = INTERIORS.findIndex(x => x.key === eu.key); if (ju >= 0) INTERIORS[ju] = eu; else INTERIORS.push(eu); }
  // (v1308, the user's blueprint) Rockland: the 2001 hall west of the 1903 building, in at the main entrance's doors on its
  // own (🚪 Go out of it to the plaza), through the old building's arched back door to the vaulted hall: the two ways meet
  if (S.style === 'rockland') { const key = 'rockland-atrium', A = buildRocklandAtrium({ x0: -W / 2, zc: dr.at, floor: I.floor }); A.group.visible = false; L.add(A.group);
    const ea = { name, key, label: 'the main hall and its desk', panes: [], frame: L, inside: A.group, room: A.room, area: A.area, blocks: A.blocks, floor: A.floor, wins: A.wins, door: A.door, links: [{ ...A.link, to: name }] };
    const j = INTERIORS.findIndex(x => x.key === key); if (j >= 0) INTERIORS[j] = ea; else INTERIORS.push(ea);
    e.links = [{ x: -W / 2 + 0.17, z: dr.at, w: 2.0, out: -1, to: key }]; }
  // (v1293) Southwest Harbor: the 2001 wing's front-desk hall (interior3d.js buildWingRoom), in at its own glass doors on
  // Village Green Way; the reading room's way through on its west wall and the hall's at its east end lead each to the
  // other (bay3d.js goThrough), the corridor between them walked in a blink
  if (S._wingG) { const { G, sgn, H } = S._wingG; delete S._wingG; const sc = 12.7, key = 'swh-wing';
    const R = buildWingRoom({ ws: sgn, xi: H - 0.3, floor: I.floor, ceil: I.floor + 2.65 }), Wf = new THREE.Group(); Wf.position.set(0, 0, -sc); G.add(Wf); R.group.visible = false; Wf.add(R.group);
    const e2 = { name, key, label: 'the front desk', panes: [], frame: Wf, inside: R.group, room: R.room, blocks: R.blocks, floor: R.floor, wins: R.wins, door: R.door, links: [{ ...R.link, to: 'swh-children' }] };
    const j = INTERIORS.findIndex(x => x.key === key); if (j >= 0) INTERIORS[j] = e2; else INTERIORS.push(e2);
    // (v1294) the corridor between, in the shingled gable west of the reading room, its stacks either side; out of it by
    // the reading room's front door (🚪 Go out)
    const C = buildCorridor({ x0: e.room.x0 - 0.45, zc: 1.2, floor: I.floor }); C.group.visible = false; L.add(C.group);
    const ec = { name, key: 'swh-corridor', label: 'the corridor and its stacks', panes: [], frame: L, inside: C.group, room: C.room, area: C.area, blocks: C.blocks, floor: C.floor, wins: [], door: e.door, inner: true,
      links: [{ ...C.links[0], to: name }, { ...C.links[1], to: 'swh-children' }] };
    const jc = INTERIORS.findIndex(x => x.key === ec.key); if (jc >= 0) INTERIORS[jc] = ec; else INTERIORS.push(ec);
    // (v1295) the children's room between the corridor's end and the hall, in the wing's cross gable: its openings put where
    // the corridor's and the hall's are, so the three rooms join and you see from one into the next
    g.updateMatrixWorld(true); const inG = (F, x, z) => { const v = G.worldToLocal(F.localToWorld(new THREE.Vector3(x, 0, z))); return { w: sgn * v.x, s: -v.z }; };
    const cE = inG(L, C.links[1].x, C.links[1].z), cW = inG(Wf, R.link.x, R.link.z);
    const K = buildChildren({ ws: sgn, floor: I.floor, ceil: I.floor + 2.75, wE: cE.w, sE: cE.s, wW: cW.w, sW: cW.s }); K.group.visible = false; G.add(K.group);
    const ek = { name, key: 'swh-children', label: "the children's room", panes: [], frame: G, inside: K.group, room: K.room, area: K.area, blocks: K.blocks, floor: K.floor, wins: K.wins, door: { ...R.door, z: R.door.z - sc }, inner: true,
      links: [{ ...K.links[0], to: 'swh-corridor' }, { ...K.links[1], to: key }] };
    { const k2 = INTERIORS.findIndex(x => x.key === ek.key); if (k2 >= 0) INTERIORS[k2] = ek; else INTERIORS.push(ek); }
    e.links = [{ x: e.room.x0 - 0.45, z: 1.2, w: 1.6, out: -1, to: 'swh-corridor' }];
    g.userData.wingBody = ms => { for (const E of [e2, ec, ek]) E.panes.push(...ms); for (const m of ms) m.visible = !e2.inside.visible && !ec.inside.visible && !ek.inside.visible; }; }   // (its lidar blocks, terrain3d.js b.wb: out of the hall's way while you're in it)   // (v1276: its windows from outside, out of the way of the view out)
  g.userData.ownBody = meshes => { e.panes.push(...meshes); for (const m of meshes) m.visible = !e.inside.visible; };
  if (!g.userData.wingBody) g.userData.wingBody = ms => { e.panes.push(...ms); for (const m of ms) m.visible = !e.inside.visible; };   // (v1297, b.wb: any library's other blocks, Bernard's addition and children's wing: out of the way while you're in)
  return g;
}

// (v1332) London's, each in its own file, fetched when its town is built (so a boater's Maine bay never loads them)
const LATER = { buckingham: () => import('./buckingham3d.js'), britishmuseum: () => import('./britishmuseum3d.js') };
function buildLater(b, wx, wz) {
  const g = new THREE.Group(); g.name = b.n || b.lm;
  LATER[b.lm]().then(m => { for (const [x, z, r] of m.clearings?.(b, wx, wz) || []) clear(x, z, r); (m.fill || m.fillPalace)(g, b, wx, wz); g.updateMatrixWorld(true); globalThis.__landmarkIn?.(); }).catch(e => console.warn('[landmark]', b.lm, e));
  return g;
}
const BUILDERS = { buckingham: buildLater, britishmuseum: buildLater, by: () => new THREE.Group(), met: buildMet, steeple: buildSteeple, lighthouse: buildLighthouse, stonetower: buildStoneTower, falls: buildFalls, library: buildLibrary, libroom: buildLibroom, amphitheatre: buildAmphitheatre };
export function buildLandmark(b, wx, wz) { const f = BUILDERS[b.lm]; return f ? f(b, wx, wz) : null; }
