// Buildings for the posters, in more detail than Bird's-eye's (terrain3d.js buildTown, which stays as it is for the
// app): the same data (www/data/buildings/*.json: footprints, eave and roof heights, wall colours), drawn with
//   - facades by kind: brick, brownstone, limestone, buff brick, concrete with punched windows in storeys; glass
//     curtain walls on the tall towers, reflecting the sky;
//   - a shopfront storey at the street, a cornice on the older masonry buildings;
//   - the roofline: wooden water tanks on mid-rise masonry (New York's), mechanical penthouses on the tall.
// Landmarks, gabled houses and the piers are left to buildTown.
//   buildTownHD(T, { buildTown, wx, wz, envMap, seed }) → a Group
import * as THREE from 'three';

const STOREY = 3.4, BAY = 3.0, GF = 4.6, CELLS = 8;   // (a facade texture: 8 bays x 8 storeys)

// the palettes: [name, wall colour, window style] (style: 'punched' tall windows in masonry, 'band' ribbon windows)
const MASONRY = [
  ['red brick', '#8b4a35', 'punched'], ['brown brick', '#6f4c3c', 'punched'], ['brownstone', '#5f4637', 'punched'],
  ['buff brick', '#b39a76', 'punched'], ['limestone', '#c4b9a2', 'punched'], ['white brick', '#d2ccbf', 'punched'],
  ['grey concrete', '#9a978f', 'band'], ['dark brick', '#4e3a33', 'punched'],
  // (only by name or place, never by colour:)
  ['warehouse brick', '#7a3f2f', 'arched'], ['church brick', '#8b4a35', 'church'], ['white grid', '#e6e3dc', 'grid'], ['deco limestone', '#cdc4b0', 'deco'], ['pier shed', '#dcd3bf', 'shed'], ['screen', '#e4e4df', 'screen'],
];
const NEAR_N = 8;   // (the palettes chosen by wall colour)
const GLASS = [['blue-grey glass', '#5a7384'], ['green-grey glass', '#5d756f'], ['dark glass', '#46586a'], ['silver glass', '#8b98a2']];

// what some of the buildings in view are faced with (their names from the data; the data's wall colours are only a
// few stock tones)
const FACED = { 'Daniel Patrick Moynihan United States Courthouse': 'limestone', 'Confucius Plaza': 'buff brick', 'Clocktower Building': 'limestone',
  'Gair Building': 'buff brick', 'Olympia Dumbo': 'silver glass', 'J Condos': 'blue-grey glass', 'Two Bridges Tower': 'red brick', 'Chatham Green': 'buff brick',
  'Brooklyn Property Clerk': 'red brick', 'Bridgeview Dumbo': 'grey concrete', 'Manhattan Municipal Building': 'limestone', 'Woolworth Building': 'limestone',
  'One Manhattan Square': 'silver glass', '8 Spruce Street': 'silver glass', 'Beekman Tower': 'silver glass', '375 Pearl': 'limestone', 'Pier 17': 'silver glass' };
// the towers drawn in tiers (heights in m from published figures; the setbacks' plan sizes approximate):
//   tiers [from, to, scale of the footprint]; taper [from, to, scale at foot, at top, steps]; spikes [from, to, radius
//   at foot, at top, kind]
const SHAPED = {
  'Empire State Building': { fac: 'deco limestone', tiers: [[0, 26, 1], [26, 85, 0.84], [85, 125, 0.72], [125, 265, 0.58], [265, 320, 0.48]],
    spikes: [[320, 373, 9, 6.5, 'deco'], [373, 381, 4.5, 3.5, 'steel'], [381, 443, 1.2, 0.3, 'steel']] },   // roof 381 m, the observatory at the 86th (320 m), the antenna to 443
  'Chrysler Building': { fac: 'white brick', tiers: [[0, 60, 1], [60, 95, 0.82], [95, 195, 0.6]],
    spikes: [[195, 210, 15, 13.5, 'steel'], [210, 224, 13.5, 11.5, 'steel'], [224, 238, 11.5, 9.2, 'steel'], [238, 251, 9.2, 6.8, 'steel'], [251, 263, 6.8, 4.4, 'steel'], [263, 274, 4.4, 2.2, 'steel'], [274, 319, 1.4, 0.15, 'steel']] },   // the crown's terraced arches to 274 m, the spire to 319
  'One Vanderbilt': { fac: 'silver glass', taper: [0, 397, 1, 0.55, 14], spikes: [[397, 427, 1.6, 0.25, 'steel']] },   // tapering, roof 397 m, spire 427
  '270 Park Avenue': { fac: 'silver glass', tiers: [[0, 300, 1], [300, 350, 0.86], [350, 395, 0.72], [395, 423, 0.56]] },   // 423 m, stepping back at the top
  'Central Park Tower': { fac: 'blue-grey glass', tiers: [[0, 472, 1]] },   // 472 m
  '432 Park Avenue': { fac: 'white grid', tiers: [[0, 426, 1]] },   // 426 m, the white grid
  'Bank of America Tower': { fac: 'blue-grey glass', taper: [0, 288, 1, 0.7, 10], spikes: [[288, 366, 1.8, 0.3, 'steel']] },   // roof 288 m, spire 366
  'One World Trade Center': { fac: 'silver glass', taper: [0, 417, 1, 0.71, 12], spikes: [[417, 541, 2.2, 0.4, 'steel']] },   // 1,776 ft with the spire
  'One Manhattan Square': { fac: 'silver glass', tiers: [[0, 236, 1], [236, 258, 0.88]] },   // 847 ft (258 m), 2019
  // Boston: Park Street Church (1809; its steeple 217 ft, 66 m: brick to the roof, then white wooden stages, a spire),
  // the State House (Bulfinch, 1798; its dome 53 ft across, gilded, about 155 ft up with the lantern): the stages'
  // sizes drawn approximate
  'Park Street Church': { fac: 'church brick', tiers: [[0, 17, 1]], at: [-71.06191, 42.35679], steeple: true },
  // (the State House: its later white marble wings as the footprint's walls; Bulfinch's red brick front, its arcade,
  // colonnade and pediment, the dome on its drum, the lantern, by statehouse() below)
  // Portsmouth NH: North Church (Towle & Foster, 1854-55), brick, its steeple 175 ft (53 m) over the street (the 2006-07
  // restoration's contractor; one source): drawn in Park Street Church's form at 0.8 (its stages approximate)
  'North Church of Portsmouth': { fac: 'church brick', tiers: [[0, 14, 1]], steeple: 0.8 },
  // Portsmouth NH: St John's Church (1807, attributed to Alexander Parris), brick over the river on Chapel Street: its
  // square tower carrying a white belfry, a green dome and a gilt finial (photographs from Badger's Island); the
  // stages' heights drawn approximate, about 28 m (no published figure found)
  "Saint John's Episcopal Church": { fac: 'church brick', tiers: [[0, 11.2, 1]], spikes: [[11.2, 19, 3.2, 3.2, 'brick4'], [19, 24, 2.5, 2.3, 'white8'], [24, 26.6, 2.3, 2.3, 'vdome'], [26.6, 28.2, 0.35, 0.08, 'gold']] },
  'Massachusetts State House': { fac: 'limestone', tiers: [[0, 17, 1]], at: [-71.0637, 42.35815], statehouse: 155 },
  // San Francisco (the Bay poster): heights from published figures; the tapers' and crowns' plan sizes approximate
  'Salesforce Tower': { fac: 'silver glass', taper: [0, 296, 1, 0.84, 12], crown: [296, 326, 0.83, 'screen'] },   // 1,070 ft, its open crown over the roof
  '181 Fremont Tower': { fac: 'silver glass', taper: [0, 213, 1, 0.78, 8], spikes: [[213, 245, 1.2, 0.2, 'steel']] },   // 802 ft with its spire
  'San Francisco Ferry Building': { fac: 'limestone', tiers: [[0, 17, 1]], at: [-122.39388, 37.79540], clock: [17, 52, 13], spikes: [[52, 60, 5.6, 5.6, 'white4'], [60, 67, 3.9, 3.9, 'white4'], [67, 74.7, 3.3, 0.3, 'white4']] },   // 1898; its tower 245 ft
  // the Transamerica Pyramid (William Pereira, 1972): 48 floors tapering from about 53 m square to about 14 m, its
  // aluminium-clad spire to 853 ft (260 m); white precast quartz (the data's footprint is its plaza: the base drawn smaller)
  'Transamerica Pyramid': { fac: 'white grid', taper: [0, 212, 0.86, 0.22, 24], spikes: [[212, 260, 5.5, 0.3, 'white4']] },
  'Clocktower Building': { fac: 'limestone', tiers: [[0, 45, 1]], clock: [45, 59, 11] },   // 1 Main St: the block, its clock tower on top
};
export const SEEN = new Set();   // (buildings already drawn, by their first corner: some are in two towns' files)
function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };

