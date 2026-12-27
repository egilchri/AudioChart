// Portsmouth's landmarks, modelled by hand: North Church over Market Square (Towle & Foster, 1854-55) and St John's over
// the river (1807). Where they stand, which way they face, their towers' widths and their roofs' heights are the lidar's
// (USGS NH Coastal, 2019; it stops at 36 m on North Church, so the spire above that is from its published height, 175 ft);
// their doors, windows and stages follow photographs (Wikimedia Commons: Tony Hisgett, Captain-tucker, Doug Kerr). Sizes
// of the small parts are read off those photographs, not measured. Each stands in its own frame, metres: x to its front,
// the tower's middle at 0, z across, y up from its ground (www/data/landmarks/portsmouth.json: where, and which way).
import * as THREE from 'three';
import { kit, rect, grow } from './landmarkkit3d.js';
const WHITE = 0xf1efe8, SHADE = 0xdcd9d0, DARK = 0x2b2e31, GLASS = 0x46525c, BRICK = 0xa57a6c, SLATE = 0x4a4d50, RED = 0x7c1c1e, GOLD = 0xc9a23a, STONE = 0x9b958a;
const sq = w => rect(-w / 2, w / 2, -w / 2, w / 2), oct = w => { const h = w / 2, c = h * 0.45; return [[-h, -h + c], [-h + c, -h], [h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c]]; };
// the four faces of a square stage, w across
const faces = (K, w, f) => { const h = w / 2; for (const [a, b, o] of [[[h, -h], [h, h], [1, 0]], [[h, h], [-h, h], [0, 1]], [[-h, h], [-h, -h], [-1, 0]], [[-h, -h], [h, -h], [0, -1]]]) f(K.wall(a, b, o)); };
const cornice = (K, P, y, e, h, col) => { K.prism(grow(P, e * 0.45), y, y + h * 0.4, col, col); K.prism(grow(P, e), y + h * 0.4, y + h, col, col); };

function body(K, { x0, x1, hw, eave, ridge, brick, trim, back }) {   // the church itself: brick walls, a gable roof, its raking cornice
  K.prism(rect(x0, x1, -hw, hw), -6, eave, brick, brick);
  for (const x of [x0, x1]) K.tri('plain', [x, eave, -hw], [x, eave, hw], [x, ridge - 0.25, 0], brick, [x === x1 ? 1 : -1, 0, 0]);
  for (const s of [-1, 1]) K.quad('plain', [x0 - 0.5, eave + 0.1, s * (hw + 0.6)], [x1 + 0.7, eave + 0.1, s * (hw + 0.6)], [x1 + 0.7, ridge + 0.25, 0], [x0 - 0.5, ridge + 0.25, 0], SLATE, [0, 1, s * 0.5]);
  for (const s of [-1, 1]) {
    K.prism(rect(x0 - 0.3, x1 + 0.5, s > 0 ? hw : -hw - 0.55, s > 0 ? hw + 0.55 : -hw), eave - 0.75, eave + 0.05, trim, trim);
    K.quad('plain', [x1 + 0.72, eave - 0.45, s * (hw + 0.6)], [x1 + 0.72, eave + 0.2, s * (hw + 0.6)], [x1 + 0.72, ridge + 0.3, 0], [x1 + 0.72, ridge - 0.4, 0], trim, [1, 0, 0]);
  }
  K.prism(rect(x1, x1 + 0.45, -hw, hw), eave - 0.5, eave, trim, trim);
}

