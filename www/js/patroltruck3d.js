// The Quality Patrol's truck, for the road (2026-12-30, asked: "I need a road-based Quality Patrol vehicle ... something rugged and outdoorsy
// looking. Maybe jeep-like"): a boxy little four-wheel-drive of nobody's make, pine green under a cream hard top, with the patrol's orange
// chequers down its sides, the compass logo on its spare wheel, its doors and its bonnet, big knobbly tyres, a snorkel, and a kayak on the roof
// rack. It drives a loop of real streets (data/drive/<region>.json, design/drive/build_drive.py) in its own lane, for a region that says
// `drive` (regions3d.js), among a few cars that keep their distance. To bay3d.js it's one more of its birds, as the drone is (drone3d.js).
import * as THREE from 'three';
import { makeFleet, pickVehicle, LEN } from './vehicles3d.js';
const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), SPEEDS = [0.6, 1, 1.35, 1.7], BASE = 1.27, WHEEL = 0.43;   // (times each street's own pace; half its wheelbase)

function rbox(w, h, d, r = 0.04) {   // a box with its edges rounded
  const x = w / 2 - r, y = h / 2 - r, c = Math.min(r, 0.12), s = new THREE.Shape(); s.moveTo(-x, -y - c); s.lineTo(x, -y - c); s.quadraticCurveTo(x + c, -y - c, x + c, -y); s.lineTo(x + c, y); s.quadraticCurveTo(x + c, y + c, x, y + c); s.lineTo(-x, y + c); s.quadraticCurveTo(-x - c, y + c, -x - c, y); s.lineTo(-x - c, -y); s.quadraticCurveTo(-x - c, -y - c, -x, -y - c);
  const b = Math.min(r * 0.6, d / 4), g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -d / 2 + b); return g;
}
export function truckModel() {
  const g = new THREE.Group(), lit = [], lamps = [];
  const mat = (color, map = null, extra = {}) => { const m = new THREE.MeshLambertMaterial({ color, map, emissive: map ? 0xffffff : color, emissiveMap: map, emissiveIntensity: 0, ...extra }); lit.push(m); return m; };
  const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const green = mat(0x4a8267), deep = mat(0x37664f), cream = mat(0xf1ead8), orange = mat(0xf0641e), black = new THREE.MeshLambertMaterial({ color: 0x1d2023 }), steel = new THREE.MeshLambertMaterial({ color: 0x3a4046 }), tyre = new THREE.MeshLambertMaterial({ color: 0x17181a }), seatM = new THREE.MeshLambertMaterial({ color: 0x6b5a45 });
  const glass = new THREE.MeshLambertMaterial({ color: 0x3b4d56, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
  const lampM = (c, on) => { const m = new THREE.MeshLambertMaterial({ color: c, emissive: on, emissiveIntensity: 0.35 }); lamps.push(m); return m; }, head = lampM(0xfff6df, 0xffe9b8), tail = lampM(0xb3201c, 0xff2a20), amber = lampM(0xf09a2c, 0xff8a1a);
  const icon = new THREE.TextureLoader().load('./icons/icon-512.png'); icon.colorSpace = THREE.SRGBColorSpace; icon.anisotropy = 8; const logo = mat(0xffffff, icon);
  const add = (geo, m, x = 0, y = 0, z = 0, to = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };
  const body = new THREE.Group(); g.add(body); const on = (geo, m, x, y, z) => add(geo, m, x, y, z, body);
  // the tub, the bonnet between flat black wings, the frame under them
  on(rbox(1.72, 0.62, 2.72, 0.07), green, 0, 0.92, 0.62); on(rbox(1.4, 0.5, 1.36, 0.08), green, 0, 0.98, -1.32); on(rbox(1.34, 0.06, 1.24, 0.03), deep, 0, 1.235, -1.32); on(rbox(1.0, 0.2, 3.7, 0.04), black, 0, 0.55, 0);
  for (const s of [-1, 1]) {
    on(rbox(0.36, 0.07, 1.22, 0.03), black, s * 0.84, 1.0, -1.3); const f = on(rbox(0.36, 0.06, 0.4, 0.025), black, s * 0.84, 0.86, -0.56); f.rotation.x = 0.95; const f2 = on(rbox(0.36, 0.06, 0.3, 0.025), black, s * 0.84, 0.89, -2.0); f2.rotation.x = -0.9;   // (front wings)
    on(rbox(0.2, 0.07, 1.12, 0.03), black, s * 0.93, 1.02, BASE); for (const e of [-1, 1]) { const q = on(rbox(0.2, 0.06, 0.34, 0.025), black, s * 0.93, 0.88, BASE + e * 0.66); q.rotation.x = -e * 0.95; }   // (rear)
    on(rbox(0.15, 0.06, 1.3, 0.03), steel, s * 0.94, 0.5, 0.02); on(new THREE.SphereGeometry(0.045, 10, 8), amber, s * 0.86, 1.06, -1.82);   // (side steps; the lamps on its wings)
    on(new THREE.BoxGeometry(0.016, 0.02, 0.5), black, s * 0.7, 1.13, -1.3); on(new THREE.BoxGeometry(0.03, 0.05, 0.14), steel, s * 0.71, 1.1, -0.86);   // (bonnet vents and catches)
  }
  // its face: a cream panel with level slots, round lamps, a steel bumper with a winch, orange hooks
  on(rbox(1.42, 0.52, 0.08, 0.04), cream, 0, 0.98, -2.0); for (let i = 0; i < 4; i++) on(rbox(0.62, 0.045, 0.03, 0.012), black, 0, 0.84 + i * 0.09, -2.045);
  for (const s of [-1, 1]) { on(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 28).rotateX(Math.PI / 2), steel, s * 0.515, 1.03, -2.04); on(new THREE.SphereGeometry(0.128, 20, 12, 0, 6.3, 0, 1.57).rotateX(-Math.PI / 2).scale(1, 1, 0.4), head, s * 0.515, 1.03, -2.068); on(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 14).rotateX(Math.PI / 2), amber, s * 0.515, 0.82, -2.05); }
  on(rbox(1.82, 0.19, 0.2, 0.04), steel, 0, 0.62, -2.17); on(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 14).rotateZ(Math.PI / 2), black, 0, 0.77, -2.17); on(rbox(0.3, 0.11, 0.05, 0.02), black, 0, 0.62, -2.29);
  for (const s of [-1, 1]) on(new THREE.TorusGeometry(0.055, 0.018, 8, 14, 4.6), orange, s * 0.5, 0.6, -2.3).rotation.y = Math.PI / 2; for (const s of [-1, 1]) on(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8), orange, s * 0.8, 0.735, -2.17);
  on(new THREE.CircleGeometry(0.27, 40).rotateX(-Math.PI / 2), logo, 0, 1.272, -1.42).rotation.y = 0;
  // glass, posts and the hard top
  const y0 = 1.23, y1 = 1.86, zF = -0.62, rake = 0.17; const post = (x, z, lean = 0, w = 0.075) => { const p = on(rbox(w, y1 - y0 + 0.02, w, 0.02), green, x, (y0 + y1) / 2, z); p.rotation.x = lean; return p; };
  for (const s of [-1, 1]) { post(s * 0.79, zF + 0.055, rake); post(s * 0.8, 0.5); post(s * 0.8, 1.25); post(s * 0.8, 1.92); on(rbox(0.05, 0.06, 2.6, 0.02), green, s * 0.8, y1 - 0.02, 0.68);
    for (const [a, b] of [[-0.45, 0.46], [0.54, 1.21], [1.29, 1.88]]) on(new THREE.PlaneGeometry(b - a, y1 - y0 - 0.05).rotateY(Math.PI / 2), glass, s * 0.805, (y0 + y1) / 2, (a + b) / 2); }
  on(rbox(1.62, 0.07, 0.07, 0.02), green, 0, y1 - 0.03, zF + 0.11); on(rbox(1.62, 0.06, 0.09, 0.02), green, 0, y0 + 0.02, zF);
  const screen = on(new THREE.PlaneGeometry(1.52, 0.6), glass, 0, (y0 + y1) / 2, zF + 0.055); screen.rotation.x = rake; const back = on(new THREE.PlaneGeometry(1.5, 0.55), glass, 0, (y0 + y1) / 2, 1.95);
  for (const s of [-0.38, 0.38]) { const w = on(new THREE.BoxGeometry(0.42, 0.012, 0.012), black, s, y0 + 0.09, zF - 0.015); w.rotation.z = 0.12; }
  on(rbox(1.72, 0.1, 2.72, 0.045), cream, 0, y1 + 0.05, 0.64);
  // its sides: the chequers, the doors with the logo, its name
  const cheq = mat(0xffffff, paint(640, 32, x => { x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, 640, 32); x.fillStyle = '#f0641e'; for (let i = 0; i < 40; i++) x.fillRect(i * 16, i % 2 * 16, 16, 16); }));
  const name = mat(0xffffff, paint(1024, 128, x => { x.fillStyle = '#f1ead8'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#24402f'; x.font = '800 92px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('QUALITY PATROL', 512, 68, 980); }));
  for (const s of [-1, 1]) {
    on(new THREE.PlaneGeometry(2.6, 0.13), cheq, s * 0.866, 1.14, 0.64).rotation.y = s * Math.PI / 2; for (const z of [-0.5, 0.5, 1.25]) on(new THREE.BoxGeometry(0.012, 0.42, 0.014), deep, s * 0.86, 0.86, Math.min(z, 0.62));
    on(new THREE.CircleGeometry(0.17, 36), logo, s * 0.8685, 0.885, 0.14).rotation.y = s * Math.PI / 2; on(new THREE.BoxGeometry(0.03, 0.03, 0.12), black, s * 0.87, 1.04, 0.4);
    on(new THREE.PlaneGeometry(1.5, 0.19), name, s * 0.863, y1 + 0.05, 0.6).rotation.y = s * Math.PI / 2;
    const m = on(rbox(0.05, 0.2, 0.15, 0.03), black, s * 1.02, 1.36, -0.5); m.rotation.y = s * 0.1; on(new THREE.BoxGeometry(0.2, 0.025, 0.025), black, s * 0.92, 1.3, -0.48);
    on(rbox(0.13, 0.24, 0.05, 0.02), tail, s * 0.76, 0.98, 1.985); on(rbox(0.1, 0.06, 0.03, 0.01), new THREE.MeshLambertMaterial({ color: 0xe8e8e2 }), s * 0.76, 0.81, 1.99);
  }
  // behind: the spare with the compass for its cover, a fuel can, its plate, the bumper
  on(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 36).rotateX(Math.PI / 2), tyre, 0.12, 1.1, 2.12); on(new THREE.CylinderGeometry(0.375, 0.375, 0.02, 36).rotateX(Math.PI / 2), cream, 0.12, 1.1, 2.245); on(new THREE.CircleGeometry(0.35, 44), logo, 0.12, 1.1, 2.258);
  on(rbox(0.22, 0.42, 0.15, 0.03), orange, -0.53, 1.02, 2.07); on(new THREE.BoxGeometry(0.16, 0.025, 0.16), black, -0.53, 1.02, 2.075); on(rbox(1.8, 0.17, 0.16, 0.04), steel, 0, 0.6, 2.05);
  on(new THREE.PlaneGeometry(0.34, 0.17), mat(0xffffff, paint(256, 128, x => { x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#24402f'; x.lineWidth = 6; x.strokeRect(5, 5, 246, 118); x.fillStyle = '#24402f'; x.font = '800 66px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Q · P', 128, 68); })), -0.53, 0.76, 2.1);
  // on top: the rack, a lamp bar, two boxes and a kayak; the snorkel and the aerial with its flag
  const rail = (l, x, y, z, ax) => { const c = new THREE.CylinderGeometry(0.018, 0.018, l, 8); if (ax === 'z') c.rotateX(Math.PI / 2); else if (ax === 'x') c.rotateZ(Math.PI / 2); on(c, black, x, y, z); }, yr = y1 + 0.2;
  for (const s of [-1, 1]) { rail(2.4, s * 0.76, yr, 0.66, 'z'); rail(2.4, s * 0.76, yr + 0.11, 0.66, 'z'); for (const z of [-0.5, 0.1, 0.7, 1.3, 1.82]) rail(0.24, s * 0.76, yr + 0.0, z, 'y'); } for (const z of [-0.54, -0.1, 0.35, 0.8, 1.25, 1.86]) rail(1.52, 0, yr, z, 'x'); rail(1.52, 0, yr + 0.11, -0.54, 'x'); rail(1.52, 0, yr + 0.11, 1.86, 'x');
  on(rbox(1.1, 0.09, 0.08, 0.02), black, 0, yr + 0.05, -0.61); for (let i = -2; i <= 2; i++) on(rbox(0.17, 0.065, 0.02, 0.01), head, i * 0.205, yr + 0.05, -0.656);
  on(rbox(0.52, 0.27, 0.8, 0.04), deep, -0.42, yr + 0.15, 0.2); on(rbox(0.52, 0.25, 0.62, 0.04), seatM, -0.42, yr + 0.14, 1.12); for (const z of [0.0, 0.4, 0.98, 1.28]) on(new THREE.BoxGeometry(0.535, 0.29, 0.03), black, -0.42, yr + 0.145, z);
  const hull = new THREE.SphereGeometry(1, 20, 14); { const p = hull.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = Math.sqrt(Math.max(0, 1 - z * z)), t = k > 0.001 ? Math.pow(1 - Math.abs(z) ** 1.7, 0.75) / k : 1; p.setXYZ(i, p.getX(i) * t * 0.29, p.getY(i) * t * (p.getY(i) > 0 ? 0.12 : 0.17) + z * z * 0.06, z * 1.72); } hull.computeVertexNormals(); }
  on(hull, orange, 0.36, yr + 0.21, 0.55); const well = on(new THREE.SphereGeometry(0.2, 16, 8), black, 0.36, yr + 0.315, 0.7); well.scale.set(0.85, 0.16, 1.7);
  on(rbox(0.08, 0.95, 0.09, 0.02), black, 0.86, 1.5, zF + 0.03).rotation.x = rake; on(rbox(0.12, 0.16, 0.15, 0.03), black, 0.86, 2.02, zF + 0.1);
  const aerial = on(new THREE.CylinderGeometry(0.006, 0.011, 1.5, 6).translate(0, 0.75, 0), black, -0.82, 1.2, -0.72), flag = add(new THREE.PlaneGeometry(0.26, 0.15).translate(0, 0, 0).rotateY(Math.PI / 2), mat(0xf0641e, null, { side: THREE.DoubleSide }), 0, 1.4, 0.13, aerial);
  // inside: a dash, a wheel, seats, and somebody driving
  on(rbox(1.56, 0.17, 0.26, 0.05), new THREE.MeshLambertMaterial({ color: 0x34383b }), 0, 1.15, -0.43); on(rbox(1.5, 0.05, 0.05, 0.02), seatM, 0, 1.19, -0.29); on(rbox(1.56, 0.7, 0.06, 0.03), new THREE.MeshLambertMaterial({ color: 0x26292b }), 0, 0.72, -0.5); on(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 20).rotateX(Math.PI / 2), cream, -0.44, 1.15, -0.29); on(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 20).rotateX(Math.PI / 2), cream, -0.35, 1.15, -0.29); const helm = new THREE.Group(); helm.position.set(-0.4, 1.13, -0.15); helm.rotation.x = -0.42; body.add(helm);
  const rim = new THREE.Group(); helm.add(rim); add(new THREE.TorusGeometry(0.19, 0.016, 10, 30), black, 0, 0, 0, rim); for (const a of [0, 2.1, 4.2]) { const s = add(new THREE.BoxGeometry(0.02, 0.18, 0.012), steel, Math.sin(a) * 0.09, -Math.cos(a) * 0.09, 0, rim); s.rotation.z = a; }
  for (const x of [-0.4, 0.4]) { on(rbox(0.5, 0.14, 0.5, 0.05), seatM, x, 1.0, 0.24); const b = on(rbox(0.5, 0.62, 0.14, 0.05), seatM, x, 1.28, 0.52); b.rotation.x = 0.12; } on(rbox(1.4, 0.5, 0.14, 0.05), seatM, 0, 1.22, 1.25);
  const driver = new THREE.Group(); body.add(driver); { const skin = new THREE.MeshLambertMaterial({ color: 0xc99a78 }), shirt = new THREE.MeshLambertMaterial({ color: 0xb9a273 }), hat = new THREE.MeshLambertMaterial({ color: 0x7a6238 }), d = (geo, m, x, y, z) => add(geo, m, x, y, z, driver);
    d(rbox(0.4, 0.44, 0.24, 0.09), shirt, -0.4, 1.32, 0.33); d(new THREE.SphereGeometry(0.1, 16, 12).scale(0.92, 1.15, 1), skin, -0.4, 1.64, 0.29); d(new THREE.CylinderGeometry(0.17, 0.18, 0.018, 24), hat, -0.4, 1.7, 0.29); d(new THREE.CylinderGeometry(0.085, 0.1, 0.09, 20), hat, -0.4, 1.75, 0.29);
    for (const s of [-1, 1]) { const a = d(rbox(0.09, 0.09, 0.44, 0.035), shirt, -0.4 + s * 0.19, 1.34, 0.06); a.rotation.set(0.12, s * 0.12, 0); d(new THREE.SphereGeometry(0.045, 8, 6), skin, -0.4 + s * 0.165, 1.31, -0.15); } }
  // wheels: knobbly, cream steel with an orange ring at the hub
  const wheels = [], knob = new THREE.BoxGeometry(0.13, 0.03, 0.075), n = 20, turnG = (() => { const im = new THREE.InstancedMesh(knob, tyre, n * 2), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1); for (let i = 0; i < n * 2; i++) { const a = (i + (i >= n ? 0.5 : 0)) / n * 2 * Math.PI, r = WHEEL - 0.012; im.setMatrixAt(i, M.compose(new THREE.Vector3(i < n ? -0.075 : 0.075, Math.cos(a) * r, Math.sin(a) * r), q.setFromEuler(e.set(a, 0, 0)), one)); } return im; })();
  for (const [x, z] of [[-0.8, -BASE], [0.8, -BASE], [-0.8, BASE], [0.8, BASE]]) {
    const w = new THREE.Group(), r = new THREE.Group(), s = Math.sign(x); w.position.set(x, WHEEL, z); g.add(w); w.add(r); w.front = z < 0; w.roll = r; wheels.push(w);
    const cyl = (a, l, m, dx, k = 28) => add(new THREE.CylinderGeometry(a, a, l, k).rotateZ(Math.PI / 2), m, dx, 0, 0, r); cyl(WHEEL - 0.02, 0.24, tyre, 0); const k = new THREE.InstancedMesh(knob, tyre, n * 2); k.instanceMatrix.copy(turnG.instanceMatrix); k.frustumCulled = false; r.add(k);
    cyl(0.255, 0.02, cream, s * 0.122); cyl(0.13, 0.03, orange, s * 0.13); cyl(0.1, 0.045, cream, s * 0.135); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; add(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 10).rotateZ(Math.PI / 2), black, s * 0.131, Math.cos(a) * 0.19, Math.sin(a) * 0.19, r); }
  }
  // (its shadow on the road, so it stands on it)
  const sh = add(new THREE.PlaneGeometry(2.7, 5.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: paint(64, 128, x => { const q = x.createRadialGradient(32, 32, 6, 32, 32, 31); q.addColorStop(0, 'rgba(0,0,0,.62)'); q.addColorStop(0.55, 'rgba(0,0,0,.42)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.scale(1, 2); x.fillStyle = q; x.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }), 0, 0.05, 0); sh.renderOrder = 2;
  return { group: g, body, wheels, rim, driver, screen, flag, aerial, lit, lamps };
}

// roadY(x, z): the street as it's drawn; deck(name): a bridge's deck, as points { x, z, h } (null until it's in)
export async function makeTruck({ region, scene, wx, wz, roadY, deck, turn, eye }) {
  const res = await fetch(`./data/drive/${region}.json`); if (!res.ok) throw new Error(`truck ${res.status}`); const J = await res.json();
  const P = J.pts.map(([lon, lat]) => [wx(lon), wz(lat)]), n = P.length, step = J.step, len = n * step, round = s => (s % len + len) % len, mod = i => (i % n + n) % n;
  const G = new Float32Array(n), span = new Array(n).fill(null); for (const [name, a, b] of J.on) for (let i = a; i <= b; i++) span[i] = name;
  const deckY = (name, x, z) => { const D = deck(name); if (!D) return null; let best = 1e9, h = null; for (let i = 1; i < D.length; i++) { const a = D[i - 1], b = D[i], dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = (a.x + dx * t - x) ** 2 + (a.z + dz * t - z) ** 2; if (d < best) { best = d; h = a.h + (b.h - a.h) * t; } } return best < 900 ? h + 0.12 : null; };
  const survey = i => { i = mod(i); const [x, z] = P[i]; G[i] = (span[i] && deckY(span[i], x, z)) ?? roadY(x, z); };
  const near = (s, r = 12) => { const k = Math.round(s / step); for (let i = -r; i <= r; i++) survey(k + i); };
  const mixed = (A, s) => { const q = round(s) / step, k = Math.floor(q), f = q - k; return A[mod(k)] + (A[mod(k + 1)] - A[mod(k)]) * f; }, at = s => { const q = round(s) / step, k = Math.floor(q), f = q - k, a = P[mod(k)], b = P[mod(k + 1)]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const roadAt = s => (mixed(G, s - 2.4) + mixed(G, s - 1.2) + 2 * mixed(G, s) + mixed(G, s + 1.2) + mixed(G, s + 2.4)) / 6;
  const M = truckModel(), group = new THREE.Group(), { body, wheels } = M; group.name = 'Quality Patrol truck'; group.add(M.group); group.rotation.order = 'YXZ'; scene.add(group);
  const F = { s: 0, dir: 1, v: 0, w: 0, az: 0, y: 0, up: 0, lift: 0, want: 0, roll: 0, pitch: 0, speed: 1, pace: J.v[0], x: 0, z: 0, lo: 0, hi: len, shown: true, hold: false, face: null };
  const C = { name: J.name, open: true, land: true, step, len, lo: 0, hi: len, P, bridges: [], sights: J.stops.map(p => ({ ...p, x: wx(p.at[0]), z: wz(p.at[1]), s: (p.s0 + p.s1) / 2, y: 0 })) };
  // the other cars on its loop: each at its own ease, never closer than a length or so to whatever's ahead, the truck among them
  const cars = [], fleet = makeFleet({ max: 80, eye }); scene.add(fleet.group); for (let s = 60; s < len - 40; s += 95 + Math.random() * 170) { let c = pickVehicle(0.03); while (/semi|bus|moto/.test(c.kind)) c = pickVehicle(0.03); cars.push({ ...c, s, v: 0, ease: 0.95 + Math.random() * 0.25, L: LEN[c.kind] || 5 }); }
  const me = { s: 0, v: 0, L: 4.5, me: true }, line = [...cars, me];
  const gapTo = c => { let g = 1e9, a = null; for (const o of line) if (o !== c) { const d = round(o.s - c.s); if (d < g) { g = d; a = o; } } return a ? { d: g - (a.L + c.L) / 2, v: a.v } : { d: 1e9, v: 0 }; };
  // and stopping for the jogger, when he's in the road ahead (T.walker: his F)
  const afoot = c => { const w = T.walker, h = c.me ? F.az * DEG : c.az, x = c.me ? F.x : c.x; if (!w?.road || x == null) return 1e9; const dx = w.x - x, dz = w.z - (c.me ? F.z : c.z), d = dx * Math.sin(h) - dz * Math.cos(h) - c.L / 2; return d < -1 || d > 26 || Math.abs(dx * Math.cos(h) + dz * Math.sin(h)) > 3.4 ? 1e9 : Math.max(0, (d - 2.2) * 0.75); };
  const drive = (c, want, dt) => { const q = gapTo(c), top = q.d < 60 ? Math.max(0, Math.min(want, q.v + (q.d - 3.5 - 0.9 * q.v) * 0.55)) : want, stop = afoot(c), to = Math.min(top, stop); c.v = Math.max(0, c.v + clamp(to - c.v, (stop < c.v ? -6 : -3.6) * dt, 1.6 * dt)); };
  let t = 0, inside = false, roll = 0, lean = 0, squat = 0, laps = 0;
  const put = dt => {
    const [ax, az] = at(F.s + BASE), [bx, bz] = at(F.s - BASE), ya = roadAt(F.s + BASE), yb = roadAt(F.s - BASE), a0 = F.az; F.x = (ax + bx) / 2; F.z = (az + bz) / 2; F.y = (ya + yb) / 2; F.az = (Math.atan2(ax - bx, -(az - bz)) / DEG + 360) % 360; F.pitch = Math.atan2(ya - yb, 2 * BASE);
    group.position.set(F.x, F.y, F.z); group.rotation.set(F.pitch, -F.az * DEG, 0); F.w = dt ? turn(a0, F.az) / dt : 0;
    const [cx, cz] = at(F.s + BASE + 1.2), st = clamp(turn(F.az, (Math.atan2(cx - ax, -(cz - az)) / DEG + 360) % 360), -34, 34); for (const w of wheels) { if (w.front) w.rotation.y = -st * DEG; w.roll.rotation.x = -roll; } M.rim.rotation.z = -st * DEG * 5;
  };
  const go = (s, _, gap = 45, back = 30) => { F.s = me.s = round(s); F.v = me.v = 0; const order = cars.map(c => ({ c, d: round(c.s - F.s) })).sort((a, b) => a.d - b.d); let m = gap; for (const o of order) { o.d = Math.max(o.d, m); m = o.d + 14; } m = len - back; for (const o of order.reverse()) { o.d = Math.min(o.d, m); m = o.d - 14; o.c.s = round(F.s + o.d); } near(F.s, 40); put(0); };
  for (let i = 0; i < n; i++) survey(i); go(0);
  const T = {
    drone: true, truck: true, big: 170, far: 8.5, near: 4, group, F, C, body: M.group, label: '🚙 Quality Patrol truck', name: 'Quality Patrol truck', get seated() { return inside; }, get base() { return F.y; },
    lit: k => { for (const m of M.lit) m.emissiveIntensity = 0.16 * Math.min(1, k); for (const m of M.lamps) m.emissiveIntensity = 0.35 + 1.4 * Math.min(1, k); fleet.night(k); },
    seat(on) { inside = on; M.driver.visible = M.screen.visible = !on; }, eye: v => body.updateWorldMatrix(true, false) || body.localToWorld(v.set(-0.4, 1.56, -0.1)),
    hover(on) { F.hold = on; }, range() {}, about() {}, go,
    update(dt, k = {}) {
      dt = Math.min(dt, 0.1); t += dt; for (let i = 0; i < 6; i++) survey(laps++); near(F.s, 8);
      const was = me.v; F.pace = mixed(J.v, F.s) * SPEEDS[F.speed = Math.min(F.speed, SPEEDS.length - 1)]; drive(me, F.hold ? 0 : F.pace * (k.fast ? 1.4 : 1), dt); F.v = me.v; F.s = me.s = round(F.s + F.v * dt); roll += F.v * dt / WHEEL;
      put(dt); const e = Math.min(1, dt * 5), acc = (me.v - was) / Math.max(dt, 1e-3), bump = F.v > 0.5 ? Math.sin(t * 9.3) * 0.0016 + Math.sin(t * 14.1) * 0.0011 : 0;
      lean += (clamp(F.v * F.w * DEG * 0.011, -0.045, 0.045) - lean) * e; squat += (clamp(acc * 0.008, -0.03, 0.02) - squat) * e; body.rotation.set(squat + bump, 0, lean + bump * 0.7); M.aerial.rotation.x = 0.12 + Math.min(0.35, F.v * 0.02) + Math.sin(t * 6) * 0.02; M.flag.rotation.y = Math.sin(t * 8) * 0.25;
      fleet.begin(); for (const c of cars) { drive(c, mixed(J.v, c.s) * c.ease, dt); c.s = round(c.s + c.v * dt); const h = c.L * 0.3, [ax, az] = at(c.s + h), [bx, bz] = at(c.s - h); c.x = (ax + bx) / 2; c.z = (az + bz) / 2; c.az = Math.atan2(ax - bx, -(az - bz)); fleet.put(c.kind, (ax + bx) / 2, roadAt(c.s), (az + bz) / 2, Math.atan2(ax - bx, az - bz), c.col, c.col2); } fleet.end(); fleet.visible = group.visible = F.shown;
    },
  };
  const S = C.sights; T.patrol = { cruise: 1, stop: null, said: null, free: false, places: S, fresh: null, step() { return (T.patrol.stop = S.find(p => F.s >= p.s0 && F.s <= p.s1) || null); }, skip() {},
    next: () => S.filter(p => p !== T.patrol.stop).map(p => ({ p, d: round(p.s0 - F.s) })).sort((a, b) => a.d - b.d)[0]?.p,
    jump(to = T.patrol.next()) { F.hold = false; T.patrol.said = null; go(to.s0 + 1); T.patrol.step(); }, text: p => `${p.name}: ${p.what}`, voice: p => `${p.name}. ${p.what[0].toUpperCase()}${p.what.slice(1)}.` };
  // anything that will be within r m of (x, z) in the next few seconds: for someone waiting to cross
  T.coming = (x, z, r, secs) => [{ x: F.x, z: F.z, az: F.az * DEG, v: F.v }, ...cars].some(c => { if (c.x == null) return false; const dx = x - c.x, dz = z - c.z, d = dx * Math.sin(c.az) - dz * Math.cos(c.az); return d > -r - 2 && d < Math.max(0, c.v * secs) + r + 2 && Math.abs(dx * Math.cos(c.az) + dz * Math.sin(c.az)) < r; });
  T.roadAt = roadAt; T.patrol.step(); return T;
}