// a masonry facade: the wall's colour mottled, its brick courses faint; windows (dark glass catching the sky above,
// some blinds half down, some curtains), stone sills and lintels; style 'band': ribbon windows between concrete floor bands
function masonryTex(hex, style, seed) {
  const R = rng(seed), [r, g, b] = hexRgb(hex), cw = 128, ch = 145;
  return cv(cw * CELLS, ch * CELLS, (c, w, h) => {
    c.fillStyle = hex; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = (R() - 0.5) * 34; c.fillStyle = `rgba(${r + v | 0},${g + v | 0},${b + v | 0},0.5)`; c.fillRect(R() * w, R() * h, 2 + R() * 7, 1 + R() * 2); }
    c.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 1);   // (the courses)
    if (style === 'church') {   // a meeting house's: two tiers of tall round-arched windows, white-framed, 4.5 m apart (m → px: 42.7 across, 42.6 up; v from the foot)
      const px = cw / BAY, py = ch / STOREY;
      for (const [y0m, y1m] of [[2.5, 7.5], [9.5, 15]]) for (let xm = 1.2; xm < BAY * CELLS; xm += 4.5) {
        const x = xm * px, w = 2.0 * px, yt = h - y1m * py, yb = h - y0m * py;
        c.fillStyle = '#f3efe6'; c.beginPath(); c.moveTo(x - 6, yb + 6); c.lineTo(x - 6, yt + w / 2); c.arc(x + w / 2, yt + w / 2, w / 2 + 6, Math.PI, 0); c.lineTo(x + w + 6, yb + 6); c.fill();
        const gr = c.createLinearGradient(0, yt, 0, yb); gr.addColorStop(0, '#5b6670'); gr.addColorStop(1, '#232a30'); c.fillStyle = gr;
        c.beginPath(); c.moveTo(x, yb); c.lineTo(x, yt + w / 2); c.arc(x + w / 2, yt + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, yb); c.fill();
        c.fillStyle = 'rgba(240,238,230,0.85)'; for (let k = 1; k < 4; k++) c.fillRect(x, yt + w / 2 + (yb - yt - w / 2) * k / 4, w, 2); c.fillRect(x + w / 2 - 1, yt, 2, yb - yt);
      }
      return;
    }
    for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) {
      const x0 = i * cw, y0 = j * ch;
      if (style === 'arched') {   // a warehouse's: big openings, segmental arches of brick over them, iron shutters folded back
        const ww = cw * 0.5, wh = ch * 0.62, gx = x0 + (cw - ww) / 2, gy = y0 + ch * 0.22;
        c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(gx - 2, gy - 2, ww + 4, wh + 4);
        glass(c, gx, gy, ww, wh, R);
        c.strokeStyle = 'rgba(70,30,20,0.9)'; c.lineWidth = 7; c.beginPath(); c.ellipse(gx + ww / 2, gy + 4, ww / 2 + 4, 14, 0, Math.PI, 2 * Math.PI); c.stroke();
        c.fillStyle = 'rgba(205,200,190,0.9)'; c.fillRect(gx - 6, gy + wh + 2, ww + 12, 7);
        c.fillStyle = 'rgba(245,245,240,0.8)'; for (let m = 1; m < 3; m++) c.fillRect(gx + ww * m / 3 - 1, gy, 3, wh); c.fillRect(gx, gy + wh * 0.5, ww, 3);
        if (R() < 0.3) { c.fillStyle = 'rgba(40,46,44,0.95)'; c.fillRect(gx - 16, gy, 12, wh); c.fillRect(gx + ww + 4, gy, 12, wh); }
        continue;
      }
      if (style === 'screen') {   // Salesforce Tower's crown: a white open lattice, the sky and its frame seen through it
        c.fillStyle = 'rgba(150,165,180,0.55)'; c.fillRect(x0 + 6, y0 + 6, cw - 12, ch - 12);
        c.fillStyle = 'rgba(240,240,236,0.95)'; for (let m = 0; m < 6; m++) c.fillRect(x0 + m * cw / 6, y0, 4, ch); for (let m = 0; m < 4; m++) c.fillRect(x0, y0 + m * ch / 4, cw, 4);
        continue;
      }
      if (style === 'shed') {   // San Francisco's pier sheds: cream-painted walls, pilasters every bay, a band of clerestory windows high up
        c.fillStyle = 'rgba(170,160,140,0.5)'; c.fillRect(x0, y0, 5, ch);
        if (j % 3 === 0) { glass(c, x0 + 16, y0 + 30, cw - 32, ch * 0.35, R); c.fillStyle = 'rgba(240,236,226,0.9)'; for (let m = 1; m < 4; m++) c.fillRect(x0 + 16 + (cw - 32) * m / 4 - 1, y0 + 30, 3, ch * 0.35); }
        continue;
      }
      if (style === 'grid') {   // 432 Park's: a white concrete frame round square windows, 10 ft each way
        const ww = cw * 0.8, wh = ch * 0.72; glass(c, x0 + (cw - ww) / 2, y0 + (ch - wh) / 2, ww, wh, R); continue;
      }
      if (style === 'deco') {   // the Empire State's: limestone piers, the windows in vertical strips with dark spandrels between
        const ww = cw * 0.32;
        for (const gx of [x0 + cw * 0.1, x0 + cw * 0.58]) { glass(c, gx, y0 + 18, ww, ch - 40, R); c.fillStyle = 'rgba(95,92,88,0.95)'; c.fillRect(gx, y0, ww, 18); c.fillRect(gx, y0 + ch - 22, ww, 22); }
        c.fillStyle = 'rgba(215,215,212,0.6)'; c.fillRect(x0 + cw * 0.42 - 3, y0, 6, ch);   // (a metal fin)
        continue;
      }
      if (style === 'band') {
        c.fillStyle = 'rgba(235,232,224,0.7)'; c.fillRect(x0, y0 + ch - 48, cw, 48);   // the floor's band, deep
        for (const [gx, gw] of [[x0 + 6, cw / 2 - 10], [x0 + cw / 2 + 4, cw / 2 - 10]]) { glass(c, gx, y0 + 20, gw, ch - 74, R);
          c.fillStyle = 'rgba(150,165,175,0.35)'; c.fillRect(gx, y0 + 20, gw, (ch - 74) * 0.35); }   // (the sky in the upper panes)
      } else {
        const ww = cw * 0.42, wh = ch * 0.56, gx = x0 + (cw - ww) / 2, gy = y0 + ch * 0.2;
        c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(gx - 2, gy - 2, ww + 4, wh + 4);   // (the reveal's shadow)
        glass(c, gx, gy, ww, wh, R);
        c.fillStyle = 'rgba(250,248,240,0.92)'; c.fillRect(gx - 6, gy + wh + 2, ww + 12, 6);   // the sill
        c.fillStyle = 'rgba(235,230,220,0.7)'; c.fillRect(gx - 4, gy - 9, ww + 8, 7);           // the lintel
        c.fillStyle = 'rgba(245,245,240,0.85)'; c.fillRect(gx, gy + wh * 0.48, ww, 3); c.fillRect(gx + ww / 2 - 1, gy, 3, wh);   // the sash and mullion
      }
    }
    // weathering: streaks down from the sills, darker at the foot
    for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(30,24,20,0.05)'; c.fillRect(R() * w, R() * h, 3 + R() * 10, 40 + R() * 160); }
  });
}
function glass(c, x, y, w, h, R) {
  const gr = c.createLinearGradient(0, y, 0, y + h), k = R();
  gr.addColorStop(0, k < 0.25 ? '#7d8d9a' : '#56636e'); gr.addColorStop(0.5, '#2b333b'); gr.addColorStop(1, '#1b2127');
  c.fillStyle = gr; c.fillRect(x, y, w, h);
  const blind = R(); if (blind < 0.3) { c.fillStyle = `rgba(${215 + R() * 30 | 0},${205 + R() * 30 | 0},${185 + R() * 30 | 0},0.92)`; c.fillRect(x, y, w, h * (0.2 + R() * 0.6)); }
  else if (blind < 0.42) { c.fillStyle = 'rgba(190,170,140,0.6)'; c.fillRect(x, y, w * 0.3, h); c.fillRect(x + w * 0.7, y, w * 0.3, h); }
}
// a curtain wall: panes 1.5 m wide on each storey, spandrels at the floors, mullions; the panes' tone varying a little
function glassTex(hex, seed, calm = false) {   // (calm: the panes' tones nearly even, few blinds: glass seen from miles off)
  const R = rng(seed), [r, g, b] = hexRgb(hex), cw = 128, ch = 145;
  return cv(cw * CELLS, ch * CELLS, (c, w, h) => {
    c.fillStyle = hex; c.fillRect(0, 0, w, h);
    for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS * 2; i++) {
      const v = (R() - 0.5) * (calm ? 7 : 26), x0 = i * cw / 2, y0 = j * ch;
      c.fillStyle = `rgb(${r + v | 0},${g + v | 0},${b + v | 0})`; c.fillRect(x0 + 2, y0 + 2, cw / 2 - 4, ch - 28);
      if (R() < (calm ? 0.03 : 0.15)) { c.fillStyle = 'rgba(210,205,195,0.35)'; c.fillRect(x0 + 2, y0 + 2, cw / 2 - 4, (ch - 28) * R()); }   // (blinds inside)
    }
    c.fillStyle = `rgba(${r * 0.6 | 0},${g * 0.6 | 0},${b * 0.6 | 0},1)`; for (let j = 0; j < CELLS; j++) c.fillRect(0, j * ch + ch - 26, w, 24);   // the spandrels
    c.fillStyle = 'rgba(200,205,210,0.35)'; for (let i = 0; i <= CELLS * 2; i++) c.fillRect(i * cw / 2 - 1, 0, 2, h);           // the mullions
    for (let j = 0; j <= CELLS; j++) c.fillRect(0, j * ch - 1, w, 2);
  });
}
// the street: shopfronts, glass between piers, a sign band over them, awnings here and there
function shopTex(seed) {
  const R = rng(seed), cw = 128, ch = 175;
  return cv(cw * CELLS, ch, (c, w, h) => {
    c.fillStyle = '#5c5650'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < CELLS; i++) {
      const x0 = i * cw; glass(c, x0 + 10, 48, cw - 20, h - 56, R);
      c.fillStyle = 'rgba(25,25,25,0.9)'; c.fillRect(x0 + 8, 46, cw - 16, 3);
      const sc = ['#2b3e5c', '#7a2b22', '#1e4a34', '#3a3a3a', '#b98b2c', '#e8e2d4'][R() * 6 | 0]; c.fillStyle = sc; c.fillRect(x0 + 4, 14, cw - 8, 26);   // the sign band
      if (R() < 0.35) { c.fillStyle = ['#2f5a3e', '#7c2626', '#28344f'][R() * 3 | 0]; c.beginPath(); c.moveTo(x0 + 6, 42); c.lineTo(x0 + cw - 6, 42); c.lineTo(x0 + cw - 2, 70); c.lineTo(x0 + 2, 70); c.fill(); }
    }
  });
}