export function northChurch() {
  const K = Object.assign(kit(), { hands: [] }), X0 = -23.2, X1 = 4.6, HW = 10.4, EAVE = 11.6, RIDGE = 17.2;
  body(K, { x0: X0, x1: X1, hw: HW, eave: EAVE, ridge: RIDGE, brick: BRICK, trim: WHITE });
  for (const s of [-1, 1]) { const F = K.wall([X0, s * HW], [X1, s * HW], [0, s]); for (let i = 0; i < 6; i++) { const u = 2.6 + i * 4.5; F.frame(u, 1.7, 4.2, 8.6, WHITE, GLASS, true, 0.28); } K.prism(rect(X0, X1, s > 0 ? HW : -HW - 0.15, s > 0 ? HW + 0.15 : -HW), 0, 1.1, STONE, STONE); }
  const F = K.wall([X1, -HW], [X1, HW], [1, 0]);   // its front: three windows together over the middle door, a pair over each side door
  for (const [u, w, y1] of [[HW, 1.5, 9.4], [HW - 2.2, 1.35, 8.9], [HW + 2.2, 1.35, 8.9], [3.0, 1.1, 8.4], [4.6, 1.1, 8.4], [2 * HW - 3.0, 1.1, 8.4], [2 * HW - 4.6, 1.1, 8.4]]) F.frame(u, w, 5.6, y1, WHITE, GLASS, true, 0.24);
  for (const u of [HW, 3.8, 2 * HW - 3.8]) { F.pane(u, 3.2, 0.2, 4.1, WHITE, 'plain', 0.14); F.pane(u, 1.9, 0.3, 3.4, RED, 'plain', 0.22); F.pane(u, 0.06, 0.3, 3.4, 0x4c1012, 'plain', 0.25);
    K.prism(rect(X1, X1 + 0.7, u - HW - 1.9, u - HW + 1.9), 4.0, 4.4, WHITE, WHITE); K.tri('plain', [X1 + 0.55, 4.4, u - HW - 1.9], [X1 + 0.55, 4.4, u - HW + 1.9], [X1 + 0.55, 5.2, u - HW], WHITE, [1, 0, 0]); K.prism(rect(X1, X1 + 1.3, u - HW - 1.6, u - HW + 1.6), -1, 0.25, STONE, STONE); }
  // the steeple, white wood from the roof up: a square tower with a tall arched recess to each face, its bracketed
  // cornice; the clock stage; the open belfry; a small stage with round lights; the spire, its gilt ball and vane
  const T = sq(7.4); K.prism(T, 11.5, 26, WHITE, WHITE);
  faces(K, 7.4, f => { f.pane(3.7, 3.7, 15.5, 22.4, SHADE, 'plain', 0.05, true); f.pane(3.7, 2.9, 15.5, 22.3, WHITE, 'plain', 0.08, true); f.pane(3.7, 0.75, 17.2, 21.6, DARK, 'plain', 0.12, true); for (const u of [0.45, 6.95]) f.pane(u, 0.8, 15.5, 25.4, SHADE, 'plain', 0.06); });
  K.prism(grow(T, 0.25), 14.4, 15.2, WHITE, WHITE); cornice(K, T, 25.4, 0.95, 1.1, WHITE);
  for (let k = 0; k < 4; k++) for (const u of [-2.6, 0, 2.6]) { const a = k * Math.PI / 2, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); K.box(c * 4.0 - s * u, s * 4.0 + c * u, 24.4, 25.6, 0.28, 0.28, SHADE); }   // (its brackets)
  const C = sq(5.7); K.prism(C, 26.4, 31.2, WHITE, WHITE); cornice(K, C, 30.9, 0.7, 0.8, WHITE);
  faces(K, 5.7, f => { const o = 2.85, y = 28.9, R = (r, col, k, e) => { for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, b = a + Math.PI / 10; K.tri(k, f.P(o, y, e), f.P(o + Math.cos(a) * r, y + Math.sin(a) * r, e), f.P(o + Math.cos(b) * r, y + Math.sin(b) * r, e), col, f.P(0, 0, 1).map((v, j) => v - f.P(0, 0, 0)[j])); } };
    R(1.6, SHADE, 'plain', 0.08); R(1.35, 0x26384a, 'clock', 0.13); R(0.72, 0x30475c, 'clock', 0.15);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a), w = 0.06; K.quad('clock', f.P(o + c * 0.92 - s * w, y + s * 0.92 + c * w, 0.17), f.P(o + c * 0.92 + s * w, y + s * 0.92 - c * w, 0.17), f.P(o + c * 1.22 + s * w, y + s * 1.22 - c * w, 0.17), f.P(o + c * 1.22 - s * w, y + s * 1.22 + c * w, 0.17), GOLD, f.P(0, 0, 1).map((v, j) => v - f.P(0, 0, 0)[j])); }
    const p = f.P(o, y, 0.2), n = f.P(o, y, 1.2); K.hands.push([p, Math.atan2(n[0] - p[0], n[2] - p[2])]); });
  for (const [x, z] of sq(5.7)) K.box(x * 1.1, z * 1.1, 26.4, 27.7, 0.4, 0.4, WHITE);
  const B = oct(4.6); K.prism(B, 31.6, 32.7, WHITE, WHITE); K.prism(oct(2.4), 32.7, 36.4, DARK, DARK);   // the belfry, open between its eight posts
  for (const [x, z] of B) K.box(x * 0.93, z * 0.93, 32.7, 36.4, 0.33, 0.33, WHITE); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); K.box(c * 2.05, s * 2.05, 32.7, 33.3, 0.14 + Math.abs(s) * 0.9, 0.14 + Math.abs(c) * 0.9, WHITE); }
  K.prism(B, 35.8, 36.8, WHITE, WHITE); cornice(K, B, 36.6, 0.65, 0.8, WHITE);
  const S = oct(3.5); K.prism(S, 37.4, 40.2, WHITE, WHITE); cornice(K, S, 40, 0.45, 0.55, WHITE); faces(K, 3.5, f => f.pane(1.75, 0.8, 38.6, 39.1, DARK, 'plain', 0.06, true));
  K.turn('plain', 0, 0, [[1.75, 40.5], [1.35, 41.3], [0.16, 51.4]], 8, WHITE); K.turn('gold', 0, 0, [[0.05, 51.2], [0.34, 51.6], [0.34, 51.9], [0.05, 52.2]], 10, GOLD); K.rod([0, 52, 0], [0, 53.4, 0], 0.05, 0.04, GOLD, 5, 'gold'); K.box(0, 0, 52.7, 52.95, 0.8, 0.04, GOLD, GOLD, 0.6);
  return K;
}

