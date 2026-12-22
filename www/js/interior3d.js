// Inside a building (v1270, asked: "What if we walked up to a library, like the Camden library, and went inside? We could
// see books on the wall, or on tables"): a room drawn inside a landmark's walls, in the landmark's own frame (x across,
// z along, y up from its ground), hidden until a walker comes near its door. The walker goes in through the door
// (bay3d.js stepWalk) and walks the floor, kept off the walls and the furniture (room, blocks).
//
// (v1271, asked: "Can't we do today's version of the library?") the 1928 building as it is now, the library's Reading
// Room, its third floor (the 1996 Centennial Wing under the south lawn below it holds most of the books). From the
// library's own page (librarycamden.org/reading-room): "a quiet reading room ... with tables and window seats for quiet
// reading, and computers for research and reference, it is where the library's collection of periodicals and newspapers
// are found"; from Yankee's 2013 piece (PenBay Pilot, 4 Jan 2013): comfy armchairs, soaring ceilings, the windows to the
// harbour, new carpet and fresh paint. Where those don't say (where each thing stands, colours, the bookcases, the lights,
// the lamps), it's a guess.
import * as THREE from 'three';
import { personParts } from './people3d.js';

const col = rgb => new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
// lit as indoors: its own warm light (emissive), whatever the sun's doing outside
const mat = (rgb, glow = 0.35, extra = {}) => new THREE.MeshLambertMaterial({ color: col(rgb), emissive: col(rgb).multiplyScalar(glow), ...extra });

function carpet() {   // a low wool carpet, oatmeal with a faint fleck and a darker border-less weave; repeating every 1.6 m
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#7d715f'; c.fillRect(0, 0, 128, 128);
  for (let k = 0; k < 5000; k++) { const v = 95 + rnd() * 45 | 0; c.fillStyle = `rgba(${v},${v * 0.9 | 0},${v * 0.74 | 0},0.35)`; c.fillRect(rnd() * 128, rnd() * 128, 1, 1); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function planks() {   // a floor of narrow oak boards, 8 cm wide, ends staggered; repeating every 1.6 m
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row < 20; row++) {
    let x = -rnd() * 120;
    while (x < 256) { const L = 60 + rnd() * 110, v = 0.85 + rnd() * 0.3; c.fillStyle = `rgb(${150 * v | 0},${100 * v | 0},${60 * v | 0})`; c.fillRect(x, row * 12.8, L, 12.8); c.fillStyle = 'rgba(40,25,12,0.6)'; c.fillRect(x, row * 12.8, 1, 12.8); x += L; }
    c.fillStyle = 'rgba(40,25,12,0.5)'; c.fillRect(0, row * 12.8, 256, 1);
  }
  for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(60,35,15,${rnd() * 0.12})`; c.fillRect(rnd() * 256, rnd() * 256, 6 + rnd() * 30, 1); }   // (the grain)
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// (v1279) Southwest Harbor's reading room: walls of narrow cypress boards laid level, honey-brown, a groove between each,
// the grain and the tone a little different board to board. One metre square, repeating (wall UVs are in metres).
function cypress(slope = false, upright = false) {   // (upright, v1280: Southwest Harbor's beaded boards stood on end below the window heads)
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  let sd = slope ? 23 : 17; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const BH = 256 / 7;
  for (let r = 0; r < 7; r++) {
    let x = -rnd() * 200;
    while (x < 256) { const L = 140 + rnd() * 220, v = 0.88 + rnd() * 0.24; c.fillStyle = `rgb(${186 * v | 0},${126 * v | 0},${74 * v | 0})`; c.fillRect(x, r * BH, L, BH); c.fillStyle = 'rgba(70,40,18,0.5)'; c.fillRect(x, r * BH, 1.5, BH); x += L; }
    for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '120,70,30' : '220,170,110'},${0.08 + rnd() * 0.12})`; c.fillRect(rnd() * 256, r * BH + 3 + rnd() * (BH - 6), 20 + rnd() * 90, 1 + rnd()); }
    c.fillStyle = 'rgba(60,34,14,0.75)'; c.fillRect(0, r * BH, 256, 2.2);   // (the groove)
    c.fillStyle = 'rgba(255,220,170,0.18)'; c.fillRect(0, r * BH + 2.2, 256, 1.2);
  }
  let src = cv; if (upright) { src = document.createElement('canvas'); src.width = src.height = 256; const c2 = src.getContext('2d'); c2.translate(256, 0); c2.rotate(Math.PI / 2); c2.drawImage(cv, 0, 0); }
  const t = new THREE.CanvasTexture(src); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.MeshLambertMaterial({ map: t, emissive: col([120, 100, 80]), emissiveMap: t, side: THREE.DoubleSide });
}

// cloth and leather bindings, faded a little
// (v1309) Mount Desert Island and its nearer islands, for the painted map in Northeast Harbor's hall: the chart's land (data/land.geojson),
// clipped to lon -68.48..-68.14, lat 44.20..44.43 and simplified; [u, v] with u east, v south, each 0..1 across that box
const MDI_OUTLINE = {"mdi":[[0.251,0.779],[0.264,0.759],[0.261,0.743],[0.246,0.737],[0.242,0.757],[0.228,0.777],[0.215,0.753],[0.22,0.733],[0.175,0.676],[0.194,0.675],[0.198,0.658],[0.213,0.643],[0.194,0.629],[0.17,0.634],[0.162,0.627],[0.154,0.608],[0.156,0.589],[0.144,0.574],[0.141,0.546],[0.151,0.535],[0.142,0.515],[0.153,0.505],[0.171,0.517],[0.165,0.494],[0.176,0.481],[0.195,0.484],[0.189,0.473],[0.197,0.464],[0.211,0.471],[0.207,0.429],[0.217,0.403],[0.211,0.397],[0.215,0.389],[0.206,0.389],[0.199,0.38],[0.187,0.4],[0.186,0.423],[0.172,0.405],[0.185,0.388],[0.184,0.368],[0.203,0.32],[0.223,0.329],[0.225,0.307],[0.24,0.286],[0.246,0.303],[0.256,0.303],[0.241,0.233],[0.296,0.209],[0.3,0.173],[0.309,0.163],[0.329,0.158],[0.338,0.174],[0.35,0.177],[0.367,0.143],[0.367,0.128],[0.383,0.117],[0.382,0.109],[0.366,0.113],[0.35,0.107],[0.339,0.091],[0.34,0.076],[0.329,0.052],[0.681,0.052],[0.679,0.067],[0.754,0.131],[0.78,0.168],[0.804,0.161],[0.818,0.167],[0.836,0.197],[0.832,0.215],[0.846,0.217],[0.844,0.228],[0.869,0.262],[0.879,0.337],[0.899,0.37],[0.893,0.384],[0.9,0.4],[0.894,0.424],[0.902,0.439],[0.887,0.456],[0.872,0.443],[0.852,0.498],[0.86,0.521],[0.857,0.532],[0.842,0.536],[0.825,0.492],[0.825,0.526],[0.817,0.557],[0.785,0.581],[0.769,0.57],[0.751,0.605],[0.727,0.617],[0.718,0.615],[0.705,0.584],[0.691,0.597],[0.702,0.611],[0.695,0.617],[0.676,0.616],[0.673,0.601],[0.666,0.598],[0.647,0.618],[0.6,0.608],[0.593,0.6],[0.588,0.567],[0.578,0.559],[0.573,0.583],[0.584,0.593],[0.589,0.621],[0.578,0.632],[0.545,0.623],[0.532,0.595],[0.515,0.588],[0.515,0.565],[0.522,0.554],[0.511,0.488],[0.515,0.402],[0.502,0.368],[0.512,0.343],[0.509,0.308],[0.497,0.297],[0.493,0.306],[0.475,0.303],[0.47,0.315],[0.461,0.317],[0.452,0.281],[0.458,0.288],[0.459,0.275],[0.445,0.272],[0.442,0.294],[0.43,0.317],[0.448,0.311],[0.454,0.319],[0.457,0.356],[0.494,0.466],[0.483,0.489],[0.477,0.523],[0.493,0.534],[0.502,0.569],[0.49,0.595],[0.478,0.589],[0.472,0.609],[0.5,0.672],[0.464,0.662],[0.455,0.691],[0.483,0.691],[0.531,0.706],[0.547,0.747],[0.557,0.796],[0.53,0.824],[0.526,0.841],[0.506,0.842],[0.504,0.874],[0.486,0.874],[0.478,0.891],[0.441,0.894],[0.423,0.91],[0.413,0.903],[0.387,0.852],[0.387,0.834],[0.396,0.824],[0.388,0.815],[0.393,0.808],[0.386,0.777],[0.379,0.779],[0.379,0.795],[0.367,0.789],[0.375,0.8],[0.38,0.836],[0.356,0.846],[0.345,0.885],[0.335,0.881],[0.327,0.855],[0.337,0.835],[0.298,0.792],[0.301,0.763],[0.292,0.762],[0.273,0.804],[0.265,0.803],[0.251,0.779]],"isl":[[[0.19,0.317],[0.178,0.33],[0.178,0.347],[0.163,0.331],[0.153,0.343],[0.16,0.363],[0.157,0.373],[0.145,0.364],[0.146,0.394],[0.128,0.388],[0.134,0.408],[0.14,0.399],[0.142,0.407],[0.148,0.404],[0.15,0.444],[0.142,0.458],[0.12,0.472],[0.114,0.453],[0.101,0.458],[0.111,0.428],[0.111,0.403],[0.103,0.395],[0.08,0.406],[0.073,0.394],[0.081,0.386],[0.068,0.37],[0.081,0.365],[0.075,0.353],[0.084,0.343],[0.087,0.317],[0.113,0.298],[0.138,0.255],[0.159,0.249],[0.17,0.236],[0.167,0.267],[0.171,0.283],[0.18,0.287],[0.174,0.297],[0.19,0.317]],[[0.06,0.062],[0.07,0.073],[0.049,0.135],[0.047,0.164],[0.051,0.187],[0.062,0.194],[0.038,0.219],[0.037,0.232],[0.032,0.223],[0.003,0.219],[0.0,0.136],[0.021,0.116],[0.008,0.052],[0.062,0.052],[0.06,0.062]],[[0.258,0.053],[0.224,0.093],[0.211,0.094],[0.195,0.131],[0.179,0.144],[0.15,0.144],[0.133,0.124],[0.148,0.089],[0.137,0.068],[0.141,0.052],[0.258,0.053]],[[0.689,0.816],[0.673,0.793],[0.679,0.782],[0.663,0.776],[0.676,0.773],[0.692,0.8],[0.702,0.792],[0.69,0.815],[0.706,0.825],[0.694,0.826],[0.678,0.845],[0.646,0.837],[0.627,0.852],[0.611,0.847],[0.596,0.822],[0.603,0.812],[0.598,0.795],[0.605,0.791],[0.6,0.78],[0.611,0.769],[0.604,0.743],[0.624,0.749],[0.644,0.738],[0.659,0.753],[0.67,0.749],[0.658,0.759],[0.653,0.752],[0.644,0.779],[0.651,0.786],[0.642,0.795],[0.654,0.795],[0.653,0.811],[0.676,0.822],[0.689,0.816]],[[0.711,0.746],[0.702,0.73],[0.706,0.718],[0.736,0.707],[0.739,0.723],[0.757,0.72],[0.77,0.732],[0.78,0.726],[0.79,0.755],[0.733,0.757],[0.705,0.776],[0.711,0.746]],[[0.618,0.671],[0.679,0.667],[0.689,0.679],[0.679,0.694],[0.662,0.696],[0.616,0.683],[0.618,0.671]],[[0.424,1.0],[0.422,0.973],[0.436,0.966],[0.46,0.972],[0.467,0.99],[0.484,1.0],[0.424,1.0]],[[0.998,0.23],[0.985,0.2],[0.974,0.195],[0.979,0.161],[0.988,0.159],[1.0,0.134],[0.998,0.23]],[[0.003,0.875],[0.028,0.874],[0.035,0.895],[0.02,0.916],[0.0,0.913],[0.003,0.875]],[[0.091,0.511],[0.094,0.567],[0.088,0.575],[0.073,0.569],[0.078,0.537],[0.07,0.512],[0.091,0.511]]]};
const BINDINGS = [[110, 30, 32], [70, 22, 26], [28, 42, 78], [22, 30, 52], [32, 66, 44], [24, 48, 34], [150, 118, 72], [120, 84, 50], [34, 30, 28],
  [176, 140, 60], [214, 204, 178], [90, 60, 40], [60, 80, 96], [130, 60, 30], [96, 34, 60], [190, 170, 130], [40, 90, 100], [160, 50, 40]];

// (v1298) moved out of buildInterior, for buildNEH too
const TYSON = [
  (c, w, h) => {   // the snowy owl: grey wash, a dark rock, the owl upright on it, barred white
    let gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9a9c9e'); gr.addColorStop(1, '#5e6064'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#4a4440'; c.beginPath(); c.moveTo(0, 230); c.quadraticCurveTo(80, 200, 160, 226); c.quadraticCurveTo(220, 240, w, 236); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.fillStyle = '#6a625a'; for (let k = 0; k < 18; k++) { c.beginPath(); c.ellipse(20 + k * 12, 250 + (k * 37) % 50, 10, 4, 0.3, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#eeece6'; c.beginPath(); c.ellipse(110, 160, 52, 78, 0.12, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(100, 78, 36, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e2e0da'; c.beginPath(); c.moveTo(140, 110); c.quadraticCurveTo(176, 180, 156, 238); c.lineTo(132, 232); c.fill();   // (the folded wing)
    c.fillStyle = '#5a5650'; for (let r = 0; r < 12; r++) for (let q = 0; q < 7; q++) { const x = 72 + q * 12 + (r % 2) * 6, y = 112 + r * 10; if (Math.hypot((x - 110) / 52, (y - 160) / 78) < 0.95) { c.beginPath(); c.ellipse(x, y, 3.5, 1.5, 0, 0, Math.PI * 2); c.fill(); } }
    for (let k = 0; k < 6; k++) { c.fillRect(142 + k * 2, 140 + k * 16, 10, 2); }
    c.fillStyle = '#d8a020'; for (const ex of [88, 112]) { c.beginPath(); c.arc(ex, 74, 5, 0, Math.PI * 2); c.fill(); } c.fillStyle = '#111'; for (const ex of [88, 112]) { c.beginPath(); c.arc(ex, 74, 2.2, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#3a3836'; c.beginPath(); c.moveTo(97, 84); c.lineTo(103, 84); c.lineTo(100, 92); c.fill(); },
  (c, w, h) => {   // the hawk: plain paper, a dead snag rising from the bottom, the hawk on it, back to us, head bent to its prey
    c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7a6e62'; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(108, 300); c.quadraticCurveTo(100, 240, 120, 190); c.quadraticCurveTo(136, 160, 150, 150); c.stroke();
    c.lineWidth = 5; c.beginPath(); c.moveTo(104, 262); c.lineTo(76, 248); c.moveTo(112, 230); c.lineTo(150, 236); c.lineTo(162, 228); c.moveTo(122, 196); c.lineTo(96, 186); c.stroke();
    c.fillStyle = '#8a6a50'; c.beginPath(); c.ellipse(152, 152, 14, 7, -0.6, 0, Math.PI * 2); c.fill();   // (the prey)
    c.fillStyle = '#5a4434'; c.beginPath(); c.ellipse(122, 112, 40, 20, -0.15, 0, Math.PI * 2); c.fill();   // (the back and wings)
    c.beginPath(); c.moveTo(90, 120); c.lineTo(36, 170); c.lineTo(48, 176); c.lineTo(100, 130); c.fill();   // (the long tail, down to the left)
    c.fillStyle = '#7a6250'; for (let k = 0; k < 4; k++) { c.fillRect(44 + k * 12, 160 - k * 11, 8, 3); }
    c.fillStyle = '#ece6da'; c.beginPath(); c.ellipse(140, 132, 16, 24, 0.3, 0, Math.PI * 2); c.fill();   // (the pale breast)
    c.fillStyle = '#b08060'; for (let k = 0; k < 6; k++) c.fillRect(132 + (k % 2) * 6, 118 + k * 6, 6, 2);
    c.fillStyle = '#4a3a2e'; c.beginPath(); c.arc(156, 128, 11, 0, Math.PI * 2); c.fill(); c.fillStyle = '#2a2420'; c.beginPath(); c.moveTo(160, 136); c.lineTo(156, 146); c.lineTo(166, 138); c.fill();
    c.strokeStyle = '#d0b040'; c.lineWidth = 3; c.beginPath(); c.moveTo(136, 152); c.lineTo(140, 166); c.moveTo(146, 150); c.lineTo(150, 164); c.stroke();
    c.fillStyle = '#9a9a9a'; c.fillRect(150, 250, 50, 2); c.fillRect(156, 256, 36, 2); },
  (c, w, h) => {   // the great blue heron: a blue wash, reeds, the heron with its wings half up, neck bent down
    let gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e6eaee'); gr.addColorStop(0.75, '#c8d6e0'); gr.addColorStop(1, '#7890a8'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#5a7890'; c.lineWidth = 2; for (let k = 0; k < 30; k++) { const x = 140 + (k * 23) % 100, top = 120 + (k * 41) % 90; c.beginPath(); c.moveTo(x, 290); c.quadraticCurveTo(x - 6, (290 + top) / 2, x + (k % 3) * 4 - 4, top); c.stroke(); }
    for (let k = 0; k < 10; k++) { const x = 8 + (k * 17) % 60, top = 180 + (k * 29) % 70; c.beginPath(); c.moveTo(x, 290); c.lineTo(x + 6, top); c.stroke(); }
    c.fillStyle = '#5a6e84'; c.fillRect(0, 290, w, 30); c.fillStyle = '#8aa0b4'; for (let k = 0; k < 6; k++) c.fillRect(20 + k * 36, 296 + (k % 2) * 8, 22, 2);
    c.fillStyle = '#7a8ca4'; c.beginPath(); c.moveTo(100, 150); c.quadraticCurveTo(40, 90, 34, 190); c.quadraticCurveTo(50, 230, 100, 200); c.fill();   // (the left wing, raised and spread)
    c.beginPath(); c.moveTo(130, 150); c.quadraticCurveTo(190, 110, 196, 200); c.quadraticCurveTo(176, 236, 130, 204); c.fill();   // (the right wing)
    c.fillStyle = '#5a6a84'; c.beginPath(); c.moveTo(108, 40); c.quadraticCurveTo(130, 30, 130, 80); c.lineTo(124, 150); c.lineTo(104, 150); c.quadraticCurveTo(96, 90, 108, 40); c.fill();   // (the back plumes, up)
    c.fillStyle = '#9aa8bc'; c.beginPath(); c.ellipse(116, 190, 26, 44, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#8a98ac'; c.lineWidth = 9; c.beginPath(); c.moveTo(116, 160); c.quadraticCurveTo(140, 200, 120, 236); c.stroke();   // (the neck, bent down)
    c.fillStyle = '#e8e8e4'; c.beginPath(); c.arc(116, 240, 8, 0, Math.PI * 2); c.fill(); c.fillStyle = '#1a1a22'; c.fillRect(108, 236, 16, 3);
    c.fillStyle = '#d0a040'; c.beginPath(); c.moveTo(120, 244); c.lineTo(150, 266); c.lineTo(118, 250); c.fill();
    c.strokeStyle = '#5a5040'; c.lineWidth = 3; c.beginPath(); c.moveTo(108, 232); c.lineTo(102, 292); c.moveTo(124, 232); c.lineTo(132, 292); c.stroke(); },
  (c, w, h) => {   // the osprey: plain paper, standing on a stub, white below, dark-brown wings and the dark stripe through the eye
    c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c8c0b0'; c.beginPath(); c.moveTo(120, 250); c.lineTo(160, 300); c.lineTo(110, 300); c.fill();
    c.fillStyle = '#4a3a2e'; c.beginPath(); c.moveTo(110, 100); c.quadraticCurveTo(78, 170, 70, 270); c.lineTo(88, 272); c.quadraticCurveTo(110, 190, 132, 120); c.fill();   // (the folded wing, long, crossing to the tail)
    c.fillStyle = '#f4f2ee'; c.beginPath(); c.ellipse(130, 170, 26, 56, 0.1, 0, Math.PI * 2); c.fill();   // (the white breast)
    c.fillStyle = '#8a7a64'; for (let k = 0; k < 5; k++) { c.fillRect(116 + k * 6, 122 + (k % 2) * 3, 4, 3); }
    c.fillStyle = '#f4f2ee'; c.beginPath(); c.arc(128, 86, 20, 0, Math.PI * 2); c.fill(); c.fillStyle = '#3a2e24'; c.beginPath(); c.moveTo(112, 82); c.lineTo(146, 88); c.lineTo(150, 100); c.lineTo(120, 92); c.fill();   // (the eye stripe)
    c.fillStyle = '#5a4a3a'; c.beginPath(); c.moveTo(118, 68); c.quadraticCurveTo(128, 62, 140, 70); c.lineTo(132, 74); c.fill();
    c.fillStyle = '#e0c020'; c.beginPath(); c.arc(136, 84, 3.4, 0, Math.PI * 2); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.moveTo(144, 86); c.quadraticCurveTo(156, 88, 150, 98); c.lineTo(146, 92); c.fill();
    c.strokeStyle = '#b0b8b0'; c.lineWidth = 4; c.beginPath(); c.moveTo(126, 222); c.lineTo(128, 252); c.moveTo(140, 222); c.lineTo(144, 252); c.stroke();
    c.fillStyle = '#9a9a9a'; c.fillRect(150, 280, 40, 2); },
];

// → { group, room: { x0, x1, z0, z1 } (where you can stand), blocks: [[x0, x1, z0, z1], ...] (the furniture), floor (y) }
// W × D: the walls' outsides; floor, ceil: heights over the frame's origin; doors: [{ side: 'x-'|'x+'|'z-'|'z+', at, w,
// h }]; windows: [{ side, at, y0, h, w }] (as the outside draws them, so the light comes in at the same places)
// (v1274) style: 'camden' (its Reading Room's furniture) or 'neh' (Northeast Harbor's); bay: { side, at, w, s } a bay out
// of that wall, w wide (outside), straight for s and then round (a half circle), windows all round it
export function buildInterior({ W, D, floor, ceil, doors = [], windows = [], seed = 3, book = null, style = 'camden', bay = null, ridge = null, part = null, hip = null, vault = null }) {   // (vault, v1282: Camden's Reading Room, a segmental barrel vault this high over the cornice)
  // (v1278) ridge: the room is open to its roof, up to this height at x = 0 (North Haven); part: a cross wall there (its z)
  // (v1279) hip: the room is open to a hip roof, its boarded underside up to this height (Southwest Harbor's 1895 room)
  const special = book ? { ...book } : null;
  const g = new THREE.Group(); g.name = 'interior';
  let sd = seed * 7919 + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const T = 0.35, xi = W / 2 - T, zi = D / 2 - T, H = ceil - floor;   // (the inside faces of the walls)
  const SWH = style === 'swh', WAY_AT = 1.2, WAY_W = 1.6;   // (Southwest Harbor: the way through in the west wall, where along it, how wide)
  const plaster = SWH ? cypress() : mat(style === 'rockland' ? [172, 186, 220] : style === 'nh' ? [242, 242, 236] : style === 'neh' ? [204, 220, 200] : [232, 222, 196], 0.45), wood = mat([92, 58, 34], 0.3), woodL = mat([128, 86, 50], 0.3), ceilM = mat([244, 240, 228], 0.55);
  const brass = mat([190, 150, 70], 0.4), green = mat([30, 92, 58], 0.5), leather = mat([96, 40, 28], 0.3), sky = new THREE.MeshBasicMaterial({ color: col([214, 230, 240]) }),
    glassM = new THREE.MeshBasicMaterial({ color: col([200, 220, 230]), transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const OAKB = mat([150, 110, 70], 0.3), white = mat([236, 234, 226], 0.5), lamp = new THREE.MeshBasicMaterial({ color: col([255, 236, 190]) });
  const MAH = mat([86, 40, 24], 0.3), PINE = mat([200, 148, 86], 0.32), trim = style === 'rockland' ? MAH : style === 'neh' ? PINE : SWH ? mat([150, 100, 58], 0.32) : white;   // (Southwest Harbor: cased in stained wood, the sashes white)   // (Rockland: its windows cased in dark mahogany, as the photographs show)
  const put = (m, x, y, z, w, h, d, parent = g) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); parent.add(k); return k; };
  // the floor, ceiling and walls (facing in)
  // (v1274) the floor's outline: the room, and a bay's half circle out of one side → a Shape in (x, -z)
  const BAY = bay && (() => { const [bx, bz, bnx, bnz] = { 'x-': [-xi, 0, 1, 0], 'x+': [xi, 0, -1, 0], 'z-': [0, -zi, 0, 1], 'z+': [0, zi, 0, -1] }[bay.side];
    const ox = -bnx, oz = -bnz, ax = !!bnx, r = bay.w / 2 - T, sgn = ax ? 1 : 1;   // (out of the room; across it)
    const c0 = ax ? [bx, bay.at] : [bay.at, bz], ux = ax ? 0 : 1, uz = ax ? 1 : 0;   // (where it opens, and the way along that wall)
    const ring = [];   // round from one side of the opening to the other, on the inside face
    ring.push([c0[0] - ux * r, c0[1] - uz * r]);
    const cx = c0[0] + ox * (bay.s + T), cz = c0[1] + oz * (bay.s + T), N = bay.n || 12;   // (v1274: Rockland's apse, seven faces)
    for (let k = 0; k <= N; k++) { const a = -Math.PI / 2 + Math.PI * k / N, along = Math.sin(a) * r, out = Math.cos(a) * r; ring.push([cx + ux * along + ox * out, cz + uz * along + oz * out]); }
    ring.push([c0[0] + ux * r, c0[1] + uz * r]);
    return { ring, r, cx, cz, ox, oz, ux, uz, c0, sgn };
  })();
  const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi1, zi1] = P[i], [xj, zj] = P[j]; if ((zi1 > z) !== (zj > z) && x < (xj - xi1) * (z - zi1) / (zj - zi1) + xi1) c = !c; } return c; };
  { const tex = style !== 'camden' && style !== 'neh' && !SWH ? planks() : carpet(), FM = mat(SWH ? [200, 196, 190] : style === 'neh' ? [222, 212, 190] : [255, 255, 255], 0.3, { map: tex });   // (v1284: Northeast Harbor's beige carpet, from photographs)   // (v1279: Southwest Harbor's grey carpet)   // (Camden: the carpet laid c. 2011; Northeast Harbor: oak boards, a guess)
    const outline = [[-xi, -zi], [xi, -zi], [xi, zi], [-xi, zi]];
    const shp = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)));
    const parts = [shp]; if (BAY) parts.push(new THREE.Shape(BAY.ring.map(([x, z]) => new THREE.Vector2(x, -z))));
    for (const sh of parts) {
      const fg = new THREE.ShapeGeometry(sh); fg.rotateX(-Math.PI / 2);   // (x, -z) → (x, 0, z)
      const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.6, uv.getY(i) / 1.6); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      const f = new THREE.Mesh(fg, FM); f.position.y = floor; g.add(f);
      const cg = new THREE.ShapeGeometry(sh); cg.rotateX(Math.PI / 2); cg.scale(1, 1, -1);   // (facing down)
      if (!ridge && !hip && !vault) { const cc = new THREE.Mesh(cg, ceilM); cc.material.side = THREE.DoubleSide; cc.position.y = ceil; g.add(cc); }
    }
  }
  // a wall: its middle at (x, z), facing (nx, nz) into the room, its length L
  // (v1277, Rockland) the walls between the hall and its two rooms; the fireplace room's walls are painted a pale blue
  // (v1308, the user's blueprint, design/buildings/rockland_blueprint: "the fireplace room is much bigger"; "west doorway, west
  // desk, east desk, and east doorway line up") the hall moved south, the front door and the west arch on its middle (RDZ)
  const RZN = -2.0, RZS = 2.6, BLUEM = mat([172, 186, 220], 0.45), RDZ = style === 'rockland' ? (doors[0]?.at ?? 0.3) : 0;
  const WY = SWH ? { at: WAY_AT, w: WAY_W, top: 2.3 } : style === 'rockland' ? { at: RDZ, w: 2.0, top: 2.5 } : null;   // (the way through in the west wall: Rockland's, the arch into the 2001 wing's hall)
  const plasterAt = (side, at) => style === 'rockland' && (side === 'z-' || (side[0] === 'x' && at < RZN)) ? BLUEM : plaster;
  const WALLS = { 'x-': [-xi, 0, 1, 0, 2 * zi], 'x+': [xi, 0, -1, 0, 2 * zi], 'z-': [0, -zi, 0, 1, 2 * xi], 'z+': [0, zi, 0, -1, 2 * xi] };
  for (const [side, [x, z, nx, nz, L]] of Object.entries(WALLS)) {
    // (v1272, asked: "look out the windows") the wall with its windows cut out of it: you see out through them
    const th = Math.atan2(nx, nz), sgn = nx ? -Math.sin(th) : Math.cos(th);
    // (v1274) in pieces either side of a bay's opening
    const gap = bay && bay.side === side ? [bay.at * sgn - (bay.w / 2 - T), bay.at * sgn + (bay.w / 2 - T)] : null;
    let spans = gap ? [[-L / 2, gap[0]], [gap[1], L / 2]] : [[-L / 2, L / 2]];
    if (style === 'rockland' && nx) { const cu = RZN * sgn; spans = spans.flatMap(([a, b]) => a < cu && cu < b ? [[a, cu], [cu, b]] : [[a, b]]); }
    const way = WY && side === 'x-' ? [WY.at * sgn - WY.w / 2, WY.at * sgn + WY.w / 2] : null;   // (v1295: the way through, open: the corridor beyond it)
    if (way) { spans = spans.flatMap(([a, b]) => a < way[0] && way[1] < b ? [[a, way[0]], [way[1], b]] : [[a, b]]);
      const lt = new THREE.Mesh(new THREE.PlaneGeometry(WY.w, H - WY.top), plasterAt(side, WY.at)); lt.position.set(x, floor + WY.top + (H - WY.top) / 2, z + WY.at); lt.rotation.y = th; g.add(lt); }
    for (const [a, b] of spans) {
      if (b - a < 0.02) continue;
      const sh = new THREE.Shape(); sh.moveTo(a, -H / 2); sh.lineTo(b, -H / 2); sh.lineTo(b, H / 2); sh.lineTo(a, H / 2); sh.lineTo(a, -H / 2);
      for (const w of windows) if (w.side === side) {
        const u = w.at * sgn, v0 = w.y0 - floor - H / 2, hole = new THREE.Path(); if (u < a || u > b) continue;
        hole.moveTo(u - w.w / 2, v0); hole.lineTo(u - w.w / 2, v0 + w.h); hole.lineTo(u + w.w / 2, v0 + w.h); hole.lineTo(u + w.w / 2, v0); hole.lineTo(u - w.w / 2, v0); sh.holes.push(hole);
      }
      const p = new THREE.Mesh(new THREE.ShapeGeometry(sh), plasterAt(side, ((a + b) / 2) * sgn)); p.position.set(x, floor + H / 2, z); p.rotation.y = th; g.add(p);
    }
    // the oak wainscot, up to the windows' sills, and its moulding; the cornice at the ceiling
    const along = nx ? [0.06, 0.32, L] : [L, 0.32, 0.06];
    for (const [a, b] of way ? [[-L / 2, WY.at - WY.w / 2 - 0.1], [WY.at + WY.w / 2 + 0.1, L / 2]] : [[-L / 2, L / 2]]) { const Lw = b - a, m = (a + b) / 2, ox = nx ? 0 : m, oz = nx ? m : 0;   // (v1295: not across the way through)
      put(style === 'nh' ? white : wood, x + nx * 0.03 + ox, floor, z + nz * 0.03 + oz, ...(nx ? [0.06, 0.32, Lw] : [Lw, 0.32, 0.06]));   // (v1278: North Haven's base is white)
      put(style === 'nh' ? white : woodL, x + nx * 0.06 + ox, floor + 0.3, z + nz * 0.06 + oz, nx ? 0.08 : Lw, 0.05, nx ? Lw : 0.08); }
    if (!SWH) put(white, x + nx * 0.1, ceil - 0.3, z + nz * 0.1, nx ? 0.2 : L, 0.3, nx ? L : 0.2);
  }
  // a point on a wall: u along it (its own z for x walls, x for z walls), off it by o into the room
  const onWall = (side, u, o) => { const [x, z, nx, nz] = WALLS[side]; return nx ? [x + nx * o, u] : [u, z + nz * o]; };
  // the windows: daylight in white frames, a sill, the sash's meeting rail and its muntins
  for (const w of windows) {
    const [, , nx] = WALLS[w.side], [x, z] = onWall(w.side, w.at, 0.04), ax = !!nx;
    // its glass, out at the wall's outer face, all but clear; and the reveal, the wall's thickness, lining the opening
    { const [gx, gz] = onWall(w.side, w.at, -T + 0.08), pane = new THREE.Mesh(new THREE.PlaneGeometry(w.w, w.h), glassM); pane.position.set(gx, w.y0 + w.h / 2, gz); pane.rotation.y = Math.atan2(nx || 0, WALLS[w.side][3]); pane.renderOrder = 2; g.add(pane); }
    for (const k of [-1, 1]) { const [rx, rz] = onWall(w.side, w.at + k * (w.w / 2 + 0.02), -T / 2); put(plasterAt(w.side, w.at), rx, w.y0, rz, ax ? T : 0.04, w.h, ax ? 0.04 : T); }
    for (const yy of [w.y0 - 0.04, w.y0 + w.h]) { const [rx, rz] = onWall(w.side, w.at, -T / 2); put(plasterAt(w.side, w.at), rx, yy, rz, ax ? T : w.w + 0.08, 0.04, ax ? w.w + 0.08 : T); }
    // the sash: its meeting rail and muntins (six over six), out in the opening
    { const fr2 = (dx, dy, sx, sy) => { const [px, pz] = onWall(w.side, w.at + dx, -T + 0.12); put(SWH ? white : trim, px, w.y0 + dy, pz, ax ? 0.05 : sx, sy, ax ? sx : 0.05); };
      if (style === 'nh') { const fd = w.h > 2.2, cols = fd ? 4 : w.w > 1.2 ? 5 : 3, rows = fd ? 5 : w.w > 1.2 ? 4 : 7; for (let i = 1; i < cols; i++) fr2(-w.w / 2 + w.w * i / cols, 0, i === cols / 2 && fd ? 0.08 : 0.025, w.h); for (let j = 1; j < rows; j++) fr2(0, w.h * j / rows, w.w, !fd && cols === 3 && j === 3 ? 0.05 : 0.025); }
      else if (style === 'rockland') { fr2(0, w.h * 0.5, w.w, 0.06); fr2(0, w.h * 0.8, w.w, 0.07); fr2(0, w.h * 0.25, w.w, 0.03); fr2(0, w.h * 0.65, w.w, 0.03); }   // (two sashes, two panes each, and a transom over)
      else { fr2(0, w.h * 0.6, w.w, 0.06); for (const k of [-1, 1]) fr2(k * w.w / 6, 0, 0.03, w.h); for (const f of [0.3, 0.85]) fr2(0, w.h * f, w.w, 0.03); } }
    const fr = (dx, dy, sx, sy) => { const [px, pz] = onWall(w.side, w.at + dx, 0.07); put(trim, px, w.y0 + dy, pz, ax ? 0.06 : sx, sy, ax ? sx : 0.06); };
    fr(0, -0.12, w.w + 0.3, 0.12); fr(0, w.h, w.w + 0.3, 0.14); fr(-w.w / 2 - 0.07, -0.12, 0.14, w.h + 0.26); fr(w.w / 2 + 0.07, -0.12, 0.14, w.h + 0.26);
    { const [px, pz] = onWall(w.side, w.at, 0.16); if (!(style === 'nh' && w.h > 2.2)) put(style === 'nh' ? white : woodL, px, w.y0 - 0.16, pz, ax ? 0.3 : w.w + 0.4, 0.05, ax ? w.w + 0.4 : 0.3); }   // the sill
  }
  // the doors from inside: dark green panels, a fanlight, a white surround
  // (v1276) a half-round window on a wall: its glass, its radiating bars, a moulded arch round it
  const halfRound = (side, u, y, r, m = trim) => {
    const [, , nx, nz] = WALLS[side], [x, z] = onWall(side, u, 0.04), G2 = new THREE.Group(); G2.position.set(x, y, z); G2.rotation.y = Math.atan2(nx, nz); g.add(G2);
    G2.add(new THREE.Mesh(new THREE.CircleGeometry(r, 32, 0, Math.PI), sky));
    for (let k = 1; k < 6; k++) { const a = Math.PI * k / 6, bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, r, 0.03), m); bar.position.set(Math.cos(a) * r / 2, Math.sin(a) * r / 2, 0.02); bar.rotation.z = a - Math.PI / 2; G2.add(bar); }
    { const hub = new THREE.Mesh(new THREE.RingGeometry(r * 0.24, r * 0.3, 16, 1, 0, Math.PI), m); hub.position.z = 0.021; G2.add(hub); }
    { const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.13, 32, 1, 0, Math.PI), m); ring.position.z = 0.03; G2.add(ring); }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2 * r + 0.3, 0.07, 0.08), m); sill.position.set(0, -0.03, 0.03); G2.add(sill);
  };
  for (const d of doors) {
    const [, , nx] = WALLS[d.side], ax = !!nx, [x, z] = onWall(d.side, d.at, 0.05);
    if (style === 'rockland') {   // (v1276) the vestibule, as the photographs show it: mahogany doors and sidelights of glass, the great fanlight over
      const VW = 2.7, at = (u2, o) => onWall(d.side, d.at + u2, o), glassP = (u2, y, w2, h2) => { const [px, pz] = at(u2, 0.06), q = new THREE.Mesh(new THREE.PlaneGeometry(w2, h2), sky); q.position.set(px, y + h2 / 2, pz); q.rotation.y = Math.atan2(nx || 0, WALLS[d.side][3]); g.add(q); };
      { const [px, pz] = at(0, 0.03); put(MAH, px, floor, pz, ax ? 0.05 : VW, d.h + 0.7, ax ? VW : 0.05); }
      for (const k of [-1, 1]) { glassP(k * d.w / 4, floor + 0.95, d.w / 2 - 0.22, d.h - 1.25); glassP(k * (d.w / 2 + (VW - d.w) / 4), floor + 0.95, (VW - d.w) / 2 - 0.2, d.h - 1.25); }
      for (const u2 of [-VW / 2, -d.w / 2, 0, d.w / 2, VW / 2]) { const [px, pz] = at(u2, 0.09); put(MAH, px, floor, pz, ax ? 0.1 : 0.1, d.h + 0.2, ax ? 0.1 : 0.1); }
      { const [px, pz] = at(0, 0.1); put(MAH, px, floor + d.h + 0.05, pz, ax ? 0.14 : VW + 0.2, 0.2, ax ? VW + 0.2 : 0.14); }
      { const [px, pz] = at(d.w * 0.2, 0.12); put(brass, px, floor + 1.0, pz, 0.05, 0.22, 0.05); const [qx, qz] = at(-d.w * 0.2, 0.12); put(brass, qx, floor + 1.0, qz, 0.05, 0.22, 0.05); }
      halfRound(d.side, d.at, floor + d.h + 0.7, 1.1);   // (over the lintel outside: the same fanlight)
      continue;
    }
    const NHD = style === 'nh' || SWH;   // (v1279: Southwest Harbor's front door is white too, glazed, no fanlight)
    put(NHD ? white : mat([62, 88, 72], 0.45), x, floor, z, ax ? 0.08 : d.w, d.h, ax ? d.w : 0.08);
    if (NHD) { const [px, pz] = onWall(d.side, d.at, 0.09); put(sky, px, floor + 1.15, pz, ax ? 0.02 : d.w - 0.3, 0.85, ax ? d.w - 0.3 : 0.02); }   // (its glass)
    for (const [du, dy, hh] of NHD ? [[-d.w / 4, 0.2, 0.75], [d.w / 4, 0.2, 0.75]] : [[-d.w / 4, 0.25, 1.0], [d.w / 4, 0.25, 1.0], [-d.w / 4, 1.45, 1.0], [d.w / 4, 1.45, 1.0]]) { const [px, pz] = onWall(d.side, d.at + du, 0.1); put(NHD ? mat([246, 246, 240], 0.45) : mat([78, 106, 88], 0.45), px, floor + dy, pz, ax ? 0.03 : d.w / 2 - 0.18, hh, ax ? d.w / 2 - 0.18 : 0.03); }   // (its raised panels)
    const [fx, fz] = onWall(d.side, d.at, 0.05); if (!SWH) { const fan = new THREE.Mesh(new THREE.PlaneGeometry(d.w, 0.6), sky); fan.position.set(fx + (nx || 0) * 0.03, floor + d.h + 0.42, fz + WALLS[d.side][3] * 0.03); fan.rotation.y = Math.atan2(nx || 0, WALLS[d.side][3]); g.add(fan); }
    const CAS = SWH ? trim : white, CH = SWH ? 0.12 : 0.75;   // (Southwest Harbor: cased in stained wood, door height)
    for (const k of [-1, 1]) { const [px, pz] = onWall(d.side, d.at + k * (d.w / 2 + 0.12), 0.08); put(CAS, px, floor, pz, ax ? 0.12 : 0.24, d.h + CH + 0.15, ax ? 0.24 : 0.12); }
    { const [px, pz] = onWall(d.side, d.at, 0.08); put(CAS, px, floor + d.h + CH, pz, ax ? 0.14 : d.w + 0.5, 0.18, ax ? d.w + 0.5 : 0.14); }
    { const [px, pz] = onWall(d.side, d.at + d.w * 0.35, 0.12); put(brass, px, floor + 1.0, pz, 0.06, 0.06, 0.06); }
  }
  // ── (v1274) the bay: its sides and its half circle glazed, a low shelf of books under the glass, windows to tap
  const bayWins = [], bayPrints = [];
  if (BAY) {
    const SILL = floor + (bay.sill ?? 0.75), HEAD = ceil - (bay.head ?? 0.45), R = BAY.ring, spines = (() => {   // the shelf's face: book spines, drawn once
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#4a3020'; c.fillRect(0, 0, 256, 64);
      for (const y0 of [4, 34]) for (let x = 2; x < 254; ) { const t = 3 + rnd() * 6, h = 20 + rnd() * 8, b = BINDINGS[rnd() * BINDINGS.length | 0]; c.fillStyle = `rgb(${b})`; c.fillRect(x, y0 + 28 - h, t, h); x += t + 0.6; }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
    const shelfM = new THREE.MeshLambertMaterial({ map: spines, emissive: col([60, 50, 40]), emissiveMap: spines });
    for (let i = 0; i + 1 < R.length; i++) {
      const [ax0, az0] = R[i], [bx0, bz0] = R[i + 1], L = Math.hypot(bx0 - ax0, bz0 - az0); if (L < 0.05) continue;
      const mx = (ax0 + bx0) / 2, mz = (az0 + bz0) / 2; let nx = -(bz0 - az0) / L, nz = (bx0 - ax0) / L;
      if ((BAY.cx - BAY.ox * (BAY.r + 1) - mx) * nx + (BAY.cz - BAY.oz * (BAY.r + 1) - mz) * nz < 0) { nx = -nx; nz = -nz; }   // (facing in)
      const th = Math.atan2(nx, nz), band = (y0, y1, m) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.01, y1 - y0), m); q.position.set(mx, (y0 + y1) / 2, mz); q.rotation.y = th; g.add(q); return q; };
      band(floor, SILL, plaster); band(HEAD, ceil, plaster);
      const ww = bay.win ? Math.min(bay.win, L - 0.5) : style === 'neh' ? Math.min(0.8, L - 0.6) : L;   // (v1284, Northeast Harbor: a sash window in each face, bird prints between)   // (v1275, Rockland: a 6/6 window in each face, a pilaster between)
      if (bay.win || style === 'neh') {
        const tx = (bx0 - ax0) / L, tz = (bz0 - az0) / L, side = (L - ww) / 2, MU = style === 'neh' ? PINE : white;
        if (style === 'neh') { bayPrints.push([ax0 + nx * 0.02, az0 + nz * 0.02, nx, nz]);   // (the casing: pine, round the window)
          for (const k of [-1, 1]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.09, HEAD - SILL + 0.16, 0.05), PINE); q.position.set(mx + tx * k * (ww / 2 + 0.045) + nx * 0.03, (SILL + HEAD) / 2, mz + tz * k * (ww / 2 + 0.045) + nz * 0.03); q.rotation.y = th; g.add(q); } }
        for (const k of [-1, 1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(side + 0.01, HEAD - SILL), plaster); q.position.set(mx + tx * k * (ww + side) / 2, (SILL + HEAD) / 2, mz + tz * k * (ww + side) / 2); q.rotation.y = th; g.add(q); }
        if (bay.win) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.34, ceil - floor - 0.35, 0.14), white); pl.position.set(ax0 + nx * 0.07, floor + (ceil - floor - 0.35) / 2, az0 + nz * 0.07); pl.rotation.y = th; g.add(pl); }   // the Doric pilaster
        for (const f of [1 / 3, 2 / 3]) for (const yy of [SILL + (HEAD - SILL) * 0.25, SILL + (HEAD - SILL) * 0.75]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, (HEAD - SILL) / 2, 0.03), MU); m.position.set(mx + tx * (f - 0.5) * ww, yy, mz + tz * (f - 0.5) * ww); g.add(m); }   // (its muntins)
        { const m = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.05, 0.05), MU); m.position.set(mx, (SILL + HEAD) / 2, mz); m.rotation.y = th; g.add(m); }
      }
      const gp = new THREE.Mesh(new THREE.PlaneGeometry(ww, HEAD - SILL), glassM); gp.position.set(mx, (SILL + HEAD) / 2, mz); gp.rotation.y = th; gp.renderOrder = 2; g.add(gp);
      if (!bay.win && style !== 'neh') put(white, ax0, SILL, az0, 0.09, HEAD - SILL, 0.09);   // the mullion
      { const hd = new THREE.Mesh(new THREE.BoxGeometry(L + 0.04, 0.1, 0.08), style === 'neh' ? PINE : white); hd.position.set(mx, HEAD, mz); hd.rotation.y = th; g.add(hd); }   // (the head)
      // the shelf of reference books under it: its top, and its face of spines
      const top = new THREE.Mesh(new THREE.BoxGeometry(L + 0.02, 0.04, 0.38), style === 'neh' ? PINE : OAKB); top.position.set(mx + nx * 0.19, SILL - 0.06, mz + nz * 0.19); top.rotation.y = th; g.add(top);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(L, SILL - floor - 0.14), shelfM); face.position.set(mx + nx * 0.38, floor + (SILL - floor - 0.14) / 2 + 0.06, mz + nz * 0.38); face.rotation.y = th; g.add(face);
      spines.repeat.set(1, 1);
      bayWins.push({ x: mx, z: mz, nx, nz, half: ww / 2, y0: SILL, y1: HEAD, stand: { u: mx + nx * 1.3, v: mz + nz * 1.3 } });
    }
  }
  const books = [], bands = [];   // [x, y, z, w (along), h, d, along x or z, colour]
  const blocks = [];
  // ── the window seats: a cushioned seat in each window's bay, up to its sill
  const CUSH = mat([92, 104, 120], 0.35);
  for (const w of style === 'camden' ? windows : []) {
    const [, , nx] = WALLS[w.side], ax = !!nx, [x, z] = onWall(w.side, w.at, 0.27), top = Math.min(w.y0 - 0.17, floor + 0.46);
    put(white, x, floor, z, ax ? 0.5 : w.w + 0.2, top - floor - 0.08, ax ? w.w + 0.2 : 0.5);
    put(CUSH, x, top - 0.08, z, ax ? 0.48 : w.w + 0.1, 0.09, ax ? w.w + 0.1 : 0.48);
    const [cx, cz] = onWall(w.side, w.at, 0.06); put(CUSH, cx, top, cz, ax ? 0.1 : w.w, 0.34, ax ? w.w : 0.1);   // (a back cushion against the window)
    blocks.push(ax ? [x - 0.3, x + 0.3, z - w.w / 2 - 0.1, z + w.w / 2 + 0.1] : [x - w.w / 2 - 0.1, x + w.w / 2 + 0.1, z - 0.3, z + 0.3]);
  }
  // ── the bookcases: wherever a wall has 0.9 m clear between its windows and doors, floor to 2.5 m, seven shelves
  const CASE_W = style === 'neh' ? PINE : style === 'nh' || style === 'camden' ? mat([236, 236, 230], 0.45) : SWH ? mat([140, 92, 52], 0.32) : wood, CASE_WL = style === 'neh' ? mat([214, 164, 100], 0.32) : style === 'nh' || style === 'camden' ? mat([244, 244, 238], 0.45) : SWH ? mat([166, 114, 66], 0.32) : woodL, CASE_B = style === 'nh' || style === 'camden' ? mat([214, 216, 210], 0.4) : mat([70, 44, 26], 0.25);   // (v1278: North Haven's are white, built in)
  const CASE_H = style === 'neh' ? 1.55 : style === 'rockland' ? 2.1 : style === 'nh' ? 2.35 : SWH ? 1.2 : style === 'camden' ? 2.1 : 2.5, CASE_D = 0.34, SHELVES = style === 'neh' ? 5 : style === 'rockland' ? 6 : SWH ? 4 : 7;   // (Southwest Harbor: low cases, things stood on them)   // (Northeast Harbor: lower, the bird paintings over them)
  function bookcase(side, u0, u1, art = false) {
    const [, , nx, nz] = WALLS[side], ax = !!nx, L = u1 - u0, um = (u0 + u1) / 2;
    const at = (u, o) => onWall(side, u, o);
    { const [x, z] = at(um, CASE_D / 2); put(CASE_W, x, floor, z, ax ? CASE_D : L, 0.12, ax ? L : CASE_D); }   // its plinth
    { const [x, z] = at(um, CASE_D / 2 + 0.02); put(CASE_W, x, floor + CASE_H, z, ax ? CASE_D + 0.06 : L + 0.06, 0.1, ax ? L + 0.06 : CASE_D + 0.06); }   // its top
    { const [x, z] = at(um, 0.02); put(CASE_B, x, floor, z, ax ? 0.03 : L, CASE_H, ax ? L : 0.03); }   // its back
    const bays = Math.max(1, Math.round(L / 0.9)), bw = L / bays;
    for (let k = 0; k <= bays; k++) { const [x, z] = at(u0 + k * bw, CASE_D / 2); put(CASE_WL, x, floor, z, ax ? CASE_D : 0.04, CASE_H, ax ? 0.04 : CASE_D); }   // the uprights
    for (let s = 0; s < SHELVES; s++) {
      const y = floor + 0.12 + s * (CASE_H - 0.2) / SHELVES;
      { const [x, z] = at(um, CASE_D / 2); put(CASE_WL, x, y - 0.025, z, ax ? CASE_D : L, 0.025, ax ? L : CASE_D); }
      for (let k = 0; k < bays; k++) {   // the books along this bay's shelf, now and then a gap or one lying flat
        let u = u0 + k * bw + 0.03; const end = u0 + (k + 1) * bw - 0.03;
        const fill = 0.75 + rnd() * 0.25, stop = u + (end - u) * fill;
        while (u < stop) {
          const t = 0.018 + rnd() * 0.035, h = Math.min(0.3, 0.17 + rnd() * 0.13), d = 0.16 + rnd() * 0.08;
          if (u + t > stop) break;
          const c = BINDINGS[rnd() * BINDINGS.length | 0], v = 0.8 + rnd() * 0.35, colr = c.map(x => Math.min(255, x * v));
          const [x, z] = at(u + t / 2, 0.06 + d / 2);
          books.push([x, y, z, t, h, d, ax, colr]);
          if (rnd() < 0.45) bands.push([x, y + h * (0.72 + rnd() * 0.12), z, t + 0.002, 0.012, d + 0.004, ax]);   // (gilt lettering's band, up the spine)
          u += t + (rnd() < 0.04 ? 0.03 + rnd() * 0.08 : 0.001);
        }
      }
    }
    const [bx0, bz0] = at(u0, 0), [bx1, bz1] = at(u1, CASE_D + 0.05);
    blocks.push([Math.min(bx0, bx1), Math.max(bx0, bx1), Math.min(bz0, bz1), Math.max(bz0, bz1)]);
    if (art) for (let k = 0, n = Math.max(1, Math.floor(L / 1.6)); k < n; k++) birdPrint(side, u0 + L * (k + 0.5) / n, floor + CASE_H + 0.25);   // (paintings of birds over them)
  }
  // (v1274) a framed painting of a bird: the reading room's Carroll Tyson birds of Mount Desert Island (in spirit: drawn here,
  // not his), each a different bird on a cream ground, in a gilt-and-black frame
  let birdN = 0;
  function birdPrint(side, u, y, fw = 0.62, fh = 0.78, paint = null) { const [, , nx, nz] = WALLS[side], [x, z] = onWall(side, u, 0.03); birdAt(x, z, nx, nz, y, fw, fh, paint); }
  // (v1287) Carroll Tyson's plates over the magazines in Northeast Harbor's reading room, in the order the user's photograph
  // shows them: the snowy owl on its rock, the hawk bent over its prey on a dead snag, the great blue heron with its wings
  // half raised among the reeds, the osprey standing. Each drawn from the plate's bird, pose and setting

  function birdAt(x, z, nx, nz, y, fw, fh, paint = null) {
    const k = birdN++;
    const cv = document.createElement('canvas'); cv.width = paint ? 240 : 96; cv.height = paint ? 320 : 120; const c = cv.getContext('2d');
    if (paint) paint(c, 240, 320); else {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, 96, 120);
    c.strokeStyle = '#6b5a40'; c.lineWidth = 3; c.beginPath(); c.moveTo(8, 92 - (k % 3) * 6); c.quadraticCurveTo(50, 80, 90, 96); c.stroke();   // the branch
    const P = [['#3a5f8f', '#c8683a'], ['#8a2a22', '#3a3028'], ['#e0b830', '#2a2a2a'], ['#5a4a3a', '#e8e0d0'], ['#2f6a5a', '#d8c070'], ['#404850', '#f0ece4']][k % 6];
    c.fillStyle = P[0]; c.beginPath(); c.ellipse(48, 64, 22, 14, -0.4, 0, Math.PI * 2); c.fill();   // body
    c.beginPath(); c.arc(66, 46, 10, 0, Math.PI * 2); c.fill();   // head
    c.fillStyle = P[1]; c.beginPath(); c.ellipse(46, 70, 14, 8, -0.4, 0, Math.PI * 2); c.fill();   // breast
    c.fillStyle = P[0]; c.beginPath(); c.moveTo(30, 70); c.lineTo(8, 84); c.lineTo(14, 72); c.fill();   // tail
    c.fillStyle = '#d0a030'; c.beginPath(); c.moveTo(75, 44); c.lineTo(86, 47); c.lineTo(75, 50); c.fill();   // beak
    c.fillStyle = '#111'; c.beginPath(); c.arc(69, 44, 1.8, 0, Math.PI * 2); c.fill(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.08, fh + 0.08, 0.03), mat(paint ? [54, 38, 26] : [24, 22, 20], 0.3)); fr.position.set(x, y + 0.05 + fh / 2, z); fr.rotation.y = Math.atan2(nx, nz); g.add(fr);   // the frame, black (Tyson's: dark walnut)
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshLambertMaterial({ map: t, emissive: col([90, 86, 76]), emissiveMap: t }));
    pic.position.set(x + nx * 0.02, y + 0.05 + fh / 2, z + nz * 0.02); pic.rotation.y = Math.atan2(nx, nz); g.add(pic);
  }
  const keepClear = [];   // (wall lengths a room keeps for other things: Northeast Harbor's fireplace; Rockland's, v1276)
  const NEHP = style === 'neh' && part != null;   // (v1286: Northeast Harbor in two rooms, the lobby by the porch (z+) and the reading room with the bay (z-))
  const FIRE = NEHP ? { side: 'x-', at: (part - zi) / 2 + 0.3, w: 3.4, rack: false } : { side: 'x-', at: 0, w: 6.0, rack: true };
  const NEH_TABLES = NEHP ? [[-xi + 2.0, zi - 2.2]] : [[-xi * 0.25, -zi * 0.45], [-xi * 0.25, zi * 0.15]];
  const DARKN = mat([30, 32, 36], 0.2), SCREENN = new THREE.MeshBasicMaterial({ color: col([150, 176, 200]) });
  if (style === 'neh') keepClear.push(FIRE);
  if (part != null) { WALLS.p = [0, part + 0.1, 0, 1, 2 * xi]; keepClear.push({ side: 'p', at: 0, w: NEHP ? 2.6 : 0.9 }, { side: 'x-', at: part, w: 0.3 }, { side: 'x+', at: part, w: 0.3 }); }
  if (NEHP) { WALLS.q = [0, part - 0.1, 0, -1, 2 * xi]; keepClear.push({ side: 'q', at: 0, w: 2.6 }, { side: 'p', at: -xi + 1.6, w: 3.2 }); }   // (the reading room's side of the cross wall; a gap on its south wall for the newspapers; the lobby's sofa wall)
  // (v1276, Rockland) its north wall is the fireplace's; its hall (between the iron screens) keeps its walls for the
  // vestibule, the desk and a painting
  // (v1279, Southwest Harbor) the chimney breast on the south wall; the way through to the newer rooms in the west wall,
  // and the carved board beside it
  const SWF = 0, SWO = WAY_AT, SWP = 3.55, SWC = -3.15, SWOW = WAY_W, SWM = -2.15, SWMW = 4.9, SWT = 2.55;   // (v1280: the fireplace in the middle of the south wall, as the photographs show it; the glass case under the west window)
  if (SWH) keepClear.push({ side: 'z+', at: SWF, w: 3.1 }, { side: 'z+', at: SWC, w: 1.45 }, { side: 'x-', at: SWO, w: SWOW + 0.2 }, { side: 'x-', at: SWP, w: 1.0 },
    { side: 'x-', at: SWM, w: SWMW }, { side: 'x-', at: SWT, w: 0.9 }, { side: 'x+', at: 0.95, w: 0.45 });   // (v1292: the magazine wall, the tall case, the door's sidelight)
  if (style === 'camden') keepClear.push({ side: 'z-', at: 0, w: 2.4 }, { side: 'x+', at: 0.1, w: 2.8 }, { side: 'x-', at: 0, w: 3.2 });   // (v1282: the fireplace, the stair alcove, the doorway's pavilion)
  if (style === 'rockland') keepClear.push({ side: 'z-', at: 0, w: 2 * xi }, { side: 'x-', at: (RZN + RZS) / 2, w: RZS - RZN }, { side: 'x+', at: (RZN + RZS) / 2, w: RZS - RZN });
  // the periodicals: display shelves of magazines face out, five sloping tiers, each with a masthead along its top
  const mast = [];
  function magRack(side, u0, u1) {
    const [, , nx] = WALLS[side], ax = !!nx, L = u1 - u0, um = (u0 + u1) / 2, at = (u, o) => onWall(side, u, o), RH = NEHP ? 1.95 : 1.9;
    { const [x, z] = at(um, 0.02); put(mat([70, 44, 26], 0.25), x, floor, z, ax ? 0.03 : L, RH, ax ? L : 0.03); }
    { const [x, z] = at(um, 0.2); put(CASE_W, x, floor, z, ax ? 0.4 : L, 0.12, ax ? L : 0.4); put(CASE_W, x, floor + RH, z, ax ? 0.42 : L + 0.04, 0.06, ax ? L + 0.04 : 0.42); }
    for (const u of [u0, u1]) { const [x, z] = at(u, 0.2); put(CASE_WL, x, floor, z, ax ? 0.4 : 0.04, RH, ax ? 0.04 : 0.4); }
    const n = Math.max(1, Math.floor((L - 0.08) / 0.27));
    for (let t = 0; t < 5; t++) {
      const y = floor + 0.2 + t * 0.34;
      { const [x, z] = at(um, 0.3); put(CASE_WL, x, y, z, ax ? 0.04 : L, 0.05, ax ? L : 0.04); }   // (the lip the magazines stand on)
      for (let k = 0; k < n; k++) {
        if (rnd() < 0.08) continue;
        const u = u0 + 0.04 + (L - 0.08) * (k + 0.5) / n, [x, z] = at(u, 0.27), c = BINDINGS[rnd() * BINDINGS.length | 0].map(v => Math.min(255, v * (1.1 + rnd() * 0.5)));
        books.push([x, y + 0.02, z, 0.21, 0.28, 0.012, ax, c]);
        mast.push([x, y + 0.24, z, 0.2, 0.035, 0.016, ax]);
      }
    }
    const [bx0, bz0] = at(u0, 0), [bx1, bz1] = at(u1, 0.45);
    blocks.push([Math.min(bx0, bx1), Math.max(bx0, bx1), Math.min(bz0, bz1), Math.max(bz0, bz1)]);
  }
  const tysonAt = [];
  for (const side of Object.keys(WALLS)) {
    const L = WALLS[side][4], open = [...windows.filter(w => !(SWH && w.y0 - floor >= CASE_H)), ...doors, ...(bay ? [bay] : []), ...keepClear].filter(o => o.side === side).map(o => [o.at - o.w / 2 - 0.3, o.at + o.w / 2 + 0.3]).sort((a, b) => a[0] - b[0]);
    let u = -L / 2 + 0.05;
    for (const [a, b] of [...open, [L / 2 - 0.05, Infinity]]) { if (a - u >= 0.9) { const mags = side === 'x-' && ((style === 'camden' && (u + a) / 2 > 2.5) || (NEHP && (u + a) / 2 < part)); (mags ? magRack : bookcase)(side, u, a, style === 'neh'); if (mags && NEHP) for (let k = 0, n = Math.max(1, Math.floor((a - u) / 0.9)); k < n; k++) tysonAt.push(u + (a - u) * (k + 0.5) / n); } u = Math.max(u, b); }
  }  // (v1287) Tyson's plates in the photograph's order: from the chimney breast rightwards (as you face it) the owl, the hawk,
  // the heron, the osprey; any left of it carry on the sequence
  if (tysonAt.length) { const fz = onWall('x-', FIRE.at, 0)[1], zOf = u => onWall('x-', u, 0)[1], R = tysonAt.filter(u => zOf(u) < fz).sort((p, q) => zOf(q) - zOf(p)), Lf = tysonAt.filter(u => zOf(u) >= fz).sort((p, q) => zOf(p) - zOf(q));
    [...R, ...Lf].forEach((u, k) => birdPrint('x-', u, floor + 2.12, 0.66, 0.86, TYSON[k % TYSON.length])); }

  if (style === 'camden') {
  // ── (v1282) the Reading Room as it is today, from the library's own map of the floor (on a stand by the door, photographed
  // 2024-26) and visitors' photographs on Google Maps (2018-2026): the barrel vault lit from the cornice, two brass
  // chandeliers; the harbour (south) end a round-arched window between two tall ones over a window seat; the north end the
  // fireplace between two windows, a ship over it; white cases under ship paintings down the long walls; the Main Street
  // doorway in a white pedimented pavilion; across from it the stair alcove behind two columns. Two groups of armchairs
  // on red rugs, round tables with Windsor chairs, the computer table (Special Collections), the reference desk.
  const tex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const flat = (t, w, h, x, y, z, ry = 0) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, emissive: col([70, 66, 60]), emissiveMap: t })); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); return q; };
  const CREAM = mat([236, 230, 214], 0.45), WIN = mat([60, 40, 26], 0.3), TBL = mat([150, 100, 56], 0.32);
  // the vault: a segment of a cylinder from cornice to cornice, the end walls filled up to it; the light along its springs
  { const R = (xi * xi + vault * vault) / (2 * vault), yc = ceil + vault - R, N = 28, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const x = -xi + 2 * xi * i / N, y = yc + Math.sqrt(R * R - x * x); pos.push(x, y, -zi, x, y, zi); }
    for (let i = 0; i < N; i++) { const a = 2 * i; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }   // (wound to face down into the room)
    const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); vg.setIndex(idx); vg.computeVertexNormals();
    const VM = new THREE.MeshLambertMaterial({ color: col([246, 236, 212]), emissive: col([178, 168, 146]), side: THREE.DoubleSide }); g.add(new THREE.Mesh(vg, VM));
    const lu = new THREE.Shape(); lu.moveTo(-xi, 0); for (let i = 1; i <= N; i++) { const x = -xi + 2 * xi * i / N; lu.lineTo(x, yc + Math.sqrt(R * R - x * x) - ceil); } lu.lineTo(-xi, 0);
    for (const sz of [-1, 1]) { const m2 = new THREE.Mesh(new THREE.ShapeGeometry(lu, 4), plaster); m2.material.side = THREE.DoubleSide; m2.position.set(0, ceil, sz * (zi - 0.005)); g.add(m2); }
    const glowT = tex(4, 64, (c, w, h) => { const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,220,160,0.9)'); gr.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const GL = new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.6 });
    for (const sx of [-1, 1]) { const x1 = sx * (xi - 1.1), y1 = yc + Math.sqrt(R * R - x1 * x1) - 0.01, gp = [sx * (xi - 0.02), ceil + 0.01, -zi, sx * (xi - 0.02), ceil + 0.01, zi, x1, y1, zi, x1, y1, -zi];
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); gg.setIndex([0, 1, 2, 0, 2, 3]); const k = new THREE.Mesh(gg, GL); k.renderOrder = 3; g.add(k);
      put(lamp, sx * (xi - 0.2), ceil + 0.005, 0, 0.06, 0.02, 2 * zi - 0.2); } }
  // the round-arched head of the harbour window, over its middle light
  { const mw = windows.find(w => w.arch); if (mw) halfRound(mw.side, mw.at, mw.y0 + mw.h, mw.w / 2, white); }
  // a painting: a ship under sail, a gilt frame
  const shipPic = (sd, sky = '#c8d4d8') => tex(160, 120, (c, w, h) => { let s3 = sd; const r3 = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647; c.fillStyle = '#9a7a38'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a4420'; c.fillRect(6, 6, w - 12, h - 12);
    const gr = c.createLinearGradient(0, 10, 0, h - 10); gr.addColorStop(0, sky); gr.addColorStop(0.62, '#e0dcc8'); gr.addColorStop(0.64, '#4a6270'); gr.addColorStop(1, '#2a3a44'); c.fillStyle = gr; c.fillRect(10, 10, w - 20, h - 20);
    const sx = 40 + r3() * 60, sy = h * 0.66; c.fillStyle = '#2a2220'; c.beginPath(); c.moveTo(sx - 26, sy - 4); c.lineTo(sx + 30, sy - 4); c.lineTo(sx + 22, sy + 4); c.lineTo(sx - 20, sy + 4); c.fill();
    c.fillStyle = '#efe8d6'; for (const [mx, top2] of [[sx - 12, 26], [sx + 4, 20], [sx + 18, 30]]) { c.fillRect(mx, top2, 1.5, sy - 4 - top2); for (let k = 0; k < 3; k++) c.fillRect(mx - 9 + k, top2 + 4 + k * 11, 18 - 2 * k, 9); } });
  const hang = (side, u, y, w, h, sd) => { const [, , nx, nz] = WALLS[side], [px, pz] = onWall(side, u, 0.03); flat(shipPic(sd), w, h, px, y, pz, Math.atan2(nx, nz)); };
  for (const [side, u] of [['x-', 5.9], ['x-', -5.9], ['x-', 2.45], ['x-', -2.45], ['x+', 6.0], ['x+', -6.0]]) hang(side, u, floor + CASE_H + 0.6, 0.95, 0.7, 7 + (u * 10 | 0));
  // ship models up on the cases either side of the harbour window
  for (const sx of [-1, 1]) { const S3 = new THREE.Group(); S3.position.set(sx * (xi - 1.4), floor + CASE_H + 0.1, zi - 0.22); g.add(S3);
    put(WIN, 0, 0.12, 0, 0.9, 0.14, 0.18, S3); put(WIN, 0, 0, 0, 0.06, 0.12, 0.06, S3); for (const [mx, mh] of [[-0.2, 0.7], [0.15, 0.8]]) { put(WIN, mx, 0.26, 0, 0.02, mh, 0.02, S3); put(mat([238, 232, 216], 0.45), mx + 0.02, 0.34, 0, 0.3, mh * 0.75, 0.01, S3); } }
  // the north end: the fireplace, white, its black marble slips, the fire; the clock on the shelf, a ship over it, two sconces
  { const zf = -zi + 0.02, FW = 2.0;
    put(white, 0, floor, zf + 0.12, FW, 1.38, 0.24); put(mat([28, 26, 26], 0.3), 0, floor, zf + 0.25, 1.25, 1.02, 0.03); put(mat([12, 10, 10], 0.2), 0, floor + 0.08, zf + 0.265, 0.85, 0.72, 0.02);
    const fire = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ color: col([255, 150, 60]), transparent: true, opacity: 0.85 })); fire.position.set(0, floor + 0.25, zf + 0.28); g.add(fire);
    put(white, 0, floor + 1.38, zf + 0.16, FW + 0.24, 0.07, 0.34); put(mat([90, 30, 26], 0.4), 0, floor, zf + 0.28, FW + 0.6, 0.02, 0.9);   // (the shelf; the hearth)
    put(WIN, 0, floor + 1.45, zf + 0.18, 0.3, 0.42, 0.12); const dial = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), new THREE.MeshBasicMaterial({ color: col([240, 234, 216]) })); dial.position.set(0, floor + 1.74, zf + 0.245); g.add(dial);
    flat(shipPic(41, '#b8c4c8'), 1.4, 1.0, 0, floor + 2.35, zf + 0.04, 0);
    for (const sx of [-1, 1]) { put(brass, sx * 1.15, floor + 1.85, zf + 0.06, 0.08, 0.3, 0.06); for (const k of [-1, 1]) put(lamp, sx * 1.15 + k * 0.1, floor + 2.1, zf + 0.14, 0.03, 0.12, 0.03); }
    blocks.push([-FW / 2 - 0.3, FW / 2 + 0.3, -zi, -zi + 0.9]); }
  // the Main Street doorway's pavilion: pilasters, an entablature, a pediment over
  { const d0 = doors[0], [px, pz] = onWall(d0.side, d0.at, 0.15);
    for (const k of [-1, 1]) { put(white, px, floor, pz + k * 1.4, 0.3, 2.9, 0.34); put(white, px + 0.02, floor + 2.78, pz + k * 1.4, 0.34, 0.12, 0.42); }
    put(white, px + 0.02, floor + 2.9, pz, 0.36, 0.3, 3.2);
    const pd = new THREE.Shape(); pd.moveTo(-1.7, 0); pd.lineTo(1.7, 0); pd.lineTo(0, 0.42); pd.lineTo(-1.7, 0); const pg2 = new THREE.ExtrudeGeometry(pd, { depth: 0.3, bevelEnabled: false }); pg2.rotateY(Math.PI / 2); pg2.translate(px - 0.13, floor + 3.2, pz); g.add(new THREE.Mesh(pg2, white)); }
  // the stair alcove across the room (to the history center and the lower floors): its two columns, the stair beyond
  { const OW = 2.4, [vx, vz] = onWall('x+', 0.1, 0.012), view = tex(160, 200, (c, w, h) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8b4a8'; c.fillRect(0, h - 40, w, 40);
      c.fillStyle = '#9a9a98'; c.fillRect(14, 70, 40, 90); c.fillStyle = '#7a7a78'; c.fillRect(33, 70, 2, 90); c.fillStyle = '#c02020'; c.fillRect(22, 52, 24, 14); c.fillStyle = '#fff'; c.font = 'bold 12px sans-serif'; c.fillText('E', 30, 64);
      for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? '#c8bca0' : '#a89c80'; c.fillRect(80 + k * 6, 110 + k * 6, w - 80 - k * 6, 6); } c.fillStyle = '#6a4a2a'; c.fillRect(76, 96, w - 76, 4); });
    flat(view, OW, ceil - 0.35 - floor, vx, (ceil - 0.35 + floor) / 2, vz, -Math.PI / 2);
    for (const k of [-1, 1]) { const cz = 0.1 + k * (OW / 2 + 0.05), cx = xi - 0.22, CH = ceil - 0.35 - floor;
      const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, CH - 0.5, 20), white); cl.position.set(cx, floor + 0.25 + (CH - 0.5) / 2, cz); g.add(cl);
      put(white, cx, floor, cz, 0.42, 0.25, 0.42); put(white, cx, floor + CH - 0.25, cz, 0.46, 0.25, 0.46); blocks.push([cx - 0.3, cx + 0.3, cz - 0.3, cz + 0.3]); } }
  // two chandeliers, brass, eight candle arms, hung from the vault
  for (const zc of [-5.0, 5.0]) { const yt = ceil + vault - 0.02, yb = floor + 2.75;
    put(brass, 0, yb + 0.5, zc, 0.025, yt - yb - 0.5, 0.025); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), brass); ball.position.set(0, yb + 0.28, zc); g.add(ball); put(brass, 0, yb, zc, 0.05, 0.5, 0.05);
    for (const [r2, y2, n2] of [[0.62, yb + 0.32, 8], [0.36, yb + 0.62, 6]]) for (let k = 0; k < n2; k++) { const a = k / n2 * Math.PI * 2, ax = Math.cos(a) * r2, az = Math.sin(a) * r2;
      const arm = put(brass, ax / 2, y2, zc + az / 2, 0.02, 0.02, r2); arm.rotation.y = Math.atan2(ax, az); put(brass, ax, y2, zc + az, 0.1, 0.03, 0.1); put(white, ax, y2 + 0.03, zc + az, 0.03, 0.12, 0.03); put(lamp, ax, y2 + 0.15, zc + az, 0.025, 0.05, 0.025); } }
  // the furniture
  const rugT = tex(128, 192, (c, w, h) => { let s3 = 11; const r3 = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647; c.fillStyle = '#7a1c1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e2a44'; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = '#8a2420'; c.fillRect(16, 16, w - 32, h - 32);
    for (let k = 0; k < 260; k++) { c.fillStyle = ['#c8a060', '#1e2a44', '#e0d0b0', '#5a1410', '#3a5a6a'][k % 5]; c.fillRect(16 + r3() * (w - 36), 16 + r3() * (h - 36), 3, 3); }
    c.strokeStyle = '#d8b878'; c.lineWidth = 3; c.beginPath(); c.ellipse(w / 2, h / 2, 26, 44, 0, 0, Math.PI * 2); c.stroke(); });
  const RUG = new THREE.MeshLambertMaterial({ map: rugT });
  const UPH = [mat([150, 92, 88], 0.3), mat([214, 204, 186], 0.35), mat([150, 70, 46], 0.3), mat([196, 160, 128], 0.32)];
  const armchair = (x, z, face, m) => { const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(m, 0, 0.1, 0, 0.84, 0.32, 0.84, c); put(m, 0, 0.42, -0.04, 0.6, 0.12, 0.64, c); put(m, 0, 0.1, 0.34, 0.84, 0.86, 0.18, c); for (const a of [-1, 1]) put(m, a * 0.35, 0.1, 0, 0.16, 0.56, 0.84, c);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(wood, a * 0.34, 0, b * 0.34, 0.05, 0.1, 0.05, c); blocks.push([x - 0.5, x + 0.5, z - 0.5, z + 0.5]); };
  const faceTo = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z));
  for (const [gx, gz, k0] of [[0.3, 5.3, 0], [0.2, -5.6, 2]]) {
    const rg = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.2), RUG); rg.rotation.x = -Math.PI / 2; rg.position.set(gx, floor + 0.012, gz); g.add(rg);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), TBL); t.position.set(gx, floor + 0.46, gz); g.add(t); put(WIN, gx, floor, gz, 0.08, 0.44, 0.08);
    let k = k0; for (const [dx, dz] of [[-1.0, -1.05], [1.0, -1.05], [-1.0, 1.05], [1.0, 1.05]]) armchair(gx + dx, gz + dz, faceTo(gx + dx, gz + dz, gx, gz), UPH[k++ % 4]);
    blocks.push([gx - 0.5, gx + 0.5, gz - 0.5, gz + 0.5]); }
  const windsor = (x, z, face) => { const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(WIN, 0, 0.43, 0, 0.44, 0.05, 0.42, c); for (const [a, b] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) put(WIN, a, 0, b, 0.035, 0.43, 0.035, c);
    for (const a of [-0.16, -0.08, 0, 0.08, 0.16]) put(WIN, a, 0.48, 0.19, 0.018, 0.42, 0.018, c);
    const rl = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 14, Math.PI), WIN); rl.position.set(0, 0.88, 0.17); rl.rotation.z = 0; c.add(rl); blocks.push([x - 0.28, x + 0.28, z - 0.28, z + 0.28]); };
  const roundT = (x, z, n = 4, r = 0.5) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.045, 28), TBL); t.position.set(x, floor + 0.74, z); g.add(t); put(WIN, x, floor, z, 0.12, 0.72, 0.12); put(WIN, x, floor, z, 0.6, 0.05, 0.6);
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + 0.4, cx = x + Math.cos(a) * (r + 0.32), cz = z + Math.sin(a) * (r + 0.32); windsor(cx, cz, faceTo(cx, cz, x, z)); } blocks.push([x - r - 0.05, x + r + 0.05, z - r - 0.05, z + r + 0.05]); };
  for (const [x, z, n] of [[-3.9, 8.9, 3], [-3.3, 3.9, 4], [3.8, 6.2, 4], [3.8, 3.4, 3], [3.6, -8.3, 4]]) roundT(x, z, n);
  // the book you can open (Renascence, v1273): on the round table by the Main Street windows
  if (special && !special.mesh) { const bx = -3.3 + 0.12, bz = 3.9 - 0.05, cov = mat([128, 26, 30], 0.35), pgm = new THREE.MeshLambertMaterial({ color: col([246, 238, 216]), emissive: col([60, 54, 40]) });
    put(cov, bx, floor + 0.765, bz, 0.32, 0.008, 0.46); const pages = put(pgm, bx, floor + 0.773, bz, 0.3, 0.018, 0.44); put(mat([200, 160, 60], 0.4), bx + 0.02, floor + 0.792, bz + 0.12, 0.012, 0.002, 0.3);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: col([255, 224, 150]), transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending })); glow.rotation.x = -Math.PI / 2; glow.position.set(bx, floor + 0.8, bz); g.add(glow);
    special.mesh = pages; special.glow = glow; special.u = bx; special.v = bz; special.stand = { u: -1.9, v: 3.9 }; }
  // the computer table (Special Collections), its screens both sides, office chairs
  { const DARK = mat([30, 32, 36], 0.2), SCREEN = new THREE.MeshBasicMaterial({ color: col([150, 176, 200]) }), tx = -3.4, tz = -5.5, TL = 4.4;
    put(TBL, tx, floor + 0.72, tz, 0.9, 0.05, TL); put(WIN, tx, floor, tz, 0.8, 0.7, TL - 0.2);
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const z2 = tz - TL / 2 + TL * (k + 0.5) / 4, mx = tx + sx * 0.12;
      put(DARK, mx, floor + 0.77, z2, 0.04, 0.3, 0.46); put(SCREEN, mx + sx * 0.025, floor + 0.8, z2, 0.01, 0.26, 0.42);
      const ch = new THREE.Group(); ch.position.set(tx + sx * 0.8, floor, z2); g.add(ch); put(DARK, 0, 0.05, 0, 0.5, 0.04, 0.06, ch); put(DARK, 0, 0.05, 0, 0.06, 0.04, 0.5, ch); put(DARK, 0, 0.07, 0, 0.05, 0.36, 0.05, ch);
      put(mat([40, 50, 64], 0.3), 0, 0.43, 0, 0.46, 0.07, 0.44, ch); put(mat([40, 50, 64], 0.3), sx * 0.23, 0.5, 0, 0.06, 0.48, 0.42, ch); }
    blocks.push([tx - 1.1, tx + 1.1, tz - TL / 2 - 0.1, tz + TL / 2 + 0.1]); }
  // the reference desk, an L by the alcove
  { const DK = mat([230, 226, 214], 0.4), TOP = mat([120, 80, 44], 0.3);
    put(DK, 3.7, floor, -3.2, 0.6, 1.0, 2.5); put(TOP, 3.65, floor + 1.0, -3.2, 0.75, 0.04, 2.6); put(DK, 4.55, floor, -2.2, 1.6, 1.0, 0.6); put(TOP, 4.55, floor + 1.0, -2.2, 1.7, 0.04, 0.75);
    windsor(4.6, -3.2, -Math.PI / 2); blocks.push([3.3, xi, -4.6, -1.8]); }
  }
  if (style === 'neh') {
  // ── (v1274) Northeast Harbor Library (2007). From a 2016 visit (libraryvisitsproject.blogspot.com): "A curved window wall
  // embraces a couch and easy chairs", reference shelves under the windows, large Audubon prints between them, five
  // computers on "a hexagonal table in the center of the space", a room with a fireplace and newspapers hung on "classic
  // library newspaper sticks". From the Bangor Daily News (2024): in the reading room, twenty paintings of birds of Mount
  // Desert Island by Carroll Tyson. Gathered here in one room; where each thing stands, the colours and the floor: guesses.
  // (v1284) and now from photographs (travelertina.blog, "The Libraries of Mount Desert Island", 2023): the curved window
  // wall a row of pine-cased sash windows, bird prints in black frames two high between them, low pine shelves under; a
  // brown leather sectional and armchairs, ginger-jar lamps, big plants; sage walls, beige carpet, pine cases; the
  // fireplace a pine chimneypiece, a painted map of Mount Desert Island over the mantel, decoys on it, a glass-fronted fire
  const SOFA = mat([112, 62, 36], 0.28), SOFA2 = mat([126, 72, 42], 0.28), OAK = PINE;
  for (const [x, z, nx, nz] of bayPrints) for (const y of [floor + 0.95, floor + 1.62]) birdAt(x, z, nx, nz, y, 0.36, 0.48);
  const pillow = (c, x, y, z, m) => { const q = put(m, x, y, z, 0.42, 0.38, 0.12, c); q.rotation.x = -0.25; };
  const stripeT = (() => { const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; const c = cv.getContext('2d'); for (let y = 0; y < 32; y += 4) { c.fillStyle = (y / 4) % 2 ? '#2a3448' : '#e6e2d6'; c.fillRect(0, y, 32, 4); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const PILS = [new THREE.MeshLambertMaterial({ map: stripeT }), mat([176, 196, 70], 0.4), mat([232, 226, 206], 0.45)];
  const jarLamp = (x, z) => { put(PINE, x, floor, z, 0.5, 0.55, 0.5); const j = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), mat([226, 232, 240], 0.5)); j.scale.set(1, 1.25, 1); j.position.set(x, floor + 0.7, z); g.add(j);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.24, 16, 1, true), lamp); sh.position.set(x, floor + 1.0, z); g.add(sh); blocks.push([x - 0.3, x + 0.3, z - 0.3, z + 0.3]); };
  const plant = (x, z, s3 = 1) => { put(mat([120, 96, 70], 0.3), x, floor, z, 0.4 * s3, 0.42 * s3, 0.4 * s3); const LF = mat([58, 104, 52], 0.4);
    for (let k = 0; k < 9; k++) { const a = k * 2.4, l = new THREE.Mesh(new THREE.SphereGeometry(0.28 * s3, 8, 6), LF); l.scale.set(1, 0.55, 0.8); l.position.set(x + Math.cos(a) * 0.25 * s3, floor + (0.6 + (k % 3) * 0.3) * s3, z + Math.sin(a) * 0.25 * s3); g.add(l); } blocks.push([x - 0.35, x + 0.35, z - 0.35, z + 0.35]); };
  const easy = (x, z, face, m = SOFA) => {
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(m, 0, 0.08, 0, 0.84, 0.34, 0.84, c); put(SOFA2, 0, 0.42, -0.04, 0.6, 0.1, 0.64, c);
    put(m, 0, 0.08, 0.34, 0.84, 0.86, 0.16, c); for (const s2 of [-1, 1]) put(m, s2 * 0.35, 0.08, 0, 0.14, 0.56, 0.84, c);
    pillow(c, 0, 0.5, 0.18, PILS[(x * 7 | 0) & 1 ? 0 : 2]); return c;
  };
  const sofa = (x, z, face) => {
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(SOFA, 0, 0.08, 0, 2.1, 0.34, 0.9, c); for (const s2 of [-0.5, 0.5]) put(SOFA2, s2, 0.42, -0.05, 0.98, 0.1, 0.68, c);
    put(SOFA, 0, 0.08, 0.37, 2.1, 0.84, 0.18, c); for (const s2 of [-1, 1]) put(SOFA, s2 * 0.98, 0.08, 0, 0.16, 0.58, 0.9, c);
    for (const [px, k] of [[-0.6, 1], [-0.15, 0], [0.3, 2], [0.7, 1]]) pillow(c, px, 0.52, 0.22, PILS[k]);
  };
  const chairAt = (x, z, face) => {
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(OAK, 0, 0.44, 0, 0.44, 0.05, 0.44, c); for (const [a2, b2] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) put(OAK, a2, 0, b2, 0.04, 0.44, 0.04, c);
    put(OAK, 0, 0.49, 0.2, 0.44, 0.42, 0.04, c);
  };
  // the curved window wall: its shelves of reference books under the windows, a couch and easy chairs in its embrace
  if (BAY) {
    const { cx, cz, ox, oz, ux, uz, r } = BAY;
    sofa(cx + ox * 2.7, cz + oz * 2.7, Math.atan2(ox, oz));   // (its back to the windows, facing into the room, as photographed)
    for (const s2 of [-1, 1]) easy(cx + ux * s2 * 1.75 + ox * 1.5, cz + uz * s2 * 1.75 + oz * 1.5, Math.atan2(s2 * ux, s2 * uz));   // (facing each other across the table)
    { const tb = put(mat([70, 40, 26], 0.3), cx + ox * 1.6, floor + 0.38, cz + oz * 1.6, 1.2, 0.05, 0.6); tb.rotation.y = Math.atan2(ux, uz) + Math.PI / 2; for (const s2 of [-1, 1]) put(mat([60, 34, 22], 0.3), cx + ox * 1.6 + ux * s2 * 0.5, floor, cz + oz * 1.6 + uz * s2 * 0.5, 0.06, 0.38, 0.06); }   // (the coffee table, dark wood, magazines on it)
    for (const s2 of [-1, 1]) { jarLamp(cx + ux * s2 * 1.4 + ox * 2.75, cz + uz * s2 * 1.4 + oz * 2.75); plant(cx + ux * s2 * 3.0 + ox * 2.2, cz + uz * s2 * 3.0 + oz * 2.2, 1.4); }
    put(mat(BINDINGS[2], 0.3), cx + ox * 1.6, floor + 0.43, cz + oz * 1.6, 0.22, 0.02, 0.3); put(white, cx + ox * 1.6 + ux * 0.3, floor + 0.43, cz + oz * 1.6 + uz * 0.3, 0.22, 0.015, 0.3);
    const xs = [cx + ox * 2.7, cx + ox * 1.6, cx + ux * 1.75 + ox * 1.5, cx - ux * 1.75 + ox * 1.5, cx + ux * 0.8 + ox * 2.7, cx - ux * 0.8 + ox * 2.7];
    const zs = [cz + oz * 2.7, cz + oz * 1.6, cz + uz * 1.75 + oz * 1.5, cz - uz * 1.75 + oz * 1.5, cz + uz * 0.8 + oz * 2.7, cz - uz * 0.8 + oz * 2.7];
    for (let i = 0; i < xs.length; i++) blocks.push([xs[i] - 0.55, xs[i] + 0.55, zs[i] - 0.55, zs[i] + 0.55]);
  }
  // the computers: five round a hexagonal table, its middle, near the door
  if (style === 'neh') { const dz = doors[0], [dx0, dz0] = dz ? onWall(dz.side, dz.at, 4.2) : [0, 0], R6 = 0.95;
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(R6, R6, 0.05, 6), OAK); hex.position.set(dx0, floor + 0.72, dz0); g.add(hex);
    put(mat([60, 50, 40], 0.3), dx0, floor, dz0, 0.5, 0.7, 0.5);
    for (let k = 0; k < 5; k++) {
      const a = (k + 0.5) / 6 * Math.PI * 2, sx = Math.sin(a), sz = Math.cos(a);
      const mon = new THREE.Group(); mon.position.set(dx0 + sx * 0.55, floor + 0.745, dz0 + sz * 0.55); mon.rotation.y = a; g.add(mon);
      put(DARKN, 0, 0, 0, 0.2, 0.02, 0.16, mon); put(DARKN, 0, 0, 0, 0.04, 0.16, 0.04, mon); put(DARKN, 0, 0.14, -0.02, 0.5, 0.32, 0.03, mon); put(SCREENN, 0, 0.16, 0.0, 0.46, 0.28, 0.01, mon);
      put(DARKN, dx0 + sx * 0.78, floor + 0.745, dz0 + sz * 0.78, 0.4, 0.015, 0.14).rotation.y = a;
      chairAt(dx0 + sx * 1.35, dz0 + sz * 1.35, a);
    }
    blocks.push([dx0 - 1.7, dx0 + 1.7, dz0 - 1.7, dz0 + 1.7]); }
  // the fireplace: brick, a white mantel, a fire laid and lit; two easy chairs before it; the newspapers on their sticks by it
  { const fs = FIRE.side, [fx, fz] = onWall(fs, FIRE.at, 0), [, , nx, nz] = WALLS[fs], ax = !!nx, along = (o, u2, y, w2, h2, d2, m) => { const [px, pz] = onWall(fs, FIRE.at + u2, o); return put(m, px, y, pz, ax ? d2 : w2, h2, ax ? w2 : d2); };
    // (v1284, the photograph) a pine chimney breast boxed up to the ceiling, a crown; the black surround, a glass-fronted fire;
    // the mantel shelf on a carved frieze, two decoys on it; over it a painted map of Mount Desert Island in a pine frame
    const BLK = mat([22, 22, 24], 0.2), FW = NEHP ? 2.3 : 1.9;
    // (v1287, the user's photograph of the room) the chimney breast panelled in broad vertical pine boards to the ceiling,
    // a crown; a wide slate-dark surround round a herringbone firebox, gas logs (unlit), andirons, a mesh fender; the mantel
    // on its frieze; on it a carved panel of Chaucer's pilgrims on horseback and a black goose; over it, the big bird's-eye
    // painting of Mount Desert Island (sky, the islands, the bay) in a broad pine frame
    const SLATE = mat([34, 42, 50], 0.25);
    along(0.22, 0, floor, FW, ceil - floor, 0.44, PINE); along(0.45, 0, ceil - 0.22, FW + 0.3, 0.16, 0.1, mat([214, 164, 100], 0.32));
    for (let k = 1; k < 6; k++) along(0.445, -FW / 2 + k * FW / 6, floor + 1.34, 0.012, ceil - floor - 1.56, 0.01, mat([150, 104, 56], 0.3));   // (the boards' joints)
    along(0.45, 0, floor, 1.55, 1.12, 0.03, SLATE);
    { const hb = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const c = cv.getContext('2d'); c.fillStyle = '#2a2a2c'; c.fillRect(0, 0, 128, 96); c.strokeStyle = '#4a4644'; c.lineWidth = 2;
        for (let y = -128; y < 96; y += 10) for (let x = 0; x < 128; x += 20) { c.beginPath(); c.moveTo(x, y + x * 0.5); c.lineTo(x + 10, y + x * 0.5 + 5); c.lineTo(x + 20, y + x * 0.5); c.stroke(); }
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
      const [px, pz] = onWall(fs, FIRE.at, 0.47), q = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.78), new THREE.MeshLambertMaterial({ map: hb })); q.position.set(px, floor + 0.5, pz); q.rotation.y = Math.atan2(nx, nz); g.add(q); }
    along(0.475, -0.53, floor + 0.11, 0.06, 0.8, 0.01, BLK); along(0.475, 0.53, floor + 0.11, 0.06, 0.8, 0.01, BLK); along(0.475, 0, floor + 0.89, 1.12, 0.06, 0.01, BLK);
    for (let k = 0; k < 5; k++) { const lg = along(0.62 + (k % 2) * 0.08, -0.3 + k * 0.15, floor + 0.12 + (k > 2 ? 0.1 : 0), 0.34, 0.09, 0.1, mat([176, 160, 140], 0.35)); lg.rotation.y = 0.4 * (k % 2 ? 1 : -1); }
    for (const s2 of [-0.35, 0.35]) along(0.7, s2, floor, 0.04, 0.34, 0.04, BLK);
    along(0.88, 0, floor, 1.3, 0.24, 0.02, mat([64, 58, 46], 0.3, { transparent: true, opacity: 0.75 }));   // the fender
    along(0.62, 0, floor + 1.12, FW - 0.1, 0.2, 0.06, mat([180, 130, 74], 0.3)); along(0.62, 0, floor + 1.32, FW + 0.2, 0.06, 0.3, mat([214, 164, 100], 0.32));   // the frieze, the shelf
    along(0.95, 0, floor, FW + 0.2, 0.02, 0.9, BLK);   // the hearth
    { const tx3 = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
      const mapT = tx3(300, 200, (c, w, h) => { let gr = c.createLinearGradient(0, 0, 0, 50); gr.addColorStop(0, '#e8c8a0'); gr.addColorStop(1, '#c8d8e0'); c.fillStyle = gr; c.fillRect(0, 0, w, 50);
        gr = c.createLinearGradient(0, 40, 0, h); gr.addColorStop(0, '#a8c4d8'); gr.addColorStop(0.4, '#3a8ad0'); gr.addColorStop(1, '#2a7ac8'); c.fillStyle = gr; c.fillRect(0, 40, w, h - 40);
        c.fillStyle = '#7a9a6a'; c.beginPath(); c.moveTo(0, 46); for (let x = 0; x <= w; x += 10) c.lineTo(x, 44 + Math.sin(x * 0.07) * 3); c.lineTo(w, 64); c.quadraticCurveTo(200, 70, 120, 62); c.quadraticCurveTo(60, 70, 0, 66); c.fill();   // (the far shore)
        c.fillStyle = '#4a8a50'; c.beginPath(); c.moveTo(70, 96); c.quadraticCurveTo(140, 80, 230, 92); c.quadraticCurveTo(250, 130, 210, 156); c.quadraticCurveTo(150, 168, 96, 150); c.quadraticCurveTo(60, 130, 70, 96); c.fill();   // Mount Desert
        { const gm = c.createLinearGradient(0, 96, 0, 160); gm.addColorStop(0, '#6a9a5a'); gm.addColorStop(1, '#3e7a42'); c.fillStyle = gm; c.beginPath(); const isl = [[60, 100], [96, 88], [120, 94], [150, 84], [184, 92], [214, 86], [246, 100], [240, 122], [226, 140], [232, 158], [204, 162], [180, 154], [166, 166], [150, 156], [128, 164], [104, 156], [84, 146], [70, 128]]; c.moveTo(...isl[0]); for (const q of isl.slice(1)) c.lineTo(...q); c.closePath(); c.fill(); }
        for (const [x, y, rx, ry, cc] of [[110, 120, 16, 10, 'rgba(40,80,44,0.45)'], [140, 112, 18, 9, 'rgba(40,80,44,0.45)'], [176, 116, 20, 10, 'rgba(40,80,44,0.45)'], [206, 112, 14, 8, 'rgba(40,80,44,0.45)'], [124, 116, 8, 5, 'rgba(210,206,170,0.45)'], [160, 108, 9, 5, 'rgba(210,206,170,0.45)'], [194, 110, 8, 4, 'rgba(210,206,170,0.45)']]) { c.fillStyle = cc; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }   // (its mountains, shaded; the granite tops)
        c.fillStyle = '#3a8ad0'; c.beginPath(); c.moveTo(158, 156); c.lineTo(162, 108); c.lineTo(168, 156); c.fill();   // (Somes Sound)
        c.fillStyle = '#5a9a58'; for (const [x, y, rx, ry] of [[40, 80, 22, 8], [24, 120, 14, 6], [260, 76, 18, 6], [270, 120, 10, 5], [40, 176, 26, 9], [130, 182, 12, 5], [190, 184, 9, 4], [230, 178, 14, 5], [110, 74, 12, 4], [180, 72, 16, 5]]) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); } });
      const [fx3, fz3] = onWall(fs, FIRE.at - 0.12, 0.46); along(0.45, -0.12, floor + 1.66, 1.62, 1.12, 0.05, mat([150, 104, 56], 0.3)); void fx3; void fz3;
      const [px, pz] = onWall(fs, FIRE.at - 0.12, 0.48), q = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.98), new THREE.MeshLambertMaterial({ map: mapT, emissive: col([80, 80, 80]), emissiveMap: mapT })); q.position.set(px, floor + 2.22, pz); q.rotation.y = Math.atan2(nx, nz); g.add(q);
      const pilT = tx3(320, 64, (c, w, h) => { c.fillStyle = '#b07840'; c.fillRect(0, 0, w, h); for (let k = 0; k < 5; k++) { const x0 = 4 + k * 63; c.fillStyle = '#c89058'; c.fillRect(x0, 4, 59, 50); c.fillStyle = '#8a5a2c';
          c.beginPath(); c.ellipse(x0 + 30, 34, 13, 6, 0, 0, Math.PI * 2); c.fill(); c.fillRect(x0 + 19, 36, 2, 13); c.fillRect(x0 + 38, 36, 2, 13); c.fillRect(x0 + 41, 22, 4, 12); c.fillRect(x0 + 27, 14, 4, 16); c.beginPath(); c.arc(x0 + 29, 12, 3, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = '#6a3a1a'; c.fillRect(0, 56, w, 8); });
      const [cx3, cz3] = onWall(fs, FIRE.at - 0.25, 0.5), cp = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.25), new THREE.MeshLambertMaterial({ map: pilT })); cp.position.set(cx3, floor + 1.51, cz3); cp.rotation.y = Math.atan2(nx, nz); g.add(cp); }
    { const [dx2, dz2] = onWall(fs, FIRE.at + 0.78, 0.62), D2 = new THREE.Group(); D2.position.set(dx2, floor + 1.38, dz2); D2.rotation.y = Math.atan2(nx, nz) + 1.3; g.add(D2);   // the black goose
      const bd = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), BLK); bd.scale.set(0.7, 0.7, 1.3); bd.position.y = 0.1; D2.add(bd); const nk = put(BLK, 0, 0.12, 0.09, 0.03, 0.2, 0.03, D2); nk.rotation.x = 0.2; const hd = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), BLK); hd.position.set(0, 0.33, 0.13); D2.add(hd); put(BLK, 0, 0, 0, 0.16, 0.02, 0.24, D2); }
    if (NEHP) { const [tx3, tz3] = onWall(fs, FIRE.at, 1.75); put(mat([62, 36, 22], 0.3), tx3, floor + 0.42, tz3, ax ? 0.62 : 1.2, 0.05, ax ? 1.2 : 0.62); for (const [a3, b3] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(mat([62, 36, 22], 0.3), tx3 + a3 * (ax ? 0.26 : 0.55), floor, tz3 + b3 * (ax ? 0.55 : 0.26), 0.05, 0.42, 0.05);
      for (let k = 0; k < 5; k++) { const pp = put(mat(k % 2 ? [236, 232, 222] : BINDINGS[k % BINDINGS.length], 0.4), tx3 + (k - 2) * (ax ? 0.04 : 0.2), floor + 0.475 + k * 0.004, tz3 + (k - 2) * (ax ? 0.2 : 0.04), ax ? 0.32 : 0.28, 0.004, ax ? 0.28 : 0.32); pp.rotation.y = (k - 2) * 0.15; } }
    for (const s2 of [-1, 1]) { const [px, pz] = onWall(fs, FIRE.at + s2 * 1.1, 2.3); easy(px, pz, Math.atan2(nx * 0.8 + (ax ? 0 : s2 * 0.6), nz * 0.8 + (ax ? s2 * 0.6 : 0)), SOFA); blocks.push([px - 0.55, px + 0.55, pz - 0.55, pz + 0.55]); }   // (facing the fire, a little in)
    const [b0x, b0z] = onWall(fs, FIRE.at - 1.25, 0), [b1x, b1z] = onWall(fs, FIRE.at + 1.25, 0.9); blocks.push([Math.min(b0x, b1x), Math.max(b0x, b1x), Math.min(b0z, b1z), Math.max(b0z, b1z)]);
    // the newspaper rack, sticks hung over it
    if (FIRE.rack) { const [nx0, nz0] = onWall(fs, FIRE.at + 2.6, 0.5), R = new THREE.Group(); R.position.set(nx0, floor, nz0); R.rotation.y = Math.atan2(nx, nz); g.add(R);
    for (const a2 of [-0.55, 0.55]) put(OAK, a2, 0, 0, 0.06, 1.35, 0.5, R);
    for (let k = 0; k < 4; k++) { const y = 1.25 - k * 0.07; for (const f of [-1, 1]) { put(OAK, 0, y, f * (0.12 + k * 0.03), 1.08, 0.025, 0.025, R); put(mat([226, 222, 210], 0.45), (k % 2 ? 0.05 : -0.04), y - 0.42, f * (0.13 + k * 0.03), 0.42, 0.42, 0.012, R); } }
    blocks.push([nx0 - 0.7, nx0 + 0.7, nz0 - 0.7, nz0 + 0.7]); } }
  // two reading tables, chairs round them
  for (const [tx, tz] of NEH_TABLES) {
    put(OAK, tx, floor + 0.72, tz, 1.0, 0.05, 2.0); for (const [a2, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(OAK, tx + a2 * 0.42, floor, tz + b2 * 0.92, 0.06, 0.72, 0.06);
    for (const dz2 of [-0.5, 0.5]) { chairAt(tx - 0.85, tz + dz2, -Math.PI / 2); chairAt(tx + 0.85, tz + dz2, Math.PI / 2); }
    if (rnd() < 0.8) { put(white, tx - 0.2, floor + 0.775, tz - 0.3, 0.26, 0.02, 0.36); put(mat(BINDINGS[rnd() * BINDINGS.length | 0], 0.3), tx - 0.2, floor + 0.77, tz - 0.3, 0.27, 0.006, 0.37); }
    blocks.push([tx - 1.3, tx + 1.3, tz - 1.25, tz + 1.25]);
  }
  // the lights: flat white drums under the ceiling
  for (const [lx, lz] of NEHP ? [[-xi * 0.5, (part + zi) / 2], [xi * 0.4, (part + zi) / 2]] : [[-xi * 0.5, -zi * 0.5], [xi * 0.0, -zi * 0.5], [xi * 0.5, -zi * 0.5], [-xi * 0.5, zi * 0.4], [xi * 0.0, zi * 0.4], [xi * 0.5, zi * 0.4], ...(BAY ? [[BAY.cx, BAY.cz]] : [])]) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 24), lamp); d.position.set(lx, ceil - 0.35, lz); g.add(d); put(brass, lx, ceil - 0.3, lz, 0.02, 0.3, 0.02);
  }  if (NEHP) {
  const tex2 = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  // ── (v1286) the cross wall between the lobby and the reading room: a wide cased opening, pine
  { const OW = 2.4, zc = part; for (const s2 of [-1, 1]) { const x0 = s2 * OW / 2, x1 = s2 * xi; put(plaster, (x0 + x1) / 2, floor, zc, Math.abs(x1 - x0), ceil - floor, 0.2); blocks.push([Math.min(x0, x1), Math.max(x0, x1), zc - 0.15, zc + 0.15]); put(PINE, s2 * (OW / 2 + 0.06), floor, zc, 0.12, 2.5, 0.3); }
    put(plaster, 0, floor + 2.5, zc, OW, ceil - floor - 2.5, 0.2); put(PINE, 0, floor + 2.44, zc, OW + 0.24, 0.12, 0.3); }
  // the reading room's ceiling: pine beams across it, a pine crown along its walls (the fireplace photograph); its warmth:
  // lamplight, two warm lights low in the room
  const PINEL = mat([214, 164, 100], 0.32);
  const BZ = []; for (let k = 0; k < 3; k++) { const bz = -zi + (k + 1) * (part + zi) / 4; BZ.push(bz); put(PINEL, 0, ceil - 0.3, bz, 2 * xi, 0.3, 0.3); put(PINEL, 0, ceil - 0.12, bz, 2 * xi, 0.06, 0.44); }   // (v1287: boxed beams with their crowns, as photographed)
  for (const zz of [-zi + 0.12, part - 0.12]) put(PINEL, 0, ceil - 0.24, zz, 2 * xi, 0.24, 0.2);
  for (const xx of [-xi + 0.12, xi - 0.12]) put(PINEL, xx, ceil - 0.24, (part - zi) / 2, 0.2, 0.24, part + zi);
  for (const [lx, lz] of [[BAY ? BAY.cx + BAY.ox * 1.0 : 0, BAY ? BAY.cz + BAY.oz * 1.0 : -zi * 0.6], [-xi + 2.2, FIRE.at]]) { const pl = new THREE.PointLight(col([255, 196, 130]), 2.2, 9, 1.6); pl.position.set(lx, floor + 1.6, lz); g.add(pl); }
  // its lights: flush drums, white glass in a bronze rim, between the beams (the photograph)
  for (let k = 0; k < 4; k++) { const lz = k === 0 ? (-zi + BZ[0]) / 2 : k === 3 ? (BZ[2] + part) / 2 : (BZ[k - 1] + BZ[k]) / 2; for (const lx of [-xi * 0.4, xi * 0.4]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 20), lamp); d.position.set(lx, ceil - 0.05, lz); g.add(d); } }
  // ── the lobby, as photographed: two chartreuse armchairs and a grey sofa round a low round table, lamps on side tables,
  // a painted folding screen of the shore, ships in frames on the walls
  const CHART = mat([190, 190, 40], 0.35), GREYS = mat([128, 124, 120], 0.35), WAL = mat([110, 70, 40], 0.3);
  const yellow = (x, z, face) => { const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    for (const [a2, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = put(WAL, a2 * 0.3, 0, b2 * 0.3, 0.04, 0.2, 0.04, c); l.rotation.x = b2 * 0.15; }
    put(CHART, 0, 0.2, 0, 0.82, 0.24, 0.78, c); put(CHART, 0, 0.44, -0.02, 0.62, 0.1, 0.62, c); put(CHART, 0, 0.2, 0.32, 0.82, 0.62, 0.16, c); for (const s2 of [-1, 1]) put(CHART, s2 * 0.35, 0.2, 0, 0.12, 0.42, 0.78, c);
    const pw = put(mat([140, 150, 110], 0.4), 0, 0.52, 0.2, 0.36, 0.3, 0.1, c); pw.rotation.x = -0.25; blocks.push([x - 0.5, x + 0.5, z - 0.5, z + 0.5]); };
  { const cx = -xi + 2.3, cz = part + 2.6;
    { const c = new THREE.Group(); c.position.set(-xi + 0.55, floor, cz); c.rotation.y = -Math.PI / 2; g.add(c); put(GREYS, 0, 0.2, 0, 2.0, 0.24, 0.85, c); put(GREYS, 0, 0.44, -0.05, 1.8, 0.1, 0.65, c); put(GREYS, 0, 0.2, 0.34, 2.0, 0.62, 0.18, c); for (const s2 of [-1, 1]) put(GREYS, s2 * 0.94, 0.2, 0, 0.14, 0.42, 0.85, c);
      for (const [px, k] of [[-0.55, 1], [0.55, 1]]) { const q = put(mat([150, 160, 110], 0.4), px, 0.52, 0.2, 0.4, 0.34, 0.1, c); q.rotation.x = -0.25; } for (const k of [-1, 1]) put(WAL, k * 0.85, 0, 0, 0.05, 0.2, 0.7, c); blocks.push([-xi, -xi + 1.1, cz - 1.1, cz + 1.1]); }
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 28), WAL); t.position.set(cx, floor + 0.42, cz); g.add(t); put(WAL, cx, floor, cz, 0.08, 0.4, 0.08); put(white, cx, floor + 0.445, cz, 0.5, 0.01, 0.35); blocks.push([cx - 0.55, cx + 0.55, cz - 0.55, cz + 0.55]);
    yellow(cx + 0.35, cz - 1.15, Math.PI - 0.5); yellow(cx + 0.45, cz + 1.1, 0.5);
    for (const dz of [-1.35, 1.35]) { put(WAL, -xi + 0.4, floor, cz + dz, 0.45, 0.6, 0.45); const lb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), mat([150, 120, 80], 0.4)); lb.position.set(-xi + 0.4, floor + 0.72, cz + dz); g.add(lb);
      const ls = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.22, 14, 1, true), lamp); ls.position.set(-xi + 0.4, floor + 0.98, cz + dz); g.add(ls); } }
  { const shoreT = tex2(240, 160, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c8dce8'); gr.addColorStop(0.5, '#e8eef0'); gr.addColorStop(0.62, '#8aa8b8'); gr.addColorStop(1, '#5a7888'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2e4a32'; for (let k = 0; k < 14; k++) { const x2 = 10 + k * 9 + (k % 3) * 4, top = 30 + (k * 37) % 30; c.beginPath(); c.moveTo(x2, top); c.lineTo(x2 + 7, 100); c.lineTo(x2 - 7, 100); c.fill(); }
      c.fillStyle = '#9a8e80'; c.beginPath(); c.moveTo(0, 96); c.quadraticCurveTo(80, 90, 150, 104); c.quadraticCurveTo(190, 112, 240, 108); c.lineTo(240, 128); c.quadraticCurveTo(120, 124, 0, 140); c.fill(); });
    for (let k = 0; k < 4; k++) { const sx = xi - 2.6 - k * 0.0, sz = part + 2.0 + k * 0.62, pn = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.75), new THREE.MeshLambertMaterial({ map: shoreT, side: THREE.DoubleSide, emissive: col([60, 60, 60]), emissiveMap: shoreT }));
      shoreT.repeat.set(1, 1); pn.material.map = shoreT.clone(); pn.material.map.offset.x = k / 4; pn.material.map.repeat.x = 0.25; pn.material.map.needsUpdate = true; pn.position.set(sx + (k % 2 ? 0.12 : -0.12), floor + 0.95, sz); pn.rotation.y = Math.PI / 2 + (k % 2 ? 0.35 : -0.35); g.add(pn); }
    blocks.push([xi - 3.0, xi - 2.2, part + 1.6, part + 4.6]); }
  for (const [side, u2] of [['p', -xi + 1.6 - 0.6], ['p', -xi + 1.6 + 0.9], ['z+', -2.0]]) { const [, , nx, nz] = WALLS[side], [px, pz] = onWall(side, u2, 0.03), t = tex2(140, 100, (c, w, h) => { c.fillStyle = '#9a7a38'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8c2a8'; c.fillRect(8, 8, w - 16, h - 16);
      c.fillStyle = '#4a5a60'; c.fillRect(8, 64, w - 16, 28); c.fillStyle = '#2a2420'; c.fillRect(40, 60, 62, 8); c.fillStyle = '#efe8d6'; for (const mx2 of [54, 72, 90]) { c.fillRect(mx2, 20, 1.5, 40); for (let r = 0; r < 3; r++) c.fillRect(mx2 - 7 + r, 22 + r * 12, 14 - 2 * r, 9); } });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshLambertMaterial({ map: t, emissive: col([60, 56, 50]), emissiveMap: t })); q.position.set(px, floor + 1.75, pz); q.rotation.y = Math.atan2(nx, nz); g.add(q); }
  }

  }
  if (style === 'rockland') {
  // ── (v1276, asked: "I find it unacceptable that you have to guess about the interior of the library. It's very
  // beautiful") the 1903 rooms as the City of Rockland's own photographs of them show (rocklandmaine.gov, Photo Gallery,
  // "Rockland Public Library": the fireplace room, three views; the entryway; the stacks; the front desk). North of the
  // entrance hall, through an arched screen of cast iron: the reading room, its oak floor and its carved mahogany
  // chimneypiece, a landscape in the overmantel and a half-round window over that, a tall window either side, plaster busts
  // on the bookcases in the corners, four green leather club chairs round a low table on an oriental rug, a long oak table
  // with spindle-back chairs, red armchairs by the windows, white glass pendants. The hall: cream walls over a dark
  // wainscot, the vestibule under its great fanlight, a curved mahogany desk, a ship in a gilt frame. South, through a
  // second screen: oak stacks on a green patterned carpet down to the apse's arch, a gilt cartouche over it.
  // (v1282) Google Maps photographs (2023-25): the walls blue throughout now, the vault white, coffered arches at its ends,
  // a full-length portrait by the reading room's gateway, the stacks' carpet slate blue.
  // Not from the photographs: exact sizes and places (read off them by eye), the paintings' subjects, the busts' sitters.
  const OAK = mat([178, 130, 78], 0.32), OAKD = mat([150, 104, 60], 0.3), IRONM = mat([26, 26, 28], 0.15), CREAM = mat([246, 238, 210], 0.5);
  const tex = (w, h, draw, alpha = false) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); draw(c, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const flat = (t, w, h, x, y, z, rx = 0, ry = 0, m = null) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m || new THREE.MeshLambertMaterial({ map: t, emissive: col([70, 66, 60]), emissiveMap: t })); q.position.set(x, y, z); q.rotation.set(rx, ry, 0, 'YXZ'); g.add(q); return q; };
  // the carpet of the stacks: slate blue (v1282, Google Maps photographs 2023-25; it was green)
  const greenT = tex(128, 128, c => { c.fillStyle = '#4a5c80'; c.fillRect(0, 0, 128, 128); let s2 = 9; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 3000; k++) { c.fillStyle = `rgba(20,28,48,${r2() * 0.5})`; c.fillRect(r2() * 128, r2() * 128, 1, 1); }
    c.strokeStyle = 'rgba(70,90,124,0.0)'; c.lineWidth = 1.5;
    for (const [x0, y0] of [[16, 16], [80, 16], [48, 80], [112, 80], [16, 144 - 128], [-16, 80]]) { c.beginPath(); c.ellipse(x0, y0, 7, 3, 0.7, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(x0 + 4, y0 + 6, 6, 2.5, -0.7, 0, Math.PI * 2); c.stroke(); } });
  greenT.wrapS = greenT.wrapT = THREE.RepeatWrapping;
  const GREENM = new THREE.MeshLambertMaterial({ map: greenT, emissive: col([40, 44, 56]), emissiveMap: greenT, polygonOffset: true, polygonOffsetFactor: -2 });
  { const shp = new THREE.Shape([[-xi, RZS], [xi, RZS], [xi, zi + 0.01], [-xi, zi + 0.01]].map(([x, z]) => new THREE.Vector2(x, -z)));
    const parts = [shp]; if (BAY) parts.push(new THREE.Shape(BAY.ring.map(([x, z]) => new THREE.Vector2(x, -z))));
    for (const sh of parts) { const fg = new THREE.ShapeGeometry(sh); fg.rotateX(-Math.PI / 2); const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.4, uv.getY(i) / 1.4); const f = new THREE.Mesh(fg, GREENM); f.position.y = floor + 0.006; g.add(f); } }
  // (v1277) the runner before the fire, as photographed in 2026: a pale field, rows of rose and sage arches, a rose border
  { const t = tex(128, 256, (c, w, h) => {
      c.fillStyle = '#e6d9c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#c98e86'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); c.fillRect(0, 0, 6, h); c.fillRect(w - 6, 0, 6, h);
      for (let y = 18, r = 0; y < h - 20; y += 22, r++) for (let x = 12; x < w - 12; x += 18) { c.fillStyle = ['#c98e86', '#9fb09a', '#b07a6e'][(r + (x / 18 | 0)) % 3];
        c.beginPath(); c.moveTo(x, y + 16); c.lineTo(x, y + 6); c.quadraticCurveTo(x + 6, y - 2, x + 12, y + 6); c.lineTo(x + 12, y + 16); c.fill(); } });
    flat(t, 2.1, 4.2, 0, floor + 0.012, -7.6, -Math.PI / 2, 0); }
  // the hall's floor: a pale speckled stone, as photographed
  { const t = tex(128, 128, (c, w, h) => { c.fillStyle = '#b9b1a4'; c.fillRect(0, 0, w, h); let s2 = 5; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 2500; k++) { c.fillStyle = ['#8e857a', '#d4ccc0', '#a0968a', '#6e665c'][k % 4]; c.fillRect(r2() * w, r2() * h, 1.5, 1.5); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 2.4); flat(t, 2 * xi, RZS - RZN, 0, floor + 0.008, (RZN + RZS) / 2, -Math.PI / 2, 0); }
  // ── the chimneypiece, on the north wall: a black iron fireplace, carved mahogany round it, the mantel shelf on brackets,
  // the overmantel's fluted pilasters framing a landscape, a dentilled cornice; the hearth; over it all the half-round window
  { const zf = -zi, P = (x, y, o, w2, h2, d2, m = MAH) => put(m, x, y, zf + o, w2, h2, d2);
    P(0, floor, 0.17, 2.3, 1.42, 0.34);   // the surround
    P(0, floor + 0.08, 0.345, 1.15, 1.0, 0.02, mat([20, 18, 18], 0.1));   // the iron face
    P(0, floor + 0.12, 0.35, 0.78, 0.72, 0.02, mat([8, 6, 6], 0.05));   // its opening
    P(0, floor + 0.14, 0.362, 0.55, 0.16, 0.01, new THREE.MeshBasicMaterial({ color: col([255, 140, 50]) })); P(0, floor + 0.18, 0.364, 0.3, 0.3, 0.01, new THREE.MeshBasicMaterial({ color: col([255, 196, 90]) }));   // (a fire)
    for (const k of [-1, 1]) { P(k * 0.92, floor, 0.37, 0.22, 1.32, 0.06, MAH); P(k * 0.92, floor + 1.18, 0.42, 0.2, 0.2, 0.14, mat([110, 54, 32], 0.3)); }   // its pilasters and their carved brackets
    P(0, floor + 1.38, 0.2, 2.55, 0.08, 0.5, mat([104, 50, 30], 0.3));   // the mantel shelf
    P(0, floor + 1.46, 0.08, 2.2, 1.75, 0.16, BLUEM);   // the overmantel's back: the wall's blue, between its pilasters
    for (const k of [-1, 1]) { P(k * 1.0, floor + 1.46, 0.2, 0.26, 1.6, 0.12, mat([100, 48, 28], 0.3)); for (const f of [-0.08, -0.027, 0.027, 0.08]) P(k * 1.0 + f, floor + 1.55, 0.265, 0.02, 1.42, 0.01, mat([60, 26, 14], 0.2));
      P(k * 1.0, floor + 3.04, 0.22, 0.36, 0.1, 0.16, mat([110, 54, 32], 0.3)); for (const f of [-1, 1]) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 10), mat([110, 54, 32], 0.3)); v.rotation.x = Math.PI / 2; v.position.set(k * 1.0 + f * 0.15, floor + 3.0, zf + 0.3); g.add(v); } }   // fluted pilasters, Ionic capitals
    put(white, 0, floor + 3.37, zf + 0.15, 2.5, ceil - floor - 3.37, 0.3); put(white, 0, floor + 4.15, zf + 0.33, 2.7, 0.14, 0.1);   // the chimney breast over it, white, up to the ceiling
    P(0, floor + 3.21, 0.16, 2.6, 0.16, 0.34, mat([104, 50, 30], 0.3)); for (let k = 0; k < 20; k++) P(-1.24 + k * 0.13, floor + 3.13, 0.31, 0.06, 0.08, 0.04);   // the cornice, its dentils
    // (v1277) the painting that hangs there (the user's photograph): a bay at sunset, a dark headland at the left, schooners
    // on the water, a stand of spruce on the near shore at the right
    const t = tex(240, 180, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, 100); gr.addColorStop(0, '#6f8aa6'); gr.addColorStop(0.55, '#cdbfa2'); gr.addColorStop(1, '#f0c48c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(180,140,140,0.6)'; for (const [x0, y0, rx] of [[60, 30, 50], [170, 22, 40], [120, 52, 60], [200, 60, 30]]) { c.beginPath(); c.ellipse(x0, y0, rx, 5, 0, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#3e4048'; c.beginPath(); c.moveTo(0, 100); c.lineTo(0, 84); c.quadraticCurveTo(40, 66, 80, 74); c.quadraticCurveTo(110, 80, 140, 98); c.lineTo(140, 102); c.fill();
      const wg = c.createLinearGradient(0, 100, 0, 135); wg.addColorStop(0, '#c9b896'); wg.addColorStop(1, '#8e8f84'); c.fillStyle = wg; c.fillRect(0, 100, w, 36);
      c.fillStyle = 'rgba(240,220,180,0.5)'; for (let k = 0; k < 12; k++) c.fillRect(20 + k * 17, 106 + (k % 4) * 6, 10, 1);
      for (const [sx, sy, sz] of [[110, 108, 1], [150, 112, 0.8], [178, 106, 0.7], [62, 114, 0.6]]) { c.fillStyle = '#2a2622'; c.fillRect(sx - 9 * sz, sy, 18 * sz, 3 * sz); c.fillRect(sx - 0.5, sy - 16 * sz, 1, 16 * sz);
        c.fillStyle = '#eadfc8'; c.beginPath(); c.moveTo(sx + 1, sy - 15 * sz); c.lineTo(sx + 9 * sz, sy - 1); c.lineTo(sx + 1, sy - 1); c.fill(); c.beginPath(); c.moveTo(sx - 1, sy - 12 * sz); c.lineTo(sx - 8 * sz, sy - 1); c.lineTo(sx - 1, sy - 1); c.fill(); }
      c.fillStyle = '#b39a68'; c.beginPath(); c.moveTo(0, 140); c.quadraticCurveTo(60, 128, 120, 138); c.lineTo(120, h); c.lineTo(0, h); c.fill();
      c.fillStyle = '#4a5630'; c.fillRect(0, 150, w, 30); c.fillStyle = '#5e6a3a'; c.beginPath(); c.moveTo(90, 180); c.quadraticCurveTo(150, 130, 240, 128); c.lineTo(240, 180); c.fill();
      c.fillStyle = '#1e2818'; for (const [tx, ty, tw] of [[130, 92, 9], [148, 80, 11], [162, 70, 12], [178, 84, 10], [192, 66, 13], [208, 78, 11], [224, 72, 12], [236, 90, 9], [118, 104, 7]]) { c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + tw, 150); c.lineTo(tx - tw, 150); c.fill(); }
      c.fillStyle = '#c8a060'; c.fillRect(0, 0, w, 3); c.fillRect(0, h - 3, w, 3); });
    P(0, floor + 1.78, 0.17, 1.2, 0.92, 0.04, mat([176, 136, 60], 0.45));
    flat(t, 1.04, 0.76, 0, floor + 2.24, zf + 0.195);
    P(0, floor, 0.75, 2.3, 0.03, 0.8, mat([46, 40, 38], 0.25));   // the hearth
    for (const k of [-1, 1]) halfRound('z-', k * 2.0, floor + 3.78, 0.62, white);   // a half-round window over each tall one
    const [b0x, b0z] = [-1.3, zf], [b1x, b1z] = [1.3, zf + 1.2]; blocks.push([b0x, b1x, b0z, b1z]); }
  // the bookcases in the north corners, a plaster bust on each
  for (const k of [-1, 1]) {
    bookcase('z-', k > 0 ? 2.85 : -xi + 0.08, k > 0 ? xi - 0.08 : -2.85);
    const bx = k * (2.85 + xi) / 2, bz = -zi + 0.2, B = new THREE.Group(); B.position.set(bx, floor + CASE_H + 0.1, bz); B.rotation.y = -k * 0.3; g.add(B);
    const BM = mat([232, 228, 216], 0.5), sp = (r, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), BM); m.position.set(x, y, z); m.scale.set(sx, sy, sz); B.add(m); };
    put(BM, 0, 0, 0, 0.22, 0.12, 0.2, B); sp(0.2, 0, 0.24, 0, 1.15, 0.7, 0.6); put(BM, 0, 0.3, 0, 0.09, 0.14, 0.09, B); sp(0.1, 0, 0.5, 0.01, 0.95, 1.15, 1.05);
    if (k < 0) sp(0.07, 0, 0.41, 0.06, 1.0, 0.9, 0.7); else { sp(0.1, 0, 0.4, 0.05, 1.05, 1.2, 0.75); sp(0.11, 0, 0.53, -0.02, 1.0, 0.95, 1.0); }   // (Lincoln's chin beard; Longfellow's full beard and hair)
  }
  // ── (v1277) its furniture as the user's photograph of it shows (2026): two flowered armchairs either side of the hearth,
  // turned to the room, a low table between, an oxblood leather sofa facing the fire, grey armchairs before the two windows,
  // floor lamps there; the long table at the west with its Mission chairs; a wooden settee with a striped cushion, a side table
  const uph = (x, z, face, M, CM, W = 0.86, pillow = null) => {   // an upholstered chair (or sofa, W wide): it faces its local -z
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(M, 0, 0.1, 0, W, 0.32, 0.88, c); put(CM, 0, 0.42, -0.04, W - 0.3, 0.12, 0.7, c);
    put(M, 0, 0.1, 0.34, W, 0.84, 0.2, c); if (W > 1.2) for (const s2 of [-1, 1]) put(CM, s2 * (W - 0.3) / 4, 0.5, 0.2, (W - 0.34) / 2, 0.36, 0.14, c);
    for (const s2 of [-1, 1]) { put(M, s2 * (W / 2 - 0.08), 0.1, 0, 0.16, 0.52, 0.88, c); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.88, 10), M); r.rotation.x = Math.PI / 2; r.position.set(s2 * (W / 2 - 0.08), 0.62, 0); c.add(r); }
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(OAKD, a * (W / 2 - 0.08), 0, b * 0.38, 0.05, 0.1, 0.05, c);
    if (pillow) { const pl = put(pillow, 0, 0.5, 0.15, 0.44, 0.4, 0.12, c); pl.rotation.x = -0.25; }
    const R = Math.max(W, 0.9) / 2 + 0.05; blocks.push([x - R, x + R, z - R, z + R]); return c;
  };
  const flowersT = tex(128, 128, (c, w, h) => { c.fillStyle = '#1f2c3a'; c.fillRect(0, 0, w, h); let s2 = 11; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 260; k++) { c.fillStyle = ['#efe6d2', '#e8d8b0', '#d98a86', '#5f9e9a', '#7c9450', '#f2f0ea'][k % 6]; c.beginPath(); c.arc(r2() * w, r2() * h, 1.2 + r2() * 2.6, 0, Math.PI * 2); c.fill(); } });
  flowersT.wrapS = flowersT.wrapT = THREE.RepeatWrapping; flowersT.repeat.set(1, 1);
  const FLOWM = new THREE.MeshLambertMaterial({ map: flowersT, emissive: col([40, 40, 44]), emissiveMap: flowersT }), GREYB = mat([98, 108, 128], 0.35), GREYP = mat([80, 88, 104], 0.35);
  uph(-0.88, -8.75, -2.5, FLOWM, FLOWM, 0.9, GREYP); uph(0.88, -8.75, 2.5, FLOWM, FLOWM, 0.9, GREYP);   // the flowered pair, by the hearth
  { put(MAH, 0, floor + 0.42, -7.95, 0.95, 0.05, 0.55); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(MAH, a * 0.42, floor, -7.95 + b * 0.22, 0.05, 0.42, 0.05);   // the low table, magazines on it
    put(mat(BINDINGS[9], 0.3), 0.15, floor + 0.47, -7.95, 0.28, 0.02, 0.36); put(mat([196, 80, 70], 0.4), -0.22, floor + 0.47, -7.9, 0.3, 0.015, 0.22); blocks.push([-0.52, 0.52, -8.25, -7.65]); }
  uph(0.05, -6.35, 0, mat([78, 30, 32], 0.22), mat([92, 38, 40], 0.22), 2.15);   // the oxblood leather sofa, its back to the hall
  uph(-2.55, -9.4, -2.55, GREYB, GREYB, 0.88, GREYP); uph(2.55, -9.4, 2.55, GREYB, GREYB, 0.88, GREYP);   // grey armchairs before the windows
  for (const k of [-1, 1]) {   // a floor lamp at each window: a bronze pole, two small arms, an up-light's white tulip
    const lx = k * 1.62, lz = -zi + 0.45, BZ = mat([60, 52, 40], 0.3); put(BZ, lx, floor, lz, 0.28, 0.03, 0.28); put(BZ, lx, floor, lz, 0.03, 1.72, 0.03);
    const tu = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.06, 0.16, 16, 1, true), lamp); tu.position.set(lx, floor + 1.78, lz); g.add(tu);
    for (const [dy, dx] of [[1.1, 0.16], [1.3, -0.14]]) { put(BZ, lx + dx / 2, floor + dy, lz, Math.abs(dx), 0.02, 0.02); const t2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), lamp); t2.position.set(lx + dx, floor + dy + 0.05, lz); g.add(t2); }
    blocks.push([lx - 0.2, lx + 0.2, lz - 0.2, lz + 0.2]); }
  const OAKM = mat([132, 84, 46], 0.3);
  const spindle = (x, z, face) => {   // an oak library chair (the apse's): its seat, turned legs, a curved top rail on spindles
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(OAK, 0, 0.44, 0, 0.46, 0.05, 0.44, c); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) put(OAKD, a, 0, b, 0.045, 0.44, 0.045, c);
    for (const a of [-0.16, -0.08, 0, 0.08, 0.16]) put(OAK, a, 0.49, 0.2, 0.025, 0.36, 0.025, c);
    put(OAK, 0, 0.84, 0.21, 0.5, 0.07, 0.05, c); return c;
  };
  const mission = (x, z, face) => {   // a Mission chair: square legs, a tall back of wide slats under a bowed top rail
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(OAKM, 0, 0.44, 0, 0.46, 0.05, 0.44, c); for (const [a, b] of [[-0.2, -0.19], [0.2, -0.19]]) put(OAKM, a, 0, b, 0.045, 0.44, 0.045, c);
    for (const a of [-0.2, 0.2]) put(OAKM, a, 0, 0.2, 0.05, 1.02, 0.05, c);
    for (const a of [-0.11, 0, 0.11]) put(OAKM, a, 0.5, 0.21, 0.075, 0.42, 0.02, c);
    put(OAKM, 0, 0.92, 0.21, 0.46, 0.11, 0.045, c); put(OAKM, 0, 0.48, 0.21, 0.42, 0.04, 0.04, c); return c;
  };
  for (const tz of [-7.7, -4.3]) { const tx = -3.45, TL = 3.2;   // the long tables down the west side, Mission chairs either side (v1308: two, the room bigger)
    put(OAKM, tx, floor + 0.72, tz, 1.0, 0.05, TL); put(OAKD, tx, floor + 0.62, tz, 0.9, 0.1, TL - 0.1);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.72, 10), OAKD); l.position.set(tx + a * 0.4, floor + 0.36, tz + b * (TL / 2 - 0.12)); g.add(l); }
    for (const dz of [-1.05, 0, 1.05]) { mission(tx - 0.72, tz + dz, -Math.PI / 2); mission(tx + 0.74, tz + dz + 0.1, Math.PI / 2 - 0.12); }
    put(white, tx + 0.15, floor + 0.775, tz - 0.6, 0.26, 0.02, 0.36);
    blocks.push([tx - 1.1, tx + 1.1, tz - TL / 2 - 0.15, tz + TL / 2 + 0.15]); }
  { const c = new THREE.Group(), bx = 3.95, bz = -6.75; c.position.set(bx, floor, bz); c.rotation.y = 1.15; g.add(c);   // the wooden settee, a red-striped cushion
    const stripesT = tex(64, 32, (c2, w, h) => { for (let x = 0; x < w; x += 8) { c2.fillStyle = (x / 8) % 2 ? '#7a2c34' : '#b85a62'; c2.fillRect(x, 0, 8, h); } });
    put(OAKM, 0, 0.36, 0, 1.45, 0.05, 0.5, c); put(new THREE.MeshLambertMaterial({ map: stripesT, emissive: col([40, 30, 30]), emissiveMap: stripesT }), 0, 0.41, -0.02, 1.35, 0.07, 0.44, c);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(OAKM, a * 0.68, 0, b * 0.22, 0.05, 0.36, 0.05, c);
    for (const a of [-1, 1]) { put(OAKM, a * 0.7, 0.36, 0.22, 0.05, 0.56, 0.05, c); put(OAKM, a * 0.7, 0.62, 0, 0.06, 0.04, 0.5, c); put(OAKM, a * 0.7, 0.36, -0.22, 0.04, 0.26, 0.04, c); }
    for (let k = 0; k < 9; k++) { const sl = put(OAKM, -0.6 + k * 0.15, 0.48, 0.24, 0.05, 0.34, 0.02, c); sl.rotation.x = -0.12; } put(OAKM, 0, 0.84, 0.27, 1.45, 0.06, 0.04, c);
    blocks.push([bx - 0.75, bx + 0.75, bz - 0.75, bz + 0.75]); }
  { const sx = 3.15, sz = -8.55; put(OAKM, sx, floor + 0.58, sz, 0.62, 0.04, 0.62); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(OAKM, sx + a * 0.27, floor, sz + b * 0.27, 0.04, 0.58, 0.04);   // the side table
    blocks.push([sx - 0.36, sx + 0.36, sz - 0.36, sz + 0.36]); }
  // ── the walls between the hall and its two rooms, a wide opening in each (the fireplace on its axis); an iron gateway in each
  // opening (posts, an arch of scrolls), as the photographs show; over the hall a barrel vault from a moulded cornice
  const OP = 1.3, SPRING = floor + 3.6;
  for (const zs of [RZN, RZS]) {
    const hallM = plaster, roomM = zs === RZN ? BLUEM : plaster, faces = zs === RZN ? [plaster, plaster, plaster, plaster, hallM, roomM] : [plaster, plaster, plaster, plaster, plaster, hallM];
    for (const [x0, x1] of [[-xi, -OP], [OP, xi]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, H, 0.3), faces); k.position.set((x0 + x1) / 2, floor + H / 2, zs); g.add(k); blocks.push([x0, x1, zs - 0.2, zs + 0.2]); }
    { const k = new THREE.Mesh(new THREE.BoxGeometry(2 * OP, ceil - SPRING, 0.3), faces); k.position.set(0, (SPRING + ceil) / 2, zs); g.add(k); }
    const hs = zs === RZN ? 1 : -1;   // (the hall side of this wall)
    put(white, 0, SPRING - 0.14, zs + hs * 0.18, 2 * xi, 0.16, 0.08);   // the cornice the vault springs from
    for (const k of [-1, 1]) put(white, k * (OP + 0.1), floor, zs, 0.2, SPRING - floor - 0.14, 0.42);   // the opening's casing
    put(white, 0, SPRING - 0.3, zs, 2 * OP + 0.4, 0.16, 0.42);
    for (const [x0, x1] of [[-xi, -OP - 0.2], [OP + 0.2, xi]]) { put(mat([104, 56, 50], 0.18), (x0 + x1) / 2, floor, zs + hs * 0.17, x1 - x0, 1.25, 0.04); put(mat([130, 74, 64], 0.2), (x0 + x1) / 2, floor + 1.25, zs + hs * 0.18, x1 - x0, 0.04, 0.07); }   // the hall's red marble wainscot
    if (zs === RZN) for (const [x0, x1] of [[-xi, -OP - 0.2], [OP + 0.2, xi]]) put(white, (x0 + x1) / 2, ceil - 0.18, zs - 0.22, x1 - x0, 0.18, 0.14);   // (and the blue room's cornice)
    // the iron gateway: two posts with urn finials, an arch of scrollwork over, nothing else
    for (const k of [-1, 1]) { put(IRONM, k * (OP - 0.08), floor, zs, 0.1, 2.6, 0.1); const u = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), IRONM); u.position.set(k * (OP - 0.08), floor + 2.7, zs); g.add(u); }
  }
  const archT = tex(512, 256, (c, w, h) => { c.strokeStyle = '#fff'; c.lineCap = 'round';
    c.lineWidth = 10; c.beginPath(); c.arc(w / 2, h, 200, Math.PI, 0); c.stroke(); c.lineWidth = 6; c.beginPath(); c.arc(w / 2, h, 168, Math.PI, 0); c.stroke();
    c.lineWidth = 4; for (let k = 1; k < 16; k++) { const a = Math.PI + Math.PI * k / 16; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 170, h + Math.sin(a) * 170); c.lineTo(w / 2 + Math.cos(a) * 198, h + Math.sin(a) * 198); c.stroke(); }
    c.lineWidth = 6; for (const s2 of [-1, 1]) { c.beginPath(); c.arc(w / 2 + s2 * 222, h - 60, 30, 0, Math.PI * 2 * 0.8); c.stroke(); }
    c.beginPath(); c.moveTo(w / 2, h - 200); c.lineTo(w / 2, h - 246); c.stroke(); c.beginPath(); c.arc(w / 2, h - 236, 10, 0, Math.PI * 2); c.stroke(); }, true);
  const ARM = new THREE.MeshLambertMaterial({ map: archT, color: col([22, 22, 24]), emissive: col([6, 6, 6]), alphaTest: 0.5, side: THREE.DoubleSide });
  for (const zs of [RZN, RZS]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(2 * OP - 0.1, 0.78), ARM); q.position.set(0, floor + 2.6 + 0.39, zs); g.add(q); }
  { const r = (RZS - RZN) / 2 - 0.15, vg = new THREE.CylinderGeometry(r, r, 2 * xi, 28, 1, true, 0, Math.PI); vg.rotateZ(Math.PI / 2); vg.scale(1, (ceil - SPRING) / r, 1);
    const v = new THREE.Mesh(vg, new THREE.MeshLambertMaterial({ color: col([244, 244, 240]), emissive: col([150, 150, 146]), side: THREE.DoubleSide })); v.position.set(0, SPRING, (RZN + RZS) / 2); g.add(v);
    // (v1282, the Google Maps photographs) a coffered arch across each end of the vault: a white soffit, two rows of square
    // coffers, a gilt-brown rosette in each
    const cofT = tex(256, 128, (c, w, h) => { c.fillStyle = '#f2f2ee'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const x0 = j * 64 + 8, y0 = i * 64 + 8; c.fillStyle = '#d8d8d2'; c.fillRect(x0, y0, 48, 48); c.fillStyle = '#e8e8e2'; c.fillRect(x0 + 5, y0 + 5, 38, 38);
        c.fillStyle = '#9a7442'; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; c.beginPath(); c.ellipse(x0 + 24 + Math.cos(a) * 9, y0 + 24 + Math.sin(a) * 9, 7, 4, a, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = '#6a4a26'; c.beginPath(); c.arc(x0 + 24, y0 + 24, 6, 0, Math.PI * 2); c.fill(); } });
    cofT.wrapS = THREE.RepeatWrapping; cofT.repeat.set(4, 1);
    const COF = new THREE.MeshLambertMaterial({ map: cofT, emissive: col([120, 116, 108]), emissiveMap: cofT, side: THREE.DoubleSide });
    for (const sx of [-1, 1]) { const cg2 = new THREE.CylinderGeometry(r - 0.16, r - 0.16, 0.62, 28, 1, true, 0, Math.PI); cg2.rotateZ(Math.PI / 2); cg2.scale(1, (ceil - SPRING - 0.16) / (r - 0.16), 1);
      const a2 = new THREE.Mesh(cg2, COF); a2.position.set(sx * (xi - 0.55), SPRING, (RZN + RZS) / 2); g.add(a2);
      for (const f of [-0.31, 0.31]) { const rg = new THREE.RingGeometry(r - 0.16, r + 0.02, 28, 1, 0, Math.PI); rg.rotateY(Math.PI / 2); rg.scale(1, (ceil - SPRING) / r, 1); const fm = new THREE.Mesh(rg, white); fm.material.side = THREE.DoubleSide; fm.position.set(sx * (xi - 0.55) + f, SPRING, (RZN + RZS) / 2); g.add(fm); }
      for (const zz of [RZN + 0.14, RZS - 0.14]) put(white, sx * (xi - 0.55), SPRING - 0.3, zz, 0.7, 0.3, 0.28); } }
  // (v1308) the side aisles' lower ceilings (the user's northeast-fireplace photograph: a tall middle bay, its half-round windows
  // high up, a lower aisle either side with pendants of its own; photograph 12: the stacks the same, down the middle of them a
  // long barrel vault to the apse's arch)
  { const AY = floor + 3.55, ceilP = (x0, x1, z0, z1) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), white); q.rotation.x = Math.PI / 2; q.position.set((x0 + x1) / 2, AY, (z0 + z1) / 2); g.add(q); };
    for (const [bx, z0, z1] of [[3.3, -zi, RZN - 0.15], [2.3, RZS + 0.15, zi]]) for (const sx of [-1, 1]) {
      const xa = sx * bx, xb = sx * xi; ceilP(Math.min(xa, xb), Math.max(xa, xb), z0, z1);
      if (bx > 3) put(plasterAt('z-', 0), xa, AY, (z0 + z1) / 2, 0.24, ceil - AY, z1 - z0);   // (the middle bay's sides, up from the aisles' ceilings)
      put(white, xa + sx * 0.12, AY - 0.2, (z0 + z1) / 2, 0.16, 0.2, z1 - z0); }   // (a cornice along each)
    const r = 2.3, vl = zi - RZS - 0.15, vg = new THREE.CylinderGeometry(r, r, vl, 32, 1, true, 0, Math.PI); vg.rotateZ(Math.PI / 2); vg.rotateY(Math.PI / 2); vg.scale(1, (ceil - AY - 0.02) / r, 1);
    const v = new THREE.Mesh(vg, new THREE.MeshLambertMaterial({ color: col([244, 244, 240]), emissive: col([150, 150, 146]), side: THREE.DoubleSide })); v.position.set(0, AY, RZS + 0.15 + vl / 2); g.add(v); }
  // (v1282) the full-length portrait in its gilt frame, on the reading room's side of the hall wall, west of the gateway
  // (Google Maps photographs, 2023-25): a man standing in a black coat, a landscape behind
  { const t = tex(120, 220, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a5a48'); gr.addColorStop(0.6, '#7a6c4c'); gr.addColorStop(1, '#3a3022'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#111014'; c.beginPath(); c.moveTo(36, 200); c.lineTo(40, 120); c.quadraticCurveTo(34, 70, 44, 60); c.lineTo(76, 60); c.quadraticCurveTo(88, 70, 80, 120); c.lineTo(84, 200); c.lineTo(64, 200); c.lineTo(60, 140); c.lineTo(56, 200); c.fill();
      c.fillStyle = '#e8e2d4'; c.beginPath(); c.moveTo(54, 60); c.lineTo(66, 60); c.lineTo(62, 92); c.lineTo(58, 92); c.fill(); c.fillStyle = '#d0a888'; c.beginPath(); c.ellipse(60, 46, 9, 12, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2a2018'; c.beginPath(); c.ellipse(60, 38, 10, 6, 0, Math.PI, 0); c.fill(); c.fillStyle = '#1a1612'; c.fillRect(82, 118, 10, 14); });
    put(mat([186, 148, 64], 0.45), -3.2, floor + 1.25, RZN - 0.17, 1.12, 2.1, 0.06); flat(t, 0.9, 1.88, -3.2, floor + 1.36 + 0.94, RZN - 0.205, 0, Math.PI); }
  // ── the hall: its red marble wainscot each side of the vestibule and of the west arch; portraits in gilt frames, a ship
  // print, a framed document, a clock (all as in the user's photograph from the desk)
  for (const [side, u0, u1] of [['x-', RZN + 0.15, RDZ - 1.15], ['x-', RDZ + 1.15, RZS - 0.15], ['x+', RZN + 0.15, RDZ - 1.45], ['x+', RDZ + 1.45, RZS - 0.15]]) { const [, , nx] = WALLS[side], um = (u0 + u1) / 2, [x, z] = onWall(side, um, 0.02); put(mat([104, 56, 50], 0.18), x, floor, z, 0.04, 1.25, u1 - u0); put(mat([130, 74, 64], 0.2), x + nx * 0.02, floor + 1.25, z, 0.07, 0.04, u1 - u0); }
  const portraitT = (seed2) => tex(96, 128, (c, w, h) => { c.fillStyle = '#2a2018'; c.fillRect(0, 0, w, h); const gr = c.createRadialGradient(w / 2, 46, 4, w / 2, 46, 60); gr.addColorStop(0, '#5a4430'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#16120e'; c.beginPath(); c.moveTo(14, h); c.quadraticCurveTo(w / 2, 62 + seed2 * 4, w - 14, h); c.fill(); c.fillStyle = '#d8d0c0'; c.fillRect(w / 2 - 6, 78, 12, 10);
    c.fillStyle = '#c49a7a'; c.beginPath(); c.ellipse(w / 2, 56, 14, 18, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = seed2 ? '#6a6a66' : '#2a1e16'; c.beginPath(); c.ellipse(w / 2, 42, 15, 8, 0, Math.PI, 0); c.fill(); });
  const hang = (t, w2, h2, x, y, z, ry, frame = [176, 136, 60], fd = 0.1) => { const k = put(mat(frame, 0.45), x, y - fd, z, Math.abs(Math.sin(ry)) > 0.5 ? 0.04 : w2 + 2 * fd, h2 + 2 * fd, Math.abs(Math.sin(ry)) > 0.5 ? w2 + 2 * fd : 0.04); flat(t, w2, h2, x + Math.sin(ry) * 0.03, y + h2 / 2, z + Math.cos(ry) * 0.03, 0, ry); return k; };
  hang(portraitT(0), 0.62, 0.95, 3.4, floor + 1.75, RZN + 0.17, 0, [184, 146, 66], 0.12);   // the big portrait, north side, nearest the door
  hang(portraitT(1), 0.45, 0.62, 3.4, floor + 1.85, RZS - 0.17, Math.PI);
  { const t = tex(200, 140, (c, w, h) => { c.fillStyle = '#e4ddc8'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9c2a6'; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = '#5a6e74'; c.fillRect(14, 96, w - 28, 30);
      c.fillStyle = '#1e1a18'; c.beginPath(); c.moveTo(40, 98); c.lineTo(160, 98); c.lineTo(150, 108); c.lineTo(52, 108); c.fill(); c.fillRect(78, 26, 2.5, 72); c.fillRect(118, 20, 2.5, 78); c.fillRect(100, 22, 2, 76);
      c.fillStyle = '#efe8d4'; for (const [mx2, top] of [[80, 28], [120, 22], [101, 24]]) { c.beginPath(); c.moveTo(mx2 + 2, top); c.lineTo(mx2 + 16, 92); c.lineTo(mx2 + 2, 92); c.fill(); } });
    hang(t, 0.9, 0.62, -2.7, floor + 1.55, RZS - 0.17, Math.PI, [40, 30, 24], 0.04); }   // the ship print
  { const t = tex(80, 100, (c, w, h) => { c.fillStyle = '#f0ead8'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a8070'; for (let y = 16; y < h - 12; y += 5) c.fillRect(12, y, w - 24 - (y % 3) * 4, 1.5); });
    hang(t, 0.5, 0.62, -2.3, floor + 1.6, RZN + 0.17, 0, [40, 30, 24], 0.04); }   // a framed document
  { const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 24), white); ck.rotation.x = Math.PI / 2; ck.position.set(-3.6, floor + 2.0, RZN + 0.18); g.add(ck);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.02, 8, 24), mat([40, 30, 24], 0.3)); rim.position.set(-3.6, floor + 2.0, RZN + 0.2); g.add(rim);
    put(mat([20, 20, 20], 0.2), -3.6, floor + 2.0, RZN + 0.21, 0.012, 0.12, 0.01); }
  // the west arch, through into the 2001 wing's hall (v1308: walked through now; buildRocklandAtrium beyond it): the 1903
  // building's back door, a mahogany frame, its fanlight over the transom (the user's photographs 3 and 13)
  { const AW = 2.0, AH = 2.5;
    for (const k of [-1, 1]) { const [px, pz] = onWall('x-', RDZ + k * (AW / 2 + 0.07), 0.06); put(MAH, px, floor, pz, 0.12, AH + 0.12, 0.14); }
    { const [px, pz] = onWall('x-', RDZ, 0.06); put(MAH, px, floor + AH, pz, 0.12, 0.12, AW + 0.28); }
    halfRound('x-', RDZ, floor + AH + 0.12, AW / 2 + 0.05, MAH); }
  // ── (v1309) the east desk, in the hall: one horseshoe of raised cherry panels, two tiers of them, under a thin pale green
  // counter, its round front to the front door; across its back (the arch side) a tall cherry unit of open shelves, binders on
  // them, a work top below; the librarian's chair between, turned to the shelves; the way in at the north-west corner
  // (photographs: the Library Space Traveler blog, 2011, PICT0512; the user's 2026 photographs 3 and 12)
  { const cx = 0.3, cz = RDZ, R = 1.02, AW = 0.45, GRN = mat([170, 190, 176], 0.4), CH = mat([128, 62, 34], 0.3), CHL = mat([150, 78, 42], 0.3), CHD = mat([96, 44, 24], 0.3);
    const shape = (r, n = 24) => { const p = [[cx - AW, cz - r]]; for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 + Math.PI * k / n; p.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } p.push([cx - AW, cz + r]); return p; };
    const run = (pts, y, h, d, m, inset = 0) => { for (let k = 0; k + 1 < pts.length; k++) { const [x1, z1] = pts[k], [x2, z2] = pts[k + 1], L = Math.hypot(x2 - x1, z2 - z1); if (L - 2 * inset < 0.02) continue;
      put(m, (x1 + x2) / 2, y, (z1 + z2) / 2, L - 2 * inset + (inset ? 0 : 0.012), h, d).rotation.y = -Math.atan2(z2 - z1, x2 - x1); } };
    run(shape(R), floor, 1.0, 0.07, CH);                                           // (the front)
    run(shape(R + 0.035), floor, 0.09, 0.02, CHD);                                 // (its plinth)
    run(shape(R + 0.03, 6), floor + 0.14, 0.5, 0.025, CHL, 0.06);                  // (the lower raised panels, six round the front and one each arm)
    run(shape(R + 0.03, 6), floor + 0.72, 0.2, 0.025, CHL, 0.06);                  // (the upper band of panels)
    run(shape(R + 0.045), floor + 0.95, 0.045, 0.03, CHD);                         // (the moulding under the counter)
    run(shape(R - 0.07), floor + 1.0, 0.035, 0.32, GRN);                           // (the counter, pale green, a little proud)
    run(shape(R - 0.38), floor + 0.72, 0.03, 0.56, GRN);                           // (the work surface inside, lower)
    run(shape(R - 0.62), floor, 0.72, 0.03, CHD);                                  // (its kneehole back)
    for (const s of [-1, 1]) put(CHL, cx - AW - 0.03, floor, cz + s * (R - 0.32), 0.06, 1.04, 0.66);   // (the arms' ends)
    // the shelf unit across the back: a work top, two tiers of open shelves facing in, binders and books; paneled behind
    { const x0 = cx - AW - 0.46, z0 = cz - 0.45, z1 = cz + R + 0.04, D = 0.4, xm = x0 + D / 2, zm = (z0 + z1) / 2, L = z1 - z0;
      put(CH, xm, floor, zm, D, 0.72, L); put(GRN, xm + 0.06, floor + 0.72, zm, D + 0.12, 0.03, L + 0.02);
      put(CH, x0 + 0.02, floor + 0.75, zm, 0.04, 0.6, L); put(CHL, x0 - 0.005, floor + 0.12, zm, 0.02, 0.5, L - 0.12);   // (its back, a panel on the far face)
      for (const z of [z0, zm, z1]) put(CH, xm - 0.04, floor + 0.75, z, D - 0.08, 0.6, 0.03);
      for (const y of [1.04, 1.34]) put(y > 1.3 ? GRN : CHL, xm - 0.04, floor + y, zm, D - 0.06, 0.025, L + 0.03);
      let sd = 77; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647, COLS = [[236, 236, 230], [30, 30, 34], [40, 80, 150], [180, 40, 36], [230, 200, 60], [60, 120, 70]];
      for (const y of [0.755, 1.065]) for (let z = z0 + 0.05; z < z1 - 0.05;) { if (Math.abs(z - zm) < 0.03) { z += 0.04; continue; } const t = 0.03 + rr() * 0.05, hb = 0.2 + rr() * 0.07;
        put(mat(COLS[(rr() * COLS.length) | 0], 0.35), x0 + 0.17, floor + y, z + t / 2, 0.24, hb, t); z += t + 0.006; }
      void 0; }
    // a monitor on the work surface, north-east, turned in; a keyboard, a telephone, papers
    { const a = -0.75, mx = cx + Math.cos(a) * (R - 0.42), mz = cz + Math.sin(a) * (R - 0.42), M = new THREE.Group(); M.position.set(mx, floor + 0.75, mz); M.rotation.y = -a + Math.PI / 2; g.add(M);
      put(DARKN, 0, 0, 0, 0.2, 0.02, 0.16, M); put(DARKN, 0, 0.02, 0, 0.04, 0.18, 0.04, M); put(DARKN, 0, 0.18, 0.02, 0.48, 0.32, 0.04, M); put(SCREENN, 0, 0.2, -0.002, 0.44, 0.28, 0.005, M);
      put(mat([30, 30, 32], 0.3), mx - 0.22, floor + 0.75, mz + 0.14, 0.18, 0.02, 0.42).rotation.y = -a + Math.PI / 2; }
    put(DARKN, cx + 0.62, floor + 0.75, cz + 0.62, 0.2, 0.07, 0.16); put(white, cx + 0.85, floor + 0.75, cz + 0.1, 0.24, 0.012, 0.3); put(mat([150, 112, 70], 0.4), cx + 0.7, floor + 0.75, cz - 0.3, 0.26, 0.1, 0.2);
    put(white, cx + 1.05, floor + 1.035, cz + 0.5, 0.22, 0.01, 0.3).rotation.y = 0.4; put(mat([140, 100, 60], 0.4), cx + 1.15, floor + 1.035, cz - 0.1, 0.18, 0.12, 0.24);   // (a parcel and papers on the counter)
    { const ch = new THREE.Group(); ch.position.set(cx - 0.1, floor, cz + 0.15); ch.rotation.y = Math.PI / 2; g.add(ch); const GR = mat([40, 40, 44], 0.3), WH = mat([60, 60, 64], 0.3);   // the chair, black, turned to the shelves
      put(WH, 0, 0, 0, 0.56, 0.04, 0.06, ch); put(WH, 0, 0, 0, 0.06, 0.04, 0.56, ch); put(WH, 0, 0.04, 0, 0.05, 0.38, 0.05, ch); put(GR, 0, 0.44, 0, 0.5, 0.08, 0.48, ch); put(GR, 0, 0.5, 0.24, 0.46, 0.62, 0.06, ch); }
    blocks.push([cx - AW - 0.3, cx + R - 0.1, cz - R + 0.12, cz + R - 0.12]); }   // (v1309: drawn in, so there's a way past it either side)
  // ── the stacks: freestanding oak ranges either side of a middle aisle, shelved both faces; green step stools
  const range = (xa, xb, zc) => {
    const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), L = x1 - x0, xm = (x0 + x1) / 2, RH = 2.1, RD = 0.56;
    put(OAKD, xm, floor, zc, L, 0.1, RD); put(OAK, xm, floor + RH, zc, L + 0.04, 0.06, RD + 0.04); put(OAKD, xm, floor, zc, L, RH, 0.03);
    for (const x of [x0, x1]) put(OAK, x, floor, zc, 0.05, RH, RD + 0.02);
    const bays2 = Math.max(1, Math.round(L / 0.9)), bw = L / bays2; for (let k = 1; k < bays2; k++) put(OAK, x0 + k * bw, floor, zc, 0.03, RH, RD);
    for (let s = 0; s < 6; s++) { const y = floor + 0.12 + s * (RH - 0.2) / 6; put(OAK, xm, y - 0.02, zc, L, 0.02, RD);
      for (const f of [-1, 1]) for (let k = 0; k < bays2; k++) { let u = x0 + k * bw + 0.03; const stop = u + (bw - 0.06) * (0.7 + rnd() * 0.28);
        while (u < stop) { const t = 0.02 + rnd() * 0.035, h = Math.min(0.29, 0.17 + rnd() * 0.12), d = 0.17 + rnd() * 0.07; if (u + t > stop) break;
          const c = BINDINGS[rnd() * BINDINGS.length | 0], v = 0.85 + rnd() * 0.3; books.push([u + t / 2, y, zc + f * (0.03 + d / 2), t, h, d, false, c.map(x => Math.min(255, x * v))]); u += t + 0.001; } } }
    blocks.push([x0 - 0.12, x1 + 0.12, zc - RD / 2 - 0.12, zc + RD / 2 + 0.12]);
  };
  const stacksZ = [3.75, 5.2, 6.65, 8.1];
  for (const zc of stacksZ) { range(-1.0, -3.7, zc); range(1.0, 3.7, zc); }
  for (const [sx, sz] of [[-0.82, 4.45], [0.82, 7.35]]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.4, 16), mat([150, 190, 160], 0.4)); st.position.set(sx, floor + 0.2, sz); g.add(st); }
  // the apse's arch: a deep plaster soffit across it, pilasters each side, a gilt cartouche at its crown; in the apse a
  // round oak table and its chairs
  if (BAY) {
    put(plaster, 0, ceil - 0.85, zi, 2 * xi, 0.85, 0.5); put(white, 0, ceil - 0.92, zi, 2 * xi, 0.08, 0.56);
    for (const k of [-1, 1]) { put(CREAM, k * (xi - 0.22), floor, zi - 0.05, 0.44, ceil - floor - 0.9, 0.5); put(white, k * (xi - 0.22), ceil - 1.15, zi - 0.05, 0.58, 0.22, 0.6); }
    // (v1308, the user's photograph 12) over the apse's arch a gilt eagle, wings spread, on a shield, a flag either side
    const ct = tex(256, 160, (c, w, h) => {
      for (const s2 of [-1, 1]) { c.save(); c.translate(w / 2 + s2 * 34, 120); c.rotate(s2 * 0.75); c.fillStyle = '#7a5a18'; c.fillRect(-2, -100, 4, 100);
        for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#efe8dc' : '#b23a34'; c.fillRect(s2 > 0 ? 2 : -60, -96 + k * 6, 58, 6); } c.fillStyle = '#2c3e78'; c.fillRect(s2 > 0 ? 2 : -60, -96, 24, 20); c.restore(); }
      c.fillStyle = '#c89c3a'; c.strokeStyle = '#6a4a14'; c.lineWidth = 2;
      for (const s2 of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s2 * 10, 62); c.quadraticCurveTo(w / 2 + s2 * 50, 20, w / 2 + s2 * 112, 16); for (let k = 0; k < 6; k++) c.lineTo(w / 2 + s2 * (108 - k * 14), 30 + k * 9 + (k % 2) * 6); c.lineTo(w / 2 + s2 * 14, 92); c.closePath(); c.fill(); c.stroke(); }
      c.beginPath(); c.ellipse(w / 2, 82, 18, 30, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.arc(w / 2, 46, 11, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#e8c860'; c.beginPath(); c.moveTo(w / 2 + 8, 44); c.lineTo(w / 2 + 20, 48); c.lineTo(w / 2 + 8, 52); c.fill();
      c.fillStyle = '#efe8dc'; c.beginPath(); c.moveTo(w / 2 - 15, 72); c.lineTo(w / 2 + 15, 72); c.lineTo(w / 2 + 14, 96); c.quadraticCurveTo(w / 2, 112, w / 2 - 14, 96); c.closePath(); c.fill();
      c.fillStyle = '#2c3e78'; c.fillRect(w / 2 - 15, 72, 30, 8); c.fillStyle = '#b23a34'; for (let k = 0; k < 4; k++) c.fillRect(w / 2 - 12 + k * 7, 80, 3.5, 22);
      c.fillStyle = '#c89c3a'; c.beginPath(); c.moveTo(w / 2 - 24, 116); c.lineTo(w / 2 + 24, 116); c.lineTo(w / 2 + 10, 128); c.lineTo(w / 2 - 10, 128); c.fill(); }, true);
    const cm = new THREE.MeshLambertMaterial({ map: ct, emissive: col([90, 70, 30]), emissiveMap: ct, alphaTest: 0.3, transparent: false });
    flat(null, 1.6, 1.0, 0, ceil - 0.62, zi - 0.26, 0, Math.PI, cm);
    const { cx, cz } = BAY, tb = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 32), OAK); tb.position.set(cx, floor + 0.72, cz); g.add(tb);
    put(OAKD, cx, floor, cz, 0.25, 0.72, 0.25); put(OAKD, cx, floor, cz, 0.8, 0.06, 0.8);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; spindle(cx + Math.sin(a) * 1.25, cz + Math.cos(a) * 1.25, a); }
    put(mat(BINDINGS[5], 0.3), cx + 0.2, floor + 0.745, cz - 0.1, 0.3, 0.02, 0.4); blocks.push([cx - 1.65, cx + 1.65, cz - 1.65, cz + 1.65]);
  }
  // a deeper cornice all round, white
  for (const [side, [x, z, nx, nz, L]] of Object.entries(WALLS)) if (side !== 'z+') put(white, x + nx * 0.22, ceil - 0.18, z + nz * 0.22, nx ? 0.14 : L, 0.18, nx ? L : 0.14);
  // the lights: white glass bowls hung on rods (the reading room's, as photographed); a white globe in the hall
  const bowl = (x, z, drop) => { put(brass, x, ceil - drop, z, 0.025, drop, 0.025); const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lamp); b2.position.set(x, ceil - drop, z); g.add(b2); put(brass, x, ceil - drop - 0.02, z, 0.12, 0.04, 0.12); };
  for (const [x, z] of [[-2.3, -8.0], [2.3, -8.0], [-2.3, -4.6], [2.3, -4.6], [0, 4.6], [0, 7.6]]) bowl(x, z, 1.3);
  for (const x of [-4.4, 4.4]) for (const z of [-8.6, -5.6, -3.2, 4.4, 7.4]) bowl(x, z, ceil - floor - 3.55 + 0.5);   // (v1308: the side aisles', under their lower ceilings)
  if (BAY) bowl(BAY.cx, BAY.cz, 1.3);
  for (const x of [-2.6, 2.6]) bowl(x, RDZ, 0.55);   // (the hall's, under its vault)
  }
  if (style === 'nh') {
  // ── (v1278) North Haven: the 1939 library (Cora A. Spaulding's bequest), restored 2025, as the library's own
  // photographs show it (northhavenlibrary.org, home and gallery pages): one long reading room open to its roof, sage-green
  // trusses across it, white walls, white built-in bookcases all round, a pine floor; a black tufted Chesterfield under the
  // triple window, a tall standing desk, a slant-top desk with the big dictionary open on it, Windsor chairs, a wing chair,
  // a book cart, schoolhouse globes hung low, a ship model up on the cases. At its east end a cross wall of bookcases, a
  // doorway through the middle into the small room by the front door (a flat ceiling, shelves round its one window).
  // Read off the photographs by eye: sizes and places; the east room's layout; the north and west walls' (no windows seen).
  const tex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const flat = (t, w, h, x, y, z, ry = 0) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, emissive: col([70, 66, 60]), emissiveMap: t })); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); return q; };
  const WALLW = mat([240, 240, 234], 0.45), SAGE = mat([140, 168, 152], 0.35), PINE = mat([196, 150, 100], 0.3), WIND = mat([124, 80, 46], 0.3), BLACK = mat([28, 28, 30], 0.2);
  const quad = (pts, m) => { const geo = new THREE.BufferGeometry(); const [a, b, c, d] = pts; geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); geo.computeVertexNormals(); const k = new THREE.Mesh(geo, m); g.add(k); return k; };
  const RM = new THREE.MeshLambertMaterial({ color: col([244, 244, 238]), emissive: col([196, 196, 190]), side: THREE.DoubleSide });
  // the roof's underside, from the eaves up to the ridge, over the reading room; the gable ends' white triangles
  for (const s2 of [-1, 1]) quad([[s2 * xi, ceil, part], [0, ridge, part], [0, ridge, zi], [s2 * xi, ceil, zi]], RM);
  for (const zg of [zi - 0.01, part + 0.11]) { const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute([-xi, ceil, zg, xi, ceil, zg, 0, ridge, zg], 3)); tg.computeVertexNormals(); g.add(new THREE.Mesh(tg, RM)); }
  // the cross wall: white, a doorway in its middle, cased; the bookcases on its west face (the generic run, wall 'p')
  { const DW = 1.1, DH = 2.25, zc = part; for (const s2 of [-1, 1]) { const x0 = s2 * DW / 2, x1 = s2 * xi; put(WALLW, (x0 + x1) / 2, floor, zc, Math.abs(x1 - x0), ceil - floor, 0.2); blocks.push([Math.min(x0, x1), Math.max(x0, x1), zc - 0.15, zc + 0.15]); }
    put(WALLW, 0, floor + DH, zc, DW, ceil - floor - DH, 0.2); for (const s2 of [-1, 1]) put(white, s2 * (DW / 2 + 0.05), floor, zc + 0.12, 0.1, DH + 0.1, 0.06); put(white, 0, floor + DH, zc + 0.12, DW + 0.2, 0.1, 0.06);
    // the small room's flat ceiling, two globes on it
    const FC = floor + 2.9, cg = new THREE.PlaneGeometry(2 * xi, zc + zi); cg.rotateX(Math.PI / 2); const fc = new THREE.Mesh(cg, ceilM); fc.position.set(0, FC, (zc - zi) / 2); g.add(fc);
    for (const s2 of [-1, 1]) { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), lamp); gl.position.set(s2 * 1.4, FC - 0.22, zc - 1.6); g.add(gl); }
    // the plaque (its words as on it): on the small room's side of the cross wall, by the doorway
    const pt = tex(180, 260, (c, w, h) => { c.fillStyle = '#7f847c'; c.fillRect(0, 0, w, h); c.fillStyle = '#c4c8c2'; c.beginPath(); c.ellipse(w / 2, h / 2 + 6, 66, 104, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#6a6e68'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#2c3e5e'; c.textAlign = 'center'; c.font = 'bold 11px Georgia'; c.fillText('NORTH HAVEN LIBRARY', w / 2, 64);
      c.fillStyle = '#d4a020'; c.beginPath(); c.arc(w / 2, 82, 6, 0, Math.PI * 2); c.fill(); c.fillStyle = '#b0302a'; c.fillRect(w / 2 - 16, 90, 32, 7);
      c.fillStyle = '#2c3e5e'; c.font = '8px Georgia'; ['Organized in 1898 by', 'MRS FRANCIS W CHANDLER', 'and MRS ALFRED BOWDITCH', 'It was incorporated in 1916', 'and in 1939 this building was', 'erected through a bequest', 'of CORA A SPAULDING in', 'memory of her parents', 'FREEMAN HALL SMITH', 'and ANN ELIZA SMITH', 'of this town and by', 'generous public', 'subscriptions'].forEach((l, i) => c.fillText(l, w / 2, 112 + i * 10.5)); });
    put(mat([120, 124, 118], 0.4), -1.35, floor + 1.25, zc - 0.11, 0.62, 0.9, 0.03); flat(pt, 0.5, 0.72, -1.35, floor + 1.7, zc - 0.13, Math.PI); }
  // the trusses, sage green: a tie across at the eaves, the rafters' chords, a king post, struts
  const beam = (x1, y1, x2, y2, zt, th = 0.15, m = SAGE) => { const L2 = Math.hypot(x2 - x1, y2 - y1), k = new THREE.Mesh(new THREE.BoxGeometry(L2, th, 0.16), m); k.position.set((x1 + x2) / 2, (y1 + y2) / 2, zt); k.rotation.z = Math.atan2(y2 - y1, x2 - x1); g.add(k); return k; };
  const rise = ridge - ceil, roofY = x => ceil + rise * (1 - Math.abs(x) / xi) - 0.1;
  for (const zt of [part + (zi - part) * 0.27, part + (zi - part) * 0.52, part + (zi - part) * 0.77]) {   // (the user's photograph: queen posts and a straining beam, a king post, diagonals)
    const QX = xi * 0.5, QY = roofY(QX) - 0.08; beam(-xi, ceil - 0.08, xi, ceil - 0.08, zt, 0.2); beam(-QX, QY, QX, QY, zt, 0.16); beam(0, ceil - 0.08, 0, QY, zt, 0.14);
    for (const s2 of [-1, 1]) { beam(s2 * xi, ceil, s2 * QX, QY + 0.06, zt, 0.17); beam(s2 * QX, ceil - 0.08, s2 * QX, QY, zt, 0.15); beam(s2 * QX, QY, 0, ceil - 0.02, zt, 0.13); } }
  // the pendants: milk-glass cones on long rods, in pairs down the room (the user's photograph)
  for (const lz of [part + 1.6, (part + zi) / 2, zi - 2.6]) for (const lx of [-2.5, 2.5]) {
    const top = roofY(lx) + 0.08, y = floor + 2.85; put(mat([60, 50, 36], 0.3), lx, y, lz, 0.02, top - y, 0.02);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.22, 0.22, 20), lamp); sh.position.set(lx, y - 0.11, lz); g.add(sh); const bb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6), lamp); bb.position.set(lx, y - 0.24, lz); g.add(bb); }
  // ── the furniture
  const windsor = (x, z, face, m = WIND) => {   // a Windsor chair: a saddle seat, splayed legs, a bow back on spindles
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.22, 0.05, 16), m); st.position.set(0, 0.45, 0); c.add(st);
    for (const [a, b] of [[-0.15, -0.14], [0.15, -0.14], [-0.15, 0.14], [0.15, 0.14]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.47, 8), m); l.position.set(a * 1.15, 0.22, b * 1.15); l.rotation.set(-b * 0.5, 0, a * 0.5); c.add(l); }
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.016, 6, 16, Math.PI), m); bow.position.set(0, 0.62, 0.16); c.add(bow);
    for (const a of [-0.14, -0.07, 0, 0.07, 0.14]) put(m, a, 0.47, 0.16, 0.014, 0.18 + Math.sqrt(Math.max(0, 0.044 - a * a)) * 1.0, 0.014, c);
    blocks.push([x - 0.3, x + 0.3, z - 0.3, z + 0.3]); return c;
  };
  { const x = xi - 0.65, z = 2.3, c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = Math.PI / 2; g.add(c);   // the Chesterfield, black, tufted, rolled arms
    const LM = mat([26, 28, 30], 0.18), W2 = 2.0; put(LM, 0, 0.12, 0, W2, 0.3, 0.86, c); put(LM, 0, 0.42, -0.05, W2 - 0.34, 0.1, 0.66, c); put(LM, 0, 0.12, 0.33, W2, 0.62, 0.2, c);
    for (const s2 of [-1, 1]) { put(LM, s2 * (W2 / 2 - 0.09), 0.12, 0, 0.18, 0.5, 0.86, c); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.86, 12), LM); r.rotation.x = Math.PI / 2; r.position.set(s2 * (W2 / 2 - 0.09), 0.64, 0); c.add(r); }
    const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, W2, 12), LM); rb.rotation.z = Math.PI / 2; rb.position.set(0, 0.74, 0.33); c.add(rb);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) put(mat([8, 8, 10], 0.1), -0.8 + i * 0.2 + j * 0.1, 0.5 + j * 0.13, 0.225, 0.025, 0.025, 0.01, c);   // (its buttons)
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(mat([60, 40, 24], 0.3), a * (W2 / 2 - 0.1), 0, b * 0.36, 0.06, 0.12, 0.06, c);
    blocks.push([x - 0.5, x + 0.5, z - 1.05, z + 1.05]);
    const fig = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.3, 8), mat([30, 30, 32], 0.2)); fig.position.set(xi - 0.17, floor + 0.62 + 0.15, z); g.add(fig);   // the little dark figure on the sill
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat([30, 30, 32], 0.2)); hd.position.set(xi - 0.17, floor + 0.96, z); g.add(hd);
    for (const dz of [-1.3, 1.2]) put(mat([60, 50, 44], 0.3), xi - 0.17, floor + 0.62, z + dz, 0.04, 0.16, 0.2); }
  { const x = xi - 0.75, z = 0.55; put(mat([74, 44, 28], 0.3), x, floor, z, 0.62, 1.15, 0.95); const tp = put(mat([86, 52, 32], 0.3), x - 0.05, floor + 1.15, z, 0.7, 0.05, 1.0); tp.rotation.z = -0.25;   // the tall standing desk
    blocks.push([x - 0.4, x + 0.4, z - 0.55, z + 0.55]); }
  windsor(xi - 1.45, 0.4, Math.PI / 2 + 0.6);
  { const x = 1.0, z = 1.5; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(mat([96, 56, 32], 0.3), x + a * 0.25, floor, z + b * 0.38, 0.05, 0.72, 0.05);   // the slant-top desk, the dictionary open on it
    put(mat([96, 56, 32], 0.3), x, floor + 0.55, z, 0.56, 0.18, 0.84); const tp = put(mat([110, 66, 38], 0.3), x, floor + 0.78, z, 0.6, 0.04, 0.88); tp.rotation.z = 0.18;
    const dt = tex(128, 64, (c, w, h) => { c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a8070'; for (let y = 6; y < h - 4; y += 3) { c.fillRect(4, y, 56, 1); c.fillRect(68, y, 56, 1); } c.fillStyle = '#5a4a3a'; c.fillRect(63, 0, 2, h); });
    const dq = flat(dt, 0.58, 0.42, x, floor + 0.87, z); dq.rotation.set(-Math.PI / 2, 0, 0); dq.rotation.y = 0; dq.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), 0.18);
    blocks.push([x - 0.4, x + 0.4, z - 0.55, z + 0.55]); }
  windsor(1.25, 2.45, Math.PI + 0.4); windsor(0.35, 0.55, -0.6);
  const wing = (x, z, face, m) => {   // a wing chair: a high back, wings, rolled arms, a loose seat cushion
    const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(m, 0, 0.12, 0, 0.82, 0.32, 0.8, c); put(m, 0, 0.44, -0.04, 0.56, 0.1, 0.66, c); put(m, 0, 0.12, 0.33, 0.82, 1.0, 0.16, c);
    for (const s2 of [-1, 1]) { put(m, s2 * 0.34, 0.12, 0.02, 0.14, 0.5, 0.76, c); put(m, s2 * 0.36, 0.6, 0.2, 0.1, 0.5, 0.32, c); }
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(mat([70, 46, 28], 0.3), a * 0.33, 0, b * 0.32, 0.05, 0.12, 0.05, c);
    blocks.push([x - 0.5, x + 0.5, z - 0.5, z + 0.5]);
  };
  wing(xi - 0.85, zi - 1.6, Math.PI / 2 + 0.7, mat([190, 160, 120], 0.35));   // the tan one, in the south-west corner by the window
  windsor(xi - 1.0, zi - 3.1, Math.PI / 2 + 0.9);
  { const x = 0.3, z = -0.9; for (const yy of [0.18, 0.5]) { put(PINE, x, floor + yy, z, 0.45, 0.03, 0.95); for (let k = 0; k < 12; k++) put(mat(BINDINGS[(k * 3 + (yy > 0.3 ? 5 : 0)) % BINDINGS.length], 0.3), x + (k % 2 ? 0.1 : -0.1), floor + yy + 0.03, z - 0.4 + k * 0.07, 0.18, 0.22, 0.05); }   // the book cart
    for (const s2 of [-1, 1]) put(PINE, x, floor + 0.08, z + s2 * 0.47, 0.45, 0.84, 0.03); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10), BLACK); wh.rotation.x = Math.PI / 2; wh.position.set(x + a * 0.18, floor + 0.04, z + b * 0.42); g.add(wh); }
    blocks.push([x - 0.3, x + 0.3, z - 0.55, z + 0.55]); }
  // the west end (the user's photograph, July 2026): a big blue oriental rug, a round dark table on it with two tall
  // slat-back chairs; a slanted magazine rack by the north cases, a Windsor before it; a sack-back Windsor nearer
  { const rt = tex(192, 256, (c, w, h) => { c.fillStyle = '#c8bfa8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2e4a6e'; c.fillRect(10, 10, w - 20, h - 20); c.fillStyle = '#b8ae96'; c.fillRect(18, 18, w - 36, h - 36);
      c.fillStyle = '#3c5a80'; c.fillRect(26, 26, w - 52, h - 52); let s2 = 7; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 260; k++) { c.fillStyle = ['#2a4262', '#6f88a8', '#c8bfa8', '#4e6c92'][k % 4]; c.beginPath(); c.ellipse(30 + r2() * (w - 60), 30 + r2() * (h - 60), 2 + r2() * 4, 1.5 + r2() * 2.5, r2() * 3, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = 'rgba(200,190,168,0.5)'; c.beginPath(); c.ellipse(w / 2, h / 2, 34, 50, 0, 0, Math.PI * 2); c.fill(); });
    const rq = flat(rt, 3.4, 4.6, 0, floor + 0.01, zi - 3.6); rq.rotation.set(-Math.PI / 2, 0, 0); }
  { const x = 0, z = zi - 3.3, DK = mat([44, 38, 34], 0.25), t = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 24), DK); t.position.set(x, floor + 0.74, z); g.add(t);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(DK, x + a * 0.3, floor, z + b * 0.3, 0.06, 0.74, 0.06);
    const slat = (cx, cz, face) => { const c = new THREE.Group(); c.position.set(cx, floor, cz); c.rotation.y = face; g.add(c); put(DK, 0, 0.45, 0, 0.44, 0.05, 0.42, c);
      for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18]]) put(DK, a, 0, b, 0.045, 0.45, 0.045, c); for (const a of [-0.19, 0.19]) put(DK, a, 0, 0.19, 0.05, 1.12, 0.05, c);
      for (const a of [-0.1, 0, 0.1]) put(DK, a, 0.52, 0.2, 0.06, 0.5, 0.02, c); put(DK, 0, 1.02, 0.2, 0.42, 0.08, 0.04, c); put(DK, 0, 0.5, 0.2, 0.4, 0.04, 0.03, c); };
    slat(x, z + 0.75, 0); slat(x, z - 0.75, Math.PI); blocks.push([x - 0.7, x + 0.7, z - 1.0, z + 1.0]); }
  { const x = -xi + 0.75, z = zi - 2.2, c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = -Math.PI / 2 + 0.5; g.add(c);   // the slanted magazine rack
    put(mat([110, 66, 36], 0.3), 0, 0, 0, 0.7, 0.08, 0.5, c); for (const s2 of [-1, 1]) put(mat([110, 66, 36], 0.3), s2 * 0.34, 0, 0, 0.04, 1.3, 0.5, c);
    for (let k = 0; k < 4; k++) { const sl = put(mat([126, 78, 44], 0.3), 0, 0.25 + k * 0.28, -0.05 + k * 0.06, 0.64, 0.02, 0.3, c); sl.rotation.x = -0.7; put(mat(BINDINGS[(k * 5 + 2) % BINDINGS.length], 0.35), 0, 0.3 + k * 0.28, -0.05 + k * 0.06, 0.22, 0.26, 0.02, c).rotation.x = -0.7; }
    blocks.push([x - 0.5, x + 0.5, z - 0.5, z + 0.5]); }
  windsor(-xi + 1.35, zi - 2.9, Math.PI / 2 + 0.5); windsor(-2.0, zi - 6.2, Math.PI / 2 + 0.9);
  // the french doors' gable: a plaster arch round them and the half-round window high over; a ship model up on each run of cases
  { const AR = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.52, 40, 1, 0, Math.PI), white); AR.position.set(0, floor + 2.6, zi - 0.03); AR.rotation.y = Math.PI; g.add(AR);
    halfRound('z+', 0, floor + 2.85, 0.55, white);
    const ship = (sx, sz, ry, hull, sail) => { const S3 = new THREE.Group(); S3.position.set(sx, floor + CASE_H + 0.1, sz); S3.rotation.y = ry; g.add(S3);
      put(hull, 0, 0, 0, 0.16, 0.14, 0.95, S3); put(mat([220, 214, 200], 0.4), 0, 0.14, 0, 0.165, 0.02, 0.96, S3);
      for (const [mz, mh] of [[-0.25, 0.55], [0.05, 0.65], [0.3, 0.5]]) { put(mat([50, 40, 30], 0.3), 0, 0.14, mz, 0.015, mh, 0.015, S3); if (sail) put(sail, 0, 0.26, mz, 0.01, mh * 0.62, 0.24, S3); else for (const yy of [0.3, 0.45, 0.58]) put(mat([50, 40, 30], 0.3), 0, yy, mz, 0.01, 0.01, 0.3, S3); } };
    ship(2.9, zi - 0.25, Math.PI / 2, mat([40, 30, 24], 0.3), null); ship(-2.9, zi - 0.25, Math.PI / 2, mat([40, 96, 80], 0.3), mat([238, 232, 216], 0.45));
    for (const s2 of [-1, 1]) for (const bx of [1.6, 3.0, 4.2]) put(brass, s2 * bx, floor + CASE_H - 0.12, zi - 0.4, 0.2, 0.04, 0.04); }
  { const x = -1.3, z = part + 1.3, t = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 20), PINE); t.position.set(x, floor + 0.72, z); g.add(t); put(mat([96, 56, 32], 0.3), x, floor, z, 0.08, 0.72, 0.08);   // a small round table near the cross wall
    windsor(x - 0.6, z + 0.2, -Math.PI / 2 - 0.3); windsor(x + 0.65, z + 0.1, Math.PI / 2 + 0.2); blocks.push([x - 0.55, x + 0.55, z - 0.55, z + 0.55]); }
  }
  if (SWH) {
  // ── (v1279) Southwest Harbor: the 1895 library (Prof. Eleazer Bartlett Homer, architect), "the area under the
  // cypress-paneled hip roof, which forms the main reading room today" (the library's history, swhplibrary.org). As the
  // library's annual reports (2023-2025) photograph it, and (v1280) a visitor's photograph straight at the fireplace wall
  // (Traveler Tina, "The Libraries of Mount Desert Island", 2023), a 1940s one of the same wall (the library's history page):
  // walls of narrow cypress boards laid level, the boarded hip ceiling rising to its peak, a cornice round the walls lit
  // from on top; in the middle of the south wall the painted-brick chimney breast, wide below, curving in to a stack that
  // runs up into the ceiling; an arched fireplace, the oak shelf and a panelled band over it with the clock, a framed
  // schooner on the brick; high windows, a pair east of it and one west, over low oak bookcases; a glass case under the west
  // one; maroon shades; a black sofa facing the fire, Mission rockers, a table with slat-back chairs; the front door at the
  // east wall's south end, the book return by it; the bronze bust and the hooked rug of roosters north of the door; a tall
  // carved board by the way through to the newer rooms. Read off by eye: sizes, and where the furniture stands.
  const tex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const flat = (t, w, h, x, y, z, ry = 0, extra = {}) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, emissive: col([80, 76, 70]), emissiveMap: t, ...extra })); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); return q; };
  const OAKS = mat([168, 116, 66], 0.32), OAKD = mat([120, 78, 42], 0.3), CORN = mat([150, 98, 54], 0.34), top = hip, r = Math.max(0, zi - xi);
  // the ceiling: the hip's four boarded planes, the boards level along each (uv: along the eave, up the slope, metres)
  { const CY = cypress(true), face = (pts, uvs) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs.flat(), 2)); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, CY)); };
    const VX = Math.hypot(xi, top - ceil), VZ = Math.hypot(zi - r, top - ceil);
    for (const s2 of [-1, 1]) {
      face([[s2 * xi, ceil, -zi], [s2 * xi, ceil, zi], [0, top, r], [s2 * xi, ceil, -zi], [0, top, r], [0, top, -r]], [[-zi, 0], [zi, 0], [r, VX], [-zi, 0], [r, VX], [-r, VX]]);
      face([[-xi, ceil, s2 * zi], [xi, ceil, s2 * zi], [0, top, s2 * r]], [[-xi, 0], [xi, 0], [0, VZ]]);
    }
    // the hip rafters' cover boards and the short ridge; a glow on the boards just over the cornice (its lights)
    const rod = (a, b, th, m) => { const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), k = new THREE.Mesh(new THREE.BoxGeometry(th, th * 0.6, d.length()), m); k.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()); g.add(k); };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rod([sx * xi, ceil, sz * zi], [0, top - 0.02, sz * r], 0.12, OAKD);
    if (r > 0.05) rod([0, top - 0.02, -r], [0, top - 0.02, r], 0.14, OAKD);
    const glowT = tex(4, 64, (c, w, h) => { const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,214,150,0.85)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const GLOW = new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.75 }), f = 0.3, yf = ceil + f * (top - ceil) - 0.015;
    const gface = pts => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); const k = new THREE.Mesh(geo, GLOW); k.renderOrder = 3; g.add(k); };
    for (const s2 of [-1, 1]) {
      const xf = s2 * xi * (1 - f), zf = zi - f * (zi - r), zf2 = (zi - r) * (1 - f) + r, xf2 = xi * (1 - f);
      gface([[s2 * xi, ceil - 0.015, -zi], [s2 * xi, ceil - 0.015, zi], [xf, yf, zf], [s2 * xi, ceil - 0.015, -zi], [xf, yf, zf], [xf, yf, -zf]]);
      gface([[-xi, ceil - 0.015, s2 * zi], [xi, ceil - 0.015, s2 * zi], [xf2, yf, s2 * zf2], [-xi, ceil - 0.015, s2 * zi], [xf2, yf, s2 * zf2], [-xf2, yf, s2 * zf2]]);
    } }
  // the cornice round the walls: a frieze board, the crown, the light strip hidden on top
  for (const [side, [x, z, nx, nz, L]] of Object.entries(WALLS)) {
    if (side === 'p') continue;
    const ax = !!nx, bx = (o, y, d, h, m) => put(m, x + nx * o, y, z + nz * o, ax ? d : L, h, ax ? L : d);
    bx(0.03, ceil - 0.42, 0.06, 0.26, CORN); bx(0.1, ceil - 0.16, 0.2, 0.16, CORN); bx(0.16, ceil - 0.2, 0.12, 0.05, OAKD); bx(0.14, ceil, 0.05, 0.015, lamp);
  }
  // ── the chimney breast: painted brick, an arched fireplace, the oak shelf and its panelled band, the clock, the picture over
  const BH2 = top - 0.3 - floor, BW = 3.0, BU = 1.7, BD = 0.42, YS = 1.23, YB = 1.55, YT = 2.35;   // (wide below, the shelf at YS, the panelled band to YB, curving in to the stack by YT: the 2023 photograph's proportions of the 2.95 m wall)
  const paintT = tex(128, 96, (c, w, h) => { let s3 = 17; const r3 = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647; c.fillStyle = '#7e3a30'; c.fillRect(0, 0, w, h);
    for (let row = 0; row < 12; row++) for (let k = -1; k < 5; k++) { const v = 0.94 + r3() * 0.1; c.fillStyle = `rgb(${150 * v | 0},${64 * v | 0},${52 * v | 0})`; c.fillRect(k * 32 + (row % 2) * 16 + 1, row * 8 + 1, 30, 6.8); } });
  paintT.wrapS = paintT.wrapT = THREE.RepeatWrapping; paintT.repeat.set(1 / 0.9, 1 / 0.9);
  const BRICKF = new THREE.MeshLambertMaterial({ map: paintT, emissive: col([80, 64, 56]), emissiveMap: paintT });
  { const sh = new THREE.Shape(), a = BW / 2, b = BU / 2; sh.moveTo(-a, 0); sh.lineTo(a, 0); sh.lineTo(a, YB); sh.bezierCurveTo(a, YB + 0.55, b, YT - 0.5, b, YT); sh.lineTo(b, BH2); sh.lineTo(-b, BH2); sh.lineTo(-b, YT); sh.bezierCurveTo(-b, YT - 0.5, -a, YB + 0.55, -a, YB); sh.lineTo(-a, 0);
    const k = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: BD, bevelEnabled: false, curveSegments: 16 }), BRICKF); k.position.set(SWF, floor, zi - BD); g.add(k); }
  // the arched opening, dark; the hearth before it
  { const sh = new THREE.Shape(), R2 = 0.5, HH = 0.22; sh.moveTo(-R2, 0); sh.lineTo(R2, 0); sh.lineTo(R2, HH); sh.absarc(0, HH, R2, 0, Math.PI, false); sh.lineTo(-R2, 0);
    const k = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col([22, 16, 14]) })); k.position.set(SWF, floor + 0.02, zi - BD - 0.005); k.rotation.y = Math.PI; g.add(k);
    put(mat([96, 90, 86], 0.3), SWF, floor, zi - BD - 0.3, BW + 0.1, 0.03, 0.6); }
  // the mantel: the oak shelf across the breast, a frieze under it, the panelled band over it (three panels)
  { const zf = zi - BD, MW = BW + 0.04;
    put(OAKD, SWF, floor + YS - 0.12, zf - 0.03, MW, 0.12, 0.06); put(OAKS, SWF, floor + YS, zf - 0.12, MW + 0.14, 0.05, 0.24);
    put(OAKS, SWF, floor + YS + 0.05, zf - 0.03, MW, YB - YS - 0.05, 0.06); put(OAKD, SWF, floor + YB - 0.04, zf - 0.07, MW + 0.06, 0.06, 0.12);
    for (const k of [-1, 0, 1]) put(OAKD, SWF + k * (MW / 3), floor + YS + 0.12, zf - 0.065, MW / 3 - 0.2, YB - YS - 0.26, 0.015);
    // the clock: dark wood, an arched top, a cream dial
    const cx = SWF, cz = zf - 0.13, CK = mat([70, 44, 26], 0.3), CY0 = floor + YS + 0.05; put(CK, cx, CY0, cz, 0.36, 0.24, 0.12);
    const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 20, 1, false, -Math.PI / 2, Math.PI), CK); arch.rotation.x = Math.PI / 2; arch.position.set(cx, CY0 + 0.24, cz); g.add(arch);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ color: col([236, 226, 196]) })); dial.position.set(cx, CY0 + 0.21, cz - 0.065); dial.rotation.y = Math.PI; g.add(dial);
    for (const [a, l] of [[0.5, 0.07], [2.2, 0.095]]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.008, l, 0.004), new THREE.MeshBasicMaterial({ color: 0x111111 })); hd.position.set(cx - Math.sin(a) * l / 2, CY0 + 0.21 + Math.cos(a) * l / 2, cz - 0.068); hd.rotation.z = a; g.add(hd); }
    // the framed picture on the brick (2025): a schooner under sail, pale sky, a dark hull on blue water, a dark frame
    const rug = tex(220, 160, (c, w, h) => { c.fillStyle = '#2e2620'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a5a48'; c.fillRect(6, 6, w - 12, h - 12); c.fillStyle = '#e8e2d2'; c.fillRect(12, 12, w - 24, h - 24);
      c.fillStyle = '#d4dcdc'; c.fillRect(18, 18, w - 36, h - 36); c.fillStyle = '#5c7894'; c.fillRect(18, h - 52, w - 36, 34);
      for (let y = h - 50; y < h - 20; y += 6) { c.strokeStyle = 'rgba(220,230,240,0.5)'; c.beginPath(); c.moveTo(22, y); for (let x = 22; x < w - 22; x += 10) c.lineTo(x + 5, y + (x % 20 ? 2 : -2)); c.stroke(); }
      c.fillStyle = '#1e1c1c'; c.beginPath(); c.moveTo(48, h - 58); c.lineTo(182, h - 58); c.lineTo(170, h - 44); c.lineTo(60, h - 44); c.fill();
      c.fillStyle = '#f2eee2'; for (const [mx, mt] of [[78, 26], [112, 22], [146, 28]]) { c.fillRect(mx, mt, 2, h - 58 - mt); c.beginPath(); c.moveTo(mx + 3, mt + 4); c.lineTo(mx + 3, h - 62); c.lineTo(mx + 30, h - 62); c.lineTo(mx + 24, mt + 10); c.fill(); }
      c.beginPath(); c.moveTo(172, 36); c.lineTo(200, h - 60); c.lineTo(176, h - 60); c.fill(); c.fillStyle = '#c03028'; c.fillRect(112, 16, 6, 4); });
    flat(rug, 0.95, 0.7, SWF, floor + 2.25, zf - 0.02, Math.PI);
    // the cooling unit on the wall over the east windows
    put(white, SWF + 2.9, floor + 2.22, zi - 0.13, 1.0, 0.3, 0.24); }
  blocks.push([SWF - BW / 2 - 0.1, SWF + BW / 2 + 0.1, zi - BD - 0.7, zi]);
  // ── the glass case under the west window (ship things in it), on an oak base
  { const GL = new THREE.MeshLambertMaterial({ color: col([200, 220, 226]), transparent: true, opacity: 0.22, depthWrite: false }), cz2 = zi - 0.32;
    put(OAKS, SWC, floor, cz2, 1.35, 0.5, 0.5); put(GL, SWC, floor + 0.5, cz2, 1.35, 0.95, 0.5); put(OAKD, SWC, floor + 1.45, cz2, 1.39, 0.04, 0.54);
    for (const a of [-0.65, 0.65]) put(OAKD, SWC + a, floor + 0.5, cz2 - 0.23, 0.03, 0.95, 0.03);
    put(mat([60, 58, 56], 0.3), SWC + 0.25, floor + 0.55, cz2, 0.3, 0.06, 0.04); put(mat([120, 90, 60], 0.3), SWC - 0.3, floor + 0.55, cz2, 0.5, 0.08, 0.12);
    blocks.push([SWC - 0.75, SWC + 0.75, zi - 0.65, zi]); }
  // ── the way through to the newer rooms (west wall): the white stacks beyond, cased in oak; the carved board beside it
  { const OW = SWOW, OH = 2.3, view = tex(128, 224, (c, w, h) => { c.fillStyle = '#e9e7e1'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8b6ae'; c.fillRect(0, h - 40, w, 40);
      c.fillStyle = '#f8f6ee'; c.fillRect(30, 8, 68, 6); let s3 = 5; const r3 = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647;
      for (const [x0, x1, y0, y1] of [[0, 34, 40, 190], [94, 128, 40, 190], [40, 88, 90, 176]]) { c.fillStyle = '#d6c8b0'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
        for (let y = y0 + 4; y < y1 - 10; y += 22) for (let x = x0 + 2; x < x1 - 2; ) { const t2 = 2 + r3() * 3; c.fillStyle = `rgb(${BINDINGS[r3() * BINDINGS.length | 0]})`; c.fillRect(x, y + 4 + r3() * 4, t2, 14); x += t2 + 0.5; } } });
    void view;   // (v1295: the painted view gone; the corridor itself is through it)
    for (const k of [-1, 1]) { const [px, pz] = onWall('x-', SWO + k * (OW / 2 + 0.06), 0.04); put(OAKS, px, floor, pz, 0.08, OH + 0.1, 0.12); }
    { const [px, pz] = onWall('x-', SWO, 0.04); put(OAKS, px, floor + OH, pz, 0.08, 0.14, OW + 0.26); }
    // the board "Endowing The Future Of The Library": a gold field, a great carved leaf (a canoe's shape) down its middle, the donors' oval plaques either side
    const board = tex(120, 280, (c, w, h) => { c.fillStyle = '#5a3a1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8b878'; c.fillRect(4, 4, w - 8, h - 8); c.fillStyle = '#6a4424'; c.fillRect(4, 4, w - 8, 18);
      c.fillStyle = '#f0e0b0'; c.font = 'bold 7px Georgia, serif'; c.textAlign = 'center'; c.fillText('Endowing The Future Of The Library', w / 2, 16);
      const lg = c.createLinearGradient(w / 2 - 22, 0, w / 2 + 22, 0); lg.addColorStop(0, '#5a2e10'); lg.addColorStop(0.5, '#b8682c'); lg.addColorStop(1, '#5a2e10'); c.fillStyle = lg;
      c.beginPath(); c.moveTo(w / 2, 34); c.quadraticCurveTo(w / 2 + 30, h / 2, w / 2, h - 30); c.quadraticCurveTo(w / 2 - 30, h / 2, w / 2, 34); c.fill();
      for (let k = 0; k < 13; k++) for (const ox of [14, 30, w - 30, w - 14]) { c.fillStyle = '#7a4a22'; c.beginPath(); c.ellipse(ox, 38 + k * 18, 6, 3.4, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#c89a5a'; c.beginPath(); c.ellipse(ox, 37.5 + k * 18, 4, 2, 0, 0, Math.PI * 2); c.fill(); } });
    const [bx2, bz2] = onWall('x-', SWP, 0.05); flat(board, 0.95, 2.2, bx2, floor + 1.2, bz2, Math.PI / 2); }
  // ── on the cases north of the front door: a bronze bust (a bearded man); a hooked rug of roosters over them
  { const BZ = mat([86, 68, 46], 0.25), y0 = floor + CASE_H + 0.1, bx = xi - 0.2, bz = -0.9;
    put(BZ, bx, y0, bz, 0.42, 0.06, 0.26); const sh2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), BZ); sh2.scale.set(1.1, 0.7, 0.6); sh2.position.set(bx, y0 + 0.06, bz); g.add(sh2);
    put(BZ, bx, y0 + 0.17, bz, 0.1, 0.1, 0.1); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), BZ); hd.scale.set(1, 1.15, 1.05); hd.position.set(bx, y0 + 0.38, bz); g.add(hd);
    const bd = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 10), BZ); bd.rotation.x = Math.PI; bd.position.set(bx - 0.07, y0 + 0.24, bz); g.add(bd); }
  { const roost = tex(160, 128, (c, w, h) => { let s3 = 13; const r3 = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647; c.fillStyle = '#2a2622'; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 500; k++) { c.fillStyle = ['#d8c070', '#4a7aa0', '#c05038', '#e8e0d0', '#5a8a58'][k % 5]; c.beginPath(); c.arc(r3() * w, r3() < 0.5 ? r3() * 14 : h - r3() * 14, 2, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(r3() < 0.5 ? r3() * 14 : w - r3() * 14, r3() * h, 2, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#e8c860'; c.fillRect(16, 16, w - 32, h - 32);
      const bird = (x, y, s, body, tail) => { c.fillStyle = body; c.beginPath(); c.ellipse(x, y, 24 * s, 16 * s, -0.2, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(x + 20 * s, y - 18 * s, 8 * s, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#c02820'; c.beginPath(); c.arc(x + 20 * s, y - 27 * s, 4 * s, 0, Math.PI * 2); c.fill(); c.fillStyle = tail; c.beginPath(); c.moveTo(x - 18 * s, y - 4 * s); c.quadraticCurveTo(x - 40 * s, y - 40 * s, x - 30 * s, y - 2 * s); c.fill();
        c.strokeStyle = '#3a2a18'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 14 * s); c.lineTo(x, y + 26 * s); c.stroke(); };
      bird(58, 70, 1.0, '#3a3230', '#2a5a40'); bird(108, 62, 1.1, '#9a4a26', '#3a6a48'); });
    const [px, pz] = onWall('x+', 0.1, 0.03); put(mat([40, 30, 22], 0.3), px, floor + CASE_H + 0.5, pz, 0.03, 0.84, 1.02); flat(roost, 0.95, 0.76, px - 0.025, floor + CASE_H + 0.92, pz, -Math.PI / 2); }
  // ── (v1280) the walls below the window heads: the same cypress, beaded boards stood on end (the 2016 panorama, the 2023 photograph)
  { const VB = cypress(false, true), YV = floor + 2.15, gaps = side => { const L = WALLS[side][4], cuts = [];
      for (const w of windows) if (w.side === side) cuts.push([w.at - w.w / 2 - 0.08, w.at + w.w / 2 + 0.08, w.y0 - 0.06]);
      for (const d of doors) if (d.side === side) cuts.push([d.at - d.w / 2 - 0.2, d.at + d.w / 2 + 0.2, floor]);
      if (side === 'x-') cuts.push([SWO - SWOW / 2 - 0.12, SWO + SWOW / 2 + 0.12, floor]);
      cuts.sort((a, b) => a[0] - b[0]); const out = []; let u = -L / 2;
      for (const [a, b, y] of cuts) { if (a > u) out.push([u, a, YV]); if (y > floor + 0.05) out.push([a, b, y]); u = Math.max(u, b); }
      if (u < L / 2) out.push([u, L / 2, YV]); return out; };
    for (const side of ['x-', 'x+', 'z-', 'z+']) { const [, , nx, nz] = WALLS[side];
      for (const [a, b, y] of gaps(side)) { const wl = b - a, hh = y - floor; if (wl < 0.02 || hh < 0.05) continue; const geo = new THREE.PlaneGeometry(wl, hh), uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * wl, uv.getY(i) * hh); const q = new THREE.Mesh(geo, VB), [px, pz] = onWall(side, (a + b) / 2, 0.012);
        q.position.set(px, floor + hh / 2, pz); q.rotation.y = Math.atan2(nx, nz); g.add(q); }
      const L = WALLS[side][4], [cx2, cz2] = onWall(side, 0, 0.03); put(CORN, cx2, YV - 0.02, cz2, nx ? 0.05 : L, 0.05, nx ? L : 0.05); } }
  // ── (v1292, asked: "do the Southwest Harbor interior from those photo spheres": two 360° photographs taken in the room,
  // Wayne Sturm, 2016, on Google Maps) the peak: a skylight, a ceiling fan under it, a wire-and-string sculpture hung
  // beneath; a brass light either side of it, four milk-glass bowls on curved arms; the model carrack (red crosses on its
  // sails) hung high over the door's north side; the tall magazine wall north of the way through, a tall case south of
  // it; schooner models on the north cases; the big dictionary on its stand by the door; the door's glazed sidelight and
  // the EXIT sign over it. (Where the spheres and the 2023 photographs differ, the sofa, the brick, the picture over the
  // fire, the things north of the door, the 2023 ones are kept.)
  const roofAt = (x, z) => { const ax2 = Math.abs(x) / xi, az2 = Math.max(0, Math.abs(z) - r) / (zi - r); return top - Math.max(ax2, az2) * (top - ceil); };
  const line = (a, b, th, m) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), k = new THREE.Mesh(new THREE.BoxGeometry(th, th, d.length()), m); k.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()); g.add(k); return k; };
  { const SX = 0.85, SZ = 0.95, yS = roofAt(SX, 0) - 0.02, SKY = new THREE.MeshBasicMaterial({ color: col([236, 242, 248]) });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2 * SX, 2 * SZ), SKY); q.rotation.x = Math.PI / 2; q.position.set(0, yS, 0); g.add(q);
    const FR = mat([236, 232, 220], 0.5); for (const s2 of [-1, 1]) { put(FR, s2 * SX, yS - 0.12, 0, 0.08, 0.12, 2 * SZ + 0.08); put(FR, 0, yS - 0.12, s2 * SZ, 2 * SX + 0.08, 0.12, 0.08); }
    // the fan: a white hub on a short rod, five dark blades
    const FB = mat([60, 52, 44], 0.3), yf = yS - 0.55; put(white, 0, yf + 0.1, 0, 0.04, yS - yf - 0.1, 0.04); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.16, 16), white); hub.position.set(0, yf + 0.05, 0); g.add(hub);
    for (let k = 0; k < 5; k++) { const bl = put(FB, 0, 0, 0, 0.42, 0.012, 0.11); bl.position.set(Math.cos(k * 1.2566) * 0.3, yf + 0.04, Math.sin(k * 1.2566) * 0.42); bl.rotation.y = -k * 1.2566; }
    // the sculpture: a long rod hung level on strings from the skylight's corners, a string down from each end to a small weight
    const ST = mat([226, 222, 210], 0.5), yr = ceil + 0.55, zr = 0.45;
    line([-1.3, yr, zr], [1.3, yr, zr], 0.025, mat([170, 150, 110], 0.4));
    for (const s2 of [-1, 1]) { line([s2 * 1.25, yr, zr], [s2 * SX, yS - 0.05, -SZ * 0.6], 0.008, ST); line([s2 * 1.25, yr, zr], [s2 * SX, yS - 0.05, SZ * 0.8], 0.008, ST); line([s2 * 1.25, yr, zr], [0, yr - 0.9, zr - 0.2], 0.008, ST); }
    const wt = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), mat([200, 170, 90], 0.4)); wt.position.set(0, yr - 0.92, zr - 0.2); g.add(wt); }
  // the brass lights either side of the skylight
  { const BR = mat([180, 140, 70], 0.4), MG = new THREE.MeshBasicMaterial({ color: col([250, 244, 228]) }), yc = floor + 3.0;
    for (const zc of [-2.4, 2.4]) { const yt = roofAt(0, zc); put(BR, 0, yc + 0.3, zc, 0.025, yt - yc - 0.3, 0.025); put(BR, 0, yc, zc, 0.05, 0.32, 0.05);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, ax = Math.cos(a) * 0.36, az = Math.sin(a) * 0.36; put(BR, ax / 2, yc + 0.12, zc + az / 2, Math.abs(ax) + 0.02, 0.02, Math.abs(az) + 0.02);
        const bw = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MG); bw.position.set(ax, yc + 0.08, zc + az); g.add(bw); put(BR, ax, yc + 0.08, zc + az, 0.3, 0.015, 0.3); }
      const bw = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MG); bw.position.set(0, yc - 0.06, zc); g.add(bw); } }
  // the carrack, hung high over the door's north side: a round red-brown hull, high castles, three masts, square sails with red crosses
  { const S = new THREE.Group(), cx = xi - 1.0, cz = 0.0, yk = ceil + 0.15; S.position.set(cx, yk, cz); S.rotation.y = 0.5; g.add(S);
    const HU = mat([110, 52, 34], 0.3), HD = mat([70, 34, 22], 0.3), SAIL = tex(64, 64, (c, w, h) => { c.fillStyle = '#ece4cc'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8241e'; c.fillRect(w / 2 - 6, 12, 12, 40); c.fillRect(16, 26, 32, 12); c.fillRect(w / 2 - 9, 12, 18, 5); c.fillRect(w / 2 - 9, 47, 18, 5); c.fillRect(16, 23, 5, 18); c.fillRect(43, 23, 5, 18); });
    const SM = new THREE.MeshLambertMaterial({ map: SAIL, side: THREE.DoubleSide, emissive: col([70, 66, 60]), emissiveMap: SAIL });
    const hull = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), HU); hull.scale.set(0.42, 0.55, 1.0); S.add(hull);
    put(HD, 0, 0, 0.32, 0.36, 0.24, 0.3, S); put(HD, 0, 0, -0.38, 0.3, 0.16, 0.2, S); put(HU, 0, -0.02, 0, 0.42, 0.04, 0.9, S);
    for (const [mz, mh, sw] of [[0.22, 0.75, 0.42], [-0.02, 0.95, 0.5], [-0.28, 0.62, 0.34]]) { put(HD, 0, 0, mz, 0.025, mh, 0.025, S); for (const [f, k] of [[0.34, 1], [0.68, 0.72]]) { const sl = new THREE.Mesh(new THREE.PlaneGeometry(sw * k, mh * 0.3), SM); sl.position.set(0, mh * f + mh * 0.06, mz + 0.03); sl.rotation.y = Math.PI / 2; S.add(sl); } }
    line([cx, yk + 0.9, cz], [cx, roofAt(cx, cz) - 0.02, cz], 0.006, mat([40, 40, 40], 0.3)); }
  // the magazine wall north of the way through: tall oak, the covers stood on sloped shelves
  { const zc = SWM, L2 = SWMW, H2 = 2.05, D2 = 0.42, x0 = -xi + D2 / 2 + 0.02, rows = 6;
    put(CASE_W, x0, floor, zc, D2, 0.08, L2); put(CASE_W, x0, floor + H2 - 0.05, zc, D2 + 0.04, 0.05, L2 + 0.04); put(CASE_B, -xi + 0.03, floor, zc, 0.02, H2, L2);
    const bays = 5; for (let k = 0; k <= bays; k++) put(CASE_W, x0, floor, zc - L2 / 2 + k * L2 / bays, D2, H2, 0.05);
    const covers = tex(256, 64, (c, w, h) => { let s3 = 29; const r3 = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647; c.fillStyle = '#6a4424'; c.fillRect(0, 0, w, h);
      for (let x = 2; x < w - 20; x += 22 + r3() * 6) { const hue = r3() * 360; c.fillStyle = r3() < 0.45 ? `hsl(${hue},12%,${82 + r3() * 12}%)` : `hsl(${hue},${18 + r3() * 25}%,${48 + r3() * 30}%)`; c.fillRect(x, 4, 19, 56); c.fillStyle = 'rgba(40,40,40,0.7)'; c.fillRect(x + 2, 7, 15, 4); c.fillStyle = `hsl(${(hue + 150) % 360},25%,${35 + r3() * 30}%)`; c.fillRect(x + 4, 18 + r3() * 10, 11, 18 + r3() * 10); } });
    covers.wrapS = THREE.RepeatWrapping; const CV = new THREE.MeshLambertMaterial({ map: covers, emissive: col([60, 56, 50]), emissiveMap: covers });
    for (let rw = 0; rw < rows; rw++) { const yb = floor + 0.14 + rw * (H2 - 0.25) / rows, hh = (H2 - 0.25) / rows - 0.06;
      for (let k = 0; k < bays; k++) { const bz = zc - L2 / 2 + (k + 0.5) * L2 / bays, bw2 = L2 / bays - 0.08, geo = new THREE.PlaneGeometry(bw2, hh); const uv = geo.attributes.uv; for (let i2 = 0; i2 < uv.count; i2++) uv.setX(i2, uv.getX(i2) * bw2 / 1.1 + k * 0.37 + rw * 0.19);
        const pl = new THREE.Mesh(geo, CV); pl.position.set(-xi + 0.2, yb + hh / 2, bz); pl.rotation.set(0, Math.PI / 2, 0); pl.rotateX(-0.28); g.add(pl); put(CASE_WL, -xi + 0.3, yb - 0.02, bz, 0.05, 0.05, bw2); } }
    blocks.push([-xi, -xi + D2 + 0.1, zc - L2 / 2, zc + L2 / 2]); }
  // the tall case south of the way through, full of books
  { const zc = SWT, L2 = 0.85, H2 = 2.2, x0 = -xi + 0.19; put(CASE_W, x0, floor, zc, 0.36, H2, 0.04 + 0, g).position.z = zc - L2 / 2; put(CASE_W, x0, floor, zc + L2 / 2, 0.36, H2, 0.04); put(CASE_B, -xi + 0.03, floor, zc, 0.02, H2, L2); put(CASE_W, x0, floor + H2, zc, 0.4, 0.05, L2 + 0.06);
    for (let k = 0; k < 6; k++) { const ys = floor + 0.08 + k * 0.36; put(CASE_W, x0, ys, zc, 0.34, 0.03, L2);
      for (let zb = zc - L2 / 2 + 0.03; zb < zc + L2 / 2 - 0.05;) { const t = 0.025 + Math.abs(Math.sin(zb * 97 + k)) * 0.03, hb = 0.2 + Math.abs(Math.sin(zb * 31 + k * 7)) * 0.08; books.push([x0 + 0.02, ys + 0.03, zb + t / 2, t, hb, 0.24, true, BINDINGS[(Math.abs(Math.sin(zb * 53 + k)) * BINDINGS.length) | 0]]); zb += t + 0.004; } }
    blocks.push([-xi, -xi + 0.5, zc - L2 / 2, zc + L2 / 2]); }
  // schooner models on the north cases
  for (const [sx, sc] of [[-3.0, 1.0], [3.3, 0.8]]) { const S = new THREE.Group(); S.position.set(sx, floor + CASE_H + 0.01, -zi + 0.2); S.scale.setScalar(sc); g.add(S);
    const HL = mat([238, 236, 228], 0.45); put(mat([40, 30, 24], 0.3), 0, 0, 0, 0.1, 0.06, 0.08, S); put(HL, 0, 0.08, 0, 0.66, 0.1, 0.1, S); put(mat([150, 60, 40], 0.3), 0, 0.06, 0, 0.62, 0.025, 0.1, S);
    for (const [mx, mh] of [[-0.12, 0.62], [0.12, 0.52]]) { put(mat([60, 44, 30], 0.3), mx, 0.18, 0, 0.012, mh, 0.012, S); const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.22, mh * 0.8), new THREE.MeshLambertMaterial({ color: col([236, 230, 212]), side: THREE.DoubleSide })); sl.position.set(mx - 0.1, 0.2 + mh * 0.45, 0); S.add(sl); }
    line([sx + 0.33 * sc, floor + CASE_H + 0.15 * sc, -zi + 0.2], [sx - 0.12 * sc, floor + CASE_H + 0.78 * sc, -zi + 0.2], 0.005, mat([60, 44, 30], 0.3)); }
  // the dictionary on its stand, by the door's north side
  { const lx = xi - 1.0, lz = 0.55, ST2 = mat([132, 84, 46], 0.32); put(ST2, lx, floor, lz, 0.5, 0.06, 0.45); put(ST2, lx, floor + 0.06, lz, 0.1, 0.92, 0.1);
    for (let k = 0; k < 2; k++) put(ST2, lx, floor + 0.25 + k * 0.32, lz, 0.4, 0.03, 0.36);
    const tp = put(ST2, lx, floor + 0.98, lz, 0.5, 0.04, 0.6); tp.rotation.z = 0.28; const bk2 = put(mat([236, 232, 220], 0.45), lx, floor + 1.04, lz, 0.4, 0.1, 0.55); bk2.rotation.z = 0.28; put(mat([40, 36, 34], 0.3), lx - 0.005, floor + 1.03, lz, 0.42, 0.02, 0.57).rotation.z = 0.28;
    blocks.push([lx - 0.4, lx + 0.4, lz - 0.4, lz + 0.4]); }
  // the door's sidelight (north of it): eight small panes in a stained casing; the EXIT sign over the door
  { const D = doors.find(d => d.side === 'x+'); if (D) { const az = D.at - D.w / 2 - 0.25, x1 = xi - 0.03;
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 1.85), sky); gl.position.set(x1 + 0.01, floor + 0.25 + 0.925, az); gl.rotation.y = -Math.PI / 2; g.add(gl);
      for (const dz of [-0.17, 0.17]) put(trim, x1 - 0.02, floor, az + dz, 0.06, 2.15, 0.06); put(trim, x1 - 0.02, floor + 2.1, az, 0.06, 0.07, 0.4); put(trim, x1 - 0.02, floor + 0.18, az, 0.06, 0.07, 0.4);
      for (let k = 1; k < 4; k++) put(white, x1 - 0.005, floor + 0.25 + k * 1.85 / 4, az, 0.02, 0.025, 0.3); put(white, x1 - 0.005, floor + 0.25, az, 0.02, 1.85, 0.025);
      const ex = tex(96, 40, (c, w, h) => { c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8201c'; c.font = 'bold 26px Arial'; c.textAlign = 'center'; c.fillText('EXIT', w / 2, 30); });
      put(mat([240, 236, 226], 0.5), x1 - 0.06, floor + D.h + 0.3, D.at, 0.1, 0.22, 0.45); flat(ex, 0.4, 0.17, x1 - 0.115, floor + D.h + 0.41, D.at, -Math.PI / 2, { side: THREE.DoubleSide }); } }
  // ── the windows' maroon shades, part drawn
  const MAROON = mat([110, 36, 40], 0.3);
  for (const w of windows) { const [, , nx] = WALLS[w.side], ax = !!nx, [px, pz] = onWall(w.side, w.at, -0.06); put(MAROON, px, w.y0 + w.h * 0.68, pz, ax ? 0.02 : w.w, w.h * 0.32, ax ? w.w : 0.02); put(OAKD, px, w.y0 + w.h * 0.66, pz, ax ? 0.03 : w.w, 0.025, ax ? w.w : 0.03); }
  // ── the furniture
  const faceTo = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z));
  const capt = (x, z, face) => { const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);   // a captain's chair: spindles under a curved rail
    put(OAKS, 0, 0.44, 0, 0.46, 0.05, 0.44, c); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) put(OAKD, a, 0, b, 0.04, 0.44, 0.04, c);
    for (const a of [-0.18, -0.09, 0, 0.09, 0.18]) put(OAKD, a, 0.49, 0.19, 0.02, 0.26, 0.02, c); const rl = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.02, 6, 16, Math.PI), OAKS); rl.position.set(0, 0.76, 0.0); rl.rotation.x = -Math.PI / 2; c.add(rl);
    blocks.push([x - 0.3, x + 0.3, z - 0.3, z + 0.3]); };
  const rocker = (x, z, face) => { const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);   // a Mission rocker: square oak, slats, tan cushions
    const CU = mat([176, 156, 118], 0.32); for (const s2 of [-1, 1]) put(OAKS, s2 * 0.3, 0, 0, 0.04, 0.05, 0.9, c);   // (the runners)
    for (const [a, b] of [[-0.3, -0.3], [0.3, -0.3]]) put(OAKS, a, 0.05, b, 0.05, 0.6, 0.05, c); for (const a of [-0.3, 0.3]) put(OAKS, a, 0.05, 0.3, 0.05, 1.0, 0.05, c);
    put(OAKS, 0, 0.36, 0, 0.62, 0.05, 0.62, c); put(CU, 0, 0.41, -0.02, 0.54, 0.09, 0.56, c); for (const s2 of [-1, 1]) { put(OAKS, s2 * 0.32, 0.64, -0.02, 0.1, 0.03, 0.7, c); for (const b of [-0.15, 0.05]) put(OAKS, s2 * 0.3, 0.38, b, 0.02, 0.26, 0.05, c); }
    const bk = put(CU, 0, 0.5, 0.25, 0.52, 0.55, 0.08, c); bk.rotation.x = -0.15; blocks.push([x - 0.45, x + 0.45, z - 0.5, z + 0.5]); };
  const fz = zi - BD;   // (the breast's face)
  // the black sofa facing the fire; the Mission rockers behind it; the book return by the front door
  { const c = new THREE.Group(), SB = mat([46, 46, 50], 0.38), SB2 = mat([58, 58, 62], 0.38); c.position.set(SWF, floor, fz - 1.9); g.add(c);
    put(SB, 0, 0.1, 0, 2.0, 0.32, 0.9, c); put(SB2, 0, 0.42, -0.06, 1.7, 0.1, 0.72, c); put(SB, 0, 0.1, -0.38, 2.0, 0.78, 0.16, c); for (const s2 of [-1, 1]) put(SB, s2 * 0.92, 0.1, -0.02, 0.16, 0.52, 0.88, c);
    for (const a of [-0.9, 0.9]) for (const b of [-0.38, 0.38]) put(mat([170, 172, 176], 0.4), a, 0, b, 0.04, 0.1, 0.04, c); blocks.push([SWF - 1.1, SWF + 1.1, fz - 2.4, fz - 1.4]); }
  rocker(SWF + 0.5, fz - 3.6, faceTo(SWF + 0.5, fz - 3.6, SWF + 1.6, fz - 5.0)); rocker(SWF - 2.4, fz - 3.9, faceTo(SWF - 2.4, fz - 3.9, SWF + 0.5, fz - 4.3));
  { const GRB = mat([112, 118, 124], 0.35), bx3 = xi - 0.45, bz3 = zi - 0.85; put(GRB, bx3, floor + 0.06, bz3, 0.6, 0.55, 1.0); put(mat([128, 134, 140], 0.35), bx3, floor + 0.61, bz3, 0.64, 0.05, 1.04);
    put(mat([160, 164, 168], 0.35), bx3 - 0.05, floor + 0.72, bz3, 0.5, 0.05, 0.8); blocks.push([bx3 - 0.35, bx3 + 0.35, bz3 - 0.55, bz3 + 0.55]); }
  // the table by the glass case, slat-back chairs round it
  const slat = (x, z, face) => { const c = new THREE.Group(); c.position.set(x, floor, z); c.rotation.y = face; g.add(c);
    put(OAKS, 0, 0.44, 0, 0.44, 0.04, 0.42, c); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18]]) put(OAKD, a, 0, b, 0.04, 0.44, 0.04, c); for (const a of [-0.19, 0.19]) put(OAKD, a, 0, 0.18, 0.045, 0.98, 0.045, c);
    for (const a of [-0.1, 0, 0.1]) put(OAKS, a, 0.5, 0.18, 0.05, 0.34, 0.015, c); put(OAKS, 0, 0.84, 0.18, 0.42, 0.09, 0.03, c); blocks.push([x - 0.28, x + 0.28, z - 0.28, z + 0.28]); };
  { const tx = SWC + 0.1, tz = zi - 1.65, TL = 1.8, TW = 0.95;   // (v1293: a little south, the way through to the wing kept clear) put(OAKS, tx, floor + 0.72, tz, TW, 0.05, TL); put(OAKD, tx, floor + 0.6, tz, TW - 0.12, 0.12, TL - 0.16);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(OAKD, tx + a * (TW / 2 - 0.08), floor, tz + b * (TL / 2 - 0.08), 0.07, 0.6, 0.07);
    blocks.push([tx - TW / 2 - 0.1, tx + TW / 2 + 0.1, tz - TL / 2 - 0.1, tz + TL / 2 + 0.1]);
    for (const k of [-0.45, 0.45]) { slat(tx + TW / 2 + 0.33, tz + k, Math.PI / 2); slat(tx - TW / 2 - 0.33, tz + k, -Math.PI / 2); } }
  // the long oak table (in the program photographs), a captain's chair at each place
  // the long table, oak, a captain's chair at each place
  { const tx = 0.2, tz = -zi + 2.2, TL = 2.8, TW = 1.05; put(OAKS, tx, floor + 0.72, tz, TL, 0.05, TW); put(OAKD, tx, floor + 0.6, tz, TL - 0.16, 0.12, TW - 0.14);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(OAKD, tx + a * (TL / 2 - 0.1), floor, tz + b * (TW / 2 - 0.1), 0.08, 0.6, 0.08);
    blocks.push([tx - TL / 2 - 0.1, tx + TL / 2 + 0.1, tz - TW / 2 - 0.1, tz + TW / 2 + 0.1]);
    for (const k of [-1, 0, 1]) { capt(tx + k * 0.85, tz - TW / 2 - 0.35, Math.PI); capt(tx + k * 0.85, tz + TW / 2 + 0.35, 0); }
    capt(tx - TL / 2 - 0.4, tz, -Math.PI / 2);
    put(mat(BINDINGS[4], 0.3), tx + 0.3, floor + 0.745, tz - 0.1, 0.24, 0.03, 0.32); put(white, tx - 0.5, floor + 0.745, tz + 0.15, 0.3, 0.01, 0.22); }
  }
  // the books, one instanced mesh of boxes and one of their gilt bands
  const unit = new THREE.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const inst = (list, m, colour) => {
    const I = new THREE.InstancedMesh(unit, m, list.length);
    list.forEach(([x, y, z, t, h, d, ax, c], i) => {   // (t along the wall; on an x wall along is z)
      q.setFromAxisAngle(Y, 0); I.setMatrixAt(i, m4.compose(p.set(x, y, z), q, ax ? sc.set(d, h, t) : sc.set(t, h, d)));
      if (colour) I.setColorAt(i, col(c));
    });
    g.add(I); return I;
  };
  if (books.length) inst(books, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: col([50, 44, 36]) }), true);
  if (bands.length) inst(bands, mat([196, 160, 72], 0.5), false);
  if (mast.length) inst(mast, mat([240, 238, 232], 0.6), false);
  // the windows, for a tap on one (bay3d.js indoorTap): the opening at the wall's inner face, and where to stand at it
  const wins = windows.map(w => { const [, , nx, nz] = WALLS[w.side], [x, z] = onWall(w.side, w.at, 0), [fx, fz] = onWall(w.side, w.at, 1.2); return { x, z, nx, nz, half: w.w / 2, y0: w.y0, y1: w.y0 + w.h, stand: { u: fx, v: fz } }; });
  wins.push(...bayWins);
  // where you can stand: the room, and (v1274) its bay, kept 0.45 m off their walls
  const room = { x0: -xi + 0.45, x1: xi - 0.45, z0: -zi + 0.45, z1: zi - 0.45 }; let area = null;
  if (BAY) {
    const { c0, ox, oz, ux, uz, r, cx, cz } = BAY, reach = (bay.s + T) + r - 0.45;
    for (const s2 of [-1, 1]) { const ex = c0[0] + ox * reach + ux * s2 * (r - 0.45), ez = c0[1] + oz * reach + uz * s2 * (r - 0.45); room.x0 = Math.min(room.x0, ex); room.x1 = Math.max(room.x1, ex); room.z0 = Math.min(room.z0, ez); room.z1 = Math.max(room.z1, ez); }
    area = (x, z) => {
      if (x >= -xi + 0.45 && x <= xi - 0.45 && z >= -zi + 0.45 && z <= zi - 0.45) return true;
      const o = (x - c0[0]) * ox + (z - c0[1]) * oz, a = (x - c0[0]) * ux + (z - c0[1]) * uz;
      if (o < -0.5) return false;
      if (o <= bay.s + T) return Math.abs(a) <= r - 0.45;
      return Math.hypot(x - cx, z - cz) <= r - 0.45;
    };
  }
  return { group: g, room, area, blocks, floor, wins, books: books.length, book: special?.mesh ? special : null };
}

// ── (v1293, asked: "build the Southwest Harbor wing's front desk room") the 2001 wing's ground floor where you come in
// from Village Green Way: the hall from the glass entrance doors back to the corridor that leads to the 1895 reading
// room, as the Google Maps photo-sphere tour (Wayne Sturm, 2016) walks it. A dropped ceiling of white tiles, round flush
// lights and light troffers; cream walls; along the south side a long window seat, red-flowered cushions, under windows
// with white blinds and a red patterned valance, cherry bookcases either end of it, a painting of chairs on red; on the
// north side, behind white columns on square plinths, the front desk: a white beadboard counter with a cherry top, its
// RETURN BOOKS HERE sign, the staff desk, the copier, a cherry cabinet with the coffee things; behind it the stair up,
// under a long stained-glass band of fish and sea creatures, NON FICTION UPSTAIRS; public computers at the east end; a
// blue oval table; EXIT over the doors. Sizes and places read off the photographs by eye. Frame: x across (ws: which way
// is west), z along the wing (+ to the south), y up from the ground.
export function buildWingRoom({ ws = 1, xi = 5.2, zi = 3.4, floor = 0.5, ceil = 3.15, doorZ = 1.0, linkZ = 1.0 }) {
  const g = new THREE.Group(), blocks = [], books = [], X = w => ws * w, H = ceil - floor;
  const put = (m, w, y, z, sw, h, d, parent = g) => { const k = new THREE.Mesh(new THREE.BoxGeometry(sw, h, d), m); k.position.set(X(w), y + h / 2, z); parent.add(k); return k; };
  const blk = (w0, w1, z0, z1) => { const a = X(w0), b = X(w1); blocks.push([Math.min(a, b), Math.max(a, b), z0, z1]); };
  const tex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const lit = (t, extra = {}) => new THREE.MeshLambertMaterial({ map: t, emissive: col([150, 146, 140]), emissiveMap: t, ...extra });
  const FACE = { s: 0, n: Math.PI, w: ws * Math.PI / 2, e: -ws * Math.PI / 2 };   // (a picture facing that way)
  const flat = (m, sw, sh, w, y, z, face) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), m); q.position.set(X(w), y, z); q.rotation.y = FACE[face]; g.add(q); return q; };
  const WALL = mat([238, 232, 214], 0.42), WHITE = mat([246, 246, 242], 0.45), CHERRY = mat([140, 62, 34], 0.32), CHERRYL = mat([168, 84, 46], 0.32), DARK = mat([40, 38, 40], 0.3), BLUEB = mat([44, 72, 140], 0.35);
  // the floor (carpet), the walls, the dropped ceiling
  { const t = carpet(); t.repeat.set(2 * xi / 1.6, 2 * zi / 1.6); const f = new THREE.Mesh(new THREE.PlaneGeometry(2 * xi, 2 * zi), mat([214, 210, 200], 0.3, { map: t })); f.rotation.x = -Math.PI / 2; f.position.set(0, floor + 0.002, 0); g.add(f); }
  const LW = 1.7, LH = 2.2;   // (v1295: the way through to the children's room, open)
  put(WALL, -xi - 0.05, floor, (-zi - 0.1 + linkZ - LW / 2) / 2, 0.1, H, linkZ - LW / 2 + zi + 0.1); put(WALL, -xi - 0.05, floor, (zi + 0.1 + linkZ + LW / 2) / 2, 0.1, H, zi + 0.1 - linkZ - LW / 2); put(WALL, -xi - 0.05, floor + LH, linkZ, 0.1, H - LH, LW);
  for (const s of [-1, 1]) { if (s > 0) put(WALL, s * (xi + 0.05), floor, 0, 0.1, H, 2 * zi + 0.2); put(WALL, 0, floor, s * (zi + 0.05), 2 * xi + 0.2, H, 0.1); if (s > 0) put(WHITE, s * (xi - 0.01), floor, 0, 0.02, 0.1, 2 * zi); else for (const [a2, b2] of [[-zi, linkZ - LW / 2], [linkZ + LW / 2, zi]]) put(WHITE, -xi + 0.01, floor, (a2 + b2) / 2, 0.02, 0.1, b2 - a2); put(WHITE, 0, floor, s * (zi - 0.01), 2 * xi, 0.1, 0.02); }
  { const tiles = tex(128, 128, (c, w, h) => { c.fillStyle = '#f2f0ea'; c.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(150,146,136,${Math.random() * 0.18})`; c.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } c.fillStyle = '#c9c6bc'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h); c.fillRect(0, h / 2 - 1, w, 2); });
    tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(2 * xi / 1.22, 2 * zi / 1.22);
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(2 * xi, 2 * zi), lit(tiles)); cl.rotation.x = Math.PI / 2; cl.position.set(0, ceil - 0.002, 0); g.add(cl);
    const LT = new THREE.MeshBasicMaterial({ color: col([255, 250, 236]) });
    for (const w of [-3.6, -1.2, 1.3, 3.8]) for (const z of [-1.9, 1.5]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), LT); d.rotation.x = Math.PI / 2; d.position.set(X(w), ceil - 0.01, z); g.add(d); }
    for (const w of [-2.4, 2.6]) put(LT, w, ceil - 0.02, -1.0, 1.2, 0.015, 0.3);
    put(WHITE, 0, ceil - 0.3, -0.45, 2 * xi, 0.3, 0.32); }   // (the soffit along the columns)
  // the columns along the hall's north side: round, white, on square plinths
  for (const w of [-0.9, -4.0]) { put(WHITE, w, floor, -0.45, 0.46, 1.0, 0.46); put(WHITE, w, floor + 1.0, -0.45, 0.54, 0.07, 0.54);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, H - 1.42, 18), WHITE); c.position.set(X(w), floor + 1.07 + (H - 1.42) / 2, -0.45); g.add(c);
    put(WHITE, w, ceil - 0.42, -0.45, 0.36, 0.12, 0.36); blk(w - 0.3, w + 0.3, -0.75, -0.15); }
  // books on cherry shelves (for one instanced mesh at the end): a run of shelving along a wall
  const shelves = (w0, w1, z, inward, h2 = 2.1, rows = 6, back = CHERRY) => {   // (z: the wall; inward: ±1, the way into the room)
    const D2 = 0.32, zc = z + inward * D2 / 2, L = w1 - w0, wc = (w0 + w1) / 2;
    put(back, wc, floor, z + inward * 0.01, L, h2, 0.02); put(CHERRY, wc, floor + h2, zc, L + 0.04, 0.04, D2 + 0.02);
    for (let k = 0; k <= Math.round(L / 0.9); k++) put(CHERRY, w0 + k * L / Math.round(L / 0.9), floor, zc, 0.04, h2, D2);
    for (let r = 0; r < rows; r++) { const y = floor + 0.08 + r * (h2 - 0.12) / rows; put(CHERRYL, wc, y, zc, L, 0.025, D2);
      let sd = (w0 * 97 + r * 13 + 7) | 0; const rnd = () => (sd = (Math.abs(sd) * 16807 + 1) % 2147483647) / 2147483647;
      for (let w = w0 + 0.03; w < w1 - 0.05;) { const t = 0.02 + rnd() * 0.035, hb = Math.min(0.2 + rnd() * 0.1, (h2 - 0.12) / rows - 0.04); if (rnd() < 0.06) { w += 0.08; continue; }
        books.push([X(w + t / 2), y + 0.025, zc - inward * 0.02, t, hb, 0.22, BINDINGS[(rnd() * BINDINGS.length) | 0].map(v => Math.min(255, v * 1.25 + 30))]); w += t + 0.003; } }
    blk(Math.min(w0, w1), Math.max(w0, w1), Math.min(z, z + inward * (D2 + 0.1)), Math.max(z, z + inward * (D2 + 0.1))); };
  // ── the south side: the window seat under its windows, the valance; shelves either end; the painting of chairs on red
  const wins = [], zs = zi - 0.01;
  { const view = tex(128, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dfe8ee'); gr.addColorStop(0.55, '#cbd8c0'); gr.addColorStop(1, '#6f8a58'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(${60 + Math.random() * 40},${100 + Math.random() * 50},${50 + Math.random() * 30},0.6)`; c.beginPath(); c.arc(Math.random() * w, 40 + Math.random() * 70, 8 + Math.random() * 16, 0, 7); c.fill(); } });
    const VIEW = new THREE.MeshBasicMaterial({ map: view }), blind = tex(32, 64, (c, w, h) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(160,156,146,0.6)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1); });
    const BL = lit(blind), y0 = floor + 0.62, wh = 1.45;
    for (const w of [-1.05, 0.0, 1.05, 2.1]) { flat(VIEW, 0.9, wh, w, y0 + wh / 2, zs - 0.03, 'n'); flat(BL, 0.9, wh * 0.38, w, y0 + wh - wh * 0.19, zs - 0.05, 'n');
      put(WHITE, w, y0 - 0.06, zs - 0.06, 1.02, 0.06, 0.12); put(WHITE, w, y0 + wh, zs - 0.04, 1.02, 0.08, 0.08); for (const k of [-1, 1]) put(WHITE, w + k * 0.48, y0, zs - 0.04, 0.07, wh, 0.08); put(WHITE, w, y0 + wh * 0.5, zs - 0.04, 0.9, 0.04, 0.05);
      wins.push({ x: X(w), z: zi, nx: 0, nz: -1, half: 0.45, y0, y1: y0 + wh, stand: { u: X(w), v: zi - 1.05 } }); }
    const val = tex(256, 32, (c, w, h) => { c.fillStyle = '#c8573c'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(250,226,200,0.85)'; for (let x = 4; x < w; x += 8) for (let y = 4; y < h; y += 8) { c.beginPath(); c.arc(x + ((y / 8) % 2) * 4, y, 1.4, 0, 7); c.fill(); } });
    val.wrapS = THREE.RepeatWrapping; val.repeat.set(5, 1); flat(lit(val), 4.6, 0.36, 0.52, y0 + wh + 0.3, zs - 0.13, 'n'); put(mat([170, 70, 50], 0.35), 0.52, y0 + wh + 0.1, zs - 0.07, 4.6, 0.04, 0.14);
    // the seat: a white box, red-flowered cushions, cushions along the back
    const flow = tex(128, 64, (c, w, h) => { c.fillStyle = '#b8402e'; c.fillRect(0, 0, w, h); for (let k = 0; k < 70; k++) { const x = Math.random() * w, y = Math.random() * h; c.fillStyle = ['#f0c0a0', '#e8d8b0', '#7a9a5a', '#d87050'][k % 4]; c.beginPath(); c.arc(x, y, 2 + Math.random() * 3, 0, 7); c.fill(); } });
    flow.wrapS = THREE.RepeatWrapping; flow.repeat.set(4, 1); const CU = lit(flow);
    put(WHITE, 0.52, floor, zi - 0.29, 4.6, 0.42, 0.56); for (let k = 0; k < 6; k++) put(DARK, -1.5 + k * 0.82, floor + 0.08, zi - 0.575, 0.5, 0.18, 0.01);   // (its grilles)
    put(CU, 0.52, floor + 0.42, zi - 0.3, 4.56, 0.1, 0.54); for (const w of [-1.3, -0.4, 0.9, 1.9]) { const b = put(CU, w, floor + 0.5, zi - 0.1, 0.62, 0.34, 0.14); b.rotation.x = -0.25; }
    blk(-1.8, 2.85, zi - 0.62, zi);
    shelves(-4.1, -1.85, zi, -1); shelves(3.0, 4.95, zi, -1);
    const chairs = tex(160, 120, (c, w, h) => { c.fillStyle = '#d8442c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f08a3a'; c.fillRect(0, 70, w, 50); c.strokeStyle = '#2a6a8a'; c.lineWidth = 5; for (const x0 of [30, 92]) { c.strokeRect(x0, 40, 36, 30); c.beginPath(); c.moveTo(x0, 70); c.lineTo(x0 - 4, 104); c.moveTo(x0 + 36, 70); c.lineTo(x0 + 40, 104); c.moveTo(x0, 40); c.lineTo(x0 + 4, 12); c.lineTo(x0 + 34, 12); c.lineTo(x0 + 36, 40); c.stroke(); } c.fillStyle = '#e8d070'; c.fillRect(64, 54, 20, 12); });
    flat(lit(chairs), 1.05, 0.8, -4.65, floor + 1.55, zs - 0.02, 'n'); }
  // ── the front desk: the white beadboard counter, its cherry top; the return to the north at its east end
  { const bead = tex(64, 64, (c, w, h) => { c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(150,146,136,0.55)'; for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 1.5, h); });
    bead.wrapS = THREE.RepeatWrapping; const BD = lit(bead), w0 = -0.35, w1 = 3.5, zc = -1.05, CH = 1.05;
    const front = put(BD, (w0 + w1) / 2, floor, zc + 0.3, w1 - w0, CH, 0.04); bead.repeat.set((w1 - w0) / 0.5, 1);
    put(WHITE, (w0 + w1) / 2, floor, zc, w1 - w0, CH - 0.05, 0.56); put(CHERRYL, (w0 + w1) / 2, floor + CH, zc + 0.05, w1 - w0 + 0.1, 0.05, 0.72); put(DARK, (w0 + w1) / 2, floor, zc + 0.31, w1 - w0, 0.1, 0.02);
    put(WHITE, w0, floor, -1.9, 0.56, CH - 0.05, 1.2); put(CHERRYL, w0, floor + CH, -1.9, 0.66, 0.05, 1.24);   // (the return)
    blk(w0 - 0.35, w1 + 0.1, -2.6, zc + 0.45);
    const sign = tex(128, 64, (c, w, h) => { c.fillStyle = '#f8f4e8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = '#1a1a1a'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.fillText('RETURN', w / 2, 22); c.fillText('BOOKS', w / 2, 39); c.fillText('HERE', w / 2, 56); });
    put(DARK, 3.15, floor + CH + 0.05, zc + 0.15, 0.02, 0.35, 0.02); flat(lit(sign), 0.36, 0.2, 3.15, floor + CH + 0.45, zc + 0.165, 's');
    // on the counter: a monitor, papers, a little rack of bookmarks; behind: the staff desk and its monitor, the copier, cherry shelves
    put(DARK, 1.6, floor + CH + 0.05, zc - 0.1, 0.45, 0.32, 0.04); put(DARK, 1.6, floor + CH + 0.05, zc - 0.05, 0.08, 0.1, 0.12); put(WHITE, 2.4, floor + CH + 0.051, zc + 0.05, 0.3, 0.01, 0.22); put(WHITE, 0.6, floor + CH + 0.051, zc + 0.1, 0.25, 0.01, 0.32);
    put(CHERRY, 2.2, floor, -2.25, 2.0, 0.74, 0.6); put(CHERRYL, 2.2, floor + 0.74, -2.25, 2.06, 0.04, 0.64); put(DARK, 2.0, floor + 0.78, -2.4, 0.5, 0.34, 0.04);
    put(mat([226, 226, 222], 0.4), 3.9, floor, -2.1, 0.75, 1.0, 0.6); put(mat([200, 200, 196], 0.4), 3.9, floor + 1.0, -2.1, 0.7, 0.1, 0.55); blk(3.5, 4.3, -2.45, -1.75);
    shelves(3.6, 5.0, -zi, 1, 2.0, 5);
    // the cherry cabinet at the counter's east end, the coffee things on it
    put(CHERRY, -1.45, floor, -1.15, 0.9, 0.86, 0.55); put(mat([170, 170, 172], 0.4), -1.45, floor + 0.86, -1.15, 0.94, 0.04, 0.58); for (const k of [-1, 1]) put(CHERRYL, -1.45 + k * 0.21, floor + 0.08, -0.865, 0.38, 0.66, 0.02);
    put(DARK, -1.7, floor + 0.9, -1.2, 0.18, 0.26, 0.18); put(WHITE, -1.3, floor + 0.9, -1.1, 0.12, 0.1, 0.12); put(mat([200, 150, 80], 0.4), -1.1, floor + 0.9, -1.25, 0.22, 0.12, 0.16);
    blk(-1.95, -0.95, -1.5, -0.8); }
  // ── the stair up, behind the desk, against the north wall: rising westward into the ceiling; the stained glass over it
  { const s0 = -3.3, s1 = 1.3, n = 15, run = (s1 - s0) / n, rise = (H + 0.25) / n, zc = -zi + 0.55, SW = 1.0, TR = mat([196, 160, 112], 0.35);
    for (let k = 0; k < n; k++) { const w = s0 + (k + 0.5) * run, y = floor + k * rise; put(WHITE, w, y, zc, run, rise, SW); put(TR, w + 0.02, y + rise - 0.02, zc, run + 0.03, 0.03, SW + 0.04); }
    const sl = Math.atan2(H + 0.25, s1 - s0), len = Math.hypot(H + 0.25, s1 - s0), rl = put(CHERRYL, (s0 + s1) / 2, 0, zc + SW / 2 + 0.05, len, 0.06, 0.06); rl.position.y = floor + (H + 0.25) / 2 + 0.85; rl.rotation.z = ws * sl;
    const st = put(WHITE, (s0 + s1) / 2, 0, zc + SW / 2 + 0.02, len, 0.3, 0.04); st.position.y = floor + (H + 0.25) / 2 - 0.05; st.rotation.z = ws * sl;
    for (let k = 1; k < n; k += 3) { const w = s0 + (k + 0.5) * run; put(CHERRYL, w, floor + (k + 1) * rise, zc + SW / 2 + 0.05, 0.04, 0.85, 0.04); }
    blk(s0 - 0.1, s1, -zi, zc + SW / 2 + 0.15);
    const glass = tex(512, 48, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ad0d8'); gr.addColorStop(1, '#2a7a8a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#6ab088'; for (let x = 0; x < w; x += 18) { c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + 6, h - 20 - (x % 30), x + 10, h); c.fill(); }
      const fish = (x, y, s, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, 14 * s, 6 * s, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 12 * s, y); c.lineTo(x - 22 * s, y - 7 * s); c.lineTo(x - 22 * s, y + 7 * s); c.fill(); c.fillStyle = '#111'; c.fillRect(x + 8 * s, y - 2 * s, 2, 2); };
      for (let k = 0; k < 16; k++) fish(20 + k * 31 + (k % 3) * 5, 14 + (k * 7) % 22, 0.7 + (k % 3) * 0.2, ['#e8a040', '#c8d8e0', '#f0e070', '#d86040', '#88a8c8'][k % 5]);
      c.fillStyle = '#f4f0d8'; c.beginPath(); c.arc(300, 12, 7, 0, 7); c.fill();
      c.strokeStyle = 'rgba(20,20,20,0.85)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.strokeRect(1, 1, w - 2, h - 2); });
    flat(new THREE.MeshBasicMaterial({ map: glass }), 5.4, 0.48, -0.6, ceil - 0.4, -zi + 0.012, 's');
    const ns = tex(160, 48, (c, w, h) => { c.fillStyle = '#f6f2e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.fillText('NON FICTION', w / 2, 20); c.fillText('UPSTAIRS', w / 2, 40); });
    flat(lit(ns), 0.6, 0.18, 2.75, floor + 1.75, -zi + 0.012, 's'); }
  // ── the east end: the way through to the corridor (cream walls, the mint ceiling, its lamps, far off the reading room's
  // wood); the public computers north of it; a painting of the harbour over them; EXIT over it
  { const OW = 1.7, OH = 2.2, cor = tex(160, 256, (c, w, h) => { const vx = w / 2, vy = h * 0.47;
      c.fillStyle = '#e8e2cc'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8d0c4'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(vx + 14, vy - 22); c.lineTo(vx - 14, vy - 22); c.fill();
      c.fillStyle = '#c8bca4'; c.beginPath(); c.moveTo(0, h); c.lineTo(w, h); c.lineTo(vx + 14, vy + 22); c.lineTo(vx - 14, vy + 22); c.fill();
      c.fillStyle = '#d6d0bc'; c.beginPath(); c.moveTo(0, 0); c.lineTo(vx - 14, vy - 22); c.lineTo(vx - 14, vy + 22); c.lineTo(0, h); c.fill(); c.beginPath(); c.moveTo(w, 0); c.lineTo(vx + 14, vy - 22); c.lineTo(vx + 14, vy + 22); c.lineTo(w, h); c.fill();
      c.fillStyle = '#a8703c'; c.fillRect(vx - 14, vy - 22, 28, 44); c.fillStyle = '#6a3a20'; for (let k = 0; k < 4; k++) c.fillRect(vx - 12 + k * 7, vy - 18, 5, 36);
      c.fillStyle = '#fff8e0'; for (const [x, y, s] of [[22, 90, 1], [w - 22, 90, 1], [52, 112, 0.6], [w - 52, 112, 0.6]]) { c.fillRect(x - 7 * s, y - 10 * s, 14 * s, 20 * s); }
      c.fillStyle = '#7a5a3a'; for (const [x, y, s] of [[14, 130, 1], [w - 14, 130, 1]]) c.fillRect(x - 9 * s, y - 12 * s, 18 * s, 22 * s); });
    void cor;   // (v1295: the painted corridor gone; the children's room is through it)
    for (const k of [-1, 1]) put(WHITE, -xi + 0.04, floor, linkZ + k * (OW / 2 + 0.05), 0.08, OH + 0.08, 0.1); put(WHITE, -xi + 0.04, floor + OH, linkZ, 0.08, 0.1, OW + 0.2);
    const ex = tex(96, 40, (c, w, h) => { c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8201c'; c.font = 'bold 26px Arial'; c.textAlign = 'center'; c.fillText('EXIT', w / 2, 30); });
    const EX = lit(ex, { side: THREE.DoubleSide });
    put(WHITE, -xi + 0.1, floor + OH + 0.2, linkZ, 0.08, 0.22, 0.45); flat(EX, 0.4, 0.17, -xi + 0.145, floor + OH + 0.31, linkZ, 'w');
    // the computers: a long light desk on the east wall, two screens, office chairs
    const PW = mat([214, 196, 160], 0.35); put(PW, -xi + 0.35, floor + 0.72, -1.5, 0.66, 0.04, 2.0); for (const z of [-2.4, -0.6]) put(PW, -xi + 0.35, floor, z, 0.6, 0.72, 0.04);
    for (const z of [-2.0, -1.0]) { put(DARK, -xi + 0.25, floor + 0.76, z, 0.04, 0.32, 0.5); put(DARK, -xi + 0.45, floor + 0.76, z, 0.16, 0.02, 0.44);
      const ch = new THREE.Group(); ch.position.set(X(-xi + 1.05), floor, z); g.add(ch); const CHM = mat([60, 60, 66], 0.3);
      put(CHM, 0, 0.42, 0, 0.5, 0.08, 0.5, ch).position.x = 0; const bk = put(CHM, 0, 0.5, 0, 0.08, 0.55, 0.46, ch); bk.position.x = X(0.24) * 1; put(DARK, 0, 0, 0, 0.06, 0.42, 0.06, ch).position.x = 0; }
    blk(-xi, -xi + 1.35, -2.5, -0.5);
    const harb = tex(160, 110, (c, w, h) => { c.fillStyle = '#6a4a2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0ead8'; c.fillRect(6, 6, w - 12, h - 12); const gr = c.createLinearGradient(0, 14, 0, h - 14); gr.addColorStop(0, '#c8dce4'); gr.addColorStop(0.5, '#e8ecdc'); gr.addColorStop(0.55, '#5a8aa0'); gr.addColorStop(1, '#3a6a80'); c.fillStyle = gr; c.fillRect(14, 14, w - 28, h - 28);
      c.fillStyle = '#4a6a3a'; c.beginPath(); c.moveTo(14, 58); c.quadraticCurveTo(60, 40, 120, 56); c.lineTo(146, 58); c.lineTo(14, 62); c.fill(); for (const x of [50, 80, 104]) { c.fillStyle = '#f6f2ea'; c.fillRect(x, 66, 12, 4); c.fillRect(x + 5, 50, 1, 16); } });
    flat(lit(harb), 0.9, 0.62, -xi + 0.012, floor + 1.75, -1.5, 'w'); }
  // ── the west end: the glass entrance doors, the daylight past them, the mat; EXIT over them; a shelf of books north of them
  { const DW = 1.7, DH = 2.2, sky = tex(64, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4f8fa'); gr.addColorStop(0.7, '#e6ece6'); gr.addColorStop(1, '#a8b49c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    flat(new THREE.MeshBasicMaterial({ map: sky }), DW, DH, xi - 0.012, floor + DH / 2, doorZ, 'e');
    const AL = mat([200, 202, 206], 0.4); for (const k of [-1, 0, 1]) put(AL, xi - 0.04, floor, doorZ + k * DW / 2, 0.06, DH, 0.08); put(AL, xi - 0.04, floor + DH - 0.04, doorZ, 0.06, 0.08, DW + 0.08); put(AL, xi - 0.04, floor, doorZ, 0.06, 0.12, DW);
    for (const k of [-1, 1]) put(AL, xi - 0.07, floor + 1.0, doorZ + k * 0.2, 0.05, 0.03, 0.28);   // (the push bars)
    put(WHITE, xi - 0.06, floor + DH, doorZ, 0.1, 0.12, DW + 0.3);
    put(mat([60, 62, 66], 0.3), xi - 0.9, floor, doorZ, 1.4, 0.012, 1.5);
    const ex = tex(96, 40, (c, w, h) => { c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8201c'; c.font = 'bold 26px Arial'; c.textAlign = 'center'; c.fillText('EXIT', w / 2, 30); });
    put(WHITE, xi - 0.1, floor + DH + 0.18, doorZ, 0.08, 0.22, 0.45); flat(lit(ex, { side: THREE.DoubleSide }), 0.4, 0.17, xi - 0.145, floor + DH + 0.29, doorZ, 'e'); }
  // ── the blue oval table at the hall's east end, two chairs
  { const BT = mat([56, 92, 168], 0.35), t = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.04, 28), BT); t.scale.set(1.25, 1, 0.8); t.position.set(X(-3.0), floor + 0.74, 2.05); g.add(t);
    put(DARK, -3.0, floor, 2.05, 0.08, 0.72, 0.08); put(DARK, -3.0, floor, 2.05, 0.6, 0.03, 0.08);
    for (const [w, z] of [[-3.0, 1.45], [-2.1, 2.2]]) { put(mat([60, 60, 66], 0.3), w, floor + 0.42, z, 0.48, 0.08, 0.48); put(DARK, w, floor, z, 0.05, 0.42, 0.05); }
    blk(-3.9, -2.1, 1.4, 2.7); }
  // the books
  if (books.length) { const unit = new THREE.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0); const I = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: col([60, 54, 46]) }), books.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    books.forEach(([x, y, z, t, h, d, c], i) => { I.setMatrixAt(i, m4.compose(p.set(x, y, z), q, sc.set(t, h, d))); I.setColorAt(i, col(c)); }); g.add(I); }
  return { group: g, room: { x0: -xi + 0.4, x1: xi - 0.4, z0: -zi + 0.4, z1: zi - 0.4 }, blocks, floor, wins,
    door: { x: X(xi + 0.15), z: doorZ, w: 1.7, out: ws }, link: { x: X(-xi), z: linkZ, w: 1.7, out: -ws } };
}

// ── (v1294, asked: "build the corridor between them. Off to the side, in that corridor, are more stacks") the corridor
// from the 1895 reading room's way through west to the 2001 wing, in the shingled gable between them (lidar: 10.4 m long,
// 10 m across), as the photo-sphere tour (2016) walks it: cream walls, a pale mint ceiling with its vents, frosted
// half-round wall lamps over framed old photographs of the village, maroon posts where it leaves the reading room; and
// either side, through openings with gabled heads, the stacks: cherry ranges stood across the way, an aisle behind each
// opening, a cross aisle at the back. In the reading room's frame: x0 the reading room's west wall (inside), the
// corridor running west (u) from it, centred on zc (v across it, + to the south).
export function buildCorridor({ x0, zc, floor, LC = 10.6, CH = 2.6, dn = 5.9, ds = 3.5, s0 = 1.0, s1 = 10.2, ops = [3.2, 6.6] }) {
  const g = new THREE.Group(), blocks = [], books = [], HW = 0.85, X = u => x0 - u, Z = v => zc + v, top = floor + CH;
  const put = (m, u, y, v, du, h, dv) => { const k = new THREE.Mesh(new THREE.BoxGeometry(du, h, dv), m); k.position.set(X(u), y + h / 2, Z(v)); g.add(k); return k; };
  const blk = (u0, u1, v0, v1, shrink = 0) => { const a = X(u0), b = X(u1); blocks.push([Math.min(a, b) + shrink, Math.max(a, b) - shrink, Math.min(Z(v0), Z(v1)) + shrink, Math.max(Z(v0), Z(v1)) - shrink]); };
  const tex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const lit = (t, extra = {}) => new THREE.MeshLambertMaterial({ map: t, emissive: col([150, 146, 140]), emissiveMap: t, ...extra });
  const flat = (m, w, h, u, y, v, face) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(X(u), y, Z(v)); q.rotation.y = { e: Math.PI / 2, w: -Math.PI / 2, n: Math.PI, s: 0 }[face]; g.add(q); return q; };   // (facing east (+x), west, north (-z), south)
  const CREAM = mat([236, 228, 204], 0.42), WHITE = mat([246, 246, 242], 0.45), MINT = mat([190, 214, 200], 0.45), CHERRY = mat([140, 62, 34], 0.32), CHERRYL = mat([168, 84, 46], 0.32), MAROON = mat([110, 34, 36], 0.32);
  // the floor (carpet) under the lot; the stacks' walls and white ceilings
  { const t = carpet(), U = s1 - 0 + 0.4, V = dn + ds; t.repeat.set(U / 1.6, V / 1.6); const f = new THREE.Mesh(new THREE.PlaneGeometry(U, V), mat([214, 208, 192], 0.3, { map: t })); f.rotation.x = -Math.PI / 2; f.position.set(X(U / 2), floor + 0.002, Z((ds - dn) / 2)); g.add(f); }
  for (const [va, vb] of [[-dn, -HW], [HW, ds]]) { const vm = (va + vb) / 2, dv = vb - va, far = va < 0 ? va : vb;
    put(CREAM, (s0 + s1) / 2, floor, far + Math.sign(far) * 0.05, s1 - s0 + 0.2, CH, 0.1);
    for (const u of [s0 - 0.05, s1 + 0.05]) put(CREAM, u, floor, vm, 0.1, CH, dv);
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(s1 - s0, dv), WHITE); cl.rotation.x = Math.PI / 2; cl.position.set(X((s0 + s1) / 2), top - 0.002, Z(vm)); g.add(cl);
    const LT = new THREE.MeshBasicMaterial({ color: col([255, 250, 236]) }); for (const u of [2.4, 5.0, 7.6]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.2, 18), LT); d.rotation.x = Math.PI / 2; d.position.set(X(u), top - 0.01, Z(far - Math.sign(far) * 1.3)); g.add(d); } }
  // the corridor's walls, its openings to the stacks with gabled heads; the mint ceiling, its vents
  { const OW = 1.0, OH = 2.0, PK = 0.4, cuts = ops.map(u => [u - OW / 2, u + OW / 2]);
    for (const sv of [-1, 1]) { let u = 0.3; const v = sv * (HW + 0.05);
      for (const [a, b] of [...cuts, [LC, LC]]) { if (a > u) put(CREAM, (u + a) / 2, floor, v, a - u, CH, 0.1); u = b; }
      for (const uo of ops) { const sh = new THREE.Shape(); sh.moveTo(-OW / 2, OH); sh.lineTo(0, OH + PK); sh.lineTo(OW / 2, OH); sh.lineTo(OW / 2, CH); sh.lineTo(-OW / 2, CH); sh.lineTo(-OW / 2, OH);
        const k = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshLambertMaterial({ color: col([236, 228, 204]), emissive: col([236, 228, 204]).multiplyScalar(0.42), side: THREE.DoubleSide })); k.position.set(X(uo), floor, Z(v)); k.rotation.y = Math.PI; g.add(k);
        for (const s2 of [-1, 1]) { const tr = put(WHITE, uo + s2 * OW / 4, 0, v - sv * 0.03, Math.hypot(OW / 2, PK) + 0.08, 0.07, 0.12); tr.position.y = floor + OH + PK / 2; tr.rotation.z = s2 * Math.atan2(PK, OW / 2); }
        for (const s2 of [-1, 1]) put(WHITE, uo + s2 * (OW / 2 + 0.03), floor, v, 0.06, OH, 0.16); } }
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(LC - 0.3, 2 * HW), MINT); cl.rotation.x = Math.PI / 2; cl.position.set(X((LC + 0.3) / 2), top - 0.002, Z(0)); g.add(cl);
    for (const u of [2.0, 5.0, 8.4]) { put(mat([200, 200, 196], 0.4), u, top - 0.03, 0, 0.5, 0.02, 0.5); put(mat([120, 122, 120], 0.4), u, top - 0.035, 0, 0.3, 0.01, 0.3); }
    for (const sv of [-1, 1]) put(WHITE, LC / 2, floor, sv * (HW - 0.01), LC - 0.3, 0.1, 0.02); }
  // the maroon posts where it leaves the reading room
  for (const sv of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, CH, 14), MAROON); p.position.set(X(0.45), floor + CH / 2, Z(sv * (HW - 0.12))); g.add(p); }
  // the lamps (frosted half-rounds, a brass band) and the old photographs under them, between the openings
  { const FR = new THREE.MeshBasicMaterial({ color: col([255, 246, 222]) }), BR = mat([180, 140, 70], 0.4);
    const photo = sd => tex(120, 96, (c, w, h) => { let s3 = sd; const r3 = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647; c.fillStyle = '#5a3a20'; c.fillRect(0, 0, w, h); c.fillStyle = '#efe6d0'; c.fillRect(6, 6, w - 12, h - 12);
      const gr = c.createLinearGradient(0, 18, 0, h - 22); gr.addColorStop(0, '#d8ccb0'); gr.addColorStop(1, '#8a7a5e'); c.fillStyle = gr; c.fillRect(18, 16, w - 36, h - 40);
      c.fillStyle = 'rgba(60,48,32,0.85)'; for (let k = 0; k < 6; k++) { const x = 22 + r3() * (w - 50), hh = 8 + r3() * 18; c.fillRect(x, h - 26 - hh, 6 + r3() * 14, hh); } c.fillRect(18, h - 30, w - 36, 6);
      c.fillStyle = 'rgba(60,48,32,0.5)'; c.fillRect(30, h - 18, w - 60, 2); });
    let k = 0; for (const u of [1.7, 4.9, 8.4]) for (const sv of [-1, 1]) {
      const v = sv * (HW - 0.01), face = sv < 0 ? 's' : 'n', lp = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.42, 16, 1, false, 0, Math.PI), FR); lp.position.set(X(u), floor + 2.0, Z(v)); lp.rotation.y = sv < 0 ? -Math.PI / 2 : Math.PI / 2; g.add(lp);
      put(BR, u, floor + 1.84, v - sv * 0.02, 0.14, 0.04, 0.06); put(BR, u, floor + 2.14, v - sv * 0.02, 0.14, 0.04, 0.06);
      flat(lit(photo(7 + k++ * 13)), 0.66, 0.52, u, floor + 1.32, v - sv * 0.012, face); } }
  // the stacks: cherry ranges stood across the way, shelves both faces (one against each end wall), the books on them
  const range = (u, v0, v1, faces, H2 = 2.0, rows = 6) => {   // (faces: -1 east face, +1 west face, 0 both)
    const D2 = faces ? 0.32 : 0.5, vm = (v0 + v1) / 2, L = Math.abs(v1 - v0);
    put(CHERRY, u, floor, vm, D2, 0.08, L); put(CHERRY, u, floor + H2, vm, D2 + 0.04, 0.04, L + 0.04); for (const vv of [v0, v1]) put(CHERRY, u, floor, vv, D2, H2, 0.04);
    if (!faces) put(CHERRY, u, floor, vm, 0.02, H2, L);
    for (const f of faces ? [faces] : [-1, 1]) { const uf = u + f * D2 / 4 * (faces ? 0 : 1);
      for (let r = 0; r < rows; r++) { const y = floor + 0.1 + r * (H2 - 0.14) / rows; put(CHERRYL, faces ? u : u + f * D2 / 4, y, vm, faces ? D2 : D2 / 2, 0.025, L);
        let sd = (u * 131 + r * 17 + f * 7 + v0 * 29) | 0; const rnd = () => (sd = (Math.abs(sd) * 16807 + 1) % 2147483647) / 2147483647;
        for (let v = Math.min(v0, v1) + 0.04; v < Math.max(v0, v1) - 0.05;) { const t = 0.02 + rnd() * 0.035, hb = Math.min(0.19 + rnd() * 0.1, (H2 - 0.14) / rows - 0.04); if (rnd() < 0.05) { v += 0.09; continue; }
          books.push([X(uf + f * 0.04), y + 0.025, Z(v + t / 2), t, hb, 0.22, BINDINGS[(rnd() * BINDINGS.length) | 0].map(c2 => Math.min(255, c2 * 1.2 + 30))]); v += t + 0.003; } } }
    blk(u - D2 / 2, u + D2 / 2, v0, v1, Math.min(0.2, D2 / 2 - 0.02)); };
  for (const [va, vb] of [[-HW - 0.15, -dn + 1.15], [HW + 0.15, ds - 1.0]]) {
    range(s0 + 0.18, va, vb, -1); for (const u of [2.25, 4.15, 5.55, 7.65, 9.1]) range(u, va, vb, 0); range(s1 - 0.18, va, vb, 1); }
  // the ends: open, on the reading room (east) and the children's room (west); white casings (v1295: no painted glimpses)
  for (const sv of [-1, 1]) put(WHITE, LC - 0.06, floor, sv * (HW - 0.04), 0.1, CH, 0.08);
  { const sg = new THREE.Shape(); sg.moveTo(-1.2, -0.2); sg.lineTo(1.2, -0.2); sg.lineTo(1.2, 3); sg.lineTo(-1.2, 3); const hole = new THREE.Path(); hole.moveTo(-HW, -0.1); hole.lineTo(HW, -0.1); hole.lineTo(HW, CH); hole.lineTo(-HW, CH); hole.lineTo(-HW, -0.1); sg.holes.push(hole);
    const k = new THREE.Mesh(new THREE.ShapeGeometry(sg), new THREE.MeshLambertMaterial({ color: col([236, 228, 204]), emissive: col([236, 228, 204]).multiplyScalar(0.42), side: THREE.DoubleSide })); k.rotation.y = Math.PI / 2; k.position.set(X(0.02), floor, Z(0)); g.add(k); }   // (between the reading room's wall and the corridor: no gap to see out by)
  if (books.length) { const unit = new THREE.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0); const I = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: col([60, 54, 46]) }), books.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    books.forEach(([x, y, z, t, h, d, c], i) => { I.setMatrixAt(i, m4.compose(p.set(x, y, z), q, sc.set(d, h, t))); I.setColorAt(i, col(c)); }); g.add(I); }
  // where you can stand: the corridor, through the openings, the stacks (0.35 m off their walls)
  const area = (x, z) => { const u = x0 - x, v = z - zc;
    if (u >= 0.4 && u <= LC - 0.35 && Math.abs(v) <= HW - 0.35) return true;
    if (ops.some(uo => Math.abs(u - uo) <= 0.25) && Math.abs(v) <= HW + 0.45) return true;
    return u >= s0 + 0.35 && u <= s1 - 0.35 && ((v <= -HW - 0.1 && v >= -dn + 0.35) || (v >= HW + 0.1 && v <= ds - 0.35)); };
  const room = { x0: X(Math.max(LC, s1 + 0.2)), x1: X(0.3), z0: Z(-dn), z1: Z(ds) };
  return { group: g, room, area, blocks, floor, wins: [], links: [{ x: x0, z: zc, w: 2 * HW, out: 1 }, { x: X(LC), z: zc, w: 2 * HW, out: -1 }] };
}

// ── (v1295, asked: "build the children's area at the corridor's end") where the corridor from the reading room meets the
// wing, in the wing's cross gable: the children's room, as the photo-sphere tour (2016) passes through it. A dropped ceiling
// of white tiles and round flush lights; cherry bookcases with blue backs round the walls and stood in the room, a yellow
// "Juvenile Audio Books" sign; a high blue table with stools; and to the south, round the corner, the young adults' corner
// under its windows: beanbags, a round table. The way through runs across its south side, the corridor's opening (east)
// to the hall's (west). Frame: the wing's (w west, s north from the wing's south end; x = ws * w, z = -s), y up.
// (v1308, asked: "now build the 3D model from the blueprint" — design/buildings/rockland_blueprint, drawn with the user from
// their photographs of 2026-12-19) Rockland Public Library's 2001 hall, between the brick wing and the 1903 building: in at
// the main (west) entrance's glass doors, a long bright hall, at its east end the old building's granite back wall and its
// arched door with the fanlight (photograph 13), glazed roof over that end (13), the big desk the librarian stands inside,
// its granite counter on cherry panels (3, 13), in line with the doors; terrazzo with dark bands round the desk (3).
// In the library's frame: x0 the 1903 block's west face, zc the line of doors and desks. Not from the photographs: what's in
// the wing's two arms (walled off here), the hall's exact length and width (the outline's), its furniture beyond the desk.
export function buildRocklandAtrium({ x0 = -5.475, zc = 0.3, floor = 2.2, XW = -13.0, ZN = -5.45, ZS = 7.3, CH = 4.0 }) {
  const g = new THREE.Group(), blocks = [], XE = x0, top = floor + CH, LX = -9.6, RIDGE = floor + 6.3;   // (LX: where the glazed roof starts)
  const put = (m, x, y, z, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); g.add(k); return k; };
  const tex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const lit = (t, glow = [120, 118, 112], extra = {}) => new THREE.MeshLambertMaterial({ map: t, emissive: col(glow), emissiveMap: t, ...extra });
  const WHITE = mat([244, 244, 240], 0.5), WALLM = mat([232, 232, 224], 0.45), CHERRY = mat([140, 70, 38], 0.3), CHERRYL = mat([166, 88, 50], 0.3), MAH = mat([86, 40, 24], 0.3);
  const sky = new THREE.MeshBasicMaterial({ color: col([206, 224, 238]) }), glass = new THREE.MeshBasicMaterial({ color: col([214, 232, 244]), transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  let sd = 4242; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  // (v1309) the floor: green carpet, and round the desk a disc of pale stone, a dark band in it, a strip of the same stone from it
  // to the west doors (the City of Rockland's photographs of the desk; the 2011 blog's)
  const DX = XE - 3.7;   // (the desk's middle: some three and a half metres in front of the granite wall, room to pass behind it)
  { const t = carpet(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((XE - XW) / 1.6, (ZS - ZN) / 1.6);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(XE - XW, ZS - ZN), mat([118, 158, 140], 0.3, { map: t })); f.rotation.x = -Math.PI / 2; f.position.set((XW + XE) / 2, floor, (ZN + ZS) / 2); g.add(f);
    const st = tex(256, 256, (c, w, h) => { c.fillStyle = '#cfccc4'; c.fillRect(0, 0, w, h); for (let k = 0; k < 9000; k++) { c.fillStyle = ['#a8a49c', '#e6e2da', '#8c8880', '#bab6ae'][k % 4]; c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); } });
    st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(2, 2);
    const STONE = new THREE.MeshLambertMaterial({ map: st, emissive: col([60, 58, 56]), polygonOffset: true, polygonOffsetFactor: -1 }), BAND = new THREE.MeshLambertMaterial({ color: col([120, 118, 116]), emissive: col([40, 40, 40]), polygonOffset: true, polygonOffsetFactor: -2 });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(3.3, 64), STONE); disc.rotation.x = -Math.PI / 2; disc.position.set(DX, floor + 0.002, zc); g.add(disc);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(DX - 3.0 - XW, 2.4), STONE); sp.rotation.x = -Math.PI / 2; sp.position.set((XW + DX - 3.0) / 2, floor + 0.002, zc); g.add(sp);
    const rg = new THREE.Mesh(new THREE.RingGeometry(2.75, 2.95, 64), BAND); rg.rotation.x = -Math.PI / 2; rg.position.set(DX, floor + 0.004, zc); g.add(rg); }
  // the ceiling, white, and the glazed roof over the east end: a pitched glass roof on white bars, its ridge on the line of doors
  { const cl = new THREE.Mesh(new THREE.PlaneGeometry(LX - XW, ZS - ZN), WHITE); cl.rotation.x = Math.PI / 2; cl.position.set((XW + LX) / 2, top, (ZN + ZS) / 2); g.add(cl);
    const pos = [], rise = RIDGE - top; for (const [za, zb] of [[ZN, zc], [ZS, zc]]) pos.push(LX, top, za, XE, top, za, XE, RIDGE, zb, LX, top, za, XE, RIDGE, zb, LX, RIDGE, zb);
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.add(new THREE.Mesh(rg, glass));
    { const tri = new THREE.Shape([new THREE.Vector2(ZN, 0), new THREE.Vector2(ZS, 0), new THREE.Vector2(zc, rise)]), tg = new THREE.ShapeGeometry(tri); tg.rotateY(-Math.PI / 2); tg.translate(LX, top, 0); g.add(new THREE.Mesh(tg, glass)); }   // (its west end, glass too)
    { const sk = new THREE.Mesh(new THREE.PlaneGeometry(XE - LX + 6, ZS - ZN + 6), sky); sk.rotation.x = Math.PI / 2; sk.position.set((LX + XE) / 2, RIDGE + 3, (ZN + ZS) / 2); g.add(sk); }   // (the sky over it)
    for (const [za, zb] of [[ZN, zc], [ZS, zc]]) { const L2 = Math.hypot(zb - za, rise), a = Math.atan2(rise, zb - za);
      for (let x = LX; x <= XE + 0.01; x += (XE - LX) / 5) { const b = put(WHITE, x, 0, (za + zb) / 2, 0.08, 0.12, L2); b.position.y = (top + RIDGE) / 2; b.rotation.x = za < zb ? -a : a; }
      for (let k = 0; k <= 3; k++) { const f = k / 3, z = za + (zb - za) * f, y = top + rise * f; put(WHITE, (LX + XE) / 2, y - 0.06, z, XE - LX, 0.1, 0.1); } }
    put(WHITE, LX, top - 0.3, (ZN + ZS) / 2, 0.3, 0.3, ZS - ZN); }   // (the beam where the glass begins)
  // the walls, white; the granite of the 1903 building's back wall at the east, its arched door through to the hall
  const wall = (x, z, w, h, d, m = WALLM) => put(m, x, floor, z, w, h, d);
  { const granT = tex(256, 256, (c, w, h) => { c.fillStyle = '#c9b89c'; c.fillRect(0, 0, w, h); let y = 0, row = 0;
      while (y < h) { const rh = 22 + (row % 3) * 6; let x = -((row * 37) % 60); while (x < w) { const bw = 40 + rnd() * 50, v = 0.85 + rnd() * 0.3; c.fillStyle = `rgb(${200 * v | 0},${184 * v | 0},${156 * v | 0})`; c.fillRect(x + 1.5, y + 1.5, bw - 3, rh - 3);
          for (let k = 0; k < 30; k++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '90,80,66' : '240,232,214'},0.35)`; c.fillRect(x + rnd() * bw, y + rnd() * rh, 2, 2); } x += bw; } y += rh; row++; } });
    granT.wrapS = granT.wrapT = THREE.RepeatWrapping;
    const AW = 2.0, AH = 2.5, AR = AW / 2 + 0.05, sh = new THREE.Shape([new THREE.Vector2(ZN, 0), new THREE.Vector2(ZS, 0), new THREE.Vector2(ZS, CH), new THREE.Vector2(zc, RIDGE - floor - 0.05), new THREE.Vector2(ZN, CH)]);
    const hole = new THREE.Path(); hole.moveTo(zc - AW / 2, -0.01); hole.lineTo(zc + AW / 2, -0.01); hole.lineTo(zc + AW / 2, AH + 0.12); hole.absarc(zc, AH + 0.12, AW / 2, 0, Math.PI, false); hole.lineTo(zc - AW / 2, -0.01); sh.holes.push(hole);
    const DZN = zc - 2.6, DWd = 1.0, DHd = 2.3; { const h2 = new THREE.Path(); h2.moveTo(DZN - DWd / 2, -0.01); h2.lineTo(DZN + DWd / 2, -0.01); h2.lineTo(DZN + DWd / 2, DHd); h2.lineTo(DZN - DWd / 2, DHd); h2.lineTo(DZN - DWd / 2, -0.01); sh.holes.push(h2); }
    const gg = new THREE.ShapeGeometry(sh); const uv = gg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.6, uv.getY(i) / 2.6);
    gg.rotateY(-Math.PI / 2); gg.translate(XE - 0.01, floor, 0); g.add(new THREE.Mesh(gg, lit(granT, [70, 64, 54])));   // (facing west, into the hall)
    for (const s2 of [-1, 1]) { const ry = put(lit(granT, [70, 64, 54]), XE + 0.17, floor, zc + s2 * (AW / 2 + 0.01), 0.34, AH + 0.12, 0.02); }   // (the door's reveals, the wall's thickness)
    for (const k of [-1, 1]) put(MAH, XE - 0.06, floor, zc + k * (AW / 2 + 0.07), 0.14, AH + 0.12, 0.14);
    // (v1309) the doorway north of the arch, cherry-cased, a dim room of shelves beyond (seen, not walked); no elevator here (v1311)
    for (const k of [-1, 1]) { put(lit(granT, [70, 64, 54]), XE + 0.17, floor, DZN + k * (DWd / 2 + 0.01), 0.34, DHd, 0.02); put(CHERRY, XE - 0.05, floor, DZN + k * (DWd / 2 + 0.06), 0.12, DHd + 0.1, 0.1); }
    put(CHERRY, XE - 0.05, floor + DHd, DZN, 0.12, 0.1, DWd + 0.22); put(mat([150, 160, 186], 0.4), XE + 0.36, floor, DZN, 0.02, DHd, DWd);
    for (const y of [0.1, 0.5, 0.9, 1.3, 1.7]) put(CHERRYL, XE + 0.3, floor + y, DZN, 0.1, 0.03, DWd - 0.1);
    // (v1311: the elevator is on the west wall, right of the front doors: the user, marking our picture)
    put(MAH, XE - 0.06, floor + AH, zc, 0.14, 0.12, AW + 0.28);
    { const F = new THREE.Group(); F.position.set(XE - 0.07, floor + AH + 0.12, zc); F.rotation.y = -Math.PI / 2; g.add(F);   // its fanlight: mahogany bars, an inner arc
      for (const [r0, r1] of [[AR - 0.1, AR + 0.04], [0.42, 0.5]]) F.add(new THREE.Mesh(new THREE.RingGeometry(r0, r1, 32, 1, 0, Math.PI), MAH));
      for (let k = 1; k < 8; k++) { const a = Math.PI * k / 8, b = new THREE.Mesh(new THREE.BoxGeometry(0.04, AR - 0.5, 0.03), MAH); b.position.set(Math.cos(a) * (AR + 0.5) / 2, Math.sin(a) * (AR + 0.5) / 2, 0.01); b.rotation.z = a - Math.PI / 2; F.add(b); }
      for (const s2 of [-1, 1]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(AR * 2 + 0.3, 0.08, 0.06), mat([160, 150, 136], 0.4)); sl.position.y = -0.04 + s2 * 0; F.add(sl); }
      const ks = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.1), lit(granT, [70, 64, 54])); ks.position.set(0, AR + 0.2, 0.03); F.add(ks); }
    // the banner hung across under the fanlight (photographs 3, 13)
    { const t = tex(512, 80, (c, w, h) => { c.fillStyle = '#f2eee4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a6a50'; c.lineWidth = 3; c.strokeRect(4, 4, w - 8, h - 8);
        c.fillStyle = '#3a3028'; c.font = 'italic 30px Georgia, serif'; c.textAlign = 'center'; c.fillText('Love your Library;', w / 2 + 20, 36); c.fillText('your Library loves you!', w / 2 + 40, 68);
        c.fillStyle = '#5a4a38'; c.beginPath(); c.arc(56, 52, 22, Math.PI, 0); c.fill(); });
      const q = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.32), lit(t, [150, 146, 140], { side: THREE.DoubleSide })); q.position.set(XE - 0.25, floor + AH - 0.15, zc); q.rotation.y = -Math.PI / 2; g.add(q); } }
  // the north and south walls: windows on the courts by the old building, bookcases on the rest; the west wall, its doors
  const WIN = [], KH = 2.75, KZ0 = ZS, KZ1 = ZS + 5.0, KX1 = XE - 2.4, OX0 = XW + 0.6, OX1 = OX0 + 3.1;   // (v1312: the children's room south of the hall, x XW..KX1; the opening into it, x OX0..OX1)
  for (const [zw, nz] of [[ZN, 1], [ZS, -1]]) {
    const xs = (nz > 0 ? [-11.4, -8.6] : [-6.6]).filter(x => x > XW + 1.0), WW = 1.5, WH = 2.6, WY0 = floor + 0.7;
    let xa = XW; for (const xw of [...xs, XE + WW / 2]) { const xb = Math.min(XE, xw - WW / 2); if (xb > xa) { if (nz < 0 && xa < OX1) {   // (v1312: the south wall's wide opening into the children's room)
        wall((XW + OX0) / 2, zw + 0.1, OX0 - XW, CH, 0.2); wall((OX1 + xb) / 2, zw + 0.1, xb - OX1, CH, 0.2); wall((OX0 + OX1) / 2, zw + 0.1, OX1 - OX0, CH - KH, 0.2).position.y = floor + KH + (CH - KH) / 2;
        for (const x of [OX0, OX1]) put(WHITE, x, floor, zw + 0.1, 0.1, KH + 0.05, 0.24); put(WHITE, (OX0 + OX1) / 2, floor + KH, zw + 0.1, OX1 - OX0 + 0.1, 0.08, 0.24); }
      else wall((xa + xb) / 2, zw - nz * 0.1, xb - xa, CH, 0.2); } xa = xw + WW / 2; }
    for (const xw of xs) { wall(xw, zw - nz * 0.1, WW, 0.7, 0.2); wall(xw, zw - nz * 0.1, WW, CH - 0.7 - WH, 0.2).position.y = WY0 + WH + (CH - 0.7 - WH) / 2;
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), sky); pane.position.set(xw, WY0 + WH / 2, zw - nz * 0.05); pane.rotation.y = nz > 0 ? 0 : Math.PI; g.add(pane);
      for (const k of [-1, 1]) put(CHERRY, xw + k * (WW / 2 + 0.04), WY0, zw + nz * 0.02, 0.08, WH, 0.06); put(CHERRY, xw, WY0 - 0.06, zw + nz * 0.05, WW + 0.16, 0.06, 0.16); put(CHERRY, xw, WY0 + WH, zw + nz * 0.02, WW + 0.16, 0.08, 0.06);
      for (const f of [0.55]) put(WHITE, xw, WY0 + WH * f, zw + nz * 0.0, WW, 0.05, 0.04);
      WIN.push({ x: xw, z: zw, nx: 0, nz, half: WW / 2, y0: WY0, y1: WY0 + WH, stand: { u: xw, v: zw + nz * 1.05 } }); }
    for (const [b0, b1] of nz < 0 ? [[XW, OX0], [OX1, XE]] : [[XW, XE]]) put(CHERRY, (b0 + b1) / 2, floor, zw + nz * 0.02, b1 - b0, 0.12, 0.04);   // (the base; v1312, not across the opening)
    // low bookcases along the wall west of the windows, books on them, things stood on top
    const bx0 = XW + 2.6, bx1 = (nz > 0 ? -11.4 : -14.2) - 1.3, D2 = 0.36, BH = 1.45; if (bx1 - bx0 < 0.8) continue;   // (v1309: the hall shortened, no room for them)
    put(CHERRY, (bx0 + bx1) / 2, floor, zw + nz * 0.04, bx1 - bx0, BH, 0.04); put(CHERRYL, (bx0 + bx1) / 2, floor + BH, zw + nz * (D2 / 2 + 0.02), bx1 - bx0 + 0.04, 0.04, D2 + 0.04);   // (its back, its top)
    for (let s = 0; s < 4; s++) put(CHERRYL, (bx0 + bx1) / 2, floor + 0.07 + s * 0.34, zw + nz * (D2 / 2 + 0.02), bx1 - bx0, 0.03, D2);   // (its shelves)
    for (let x = bx0; x <= bx1 + 0.01; x += (bx1 - bx0) / Math.max(1, Math.round((bx1 - bx0) / 0.9))) put(CHERRY, x, floor, zw + nz * (D2 / 2 + 0.02), 0.03, BH, D2);   // (its uprights)
    const BK = []; for (let s = 0; s < 4; s++) { const y = floor + 0.1 + s * 0.34; let x = bx0 + 0.05; while (x < bx1 - 0.05) { if (rnd() < 0.04) { x += 0.12; continue; } const t = 0.02 + rnd() * 0.035, hb = 0.19 + rnd() * 0.1; BK.push([x + t / 2, y, zw + nz * (D2 + 0.0), t, hb]); x += t + 0.002; } }
    const unit = new THREE.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0); const IM = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: col([60, 54, 46]) }), BK.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
    BK.forEach(([x, y, z, t, hb], i) => { IM.setMatrixAt(i, m4.compose(v4.set(x, y, zw + nz * 0.18), q4, s4.set(t, hb, 0.22))); IM.setColorAt(i, col(BINDINGS[(rnd() * BINDINGS.length) | 0])); }); g.add(IM);
    blocks.push([bx0 - 0.1, bx1 + 0.1, Math.min(zw, zw + nz * (D2 + 0.1)), Math.max(zw, zw + nz * (D2 + 0.1))]);
  }
  // the west wall and its doors: a bank of cherry doors and sidelights, glass, the daylight beyond; a fanlight over (photographs 1, 13, 14)
  { const DW = 4.2, DH = 2.6; for (const [za, zb] of [[ZN, zc - DW / 2], [zc + DW / 2, ZS]]) wall(XW - 0.1, (za + zb) / 2, 0.2, CH, zb - za);
    { const y0 = DH + 0.2, FR = 1.1, fy = 2.82, sh = new THREE.Shape([new THREE.Vector2(zc - DW / 2, y0), new THREE.Vector2(zc + DW / 2, y0), new THREE.Vector2(zc + DW / 2, CH), new THREE.Vector2(zc - DW / 2, CH)]);   // (v1309: the wall over the doors, the half-round window's hole in it)
      const hl = new THREE.Path(); hl.moveTo(zc + FR, fy); hl.absarc(zc, fy, FR, 0, Math.PI, false); hl.lineTo(zc + FR, fy); sh.holes.push(hl);
      const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }); eg.rotateY(-Math.PI / 2); eg.translate(XW, floor, 0); g.add(new THREE.Mesh(eg, WALLM)); }
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH), glass); pane.position.set(XW - 0.15, floor + DH / 2, zc);   // (v1309, asked: glass you see the parking lot through)
    pane.rotation.y = Math.PI / 2; g.add(pane);
    for (let k = 0; k <= 4; k++) put(CHERRY, XW - 0.08, floor, zc - DW / 2 + k * DW / 4, 0.12, DH, 0.12);   // (the doors' stiles)
    for (const y of [0, 0.95, DH - 0.12]) put(CHERRY, XW - 0.08, floor + y, zc, 0.12, y ? 0.12 : 0.3, DW);
    for (let k = 0; k < 4; k++) { const zd = zc - DW / 2 + (k + 0.5) * DW / 4; put(mat([196, 160, 80], 0.4), XW - 0.01, floor + 0.85, zd + (k % 2 ? -0.32 : 0.32), 0.04, 0.32, 0.04); }   // (brass pulls)
    put(CHERRY, XW - 0.08, floor + DH, zc, 0.14, 0.2, DW + 0.3);
    for (const z of [zc - DW / 2 - 0.1, zc + DW / 2 + 0.1]) put(CHERRY, XW - 0.06, floor, z, 0.16, DH + 0.2, 0.08); }
  // ── (v1309) the desk: an oval, its round front of horizontal mahogany planks under a granite counter, books stood along the
  // front of it, a brass plate and the book drop in the middle; the librarian stands inside; across the back, facing the
  // arch, a straight counter, its cubbies inside; the ways in at its two back corners (the City of Rockland's photographs,
  // the 2011 blog's PICT0512/0513/0517/0529; the user: "fairly large, and the librarian stands within it")
  { const cx = DX, cz = zc, A = 1.3, B = 1.95, T = Math.PI / 2 + 0.35, N = 30, GRAN = new THREE.MeshLambertMaterial({ map: tex(128, 128, (c, w, h) => { c.fillStyle = '#8a8480'; c.fillRect(0, 0, w, h); for (let k = 0; k < 3200; k++) { c.fillStyle = ['#4a4442', '#c8c0b8', '#a89a90', '#6a625e', '#e0d8d0'][k % 5]; c.fillRect(rnd() * w, rnd() * h, 2, 2); } }), emissive: col([40, 38, 36]) });
    const MAHL = mat([176, 92, 52], 0.3), MAHM = mat([150, 70, 38], 0.3), MAHD = mat([70, 30, 16], 0.3);
    const shape = (o, t0 = -T, t1 = T, n = N) => { const p = []; for (let k = 0; k <= n; k++) { const t = t0 + (t1 - t0) * k / n; p.push([cx - (A + o) * Math.cos(t), cz + (B + o) * Math.sin(t)]); } return p; };
    const run = (pts, y, h, d, m) => { for (let k = 0; k + 1 < pts.length; k++) { const [x1, z1] = pts[k], [x2, z2] = pts[k + 1], L = Math.hypot(x2 - x1, z2 - z1);
      put(m, (x1 + x2) / 2, y, (z1 + z2) / 2, L + 0.012, h, d).rotation.y = -Math.atan2(z2 - z1, x2 - x1); } };
    run(shape(0), floor, 1.0, 0.06, MAHD);                                                       // (the front)
    run(shape(-0.03), floor, 0.08, 0.04, mat([40, 26, 18], 0.2));                                // (its toe, set back)
    for (let k = 0; k < 8; k++) run(shape(0.012), floor + 0.1 + k * 0.108, 0.094, 0.02, k % 2 ? MAHL : MAHM);   // (the planks)
    run(shape(-0.13), floor + 1.0, 0.05, 0.44, GRAN);                                            // (the granite counter, proud of the front)
    run(shape(-0.5), floor + 0.76, 0.03, 0.5, GRAN);                                             // (the work surface inside)
    run(shape(-0.72), floor, 0.76, 0.03, MAHD);
    put(mat([196, 160, 80], 0.5), cx - A - 0.025, floor + 0.46, cz, 0.01, 0.08, 0.46);          // (the brass plate)
    put(mat([20, 16, 14], 0.2), cx - A - 0.03, floor + 0.8, cz, 0.01, 0.07, 0.42);              // (the book drop)
    // books stood along the counter's front, spines out
    { const BC = [[150, 40, 36], [36, 64, 120], [220, 200, 150], [40, 90, 60], [230, 230, 220], [30, 30, 34], [200, 120, 40], [120, 40, 90]]; let k = 0;
      for (let t = -1.15; t < 0.55; t += 0.0) { const x = cx - (A - 0.1) * Math.cos(t), z = cz + (B - 0.1) * Math.sin(t), w = 0.022 + rnd() * 0.022, h = 0.15 + rnd() * 0.06;
        const b = put(mat(BC[(rnd() * BC.length) | 0], 0.35), x, floor + 1.05, z, w, h, 0.11); b.rotation.y = -Math.atan2((B - 0.12) * Math.cos(t), (A - 0.12) * Math.sin(t)); t += (w + 0.004) / Math.hypot((A - 0.12) * Math.sin(t), (B - 0.12) * Math.cos(t)); if (++k > 200) break; } }
    // the back counter, straight across, facing the arch; its cubbies inside; monitors and a printer on it
    { const xb = cx + 0.95, L = 2.5; put(MAHD, xb + 0.28, floor, cz, 0.04, 1.0, L); for (let k = 0; k < 8; k++) put(k % 2 ? MAHL : MAHM, xb + 0.305, floor + 0.1 + k * 0.108, cz, 0.02, 0.098, L);
      put(GRAN, xb + 0.06, floor + 1.0, cz, 0.6, 0.05, L + 0.06); put(CHERRY, xb, floor, cz, 0.5, 0.76, L - 0.04);
      for (const y of [0.25, 0.5]) put(MAHD, xb - 0.26, floor + y, cz, 0.02, 0.02, L - 0.1); for (let z = cz - L / 2 + 0.35; z < cz + L / 2; z += 0.45) put(MAHD, xb - 0.26, floor, z, 0.03, 0.76, 0.02);
      put(mat([236, 236, 230], 0.4), xb + 0.05, floor + 1.05, cz + 0.95, 0.5, 0.32, 0.5); }   // (the printer)
    const MON = (x, z, ry) => { const M = new THREE.Group(); M.position.set(x, 0, z); M.rotation.y = ry; g.add(M); const DK = mat([30, 32, 36], 0.2);
      for (const [y, w, h, d] of [[0, 0.2, 0.02, 0.16], [0.02, 0.04, 0.16, 0.04], [0.16, 0.5, 0.32, 0.04]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), DK); k.position.set(0, y + h / 2, 0); M.add(k); }
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.28), new THREE.MeshBasicMaterial({ color: col([150, 176, 200]) })); sc.position.set(0, 0.32, 0.022); M.add(sc); return M; };
    MON(cx + 0.85, cz - 0.5, -Math.PI / 2).position.y = floor + 1.05; MON(cx - A + 0.5, cz - 0.9, Math.PI / 2 - 0.3).position.y = floor + 0.79; MON(cx - A + 0.5, cz + 0.9, Math.PI / 2 + 0.3).position.y = floor + 0.79;
    put(mat([226, 222, 210], 0.4), cx - A + 0.45, floor + 0.79, cz + 0.15, 0.32, 0.16, 0.3);   // (the till)
    // a sign on a stand by the front, south-west
    { const sx = cx - A * 0.62 - 0.35, sz = cz + B * 0.78 + 0.35; put(mat([214, 196, 160], 0.4), sx, floor, sz, 0.05, 1.05, 0.05); put(mat([226, 212, 180], 0.4), sx, floor + 1.05, sz, 0.03, 0.42, 0.56).rotation.y = 0.5; put(mat([90, 90, 90], 0.3), sx, floor, sz, 0.36, 0.03, 0.36); }
    blocks.push([cx - A, cx + 1.25, cz - B + 0.05, cz + B - 0.05]); }
  // ── (v1311) the elevator on the west wall north of the front doors (the user, marking our picture). (v1312) No hallway (the
  // user: "maybe there's no hallway"): the children's room opens straight off the hall, through a wide opening in its south wall,
  // as the 2011 blog's PICT0517 shows it, taken in the room looking north: the desk, the glass roof and the granite wall through
  // the opening; a tiled drop ceiling, a recessed light, cream walls; in its east wall glass French doors with a transom onto the
  // fenced children's garden (an iron railing of circles); shelves, a framed picture and a tall plant right of the opening;
  // a round table and wooden chairs, a book cart by the doors
  { const EZ = zc - 2.1 - 1.15, EW = 1.1, EH = 2.15, STEEL = mat([182, 186, 190], 0.6);
    put(STEEL, XW + 0.03, floor, EZ, 0.04, EH, EW); put(mat([90, 92, 96], 0.4), XW + 0.055, floor, EZ, 0.01, EH, 0.012);
    for (const k of [-1, 1]) put(CHERRY, XW + 0.06, floor, EZ + k * (EW / 2 + 0.06), 0.12, EH + 0.12, 0.12); put(CHERRY, XW + 0.06, floor + EH, EZ, 0.12, 0.14, EW + 0.24);
    put(STEEL, XW + 0.03, floor + 1.0, EZ - EW / 2 - 0.3, 0.03, 0.2, 0.09); put(new THREE.MeshBasicMaterial({ color: col([255, 220, 150]) }), XW + 0.05, floor + 1.1, EZ - EW / 2 - 0.3, 0.01, 0.04, 0.04);
    blocks.push([XW, XW + 0.15, EZ - EW / 2 + 0.1, EZ + EW / 2 - 0.1]); }
  { const CREAM = mat([236, 228, 206], 0.45), OAKT = mat([176, 124, 72], 0.32), OAKC = mat([150, 96, 56], 0.32), TILE = tex(128, 128, (c, w, h) => { c.fillStyle = '#ecebe6'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,120,116,0.55)'; c.fillRect(0, 0, w, 2); c.fillRect(0, 0, 2, h); for (let k = 0; k < 260; k++) { c.fillStyle = 'rgba(150,150,144,0.25)'; c.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } });
    const kw = (x, z, w, d, h = KH) => put(CREAM, x, floor, z, w, h, d);
    const ceil = (x0, x1, z0, z1, m) => { const c2 = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m); c2.rotation.x = Math.PI / 2; c2.position.set((x0 + x1) / 2, floor + KH, (z0 + z1) / 2); g.add(c2); return c2; };
    // the room's walls: west (on from the hall's), south; the east wall has the French doors. Its north wall is the hall's south wall
    kw(XW - 0.1, (KZ0 + KZ1) / 2, 0.2, KZ1 - KZ0); kw((XW + KX1) / 2, KZ1 + 0.1, KX1 - XW + 0.4, 0.2);
    put(CREAM, (OX0 + OX1) / 2, floor, ZS + 0.12, OX1 - OX0, KH, 0.02).visible = false;
    const FZ = (KZ0 + KZ1) / 2 + 0.4, FW = 1.6, FH = 2.1;   // (the French doors, a pair, the transom over)
    kw(KX1 + 0.1, (KZ1 + FZ + FW / 2 + 0.1) / 2, 0.2, KZ1 - FZ - FW / 2 - 0.1); kw(KX1 + 0.1, (KZ0 + FZ - FW / 2 - 0.1) / 2, 0.2, FZ - FW / 2 - 0.1 - KZ0);
    put(CREAM, KX1 + 0.1, floor + FH + 0.55, FZ, 0.2, KH - FH - 0.55, FW + 0.2);
    { const WB = mat([246, 246, 242], 0.5), gp = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH + 0.55), glass); gp.position.set(KX1 + 0.12, floor + (FH + 0.55) / 2, FZ); gp.rotation.y = Math.PI / 2; g.add(gp);
      for (const k of [-1, 0, 1]) put(WB, KX1 + 0.08, floor, FZ + k * (FW / 2), 0.1, FH + 0.55, 0.08); put(WB, KX1 + 0.08, floor + FH, FZ, 0.12, 0.1, FW + 0.08); put(WB, KX1 + 0.08, floor + FH + 0.55, FZ, 0.1, 0.06, FW + 0.08);
      for (const zz of [FZ - FW / 4, FZ + FW / 4]) for (const y of [0.55, 1.05, 1.55]) put(WB, KX1 + 0.08, floor + y, zz, 0.06, 0.04, FW / 2 - 0.06);   // (the doors' glazing bars)
      put(WB, KX1 + 0.08, floor + FH + 0.27, FZ, 0.06, 0.03, FW); put(mat([196, 160, 80], 0.4), KX1 + 0.02, floor + 1.0, FZ - 0.1, 0.04, 0.12, 0.03);
      { const wr = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 20), mat([60, 100, 60], 0.35)); wr.position.set(KX1 + 0.02, floor + 1.55, FZ - FW / 4); wr.rotation.y = Math.PI / 2; g.add(wr); } }   // (a wreath on one, as in the photograph)
    // the children's garden beyond, between the room and the old building: grass, shrubs, the iron railing of circles
    { const GX1 = XE - 0.15, gr = new THREE.Mesh(new THREE.PlaneGeometry(GX1 - KX1, KZ1 - KZ0 + 1.2), mat([110, 140, 90], 0.5)); gr.rotation.x = -Math.PI / 2; gr.position.set((KX1 + GX1) / 2, floor - 0.02, (KZ0 + KZ1 + 1.2) / 2); g.add(gr);
      const IRON = mat([40, 40, 42], 0.3), RX = KX1 + 1.5, R0 = KZ0 + 0.4, R1 = KZ1 + 1.0;
      put(IRON, RX, floor + 0.95, (R0 + R1) / 2, 0.04, 0.04, R1 - R0); put(IRON, RX, floor + 0.55, (R0 + R1) / 2, 0.04, 0.03, R1 - R0);
      for (let z = R0; z <= R1 - 0.3; z += 0.36) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.015, 6, 18), IRON); r.position.set(RX, floor + 0.75, z + 0.18); r.rotation.y = Math.PI / 2; g.add(r); put(IRON, RX, floor, z, 0.03, 0.97, 0.03); }
      for (const [x, z, r] of [[RX + 0.45, KZ0 + 1.0, 0.4], [RX + 0.5, KZ1 - 0.6, 0.45], [KX1 + 0.7, KZ1 + 0.6, 0.35], [RX + 0.4, FZ + 0.3, 0.3]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat([70, 100, 64], 0.4)); b.position.set(x, floor + r * 0.8, z); g.add(b); }
      const sk = new THREE.Mesh(new THREE.PlaneGeometry(KZ1 - KZ0 + 2, 6), sky); sk.position.set(GX1 + 0.05, floor + 1, (KZ0 + KZ1) / 2); sk.rotation.y = -Math.PI / 2; g.add(sk);
      const sk2 = new THREE.Mesh(new THREE.PlaneGeometry(GX1 - KX1 + 0.4, 6), sky); sk2.position.set((KX1 + GX1) / 2, floor + 1, KZ1 + 1.3); sk2.rotation.y = Math.PI; g.add(sk2); }
    // the drop ceiling, its tiles, the recessed light panels
    { TILE.wrapS = TILE.wrapT = THREE.RepeatWrapping; TILE.repeat.set((KX1 - XW) / 0.6, (KZ1 - KZ0) / 0.6); ceil(XW, KX1, KZ0, KZ1, lit(TILE, [120, 120, 116]));
      for (const [x, z] of [[XW + 1.6, KZ0 + 1.5], [XW + 3.6, KZ0 + 3.3]]) { const pnl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ color: col([255, 236, 200]) })); pnl.rotation.x = Math.PI / 2; pnl.position.set(x, floor + KH - 0.01, z); g.add(pnl); }
      const pl = new THREE.PointLight(col([255, 244, 226]), 1.0, 9, 1.4); pl.position.set((XW + KX1) / 2, floor + 2.3, (KZ0 + KZ1) / 2); g.add(pl); }
    // shelves: along the south wall and the west wall, a low one right of the opening, picture books stood face out along the tops; a framed picture over it
    const shelf = (x0, x1, z0, z1, face, h = 1.5) => { const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = ax ? x1 - x0 : z1 - z0, D = 0.32;
      if (ax) { put(CHERRY, (x0 + x1) / 2, floor, z0 + face * D / 2, L, h, D); for (let k = 0; k < 4; k++) for (let x = x0 + 0.05; x < x1 - 0.05; x += 0.03 + rnd() * 0.03) put(mat(BINDINGS[(rnd() * BINDINGS.length) | 0], 0.35), x, floor + 0.08 + k * (h / 4), z0 + face * (D - 0.02), 0.025, 0.2 + rnd() * 0.06, 0.04);
        for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.6) put(mat(BINDINGS[(rnd() * BINDINGS.length) | 0], 0.35), x, floor + h, z0 + face * 0.12, 0.28, 0.3, 0.03).rotation.x = face * 0.12;
        blocks.push([x0, x1, Math.min(z0, z0 + face * (D + 0.05)), Math.max(z0, z0 + face * (D + 0.05))]); }
      else { put(CHERRY, x0 + face * D / 2, floor, (z0 + z1) / 2, D, h, L); for (let k = 0; k < 4; k++) for (let z = z0 + 0.05; z < z1 - 0.05; z += 0.03 + rnd() * 0.03) put(mat(BINDINGS[(rnd() * BINDINGS.length) | 0], 0.35), x0 + face * (D - 0.02), floor + 0.08 + k * (h / 4), z, 0.04, 0.2 + rnd() * 0.06, 0.025);
        blocks.push([Math.min(x0, x0 + face * (D + 0.05)), Math.max(x0, x0 + face * (D + 0.05)), z0, z1]); } };
    shelf(XW + 0.3, KX1 - 0.3, KZ1, KZ1, -1, 1.7); shelf(XW, XW, KZ0 + 0.4, KZ1 - 0.4, 1, 1.5); shelf(OX1 + 0.12, KX1 - 0.8, ZS + 0.2, ZS + 0.2, 1, 1.2);
    { const t = tex(96, 128, (c, w, h) => { c.fillStyle = '#e8e2d0'; c.fillRect(0, 0, w, h); for (let k = 0; k < 24; k++) { c.fillStyle = ['#c84a3a', '#3a6ab0', '#e0b030', '#4a9a5a'][k % 4]; c.fillRect(10 + (k % 4) * 20, 14 + ((k / 4) | 0) * 18, 14, 12); } });
      const px = (OX1 + KX1) / 2 - 0.2, q = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), lit(t, [120, 116, 108])); q.position.set(px, floor + 1.95, ZS + 0.23); g.add(q); put(mat([30, 26, 22], 0.3), px, floor + 1.58, ZS + 0.215, 0.56, 0.76, 0.02); }
    // the round table and its wooden chairs (the photograph: pale top, oak captain's chairs)
    { const tx = OX0 + 1.9, tz = KZ0 + 2.9; const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.04, 30), mat([210, 206, 192], 0.4)); top.position.set(tx, floor + 0.72, tz); g.add(top); put(OAKC, tx, floor, tz, 0.1, 0.72, 0.1);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.5, c = new THREE.Group(); c.position.set(tx + Math.cos(a) * 0.85, floor, tz + Math.sin(a) * 0.85); c.rotation.y = -a - Math.PI / 2; g.add(c);
        for (const [x, y, z, w, h, d] of [[0, 0.44, 0, 0.42, 0.04, 0.4], [-0.18, 0, -0.16, 0.035, 0.44, 0.035], [0.18, 0, -0.16, 0.035, 0.44, 0.035], [-0.18, 0, 0.17, 0.035, 0.84, 0.035], [0.18, 0, 0.17, 0.035, 0.84, 0.035], [0, 0.66, 0.17, 0.4, 0.16, 0.03]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), OAKT); q.position.set(x, y + h / 2, z); c.add(q); } }
      blocks.push([tx - 0.75, tx + 0.75, tz - 0.75, tz + 0.75]); }
    // the book cart by the doors, the tall plant in the corner right of the opening
    { const cx = KX1 - 0.35, cz = FZ - FW / 2 - 0.55, MET = mat([150, 152, 156], 0.4); for (const y of [0.15, 0.55, 0.95]) put(MET, cx, floor + y, cz, 0.45, 0.03, 0.8); for (const a of [-1, 1]) for (const b of [-1, 1]) put(MET, cx + a * 0.21, floor + 0.05, cz + b * 0.38, 0.02, 0.95, 0.02);
      for (const y of [0.18, 0.58, 0.98]) for (let z = cz - 0.36; z < cz + 0.36; z += 0.05) put(mat(BINDINGS[(rnd() * BINDINGS.length) | 0], 0.35), cx, floor + y, z, 0.3, 0.22, 0.035);
      blocks.push([cx - 0.3, cx + 0.3, cz - 0.45, cz + 0.45]);
      const px = KX1 - 0.45, pz = ZS + 0.85; const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.4, 14), mat([120, 90, 70], 0.4)); pot.position.set(px, floor + 0.2, pz); g.add(pot);
      for (let k = 0; k < 10; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.2 + (k % 3) * 0.06, 8, 6), mat([60, 96, 60], 0.35)); lf.position.set(px + Math.cos(k * 2.4) * 0.28, floor + 0.6 + k * 0.12, pz + Math.sin(k * 2.4) * 0.28); lf.scale.y = 0.5; g.add(lf); }
      blocks.push([px - 0.35, px + 0.35, pz - 0.35, pz + 0.35]); }
    // the carpet, the same green as the hall
    { const cp = new THREE.Mesh(new THREE.PlaneGeometry(KX1 - XW, KZ1 - KZ0), mat([70, 110, 84], 0.5)); cp.rotation.x = -Math.PI / 2; cp.position.set((XW + KX1) / 2, floor + 0.002, (KZ0 + KZ1) / 2); g.add(cp); } }
  // computers on tables along the granite wall, north of the doorway; a display rack by the west doors
  { const OAKT = mat([176, 124, 72], 0.32); const CZ = ZN + 0.95; put(OAKT, XE - 0.45, floor + 0.74, CZ, 0.8, 0.04, 1.5); for (const dz of [-0.65, 0.65]) put(OAKT, XE - 0.45, floor, CZ + dz, 0.7, 0.74, 0.04);
    for (const dz of [-0.45, 0.45]) { const M = new THREE.Group(); M.position.set(XE - 0.55, floor + 0.78, CZ + dz * 0.8); M.rotation.y = -Math.PI / 2; g.add(M); const DK = mat([30, 32, 36], 0.2);
      for (const [y, w, h, d] of [[0, 0.2, 0.02, 0.16], [0.02, 0.04, 0.16, 0.04], [0.16, 0.5, 0.32, 0.04]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), DK); k.position.set(0, y + h / 2, 0); M.add(k); }
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.28), new THREE.MeshBasicMaterial({ color: col([150, 176, 200]) })); sc.position.set(0, 0.32, 0.022); M.add(sc); }
    blocks.push([XE - 0.85, XE, CZ - 0.7, CZ + 0.7]);
    put(mat([120, 124, 130], 0.3), XW + 1.0, floor, ZN + 0.6, 0.9, 1.5, 0.5); blocks.push([XW + 0.5, XW + 1.5, ZN, ZN + 0.9]); }   // (v1312: the rack back in the north-west corner)
  // the lights: white bowls on rods from the ceiling, one hung in the glass roof over the desk
  { const L2 = new THREE.MeshBasicMaterial({ color: col([255, 240, 210]) }), BR = mat([160, 160, 160], 0.4);
    for (const [x, z, hy] of [[-11.2, -2.8, top], [-11.2, 2.4, top], [DX, zc, RIDGE - 0.4], [-7.4, -3.4, top + 0.5]]) { const y = floor + 2.9; put(BR, x, y, z, 0.02, hy - y, 0.02);
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), L2); b2.position.set(x, y, z); g.add(b2); put(BR, x, y - 0.02, z, 0.14, 0.05, 0.14); }
    const pl = new THREE.PointLight(col([255, 240, 220]), 1.2, 14, 1.4); pl.position.set(DX, floor + 3.2, zc); g.add(pl); }
  // the half-round window over the west doors (the 2011 blog's PICT0532, outside; PICT0513, inside)
  { const FR = 1.1, fy = floor + 2.82, F = new THREE.Group(); F.position.set(XW + 0.012, fy, zc); F.rotation.y = Math.PI / 2; g.add(F);
    F.position.x = XW - 0.1; F.add(new THREE.Mesh(new THREE.CircleGeometry(FR, 32, 0, Math.PI), glass));
    const WB = new THREE.MeshBasicMaterial({ color: col([244, 244, 240]) }); F.add(new THREE.Mesh(new THREE.RingGeometry(FR - 0.06, FR + 0.04, 32, 1, 0, Math.PI), WB)); F.add(new THREE.Mesh(new THREE.RingGeometry(0.36, 0.42, 24, 1, 0, Math.PI), WB));
    for (let k = 1; k < 6; k++) { const a = Math.PI * k / 6, b = new THREE.Mesh(new THREE.PlaneGeometry(0.04, FR - 0.42), WB); b.position.set(Math.cos(a) * (FR + 0.42) / 2, Math.sin(a) * (FR + 0.42) / 2, 0.002); b.rotation.z = a - Math.PI / 2; F.add(b); } }
  const room = { x0: XW + 0.4, x1: XE - 0.4, z0: ZN + 0.4, z1: KZ1 - 0.4 };   // (v1312: down into the children's room, for the path search)
  const area = (u, v) => (u >= XW + 0.4 && u <= XE - 0.4 && v >= ZN + 0.4 && v <= ZS - 0.4) || (u >= OX0 + 0.3 && u <= OX1 - 0.3 && v >= ZS - 0.5 && v <= ZS + 0.5) || (u >= XW + 0.4 && u <= KX1 - 0.4 && v >= ZS + 0.1 && v <= KZ1 - 0.4);
  return { group: g, room, area, blocks, floor, wins: WIN, door: { x: XW, z: zc, w: 4.2, out: -1 }, link: { x: XE + 0.17, z: zc, w: 2.0, out: 1 } };
}

export function buildChildren({ ws = -1, floor = 0.9, ceil = 3.65, wE, sE, wW, sW, s0 = 9.3, s1 = 18.3, ya = [-13.0, -7.6, 5.4] }) {
  const g = new THREE.Group(), blocks = [], books = [], X = w => ws * w, Z = s => -s, H = ceil - floor, OW = 1.7, OH = 2.3;
  const put = (m, w, y, s, dw, h, ds) => { const k = new THREE.Mesh(new THREE.BoxGeometry(dw, h, ds), m); k.position.set(X(w), y + h / 2, Z(s)); g.add(k); return k; };
  const blk = (w0, w1, a, b, pad = 0) => blocks.push([Math.min(X(w0), X(w1)) + pad, Math.max(X(w0), X(w1)) - pad, Math.min(Z(a), Z(b)) + pad, Math.max(Z(a), Z(b)) - pad]);
  const tex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const lit = (t, extra = {}) => new THREE.MeshLambertMaterial({ map: t, emissive: col([150, 146, 140]), emissiveMap: t, ...extra });
  const FACE = { s: Math.PI, n: 0, w: ws * -Math.PI / 2, e: ws * Math.PI / 2 };   // (a picture facing south (−s, +z), north, west (+w), east)
  const flat = (m, a, b, w, y, s, face) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(a, b), m); q.position.set(X(w), y, Z(s)); q.rotation.y = FACE[face]; g.add(q); return q; };
  const WALL = mat([238, 232, 214], 0.42), WHITE = mat([246, 246, 242], 0.45), CHERRY = mat([140, 62, 34], 0.32), CHERRYL = mat([168, 84, 46], 0.32), BLUE = mat([52, 88, 168], 0.38), DARK = mat([40, 38, 40], 0.3);
  const [yw0, yw1, ys0] = ya;
  // floor (carpet) over the room and the corner; ceiling tiles, round lights
  const slab = (w0, w1, a, b, m, y) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(w1 - w0), b - a), m); p.rotation.x = y === floor ? -Math.PI / 2 : Math.PI / 2; p.position.set(X((w0 + w1) / 2), y + (y === floor ? 0.002 : -0.002), Z((a + b) / 2)); g.add(p); };
  { const t = carpet(); t.repeat.set(5, 5); const C = mat([200, 206, 214], 0.3, { map: t }); slab(wE, wW, s0, s1, C, floor); slab(yw0, yw1, ys0, s0 + 0.01, C, floor);
    const tiles = tex(128, 128, (c, w, h) => { c.fillStyle = '#f2f0ea'; c.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(150,146,136,${Math.random() * 0.18})`; c.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } c.fillStyle = '#c9c6bc'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h); c.fillRect(0, h / 2 - 1, w, 2); });
    tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(7, 7); const T = lit(tiles); slab(wE, wW, s0, s1, T, ceil); slab(yw0, yw1, ys0, s0 + 0.01, T, ceil);
    const LT = new THREE.MeshBasicMaterial({ color: col([255, 250, 236]) });
    for (const [w, s] of [[-11.5, 11.8], [-7.4, 11.8], [-11.5, 14.6], [-7.4, 14.6], [-11.5, 17.2], [-7.4, 17.2], [-10.3, 7.2]]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), LT); d.rotation.x = Math.PI / 2; d.position.set(X(w), ceil - 0.01, Z(s)); g.add(d); } }
  // walls: the east (its opening to the corridor), the west (the hall's wall is the other side of it: its opening), the north;
  // the south, broken by the corner; the corner's own three walls
  const wallAlong = (w, a, b, cuts) => { let s = a; for (const [c0, c1] of [...cuts, [b, b]]) { if (c0 > s) put(WALL, w, floor, (s + c0) / 2, 0.1, H, c0 - s); s = c1; } for (const [c0, c1] of cuts) put(WALL, w, floor + OH, (c0 + c1) / 2, 0.1, H - OH, c1 - c0); };
  const wallAcross = (s, a, b, m = WALL) => put(m, (a + b) / 2, floor, s, Math.abs(b - a), H, 0.1);
  wallAlong(wE - 0.05, s0 - 0.05, s1 + 0.05, [[sE - OW / 2, sE + OW / 2]]); wallAlong(wW + 0.05, s0 - 0.05, s1 + 0.05, [[sW - OW / 2, sW + OW / 2]]);
  wallAcross(s1 + 0.05, wE, wW); wallAcross(s0 - 0.05, wE, yw0); wallAcross(s0 - 0.05, yw1, wW);
  put(WALL, yw0 - 0.05, floor, (ys0 + s0) / 2, 0.1, H, s0 - ys0); put(WALL, yw1 + 0.05, floor, (ys0 + s0) / 2, 0.1, H, s0 - ys0);
  for (const [w, s] of [[wE, sE], [wW, sW]]) { for (const k of [-1, 1]) put(WHITE, w, floor, s + k * (OW / 2 + 0.04), 0.16, OH + 0.06, 0.08); put(WHITE, w, floor + OH, s, 0.16, 0.08, OW + 0.16); }   // (the openings' white casings)
  { const sk = (w0, w1, s) => put(WHITE, (w0 + w1) / 2, floor, s, Math.abs(w1 - w0), 0.1, 0.02); sk(wE, wW, s1 - 0.01); }
  // the corner's windows, south: white sash, blinds half down, daylight
  const day = tex(64, 96, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#eef4f8'); gr.addColorStop(0.6, '#dfe8e0'); gr.addColorStop(1, '#8a9a72'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(70,100,60,0.7)'; c.fillRect(0, h * 0.62, w, h * 0.12); });
  const wins = [], BL = mat([246, 244, 236], 0.5);
  { const n = 3, span = yw1 - yw0; for (let k = 0; k < n; k++) { const w = yw0 + span * (k + 0.5) / n, y0 = floor + 0.85, wh = 1.5;
      put(WALL, w, floor, ys0 - 0.05, span / n, 0.85, 0.1); flat(new THREE.MeshBasicMaterial({ map: day }), 1.0, wh, w, y0 + wh / 2, ys0 - 0.04, 'n');
      for (const d of [-0.53, 0.53]) put(WHITE, w + d, y0 - 0.05, ys0, 0.07, wh + 0.1, 0.1); put(WHITE, w, y0 - 0.06, ys0 + 0.05, 1.2, 0.05, 0.16); put(WHITE, w, y0 + wh, ys0, 1.12, 0.07, 0.1); put(WHITE, w, y0 + wh / 2, ys0 - 0.02, 1.0, 0.04, 0.06);
      put(BL, w, y0 + wh * 0.62, ys0 + 0.03, 1.0, wh * 0.38, 0.02);
      for (const d of [-1, 1]) put(WALL, w + d * (span / n / 2 - (span / n - 1.14) / 4), y0, ys0 - 0.05, (span / n - 1.14) / 2, wh, 0.1);
      put(WALL, w, y0 + wh, ys0 - 0.05, span / n, H - 0.85 - wh, 0.1);
      wins.push({ x: X(w), z: Z(ys0), nx: 0, nz: -1, half: 0.5, y0, y1: y0 + wh, stand: { u: X(w), v: Z(ys0 + 0.8) } }); } }
  // shelving: cherry, the backs blue; books on it (instanced at the end)
  const cases = (w0, w1, s, face, h = 1.55, rows = 4, back = true) => {   // (a run along w at s, the books facing face: +1 north, −1 south)
    const L = Math.abs(w1 - w0), wm = (w0 + w1) / 2, d = 0.34;
    if (back) put(BLUE, wm, floor + 0.08, s - face * 0.15, L, h - 0.1, 0.02);
    put(CHERRY, wm, floor, s, L, 0.08, d); put(CHERRY, wm, floor + h, s, L + 0.04, 0.04, d + 0.04); for (const w of [w0, w1]) put(CHERRY, w, floor, s, 0.04, h, d);
    for (let r = 0; r < rows; r++) { const y = floor + 0.1 + r * (h - 0.16) / rows; put(CHERRYL, wm, y, s, L, 0.025, d);
      let sd = (s * 97 + r * 13 + w0 * 31 + face * 5) | 0; const rnd = () => (sd = (Math.abs(sd) * 16807 + 1) % 2147483647) / 2147483647;
      for (let w = Math.min(w0, w1) + 0.04; w < Math.max(w0, w1) - 0.05;) { const t = 0.012 + rnd() * 0.03, hb = Math.min(0.16 + rnd() * 0.12, (h - 0.16) / rows - 0.05); if (rnd() < 0.06) { w += 0.1; continue; }
        books.push([X(w + t / 2), y + 0.025, Z(s + face * 0.02), t, hb, 0.2, BINDINGS[(rnd() * BINDINGS.length) | 0].map(c => Math.min(255, c * 1.3 + 40)), true]); w += t + 0.004; } }
    blk(w0, w1, s - d / 2, s + d / 2); };
  const casesS = (w, a, b, face, h = 1.55, rows = 4) => {   // (a run along s at w, the books facing face: +1 west, −1 east)
    const L = b - a, sm = (a + b) / 2, d = 0.34;
    put(BLUE, w - face * 0.15, floor + 0.08, sm, 0.02, h - 0.1, L);
    put(CHERRY, w, floor, sm, d, 0.08, L); put(CHERRY, w, floor + h, sm, d + 0.04, 0.04, L + 0.04); for (const s of [a, b]) put(CHERRY, w, floor, s, d, h, 0.04);
    for (let r = 0; r < rows; r++) { const y = floor + 0.1 + r * (h - 0.16) / rows; put(CHERRYL, w, y, sm, d, 0.025, L);
      let sd = (w * 89 + r * 11 + a * 37 + face * 3) | 0; const rnd = () => (sd = (Math.abs(sd) * 16807 + 1) % 2147483647) / 2147483647;
      for (let s = a + 0.04; s < b - 0.05;) { const t = 0.012 + rnd() * 0.03, hb = Math.min(0.16 + rnd() * 0.12, (h - 0.16) / rows - 0.05); if (rnd() < 0.06) { s += 0.1; continue; }
        books.push([X(w + face * 0.02), y + 0.025, Z(s + t / 2), t, hb, 0.2, BINDINGS[(rnd() * BINDINGS.length) | 0].map(c => Math.min(255, c * 1.3 + 40)), false]); s += t + 0.004; } }
    blk(w - d / 2, w + d / 2, a, b); };
  cases(wE + 0.2, wW - 0.2, s1 - 0.2, -1, 2.0, 5);                    // (the north wall)
  casesS(wE + 0.2, sE + OW / 2 + 0.3, s1 - 0.4, 1);                   // (the east wall, north of the opening)
  casesS(wW - 0.2, sW + OW / 2 + 0.3, s1 - 0.4, -1);                  // (the west wall)
  for (const s of [15.0, 16.5]) { cases(-12.0, -8.6, s, -1, 1.2, 3, false); cases(-12.0, -8.6, s + 0.36, 1, 1.2, 3, false); put(BLUE, -10.3, floor + 0.08, s + 0.18, 3.4, 1.02, 0.02); }   // (two low ranges, back to back)
  // the yellow sign over the east wall's cases
  { const sg = tex(256, 48, (c, w, h) => { c.fillStyle = '#f4d23c'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a2a'; c.font = 'bold 22px Arial'; c.textAlign = 'center'; c.fillText('Juvenile Audio Books', w / 2, 32); });
    flat(lit(sg), 0.9, 0.17, wE + 0.39, floor + 1.72, (sE + OW / 2 + 0.3 + s1 - 0.4) / 2, 'w'); }
  // the high blue table, stools round it
  { const tw = -9.6, ts = 13.55; put(BLUE, tw, floor + 0.9, ts, 1.6, 0.05, 0.8); for (const [a, b] of [[-0.7, -0.32], [0.7, -0.32], [-0.7, 0.32], [0.7, 0.32]]) put(DARK, tw + a, floor, ts + b, 0.05, 0.9, 0.05);
    for (const [a, b] of [[-0.5, -0.65], [0.5, -0.65], [-0.5, 0.65], [0.5, 0.65]]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 16), BLUE); st.position.set(X(tw + a), floor + 0.64, Z(ts + b)); g.add(st);
      for (const k of [-1, 1]) put(DARK, tw + a + k * 0.09, floor, ts + b, 0.03, 0.62, 0.03); }
    blk(tw - 0.95, tw + 0.95, ts - 0.9, ts + 0.9); }
  // the young adults' corner: beanbags, a round table and its chairs
  { const bean = (w, s, c) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 12), mat(c, 0.32)); b.scale.set(1, 0.6, 1); b.position.set(X(w), floor + 0.24, Z(s)); g.add(b); blk(w - 0.3, w + 0.3, s - 0.3, s + 0.3); };
    bean(yw0 + 0.6, ys0 + 0.7, [200, 60, 50]); bean(yw0 + 1.5, ys0 + 0.6, [60, 120, 70]); bean(yw1 - 0.6, ys0 + 0.7, [70, 80, 160]);
    const tw = (yw0 + yw1) / 2 + 0.6, ts = ys0 + 2.0, T = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 26), CHERRYL); T.position.set(X(tw), floor + 0.74, Z(ts)); g.add(T);
    put(DARK, tw, floor, ts, 0.08, 0.72, 0.08); put(DARK, tw, floor, ts, 0.5, 0.03, 0.5);
    for (const a of [0, 2.1, 4.2]) { const cw = tw + Math.cos(a) * 0.8, cs = ts + Math.sin(a) * 0.8; put(mat([60, 60, 66], 0.3), cw, floor + 0.44, cs, 0.44, 0.06, 0.44); for (const k of [-1, 1]) put(DARK, cw + k * 0.16, floor, cs, 0.04, 0.44, 0.04); }
    blk(tw - 1.15, tw + 1.15, ts - 1.15, ts + 1.15); }
  if (books.length) { const unit = new THREE.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0); const I = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: col([60, 54, 46]) }), books.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    books.forEach(([x, y, z, t, h, d, c, alongW], i) => { I.setMatrixAt(i, m4.compose(p.set(x, y, z), q, alongW ? sc.set(t, h, d) : sc.set(d, h, t))); I.setColorAt(i, col(c)); }); g.add(I); }
  // where you can stand: the room, the corner (0.35 m off the walls)
  const area = (x, z) => { const w = ws * x, s = -z;
    if (w >= wE + 0.35 && w <= wW - 0.35 && s >= s0 + 0.35 && s <= s1 - 0.35) return true;
    return w >= yw0 + 0.35 && w <= yw1 - 0.35 && s >= ys0 + 0.35 && s <= s0 + 0.4; };
  const xs = [X(wE), X(wW)], room = { x0: Math.min(...xs), x1: Math.max(...xs), z0: Z(s1), z1: Z(ys0) };
  return { group: g, room, area, blocks, floor, wins, links: [{ x: X(wE), z: Z(sE), w: OW, out: -ws }, { x: X(wW), z: Z(sW), w: OW, out: ws }] };
}

// ── (v1296, asked: "I'd like to add the somesville library", with the photographs: Traveler Tina's (2023: the room
// toward the meeting room, the children's corner, the two leather chairs, a painting, the sign, the old books) and the
// Somesville Library Association's (the round table, the meeting room's study table, the children's picture-book shelves))
// the Somesville Library (1896): three rooms. The main room: walls and ceiling of cream beadboard, a fir floor with grey
// runners, white bookcases round the walls with the trophies along their tops, a framed picture over the way through,
// a white case stood free and a slanted rack of new books, the round white table, two strip lights; the meeting room at
// the Millpond end: blue carpet, pine shelves in its corner by the side door, two brown leather recliners, the long
// study table and its chairs, the globe on a desk, the dictionary on its stand, windows on the water; the children's room
// in the front corner behind the two front windows: pale yellow, blue trim, low blue shelves under the windows, the
// wing chair in its sailboat print with the alphabet caterpillar along its back, little painted chairs, the round green
// shag rug, white cubbies of picture books face out. Frame: x along the building (+ the front, on Main Street), z across
// (+ the east side); interior faces at ±xi, ±zi.
export function buildSomes({ W, D, floor = 0.55, ceil = 3.35, door = { at: -2.5, w: 1.0 } }) {
  const g = new THREE.Group(), blocks = [], books = [], T = 0.15, xi = W / 2 - T, zi = D / 2 - T, H = ceil - floor;
  const XC = -3.0, DZ = 0.4, DW = 1.0, DH = 2.1, XK = 3.4, ZK = 1.0, KZ = 3.0, KW = 0.9;   // (the cross wall, its way through; the children's room's corner, its door)
  const put = (m, x, y, z, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); g.add(k); return k; };
  const tex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const lit = (t, extra = {}) => new THREE.MeshLambertMaterial({ map: t, emissive: col([150, 146, 140]), emissiveMap: t, ...extra });
  const blk = (x0, x1, z0, z1) => blocks.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);
  const WHITE = mat([244, 242, 234], 0.45), CREAMW = mat([238, 232, 212], 0.42), PINE = mat([196, 146, 84], 0.34), PINEL = mat([214, 166, 104], 0.34), DARK = mat([40, 38, 40], 0.3), BLUET = mat([120, 160, 206], 0.4);
  // the beadboard: cream boards ~9 cm, a groove between; per wall piece, its repeat set to its size
  const bead = tex(64, 64, (c, w, h) => { c.fillStyle = '#f3f1ea'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(150,146,134,0.5)'; c.fillRect(0, y, w, 2); c.fillStyle = 'rgba(255,255,250,0.7)'; c.fillRect(0, y + 2, w, 1); } })   // (v1302, the user's photos: white-painted boards, run level, ~9 cm);
  const beadM = (len, h) => { const t = bead.clone(); t.needsUpdate = true; t.repeat.set(len / 0.36, h / 0.36); return new THREE.MeshLambertMaterial({ map: t, emissive: col([156, 154, 148]), emissiveMap: t }); };
  const YEL = mat([242, 232, 170], 0.42), PLAS = mat([238, 232, 216], 0.42);
  // walls with openings: along z at x (side ±1 = which face is inside), or along x at z; cuts [a, b, y0, y1] (from the floor if y0 = 0)
  const wallPiece = (m, x, z, along, len, y0, h) => { if (len < 0.01 || h < 0.01) return; put(typeof m === 'function' ? m(len, h) : m, x, floor + y0, z, along === 'z' ? 0.1 : len, h, along === 'z' ? len : 0.1); };
  const wall = (m, along, at, a, b, cuts = []) => { let u = a; const mid = v => along === 'z' ? [at, v] : [v, at];
    for (const [c0, c1, y0, y1] of [...cuts].sort((p, q) => p[0] - q[0])) { if (c0 > u) wallPiece(m, ...mid((u + c0) / 2), along, c0 - u, 0, H); wallPiece(m, ...mid((c0 + c1) / 2), along, c1 - c0, 0, y0); wallPiece(m, ...mid((c0 + c1) / 2), along, c1 - c0, y1, H - y1); u = c1; }
    if (b > u) wallPiece(m, ...mid((u + b) / 2), along, b - u, 0, H); };
  // the windows (in the building's walls: the town's block is out of the way while you're in, so you see out)
  const WIN = [   // [face, at, width, y0, h, trim]
    ['x+', 0.2, 0.8, 0.85, 1.55, WHITE], ['x+', 1.06, 0.8, 0.85, 1.55, WHITE], ['x+', 2.5, 0.8, 0.85, 1.55, WHITE], ['x+', 3.36, 0.8, 0.85, 1.55, WHITE],   // (v1302+, the user's photos 8, 19: the front, two pairs, the clock between)
    ['z-', 4.6, 0.95, 0.85, 1.55, WHITE], ['z-', 2.4, 0.6, 0.85, 1.55, WHITE], ['z-', 0.05, 0.95, 0.85, 1.55, WHITE], ['z-', -1.0, 0.95, 0.85, 1.55, WHITE],   // (the west side)
    ['z+', 5.6, 0.95, 0.85, 1.55, WHITE], ['z+', -4.9, 0.95, 0.85, 1.55, WHITE], ['z+', -5.95, 0.95, 0.85, 1.55, WHITE],   // (the east: the children's room, the meeting room)
    ['x-', 0.75, 1.0, 0.8, 1.6, WHITE], ['x-', 1.85, 1.0, 0.8, 1.6, WHITE]];                                    // (the Millpond end)
  const RDOOR = -5.6;   // the meeting room's side door (west), out to its steps
  const cutsOf = face => WIN.filter(w => w[0] === face).map(([, at, w, y0, h]) => [at - w / 2, at + w / 2, y0, y0 + h]);
  const fwall = (face, m) => { const ax = face[0] === 'x', sg = face[1] === '+' ? 1 : -1; return ax ? [m, 'z', sg * (xi + 0.05)] : [m, 'x', sg * (zi + 0.05)]; };
  // x+ (front): the entry's door, the children's two windows
  { const [m, a, at] = fwall('x+'); wall((l, h) => beadM(l, h), a, at, -zi - 0.1, zi + 0.1, [[door.at - door.w / 2, door.at + door.w / 2, 0, 2.15], ...cutsOf('x+')]); void m; }
  { const [, a, at] = fwall('x-'); wall(PLAS, a, at, -zi - 0.1, zi + 0.1, cutsOf('x-')); }
  { const [, a, at] = fwall('z-'); wall(PLAS, a, at, -xi - 0.1, XC, [[RDOOR - 0.45, RDOOR + 0.45, 0, 2.1]]); wall((l, h) => beadM(l, h), a, at, XC, xi + 0.1, cutsOf('z-')); }
  { const [, a, at] = fwall('z+'); wall(PLAS, a, at, -xi - 0.1, XC, cutsOf('z+').filter(c => c[0] < XC)); wall((l, h) => beadM(l, h), a, at, XC, xi + 0.1, cutsOf('z+').filter(c => c[0] > XC)); }
  wall((l, h) => beadM(l, h), 'z', XC, -zi, zi, [[DZ - DW / 2, DZ + DW / 2, 0, DH]]);                // the cross wall, its way through to the meeting room
  void YEL; void KZ; void KW;   // (v1302+: no children's room in the front corner: the user's photo 8 shows that end open, the front desk in it)
  for (const [x, z, a, w] of [[XC, DZ, 'z', DW]]) { for (const k of [-1, 1]) put(WHITE, x, floor, z + k * (w / 2 + 0.04), 0.16, (x === XC ? DH : 2.05) + 0.05, 0.08); put(WHITE, x, floor + (x === XC ? DH : 2.05), z, 0.16, 0.08, w + 0.16); void a; }
  // window trim inside: casing, sill, the sash's meeting rail and bars (no glass: the view out)
  const wins = [], SHADE = mat([240, 214, 110], 0.5);
  for (const [face, at, w, y0, h, TR] of WIN) { const ax = face[0] === 'x', sg = face[1] === '+' ? 1 : -1, wp = sg * ((ax ? xi : zi) - 0.01);
    const P = (u, y, ww, hh, dd) => ax ? put(TR, wp, floor + y, at + u, dd, hh, ww) : put(TR, at + u, floor + y, wp, ww, hh, dd);
    P(0, y0 - 0.06, w + 0.2, 0.06, 0.16); P(0, y0 + h, w + 0.2, 0.1, 0.06); for (const k of [-1, 1]) P(k * (w / 2 + 0.05), y0, 0.1, h, 0.06);
    P(0, y0 + h / 2 - 0.02, w, 0.05, 0.05); P(0, y0 + h * 0.75, w, 0.02, 0.03); P(0, y0 + h * 0.25, w, 0.02, 0.03); P(0, y0, 0.02, h, 0.03);
    if (false) (ax ? put(SHADE, wp - sg * 0.02, floor + y0 + h - 0.42, at, 0.02, 0.42, w) : put(SHADE, at, floor + y0 + h - 0.42, wp - sg * 0.02, w, 0.42, 0.02));   // (the shades, half down: the main room's are yellow)
    wins.push(ax ? { x: wp, z: at, nx: -sg, nz: 0, half: w / 2, y0: floor + y0, y1: floor + y0 + h, stand: { u: wp - sg * 0.8, v: at } } : { x: at, z: wp, nx: 0, nz: -sg, half: w / 2, y0: floor + y0, y1: floor + y0 + h, stand: { u: at, v: wp - sg * 0.8 } }); }
  // floors: the fir (amber strips), the meeting room's blue carpet, the children's grey; the ceilings
  { const fir = tex(256, 256, (c, w, h) => { let s3 = 7; const r = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647; for (let y = 0; y < h; y += 8) { let x = -r() * 120; while (x < w) { const L = 60 + r() * 140; c.fillStyle = `hsl(${16 + r() * 8},${48 + r() * 12}%,${30 + r() * 9}%)`; c.fillRect(x, y, L, 8); c.fillStyle = 'rgba(60,30,10,0.4)'; c.fillRect(x, y, 1, 8); x += L; } c.fillStyle = 'rgba(70,36,12,0.45)'; c.fillRect(0, y, w, 1); } });
    fir.repeat.set((xi - XC) / 1.6, 2 * zi / 1.6); const f = new THREE.Mesh(new THREE.PlaneGeometry(xi - XC, 2 * zi), new THREE.MeshLambertMaterial({ map: fir, emissive: col([120, 80, 50]), emissiveMap: fir })); f.rotation.x = -Math.PI / 2; f.rotation.z = Math.PI / 2; f.scale.set(1, 1, 1); f.rotation.set(-Math.PI / 2, 0, 0); f.position.set((XC + xi) / 2, floor + 0.002, 0); g.add(f);
    const bl = carpet(); bl.repeat.set(3, 6); const m1 = new THREE.Mesh(new THREE.PlaneGeometry(xi + XC, 2 * zi), mat([92, 94, 102], 0.3, { map: bl })); m1.rotation.x = -Math.PI / 2; m1.position.set((XC - xi) / 2, floor + 0.002, 0); g.add(m1);
    const RUG = mat([134, 126, 118], 0.32); put(RUG, (xi + 2.2) / 2, floor + 0.004, door.at, xi - 2.2, 0.01, 0.75); put(RUG, (XC + 1.6) / 2, floor + 0.004, DZ, 1.6 - XC, 0.01, 0.7);
    const cb = bead.clone(); cb.needsUpdate = true; cb.repeat.set((xi - XC) / 0.36, 2 * zi / 0.36); const cl = new THREE.Mesh(new THREE.PlaneGeometry(xi - XC, 2 * zi), new THREE.MeshLambertMaterial({ map: cb, emissive: col([222, 220, 214]), emissiveMap: cb })); cl.rotation.x = Math.PI / 2; cl.position.set((XC + xi) / 2, ceil - 0.002, 0); g.add(cl);
    const c2 = new THREE.Mesh(new THREE.PlaneGeometry(xi + XC, 2 * zi), mat([240, 238, 230], 0.45)); c2.rotation.x = Math.PI / 2; c2.position.set((XC - xi) / 2, ceil - 0.002, 0); g.add(c2);
    for (const s of [-1, 1]) { const cv2 = put(CREAMW, (XC + xi) / 2, ceil - 0.18, s * (zi - 0.09), xi - XC, 0.18, 0.18); cv2.rotation.x = s * Math.PI / 4; }   // (the cove at the ceiling's edges)
    const LT = new THREE.MeshBasicMaterial({ color: col([255, 252, 240]) }); { const md = new THREE.Mesh(new THREE.CircleGeometry(0.75, 36), mat([196, 214, 214], 0.45)); md.rotation.x = Math.PI / 2; md.position.set(0.9, ceil - 0.004, 0.1); g.add(md);   // (v1302, photos 8-9: a pale round medallion, the three-globe schoolhouse light, track lights)
      const BR = mat([170, 140, 70], 0.4); put(BR, 0.9, ceil - 0.45, 0.1, 0.03, 0.45, 0.03); for (let k = 0; k < 3; k++) { const a2 = k * 2.094, x = 0.9 + Math.cos(a2) * 0.32, z = 0.1 + Math.sin(a2) * 0.32; put(BR, (0.9 + x) / 2, ceil - 0.47, (0.1 + z) / 2, Math.abs(x - 0.9) + 0.03, 0.025, Math.abs(z - 0.1) + 0.03);
        const gb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: col([255, 240, 205]) })); gb.position.set(x, ceil - 0.6, z); g.add(gb); }
      const TK = mat([236, 236, 232], 0.45); for (const z of [-2.6, 2.6]) { put(TK, 1.2, ceil - 0.04, z, 5.6, 0.035, 0.05); for (let x = -1.0; x <= 3.6; x += 1.15) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.16, 12), TK); sp.position.set(x, ceil - 0.15, z * 0.93); sp.rotation.x = -Math.sign(z) * 0.5; g.add(sp); } } }
    put(WHITE, -5.3, ceil - 0.08, 0.6, 1.3, 0.08, 0.3); put(LT, -5.3, ceil - 0.1, 0.6, 1.2, 0.02, 0.24); put(WHITE, 5.6, ceil - 0.08, 2.9, 1.3, 0.08, 0.3); put(LT, 5.6, ceil - 0.1, 2.9, 1.2, 0.02, 0.24); }
  // shelving with books: a run along x (at z, books facing f = ±1 in z) or along z (at x, facing ±1 in x)
  const shelves = (C, CL, along, at, a, b, f, h, rows, bright = 1.15, back = null) => { const L = b - a, m = (a + b) / 2, d = 0.32, ax = along === 'x';
    const P = (M, u, y, uu, hh, dd, off = 0) => ax ? put(M, m + u, floor + y, at + off, uu, hh, dd) : put(M, at + off, floor + y, m + u, dd, hh, uu);
    P(C, 0, 0, L, 0.08, d); P(C, 0, h, L + 0.04, 0.04, d + 0.04); for (const e of [-L / 2, L / 2]) P(C, e, 0, 0.04, h, d); if (back) P(back, 0, 0.08, L, h - 0.1, 0.02, -f * (d / 2 - 0.01));
    for (let k = 1; k < Math.round(L / 0.9); k++) P(C, -L / 2 + L * k / Math.round(L / 0.9), 0.08, 0.03, h - 0.08, d);
    for (let r = 0; r < rows; r++) { const y = 0.1 + r * (h - 0.14) / rows; P(CL, 0, y, L, 0.025, d);
      let sd = (Math.abs(at * 97 + a * 31 + r * 13 + f * 7) | 0) + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let u = a + 0.04; u < b - 0.05;) { const t = 0.02 + rnd() * 0.035, hb = Math.min(0.17 + rnd() * 0.1, (h - 0.14) / rows - 0.05); if (rnd() < 0.05) { u += 0.12; continue; }
        const c3 = BINDINGS[(rnd() * BINDINGS.length) | 0].map(v => Math.min(255, v * bright + 25)); books.push(ax ? [u + t / 2, floor + y + 0.025, at + f * 0.02, t, hb, 0.2, c3, true] : [at + f * 0.02, floor + y + 0.025, u + t / 2, t, hb, 0.2, c3, false]); u += t + 0.004; } } };
  const WHL = mat([250, 248, 240], 0.45);
  // the main room: cases each side of the way through, along the east wall, along the west wall's foot; trophies on top
  shelves(WHITE, WHL, 'z', XC + 0.2, -zi + 0.1, DZ - DW / 2 - 0.15, 1, 2.05, 6); shelves(WHITE, WHL, 'z', XC + 0.2, DZ + DW / 2 + 0.15, zi - 0.1, 1, 2.05, 6);
  shelves(WHITE, WHL, 'x', zi - 0.2, XC + 0.35, 2.6, -1, 2.05, 6);
  shelves(WHITE, WHL, 'x', -zi + 0.2, XC + 0.35, -1.6, 1, 2.05, 6); shelves(WHITE, WHL, 'x', -zi + 0.2, 0.7, 1.75, 1, 0.8, 2); shelves(WHITE, WHL, 'x', -zi + 0.2, 3.0, 4.0, 1, 0.8, 2);
  { const GOLD = mat([206, 170, 70], 0.4), BLK = mat([30, 28, 30], 0.3), cup = (x, y, z, s) => { put(BLK, x, y, z, 0.12 * s, 0.07 * s, 0.12 * s); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * s, 0.02 * s, 0.14 * s, 8), GOLD); st.position.set(x, y + 0.14 * s, z); g.add(st);
      const bw = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.025 * s, 0.1 * s, 12), GOLD); bw.position.set(x, y + 0.26 * s, z); g.add(bw); };
    void cup;   // (v1302: no trophies on the cases in the user's photos: a globe on the corner case, books stood up along the tops)
    { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), lit(tex(128, 64, (c, w, h) => { c.fillStyle = '#7aa6c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8c890'; for (const [x, y, rw, rh] of [[10, 14, 26, 20], [22, 34, 12, 22], [58, 12, 34, 18], [66, 30, 14, 20], [100, 34, 14, 10]]) { c.beginPath(); c.ellipse(x + rw / 2, y + rh / 2, rw / 2, rh / 2, 0.3, 0, 7); c.fill(); } }), [150, 150, 150]));
      gl.position.set(XC + 0.25, floor + 2.33, zi - 0.3); g.add(gl); put(mat([60, 50, 40], 0.3), XC + 0.25, floor + 2.09, zi - 0.3, 0.18, 0.04, 0.18); put(mat([150, 120, 60], 0.35), XC + 0.25, floor + 2.12, zi - 0.3, 0.02, 0.02, 0.02);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.008, 6, 30, Math.PI), mat([150, 120, 60], 0.35)); ring.position.set(XC + 0.25, floor + 2.33, zi - 0.3); ring.rotation.y = Math.PI / 2; g.add(ring);
      for (let x = XC + 0.8; x < 2.3; x += 0.95) put(mat(BINDINGS[Math.abs((x * 10) | 0) % BINDINGS.length].map(v => Math.min(255, v * 1.2 + 30)), 0.4), x, floor + 2.09, zi - 0.28, 0.16, 0.24, 0.03); }
    const pic = tex(96, 80, (c, w, h) => { c.fillStyle = '#6a5228'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8e2d0'; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = '#2a2a2e'; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = '#ddd6c8'; c.beginPath(); c.ellipse(40, 44, 8, 18, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(58, 46, 8, 16, 0, 0, 7); c.fill(); });
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.46), lit(pic)); pm.position.set(XC + 0.06, floor + 2.55, DZ); pm.rotation.y = Math.PI / 2; g.add(pm); }
  // the case stood free (double-sided), the slanted rack of new books by the children's wall, the round table, the desk at the front
  shelves(WHITE, WHL, 'x', -2.0, -2.3, 1.4, 1, 1.75, 5); shelves(WHITE, WHL, 'x', -2.34, -2.3, 1.4, -1, 1.75, 5); blk(-2.3, 1.4, -2.55, -1.8);
  { const R = new THREE.Group(); R.position.set(XK - 0.6, floor, zi - 0.9); R.rotation.y = -Math.PI / 2; g.add(R); const A = (M, x, y, z, w, h, d, rx = 0) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); k.position.set(x, y + h / 2, z); k.rotation.x = rx; R.add(k); };
    for (const s of [-0.6, 0.6]) A(WHITE, s, 0, 0, 0.04, 1.75, 0.55); for (let r = 0; r < 5; r++) { A(WHITE, 0, 0.15 + r * 0.32, 0.12 - r * 0.05, 1.2, 0.03, 0.2); for (let k = 0; k < 4; k++) A(mat(BINDINGS[(r * 4 + k) % BINDINGS.length].map(v => Math.min(255, v * 1.4 + 40)), 0.35), -0.45 + k * 0.3, 0.18 + r * 0.32, 0.08 - r * 0.05, 0.24, 0.3, 0.02, -0.25); }
    blk(XK - 0.9, XK - 0.3, zi - 1.6, zi - 0.2); }
  { const TBL = mat([246, 244, 238], 0.45), t = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 28), TBL); t.position.set(1.4, floor + 0.74, 0.9); g.add(t); for (const [a, b] of [[0.35, 0.35], [-0.35, 0.35], [0.35, -0.35], [-0.35, -0.35]]) put(TBL, 1.4 + a, floor, 0.9 + b, 0.05, 0.72, 0.05);
    for (let k = 0; k < 5; k++) put(mat(BINDINGS[k * 3 % BINDINGS.length].map(v => Math.min(255, v * 1.3 + 40)), 0.4), 1.4 + Math.cos(k * 1.3) * 0.35, floor + 0.76, 0.9 + Math.sin(k * 1.3) * 0.35, 0.22, 0.03, 0.16);
    const chair = (x, z, a, M) => { const C = new THREE.Group(); C.position.set(x, floor, z); C.rotation.y = a; g.add(C); const B = (w, h, d, px, py, pz) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); k.position.set(px, py, pz); C.add(k); };
      B(0.42, 0.04, 0.4, 0, 0.45, 0); for (const [px, pz] of [[0.18, 0.17], [-0.18, 0.17], [0.18, -0.17], [-0.18, -0.17]]) B(0.03, 0.45, 0.03, px, 0.225, pz); for (const px of [-0.18, -0.06, 0.06, 0.18]) B(0.025, 0.5, 0.025, px, 0.72, -0.19); B(0.44, 0.05, 0.04, 0, 0.98, -0.19); };
    chair(1.4, 1.75, Math.PI, mat([232, 228, 214], 0.42)); chair(0.5, 0.9, Math.PI / 2, mat([232, 228, 214], 0.42)); blk(0.6, 2.2, 0.1, 1.95);
    // ── the meeting room: pine shelves in its corner (the west wall by the side door, the cross wall), the two recliners, the long table, the globe, the dictionary
    shelves(PINE, PINEL, 'x', -zi + 0.2, RDOOR + 0.6, XC - 0.2, 1, 2.2, 6, 1.0); shelves(PINE, PINEL, 'z', XC - 0.2, -zi + 0.4, DZ - DW / 2 - 0.15, -1, 2.2, 6, 1.0);
    const LEA = mat([128, 58, 34], 0.32), recl = (x, z, a) => { const C = new THREE.Group(); C.position.set(x, floor, z); C.rotation.y = a; g.add(C); const B = (M, w, h, d, px, py, pz) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); k.position.set(px, py, pz); C.add(k); };
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.08, 20), mat([90, 40, 24], 0.3)); base.position.y = 0.04; C.add(base); B(LEA, 0.62, 0.22, 0.6, 0, 0.45, 0.05); B(LEA, 0.62, 0.7, 0.18, 0, 0.85, -0.28); for (const s of [-1, 1]) B(LEA, 0.12, 0.18, 0.55, s * 0.33, 0.62, 0.02); B(mat([60, 28, 18], 0.3), 0.1, 0.3, 0.1, 0, 0.25, 0); };
    recl(-4.4, -zi + 1.0, 0); recl(-3.6, -zi + 1.0, 0); blk(-4.85, -3.15, -zi + 0.4, -zi + 1.45);
    const OAK = mat([176, 128, 70], 0.34); put(OAK, -5.5, floor + 0.72, 1.1, 2.6, 0.05, 1.15); for (const [a, b] of [[1.2, 0.5], [-1.2, 0.5], [1.2, -0.5], [-1.2, -0.5]]) put(OAK, -5.5 + a, floor, 1.1 + b, 0.08, 0.72, 0.08);
    const CH = mat([224, 216, 196], 0.4); for (const x of [-6.3, -5.5, -4.7]) { chair(x, 0.15, 0, CH); chair(x, 2.05, Math.PI, CH); } chair(-7.0, 1.1, Math.PI / 2, mat([186, 140, 80], 0.35)); blk(-7.4, -3.9, -0.4, 2.6);
    put(WHITE, -4.0, floor, zi - 0.4, 1.1, 0.74, 0.55); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), mat([210, 196, 150], 0.4)); gl.position.set(-3.8, floor + 1.04, zi - 0.4); g.add(gl); put(DARK, -3.8, floor + 0.74, zi - 0.4, 0.04, 0.14, 0.04);
    put(DARK, -4.3, floor + 0.74, zi - 0.4, 0.4, 0.22, 0.32); blk(-4.6, -3.4, zi - 0.75, zi);
    put(DARK, -7.0, floor, zi - 0.6, 0.05, 1.05, 0.05); const bk = put(mat([236, 230, 212], 0.42), -7.0, floor + 1.05, zi - 0.6, 0.5, 0.08, 0.38); bk.rotation.z = 0.25; blk(-7.4, -6.6, zi - 1.0, zi - 0.2);
    const land = tex(120, 90, (c, w, h) => { c.fillStyle = '#e8d8b8'; c.fillRect(0, 0, w, h); const gr2 = c.createLinearGradient(0, 8, 0, h - 8); gr2.addColorStop(0, '#b8d0e0'); gr2.addColorStop(0.55, '#dfe6e6'); gr2.addColorStop(0.56, '#6a8aa0'); gr2.addColorStop(1, '#8a9a60'); c.fillStyle = gr2; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = '#5a6a7a'; c.beginPath(); c.moveTo(40, 52); c.quadraticCurveTo(70, 36, 100, 50); c.fill(); c.fillStyle = '#2e4a2a'; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(14 + k * 5, 58); c.lineTo(17 + k * 5, 22 + (k % 3) * 6); c.lineTo(20 + k * 5, 58); c.fill(); } });
    const lm = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.47), lit(land)); lm.position.set(-6.9, floor + 1.7, zi - 0.012); lm.rotation.y = Math.PI; g.add(lm); }
  // (v1302: the doorway was an empty hole, the dark ground seen through it) the front door, shut: white, nine lights in its top half, a brass knob
  { const xw = xi + 0.04, W2 = door.w - 0.06; put(WHITE, xw, floor, door.at, 0.05, 2.12, W2); const GL = mat([170, 196, 210], 0.55); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) put(GL, xw - 0.03, floor + 1.15 + j * 0.27, door.at - W2 / 2 + 0.17 + i * (W2 - 0.34) / 2 - 0.0, 0.01, 0.22, (W2 - 0.5) / 3);
    put(mat([200, 170, 80], 0.4), xw - 0.05, floor + 1.0, door.at + W2 / 2 - 0.1, 0.05, 0.05, 0.05); }
  // the side door (meeting room, west): white, a window in its top half
  { const DX = RDOOR, zw = -zi - 0.01; put(WHITE, DX, floor, zw + 0.03, 0.85, 2.05, 0.04); put(mat([170, 196, 160], 0.5), DX, floor + 1.15, zw + 0.06, 0.55, 0.7, 0.01); put(mat([200, 170, 80], 0.4), DX + 0.33, floor + 1.0, zw + 0.08, 0.05, 0.05, 0.05); }
  // (v1302+, the user's photos 8-9) the front end: the clock between the two pairs of windows, low white shelves and cubbies
  // under them, the front desk in the east corner (white, a grey top, the printer, a screen, the librarian), the air
  // conditioner high on the wall
  { put(WHITE, xi - 0.22, floor, 1.78, 0.36, 0.78, 3.9); put(mat([236, 234, 226], 0.45), xi - 0.22, floor + 0.78, 1.78, 0.4, 0.03, 3.94); blk(xi - 0.42, xi, -0.2, 3.75);
    for (let k = 0; k < 9; k++) put(mat(BINDINGS[(k * 4) % BINDINGS.length].map(v => Math.min(255, v * 1.3 + 40)), 0.4), xi - 0.38, floor + 0.08 + (k % 2) * 0.36, 0.05 + k * 0.42, 0.02, 0.28, 0.3);
    const CK = new THREE.Group(); CK.position.set(xi - 0.03, floor + 2.25, 1.78); CK.rotation.y = -Math.PI / 2; g.add(CK); const CW = mat([120, 70, 36], 0.34);
    { const k = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.08), CW); k.position.set(0, -0.12, 0.04); CK.add(k); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 26), CW); f.rotation.x = Math.PI / 2; f.position.set(0, 0.12, 0.05); CK.add(f);
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.16, 26), mat([240, 234, 214], 0.5)); d.position.set(0, 0.12, 0.1); CK.add(d); for (const [r, L] of [[0.6, 0.12], [2.1, 0.09]]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.012, L, 0.005), mat([20, 20, 20], 0.3)); h.position.set(Math.sin(r) * L / 2, 0.12 + Math.cos(r) * L / 2, 0.105); h.rotation.z = -r; CK.add(h); } }
    put(mat([240, 240, 236], 0.45), xi - 0.12, floor + 2.35, zi - 1.7, 0.22, 0.3, 0.85);   // (the air conditioner)
    const DX0 = xi - 2.1, DZ0 = zi - 2.4, TOP = mat([200, 198, 192], 0.4);
    put(WHITE, DX0, floor, DZ0 + 1.2, 0.5, 0.95, 2.1); put(TOP, DX0, floor + 0.95, DZ0 + 1.2, 0.6, 0.04, 2.15);   // (its front, toward the room)
    put(WHITE, (DX0 + xi) / 2 - 0.2, floor, DZ0, xi - DX0 - 0.4, 0.95, 0.5); put(TOP, (DX0 + xi) / 2 - 0.2, floor + 0.95, DZ0, xi - DX0 - 0.4, 0.04, 0.6);   // (its return)
    put(mat([236, 236, 232], 0.45), DX0 + 0.55, floor + 0.99, DZ0 + 0.3, 0.45, 0.28, 0.42); put(DARK, DX0 + 0.5, floor + 1.27, DZ0 + 0.3, 0.38, 0.03, 0.34);   // (the printer)
    put(DARK, DX0 + 0.75, floor + 0.99, DZ0 + 1.5, 0.04, 0.32, 0.5);
    { const P = new THREE.Group(); P.position.set(DX0 + 1.0, floor, DZ0 + 1.3); P.rotation.y = -Math.PI / 2; g.add(P); const B = (m, w, h, d, px, py, pz) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(px, py, pz); P.add(k); };
      B(mat([60, 60, 70], 0.3), 0.34, 0.5, 0.4, 0, 0.45, 0); B(mat([110, 80, 60], 0.35), 0.4, 0.6, 0.24, 0, 0.98, 0); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), mat([224, 184, 156], 0.4)); hd.position.set(0, 1.42, 0); P.add(hd);
      const hr = new THREE.Mesh(new THREE.SphereGeometry(0.118, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mat([60, 44, 34], 0.3)); hr.position.set(0, 1.44, -0.01); P.add(hr); }
    blk(DX0 - 0.35, xi, DZ0 - 0.35, zi); }
  // the pale blue wing chair in the corner by the cases (photo 12)
  { const W2 = new THREE.Group(); W2.position.set(3.85, floor, zi - 0.7); W2.rotation.y = Math.PI; g.add(W2);
    const SM = mat([150, 186, 206], 0.4), B = (w, h, d, x, y, z) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), SM); k.position.set(x, y, z); W2.add(k); };
    B(0.8, 0.42, 0.75, 0, 0.3, 0); B(0.8, 0.85, 0.18, 0, 0.9, -0.3); for (const s of [-1, 1]) { B(0.16, 0.3, 0.7, s * 0.42, 0.62, 0); B(0.18, 0.55, 0.22, s * 0.38, 1.05, -0.22); } blk(3.35, 4.35, zi - 1.2, zi); }
  if (books.length) { const unit = new THREE.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0); const I = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: col([60, 54, 46]) }), books.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    books.forEach(([x, y, z, t, h, d, c, alongX], i) => { I.setMatrixAt(i, m4.compose(p.set(x, y, z), q, alongX ? sc.set(t, h, d) : sc.set(d, h, t))); I.setColorAt(i, col(c)); }); g.add(I); }
  // where you can stand: the main room (less the children's corner), the meeting room, the children's room, their ways through
  const M3 = 0.38, area = (x, z) => {
    if (Math.abs(z) > zi - M3 || x < -xi + M3 || x > xi - M3) return false;
    if (x > XC + M3) return true;   // (the main room)
    if (x < XC - M3) return true;                                      // (the meeting room)
    if (Math.abs(x - XC) <= M3 + 0.05 && Math.abs(z - DZ) < DW / 2 - 0.2) return true;
    return false; };
  return { group: g, room: { x0: -xi + 0.3, x1: xi - 0.3, z0: -zi + 0.3, z1: zi - 0.3 }, area, blocks, floor, wins, ceil };
}

// (v1297, asked: "I'd like to add the somesville library and the bernard library") the Bass Harbor Memorial Library in
// Bernard (1922; National Register 2009), from its nomination's description and Traveler Tina's photographs (2023): the
// brick room of 1922, the 1991 addition behind it, the children's wing since added to its south, the entry between.
// Frame: x along the building (+ the front, east, on Bernard Road), z across (+ south); the 1922 block's middle at 0, 0.
// - the 1922 room: walls and a broad barrel vault in narrow boards stained dark walnut, shelves on every wall, the brick
//   fireplace (a gas insert) in the middle of the north wall, its mantel the sill of the two twelve-light windows either
//   side of the chimney, a painting of the sea over it; a red oriental carpet; the settee, a red armchair, two tan tub
//   chairs round a low table by the fire; the revolving case of new books; to the south, two oak desks with Windsor
//   chairs; eight drop lights with up-turned bowls; the square vestibule inside the front door, lined in narrow
//   unpainted boards, its fifteen-light French door into the room
// - the 1991 addition's front room (its back half the office and workroom, not shown): cream walls, a pine-plank ceiling
//   round a white panel, a grey-green carpet; pine shelves, a card catalogue under the casements, the black loveseat,
//   the television on the north wall
// - the children's wing: white walls up into its gable, the round window in its east gable, coloured glass in its top
//   half; the window band high in the south wall; pine cases, the rolling double-sided ones, the braided rug, the floor
//   chair and the red bean bag, the painted star
export function buildBernard({ W = 8.3, D = 10.3, floor = 0.2 }) {
  const g = new THREE.Group(), blocks = [], books = [], T = 0.3, xi = W / 2 - T, zi = D / 2 - T;
  const put = (m, x, y, z, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); g.add(k); return k; };
  const tex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const lit = (t, glow = [150, 146, 140]) => new THREE.MeshLambertMaterial({ map: t, emissive: col(glow), emissiveMap: t });
  const blk = (x0, x1, z0, z1) => blocks.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);
  // the 1922 room's boards: narrow, walnut-dark, a groove each 9 cm (on the walls they run level; on the vault, across it)
  const boards = tex(64, 64, (c, w, h) => { c.fillStyle = '#5e3c24'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(30,16,8,0.7)'; c.fillRect(0, y, w, 2); c.fillStyle = 'rgba(140,96,60,0.35)'; c.fillRect(0, y + 2, w, 1); } });
  const boardsV = tex(64, 64, (c, w, h) => { c.fillStyle = '#8c5e3e'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(40,20,10,0.6)'; c.fillRect(0, y, w, 2); c.fillStyle = 'rgba(190,140,96,0.35)'; c.fillRect(0, y + 2, w, 1); } });   // (the vault, lit from the bowls under it)
  const boardM = (len, h, glow = [96, 70, 50]) => { const t = boards.clone(); t.needsUpdate = true; t.repeat.set(len / 0.36, h / 0.36); return lit(t, glow); };
  const pineB = tex(64, 64, (c, w, h) => { c.fillStyle = '#c8a070'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(100,66,30,0.5)'; c.fillRect(0, y, w, 1); } });
  const pineM = (len, h) => { const t = pineB.clone(); t.needsUpdate = true; t.repeat.set(len / 0.36, h / 0.36); return lit(t, [150, 120, 90]); };
  const WAL = mat([70, 44, 28], 0.3), WALL2 = mat([96, 62, 38], 0.3), CREAM = mat([238, 232, 216], 0.42), WHITE = mat([246, 244, 238], 0.45), PINE = mat([200, 150, 90], 0.34), PINEL = mat([216, 170, 110], 0.34), DARK = mat([30, 30, 32], 0.3);
  // walls with openings: along z at x, or along x at z; cuts [a, b, y0, y1]; from y = 0 to H over the floor
  const wallPiece = (m, x, z, along, len, y0, h) => { if (len < 0.01 || h < 0.01) return; put(typeof m === 'function' ? m(len, h) : m, x, floor + y0, z, along === 'z' ? 0.1 : len, h, along === 'z' ? len : 0.1); };
  const wall = (m, along, at, a, b, H, cuts = []) => { let u = a; const mid = v => along === 'z' ? [at, v] : [v, at];
    for (const [c0, c1, y0, y1] of [...cuts].sort((p, q) => p[0] - q[0])) { if (c0 > u) wallPiece(m, ...mid((u + c0) / 2), along, c0 - u, 0, H); wallPiece(m, ...mid((c0 + c1) / 2), along, c1 - c0, 0, y0); wallPiece(m, ...mid((c0 + c1) / 2), along, c1 - c0, y1, H - y1); u = c1; }
    if (b > u) wallPiece(m, ...mid((u + b) / 2), along, b - u, 0, H); };
  // ── the plan (x, z inside faces)
  const HS = 2.75, RISE = 0.75;                                        // the 1922 room: its walls' height, the vault's rise over them
  const DOOR = { z: 0, w: 1.05 }, VX = 2.05, VZ = 1.0, FD = 0.9;      // the front door; the vestibule (x VX..xi, z ±VZ), its French door's width
  const WD = { z: 2.4, w: 1.1, h: 2.15 }, SD = { x: 0, w: 1.2, h: 2.2 };   // the ways through: west into the addition, south into the entry
  const RX0 = -10.2, RX1 = -W / 2 - 0.3, RZ0 = -1.5, RZ1 = zi, RH = 2.6;  // the addition's front room
  const CX = 1.45, CZ0 = D / 2, CZ1 = 7.15, CH = 2.6, EDZ = 6.1;       // the entry: x ±CX, from the brick to the wing; its glass door (east) at z EDZ
  const KX0 = -7.35, KX1 = 2.45, KZ0 = 7.15, KZ1 = 12.65, KH = 3.0, KR = 5.6, KZC = (KZ0 + KZ1) / 2, KO = 1.0;   // the children's wing; its walls' height, its ridge; its way in (x ±KO)
  // ── the windows: [face, room, at, w, y0, h, kind]
  const WIN = [['x+', 'm', 3.15, 1.9, 1.0, 1.55, 'tri'], ['x+', 'm', -3.15, 1.9, 1.0, 1.55, 'tri'], ['z-', 'm', -2.0, 0.95, 1.5, 1.15, 'twelve'], ['z-', 'm', 2.0, 0.95, 1.5, 1.15, 'twelve'],
    ['z+', 'r', -9.0, 1.6, 1.15, 1.1, 'case'], ['z+', 'r', -5.7, 1.6, 1.15, 1.1, 'case'], ['z+', 'k', 0.4, 2.1, 2.2, 0.62, 'band']];
  // ── the 1922 room: its walls (the front with the vestibule's door and the triple windows; the north with its two windows over the fire)
  const cuts = (face, room) => WIN.filter(w => w[0] === face && w[1] === room).map(([, , at, w, y0, h]) => [at - w / 2, at + w / 2, y0, y0 + h]);
  wall((l, h) => boardM(l, h), 'z', xi + 0.05, -zi - 0.1, zi + 0.1, HS, [...cuts('x+', 'm'), [DOOR.z - DOOR.w / 2, DOOR.z + DOOR.w / 2, 0, 2.25]]);
  wall((l, h) => boardM(l, h), 'z', -xi - 0.05, -zi - 0.1, zi + 0.1, HS, [[WD.z - WD.w / 2, WD.z + WD.w / 2, 0, WD.h]]);
  wall((l, h) => boardM(l, h), 'x', -zi - 0.05, -xi - 0.1, xi + 0.1, HS, cuts('z-', 'm'));
  wall((l, h) => boardM(l, h), 'x', zi + 0.05, -xi - 0.1, xi + 0.1, HS, [[SD.x - SD.w / 2, SD.x + SD.w / 2, 0, SD.h]]);
  // the barrel vault: boards bent across it, in strips; its two ends filled to the curve
  { const c = xi, R = (c * c + RISE * RISE) / (2 * RISE), yc = floor + HS + RISE - R, A = Math.asin(c / R), N = 18;
    for (let i = 0; i < N; i++) { const a0 = -A + 2 * A * i / N, a1 = a0 + 2 * A / N, am = (a0 + a1) / 2, ch = 2 * R * Math.sin(A / N) + 0.01;
      const k = new THREE.Mesh(new THREE.BoxGeometry(ch, 0.03, 2 * zi + 0.2), (() => { const t = boardsV.clone(); t.needsUpdate = true; t.repeat.set(ch / 0.36, (2 * zi) / 0.36); return lit(t, [235, 205, 180]); })());
      k.position.set(R * Math.sin(am), yc + R * Math.cos(am) + 0.015, 0); k.rotation.z = -am; g.add(k); }
    for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-c - 0.1, 0); for (let i = 0; i <= 24; i++) { const a = -A + 2 * A * i / 24; sh.lineTo(R * Math.sin(a), yc - floor - HS + R * Math.cos(a)); } sh.lineTo(c + 0.1, 0); sh.lineTo(-c - 0.1, 0);
      const t = boards.clone(); t.needsUpdate = true; t.repeat.set(1 / 0.36, 1 / 0.36); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), lit(t, [130, 100, 76])); m.position.set(0, floor + HS, s * (zi + 0.05) - 0.05); g.add(m); }
    // the eight drop lights: a rod, a broad bowl turned up, glowing
    const BOWL = new THREE.MeshBasicMaterial({ color: col([255, 236, 196]) }), ROD = mat([60, 50, 40], 0.3);
    for (const x of [-1.9, 1.9]) for (const z of [-3.6, -1.2, 1.2, 3.6]) { const top = yc + Math.sqrt(R * R - x * x); put(ROD, x, top - 0.75, z, 0.02, 0.75, 0.02);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), BOWL); b.position.set(x, top - 0.62, z); g.add(b); } }
  // the floor and the red oriental carpet
  { put(mat([96, 64, 40], 0.3), 0, floor - 0.02, 0, 2 * xi, 0.02, 2 * zi);
    const or = tex(256, 256, (c, w, h) => { c.fillStyle = '#8a2228'; c.fillRect(0, 0, w, h); let s3 = 3; const r = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 900; k++) { c.fillStyle = ['#a8323a', '#6a161c', '#c8a070', '#2a2a46', '#b04a40'][(r() * 5) | 0]; const x = r() * w, y = r() * h; c.beginPath(); c.arc(x, y, 1 + r() * 2.5, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(220,190,140,0.35)'; for (let k = 0; k < 40; k++) { c.beginPath(); c.arc((k % 8) * 32 + 16, ((k / 8) | 0) * 52 + 26, 9, 0, 7); c.stroke(); } });
    or.repeat.set(4, 5); const cp = new THREE.Mesh(new THREE.PlaneGeometry(2 * xi - 0.1, 2 * zi - 0.1), lit(or, [96, 40, 40])); cp.rotation.x = -Math.PI / 2; cp.position.set(0, floor + 0.003, 0); g.add(cp); }
  // the window trim inside: walnut casings; the sashes' bars; the triple windows' mullions (no glass: the view out)
  const wins = [];
  const trim = (face, at, w, y0, h, TR, kind, room) => { const ax = face[0] === 'x', sg = face[1] === '+' ? 1 : -1;
    const wp = room === 'm' ? sg * ((ax ? xi : zi) - 0.01) : room === 'r' ? sg * (RZ1 - 0.01) : sg * (KZ1 - 0.01);
    const P = (u, y, ww, hh, dd) => ax ? put(TR, wp, floor + y, at + u, dd, hh, ww) : put(TR, at + u, floor + y, wp, ww, hh, dd);
    P(0, y0 - 0.06, w + 0.2, 0.06, 0.18); P(0, y0 + h, w + 0.24, 0.12, 0.06); for (const k of [-1, 1]) P(k * (w / 2 + 0.05), y0, 0.1, h, 0.06);
    if (kind === 'tri') { for (const k of [-1, 1]) P(k * 0.5, y0, 0.08, h, 0.05); for (const f of [1 / 3, 2 / 3]) P(0, y0 + h * f, 0.92, 0.02, 0.03); for (const u of [-0.15, 0.15]) P(u, y0, 0.02, h, 0.03); P(0, y0 + h / 2 - 0.02, w, 0.04, 0.04); for (const k of [-1, 1]) P(k * 0.72, y0, 0.02, h, 0.03); }
    else if (kind === 'twelve') { for (const f of [0.25, 0.5, 0.75]) P(0, y0 + h * f, w, 0.025, 0.03); for (const u of [-w / 6, w / 6]) P(u, y0, 0.025, h, 0.03); }
    else if (kind === 'case') { P(0, y0, 0.06, h, 0.05); for (const k of [-1, 1]) P(k * w / 4, y0 + h / 2, 0.02, 0.02, 0.02); }
    else if (kind === 'band') { for (const k of [-1, 1]) P(k * w / 6, y0, 0.06, h, 0.05); }
    wins.push(ax ? { x: wp, z: at, nx: -sg, nz: 0, half: w / 2, y0: floor + y0, y1: floor + y0 + h, stand: { u: wp - sg * 0.9, v: at } } : { x: at, z: wp, nx: 0, nz: -sg, half: w / 2, y0: floor + y0, y1: floor + y0 + h, stand: { u: at, v: wp - sg * (kind === 'band' ? 1.6 : 0.9) } }); };
  for (const [face, room, at, w, y0, h, kind] of WIN) trim(face, at, w, y0, h, room === 'm' ? WALL2 : PINE, kind, room);
  // shelving with books: a run along x (at z, its books facing f = ±1 in z) or along z (at x, facing ±1 in x)
  const shelves = (C, CL, along, at, a, b, f, h, rows, bright = 1.15) => { const L = b - a, m = (a + b) / 2, d = 0.32, ax = along === 'x';
    const P = (M, u, y, uu, hh, dd) => ax ? put(M, m + u, floor + y, at, uu, hh, dd) : put(M, at, floor + y, m + u, dd, hh, uu);
    P(C, 0, 0, L, 0.08, d); P(C, 0, h, L + 0.04, 0.04, d + 0.04); for (const e of [-L / 2, L / 2]) P(C, e, 0, 0.04, h, d);
    for (let k = 1; k < Math.round(L / 0.9); k++) P(C, -L / 2 + L * k / Math.round(L / 0.9), 0.08, 0.03, h - 0.08, d);
    for (let r = 0; r < rows; r++) { const y = 0.1 + r * (h - 0.14) / rows; P(CL, 0, y, L, 0.025, d);
      let sd = (Math.abs(at * 97 + a * 31 + r * 13 + f * 7) | 0) + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let u = a + 0.04; u < b - 0.05;) { const t = 0.02 + rnd() * 0.035, hb = Math.min(0.17 + rnd() * 0.1, (h - 0.14) / rows - 0.05); if (rnd() < 0.05) { u += 0.12; continue; }
        const c3 = BINDINGS[(rnd() * BINDINGS.length) | 0].map(v => Math.min(255, v * bright + 25)); books.push(ax ? [u + t / 2, floor + y + 0.025, at + f * 0.02, t, hb, 0.2, c3, true] : [at + f * 0.02, floor + y + 0.025, u + t / 2, t, hb, 0.2, c3, false]); u += t + 0.004; } } };
  // the 1922 room's shelves: every wall, low under the front windows, to the mantel's height along the north wall
  shelves(WAL, WALL2, 'z', -xi + 0.17, -zi + 0.1, WD.z - WD.w / 2 - 0.12, 1, 2.2, 7); shelves(WAL, WALL2, 'z', -xi + 0.17, WD.z + WD.w / 2 + 0.12, zi - 0.1, 1, 2.2, 7);
  shelves(WAL, WALL2, 'x', -zi + 0.17, -xi + 0.1, -0.95, 1, 1.42, 4); shelves(WAL, WALL2, 'x', -zi + 0.17, 0.95, xi - 0.1, 1, 1.42, 4);
  shelves(WAL, WALL2, 'z', xi - 0.17, -zi + 0.45, -VZ - 0.1, -1, 0.95, 3); shelves(WAL, WALL2, 'z', xi - 0.17, VZ + 0.1, zi - 0.45, -1, 0.95, 3);
  shelves(WAL, WALL2, 'x', zi - 0.17, -xi + 0.1, SD.x - SD.w / 2 - 0.12, -1, 2.2, 7); shelves(WAL, WALL2, 'x', zi - 0.17, SD.x + SD.w / 2 + 0.12, xi - 0.45, -1, 2.2, 7);
  // the fireplace: plain brick, the black gas insert, a hearth; the sea painting over it; little framed pictures along the mantel; lamps
  { const BR = tex(64, 64, (c, w, h) => { c.fillStyle = '#9a4a3a'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { c.fillStyle = 'rgba(200,190,170,0.6)'; c.fillRect(0, y, w, 1); const o = (y / 8) % 2 ? 8 : 0; for (let x = o; x < w; x += 16) c.fillRect(x, y, 1, 8); } });
    BR.repeat.set(1.7 / 0.5, 1.4 / 0.5); const fz = -zi + 0.08; put(lit(BR, [110, 60, 50]), 0, floor, fz, 1.7, 1.42, 0.16);
    put(DARK, 0, floor + 0.1, fz + 0.09, 0.78, 0.62, 0.02); put(mat([220, 130, 50], 0.9), 0, floor + 0.14, fz + 0.095, 0.5, 0.1, 0.01); put(mat([60, 56, 54], 0.3), 0, floor, fz + 0.4, 1.8, 0.03, 0.55);
    put(WALL2, 0, floor + 1.42, fz + 0.02, 1.9, 0.05, 0.3);   // (the mantel: the shelves' top run on through)
    const sea = tex(120, 96, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a5a8a'); gr.addColorStop(1, '#5a7aa8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(220,230,240,0.35)'; for (let k = 0; k < 40; k++) c.fillRect((k * 37) % w, (k * 23) % h, 8, 1);
      c.fillStyle = '#6a6460'; c.beginPath(); c.moveTo(26, 66); c.lineTo(40, 44); c.lineTo(84, 40); c.lineTo(96, 64); c.closePath(); c.fill(); c.fillStyle = '#8a8480'; c.fillRect(40, 46, 40, 6); });
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.76), lit(sea)); pm.position.set(0, floor + 2.12, -zi + 0.012); g.add(pm);
    for (const x of [-1.35, -0.75, 0.75, 1.35, 2.1, -2.1]) { put(DARK, x, floor + 1.47, -zi + 0.2, 0.17, 0.17, 0.02); put(WHITE, x, floor + 1.5, -zi + 0.212, 0.11, 0.11, 0.005); }
    const lamp = (x, y, z, h) => { put(mat([150, 130, 80], 0.4), x, y, z, 0.06, h, 0.06); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.24, 14, 1, true), new THREE.MeshBasicMaterial({ color: col([250, 232, 190]), side: THREE.DoubleSide })); s.position.set(x, y + h + 0.08, z); g.add(s); };
    lamp(-2.0, floor + 1.46, -zi + 0.2, 0.42); lamp(2.9, floor, -zi + 0.7, 1.45);
    put(mat([236, 236, 232], 0.45), -xi + 0.12, floor + 2.3, -3.6, 0.22, 0.3, 0.9); }   // (the heat pump, high on the west wall)
  // by the fire: the low table, its flowers; the settee; the red armchair; the two tan tub chairs
  { put(mat([60, 36, 24], 0.3), 0.0, floor, -3.15, 0.9, 0.42, 0.55); const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.22, 10), mat([80, 40, 130], 0.4)); vase.position.set(0, floor + 0.53, -3.15); g.add(vase);
    for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat([240, 230, 170], 0.5)); f.position.set(Math.cos(k) * 0.08, floor + 0.7 + (k % 3) * 0.03, -3.15 + Math.sin(k) * 0.08); g.add(f); }
    blk(-0.45, 0.45, -3.45, -2.85);
    const seat = (x, z, a, w, Cm, legs, back = 0.85) => { const C = new THREE.Group(); C.position.set(x, floor, z); C.rotation.y = a; g.add(C); const B = (M, ww, hh, dd, px, py, pz) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, dd), M); k.position.set(px, py, pz); C.add(k); };
      B(Cm, w, 0.2, 0.75, 0, 0.42, 0); B(Cm, w, back - 0.3, 0.16, 0, 0.3 + (back - 0.3) / 2 + 0.2, -0.3); for (const s of [-1, 1]) B(Cm, 0.14, 0.26, 0.72, s * (w / 2 - 0.07), 0.6, 0); for (const [px, pz] of [[w / 2 - 0.08, 0.3], [-w / 2 + 0.08, 0.3], [w / 2 - 0.08, -0.3], [-w / 2 + 0.08, -0.3]]) B(legs, 0.05, 0.32, 0.05, px, 0.16, pz); };
    seat(-1.55, -3.2, Math.PI / 2, 1.5, mat([226, 218, 198], 0.42), DARK); blk(-1.95, -1.15, -4.0, -2.4);
    const DIA = tex(64, 64, (c, w, h) => { c.fillStyle = '#8a1e22'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(230,200,190,0.6)'; c.lineWidth = 1; for (let k = -64; k < 128; k += 16) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 64, 64); c.stroke(); c.beginPath(); c.moveTo(k + 64, 0); c.lineTo(k, 64); c.stroke(); } });
    seat(0.0, -2.05, Math.PI, 0.72, lit(DIA, [110, 40, 40]), mat([170, 130, 80], 0.35), 0.9); blk(-0.4, 0.4, -2.45, -1.65);
    const TAN = mat([206, 150, 90], 0.38), tub = (x, z, a) => { const C = new THREE.Group(); C.position.set(x, floor, z); C.rotation.y = a; g.add(C);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.33, 0.45, 20, 1, true, Math.PI * 0.5, Math.PI * 1.25), new THREE.MeshLambertMaterial({ color: col([206, 150, 90]), emissive: col([206, 150, 90]).multiplyScalar(0.38), side: THREE.DoubleSide })); sh.position.y = 0.67; sh.rotation.y = Math.PI * 0.125; C.add(sh);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 20), TAN); st.position.y = 0.42; C.add(st); for (const [px, pz] of [[0.22, 0.22], [-0.22, 0.22], [0.22, -0.22], [-0.22, -0.22]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.04), mat([170, 130, 80], 0.35)); l.position.set(px, 0.18, pz); C.add(l); } };
    tub(1.25, -3.55, -Math.PI * 0.4); tub(1.55, -2.55, -Math.PI * 0.6); blk(0.85, 1.95, -3.95, -2.15);
    // the revolving case of new books, books stood face out along its top
    shelves(WAL, WALL2, 'x', -1.05, -2.85, -2.15, -1, 1.45, 5); shelves(WAL, WALL2, 'x', -1.45, -2.85, -2.15, 1, 1.45, 5); blk(-2.9, -2.1, -1.5, -1.0);
    for (const [u, c] of [[-2.7, [190, 170, 110]], [-2.45, [60, 70, 50]], [-2.2, [150, 60, 40]]]) { const k = put(mat(c, 0.45), u, floor + 1.5, -1.25, 0.2, 0.28, 0.02); k.rotation.x = -0.15; }
    // the two oak desks to the south, Windsor chairs at them
    const OAK = mat([176, 124, 66], 0.34), desk = (x, z) => { put(OAK, x, floor + 0.72, z, 1.3, 0.05, 0.75); for (const [a, b] of [[0.6, 0.33], [-0.6, 0.33], [0.6, -0.33], [-0.6, -0.33]]) put(OAK, x + a, floor, z + b, 0.07, 0.72, 0.07); put(OAK, x + 0.4, floor + 0.5, z, 0.45, 0.22, 0.7); blk(x - 0.7, x + 0.7, z - 0.8, z + 0.8); };
    const windsor = (x, z, a) => { const C = new THREE.Group(); C.position.set(x, floor, z); C.rotation.y = a; g.add(C); const M = mat([60, 40, 28], 0.3), B = (w, h, d, px, py, pz) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); k.position.set(px, py, pz); C.add(k); };
      B(0.44, 0.04, 0.4, 0, 0.45, 0); for (const [px, pz] of [[0.18, 0.16], [-0.18, 0.16], [0.18, -0.16], [-0.18, -0.16]]) B(0.03, 0.45, 0.03, px, 0.225, pz); for (let k = -3; k <= 3; k++) B(0.015, 0.45, 0.015, k * 0.06, 0.7, -0.18); B(0.48, 0.04, 0.05, 0, 0.93, -0.18); };
    desk(2.3, 2.9); windsor(2.3, 2.25, 0); windsor(2.3, 3.55, Math.PI); desk(-2.0, 1.0); windsor(-2.0, 0.35, 0); windsor(-2.0, 1.65, Math.PI); }
  // the vestibule: narrow unpainted boards, a flat top; its French door (fifteen lights) stood open against its west face
  { const VM = (l, h) => pineM(l, h), VH = 2.55;
    wall(VM, 'x', -VZ, VX, xi, VH); wall(VM, 'x', VZ, VX, xi, VH); wall(VM, 'z', VX, -VZ, VZ, VH, [[-FD / 2, FD / 2, 0, 2.2]]);
    put(PINE, (VX + xi) / 2, floor + VH, 0, xi - VX + 0.1, 0.06, 2 * VZ + 0.1);
    put(mat([180, 140, 90], 0.35), VX - 0.06, floor, FD / 2 + FD / 2 + 0.03, 0.05, 2.2, FD); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) put(mat([60, 74, 82], 0.5), VX - 0.09, floor + 0.15 + r * 0.4, FD / 2 + 0.17 + c * 0.28, 0.01, 0.34, 0.22);
    put(mat([96, 90, 84], 0.3), (VX + xi) / 2, floor + 0.004, 0, xi - VX - 0.2, 0.01, 0.9); }   // (the mat)
  // ── the addition's front room: cream walls, pine baseboards, a pine-plank ceiling round a white panel, the grey-green carpet
  { const casesCut = cuts('z+', 'r');
    wall(CREAM, 'z', RX0 - 0.05, RZ0 - 0.1, RZ1 + 0.1, RH); wall(CREAM, 'x', RZ0 - 0.05, RX0 - 0.1, RX1 + 0.1, RH, [[-8.6, -7.7, 0, 2.05]]); wall(CREAM, 'x', RZ1 + 0.05, RX0 - 0.1, RX1 + 0.1, RH, casesCut);
    wall(CREAM, 'z', RX1 + 0.05, RZ0 - 0.1, RZ1 + 0.1, RH, [[WD.z - WD.w / 2, WD.z + WD.w / 2, 0, WD.h]]);
    put(mat([150, 120, 80], 0.3), -8.15, floor, RZ0 + 0.03, 0.85, 2.0, 0.04);   // (a shut door: the office)
    for (const [x0, x1, z, a] of [[RX0, RX1, RZ0 + 0.06, 'x'], [RX0, RX1, RZ1 - 0.06, 'x']]) put(PINE, (x0 + x1) / 2, floor, z, x1 - x0, 0.1, 0.03); void 0;
    const GG = carpet(); GG.repeat.set(4, 4); const cp = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, RZ1 - RZ0), mat([150, 160, 146], 0.4, { map: GG })); cp.rotation.x = -Math.PI / 2; cp.position.set((RX0 + RX1) / 2, floor + 0.003, (RZ0 + RZ1) / 2); g.add(cp);
    const pl = pineB.clone(); pl.needsUpdate = true; pl.repeat.set((RX1 - RX0) / 0.36, (RZ1 - RZ0) / 0.36); const cl = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, RZ1 - RZ0), lit(pl, [150, 120, 90])); cl.rotation.x = Math.PI / 2; cl.position.set((RX0 + RX1) / 2, floor + RH, (RZ0 + RZ1) / 2); g.add(cl);
    const cx = (RX0 + RX1) / 2, cz = (RZ0 + RZ1) / 2; put(WHITE, cx, floor + RH - 0.02, cz, 2.6, 0.01, 2.8); for (const s of [-1, 1]) { put(PINE, cx + s * 1.35, floor + RH - 0.16, cz, 0.1, 0.16, 3.0); put(PINE, cx, floor + RH - 0.16, cz + s * 1.45, 2.8, 0.16, 0.1); }
    put(DARK, cx, floor + RH - 0.6, cz, 0.02, 0.6, 0.02); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: col([255, 244, 220]) })); b.position.set(cx, floor + RH - 0.62, cz); g.add(b); }
    // its shelves: low along the west wall, a tall case in the south-west corner, low under the casements, low on the north wall under the television
    shelves(PINE, PINEL, 'z', RX0 + 0.17, RZ0 + 0.1, 3.3, 1, 1.3, 4, 1.05); shelves(PINE, PINEL, 'z', RX0 + 0.17, 3.4, RZ1 - 0.1, 1, 2.0, 6, 1.05);
    shelves(PINE, PINEL, 'x', RZ1 - 0.17, RX0 + 0.5, -8.0, -1, 1.1, 3, 1.05); shelves(PINE, PINEL, 'x', RZ1 - 0.17, -5.0, RX1 - 0.1, -1, 1.1, 3, 1.05);
    shelves(PINE, PINEL, 'x', RZ0 + 0.17, -7.4, RX1 - 0.3, 1, 1.3, 4, 1.05);
    put(mat([20, 22, 26], 0.2), -5.9, floor + 1.55, RZ0 + 0.03, 1.5, 0.85, 0.05); put(mat([36, 40, 48], 0.5), -5.9, floor + 1.6, RZ0 + 0.06, 1.42, 0.77, 0.005);   // (the television)
    put(mat([200, 30, 30], 0.4), RX1 - 0.25, floor + 0.3, RZ0 + 0.07, 0.12, 0.45, 0.12);   // (the extinguisher)
    put(mat([236, 236, 232], 0.45), RX0 + 0.12, floor + 2.0, 0.8, 0.22, 0.3, 0.9);           // (the heat pump)
    // the card catalogue (oak, its little drawers), on its stand between the casements
    { const OK2 = mat([156, 106, 62], 0.34); put(OK2, -7.35, floor, RZ1 - 0.3, 0.9, 0.48, 0.42); put(OK2, -7.35, floor + 0.5, RZ1 - 0.3, 0.95, 0.62, 0.46);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) put(mat([200, 170, 110], 0.4), -7.65 + c * 0.3, floor + 0.56 + r * 0.2, RZ1 - 0.53, 0.05, 0.02, 0.01); blk(-7.85, -6.85, RZ1 - 0.55, RZ1); }
    // the black loveseat, its back to the way in
    { const C = new THREE.Group(); C.position.set(-7.2, floor, 1.6); C.rotation.y = -Math.PI / 2; g.add(C); const LM = mat([26, 26, 28], 0.25), B = (w, h, d, px, py, pz) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), LM); k.position.set(px, py, pz); C.add(k); };
      B(1.45, 0.22, 0.8, 0, 0.42, 0); B(1.45, 0.55, 0.2, 0, 0.72, -0.32); for (const s of [-1, 1]) B(0.16, 0.3, 0.8, s * 0.74, 0.58, 0); blk(-7.65, -6.75, 0.8, 2.4); } }
  // ── the entry between the 1922 room and the children's wing: cream walls, its glass door to the east
  { wall(CREAM, 'z', CX + 0.05, CZ0, CZ1, CH, [[EDZ - 0.5, EDZ + 0.5, 0, 2.2]]); wall(CREAM, 'z', -CX - 0.05, CZ0, CZ1, CH);
    put(WHITE, 0, floor + CH, (CZ0 + CZ1) / 2, 2 * CX + 0.1, 0.05, CZ1 - CZ0); put(mat([110, 114, 106], 0.3), 0, floor + 0.003, (CZ0 + CZ1) / 2 - 0.15, 2 * CX, 0.01, CZ1 - CZ0 - 0.3);
    put(WHITE, CX + 0.02, floor + 2.2, EDZ, 0.12, 0.1, 1.1); for (const k of [-1, 1]) put(WHITE, CX + 0.02, floor, EDZ + k * 0.52, 0.12, 2.2, 0.06);
    put(mat([96, 90, 84], 0.3), CX - 0.5, floor + 0.006, EDZ, 0.9, 0.01, 1.0);
    // the brick block's south wall, seen from here: brick, the way through
    const BR2 = mat([150, 74, 58], 0.35); wall(BR2, 'x', D / 2 + 0.02, -CX, CX, CH, [[SD.x - SD.w / 2, SD.x + SD.w / 2, 0, SD.h]]); }
  // ── the children's wing: white walls up into the gable, its ceiling the roof's two slopes
  { const KW = mat([244, 242, 234], 0.45);
    wall(KW, 'x', KZ0 - 0.05, KX0 - 0.1, KX1 + 0.1, KH, [[-KO, KO, 0, 2.3]]); wall(KW, 'x', KZ1 + 0.05, KX0 - 0.1, KX1 + 0.1, KH, cuts('z+', 'k'));
    // the two gable ends: the west plain; the east with the round window (its hole) in it
    const gable = (x, hole) => { const s = new THREE.Shape(); const zz = z => -z; s.moveTo(zz(KZ0 - 0.1), 0); s.lineTo(zz(KZ1 + 0.1), 0); s.lineTo(zz(KZ1 + 0.1), KH); s.lineTo(zz(KZC), KR); s.lineTo(zz(KZ0 - 0.1), KH); s.lineTo(zz(KZ0 - 0.1), 0);
      if (hole) { const h = new THREE.Path(); h.absarc(zz(KZC), 2.2, 0.86, 0, Math.PI * 2, true); s.holes.push(h); }
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); geo.rotateY(Math.PI / 2); const m = new THREE.Mesh(geo, KW); m.position.set(x, floor, 0); g.add(m); };
    gable(KX1, true); gable(KX0 - 0.1, false);
    const sl = Math.hypot(KR - KH, KZC - KZ0); for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(KX1 - KX0 + 0.2, 0.04, sl + 0.05), KW); k.position.set((KX0 + KX1) / 2, floor + (KH + KR) / 2, KZC + s * (KZC - KZ0) / 2); k.rotation.x = s * Math.atan2(KR - KH, KZC - KZ0); g.add(k); }
    const GG = carpet(); GG.repeat.set(6, 4); const cp = new THREE.Mesh(new THREE.PlaneGeometry(KX1 - KX0, KZ1 - KZ0 + 0.2), mat([146, 158, 150], 0.4, { map: GG })); cp.rotation.x = -Math.PI / 2; cp.position.set((KX0 + KX1) / 2, floor + 0.003, KZC - 0.1); g.add(cp);
    for (const x of [-4.5, -1.0]) { put(DARK, x, floor + 3.9, KZC, 0.02, KR - 4.2, 0.02); const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: col([255, 246, 226]) })); b.position.set(x, floor + 3.9, KZC); b.rotation.x = Math.PI; g.add(b); }
    // the round window: pine casing; its top half coloured glass, rings out from a sun at the sill (the view out through its bottom half)
    { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.06, 8, 40), PINE); ring.rotation.y = Math.PI / 2; ring.position.set(KX1 - 0.02, floor + 2.2, KZC); g.add(ring);
      const sg = tex(256, 256, (c, w, h0) => { const cx = w / 2, cy = h0 / 2, h = h0 / 2; c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, w, h0); const cols = ['#f4f0d0', '#e8f080', '#a0e070', '#60c0e0', '#5070e0', '#9050d0', '#e070b0', '#f4a0a0', '#f8d8d0'];
        for (let k = cols.length - 1; k >= 0; k--) { c.fillStyle = cols[k]; c.beginPath(); c.arc(cx, cy, (k + 1) * h / cols.length, Math.PI, 0); c.fill(); }
        c.strokeStyle = '#f4f4f0'; c.lineWidth = 3; for (let k = 0; k <= 12; k++) { const a = Math.PI + Math.PI * k / 12; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * h, cy + Math.sin(a) * h); c.stroke(); }
        for (const r of [0.35, 0.7]) { c.beginPath(); c.arc(cx, cy, r * h, Math.PI, 0); c.stroke(); } });
      const sm = new THREE.Mesh(new THREE.CircleGeometry(0.86, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ map: sg, side: THREE.DoubleSide })); sm.rotation.y = -Math.PI / 2; sm.position.set(KX1 + 0.04, floor + 2.2, KZC); g.add(sm);
      put(PINE, KX1 - 0.01, floor + 2.18, KZC, 0.05, 0.04, 1.7); for (const u of [-0.43, 0, 0.43]) put(PINE, KX1 - 0.01, floor + 1.4, KZC + u, 0.04, 0.8, 0.03);
      wins.push({ x: KX1 - 0.01, z: KZC, nx: -1, nz: 0, half: 0.8, y0: floor + 1.4, y1: floor + 3.0, stand: { u: KX1 - 2.4, v: KZC } }); }
    // pine cases along the north wall and in the north-east corner; low along the south; the rolling double-sided ones
    shelves(PINE, PINEL, 'x', KZ0 + 0.17, KX0 + 0.2, -KO - 0.2, 1, 1.9, 6, 1.1); shelves(PINE, PINEL, 'z', KX1 - 0.17, KZ0 + 0.15, KZ0 + 1.2, -1, 1.9, 6, 1.1);
    shelves(PINE, PINEL, 'x', KZ1 - 0.17, KX0 + 0.3, -1.0, -1, 1.2, 4, 1.1); shelves(PINE, PINEL, 'z', KX1 - 0.17, KZ1 - 1.2, KZ1 - 0.15, -1, 1.3, 4, 1.1);
    shelves(PINE, PINEL, 'z', 1.05, 9.0, 11.1, -1, 1.45, 4, 1.15); shelves(PINE, PINEL, 'z', 1.4, 9.0, 11.1, 1, 1.45, 4, 1.15); blk(0.85, 1.6, 9.0, 11.1);
    for (const z of [8.55, 11.25]) { shelves(PINE, PINEL, 'x', z - 0.18, -3.0, -1.4, -1, 1.45, 4, 1.15); shelves(PINE, PINEL, 'x', z + 0.18, -3.0, -1.4, 1, 1.45, 4, 1.15); blk(-3.0, -1.4, z - 0.35, z + 0.35); }
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), mat([120, 160, 200], 0.4)); gl.position.set(1.22, floor + 1.72, 9.4); g.add(gl);
    { const duck = new THREE.Group(); duck.position.set(-2.2, floor + 1.5, 11.25); g.add(duck); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), mat([220, 216, 206], 0.4)); b.scale.set(1.6, 0.8, 0.8); b.position.y = 0.14; duck.add(b); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mat([60, 60, 64], 0.4)); hd.position.set(0.22, 0.32, 0); duck.add(hd); }
    // the braided rug, rings of colour; the blue floor chair on it; the red bean bag; the star; the C picture; the flag
    { const br = tex(256, 160, (c, w, h) => { const cols = ['#d04060', '#40a0d0', '#e0c040', '#8050b0', '#50b070', '#e07040', '#f0f0e0']; for (let k = 0; k < 18; k++) { c.fillStyle = cols[k % cols.length]; c.beginPath(); c.ellipse(w / 2, h / 2, w / 2 * (1 - k / 18), h / 2 * (1 - k / 18), 0, 0, 7); c.fill(); } });
      const rg = new THREE.Mesh(new THREE.CircleGeometry(1, 40), lit(br, [140, 130, 130])); rg.scale.set(1.25, 0.95, 1); rg.rotation.x = -Math.PI / 2; rg.position.set(-0.3, floor + 0.008, KZC); g.add(rg);
      const fc = new THREE.Group(); fc.position.set(-0.1, floor, KZC + 0.3); fc.rotation.y = -0.8; g.add(fc); const BLU = mat([90, 200, 236], 0.45); const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.45), BLU); s1.position.y = 0.05; fc.add(s1); const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.08), BLU); s2.position.set(0, 0.25, -0.22); s2.rotation.x = -0.35; fc.add(s2);
      const bb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 10), mat([216, 30, 36], 0.4)); bb.scale.set(1.2, 0.4, 1.0); bb.position.set(1.75, floor + 0.15, 8.0); g.add(bb); blk(1.3, 2.2, 7.55, 8.45);
      const st = new THREE.Shape(); for (let k = 0; k <= 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.26 : 0.62; (k ? st.lineTo : st.moveTo).call(st, Math.cos(a) * r, Math.sin(a) * r); }
      const stex = tex(64, 64, (c, w, h) => { for (let k = 0; k < 60; k++) { c.fillStyle = ['#40b0c0', '#e04050', '#f0c040', '#5070d0', '#60c080'][k % 5]; c.fillRect((k * 13) % w, (k * 29) % h, 14, 12); } });
      const sm = new THREE.Mesh(new THREE.ShapeGeometry(st), new THREE.MeshBasicMaterial({ map: stex })); const uv = sm.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + 0.5, uv.getY(i) + 0.5);
      sm.rotation.y = -Math.PI / 2; sm.rotation.x = 0.2; sm.position.set(KX1 - 0.03, floor + 2.6, KZ0 + 0.85); g.add(sm);
      const cpic = tex(64, 80, (c, w, h) => { c.fillStyle = '#2a50a0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#40b040'; c.lineWidth = 12; c.beginPath(); c.arc(34, 40, 22, Math.PI * 0.3, Math.PI * 1.7); c.stroke(); c.fillStyle = '#f0e060'; c.fillRect(26, 14, 4, 4); });
      const cm = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.52), lit(cpic)); cm.rotation.y = -Math.PI / 2; cm.position.set(KX1 - 0.012, floor + 2.0, KZC + 1.45); g.add(cm);
      put(mat([110, 80, 50], 0.3), KX1 - 0.4, floor, KZ1 - 1.45, 0.03, 2.1, 0.03); const fl2 = tex(48, 32, (c, w, h) => { for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#f4f4f4' : '#b02030'; c.fillRect(0, k * h / 7, w, h / 7 + 1); } c.fillStyle = '#203070'; c.fillRect(0, 0, w * 0.45, h * 0.55); });
      const fm = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.55), new THREE.MeshLambertMaterial({ map: fl2, side: THREE.DoubleSide })); fm.position.set(KX1 - 0.4, floor + 1.75, KZ1 - 1.62); fm.rotation.y = Math.PI / 2; fm.rotation.z = 0.08; g.add(fm); } }
  if (books.length) { const unit = new THREE.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0); const I = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: col([60, 54, 46]) }), books.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    books.forEach(([x, y, z, t, h, d, c, alongX], i) => { I.setMatrixAt(i, m4.compose(p.set(x, y, z), q, alongX ? sc.set(t, h, d) : sc.set(d, h, t))); I.setColorAt(i, col(c)); }); g.add(I); }
  // where you can stand: the 1922 room (less the vestibule's box), the vestibule, the addition's room, the entry, the wing, the ways between
  const M = 0.38, area = (x, z) => {
    if (Math.abs(x) <= xi - M && Math.abs(z) <= zi - M && !(x > VX - M && Math.abs(z) < VZ + M)) return true;
    if (x > VX + M - 0.2 && x < xi - 0.15 && Math.abs(z) < VZ - M) return true;                                   // (the vestibule, to the door)
    if (Math.abs(z) < FD / 2 - 0.15 && x > VX - M - 0.05 && x < VX + M + 0.05) return true;                       // (its French door)
    if (x >= RX0 + M && x <= RX1 - M && z >= RZ0 + M && z <= RZ1 - M) return true;                                  // (the addition's room)
    if (Math.abs(z - WD.z) < WD.w / 2 - 0.2 && x > RX1 - M - 0.05 && x < -xi + M + 0.05) return true;               // (the way to it)
    if (Math.abs(x - SD.x) < SD.w / 2 - 0.2 && z > zi - M - 0.05 && z < CZ0 + M + 0.05) return true;                // (the way south, to the entry)
    if (Math.abs(x) <= CX - M && z >= CZ0 + M - 0.1 && z <= CZ1 + 0.2) return true;                                 // (the entry)
    if (x > CX - M && x < CX + 0.1 && Math.abs(z - EDZ) < 0.3) return true;                                         // (its glass door)
    if (Math.abs(x) < KO - 0.2 && z > CZ1 - 0.5 && z < KZ0 + M + 0.1) return true;                                  // (into the wing)
    return x >= KX0 + M && x <= KX1 - M && z >= KZ0 + M && z <= KZ1 - M; };
  return { group: g, room: { x0: RX0 + 0.3, x1: xi - 0.3, z0: -zi + 0.3, z1: KZ1 - 0.3 }, area, blocks, floor, wins, ceil: floor + HS + RISE };
}

// (v1298) Northeast Harbor Library, inside, from the user's own photographs (2026-12-19): the Rosengarten Reading Room in
// the round east end, and the stacks hall west of it, open up to the teen floor. Frame as buildLibroom's: x+ the front
// (Joy Road), z- the round end. The room: the half round (centre AX, AZ, radius AR, the lidar's) and the straight run
// back to its cross wall at PZ; on that wall the fireplace, its pine chimney breast up to the beams and the painted
// bird's-eye map of the island over the mantel, the magazines on its right round the corner under Carroll Tyson's
// birds, the glazed doorway on its left and the tall clock in the corner; round the curve tall sash windows over a
// window seat of old books, a Tyson plate between each two; leather sectional, the long table, rockers by the mosaic
// table, a coffered pine ceiling, a three-bowl light. The stacks: oak cases, white posts on oak bases, the chess table
// by the windows, the curved front desk, the yellow chairs; the stair up and the teen floor's railing round its opening
export function buildNEH({ W = 13.3, D = 19.1, floor = 0.45, ceil = 3.85, door = { at: 7.55, w: 1.8 } }) {
  const g = new THREE.Group(), blocks = [], books = [], wins = [], T = 0.35, xi = W / 2 - T, zi = D / 2 - T;
  const put = (m, x, y, z, w, h, d, parent = g) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); parent.add(k); return k; };
  const tex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const lit = (t, glow = [150, 146, 140]) => new THREE.MeshLambertMaterial({ map: t, emissive: col(glow), emissiveMap: t });
  const blk = (x0, x1, z0, z1) => blocks.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);
  // ── the plan
  const AX = -1.24, AZ = -11.55, AR = 5.1, XL = AX - AR, XR = AX + AR, PZ = -8.4, H = ceil - floor;   // the reading room: the round end, its straight sides, its cross wall
  const SZ0 = PZ + 0.2, SX0 = -xi, SX1 = xi, SZ1 = zi, SH = 3.0, UP = 3.3, UH = 5.95;   // (UH under the lidar's upper roof block, terrain3d's, which shows inside)                  // the stacks: from the cross wall to the west end; their ceiling; the teen floor's level, its ceiling
  const OP = { x0: -0.3, x1: 3.2, z0: 0.6, z1: 3.9 }, ST = { x0: -6.0, x1: 0.45, z0: PZ + 0.2, z1: PZ + 1.4 }; // the opening up to the teen floor; (v1299, the user) the stair, starting up along the wall behind the fireplace, rising west
  const DW = { x0: 0.85, x1: 2.35, h: 2.2, t: 2.85 };                                                  // the glazed doorway from the reading room into the stacks, its transom
  const SAGE = mat([196, 212, 198], 0.42), CREAM = mat([238, 234, 222], 0.45), PINE = mat([204, 152, 92], 0.34), PINEL = mat([220, 172, 112], 0.34), OAK = mat([206, 164, 110], 0.34), OAKL = mat([222, 186, 134], 0.34),
    WHITE = mat([244, 242, 236], 0.5), DARK = mat([28, 28, 30], 0.3), WALN = mat([74, 46, 30], 0.3), LEATH = mat([132, 74, 40], 0.34), LEATHD = mat([92, 52, 30], 0.32), GREEN = mat([62, 96, 92], 0.36), BOWL = new THREE.MeshBasicMaterial({ color: col([255, 240, 214]) });
  // books on shelves: one InstancedMesh at the end
  const shelves = (C, CL, along, at, a, b, f, h, rows, bright = 1.1, mags = false, y0 = 0) => { const L = b - a, m = (a + b) / 2, d = 0.32, ax = along === 'x';
    const P = (M, u, y, uu, hh, dd) => ax ? put(M, m + u, floor + y0 + y, at, uu, hh, dd) : put(M, at, floor + y0 + y, m + u, dd, hh, uu);
    P(C, 0, 0, L, 0.08, d); P(C, 0, h, L + 0.04, 0.04, d + 0.04); for (const e of [-L / 2, L / 2]) P(C, e, 0, 0.04, h, d);
    for (let k = 1; k < Math.round(L / 0.9); k++) P(C, -L / 2 + L * k / Math.round(L / 0.9), 0.08, 0.03, h - 0.08, d);
    for (let r = 0; r < rows; r++) { const y = y0 + 0.1 + r * (h - 0.14) / rows; P(CL, 0, y - y0, L, 0.025, d);
      let sd = (Math.abs(at * 97 + a * 31 + r * 13 + f * 7) | 0) + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      if (mags) { for (let u = a + 0.06; u < b - 0.28; u += 0.3) { const c3 = [[200, 60, 50], [40, 110, 170], [230, 190, 60], [70, 140, 80], [230, 230, 220], [150, 60, 130], [30, 40, 60]][(rnd() * 7) | 0];
          books.push(ax ? [u + 0.12, floor + y + 0.03, at + f * 0.1, 0.22, 0.27, 0.015, c3, true] : [at + f * 0.1, floor + y + 0.03, u + 0.12, 0.22, 0.27, 0.015, c3, false]); } continue; }
      for (let u = a + 0.04; u < b - 0.05;) { const t = 0.02 + rnd() * 0.035, hb = Math.min(0.17 + rnd() * 0.1, (h - 0.14) / rows - 0.05); if (rnd() < 0.05) { u += 0.12; continue; }
        const c3 = BINDINGS[(rnd() * BINDINGS.length) | 0].map(v => Math.min(255, v * bright + 25)); books.push(ax ? [u + t / 2, floor + y + 0.025, at + f * 0.02, t, hb, 0.2, c3, true] : [at + f * 0.02, floor + y + 0.025, u + t / 2, t, hb, 0.2, c3, false]); u += t + 0.004; } } };
  // a framed print on a wall at (x, z) facing (nx, nz): a Tyson plate (k) or, for the stacks, a landscape
  const PRINTS = [...TYSON, (c, w, h) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3a3a'; c.beginPath(); c.ellipse(120, 150, 40, 20, -0.5, 0, 7); c.fill(); c.beginPath(); c.moveTo(90, 160); c.lineTo(40, 120); c.lineTo(60, 170); c.fill(); c.fillStyle = '#c03030'; c.beginPath(); c.arc(150, 125, 8, 0, 7); c.fill(); c.strokeStyle = '#6a5a40'; c.lineWidth = 6; c.beginPath(); c.moveTo(120, 320); c.lineTo(126, 160); c.stroke(); },
    (c, w, h) => { c.fillStyle = '#f0ece2'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a4a50'; for (const [x, y] of [[90, 90], [150, 170], [100, 240]]) { c.beginPath(); c.ellipse(x, y, 26, 12, 0.3, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + 20, y - 4); c.lineTo(x + 40, y - 14); c.lineTo(x + 26, y + 2); c.fill(); } c.strokeStyle = '#7a6a50'; c.lineWidth = 4; c.beginPath(); c.moveTo(110, 320); c.lineTo(120, 60); c.stroke(); }];
  let pk = 0; const printAt = (x, y0, z, nx, nz, fw = 0.5, fh = 0.66, k = pk++) => { const y = floor + y0, t = tex(240, 320, PRINTS[k % PRINTS.length]), a = Math.atan2(nx, nz);
    const fr = put(mat([40, 30, 24], 0.3), x, y - 0.04, z, fw + 0.12, fh + 0.12, 0.03); fr.rotation.y = a;
    const mt = put(mat([240, 236, 226], 0.45), x + nx * 0.016, y, z + nz * 0.016, fw + 0.06, fh + 0.04, 0.005); mt.rotation.y = a;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(fw - 0.06, fh - 0.08), lit(t, [120, 116, 108])); p.position.set(x + nx * 0.021, y + fh / 2, z + nz * 0.021); p.rotation.y = a; g.add(p); };
  // a wall piece: a plane from (x0, z0) to (x1, z1) facing into the room on the left of that direction, y from y0 to y1, with holes [u0, u1, v0, v1]
  const wallSeg = (M, x0, z0, x1, z1, y0, y1, holes = []) => { const L = Math.hypot(x1 - x0, z1 - z0), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.lineTo(L, y1 - y0); sh.lineTo(0, y1 - y0); sh.lineTo(0, 0);
    for (const [u0, u1, v0, v1] of holes) { const hp = new THREE.Path(); hp.moveTo(u0, v0); hp.lineTo(u1, v0); hp.lineTo(u1, v1); hp.lineTo(u0, v1); hp.lineTo(u0, v0); sh.holes.push(hp); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), M); m.material.side = THREE.DoubleSide; m.position.set(x0, floor + y0, z0); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); g.add(m); return m; };
  // a sash window in a wall at (x, z) facing in (nx, nz): pine casing, stool, the meeting rail; the hole cut by the caller. shade: a pleated shade half down
  const SILL = 0.95, WH = 1.85, sashWin = (x, z, nx, nz, w, shade = false, y0 = SILL, h = WH) => { const G = new THREE.Group(); G.position.set(x, floor, z); G.rotation.y = Math.atan2(nx, nz); g.add(G);
    const B = (M, u, y, ww, hh, d, o = 0) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), M); k.position.set(u, y + hh / 2, o + d / 2); G.add(k); };
    for (const s of [-1, 1]) B(PINE, s * (w / 2 + 0.05), y0 - 0.02, 0.1, h + 0.12, 0.05); B(PINE, 0, y0 + h, w + 0.24, 0.12, 0.05); B(PINEL, 0, y0 - 0.06, w + 0.2, 0.05, 0.16);
    for (const s of [-1, 1]) B(PINEL, s * (w / 2 - 0.03), y0, 0.05, h, 0.04, -0.12); B(PINEL, 0, y0 + h * 0.52, w, 0.06, 0.04, -0.12); B(PINEL, 0, y0 + 0.02, w, 0.05, 0.04, -0.12); B(PINEL, 0, y0 + h - 0.06, w, 0.06, 0.04, -0.12);
    if (shade) B(mat([236, 232, 220], 0.55), 0, y0 + h * 0.5, w - 0.06, h * 0.5 - 0.06, 0.02, -0.06);
    wins.push({ x, z, nx, nz, half: w / 2, y0: floor + y0, y1: floor + y0 + h, stand: { u: x + nx * 1.0, v: z + nz * 1.0 } }); };

  // ════ the reading room
  // the floor (grey-brown carpet tiles) of the room and the stacks, in one outline; the stacks' carpet a little greyer
  const tileTex = (base, line) => tex(128, 128, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); let s3 = 7; const r = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 4000; k++) { const v = r() * 40 - 20; c.fillStyle = `rgba(${128 + v},${120 + v},${104 + v},0.35)`; c.fillRect(r() * w, r() * h, 1, 1); }
    for (let y = 0; y < h; y += 3) { c.fillStyle = 'rgba(60,54,44,0.10)'; c.fillRect(0, y, w / 2, 1); } for (let x = w / 2; x < w; x += 3) { c.fillStyle = 'rgba(60,54,44,0.10)'; c.fillRect(x, 0, 1, h / 2); } for (let x = 0; x < w / 2; x += 3) { c.fillStyle = 'rgba(60,54,44,0.10)'; c.fillRect(x, h / 2, 1, h / 2); } for (let y = 0; y < h / 2; y += 3) { c.fillStyle = 'rgba(60,54,44,0.10)'; c.fillRect(w / 2, h / 2 + y, w / 2, 1); }
    c.strokeStyle = line; c.lineWidth = 1; c.strokeRect(0.5, 0.5, w - 1, h - 1); });
  { const sh = new THREE.Shape(); sh.moveTo(XL, -PZ); sh.lineTo(XL, -AZ); for (let k = 0; k <= 32; k++) { const a = -Math.PI / 2 + Math.PI * k / 32; sh.lineTo(AX + AR * Math.sin(a), -(AZ - AR * Math.cos(a))); } sh.lineTo(XR, -PZ); sh.lineTo(XL, -PZ);
    const t = tileTex('#8a7e6a', 'rgba(70,62,50,0.4)'); const fg = new THREE.ShapeGeometry(sh, 32); fg.rotateX(-Math.PI / 2); const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.0, uv.getY(i) / 1.0);
    const f = new THREE.Mesh(fg, lit(t, [118, 110, 96])); f.position.y = floor; g.add(f);
    const cg = new THREE.ShapeGeometry(sh, 32); cg.rotateX(Math.PI / 2); cg.scale(1, 1, -1); const cm = new THREE.Mesh(cg, mat([246, 244, 236], 0.55)); cm.material.side = THREE.DoubleSide; cm.position.y = ceil; g.add(cm); }
  // its walls: the cross wall (fireplace, doorway); the straight sides, a window in each; the round end, faceted, a window and a plate by turns
  const FX0 = -3.6, FX1 = -1.3, FC = (FX0 + FX1) / 2, MAG1 = FX0, NF = 11, DA = Math.PI / NF;
  wallSeg(SAGE, XL, PZ, XR, PZ, 0, H, [[DW.x0 - XL, DW.x1 - XL, 0, DW.t]]);
  const WXR = -10.55, WXL = -10.95;   // the straight sides' windows (z)
  wallSeg(SAGE, XR, PZ, XR, AZ, 0, H, [[PZ - WXR - 0.45, PZ - WXR + 0.45, SILL, SILL + WH]]);
  wallSeg(SAGE, XL, AZ, XL, PZ, 0, H, [[WXL - AZ - 0.45, WXL - AZ + 0.45, SILL, SILL + WH]]);
  sashWin(XR - 0.01, WXR, -1, 0, 0.9); sashWin(XL + 0.01, WXL, 1, 0, 0.9, true);
  const face = k => { const a0 = -Math.PI / 2 + k * DA, a1 = a0 + DA, P = a => [AX + AR * Math.sin(a), AZ - AR * Math.cos(a)], [x0, z0] = P(a0), [x1, z1] = P(a1), am = a0 + DA / 2; return { x0, z0, x1, z1, xm: (x0 + x1) / 2, zm: (z0 + z1) / 2, nx: -Math.sin(am), nz: Math.cos(am), L: Math.hypot(x1 - x0, z1 - z0), am }; };
  for (let k = 0; k < NF; k++) { const F = face(k), wk = k % 2 === 0;   // (round from the x- side to the x+ side: windows on the even faces)
    wallSeg(SAGE, F.x1, F.z1, F.x0, F.z0, 0, H, wk ? [[F.L / 2 - 0.42, F.L / 2 + 0.42, SILL, SILL + WH]] : []);
    if (wk) sashWin(F.xm + F.nx * 0.01, F.zm + F.nz * 0.01, F.nx, F.nz, 0.84, k >= 6);   // (the shades down on the north side, as photographed)
    else printAt(F.xm + F.nx * 0.03, 1.55, F.zm + F.nz * 0.03, F.nx, F.nz, 0.52, 0.7, k); }
  // the wainscot base, pine, all round; the crown at the ceiling, pine, all round (round the curve in pieces)
  { const base = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), nx = Math.sin(-a) * 0, k1 = put(PINE, (x0 + x1) / 2, 0, (z0 + z1) / 2, L, 0.12, 0.03); k1.rotation.y = a;
      const k2 = put(PINE, (x0 + x1) / 2, H - 0.2, (z0 + z1) / 2, L, 0.2, 0.2); k2.rotation.y = a; k1.position.y = floor + 0.06; k2.position.y = floor + H - 0.1; };
    base(XL, PZ, XR, PZ); base(XR, PZ, XR, AZ); base(XL, AZ, XL, PZ); for (let k = 0; k < NF; k++) { const F = face(k); base(F.x0, F.z0, F.x1, F.z1); } }
  // the coffered ceiling: pine beams, across and along, and one across the round end's diameter; drum lights in the coffers
  { const BM = mat([206, 156, 96], 0.4), bd = 0.24, yb = floor + H - bd;
    for (const x of [-3.9, 1.45]) put(BM, x, yb, (PZ + AZ) / 2, 0.2, bd, PZ - AZ);
    put(BM, AX, yb, (PZ + AZ - AR) / 2, 0.2, bd, PZ - AZ + AR);
    for (const z of [-10.0, AZ]) put(BM, AX, yb, z, 2 * AR, bd, 0.2);
    for (const [x, z] of [[-2.6, -9.2], [0.2, -9.2], [-2.6, -10.8], [0.2, -10.8], [-4.9, -9.2], [2.7, -9.2], [AX - 2.2, -13.4], [AX + 2.2, -13.4]]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), BOWL); d.position.set(x, floor + H - 0.03, z); g.add(d); }
    // the light: a stem, three arms, three white bowls on nickel rims
    const NI = mat([150, 152, 156], 0.45), cx = AX, cz = -11.0, cy = floor + H - 0.95; put(NI, cx, cy, cz, 0.04, 0.95, 0.04); put(NI, cx, cy - 0.05, cz, 0.14, 0.1, 0.14);
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.3, ex = cx + Math.cos(a) * 0.55, ez = cz + Math.sin(a) * 0.55; const arm = put(NI, (cx + ex) / 2, cy, (cz + ez) / 2, 0.56, 0.03, 0.03); arm.rotation.y = -a;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), BOWL); b.position.set(ex, cy + 0.02, ez); g.add(b);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 6, 20), NI); rim.rotation.x = Math.PI / 2; rim.position.set(ex, cy + 0.02, ez); g.add(rim); } }
  // the window seat: low pine cases of old books under the windows, round the curve and along both straight sides' window stretch; a deep top
  const seat = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / L, nz = -(x1 - x0) / L, a = Math.atan2(nx, nz);   // (into the room: n; the group's +z)
    const G = new THREE.Group(); G.position.set((x0 + x1) / 2 + nx * 0.22, floor, (z0 + z1) / 2 + nz * 0.22); G.rotation.y = a; g.add(G);
    const B = (M, u, y, ww, hh, dd, o = 0) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, dd), M); k.position.set(u, y + hh / 2, o); G.add(k); return k; };
    B(PINE, 0, 0, L, 0.08, 0.42); B(PINEL, 0, 0.82, L + 0.03, 0.05, 0.5, 0.03); B(PINE, 0, 0.08, L, 0.74, 0.02, -0.2); for (const e of [-L / 2, L / 2]) B(PINE, e, 0, 0.03, 0.82, 0.42);
    for (let k = 1; k < Math.round(L / 0.7); k++) B(PINE, -L / 2 + L * k / Math.round(L / 0.7), 0.08, 0.025, 0.74, 0.4); B(PINEL, 0, 0.44, L, 0.025, 0.4);
    let sd = (Math.abs(x0 * 131 + z0 * 71) | 0) + 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (const y of [0.1, 0.47]) for (let u = -L / 2 + 0.05; u < L / 2 - 0.05;) { const t = 0.03 + rnd() * 0.04, hb = 0.22 + rnd() * 0.1; if (rnd() < 0.04) { u += 0.1; continue; }
      const c3 = [[110, 30, 32], [70, 22, 26], [32, 66, 44], [24, 48, 34], [60, 40, 28], [34, 30, 28], [130, 60, 30], [150, 118, 72]][(rnd() * 8) | 0].map(v => v + 20);
      const ux = nz * u, uz = -nx * u, cx2 = G.position.x + ux + nx * 0.02, cz2 = G.position.z + uz + nz * 0.02;
      books.push(Math.abs(nz) > Math.abs(nx) ? [cx2, floor + y, cz2, t, hb, 0.24, c3, true] : [cx2, floor + y, cz2, t, hb, 0.24, c3, false]); u += t + 0.004; } };
  for (let k = 0; k < NF; k++) { const F = face(k); seat(F.x1, F.z1, F.x0, F.z0); }
  seat(XR, -9.75, XR, AZ); seat(XL, AZ, XL, -10.35);
  // the cross wall: the chimney breast in pine boards up to the crown; the black surround, the firebox, logs; the mantel, its carved panel; the map over it
  { const PB = tex(64, 64, (c, w, h) => { c.fillStyle = '#c89660'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(110,70,36,0.55)'; c.fillRect(x, 0, 1, h); } for (let k = 0; k < 30; k++) { c.fillStyle = 'rgba(150,100,60,0.25)'; c.fillRect((k * 23) % w, (k * 37) % h, 2, 5); } });
    PB.repeat.set(2.3 / 0.6, H / 0.6); const fz = PZ - 0.45; put(lit(PB, [150, 112, 74]), FC, floor, PZ - 0.225, FX1 - FX0, H - 0.2, 0.45);
    put(DARK, FC, floor, fz - 0.03, 1.55, 1.2, 0.06); put(mat([12, 10, 10], 0.1), FC, floor + 0.12, fz - 0.04, 0.95, 0.72, 0.06);
    for (let k = 0; k < 4; k++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.62, 8), mat([110, 96, 84], 0.3)); lg.rotation.z = Math.PI / 2; lg.rotation.y = (k - 1.5) * 0.25; lg.position.set(FC, floor + 0.2 + (k % 2) * 0.09, fz - 0.12 - (k % 3) * 0.05); g.add(lg); }
    put(mat([70, 70, 74], 0.3), FC, floor, fz - 0.35, 1.7, 0.02, 0.6);   // (the hearth)
    put(PINE, FC, floor + 1.2, fz - 0.06, 2.3, 0.2, 0.14); put(PINEL, FC, floor + 1.4, fz - 0.12, 2.5, 0.06, 0.28);   // (the frieze and mantel shelf)
    const cvp = tex(256, 40, (c, w, h) => { c.fillStyle = '#b07a48'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a4424'; c.lineWidth = 2; for (let k = 0; k < 5; k++) { c.strokeRect(6 + k * 50, 4, 44, 32); c.beginPath(); c.ellipse(28 + k * 50, 22, 12, 7, 0.2, 0, 7); c.stroke(); } });
    const cp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.2), lit(cvp)); cp.position.set(FC + 0.25, floor + 1.56, fz - 0.2); cp.rotation.y = Math.PI; g.add(cp);
    // the bird's-eye map of the island: open sea, the islands green and brown, the hills, a pale horizon
    const map = tex(300, 200, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e8d8b8'); gr.addColorStop(0.2, '#7ab0d8'); gr.addColorStop(1, '#2a6ab0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      let s3 = 11; const r = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 26; k++) { const x = r() * w, y = 40 + r() * 150, s = (y / h) * (10 + r() * 26); c.fillStyle = ['#5a8a4a', '#7a9a5a', '#8a7a5a'][k % 3]; c.beginPath(); c.ellipse(x, y, s * 1.6, s * 0.6, r(), 0, 7); c.fill(); }
      c.fillStyle = '#6a8a50'; c.beginPath(); c.ellipse(170, 120, 70, 26, -0.1, 0, 7); c.fill(); c.fillStyle = '#8a8a6a'; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(120 + k * 15, 120); c.lineTo(128 + k * 15, 98 - (k % 3) * 6); c.lineTo(136 + k * 15, 120); c.fill(); } });
    put(mat([96, 76, 56], 0.3), FC, floor + 1.72, fz - 0.02, 1.62, 1.08, 0.04); const mp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.96), lit(map, [150, 150, 150])); mp.position.set(FC, floor + 2.26, fz - 0.045); mp.rotation.y = Math.PI; g.add(mp);
    // on the mantel: a cormorant carving, the duck decoys
    put(DARK, FC - 1.0, floor + 1.46, fz - 0.15, 0.08, 0.28, 0.08); put(DARK, FC - 1.0, floor + 1.7, fz - 0.17, 0.1, 0.07, 0.12); for (const u of [0.85, 1.05]) put(mat([90, 70, 50], 0.3), FC + u, floor + 1.46, fz - 0.15, 0.16, 0.08, 0.07);
    blk(FX0, FX1, PZ - 0.9, PZ); }
  // the magazines: pine display shelves from the chimney to the corner and round it along the straight side, Tyson's birds above
  shelves(PINE, PINEL, 'x', PZ - 0.17, XL + 0.02, MAG1 - 0.02, -1, 1.95, 6, 1.1, true); shelves(PINE, PINEL, 'z', XL + 0.17, -10.3, PZ - 0.36, 1, 1.95, 6, 1.1, true);
  blk(XL, MAG1, PZ - 0.36, PZ); blk(XL, XL + 0.36, -10.3, PZ);
  for (let k = 0; k < 3; k++) printAt(XL + 0.45 + k * 0.8, 2.28, PZ - 0.03, 0, -1, 0.48, 0.62, k); for (let k = 0; k < 3; k++) printAt(XL + 0.03, 2.28, PZ - 0.55 - k * 0.6, 1, 0, 0.44, 0.6, k + 3);
  printAt(-0.4, 1.55, PZ - 0.03, 0, -1, 0.55, 0.72, 5);   // (between the chimney and the doorway)
  // the doorway: pine casing, a transom of two lights; the EXIT sign
  { const DC = (DW.x0 + DW.x1) / 2, DWd = DW.x1 - DW.x0; for (const x of [DW.x0 - 0.05, DW.x1 + 0.05]) put(PINE, x, floor, PZ - 0.02, 0.12, DW.t + 0.1, 0.25); put(PINE, DC, floor + DW.t, PZ - 0.02, DWd + 0.24, 0.14, 0.25); put(PINE, DC, floor + DW.h, PZ - 0.02, DWd, 0.08, 0.25); put(PINE, DC, floor + DW.h, PZ - 0.02, 0.05, DW.t - DW.h, 0.06);
    const ex = tex(64, 24, (c, w, h) => { c.fillStyle = '#f4f0ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#d02020'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText('EXIT', 32, 19); });
    const es = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.13), new THREE.MeshBasicMaterial({ map: ex })); es.position.set(DC, floor + DW.t + 0.32, PZ - 0.03); es.rotation.y = Math.PI; g.add(es);
    // the newspapers on their poles in a low pine stand, by the doorway
    put(PINE, 0.15, floor, PZ - 0.45, 0.85, 0.78, 0.5); for (let k = 0; k < 6; k++) { const pl = put(mat([90, 70, 50], 0.3), 0.15, floor + 0.8, PZ - 0.3 - k * 0.06, 0.8, 0.03, 0.03); pl.rotation.x = 0.4; put(mat([226, 222, 210], 0.5), 0.15, floor + 0.55, PZ - 0.32 - k * 0.06, 0.6, 0.27, 0.01); } blk(-0.3, 0.6, PZ - 0.75, PZ); }
  // the tall clock in the corner; a low pine case on the short wall, two plates over it, a big leafy plant before it
  { const cxk = XR - 0.32, czk = PZ - 0.3; put(WALN, cxk, floor, czk, 0.5, 0.35, 0.34); put(WALN, cxk, floor + 0.35, czk, 0.36, 1.25, 0.28); put(WALN, cxk, floor + 1.6, czk, 0.48, 0.52, 0.32); put(WALN, cxk, floor + 2.12, czk, 0.42, 0.16, 0.3);
    const cf = tex(64, 64, (c, w, h) => { c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(32, 32, 28, 0, 7); c.fill(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(32, 32); c.lineTo(32, 12); c.moveTo(32, 32); c.lineTo(46, 36); c.stroke(); });
    const fc = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), lit(cf)); fc.position.set(cxk - 0.165, floor + 1.86, czk); fc.rotation.y = -Math.PI / 2; g.add(fc); blk(cxk - 0.3, XR, czk - 0.25, PZ);
    shelves(PINE, PINEL, 'z', XR - 0.17, -9.65, PZ - 0.62, -1, 0.82, 2, 0.9); blk(XR - 0.36, XR, -9.65, PZ - 0.62);
    printAt(XR - 0.03, 1.2, -9.1, -1, 0, 0.5, 0.42, 4); printAt(XR - 0.03, 1.78, -9.1, -1, 0, 0.5, 0.42, 5);
    const pot = (x, z, r = 0.22, h = 1.6, leaf = [70, 120, 96]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, 0.42, 14), mat([196, 186, 170], 0.4)); p.position.set(x, floor + 0.21, z); g.add(p);
      for (let k = 0; k < 9; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (k % 3) * 0.05, 8, 6), mat(leaf, 0.35)); lf.position.set(x + Math.cos(k * 2.4) * 0.3, floor + 0.55 + (h - 0.6) * (k / 9), z + Math.sin(k * 2.4) * 0.3); lf.scale.set(1.3, 0.5, 1.3); g.add(lf); }
      put(mat([90, 70, 40], 0.3), x, floor + 0.4, z, 0.03, h - 0.4, 0.03); blk(x - r - 0.1, x + r + 0.1, z - r - 0.1, z + r + 0.1); };
    pot(XR - 0.45, -10.95, 0.2, 1.75, [96, 140, 128]);   // (v1309: tucked in, out of the way to the stacks)
    pot(XR - 0.4, PZ - 0.75, 0.16, 1.0, [60, 110, 70]);
    pot(-5.45, -12.25, 0.26, 2.1, [100, 130, 70]);   // (the fig by the north window, its stems bare above)
    // small plants on the window seat; the little Christmas tree
    for (const k of [1, 3, 5, 9]) { const F = face(k - 1), x = F.xm + F.nx * 0.3, z = F.zm + F.nz * 0.3; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.14, 10), mat([150, 70, 50], 0.35)); p.position.set(x, floor + 0.94, z); g.add(p); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat([60, 120, 60], 0.35)); lf.position.set(x, floor + 1.1, z); lf.scale.set(1.2, 0.8, 1.2); g.add(lf); }
    { const F = face(6), x = F.x0 + F.nx * 0.3, z = F.z0 + F.nz * 0.3; const tr = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.75, 10), mat([30, 70, 50], 0.35)); tr.position.set(x, floor + 1.25, z); g.add(tr); const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: col([250, 220, 90]) })); s2.position.set(x, floor + 1.66, z); g.add(s2); } }
  // the furniture: the leather sectional (its long side facing the fire, its return by the magazines), end tables with blue-and-white jar lamps; the low table before the fire
  const sofaRun = (x, z, len, a) => { const G = new THREE.Group(); G.position.set(x, floor, z); G.rotation.y = a; g.add(G);   // (local: along x, front to +z)
    const B = (M, u, y, w, h, d, o) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); k.position.set(u, y + h / 2, o); G.add(k); return k; };
    B(LEATHD, 0, 0.05, len, 0.3, 0.95, 0); B(LEATH, 0, 0.35, len - 0.04, 0.14, 0.7, 0.1); B(LEATH, 0, 0.35, len, 0.52, 0.24, -0.36);
    for (let k = 0; k < Math.round(len / 0.8); k++) { const u = -len / 2 + (k + 0.5) * len / Math.round(len / 0.8); B(LEATH, u, 0.5, len / Math.round(len / 0.8) - 0.04, 0.4, 0.14, -0.2); } return G; };
  const arm = (G, u, d = 0.95) => { const k = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, d), LEATH); k.position.set(u, 0.36, 0); G.add(k); };
  // (v1299, the user: "the couch and chairs face the fireplace" — they don't) the dark leather sectional is a group of its own
  // round a coffee table, its back to the fire, open to the round end; the armchair closes it; the caramel loveseat stands
  // before the magazines; only the brochure table is at the hearth
  { const DKL = mat([92, 56, 38], 0.32), DKD = mat([66, 40, 26], 0.3), run = (x, z, len, a, M = DKL, MD = DKD) => { const G = new THREE.Group(); G.position.set(x, floor, z); G.rotation.y = a; g.add(G);
      const B = (m, u, y, w, h, d, o) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(u, y + h / 2, o); G.add(k); return k; };
      B(MD, 0, 0.05, len, 0.3, 0.95, 0); B(M, 0, 0.35, len - 0.04, 0.14, 0.7, 0.1); B(M, 0, 0.35, len, 0.52, 0.24, -0.36);
      for (let k = 0, n = Math.round(len / 0.8); k < n; k++) B(M, -len / 2 + (k + 0.5) * len / n, 0.5, len / n - 0.04, 0.4, 0.14, -0.2); G.userData.M = M; return G; };
    const armOf = (G, u) => { const k = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.95), G.userData.M); k.position.set(u, 0.36, 0); G.add(k); };
    const sB = run(-2.45, -11.2, 3.1, 0); armOf(sB, 1.44);                   // (facing the fire across the low table)
    const sA = run(-4.4, -10.4, 1.6, Math.PI / 2); armOf(sA, -0.69);        // (its return, along the magazine side, facing in)
    blk(-4.9, -0.85, -11.7, -10.7); blk(-4.9, -3.9, -11.7, -9.6);
    const pil = (x, y, z, a, c3) => { const p = put(mat(c3, 0.3), x, floor + y, z, 0.36, 0.28, 0.09); p.rotation.y = a; p.rotation.z = 0.12; };
    pil(-3.3, 0.62, -11.42, 0, [150, 170, 196]); pil(-2.2, 0.62, -11.42, 0, [214, 206, 170]); pil(-4.62, 0.62, -10.6, Math.PI / 2, [190, 200, 150]);
    { const G = run(-0.45, -10.15, 0.95, -Math.PI / 2 + 0.6); armOf(G, -0.58); armOf(G, 0.58); blk(-1.0, 0.1, -10.7, -9.6); }   // (the armchair, turned to the fire)
    const endT = (x, z) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20), WALN); t.position.set(x, floor + 0.6, z); g.add(t); put(WALN, x, floor, z, 0.06, 0.6, 0.06);
      const jar = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), lit(tex(64, 32, (c, w, h) => { c.fillStyle = '#f0f0f4'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a3a8a'; for (let k = 0; k < 40; k++) c.fillRect((k * 13) % w, (k * 7) % h, 4, 3); }), [150, 150, 160]));
      jar.scale.y = 1.4; jar.position.set(x, floor + 0.8, z); g.add(jar); put(NI2, x, floor + 0.98, z, 0.02, 0.2, 0.02);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 0.28, 18, 1, true), new THREE.MeshBasicMaterial({ color: col([250, 244, 228]), side: THREE.DoubleSide })); sh.position.set(x, floor + 1.25, z); g.add(sh); blk(x - 0.32, x + 0.32, z - 0.32, z + 0.32); };
    const NI2 = mat([160, 160, 164], 0.4); endT(-4.45, -12.0); endT(-0.6, -11.3); endT(-5.5, -8.75);
    // the caramel loveseat before the magazines, facing into the room
    { const G = run(-5.45, -9.55, 1.4, Math.PI / 2 + 0.35, LEATH, LEATHD); armOf(G, -0.6); armOf(G, 0.6); blk(-6.0, -5.0, -10.3, -8.9); pil(-5.25, 0.62, -9.3, Math.PI / 2 + 0.35, [200, 206, 150]); }
    // the low table between the couch and the fire, brochures on it (picture 24)
    const LT = -9.95; put(WALN, FC, floor + 0.36, LT, 1.4, 0.06, 0.65); for (const [a2, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(WALN, FC + a2 * 0.6, floor, LT + b2 * 0.22, 0.05, 0.36, 0.05);
    for (let k = 0; k < 5; k++) put(mat([[230, 200, 120], [120, 170, 210], [220, 120, 100], [240, 240, 236], [110, 160, 110]][k], 0.45), FC - 0.45 + k * 0.22, floor + 0.42, LT + (k % 2) * 0.1 - 0.05, 0.2, 0.012, 0.27);
    blk(FC - 0.7, FC + 0.7, LT - 0.3, LT + 0.3); }
  // the long table near the windows, pressed-back oak chairs round it
  { const tx = 1.55, tz = -12.1, TL = 2.7, TW = 0.95, TOAK = mat([170, 112, 62], 0.34); put(TOAK, tx, floor + 0.72, tz, TW, 0.05, TL); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(TOAK, tx + a * (TW / 2 - 0.08), floor, tz + b * (TL / 2 - 0.12), 0.08, 0.72, 0.08);
    const chair = (x, z, a) => { const C = new THREE.Group(); C.position.set(x, floor, z); C.rotation.y = a; g.add(C); const B = (w, h, d, px, py, pz) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), TOAK); k.position.set(px, py, pz); C.add(k); };
      B(0.44, 0.04, 0.42, 0, 0.46, 0); for (const [a2, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B(0.035, 0.46, 0.035, a2 * 0.19, 0.23, b2 * 0.18); for (const u of [-0.19, 0.19]) B(0.035, 0.56, 0.035, u, 0.76, -0.19); B(0.42, 0.14, 0.03, 0, 0.98, -0.19); B(0.42, 0.06, 0.03, 0, 0.72, -0.19); for (const u of [-0.1, 0, 0.1]) B(0.02, 0.2, 0.02, u, 0.83, -0.19); };
    for (const dz of [-0.85, 0, 0.85]) { chair(tx - 0.78, tz + dz, Math.PI / 2); chair(tx + 0.78, tz + dz, -Math.PI / 2); } chair(tx, tz - 1.65, 0); chair(tx, tz + 1.65, Math.PI);
    blk(tx - 0.6, tx + 0.6, tz - 1.45, tz + 1.45);   // (v1309: the table itself, its chairs pushed in, so there's a way round it)
    const wf = tex(64, 32, (c, w, h) => { c.fillStyle = '#2a9ad8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 12px sans-serif'; c.fillText('Wi-Fi', 14, 20); }); const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), lit(wf)); wm.rotation.x = -Math.PI / 2; wm.position.set(tx - 0.2, floor + 0.752, tz + 0.9); g.add(wm); }
  // the rockers and the round mosaic table by the north windows; a Windsor chair beside them
  { const mx = -4.6, mz = -14.0, mos = tex(128, 128, (c, w, h) => { c.fillStyle = '#7ab8c8'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) { c.fillStyle = ['#6aa8b8', '#8ac8d4', '#d8c070', '#4a88a0'][((x * 7 + y * 3) / 6 | 0) % 4]; c.fillRect(x, y, 5, 5); } c.fillStyle = '#1a2a3a'; c.beginPath(); c.arc(64, 64, 30, 0, 7); c.fill(); c.fillStyle = '#d8d0b0'; for (const [x, y] of [[54, 56], [72, 58], [64, 74]]) { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); } });
    const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 24), lit(mos)); tp.position.set(mx, floor + 0.6, mz); g.add(tp); for (let k = 0; k < 3; k++) { const l = put(mat([120, 84, 50], 0.32), mx + Math.cos(k * 2.09) * 0.22, floor, mz + Math.sin(k * 2.09) * 0.22, 0.04, 0.6, 0.04); l.rotation.z = 0.15; }
    const RCK = mat([150, 100, 56], 0.34), rocker = (x, z, a) => { const C = new THREE.Group(); C.position.set(x, floor, z); C.rotation.y = a; g.add(C); const B = (w, h, d, px, py, pz, rx = 0) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), RCK); k.position.set(px, py, pz); k.rotation.x = rx; C.add(k); };
      for (const u of [-0.24, 0.24]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.02, 4, 24, 0.75), RCK); r.rotation.y = Math.PI / 2; r.rotation.z = -Math.PI / 2 - 0.375; r.position.set(u, 1.22, 0); C.add(r); B(0.03, 0.4, 0.03, u, 0.24, 0.2); B(0.03, 0.4, 0.03, u, 0.24, -0.18); B(0.04, 0.03, 0.42, u, 0.66, 0.02); }
      B(0.5, 0.05, 0.46, 0, 0.44, 0); for (const u of [-0.22, -0.11, 0, 0.11, 0.22]) B(0.022, 0.62, 0.022, u, 0.8, -0.22, -0.12); B(0.56, 0.06, 0.05, 0, 1.12, -0.26); };
    rocker(-3.7, -14.45, -2.3); rocker(-5.6, -12.9, 1.0); blk(mx - 1.3, mx + 1.3, mz - 0.9, mz + 1.4); }

  // ════ the stacks
  { const t = tileTex('#8a8476', 'rgba(70,66,58,0.4)'); t.repeat.set((SX1 - SX0) / 1.0, (SZ1 - SZ0) / 1.0); const f = new THREE.Mesh(new THREE.PlaneGeometry(SX1 - SX0, SZ1 - SZ0), lit(t, [116, 112, 102])); f.rotation.x = -Math.PI / 2; f.position.set(0, floor, (SZ0 + SZ1) / 2); g.add(f);
    // the ceiling: acoustic tiles at SH, the opening and the stair well cut out of it; the teen floor round it at UP; its own ceiling at UH
    const CT = tex(128, 128, (c, w, h) => { c.fillStyle = '#ecebe6'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,148,140,0.6)'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); let s3 = 9; const r = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 600; k++) { c.fillStyle = 'rgba(160,156,150,0.4)'; c.fillRect(r() * w, r() * h, 1, 1); } });
    const sh = new THREE.Shape(); sh.moveTo(SX0, -SZ0); sh.lineTo(SX1, -SZ0); sh.lineTo(SX1, -SZ1); sh.lineTo(SX0, -SZ1); sh.lineTo(SX0, -SZ0);
    for (const H of [OP, ST]) { const hole = new THREE.Path(); hole.moveTo(H.x0, -H.z0); hole.lineTo(H.x0, -H.z1); hole.lineTo(H.x1, -H.z1); hole.lineTo(H.x1, -H.z0); hole.lineTo(H.x0, -H.z0); sh.holes.push(hole); }
    const cg = new THREE.ShapeGeometry(sh); cg.rotateX(Math.PI / 2); cg.scale(1, 1, -1); const uv = cg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.6, uv.getY(i) / 0.6);
    const cm = new THREE.Mesh(cg, lit(CT, [180, 178, 172])); cm.material.side = THREE.DoubleSide; cm.position.y = floor + SH; g.add(cm);
    const uc = new THREE.Mesh(new THREE.PlaneGeometry(SX1 - SX0, SZ1 - SZ0), mat([240, 238, 232], 0.92)); uc.material.side = THREE.DoubleSide; uc.rotation.x = Math.PI / 2; uc.position.set(0, floor + UH, (SZ0 + SZ1) / 2); g.add(uc);
    // the opening's edge: a white fascia; the railing round it, green balusters, an oak rail
    const RAIL = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      const f = put(WHITE, mx, floor + SH, mz, L, UP - SH + 0.02, 0.06); f.rotation.y = a; const r = put(OAKL, mx, floor + UP + 0.98, mz, L, 0.06, 0.1); r.rotation.y = a; const b = put(GREEN, mx, floor + UP + 0.06, mz, L, 0.04, 0.05); b.rotation.y = a;
      for (let s = 0.08; s < L; s += 0.13) put(GREEN, x0 + (x1 - x0) * s / L, floor + UP, z0 + (z1 - z0) * s / L, 0.025, 0.98, 0.025); for (let s = 0; s <= L + 0.01; s += L / Math.max(1, Math.round(L / 1.8))) put(GREEN, x0 + (x1 - x0) * s / L, floor + UP, z0 + (z1 - z0) * s / L, 0.06, 1.0, 0.06); };
    RAIL(OP.x0, OP.z0, OP.x1, OP.z0); RAIL(OP.x1, OP.z0, OP.x1, OP.z1); RAIL(OP.x1, OP.z1, OP.x0, OP.z1); RAIL(OP.x0, OP.z1, OP.x0, OP.z0); RAIL(-4.2, ST.z1, ST.x1, ST.z1); RAIL(ST.x1, ST.z1, ST.x1, ST.z0);
    // the walls: cream, an oak base; up past the teen floor to its ceiling
    const wl = (x0, z0, x1, z1, y1 = UH, holes = []) => { wallSeg(CREAM, x0, z0, x1, z1, 0, y1, holes); const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0); const k = put(OAK, (x0 + x1) / 2, floor, (z0 + z1) / 2, L, 0.12, 0.03); k.rotation.y = a; };
    wl(SX1, SZ0, SX0, SZ0, UH, [[SX1 - DW.x1, SX1 - DW.x0, 0, DW.t]]); wl(SX0, SZ0, SX0, SZ1); wl(SX0, SZ1, SX1, SZ1, UH, [[4.1 - SX0, 6.1 - SX0, 0, 2.45]]); wl(SX1, SZ1, SX1, SZ0, UH, [[SZ1 - door.at - door.w / 2, SZ1 - door.at + door.w / 2, 0, 2.4]]);
    for (const x of [DW.x0 - 0.05, DW.x1 + 0.05]) put(PINE, x, floor, SZ0 + 0.02, 0.12, DW.t + 0.1, 0.1); put(PINE, (DW.x0 + DW.x1) / 2, floor + DW.t, SZ0 + 0.02, DW.x1 - DW.x0 + 0.24, 0.14, 0.1);
    // the front door from the porch: pine casing; the glass of the inner doors
    for (const s of [-1, 1]) put(PINE, SX1 - 0.03, floor, door.at + s * (door.w / 2 + 0.05), 0.08, 2.5, 0.1); put(PINE, SX1 - 0.03, floor + 2.4, door.at, 0.08, 0.12, door.w + 0.2);
    // the windows: tall, a transom over each, pine; seen as daylight (the blocks round this hall stand close)
    const DAY = tex(64, 96, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a8cbe8'); gr.addColorStop(0.6, '#dceaf2'); gr.addColorStop(0.62, '#6a8a5a'); gr.addColorStop(1, '#9a9a7a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#3a5a3a'; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(k * 16, 60); c.lineTo(k * 16 + 8, 22 + (k % 2) * 10); c.lineTo(k * 16 + 16, 60); c.fill(); } });
    const dayWin = (x, z, nx, nz, w = 1.5, y0 = 0.95, h = 1.75, tr = 0.5) => { const G = new THREE.Group(); G.position.set(x, floor, z); G.rotation.y = Math.atan2(nx, nz); g.add(G);
      const B = (M, u, y, ww, hh, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), M); k.position.set(u, y + hh / 2, d / 2); G.add(k); };
      B(new THREE.MeshBasicMaterial({ map: DAY }), 0, y0, w, h + tr + 0.06, 0.01); for (const s of [-1, 1]) B(PINE, s * (w / 2 + 0.05), y0 - 0.02, 0.1, h + tr + 0.14, 0.06); B(PINE, 0, y0 + h + tr + 0.06, w + 0.24, 0.12, 0.06); B(PINEL, 0, y0 - 0.06, w + 0.2, 0.05, 0.16);
      B(PINE, 0, y0 + h, w, 0.07, 0.05); B(PINE, 0, y0, 0.06, h, 0.05); B(PINE, 0, y0 + h / 2, w, 0.05, 0.04); };
    for (const z of [-6.2, -3.0]) dayWin(SX1 - 0.02, z, -1, 0, 1.5); for (const x of [-1.0, 2.6]) dayWin(x, SZ1 - 0.02, 0, -1, 1.3, UP + 0.9, 1.3, 0.35);
    for (const x of [-2.2, 1.8]) dayWin(x, SZ1 - 0.02, 0, -1, 1.4, 0.95, 1.5, 0.4);
    // the oak cases: along the north wall, either side of the doorway on the cross wall, a row of freestanding ones, low ones round the posts
    shelves(OAK, OAKL, 'z', SX0 + 0.17, ST.z1 + 0.3, SZ1 - 0.5, 1, 2.05, 6); blk(SX0, SX0 + 0.36, ST.z1 + 0.3, SZ1 - 0.5);
    shelves(OAK, OAKL, 'x', SZ0 + 0.17, DW.x1 + 0.3, SX1 - 0.2, 1, 2.05, 6); blk(DW.x1 + 0.3, SX1, SZ0, SZ0 + 0.36);
    for (const z of [-5.5, -3.75, -2.0]) { shelves(OAK, OAKL, 'x', z - 0.17, -5.3, -1.6, -1, 1.7, 5); shelves(OAK, OAKL, 'x', z + 0.17, -5.3, -1.6, 1, 1.7, 5); put(OAK, -3.45, floor + 1.72, z, 3.74, 0.04, 0.72); blk(-5.4, -1.5, z - 0.38, z + 0.38); }
    shelves(OAK, OAKL, 'x', SZ1 - 0.17, SX0 + 0.3, -3.0, -1, 2.05, 6); blk(SX0, -3.0, SZ1 - 0.36, SZ1);
    // the white posts on their oak bases, books round the bases
    for (const [px, pz] of [[0.2, -5.3], [0.2, -1.6], [3.4, -5.3], [3.4, -1.6]]) { put(WHITE, px, floor + 1.1, pz, 0.36, SH - 1.1, 0.36); put(OAK, px, floor, pz, 0.62, 1.08, 0.62); put(OAKL, px, floor + 1.08, pz, 0.7, 0.05, 0.7);
      for (const [nx] of [[1], [-1]]) { shelves(OAK, OAKL, 'z', px + nx * 0.47, pz - 0.6, pz + 0.6, nx, 1.08, 3); } blk(px - 0.65, px + 0.65, pz - 0.65, pz + 0.65); }
    // the round chess table by the windows, four oak chairs; the board and its men
    { const cx = 4.7, cz = -4.6, TOAK = mat([210, 170, 116], 0.34); const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 28), TOAK); tp.position.set(cx, floor + 0.72, cz); g.add(tp); put(TOAK, cx, floor, cz, 0.12, 0.72, 0.12); put(TOAK, cx, floor, cz, 0.6, 0.04, 0.6);
      const bd = tex(64, 64, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#3a2a1a' : '#d8c8a0'; c.fillRect(x * 8, y * 8, 8, 8); } }); const bm = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), lit(bd)); bm.rotation.x = -Math.PI / 2; bm.position.set(cx, floor + 0.752, cz); g.add(bm);
      for (let k = 0; k < 16; k++) { const m2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, k % 8 === 3 ? 0.07 : 0.045, 8), mat(k < 8 ? [40, 28, 20] : [220, 200, 160], 0.4)); m2.position.set(cx - 0.175 + (k % 8) * 0.05, floor + 0.775, cz + (k < 8 ? -0.17 : 0.17)); g.add(m2); }
      const chair = (x, z, a) => { const C = new THREE.Group(); C.position.set(x, floor, z); C.rotation.y = a; g.add(C); const B = (w, h, d, px, py, pz) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), TOAK); k.position.set(px, py, pz); C.add(k); };
        B(0.44, 0.04, 0.42, 0, 0.46, 0); for (const [a2, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B(0.035, 0.46, 0.035, a2 * 0.19, 0.23, b2 * 0.18); for (const u of [-0.19, 0.19]) B(0.035, 0.5, 0.035, u, 0.73, -0.19); for (const y of [0.62, 0.78, 0.94]) B(0.4, 0.05, 0.025, 0, y, -0.19); };
      chair(cx - 0.8, cz, Math.PI / 2); chair(cx + 0.8, cz, -Math.PI / 2); chair(cx, cz - 0.8, 0); chair(cx, cz + 0.8, Math.PI); blk(cx - 1.05, cx + 1.05, cz - 1.05, cz + 1.05);
      // a plant on the low case by the window, a peace lily
      const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.26, 14), mat([70, 90, 80], 0.35)); lp.position.set(SX1 - 0.3, floor + 1.25, -7.6); g.add(lp); for (let k = 0; k < 7; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat([40, 90, 50], 0.35)); lf.scale.set(0.6, 1.4, 0.3); lf.position.set(SX1 - 0.3 + Math.cos(k) * 0.2, floor + 1.6, -7.6 + Math.sin(k) * 0.2); lf.rotation.y = k; g.add(lf); }
      shelves(OAK, OAKL, 'z', SX1 - 0.17, -8.0, -7.0, -1, 1.1, 3); blk(SX1 - 0.36, SX1, -8.0, -7.0); }
    // (v1299, the user: "when you walk in the front door, you see the front desk directly in front of you. The desk is long, and
    // usually has two people behind it"; v1301: it stands in front of a wall) (v1304, rebuilt from the three photographs of it in
    // the library's newsletters, Fall 2013, Winter 2014, Summer 2019): a counter at standing height (v1305, the user: "more of a standing desk. The staff stands behind the counter, and the public walks up to the other side"), bowed toward the door, oak in front, its top
    // a speckled brown laminate with an oak nosing; the two of them standing behind it. On it: a screen, a
    // laptop with a green sticker, the bell, the Fine Free Conscience Jar, a date stamp, the phone, the Upcoming Programs binder,
    // a peace lily. Behind: oak wainscot, cream above, the two dark plaques (Orton P. Jackson, Jr., "whose vision & dedication
    // created this building"; Robert R. Pyle), an oak-cased door into the office, the book carts; over the desk a lowered soffit
    // with can lights and the clock. (The office's inside, and which end the door is at, aren't in the photographs.)
    { const dx = 3.6, z0 = 5.5, z1 = 8.9, N = 14, BOW = 0.3, TD = 0.72, TOPY = 1.04, xo = t => dx + BOW * (1 - ((2 * (t - z0) / (z1 - z0)) - 1) ** 2);
      let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const spk = tex(256, 256, (c, w, h) => { c.fillStyle = '#6c584a'; c.fillRect(0, 0, w, h); for (let k = 0; k < 2600; k++) { c.fillStyle = ['#8a7666', '#4e3e34', '#a08c7a', '#3a2e28', '#7a6658'][(rnd() * 5) | 0]; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } });
      spk.repeat.set(1, 1); const TOP = lit(spk, [118, 110, 102]);
      for (let k = 0; k < N; k++) { const za = z0 + (z1 - z0) * k / N, zb = za + (z1 - z0) / N, zm = (za + zb) / 2, xa = xo(za), xb = xo(zb), L = Math.hypot(xb - xa, zb - za) + 0.01, ry = -Math.atan2(zb - za, xb - xa), xm = (xa + xb) / 2;
        const p = put(OAK, xm, floor, zm, L, TOPY, 0.06); p.rotation.y = ry;                                              // the oak front
        const tp = put(TOP, xm - TD / 2 + 0.03, floor + TOPY, zm, L + 0.02, 0.035, TD); tp.rotation.y = ry;               // the speckled top
        const ns = put(OAKL, xm + 0.035, floor + TOPY - 0.015, zm, L + 0.02, 0.055, 0.05); ns.rotation.y = ry;          // its oak nosing
        const kk = put(mat([40, 34, 30], 0.3), xm - 0.03, floor, zm, L, 0.08, 0.03); kk.rotation.y = ry; }               // the toe kick
      for (const z of [z0, z1]) put(OAK, xo(z) - TD / 2 + 0.03, floor, z, TD, TOPY, 0.05);                              // the ends
      put(OAK, dx + BOW - TD / 2 - 0.1, floor, (z0 + z1) / 2, 0.03, TOPY, 0.02);                                         // (the middle leg panel)
      const Y = floor + TOPY + 0.035, xf = z => xo(z) - 0.06;
      // a screen and its stand, facing the staff
      { const z = 7.12, x = xf(z) - 0.42; put(DARK, x, Y, z, 0.18, 0.02, 0.2); put(DARK, x - 0.02, Y + 0.02, z, 0.03, 0.08, 0.04); put(DARK, x, Y + 0.08, z, 0.035, 0.28, 0.46); }   // (v1306: between the two of them, not in front of a face)
      // the laptop, open toward the staff, a green sticker on its lid
      { const z = 7.95, x = xf(z) - 0.38; put(mat([50, 52, 56], 0.3), x, Y, z, 0.26, 0.018, 0.34); const ld = put(mat([36, 38, 42], 0.3), x + 0.15, Y + 0.012, z, 0.012, 0.24, 0.34); ld.rotation.z = 0.2;
        const st = put(mat([60, 150, 70], 0.4), x + 0.165, Y + 0.08, z + 0.05, 0.004, 0.06, 0.16); st.rotation.z = 0.2; }
      // the bell: a black base, a nickel dome
      { const z = 7.25, x = xf(z) - 0.14, b = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.022, 20), DARK); b.position.set(x, Y + 0.011, z); g.add(b);
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.052, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat([196, 198, 204], 0.55)); d.position.set(x, Y + 0.022, z); g.add(d); }
      // the Fine Free Conscience Jar: clear glass, its green label, coppers in the bottom
      { const z = 7.48, x = xf(z) - 0.16, gl = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.055, 0.15, 20), new THREE.MeshLambertMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.32, depthWrite: false })); gl.position.set(x, Y + 0.075, z); g.add(gl);
        const lb = tex(128, 32, (c, w, h) => { c.fillStyle = '#58c070'; c.fillRect(0, 0, w, h); c.fillStyle = '#123018'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.fillText('Fine Free Conscience Jar', w / 2, 13); c.font = '8px sans-serif'; c.fillText('Drop in some change', w / 2, 25); });
        const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.045), lit(lb, [140, 150, 140])); lab.position.set(x + 0.058, Y + 0.09, z); lab.rotation.y = Math.PI / 2; g.add(lab);
        const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.018, 16), mat([150, 92, 60], 0.4)); cn.position.set(x, Y + 0.012, z); g.add(cn); }
      // the date stamp, the phone, a cup of pens, the binder of Upcoming Programs, the peace lily at the near end
      put(mat([110, 112, 116], 0.35), xf(6.95) - 0.25, Y, 6.95, 0.08, 0.1, 0.06);
      put(DARK, xf(6.05) - 0.45, Y, 6.05, 0.2, 0.06, 0.22);
      { const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 12), mat([30, 50, 110], 0.35)); pc.position.set(xf(6.25) - 0.3, Y + 0.05, 6.25); g.add(pc); }
      { const z = 5.95, x = xf(z) - 0.25; put(mat([238, 236, 228], 0.45), x, Y, z, 0.26, 0.055, 0.31); put(mat([30, 50, 120], 0.4), x + 0.13, Y, z, 0.02, 0.06, 0.31); }
      { const z = 5.72, x = xf(z) - 0.45, pt = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.18, 14), mat([170, 90, 60], 0.35)); pt.position.set(x, Y + 0.09, z); g.add(pt);
        for (let k = 0; k < 9; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mat([40, 96, 52], 0.35)); lf.scale.set(0.5, 1.5, 0.25); lf.position.set(x + Math.cos(k * 0.7) * 0.12, Y + 0.32, z + Math.sin(k * 0.7) * 0.12); lf.rotation.y = k * 0.7; lf.rotation.z = Math.cos(k) * 0.3; g.add(lf); } }
      // (v1309, the user: "just get rid of the people at the Northeast Harbor front desk": they looked like dolls) no one behind the counter
      blk(xo((z0 + z1) / 2) - TD - 0.7, dx + BOW + 0.12, z0 - 0.08, z1 + 0.08);
      // the wall behind: cream, oak wainscot with its cap rail; the doorway into the office toward the west end
      const WX = 1.9, wz0 = 4.1, DZ0 = 7.7, DZ1 = 8.6, DH = 2.1, F = WX + 0.07;
      put(CREAM, WX, floor, (wz0 + DZ0) / 2, 0.14, UP, DZ0 - wz0); put(CREAM, WX, floor, (DZ1 + SZ1) / 2, 0.14, UP, SZ1 - DZ1); put(CREAM, WX, floor + DH, (DZ0 + DZ1) / 2, 0.14, UP - DH, DZ1 - DZ0); put(CREAM, WX, floor, wz0, 0.2, UP, 0.2);
      for (const [a, b] of [[wz0 + 0.1, DZ0], [DZ1, SZ1]]) { put(OAK, F + 0.01, floor, (a + b) / 2, 0.02, 0.95, b - a); put(OAKL, F + 0.025, floor + 0.95, (a + b) / 2, 0.05, 0.045, b - a); put(mat([150, 112, 70], 0.32), F + 0.02, floor, (a + b) / 2, 0.02, 0.12, b - a); }
      for (const z of [DZ0 - 0.045, DZ1 + 0.045]) put(OAKL, F + 0.015, floor, z, 0.03, DH + 0.09, 0.09); put(OAKL, F + 0.015, floor + DH, (DZ0 + DZ1) / 2, 0.03, 0.11, DZ1 - DZ0 + 0.18);
      for (const z of [DZ0, DZ1]) put(OAKL, WX, floor, z, 0.15, DH, 0.02); put(OAKL, WX, floor + DH - 0.01, (DZ0 + DZ1) / 2, 0.15, 0.02, DZ1 - DZ0);
      { const dr = put(OAK, WX - 0.07 - 0.44, floor + 0.01, DZ1 - 0.04, 0.88, DH - 0.03, 0.04); void dr; const kn = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), mat([190, 170, 120], 0.5)); kn.position.set(WX - 0.85, floor + 1.0, DZ1 - 0.08); g.add(kn); }
      // the office behind it: its walls; a desk, a screen, a chair under the back wall's window light
      { const OX = 0.7, oz0 = 7.4; put(CREAM, OX, floor, (oz0 + SZ1) / 2, 0.12, UP, SZ1 - oz0); put(CREAM, (OX + WX) / 2, floor, oz0, WX - OX, UP, 0.12);
        put(OAKL, OX + 0.4, floor + 0.72, 8.3, 0.6, 0.04, 1.2); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(OAK, OX + 0.4 + a * 0.26, floor, 8.3 + b * 0.55, 0.04, 0.72, 0.04); put(DARK, OX + 0.2, floor + 0.76, 8.3, 0.03, 0.3, 0.45);
        blk(OX - 0.1, WX + 0.08, oz0 - 0.08, SZ1); }
      // the two plaques, one over the other: dark wood, gold letters
      const plaque = (z, y, lines) => { const t = tex(320, 160, (c, w, h) => { c.fillStyle = '#3a2416'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a24a'; c.lineWidth = 3; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#e0bc5c'; c.textAlign = 'center';
          lines.forEach(([s, big], i) => { c.font = big ? 'bold 26px serif' : 'italic 19px serif'; c.fillText(s, w / 2, 40 + i * 34); }); });
        put(mat([50, 32, 20], 0.3), F + 0.012, floor + y - 0.02, z, 0.025, 0.42, 0.78); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.37), lit(t, [150, 140, 120])); p.position.set(F + 0.026, floor + y + 0.19, z); p.rotation.y = Math.PI / 2; g.add(p); };
      plaque(6.75, 1.88, [['In honor of'], ['ORTON P. JACKSON, JR.', 1], ['whose vision & dedication'], ['created this building']]);
      plaque(6.75, 1.36, [['In gratitude to'], ['ROBERT R. PYLE', 1]]);
      // (Fall 2013) the woollen picture of a full-rigged ship, in a dark frame, on the wall by the office door
      { const t = tex(256, 192, (c, w, h) => { c.fillStyle = '#dcd4bc'; c.fillRect(0, 0, w, h); for (let k = 0; k < 14; k++) { c.fillStyle = k % 2 ? '#8c2a2a' : '#2a3a6a'; c.fillRect(0, k * 14, w, 3); }
          c.fillStyle = '#e8e2d0'; c.fillRect(40, 30, w - 80, h - 60); c.fillStyle = '#3a3a3a'; c.beginPath(); c.moveTo(60, 130); c.lineTo(200, 130); c.lineTo(185, 148); c.lineTo(75, 148); c.fill();
          c.fillStyle = '#f4f0e4'; for (const mx of [90, 128, 166]) for (let r = 0; r < 4; r++) c.fillRect(mx - 16 + r * 2, 46 + r * 20, 32 - r * 4, 15); c.strokeStyle = '#3a3a3a'; for (const mx of [90, 128, 166]) { c.beginPath(); c.moveTo(mx, 40); c.lineTo(mx, 130); c.stroke(); } });
        put(mat([40, 28, 20], 0.3), F + 0.012, floor + 1.45, 9.0 - 0.02, 0.03, 0.62, 0.74); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.54), lit(t, [140, 136, 124])); p.position.set(F + 0.03, floor + 1.76, 8.98); p.rotation.y = Math.PI / 2; g.add(p); }
      // the book carts by the wall at the desk's south end: an oak one, a grey steel one, books on sloped shelves
      const cart = (z, M) => { const x = WX + 0.32; for (const s of [-1, 1]) put(M, x, floor + 0.08, z + s * 0.38, 0.4, 0.92, 0.03); for (let r = 0; r < 3; r++) { const y = floor + 0.14 + r * 0.32; put(M, x, y, z, 0.4, 0.02, 0.76);
          for (let k = 0; k < 13; k++) { const bk = put(mat(BINDINGS[(r * 13 + k * 3) % BINDINGS.length], 0.4), x, y + 0.02, z - 0.34 + k * 0.055, 0.2, 0.2 + ((k * 7 + r) % 4) * 0.02, 0.04); bk.rotation.x = 0.12; } }
        for (const s of [-1, 1]) for (const t of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10), DARK); w.rotation.z = Math.PI / 2; w.position.set(x + t * 0.15, floor + 0.04, z + s * 0.34); g.add(w); } };
      cart(4.62, OAK); cart(5.5, mat([150, 154, 160], 0.4)); blk(WX, WX + 0.6, 4.15, 5.95);
      // the lowered soffit over the desk, its can lights; the clock on its front
      { const sx0 = F, sx1 = 4.15, sz0 = 4.6, SY = 2.55; put(CREAM, (sx0 + sx1) / 2, floor + SY, (sz0 + SZ1) / 2, sx1 - sx0, SH - SY, SZ1 - sz0);
        for (const x of [2.55, 3.55]) for (const z of [5.4, 6.7, 8.0]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), BOWL); d.rotation.x = Math.PI / 2; d.position.set(x, floor + SY - 0.004, z); g.add(d); }
        const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 24), mat([250, 248, 240], 0.5)); ck.rotation.z = Math.PI / 2; ck.position.set(sx1 + 0.02, floor + SY + 0.225, 7.6); g.add(ck);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 24), mat([60, 40, 26], 0.3)); rim.rotation.y = Math.PI / 2; rim.position.set(sx1 + 0.04, floor + SY + 0.225, 7.6); g.add(rim);
        const hh = put(DARK, sx1 + 0.045, floor + SY + 0.225, 7.6, 0.008, 0.09, 0.014); hh.rotation.x = 0.9; const mh = put(DARK, sx1 + 0.047, floor + SY + 0.225, 7.6, 0.008, 0.13, 0.01); mh.rotation.x = -0.4; } }
    // the yellow chairs, their low round table; the lavender sofa; the red book cart; the dark writing table with its Windsor chairs
    { const Y = mat([214, 196, 60], 0.42), yc = (x, z, a) => { const C = new THREE.Group(); C.position.set(x, floor, z); C.rotation.y = a; g.add(C); const B = (M, w, h, d, px, py, pz, rx = 0) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); k.position.set(px, py, pz); k.rotation.x = rx; C.add(k); };
        B(Y, 0.72, 0.16, 0.66, 0, 0.4, 0.02); B(Y, 0.72, 0.62, 0.14, 0, 0.72, -0.3, -0.2); for (const u of [-0.34, 0.34]) B(Y, 0.08, 0.26, 0.6, u, 0.56, 0); for (const [a2, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B(mat([150, 110, 70], 0.32), 0.03, 0.32, 0.03, a2 * 0.3, 0.16, b2 * 0.26); blk(x - 0.45, x + 0.45, z - 0.45, z + 0.45); };
      yc(-1.9, 2.9, 0.6); yc(-0.2, 2.5, -0.5); const rt = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 24), OAKL); rt.position.set(-1.1, floor + 0.42, 3.6); g.add(rt); put(OAK, -1.1, floor, 3.6, 0.1, 0.42, 0.1); blk(-1.6, -0.6, 3.1, 4.1);
      const LV = mat([150, 130, 160], 0.4); put(LV, -2.4, floor + 0.05, 5.6, 1.9, 0.42, 0.85); put(LV, -2.4, floor + 0.45, 5.95, 1.9, 0.45, 0.2); for (const s of [-1, 1]) put(LV, -2.4 + s * 0.9, floor + 0.05, 5.6, 0.18, 0.62, 0.85); blk(-3.45, -1.35, 5.1, 6.1);
      const RC = mat([180, 40, 44], 0.4); put(RC, 1.7, floor + 0.12, 2.0, 0.9, 1.0, 0.42); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) put(mat(BINDINGS[(r * 7 + k) % BINDINGS.length], 0.4), 1.4 + k * 0.1, floor + 0.2 + r * 0.32, 2.23, 0.06, 0.24, 0.04); blk(1.15, 2.25, 1.7, 2.3);
      put(DARK, -0.5, floor + 0.74, 6.6, 1.2, 0.05, 0.6); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(DARK, -0.5 + a * 0.54, floor, 6.6 + b * 0.24, 0.05, 0.74, 0.05); blk(-1.2, 0.2, 6.2, 7.0); }
    // the pendant lights: nickel stems, white bowls; in the opening a three-bowl light hung from the teen floor's ceiling
    for (const [x, z] of [[-3.4, -6.9], [-3.4, -3.1], [1.8, -6.9], [1.8, -3.4], [4.7, -4.6], [-4.0, 8.2], [-4.5, -0.6], [4.6, 1.0]]) { put(mat([150, 152, 156], 0.45), x, floor + SH - 0.6, z, 0.02, 0.6, 0.02); const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), BOWL); b.position.set(x, floor + SH - 0.58, z); g.add(b); }
    { const NI = mat([150, 152, 156], 0.45), cx = (OP.x0 + OP.x1) / 2, cz = 2.25, cy = floor + UH - 1.4; put(NI, cx, cy, cz, 0.03, 1.4, 0.03); for (let k = 0; k < 3; k++) { const a = k * 2.094, ex = cx + Math.cos(a) * 0.5, ez = cz + Math.sin(a) * 0.5, b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), BOWL); b.position.set(ex, cy, ez); g.add(b); const ar = put(NI, (cx + ex) / 2, cy + 0.02, (cz + ez) / 2, 0.5, 0.03, 0.03); ar.rotation.y = -a; } }
    // up on the teen floor: the YOUNG ADULT banner across the west wall, a canoe on a shelf under it; cases along the walls up there
    { const yb = tex(512, 64, (c, w, h) => { c.fillStyle = '#2a2a3a'; c.fillRect(0, 0, w, h); let s3 = 5; const r = () => (s3 = (s3 * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 300; k++) { c.fillStyle = ['#e04050', '#40a0e0', '#f0c040', '#50b070', '#a060c0'][k % 5]; c.fillRect(r() * w, r() * h, 8, 6); } c.fillStyle = '#f8f4e8'; c.font = 'bold 44px sans-serif'; c.textAlign = 'center'; c.fillText('YOUNG ADULT', w / 2, 48); });
      const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.4), lit(yb, [170, 170, 170])); bm.position.set(0.8, floor + UH - 0.75, SZ1 - 0.03); bm.rotation.y = Math.PI; g.add(bm);
      put(OAK, 0.8, floor + UP + 1.6, SZ1 - 0.12, 1.4, 0.03, 0.22); const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.3, 10), mat([150, 92, 50], 0.35)); cn.rotation.z = Math.PI / 2; cn.scale.set(1, 1, 0.6); cn.position.set(0.8, floor + UP + 1.7, SZ1 - 0.14); g.add(cn);
      shelves(OAK, OAKL, 'z', SX1 - 0.17, -7.5, 6.0, -1, 2.0, 6, 1.1, false, UP); shelves(OAK, OAKL, 'x', SZ0 + 0.17, 1.2, 5.5, 1, 2.0, 6, 1.1, false, UP); shelves(OAK, OAKL, 'z', SX0 + 0.17, ST.z1 + 0.4, -2.7, 1, 2.0, 6, 1.1, false, UP); }   // (v1313: the landing's bookcase, the Garden Room beyond)
    // the stair: oak treads on white stringers, up along the north wall from by the door to the teen floor; green balusters, an oak rail
    { const N = 18, rise = UP / N, run = (ST.x1 - ST.x0) / N, sz = (ST.z0 + ST.z1) / 2, sw = ST.z1 - ST.z0;   // (up from the east end, by the reading room's doorway, to the west)
      for (let i = 0; i < N; i++) { const x = ST.x1 - (i + 0.5) * run, y = floor + (i + 1) * rise; put(OAKL, x, y - 0.04, sz, run + 0.03, 0.04, sw); put(WHITE, x + run / 2 - 0.01, y - rise, sz, 0.02, rise - 0.04, sw); }
      const ang = Math.atan2(UP, ST.x1 - ST.x0), Ls = Math.hypot(UP, ST.x1 - ST.x0);
      for (const z of [ST.z0 + 0.03, ST.z1 - 0.03]) { const sg = put(WHITE, (ST.x0 + ST.x1) / 2, 0, z, Ls, 0.3, 0.06); sg.position.y = floor + UP / 2 - 0.1; sg.rotation.z = -ang; }
      const rl = put(OAKL, (ST.x0 + ST.x1) / 2, 0, ST.z1 + 0.02, Ls, 0.06, 0.07); rl.position.y = floor + UP / 2 + 0.95; rl.rotation.z = -ang;
      for (let i = 0; i < N * 2; i++) { const x = ST.x1 - (i + 0.5) * run / 2, y = floor + Math.ceil((i + 1) / 2) * rise; put(GREEN, x, y, ST.z1 + 0.02, 0.025, 0.92, 0.025); }
      // (picture 44) the oak rail sweeps round at the top onto the landing
      { const R = 0.6, t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.04, 8, 16, Math.PI / 2), OAKL); t.rotation.x = Math.PI / 2; t.rotation.z = Math.PI; t.position.set(ST.x0 + R, floor + UP + 0.95, ST.z1 + 0.02); g.add(t); } } }
  // ── (v1309, the user: "at a 90 degree angle to the left of the front desk, there's a long hall, with rooms on either side,
  // and a nice rendering of a map of Mt Desert Island, towards the end of the hall on the left"; their photographs 45-48,
  // 2026-12-19) the hall south from the lobby, into the 2001 wing: white walls over oak wainscot, a beige carpet of squares,
  // strip lights hung on rods. West wall: the Joy Road Society's long green donor board, a deacon's bench under it, a gilt-framed
  // painting, the restrooms. East wall: a display case, coat hooks, the program room's oak door stood open (its bright rug
  // inside), the painted map of the island. At the end an alcove: a low oak cabinet, plants, a little framed map, the exit.
  const HX0 = 4.1, HX1 = 6.1, HZ0 = SZ1, HZ1 = 23.0, AXE = 6.4, AZ1 = 25.3, HH = 2.75, HM = (HX0 + HX1) / 2;
  { const FLC = (() => { const t = tileTex('#b4aa98', 'rgba(110,102,88,0.35)'); t.repeat.set(2, (AZ1 - HZ0) / 1.0); return lit(t, [110, 106, 96]); })();
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(AXE - HX0, AZ1 - HZ0), FLC); fl.rotation.x = -Math.PI / 2; fl.position.set((HX0 + AXE) / 2, floor + 0.003, (HZ0 + AZ1) / 2); g.add(fl);
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(AXE - HX0, AZ1 - HZ0), WHITE); cl.rotation.x = Math.PI / 2; cl.position.set((HX0 + AXE) / 2, floor + HH, (HZ0 + AZ1) / 2); g.add(cl);
    const WM = mat([244, 244, 240], 0.5);
    // walls: the west (the restrooms' doors cut in it), the east to the alcove (the program room's door), the alcove's, the end
    const RZ = 21.6, PZD = 17.6, DWD = 0.95;
    wallSeg(WM, HX0, HZ0, HX0, AZ1, 0, HH, [[RZ - HZ0 - DWD / 2, RZ - HZ0 + DWD / 2, 0, 2.15]]);
    wallSeg(WM, HX1, HZ0, HX1, HZ1, 0, HH, [[PZD - HZ0 - DWD / 2, PZD - HZ0 + DWD / 2, 0, 2.15]]);
    wallSeg(WM, HX1, HZ1, AXE, HZ1, 0, HH); wallSeg(WM, AXE, HZ1, AXE, AZ1, 0, HH, [[0.5, 1.5, 0, 2.15]]); wallSeg(WM, HX0, AZ1, AXE, AZ1, 0, HH);
    // the wainscot: oak panels to 0.95 m, a cap rail, a base
    const wains = (x, z0, z1, nx, cuts = []) => { let a = z0; for (const [c0, c1] of [...cuts, [z1, z1]]) { const b = Math.min(c0, z1); if (b - a > 0.05) { const m = (a + b) / 2, L = b - a;
        put(OAK, x + nx * 0.012, floor, m, 0.024, 0.95, L); put(OAKL, x + nx * 0.03, floor + 0.93, m, 0.05, 0.05, L + 0.02); put(mat([150, 112, 70], 0.32), x + nx * 0.02, floor, m, 0.03, 0.12, L);
        for (let zz = a + 0.05; zz < b; zz += 0.62) put(OAKL, x + nx * 0.026, floor + 0.12, zz, 0.012, 0.8, 0.06); } a = c1; } };
    wains(HX0, HZ0, AZ1, 1, [[RZ - DWD / 2 - 0.08, RZ + DWD / 2 + 0.08]]); wains(HX1, HZ0, HZ1, -1, [[PZD - DWD / 2 - 0.08, PZD + DWD / 2 + 0.08]]);
    { const along = (z, x0, x1, nz) => { put(OAK, (x0 + x1) / 2, floor, z + nz * 0.012, x1 - x0, 0.95, 0.024); put(OAKL, (x0 + x1) / 2, floor + 0.93, z + nz * 0.03, x1 - x0 + 0.02, 0.05, 0.05); }; along(AZ1, HX0, AXE, -1); along(HZ1, HX1, AXE, 1); }
    // the door casings: oak
    for (const [x, z, nx] of [[HX0, RZ, 1], [HX1, PZD, -1]]) { for (const k of [-1, 1]) put(OAKL, x + nx * 0.03, floor, z + k * (DWD / 2 + 0.04), 0.06, 2.2, 0.08); put(OAKL, x + nx * 0.03, floor + 2.15, z, 0.06, 0.09, DWD + 0.16); }
    // the restroom door, shut; its sign
    put(OAK, HX0 - 0.03, floor, RZ, 0.04, 2.14, DWD - 0.02); put(mat([190, 170, 120], 0.5), HX0 + 0.02, floor + 1.0, RZ - DWD / 2 + 0.12, 0.05, 0.03, 0.12);
    { const sg = tex(128, 96, (c, w, h) => { c.fillStyle = '#d6ccb8'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a342c'; c.font = 'bold 16px Arial'; c.textAlign = 'center'; c.fillText('RESTROOMS', w / 2, 80); c.beginPath(); c.arc(44, 24, 7, 0, 7); c.arc(84, 24, 7, 0, 7); c.fill(); c.fillRect(38, 34, 12, 28); c.beginPath(); c.moveTo(76, 62); c.lineTo(92, 62); c.lineTo(84, 34); c.fill(); });
      const q = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), lit(sg)); q.position.set(HX0 + 0.012, floor + 1.45, RZ - DWD / 2 - 0.3); q.rotation.y = Math.PI / 2; g.add(q); }
    // the program room through its open door: a bright room, a coloured rug, chairs, windows (seen, not walked)
    { const PX1 = 9.5, pz0 = PZD - 2.6, pz1 = PZD + 2.2, PW = mat([246, 244, 236], 0.5);
      const pf = new THREE.Mesh(new THREE.PlaneGeometry(PX1 - HX1, pz1 - pz0), mat([170, 176, 180], 0.35)); pf.rotation.x = -Math.PI / 2; pf.position.set((HX1 + PX1) / 2, floor + 0.002, (pz0 + pz1) / 2); g.add(pf);
      const pc = new THREE.Mesh(new THREE.PlaneGeometry(PX1 - HX1, pz1 - pz0), PW); pc.rotation.x = Math.PI / 2; pc.position.set((HX1 + PX1) / 2, floor + HH, (pz0 + pz1) / 2); g.add(pc);
      put(PW, PX1, floor, (pz0 + pz1) / 2, 0.1, HH, pz1 - pz0); put(PW, (HX1 + PX1) / 2, floor, pz0, PX1 - HX1, HH, 0.1); put(PW, (HX1 + PX1) / 2, floor, pz1, PX1 - HX1, HH, 0.1);
      const rt = tex(128, 128, (c, w, h) => { const C = ['#e85a8a', '#f2c84a', '#5ab4e0', '#7ac85a', '#f08a3a', '#a070d0']; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = C[(i * 3 + j * 5) % 6]; c.fillRect(i * 16, j * 16, 16, 16); } });
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshLambertMaterial({ map: rt, emissive: col([60, 60, 60]), emissiveMap: rt })); rug.rotation.x = -Math.PI / 2; rug.position.set(7.4, floor + 0.006, PZD); g.add(rug);
      for (const zz of [PZD - 1.2, PZD + 0.9]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), new THREE.MeshBasicMaterial({ color: col([214, 230, 240]) })); q.position.set(PX1 - 0.06, floor + 1.6, zz); q.rotation.y = -Math.PI / 2; g.add(q);
        for (const k of [-1, 1]) put(PINE, PX1 - 0.08, floor + 0.88, zz + k * 0.58, 0.06, 1.46, 0.06); put(PINE, PX1 - 0.08, floor + 0.86, zz, 0.08, 0.05, 1.22); put(PINE, PX1 - 0.08, floor + 2.3, zz, 0.06, 0.06, 1.22); put(PINE, PX1 - 0.08, floor + 1.6, zz, 0.05, 0.04, 1.1); }
      for (const [cx, cz] of [[8.4, PZD - 1.0], [8.4, PZD + 1.0], [6.9, PZD + 1.3]]) { put(mat([60, 110, 150], 0.35), cx, floor + 0.42, cz, 0.42, 0.05, 0.42); put(mat([60, 110, 150], 0.35), cx + 0.19, floor + 0.42, cz, 0.04, 0.42, 0.42); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(DARK, cx + a * 0.18, floor, cz + b * 0.18, 0.03, 0.42, 0.03); }
      // its oak door, glazed, stood open back into the hall, against the wall to the south of the opening
      const dz0 = PZD + DWD / 2; put(OAK, HX1 - 0.47, floor, dz0 + 0.02, DWD - 0.04, 2.12, 0.045).rotation.y = 0; const lf = g.children[g.children.length - 1]; lf.rotation.y = Math.PI / 2 - 0.25; lf.position.set(HX1 - 0.05 - Math.cos(0.25) * 0.0, floor + 1.06, dz0 + 0.47);
      put(mat([200, 222, 230], 0.8), HX1 - 0.1, floor + 1.15, dz0 + 0.47, 0.012, 0.9, 0.5).rotation.y = -0.25;
      blk(HX1 - 0.25, HX1, dz0, dz0 + 0.95); }
    // the donor board: dark green, gold title and columns of gilt names (unreadable at this scale), carved plaques; a bench under it
    { const z0 = 11.0, z1 = 18.4, bt = tex(1024, 160, (c, w, h) => { c.fillStyle = '#163a2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8b860'; c.font = 'italic bold 22px Georgia, serif'; c.fillText('Joy Road Society', 18, 30);
        c.globalAlpha = 0.85; for (let col2 = 0; col2 < 9; col2++) for (let r = 0; r < 15; r++) { let x = 18 + col2 * 112; const y = 46 + r * 7.4; for (let wd = 0; wd < 3; wd++) { const L = 10 + ((col2 * 31 + r * 17 + wd * 13) % 22); c.fillRect(x, y, L, 1.6); x += L + 4; } } c.globalAlpha = 1;
        for (const x of [380, 700]) { c.fillStyle = '#6a4a2e'; c.fillRect(x, 8, 34, 34); c.fillStyle = '#d8b860'; } });
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, 1.0), lit(bt, [120, 120, 120])); bd.position.set(HX0 + 0.035, floor + 1.15 + 0.5, (z0 + z1) / 2); bd.rotation.y = Math.PI / 2; g.add(bd);
      put(OAKL, HX0 + 0.03, floor + 1.1, (z0 + z1) / 2, 0.04, 0.05, z1 - z0 + 0.1); put(OAKL, HX0 + 0.03, floor + 2.15, (z0 + z1) / 2, 0.04, 0.05, z1 - z0 + 0.1);
      const bz = 14.7, BN = mat([214, 170, 112], 0.34); put(BN, HX0 + 0.3, floor + 0.42, bz, 0.42, 0.05, 1.9); put(mat([214, 204, 180], 0.4), HX0 + 0.3, floor + 0.47, bz, 0.4, 0.06, 1.8);
      for (let k = 0; k < 14; k++) put(BN, HX0 + 0.1, floor + 0.47, bz - 0.88 + k * 0.135, 0.03, 0.5, 0.025); put(BN, HX0 + 0.1, floor + 0.95, bz, 0.05, 0.05, 1.9);
      for (const k of [-1, 1]) { put(BN, HX0 + 0.3, floor + 0.62, bz + k * 0.95, 0.42, 0.04, 0.05); for (const a of [0.12, 0.48]) put(BN, HX0 + a, floor, bz + k * 0.9, 0.04, 0.42, 0.04); }
      blk(HX0, HX0 + 0.5, bz - 1.0, bz + 1.0); }
    // the gilt-framed painting by the restrooms; small framed prints east
    { const pt = tex(128, 160, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e8c890'); gr.addColorStop(0.5, '#c88858'); gr.addColorStop(1, '#4a5a6a'); c.fillStyle = '#e8e0c8'; c.fillRect(0, 0, w, h); c.fillStyle = gr; c.fillRect(22, 26, w - 44, 50); c.fillRect(22, 90, w - 44, 46); });
      const q = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), lit(pt)); q.position.set(HX0 + 0.04, floor + 1.65, 19.9); q.rotation.y = Math.PI / 2; g.add(q); put(mat([190, 156, 80], 0.5), HX0 + 0.025, floor + 1.14, 19.9, 0.04, 1.02, 0.82); }
    for (const z of [12.0, 13.2]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.55), mat([226, 230, 222], 0.5)); q.position.set(HX1 - 0.03, floor + 1.6, z); q.rotation.y = -Math.PI / 2; g.add(q); put(DARK, HX1 - 0.02, floor + 1.31, z, 0.02, 0.6, 0.46); }
    // a slanted display case on legs, coat hooks with coats
    { put(OAK, HX1 - 0.3, floor + 0.85, 11.1, 0.45, 0.12, 1.0).rotation.z = 0.2; put(mat([200, 222, 230], 0.7), HX1 - 0.3, floor + 0.98, 11.1, 0.42, 0.01, 0.95).rotation.z = 0.2; for (const [a, b] of [[-0.15, -0.45], [0.15, -0.45], [-0.15, 0.45], [0.15, 0.45]]) put(OAK, HX1 - 0.3 + a, floor, 11.1 + b, 0.04, 0.85, 0.04); blk(HX1 - 0.55, HX1, 10.55, 11.65);
      put(OAKL, HX1 - 0.03, floor + 1.6, 16.4, 0.04, 0.1, 0.9); for (const [z, c3] of [[16.1, [40, 50, 70]], [16.35, [200, 90, 40]], [16.6, [30, 30, 34]]]) put(mat(c3, 0.35), HX1 - 0.14, floor + 0.75, z, 0.2, 0.85, 0.22); }
    // the map of Mount Desert Island, painted: the island green and buff on a pale blue sea, its mountains shaded, Somes Sound,
    // the Cranberries, a compass rose, the Acadia badge; a light wood frame
    { const mt = tex(768, 512, (c, w, h) => { c.fillStyle = '#9cc8e4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; for (let y = 10; y < h; y += 14) { c.beginPath(); for (let x = 0; x < w; x += 12) c.lineTo(x, y + Math.sin(x * 0.08 + y) * 2); c.stroke(); }
        const BH = h * 0.94, BW = BH * 1.06, ox = w * 0.46 - BW / 2, oy = h * 0.03, X = u => ox + u * BW, Y = v => oy + v * BH;
        const P = (pts, fill) => { c.beginPath(); pts.forEach(([u, v], i) => i ? c.lineTo(X(u), Y(v)) : c.moveTo(X(u), Y(v))); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = '#3a6a8a'; c.lineWidth = 2; c.stroke(); };
        for (const q of MDI_OUTLINE.isl) P(q, '#dcdcae'); P(MDI_OUTLINE.mdi, '#d8dca8');
        c.save(); c.beginPath(); MDI_OUTLINE.mdi.forEach(([u, v], i) => i ? c.lineTo(X(u), Y(v)) : c.moveTo(X(u), Y(v))); c.closePath(); c.clip();
        for (const [u, v, r] of [[0.62, 0.42, 0.06], [0.56, 0.5, 0.05], [0.68, 0.5, 0.05], [0.6, 0.6, 0.045], [0.5, 0.42, 0.04], [0.42, 0.5, 0.05], [0.36, 0.58, 0.045], [0.46, 0.62, 0.04], [0.72, 0.6, 0.04]]) { const gr = c.createRadialGradient(X(u), Y(v), 2, X(u), Y(v), r * BW); gr.addColorStop(0, '#6e8450'); gr.addColorStop(1, 'rgba(150,170,110,0)'); c.fillStyle = gr; c.beginPath(); c.arc(X(u), Y(v), r * BW, 0, 7); c.fill(); }
        c.restore();
        c.fillStyle = '#2a3a4a'; c.font = 'bold 30px Georgia, serif'; c.textAlign = 'center'; ['M O U N T', 'D E S E R T', 'I S L A N D'].forEach((t2, i) => c.fillText(t2, w * 0.52, h * (0.32 + i * 0.12)));
        c.save(); c.translate(w * 0.88, h * 0.12); c.fillStyle = '#c84a3a'; for (let k = 0; k < 8; k++) { c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(0, 0); c.lineTo(6, 0); c.lineTo(0, k % 2 ? -26 : -40); c.closePath(); c.fill(); } c.restore();
        c.save(); c.translate(w * 0.84, h * 0.86); c.fillStyle = '#e8d8a0'; c.strokeStyle = '#6a4a2a'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 70, 36, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#3a2a1a'; c.font = 'bold 26px Georgia, serif'; c.textAlign = 'center'; c.fillText('ACADIA', 0, 9); c.restore();
        c.fillStyle = '#2a3a4a'; c.font = 'italic 16px Georgia, serif'; c.textAlign = 'left'; c.fillText('FRENCHMAN BAY', w * 0.78, h * 0.06); c.fillText('WESTERN BAY', w * 0.05, h * 0.12); c.fillText('ATLANTIC OCEAN', w * 0.62, h * 0.96); });
      const MW = 1.65, MH = 1.1, MZ = 20.9; const q = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), lit(mt, [140, 140, 140])); q.position.set(HX1 - 0.035, floor + 1.15 + MH / 2, MZ); q.rotation.y = -Math.PI / 2; g.add(q);
      put(OAKL, HX1 - 0.02, floor + 1.12, MZ, 0.03, MH + 0.06, MW + 0.06); }
    // the alcove at the end: a low oak cabinet, two plants on the floor by it, the little framed map over it, the exit sign
    { put(OAK, (HX0 + AXE) / 2 - 0.3, floor, AZ1 - 0.28, 1.6, 0.8, 0.45); put(OAKL, (HX0 + AXE) / 2 - 0.3, floor + 0.8, AZ1 - 0.28, 1.66, 0.04, 0.5); blk(HX0, AXE - 0.4, AZ1 - 0.55, AZ1);
      for (const [px, s] of [[HX0 + 0.5, 1.0], [AXE - 0.35, 1.3]]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.35, 14), mat([120, 90, 60], 0.35)); pot.position.set(px, floor + 0.175 + (s < 1.1 ? 0.84 : 0), AZ1 - 0.45); g.add(pot);
        for (let k = 0; k < 12; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 8, 6), mat([46, 110, 56], 0.35)); lf.scale.set(0.35, 1.6, 0.2); lf.position.set(px + Math.cos(k * 0.52) * 0.16 * s, pot.position.y + 0.35 * s, AZ1 - 0.45 + Math.sin(k * 0.52) * 0.16 * s); lf.rotation.set(Math.sin(k) * 0.5, k * 0.52, Math.cos(k) * 0.6); g.add(lf); } }
      { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), mat([150, 190, 214], 0.5)); q.position.set(HM, floor + 1.55, AZ1 - 0.03); q.rotation.y = Math.PI; g.add(q); put(OAKL, HM, floor + 1.27, AZ1 - 0.02, 0.76, 0.56, 0.02); }
      const ex = tex(64, 32, (c, w, h) => { c.fillStyle = '#f4f0e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#d02a20'; c.font = 'bold 20px Arial'; c.textAlign = 'center'; c.fillText('EXIT', w / 2, 23); });
      const eq = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: ex })); eq.position.set(HM, floor + 2.45, AZ1 - 0.04); eq.rotation.y = Math.PI; g.add(eq);
      put(OAK, AXE - 0.03, floor, HZ1 + 1.0, 0.05, 2.14, 0.98); }   // (the side door, shut)
    // the strip lights, hung on rods
    for (let z = HZ0 + 1.6; z < AZ1 - 0.5; z += 3.4) { put(WHITE, HM, floor + HH - 0.42, z, 0.3, 0.07, 1.2); const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.14), BOWL); lb.rotation.x = Math.PI / 2; lb.position.set(HM, floor + HH - 0.425, z); g.add(lb);
      for (const k of [-0.5, 0.5]) put(WHITE, HM, floor + HH - 0.36, z + k, 0.01, 0.36, 0.01); }
    { const pl = new THREE.PointLight(col([255, 248, 236]), 0.9, 12, 1.4); pl.position.set(HM, floor + 2.3, (HZ0 + AZ1) / 2); g.add(pl); } }
  // books: one instanced mesh
  if (books.length) { const unit = new THREE.BoxGeometry(1, 1, 1); unit.translate(0, 0.5, 0); const I = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: col([60, 54, 46]) }), books.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    books.forEach(([x, y, z, t, h, d, c, alongX], i) => { I.setMatrixAt(i, m4.compose(p.set(x, y, z), q, alongX ? sc.set(t, h, d) : sc.set(d, h, t))); I.setColorAt(i, col(c)); }); g.add(I); }
  // ════ (v1313) upstairs, walked (bay3d.js goStair, from the stair's foot to its head): the user, "2nd floor, back"; "go up the
  // stairs and it's on your right"; "partway down the hall, facing out the window on the opposite side of the building from the
  // front entrance". Their photographs 38-43: the landing at the head of the stair (a tall window, a bookcase); the hall south
  // from it past the opening (its railing, green balusters, an oak rail; the teen floor's counter and stools east); and the
  // Garden Room, through an oak door with a glass panel and its paper sign: a drop ceiling with slot lights, grey carpet, cream
  // walls, curtained windows along the back wall, three windows close together at its far end with a pine table before them,
  // a plant on a stand, bookcases; a long pine table and chairs, a teal wingback, a side table with a lamp and a poinsettia;
  // on the wall by the door the trophy cabinet on its tall legs, the plaque of the Louisa Vaughan Conrad Garden Room, a filing cabinet
  const ublocks = [], uwins = [], ublk = (x0, x1, z0, z1) => ublocks.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);
  const GX0 = SX0, GX1 = -2.4, GZ0 = -2.2, GZ1 = SZ1, GD = -1.2, GDW = 0.95, GC = UP + 2.6, FU = floor + UP;
  { // the floor up there: the same carpet squares, the opening and the stair well cut out of it
    const t = tileTex('#8e8676', 'rgba(70,66,58,0.4)'); const sh = new THREE.Shape(); sh.moveTo(SX0, -SZ0); sh.lineTo(SX1, -SZ0); sh.lineTo(SX1, -SZ1); sh.lineTo(SX0, -SZ1); sh.lineTo(SX0, -SZ0);
    for (const H of [OP, ST]) { const hole = new THREE.Path(); hole.moveTo(H.x0, -H.z0); hole.lineTo(H.x0, -H.z1); hole.lineTo(H.x1, -H.z1); hole.lineTo(H.x1, -H.z0); hole.lineTo(H.x0, -H.z0); sh.holes.push(hole); }
    const fg = new THREE.ShapeGeometry(sh); fg.rotateX(Math.PI / 2); fg.scale(1, 1, -1); const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.0, uv.getY(i) / 1.0);
    const fm = new THREE.Mesh(fg, lit(t, [168, 162, 150])); fm.material.side = THREE.DoubleSide; fm.position.y = FU + 0.004; g.add(fm); }
  // the Garden Room's walls: east onto the hall (its door), north onto the landing
  wallSeg(CREAM, GX1, GZ0, GX1, GZ1, UP, UH, [[GD - GDW / 2 - GZ0, GD + GDW / 2 - GZ0, 0, 2.12]]); wallSeg(CREAM, GX0, GZ0, GX1, GZ0, UP, UH);
  for (const [x0, z0, x1, z1] of [[GX1, GZ0, GX1, GZ1], [GX0, GZ0, GX1, GZ0]]) { const L = Math.hypot(x1 - x0, z1 - z0); const k = put(OAK, (x0 + x1) / 2, FU, (z0 + z1) / 2, x0 === x1 ? 0.16 : L, 0.12, x0 === x1 ? L : 0.16); }
  { // the door: oak casing; the leaf stood open into the room, its glass panels, the sign in the upper one
    for (const k of [-1, 1]) put(OAKL, GX1, FU, GD + k * (GDW / 2 + 0.04), 0.2, 2.2, 0.08); put(OAKL, GX1, FU + 2.12, GD, 0.2, 0.1, GDW + 0.16);
    const L = new THREE.Group(); L.position.set(GX1 - 0.05, FU, GD + GDW / 2); L.rotation.y = Math.PI / 2 - 0.1; g.add(L);
    const B = (M, u, y, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); k.position.set(-u, y + h / 2, 0); L.add(k); };
    const GL = new THREE.MeshBasicMaterial({ color: col([200, 214, 222]), transparent: true, opacity: 0.4 });
    B(OAK, GDW / 2, 0, GDW - 0.04, 0.5, 0.045); B(OAK, GDW / 2, 1.0, GDW - 0.04, 0.22, 0.045); B(OAK, GDW / 2, 1.98, GDW - 0.04, 0.12, 0.045); B(OAK, 0.1, 0, 0.16, 2.1, 0.045); B(OAK, GDW - 0.1, 0, 0.16, 2.1, 0.045);
    B(GL, GDW / 2, 0.5, GDW - 0.36, 0.5, 0.01); B(GL, GDW / 2, 1.22, GDW - 0.36, 0.76, 0.01); B(mat([170, 172, 176], 0.4), GDW - 0.12, 0.98, 0.03, 0.14, 0.08);
    const sg = tex(160, 200, (c, w, h) => { c.fillStyle = '#f6f6f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; c.textAlign = 'center'; c.font = '12px sans-serif'; c.fillText('Welcome', w / 2, 30); c.font = 'bold 22px sans-serif'; c.fillText('Garden Room', w / 2, 60);
      c.font = '9px sans-serif'; ['Please no phone calls, food or drink', 'This is a quiet space for use', 'by patrons 18 and older', 'Collections will be accessible', 'to all at all times', 'This room is NOT available', 'for private use'].forEach((t2, i) => c.fillText(t2, w / 2, 86 + i * 15)); });
    for (const sd of [1, -1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.42), new THREE.MeshLambertMaterial({ map: sg, emissive: col([150, 150, 150]), emissiveMap: sg })); q.position.set(-GDW / 2, 1.62, sd * 0.03); if (sd < 0) q.rotation.y = Math.PI; L.add(q); }
    ublk(GX1 - 0.2, GX1, GD + GDW / 2, GD + GDW / 2 + 0.95); }
  // its drop ceiling, the slot lights in it, a light to see by
  { const CT = tex(128, 128, (c, w, h) => { c.fillStyle = '#efeee8'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,148,140,0.5)'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); }); CT.repeat.set((GX1 - GX0) / 0.6, (GZ1 - GZ0) / 1.2);
    const c2 = new THREE.Mesh(new THREE.PlaneGeometry(GX1 - GX0, GZ1 - GZ0), lit(CT, [176, 174, 168])); c2.material.side = THREE.DoubleSide; c2.rotation.x = Math.PI / 2; c2.position.set((GX0 + GX1) / 2, floor + GC, (GZ0 + GZ1) / 2); g.add(c2);
    for (const x of [GX0 + 1.3, GX1 - 1.1]) { const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.1, GZ1 - GZ0 - 1.4), new THREE.MeshBasicMaterial({ color: col([255, 250, 236]) })); sl.rotation.x = Math.PI / 2; sl.position.set(x, floor + GC - 0.01, (GZ0 + GZ1) / 2); g.add(sl); }
    const pl = new THREE.PointLight(col([255, 246, 230]), 1.0, 12, 1.3); pl.position.set((GX0 + GX1) / 2, floor + GC - 0.4, (GZ0 + GZ1) / 2); g.add(pl);
    const pl2 = new THREE.PointLight(col([255, 246, 230]), 0.8, 10, 1.3); pl2.position.set(-3.6, floor + UH - 0.6, -5.0); g.add(pl2); }
  // the windows: along the back wall, curtained (pale panels printed with ferns), and the three close together at the far end
  { const SKY = tex(64, 96, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a8cbe8'); gr.addColorStop(0.55, '#dceaf2'); gr.addColorStop(0.58, '#5a7a4a'); gr.addColorStop(1, '#7a8a6a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const dayWin = (x, z, nx, nz, w, y0, h, tr) => { const G = new THREE.Group(); G.position.set(x, floor, z); G.rotation.y = Math.atan2(nx, nz); g.add(G);
      const B = (M, u, y, ww, hh, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), M); k.position.set(u, y + hh / 2, d / 2); G.add(k); };
      B(new THREE.MeshBasicMaterial({ map: SKY }), 0, y0, w, h + tr + 0.06, 0.01); for (const sd of [-1, 1]) B(PINE, sd * (w / 2 + 0.05), y0 - 0.02, 0.1, h + tr + 0.14, 0.06); B(PINE, 0, y0 + h + tr + 0.06, w + 0.24, 0.12, 0.06); B(PINEL, 0, y0 - 0.06, w + 0.2, 0.05, 0.16);
      B(PINE, 0, y0 + h, w, 0.07, 0.05); B(PINE, 0, y0 + h / 2, w, 0.05, 0.04); B(PINE, 0, y0, 0.05, h, 0.04); }; const FERN = tex(64, 256, (c, w, h) => { c.fillStyle = '#eeeae0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a9a7a'; c.lineWidth = 2; for (let y = 20; y < h; y += 52) { const x = (y / 52) % 2 ? 20 : 44; c.beginPath(); c.moveTo(x, y + 40); c.lineTo(x, y); c.stroke(); for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(x, y + 6 + k * 5); c.lineTo(x - 9 + k, y + k * 5); c.moveTo(x, y + 6 + k * 5); c.lineTo(x + 9 - k, y + k * 5); c.stroke(); } } });
    const CUR = new THREE.MeshLambertMaterial({ map: FERN, emissive: col([90, 88, 84]), emissiveMap: FERN }), ROD = mat([150, 112, 70], 0.35);
    for (const z of [0.0, 2.65, 5.3]) { dayWin(GX0 + 0.02, z, 1, 0, 1.1, UP + 0.75, 1.45, 0.3);
      for (const k of [-1, 1]) put(CUR, GX0 + 0.1, FU + 0.55, z + k * 0.76, 0.04, 2.0, 0.32); put(ROD, GX0 + 0.13, FU + 2.6 - 0.12, z, 0.03, 0.03, 2.1);
      uwins.push({ x: GX0, z, nx: 1, nz: 0, half: 0.55, y0: FU + 0.75, y1: FU + 2.5, stand: { u: GX0 + 1.0, v: z } }); }
    for (const x of [-5.45, -4.35, -3.25]) { dayWin(x, GZ1 - 0.02, 0, -1, 0.95, UP + 0.8, 1.45, 0.3); uwins.push({ x, z: GZ1, nx: 0, nz: -1, half: 0.48, y0: FU + 0.8, y1: FU + 2.5, stand: { u: x, v: GZ1 - 1.0 } }); }
    dayWin(GX0 + 0.02, -5.0, 1, 0, 0.95, UP + 0.5, 2.1, 0.45); uwins.push({ x: GX0, z: -5.0, nx: 1, nz: 0, half: 0.48, y0: FU + 0.5, y1: FU + 3.0, stand: { u: GX0 + 1.0, v: -5.0 } }); }   // (the landing's tall window, picture 43)
  // the furniture: pine tables and ladder-back chairs, the wingback, the side table, the plant stand, bookcases, the trophy cabinet
  { const PN = mat([214, 166, 106], 0.34), PND = mat([186, 136, 80], 0.34), TEAL = mat([70, 128, 128], 0.42);
    const chair = (x, z, a) => { const C = new THREE.Group(); C.position.set(x, FU, z); C.rotation.y = a; g.add(C); const B = (u, y, v, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), PND); k.position.set(u, y + h / 2, v); C.add(k); };
      B(0, 0.44, 0, 0.42, 0.04, 0.4); for (const [u, v] of [[-0.18, -0.17], [0.18, -0.17]]) B(u, 0, v, 0.035, 0.44, 0.035); for (const u of [-0.18, 0.18]) B(u, 0, 0.18, 0.035, 0.98, 0.035); for (const y of [0.6, 0.74, 0.88]) B(0, y, 0.18, 0.36, 0.05, 0.025); };
    const table = (x, z, w, d, n) => { put(PN, x, FU + 0.72, z, w, 0.05, d); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(PND, x + a * (w / 2 - 0.08), FU, z + b * (d / 2 - 0.08), 0.08, 0.72, 0.08);
      for (let k = 0; k < n; k++) { const zz = z - d / 2 + d * (k % (n / 2) + 0.5) / (n / 2), s = k < n / 2 ? -1 : 1; chair(x + s * (w / 2 + 0.3), zz, s < 0 ? Math.PI / 2 : -Math.PI / 2); }
      ublk(x - w / 2 - 0.35, x + w / 2 + 0.35, z - d / 2 - 0.05, z + d / 2 + 0.05); };
    table(-4.35, 7.4, 0.95, 1.7, 4);   // (before the end windows, picture 38)
    table(-4.2, 1.0, 0.95, 2.0, 6);    // (the long one, pictures 40, 41)
    { const wx = -5.55, wz = 3.5, W = new THREE.Group(); W.position.set(wx, FU, wz); W.rotation.y = Math.PI / 2 - 0.35; g.add(W); const B = (u, y, v, w, h, d) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), TEAL); k.position.set(u, y + h / 2, v); W.add(k); };
      B(0, 0, 0, 0.8, 0.42, 0.78); B(0, 0.42, -0.04, 0.6, 0.12, 0.66); B(0, 0.42, -0.36, 0.8, 0.82, 0.16); for (const s of [-1, 1]) { B(s * 0.36, 0.42, 0, 0.12, 0.26, 0.74); B(s * 0.34, 0.68, -0.26, 0.2, 0.52, 0.18); }
      const cu = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.12), mat([234, 226, 206], 0.5)); cu.position.set(0, 0.72, -0.22); W.add(cu); ublk(wx - 0.45, wx + 0.45, wz - 0.45, wz + 0.45); }
    { const sx = GX0 + 0.3, sz = 5.3; put(PN, sx, FU + 0.72, sz, 0.42, 0.04, 0.95); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(PND, sx + a * 0.17, FU, sz + b * 0.42, 0.04, 0.72, 0.04);
      put(mat([180, 150, 110], 0.4), sx, FU + 0.76, sz + 0.25, 0.06, 0.34, 0.06); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.2, 14, 1, true), mat([240, 232, 210], 0.5)); sh.material.side = THREE.DoubleSide; sh.position.set(sx, FU + 1.18, sz + 0.25); g.add(sh);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.14, 12), mat([200, 196, 186], 0.4)); pot.position.set(sx, FU + 0.81, sz - 0.18); g.add(pot); for (let k = 0; k < 7; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(k % 2 ? [196, 40, 50] : [50, 100, 50], 0.4)); lf.position.set(sx + Math.cos(k) * 0.1, FU + 0.95 + (k % 3) * 0.04, sz - 0.18 + Math.sin(k) * 0.1); lf.scale.y = 0.5; g.add(lf); }
      ublk(GX0, sx + 0.25, sz - 0.5, sz + 0.5); }
    { const px = GX1 - 0.45, pz = GZ1 - 0.45; put(PND, px, FU, pz, 0.28, 0.85, 0.28); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.2, 12), mat([170, 140, 100], 0.4)); pot.position.set(px, FU + 0.95, pz); g.add(pot);
      for (let k = 0; k < 9; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat([70, 120, 70], 0.38)); lf.position.set(px + Math.cos(k * 2.4) * 0.22, FU + 1.1 + (k % 3) * 0.1, pz + Math.sin(k * 2.4) * 0.22); lf.scale.y = 0.55; g.add(lf); } ublk(px - 0.25, px + 0.25, pz - 0.25, pz + 0.25); }
    shelves(PINE, PINEL, 'z', GX1 - 0.17, 4.9, 8.4, -1, 1.9, 6, 1.1, false, UP); ublk(GX1 - 0.36, GX1, 4.9, 8.4);
    { const cx = -4.6, cz = GZ0 + 0.22, MAP = mat([214, 160, 96], 0.34), GL = new THREE.MeshBasicMaterial({ color: col([210, 224, 230]), transparent: true, opacity: 0.35 });   // (picture 39)
      for (const a of [-1, 1]) for (const b of [-1, 1]) put(MAP, cx + a * 0.42, FU, cz + b * 0.1, 0.04, 0.75, 0.04); put(MAP, cx, FU + 0.75, cz, 1.0, 0.12, 0.34); put(MAP, cx, FU + 0.87, cz - 0.05, 0.96, 1.15, 0.24); put(GL, cx, FU + 0.92, cz + 0.08, 0.86, 1.05, 0.01); put(MAP, cx, FU + 2.02, cz, 1.06, 0.1, 0.34);
      for (const [dx, y, r] of [[-0.25, 1.4, 0.09], [0.0, 1.45, 0.11], [0.25, 1.4, 0.09], [-0.15, 1.0, 0.1], [0.2, 1.0, 0.08]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.6, 0.2, 14), mat([200, 202, 206], 0.75)); cup.position.set(cx + dx, FU + y, cz - 0.02); g.add(cup); }
      const pq = tex(256, 96, (c, w, h) => { c.fillStyle = '#4a2a18'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8d8a8'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.fillText('The Louisa Vaughan Conrad Garden Room', w / 2, 24); c.font = '9px Georgia, serif'; for (let k = 0; k < 6; k++) c.fillRect(20, 38 + k * 9, w - 40, 2); });
      const q = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.32), lit(pq, [130, 120, 110])); q.position.set(-5.75, FU + 1.75, GZ0 + 0.02); g.add(q);
      put(mat([60, 40, 30], 0.3), -5.85, FU + 1.0, GZ0 + 0.015, 0.4, 0.5, 0.02); put(mat([214, 204, 186], 0.5), -5.85, FU + 1.05, GZ0 + 0.03, 0.3, 0.4, 0.01);
      put(mat([196, 192, 176], 0.45), -3.65, FU, GZ0 + 0.32, 0.46, 1.35, 0.6); for (let k = 0; k < 4; k++) put(mat([150, 150, 146], 0.5), -3.65, FU + 0.25 + k * 0.32, GZ0 + 0.63, 0.14, 0.02, 0.02);
      ublk(cx - 0.55, cx + 0.55, GZ0, GZ0 + 0.4); ublk(-3.9, -3.4, GZ0, GZ0 + 0.65); }
    // the teen floor's counter along the opening's north rail, stools before it
    { put(OAK, (OP.x0 + OP.x1) / 2 + 0.3, FU + 0.98, OP.z0 - 0.22, 2.6, 0.04, 0.42); for (const x of [-1.0, 1.0]) put(WHITE, (OP.x0 + OP.x1) / 2 + 0.3 + x, FU, OP.z0 - 0.22, 0.06, 0.98, 0.36);
      for (const x of [0.4, 1.5, 2.6]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 16), mat([176, 110, 60], 0.35)); st.position.set(x, FU + 0.72, OP.z0 - 0.75); g.add(st); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; put(mat([176, 110, 60], 0.35), x + Math.cos(a) * 0.12, FU, OP.z0 - 0.75 + Math.sin(a) * 0.12, 0.03, 0.72, 0.03); } }
      ublk(OP.x0, OP.x1 + 0.2, OP.z0 - 0.45, OP.z0); } }
  // where you can stand up there: the landing, the hall, round the opening (not through its railing), the Garden Room by its door
  const UM = 0.36, uarea = (x, z) => {
    if (x >= GX0 + UM && x <= GX1 - UM && z >= GZ0 + UM && z <= GZ1 - UM) return true;
    if (Math.abs(z - GD) < GDW / 2 && x > GX1 - UM - 0.05 && x < GX1 + UM + 0.05) return true;
    if (x < GX1 + 0.12 && z > GZ0 - 0.12) return false;
    if (x >= ST.x0 - 0.1 && x <= ST.x1 + 0.25 && z <= ST.z1 + 0.25) return false;
    if (x >= OP.x0 - 0.25 && x <= OP.x1 + 0.25 && z >= OP.z0 - 0.25 && z <= OP.z1 + 0.25) return false;
    return x >= SX0 + UM && x <= SX1 - UM && z >= SZ0 + UM && z <= SZ1 - UM; };
  const up = { room: { x0: SX0 + 0.3, x1: SX1 - 0.3, z0: SZ0 + 0.2, z1: SZ1 - 0.3 }, area: uarea, blocks: ublocks, floor: FU, wins: uwins,
    stairs: [{ x0: ST.x0, x1: ST.x0 + 1.4, z0: ST.z0 + 0.2, z1: ST.z1 + 0.3, to: 'Northeast Harbor Library', at: { x: 1.35, z: -7.55, dx: 1, dz: 0.25 } }] };
  const stairs = [{ x0: ST.x1 - 0.3, x1: ST.x1 + 0.45, z0: ST.z0 + 0.25, z1: ST.z1 - 0.25, to: 'neh-up', at: { x: -5.2, z: -6.1, dx: 0.25, dz: 1 } }];
  // where you can stand: the reading room (the round end and the straight run), the stacks, the doorway between
  const M = 0.36, area = (x, z) => {
    if (z <= PZ - M && z >= AZ && x >= XL + M && x <= XR - M) return true;
    if (z < AZ && Math.hypot(x - AX, z - AZ) <= AR - M) return true;
    if (x > DW.x0 + 0.2 && x < DW.x1 - 0.2 && z > PZ - M - 0.05 && z < SZ0 + M + 0.05) return true;
    if (x > SX1 - M - 0.05 && x < SX1 && Math.abs(z - door.at) < door.w / 2 - 0.2) return true;
    if (x >= ST.x0 - 0.1 && x <= ST.x1 + 0.1 && z >= ST.z0 && z <= ST.z1) return false;   // (the stair)
    if (x >= HX0 + M && x <= HX1 - M && z >= SZ1 - M - 0.1 && z <= AZ1 - M) return true;   // (v1309: the hall)
    if (x >= HX0 + M && x <= AXE - M && z >= HZ1 + M && z <= AZ1 - M) return true;
    return x >= SX0 + M && x <= SX1 - M && z >= SZ0 + M && z <= SZ1 - M; };
  blk(ST.x0 - 0.05, ST.x1 + 0.05, ST.z0, ST.z1);
  return { group: g, room: { x0: SX0 + 0.3, x1: SX1 - 0.3, z0: AZ - AR + 0.3, z1: AZ1 - 0.3 }, area, blocks, floor, wins, ceil: floor + UH, stairs, up };
}