export function buildTownHD(T, { buildTown, wx, wz, envMap = null, seed = 1, tanks: tanksOn = true, glassOver = Infinity, calm = false }) {   // (tanks: New York's water tanks; glassOver: towers this tall glass where the data says nothing)
  const group = new THREE.Group(); group.name = T.name + ' (HD)';
  const R = rng(seed * 7919 + 13);
  const fresh = T.buildings.filter(b => { const key = b.p[0][0].toFixed(6) + ',' + b.p[0][1].toFixed(6); if (SEEN.has(key)) return false; SEEN.add(key); return true; });
  const rest = fresh.filter(b => b.lm || b.s === 'gable'), hd = fresh.filter(b => !b.lm && b.s !== 'gable');
  group.add(buildTown({ ...T, buildings: rest }));   // (landmarks, gabled houses, piers: as the app draws them)
  // one geometry per facade palette
  const kinds = [...MASONRY.map(([n, hex, st], i) => ({ n, tex: masonryTex(hex, st, 100 + i), glass: false })), ...GLASS.map(([n, hex], i) => ({ n, tex: glassTex(hex, 200 + i, calm), glass: true })),
    { n: 'gold', tex: cv(64, 64, (c, w, h) => { c.fillStyle = '#c9a23a'; c.fillRect(0, 0, w, h); }), glass: true }];   // (gilding: the Municipal Building's top)
  const G = kinds.map(() => ({ pos: [], uv: [], col: [] })), shop = { pos: [], uv: [], col: [] }, trim = { pos: [], uv: [], col: [] }, roof = { pos: [], uv: [], col: [] };
  const quad = (A, a, b, c, d, ua, ub, uc, ud, col = [1, 1, 1]) => { for (const [p, u] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]]) { A.pos.push(...p); A.uv.push(...u); A.col.push(...col); } };
  const near = hex => { const [r, g, b] = hexRgb(hex); let best = 0, bd = Infinity; MASONRY.slice(0, NEAR_N).forEach(([, h], i) => { const [r2, g2, b2] = hexRgb(h), d = (r - r2) ** 2 + (g - g2) ** 2 + (b - b2) ** 2; if (d < bd) { bd = d; best = i; } }); return best; };
  const toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, v | 0)).toString(16).padStart(2, '0')).join('');
  const tanks = [], penthouses = [], spikes = [], steeples = [], statehouses = [];
  const KI = n => kinds.findIndex(kd => kd.n === n);
  // a building drawn in tiers: each tier its footprint scaled about the middle, walls in its facade; then masts, crowns, spires
  function shaped(b, P, g, S) {
    let cx = 0, cz = 0; for (const [x, z] of P) { cx += x; cz += z; } cx /= P.length; cz /= P.length;
    const sc = f => P.map(([x, z]) => [cx + (x - cx) * f, cz + (z - cz) * f]);
    const walls = (Ps, y0, y1, k, col = [1, 1, 1]) => { let run = 0; for (let i = 0; i < Ps.length; i++) { const [ax, az] = Ps[i], [bx, bz] = Ps[(i + 1) % Ps.length], L = Math.hypot(bx - ax, bz - az); if (L < 0.2) continue;
      const ua = run / (BAY * CELLS), ub = (run + L) / (BAY * CELLS); run += L; const va = (y0 - g) / (STOREY * CELLS), vb = (y1 - g) / (STOREY * CELLS);
      quad(G[k], [ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], [ua, va], [ub, va], [ub, vb], [ua, vb], col); } };
    let tiers = S.tiers;
    if (S.taper) { const [y0, y1, f0, f1, n] = S.taper; tiers = Array.from({ length: n }, (_, i) => [y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n, f0 + (f1 - f0) * i / (n - 1)]); }
    if (S.crown) tiers = [...tiers, S.crown];   // (a top in another facade over a taper)
    for (const [y0, y1, f, fac] of tiers) walls(sc(f), g + y0 - (y0 ? 0 : 3), g + y1, KI(fac || S.fac));
    const sx = S.at ? wx(S.at[0]) : cx, sz = S.at ? wz(S.at[1]) : cz, cx0_ = cx, cz0_ = cz;
    for (const [y0, y1, r0, r1, kind] of S.spikes || []) spikes.push([sx, g + y0, sz, y1 - y0, r0, r1, kind]);
    if (S.steeple) steeples.push([sx, g, sz, P, S.steeple === true ? 1 : S.steeple]);
    if (S.statehouse) statehouses.push([sx, g, sz, S.statehouse]);
    if (S.clock) { const [y0, y1, w] = S.clock, cx = S.at ? sx : cx0_, cz = S.at ? sz : cz0_; const sq = [[cx - w / 2, cz - w / 2], [cx + w / 2, cz - w / 2], [cx + w / 2, cz + w / 2], [cx - w / 2, cz + w / 2]]; walls(sq.slice().reverse(), g + y0, g + y1, KI(S.fac)); spikes.push([cx, g + y1 - w * 0.55, cz, w * 0.5, w / 2 + 0.05, w / 2 + 0.05, 'clock']); }
  }
  for (let b of hd) {
    const g = b.g ?? 2.5, foot = g - 3;
    let cx0 = 0, cz0 = 0; for (const [lo, la] of b.p) { cx0 += lo; cz0 += la; } cx0 /= b.p.length; cz0 /= b.p.length;
    const eave = g + b.e, H = b.e;
    let P = b.p.map(([lo, la]) => [wx(lo), wz(la)]);
    while (P.length > 3 && Math.hypot(P[0][0] - P.at(-1)[0], P[0][1] - P.at(-1)[1]) < 0.05) P.pop();   // (a closing corner repeated)
    let A = 0; for (let i = 0; i < P.length; i++) { const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length]; A += x1 * z2 - x2 * z1; }
    const area = Math.abs(A) / 2;
    // wind the ring so each wall quad (a, b, b up, a up) faces out: its normal (-dz, dx) must point away from the inside
    const inside0 = (x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    { let out = 0, n = 0; for (let i = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], L = Math.hypot(bx - ax, bz - az); if (L < 1) continue;
        n++; if (!inside0((ax + bx) / 2 - (bz - az) / L * 0.3, (az + bz) / 2 + (bx - ax) / L * 0.3)) out++; }
      if (out < n / 2) P = P.reverse(); }   // (most edges' outward side must be outside)
    // which facade: glass for the tall and the curtain-walled, else the masonry nearest its wall colour (a few
    // concrete ones among the big mid-rises)
    if (SHAPED[b.n]) { shaped(b, P, g, SHAPED[b.n]); continue; }
    let k;
    const named = FACED[b.n];
    if (b.fac) k = KI(b.fac);
    else if (named) k = KI(named);
    else if (b.cw || H >= glassOver) k = MASONRY.length + (R() * GLASS.length | 0);
    else { k = near(toHex(b.wc || [150, 120, 100])); if (k === 6 && R() < 0.5) k = 4; }   // (the grey ones: half concrete, half stone)
    // DUMBO's warehouses (Water, Front, Plymouth, John Streets): brick, big arched openings
    if (!named && !b.cw && H < 70 && area > 600 && cx0 > -73.9935 && cx0 < -73.982 && cz0 > 40.7005 && cz0 < 40.7056 && k !== 4 && k !== 5) k = MASONRY.findIndex(([n]) => n === 'warehouse brick');
    const sv = 0.86 + R() * 0.3, isGlass = k >= MASONRY.length, tint = (0.92 + R() * 0.16), col = [tint, tint, tint], u0 = R() * CELLS | 0, v0 = R() * CELLS | 0;
    const MH = b.mh || 0, pyr = b.rs === 'pyramidal' ? Math.min(0.5 * (H - MH), Math.sqrt(area) * 0.9) : 0;   // (a part on a lower one; a pyramid roof)
    const shopH = H > 9 && !isGlass && !MH ? GF : 0, wall0 = g + Math.max(shopH, MH), wallTop = eave - pyr;
    let run = 0;
    for (let i = 0; i < P.length; i++) {
      const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], L = Math.hypot(bx - ax, bz - az); if (L < 0.2) continue;
      const ua = (u0 * BAY + run) / (BAY * CELLS), ub = (u0 * BAY + run + L) / (BAY * CELLS); run += L;
      const va = v0 / CELLS, vb = v0 / CELLS + (eave - wall0) / (STOREY * sv * CELLS);
      if (wallTop > wall0) quad(G[k], [ax, wall0, az], [bx, wall0, bz], [bx, wallTop, bz], [ax, wallTop, az], [ua, va], [ub, va], [ub, vb], [ua, vb], col);
      if (pyr) { let cxp = 0, czp = 0; for (const [x, z] of P) { cxp += x; czp += z; } cxp /= P.length; czp /= P.length;
        for (const [p, u] of [[[ax, wallTop, az], [ua, vb]], [[bx, wallTop, bz], [ub, vb]], [[cxp, eave, czp], [(ua + ub) / 2, vb + 0.05]]]) { G[k].pos.push(...p); G[k].uv.push(...u); G[k].col.push(...col); } }
      if (MH) continue;
      if (shopH) quad(shop, [ax, foot, az], [bx, foot, bz], [bx, wall0, bz], [ax, wall0, az], [ua * CELLS / CELLS, -3 / (GF + 0.5)], [ub, -3 / (GF + 0.5)], [ub, 1], [ua, 1]);
      else quad(G[k], [ax, foot, az], [bx, foot, bz], [bx, wall0, bz], [ax, wall0, az], [ua, va - 3 / (STOREY * CELLS)], [ub, va - 3 / (STOREY * CELLS)], [ub, va], [ua, va], col);
      if (b.foot != null && b.foot < foot) quad(G[k], [ax, b.foot, az], [bx, b.foot, bz], [bx, foot, bz], [ax, foot, az], [ua, va - (g - b.foot) / (STOREY * CELLS)], [ub, va - (g - b.foot) / (STOREY * CELLS)], [ub, va - 3 / (STOREY * CELLS)], [ua, va - 3 / (STOREY * CELLS)], col);   // (b.foot: walls carried down a bank to the water)
      // the cornice (masonry, not too tall): a band standing out 0.45 m at the top, its underside shadowed
      if (!isGlass && H < 75 && k !== 6) {
        const nx = -(bz - az) / L, nz = (bx - ax) / L, o = 0.45, e0 = eave - 0.9;
        const pa = [ax + nx * o - (bx - ax) / L * o, az + nz * o - (bz - az) / L * o], pb = [bx + nx * o + (bx - ax) / L * o, bz + nz * o + (bz - az) / L * o];
        quad(trim, [pa[0], e0, pa[1]], [pb[0], e0, pb[1]], [pb[0], eave + 0.15, pb[1]], [pa[0], eave + 0.15, pa[1]], [0, 0], [1, 0], [1, 1], [0, 1], [0.95, 0.93, 0.88]);
        quad(trim, [ax, e0, az], [bx, e0, bz], [pb[0], e0, pb[1]], [pa[0], e0, pa[1]], [0, 0], [1, 0], [1, 1], [0, 1], [0.45, 0.43, 0.4]);
      }
      // the horizontal course over the shopfronts
      if (shopH) { const nx = -(bz - az) / L, nz = (bx - ax) / L, o = 0.25; quad(trim, [ax + nx * o, wall0 - 0.1, az + nz * o], [bx + nx * o, wall0 - 0.1, bz + nz * o], [bx + nx * o, wall0 + 0.35, bz + nz * o], [ax + nx * o, wall0 + 0.35, az + nz * o], [0, 0], [1, 0], [1, 1], [0, 1], [0.8, 0.78, 0.74]); }
    }
    // the roof (flat, tar-grey), a parapet's height under the top of the walls
    const contour = P.map(([x, z]) => new THREE.Vector2(x, z)), ry = pyr ? wallTop : eave - (isGlass ? 0 : 0.8);
    const tris = THREE.ShapeUtils.triangulateShape(contour, []), triA = tris.reduce((a, [i, j, kk]) => a + Math.abs((P[j][0] - P[i][0]) * (P[kk][1] - P[i][1]) - (P[kk][0] - P[i][0]) * (P[j][1] - P[i][1])) / 2, 0);
    // (only if it tiles the footprint: never a roof out past the walls)
    if (Math.abs(triA - area) < area * 0.02) for (const [i, j, kk] of tris) { const t = [P[i], P[j], P[kk]]; for (const [x, z] of [t[2], t[1], t[0]]) { roof.pos.push(x, ry, z); roof.uv.push(x / 20, z / 20); roof.col.push(1, 1, 1); } for (const [x, z] of t) { roof.pos.push(x, ry, z); roof.uv.push(x / 20, z / 20); roof.col.push(1, 1, 1); } }
    // the roofline
    let cx = 0, cz = 0; for (const [x, z] of P) { cx += x; cz += z; } cx /= P.length; cz /= P.length;
    const inside = (x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    if (tanksOn && !MH && !pyr && !isGlass && H > 14 && H < 95 && area > 150 && R() < 0.55) {   // a water tank, toward a corner
      for (let t = 0; t < 6; t++) { const [px, pz] = P[R() * P.length | 0], f = 0.25 + R() * 0.25, x = px + (cx - px) * f, z = pz + (cz - pz) * f; if (inside(x, z)) { tanks.push([x, ry, z, 3.4 + R() * 1.6]); break; } }
    }
    if (!MH && !pyr && !b.fac && H > 45 && area > 300 && inside(cx, cz)) {   // a mechanical penthouse, set back (where the footprint's middle is inside it)
      const s = Math.sqrt(area) * (0.35 + R() * 0.15), h = 4 + R() * 4; penthouses.push([cx, eave, cz, s, h, isGlass ? 0xa3adb5 : 0xb3ab9e]);
    }
  }
  const mat = (tex, isGlass) => isGlass
    ? new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.12, metalness: 0.55, envMap, envMapIntensity: 1.0 })
    : new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.88, metalness: 0.0, envMap, envMapIntensity: 0.25 });
  const mesh = (A, m) => { if (!A.pos.length) return; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(A.pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(A.uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(A.col, 3)); geo.computeVertexNormals(); const me = new THREE.Mesh(geo, m); me.castShadow = me.receiveShadow = true; group.add(me); };
  kinds.forEach((kd, i) => mesh(G[i], mat(kd.tex, kd.glass)));
  const st = shopTex(seed + 5); st.repeat.set(1, 1); mesh(shop, new THREE.MeshStandardMaterial({ map: st, vertexColors: true, roughness: 0.6 }));
  mesh(trim, new THREE.MeshStandardMaterial({ color: 0xd8d2c4, vertexColors: true, roughness: 0.9 }));
  mesh(roof, new THREE.MeshStandardMaterial({ color: 0x55524d, vertexColors: true, roughness: 0.95 }));
  // the tanks: cedar staves bound with steel hoops, a conical roof, on a steel stand
  if (tanks.length) {
    const staveTex = cv(256, 128, (c, w, h) => { c.fillStyle = '#7a5a3c'; c.fillRect(0, 0, w, h); const r = rng(5); for (let x = 0; x < w; x += 8) { const v = (r() - 0.5) * 40; c.fillStyle = `rgb(${122 + v | 0},${90 + v | 0},${60 + v | 0})`; c.fillRect(x, 0, 7, h); } c.fillStyle = 'rgba(30,28,26,0.85)'; for (let y = 10; y < h; y += 22) c.fillRect(0, y, w, 3); });
    const body = new THREE.MeshStandardMaterial({ map: staveTex, roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.8 }), cap = new THREE.MeshStandardMaterial({ color: 0x4a3a2e, roughness: 0.9 });
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true), cone = new THREE.ConeGeometry(1.08, 1, 16), leg = new THREE.BoxGeometry(0.22, 1, 0.22);
    const iB = new THREE.InstancedMesh(cyl, body, tanks.length), iC = new THREE.InstancedMesh(cone, cap, tanks.length), iL = new THREE.InstancedMesh(leg, dark, tanks.length * 4), iD = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.25, 16), dark, tanks.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    tanks.forEach(([x, y, z, d], i) => {
      const r = d / 2, stand = 3.2, hgt = d * 1.05;
      iB.setMatrixAt(i, m4.compose(p.set(x, y + stand + hgt / 2, z), q, s.set(r, hgt, r)));
      iC.setMatrixAt(i, m4.compose(p.set(x, y + stand + hgt + r * 0.35, z), q, s.set(r, r * 0.7, r)));
      iD.setMatrixAt(i, m4.compose(p.set(x, y + stand, z), q, s.set(r * 1.05, 1, r * 1.05)));
      for (let l = 0; l < 4; l++) { const a = l * Math.PI / 2 + 0.6; iL.setMatrixAt(i * 4 + l, m4.compose(p.set(x + Math.cos(a) * r * 0.8, y + stand / 2, z + Math.sin(a) * r * 0.8), q, s.set(1, stand, 1))); }
    });
    for (const im of [iB, iC, iL, iD]) { im.castShadow = true; group.add(im); }
  }
  const LOUVRE = cv(64, 64, (c, w, h) => { c.fillStyle = '#d8d4cc'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(60,60,60,0.35)'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2); }); LOUVRE.repeat.set(2, 1);
  const brickM = new THREE.MeshStandardMaterial({ map: kinds[0].tex, roughness: 0.9 }), whiteM = new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.7 }), goldM = new THREE.MeshStandardMaterial({ color: 0xd4a93a, roughness: 0.3, metalness: 0.9, envMap, envMapIntensity: 1.4 });
  const steelM = new THREE.MeshStandardMaterial({ color: 0xd9dde0, roughness: 0.25, metalness: 0.8, envMap, envMapIntensity: 1.2 }), decoM = new THREE.MeshStandardMaterial({ color: 0xcdc4b0, roughness: 0.8, envMap, envMapIntensity: 0.3 });
  const clockM = new THREE.MeshStandardMaterial({ map: cv(256, 256, (c, w, h) => { c.fillStyle = '#cfc7b4'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2efe6'; c.beginPath(); c.arc(128, 128, 100, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 6; c.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillStyle = '#222'; c.fillRect(128 + Math.cos(a) * 82 - 3, 128 + Math.sin(a) * 82 - 3, 6, 6); } c.lineWidth = 8; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 60); c.moveTo(128, 128); c.lineTo(170, 150); c.stroke(); }), roughness: 0.7 });
  const vdomeM = new THREE.MeshStandardMaterial({ color: 0x5f8f78, roughness: 0.6 });   // (a copper dome, green with age)
  for (const [x, y, z, h, r0, r1, kind] of spikes) {
    const segs = +(kind.match(/\d+$/) || [kind === 'deco' ? 8 : 12])[0], base = kind.replace(/\d+$/, '');
    let geo = kind === 'clock' ? new THREE.BoxGeometry(r0 * 2, h, r0 * 2) : (kind === 'dome' || kind === 'vdome') ? new THREE.SphereGeometry(r0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2) : new THREE.CylinderGeometry(r1, r0, h, segs);
    if (kind === 'dome' || kind === 'vdome') { geo.scale(1, h / r0, 1); geo.translate(0, -h / 2, 0); }
    if (segs <= 6 && kind !== 'clock') { geo = geo.toNonIndexed(); geo.computeVertexNormals(); }   // (few-sided: flat faces, not a cone's smooth shading)
    if (segs === 4) geo.rotateY(Math.PI / 4);
    const m = new THREE.Mesh(geo, kind === 'clock' ? clockM : kind === 'deco' ? decoM : base === 'brick' ? brickM : base === 'white' ? whiteM : kind === 'vdome' ? vdomeM : base === 'gold' || kind === 'dome' ? goldM : steelM); m.position.set(x, y + h / 2, z); m.castShadow = true; group.add(m);
  }
  // Park Street Church's steeple (217 ft): the brick tower to 23 m; a white belfry stage with arched openings, corner
  // columns, a cornice and urns; a smaller square stage; an octagonal colonnaded stage; the spire to 66 m (the stages'
  // sizes drawn approximate from photographs)
  for (const [x, g0, z, P, scl] of steeples) {
    let ang = 0, Lb = 0; for (let i = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], L = Math.hypot(bx - ax, bz - az); if (L > Lb) { Lb = L; ang = Math.atan2(bz - az, bx - ax); } }
    const st = new THREE.Group(); st.position.set(x, g0, z); st.rotation.y = -ang; st.scale.setScalar(scl); group.add(st);   // (scl: another church's steeple of the same form, smaller)
    const W = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.75 }), Dk = new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.9 }), Br = new THREE.MeshStandardMaterial({ map: kinds[KI('church brick')].tex, roughness: 0.9 });
    const add = (geo, m, x0, y0, z0, ry = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x0, y0, z0); me.rotation.y = ry; me.castShadow = me.receiveShadow = true; st.add(me); return me; };
    const arch = (w, h) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - w / 2); sh.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); sh.lineTo(-w / 2, 0); return new THREE.ShapeGeometry(sh, 8); };
    const stage = (w, y0, h, open) => {   // a square stage: its block, arched openings on each face, corner pilasters, a cornice
      add(new THREE.BoxGeometry(w, h, w), W, 0, y0 + h / 2, 0);
      for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, o = add(arch(open[0], open[1]), Dk, Math.sin(a) * (w / 2 + 0.02), y0 + (h - open[1]) * 0.45, Math.cos(a) * (w / 2 + 0.02), a); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.CylinderGeometry(0.22, 0.25, h, 10), W, sx * (w / 2 + 0.12), y0 + h / 2, sz * (w / 2 + 0.12));
      add(new THREE.BoxGeometry(w + 0.9, 0.45, w + 0.9), W, 0, y0 + h + 0.22, 0); add(new THREE.BoxGeometry(w + 0.5, 0.25, w + 0.5), W, 0, y0 - 0.1, 0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.SphereGeometry(0.32, 10, 8), W, sx * (w / 2 + 0.2), y0 + h + 0.8, sz * (w / 2 + 0.2));   // (the urns)
    };
    add(new THREE.BoxGeometry(7.6, 23, 7.6), Br, 0, 11.5, 0);                                     // the brick tower
    for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2; add(arch(1.3, 3.2), Dk, Math.sin(a) * 3.82, 15.5, Math.cos(a) * 3.82, a); }
    add(new THREE.BoxGeometry(8.3, 0.6, 8.3), W, 0, 23.1, 0);
    stage(6.4, 23.4, 7.2, [2.2, 5.0]);                                                          // the belfry
    stage(4.8, 31.5, 5.2, [1.6, 3.6]);
    { const y0 = 37.6, h = 5.2, r = 2.0;                                                         // the octagonal stage, its columns round a core
      add(new THREE.CylinderGeometry(r * 0.75, r * 0.75, h, 8), Dk, 0, y0 + h / 2, 0);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; add(new THREE.CylinderGeometry(0.16, 0.18, h, 8), W, Math.cos(a) * r, y0 + h / 2, Math.sin(a) * r); }
      add(new THREE.CylinderGeometry(r + 0.45, r + 0.45, 0.4, 8), W, 0, y0 + h + 0.2, 0); add(new THREE.CylinderGeometry(r + 0.3, r + 0.3, 0.3, 8), W, 0, y0 - 0.15, 0); }
    add(new THREE.CylinderGeometry(0.06, 1.55, 66 - 43.4, 8), W, 0, 43.4 + (66 - 43.4) / 2, 0);   // the spire
    add(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshStandardMaterial({ color: 0xc9a23a, metalness: 0.8, roughness: 0.3 }), 0, 66, 0);
  }
  // the State House (Bulfinch, 1798): the red brick block; across its front an arcade of seven arches, a colonnade of
  // white columns over it and a pediment; the dome (53 ft across, gilded) on a drum; the lantern; sizes approximate
  for (const [x, g0, z, facing] of statehouses) {
    const st = new THREE.Group(); st.position.set(x, g0, z); st.rotation.y = Math.PI - THREE.MathUtils.degToRad(facing); group.add(st);   // (local +z: the front)
    const Br = new THREE.MeshStandardMaterial({ map: kinds[KI('red brick')].tex, roughness: 0.9 }), Wh = new THREE.MeshStandardMaterial({ color: 0xf1eee6, roughness: 0.7 }), Dk = new THREE.MeshStandardMaterial({ color: 0x2b2d2f, roughness: 0.9 });
    const Au = new THREE.MeshStandardMaterial({ color: 0xd8ad3c, roughness: 0.28, metalness: 0.92, envMap, envMapIntensity: 1.5 });
    const add = (geo, m, x0, y0, z0) => { const me = new THREE.Mesh(geo, m); me.position.set(x0, y0, z0); me.castShadow = me.receiveShadow = true; st.add(me); return me; };
    const FW = 52, FD = 30, FH = 19;
    add(new THREE.BoxGeometry(FW, FH, FD), Br, 0, FH / 2, 0);
    add(new THREE.BoxGeometry(FW + 0.8, 0.7, FD + 0.8), Wh, 0, FH + 0.35, 0);                    // the cornice
    add(new THREE.BoxGeometry(FW + 0.6, 0.9, 0.5), Wh, 0, FH + 1.2, FD / 2 + 0.1);                 // the balustrade over the front
    // the portico: an arcade of seven arches (brick, 8 m), the colonnade over it (white columns, 9 m), the pediment
    const PW = 30, Z0 = FD / 2;
    add(new THREE.BoxGeometry(PW, 8, 4), Br, 0, 4, Z0 + 2);
    for (let i = 0; i < 7; i++) { const xx = -PW / 2 + PW * (i + 0.5) / 7, sh = new THREE.Shape(); sh.moveTo(-1.5, 0); sh.lineTo(1.5, 0); sh.lineTo(1.5, 4.6); sh.absarc(0, 4.6, 1.5, 0, Math.PI, false); sh.lineTo(-1.5, 0); add(new THREE.ShapeGeometry(sh, 10), Dk, xx, 0.2, Z0 + 4.03); }
    add(new THREE.BoxGeometry(PW + 0.4, 0.6, 4.4), Wh, 0, 8.3, Z0 + 2);
    for (let i = 0; i < 10; i++) add(new THREE.CylinderGeometry(0.42, 0.5, 8.4, 14), Wh, -PW / 2 + 1.2 + (PW - 2.4) * i / 9, 8.6 + 4.2, Z0 + 3.4);
    add(new THREE.BoxGeometry(PW, 8.4, 0.3), new THREE.MeshStandardMaterial({ color: 0x6b3a2c, roughness: 0.9 }), 0, 8.6 + 4.2, Z0 + 0.4);   // (the wall behind the columns, in shade)
    add(new THREE.BoxGeometry(PW + 0.8, 1.0, 4.6), Wh, 0, 17.5, Z0 + 2.1);                       // the entablature
    { const sh = new THREE.Shape(); sh.moveTo(-PW / 2 - 0.4, 0); sh.lineTo(PW / 2 + 0.4, 0); sh.lineTo(0, 4.2); sh.lineTo(-PW / 2 - 0.4, 0);
      const ped = add(new THREE.ExtrudeGeometry(sh, { depth: 4.6, bevelEnabled: false }), Wh, 0, 18, Z0 - 0.2); }
    // the drum, its ring of windows, the dome, the lantern, the pine cone
    add(new THREE.CylinderGeometry(9.6, 9.8, 5.5, 32), Wh, 0, FH + 2.75 + 1, -1);
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; const w = add(new THREE.BoxGeometry(1.0, 2.2, 0.1), Dk, Math.sin(a) * 9.72, FH + 3.6, -1 + Math.cos(a) * 9.72); w.rotation.y = a; }
    const dome = add(new THREE.SphereGeometry(8.1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), Au, 0, FH + 6.5, -1); dome.scale.y = 1.25;
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, rib = add(new THREE.TorusGeometry(8.12, 0.07, 4, 40, Math.PI / 2), Au, 0, FH + 6.5, -1); rib.rotation.set(0, a, Math.PI / 2); rib.scale.set(1.25, 1, 1); }   // (the dome's ribs)
    add(new THREE.CylinderGeometry(2.1, 2.3, 4.6, 12), Wh, 0, FH + 6.5 + 10.1 + 2.3, -1);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; add(new THREE.BoxGeometry(0.6, 2.6, 0.08), Dk, Math.sin(a) * 2.2, FH + 6.5 + 10.1 + 2.4, -1 + Math.cos(a) * 2.2).rotation.y = a; }
    add(new THREE.ConeGeometry(2.5, 1.2, 12), Wh, 0, FH + 6.5 + 10.1 + 5.2, -1);
    add(new THREE.SphereGeometry(0.6, 12, 10), Au, 0, FH + 6.5 + 10.1 + 6.3, -1).scale.set(0.8, 1.4, 0.8);
  }
  for (const [x, y, z, sz, h, c] of penthouses) { const m = new THREE.Mesh(new THREE.BoxGeometry(sz, h, sz * 0.8), new THREE.MeshLambertMaterial({ color: c, map: LOUVRE })); m.position.set(x, y + h / 2, z); m.castShadow = true; group.add(m); }
  return group;
}

// a sky to reflect: the page's sky (blue overhead, pale at the horizon, the harbour's grey under it), as an
// environment map for the glass
export function skyEnvMap(renderer) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#3f6fa8'); g.addColorStop(0.42, '#a9c0d4'); g.addColorStop(0.5, '#d8dcd8'); g.addColorStop(0.52, '#6a6f6c'); g.addColorStop(1, '#3a3d3b');
  x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  const r = rng(3); for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(255,255,255,0.25)'; x.beginPath(); x.ellipse(r() * 512, 60 + r() * 50, 30 + r() * 60, 6 + r() * 10, 0, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromEquirectangular(t).texture; pm.dispose(); return env;
}