export function stJohns() {
  const K = Object.assign(kit(), { hands: [] }), X0 = -28, X1 = 3.1, HW = 9.3, EAVE = 10.9, RIDGE = 14.3, BR = 0xb08474, CREAM = 0xe6dcb0;
  body(K, { x0: X0, x1: X1, hw: HW, eave: EAVE, ridge: RIDGE, brick: BR, trim: CREAM });
  for (const s of [-1, 1]) { const F = K.wall([X0, s * HW], [X1, s * HW], [0, s]); for (let i = 0; i < 6; i++) F.frame(3 + i * 4.9, 1.6, 4.6, 7.9, CREAM, GLASS, true, 0.16); }
  const F = K.wall([X1, -HW], [X1, HW], [1, 0]);   // its front: three red doors in white toothed stone, an arched window over each, a fan light in the gable
  for (const u of [3.4, HW, 2 * HW - 3.4]) { F.pane(u, 1.7, 0.4, 3.7, RED, 'plain', 0.16); F.pane(u, 0.06, 0.4, 3.7, 0x4c1012, 'plain', 0.2);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) F.pane(u + s * (1.05 + (i % 2) * 0.12), 0.45 + (i % 2) * 0.24, 0.4 + i * 0.4, 0.4 + (i + 1) * 0.4 - 0.05, WHITE, 'plain', 0.12); F.pane(u, 2.7, 3.7, 4.2, WHITE, 'plain', 0.13); F.pane(u, 0.6, 3.7, 4.6, WHITE, 'plain', 0.17);
    F.frame(u, 1.6, 5.8, 8.8, CREAM, GLASS, true, 0.16); }
  F.pane(HW, 2.7, 11.3, 11.4, CREAM, 'plain', 0.12, true); F.pane(HW, 2.3, 11.4, 11.45, GLASS, 'window', 0.16, true);
  for (let i = 0; i < 3; i++) K.prism(rect(X1, X1 + 1.8 - i * 0.5, -HW + 0.6, HW - 0.6), -2, 0.1 + i * 0.14, STONE, 0xb0aa9e);
  // the tower: brick, a pair of arched louvres to each face, a cream cornice; an eight-sided lantern; the dome and its vane
  const T = sq(6.1); K.prism(T, 10.5, 19.6, BR, BR); faces(K, 6.1, f => { for (const u of [1.85, 4.25]) { f.pane(u, 1.35, 15.4, 17.6, 0x94695a, 'plain', 0.04, true); f.pane(u, 1.15, 15.4, 17.6, DARK, 'plain', 0.08, true); } }); cornice(K, T, 19.2, 0.55, 0.8, CREAM);
  const L = oct(4.7); K.prism(L, 19.9, 25.1, CREAM, CREAM); faces(K, 4.7, f => { f.pane(2.35, 1.5, 21.2, 23.6, WHITE, 'plain', 0.05, true); f.pane(2.35, 1.3, 21.2, 23.6, GLASS, 'window', 0.09, true); });
  L.forEach((a, i) => { if (i % 2) return; const b = L[i + 1], o = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], f = K.wall(a, b, o); f.pane(f.L / 2, 0.8, 21.2, 23.6, GLASS, 'window', 0.09, true); });
  cornice(K, L, 24.9, 0.45, 0.6, CREAM); K.turn('plain', 0, 0, [[2.35, 25.5], [2.2, 26.2], [1.7, 26.9], [0.9, 27.4], [0.2, 27.6]], 16, 0x6f8f80);
  K.turn('gold', 0, 0, [[0.05, 27.5], [0.28, 27.9], [0.05, 28.3]], 8, GOLD); K.rod([0, 28.2, 0], [0, 29.6, 0], 0.05, 0.04, GOLD, 5, 'gold'); K.box(0, 0, 29, 29.2, 0.6, 0.04, GOLD, GOLD, 0.4);
  return K;
}

