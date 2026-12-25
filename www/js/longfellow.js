// The Longfellow Bridge's line, heights and roads (v1363), shared by her model (bostonlandmarks2.js) and by bridges3d.js, which runs
// the cars and gives the Red Line its height on her. In her own frame: s metres from the Cambridge end toward Boston, t to the north.
export const LF = { lon: -71.0793, lat: 42.36185, ang: -5.713 };
const KX = 82270, KY = 111120, C = Math.cos(LF.ang * Math.PI / 180), S = Math.sin(LF.ang * Math.PI / 180);
export const place = (s, t) => [LF.lon + (s * C - t * S) / KX, LF.lat + (s * S + t * C) / KY];
const along = T => s => { let i = 0; while (i < T.length - 2 && s > T[i + 1][0]) i++; const [a, y] = T[i], [b, z] = T[i + 1], u = Math.max(0, Math.min(1, (s - a) / (b - a))); return y + (z - y) * u; };
// the roadway above the sea: her middle from the mapped piers (13.7 m) and photographs, her ends off the USGS's ground
export const roadY = along([[0, 5.2], [20, 5.8], [46, 7], [87, 9.2], [131, 10.7], [176, 11.8], [227, 12.5], [285, 12.9], [322, 13], [359, 12.9], [419, 12.2], [470, 11], [517, 9.6], [557, 8.4], [598, 7.2], [620, 5.9], [642, 4.95]]);
export const railY = s => Math.max(roadY(s), s > 517 ? 8.6 + Math.max(0, 1 - (s - 517) / 60) : 0);
export function lay(wx, wz) {
  const line = (t, y, a, b, back) => { const P = []; for (let s = a; s <= b + 0.1; s += (b - a) / 40) { const [lo, la] = place(s, t); P.push({ x: wx(lo), z: wz(la), h: y(s) + 0.05, lon: lo, lat: la }); } return back ? P.reverse() : P; };
  const B = { name: 'Longfellow Bridge', short: 'Longfellow Bridge', w: 7.6, v: 12 }, mid = place(322, -4.5);
  return { rail: line(-4.6, railY, 4, 641), roads: [[line(4.2, roadY, 2, 642, true), B], [line(-13, roadY, 2, 642), { ...B }]], place: { name: 'Longfellow Bridge', x: wx(mid[0]), z: wz(mid[1]), az: (90 - LF.ang) * Math.PI / 180, L: 640, big: true } };
}