export function makeLandmarks({ wx, wz, data, clock = () => 0, houses = null }) {
  const group = new THREE.Group(); group.name = "Portsmouth's landmarks"; const mats = [], turning = []; let dark = 0, shown = -1;
  const M = (day, night, glow) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xffffff }); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;'); }; m.userData = { day, night, glow: new THREE.Color(glow) }; mats.push(m); return m; };
  const P = { plain: M(0.08, 0.36, 0xffe8c8), window: M(0, 5, 0xffc77a), clock: M(0.1, 1.3, 0xfff0d0), gold: M(0.3, 1, 0xffe6a8) }, white = new THREE.Color(1, 1, 1);
  const light = () => { for (const m of mats) { const { day, night, glow } = m.userData; m.emissive.copy(white).lerp(glow, dark); m.emissiveIntensity = day + (night - day) * dark; } };
  const hands = ([p, ry]) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.y = ry; turning.push([[0.75, 0.13], [1.15, 0.09]].map(([l, w], i) => { const K = kit(), z = i * 0.03; K.quad('clock', [-w / 2, -0.2, z], [w / 2, -0.2, z], [w * 0.3, l, z], [-w * 0.3, l, z], GOLD, [0, 0, 1]); const m = K.meshes(P)[0]; g.add(m); return m; })); return g; };
  if (houses) group.add(houses.group);   // (Lincoln Avenue's: portsmouthhouses3d.js)
  const MAKE = { northchurch: northChurch, stjohns: stJohns };
  const list = data.map(o => { const g = new THREE.Group(), a = o.faces * Math.PI / 180; g.position.set(wx(o.lon), o.g, wz(o.lat)); g.rotation.y = Math.PI / 2 - a; g.visible = false; group.add(g); return { ...o, grp: g }; });   // (faces: the compass bearing of its front)
  return { group, labels: list.map(o => ({ text: o.name, x: o.grp.position.x, y: o.g + o.y, z: o.grp.position.z, far: 1600 })),
    night(k) { dark = Math.min(1, Math.max(0, k)); light(); houses?.night(k); },
    update(cam) { houses?.update(cam);   // each built when first within reach, one to a frame
      let one = false; for (const o of list) { const near = Math.hypot(o.grp.position.x - cam.x, cam.y, o.grp.position.z - cam.z) < 30000; if (near && !o.built && !one) { one = o.built = true; const K = MAKE[o.id](); o.grp.add(...K.meshes(P), ...K.hands.map(hands)); shown = -1; light(); } o.grp.visible = near && !!o.built; }
      const t = clock(); if (turning.length && Math.abs(t - shown) > 0.2) { shown = t; for (const [h, m] of turning) { h.rotation.z = -(t / 720) * Math.PI * 2; m.rotation.z = -(t / 60) * Math.PI * 2; } }
    } };
}
