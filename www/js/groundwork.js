// The ground's heavy work, off the page's own thread: the chart's water on an elevation grid, the aerial photos unpacked,
// where they show trees, and cut in strips to go to the graphics card a piece at a time. Done on the page, each held it
// still for up to several seconds a tile. ask(message) has a worker do task(message); where there's no worker to be had,
// the page does it itself, as it used to.
const canvas = (w, h) => typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });

const lands = new Map();
export async function task(m) {
  if (m.water) {   // { water: { url, box, pits, dry }, g } → the grid's heights
    const { url, box, pits, dry } = m.water;
    if (dry && !lands.has(dry)) lands.set(dry, fetch(dry).then(r => r.ok ? r.json() : null).catch(() => null));
    if (!lands.has(url)) lands.set(url, fetch(url).then(r => r.ok ? r.json() : null).catch(() => null));
    const fc = await lands.get(url); if (fc?.features?.length) { const D = dry && await lands.get(dry), keep = D && fillRings(m.g, D.keep), pads = D && fillRings(m.g, D.pads);
      water(m.g, fc, box, keep); if (pits) dryPits(m.g, pits); if (pads) for (let i = 0; i < m.g.elev.length; i++) if (pads[i * 4 + 3] > 127 && m.g.elev[i] < 1.2) m.g.elev[i] = 1.2; }
    return { elev: m.g.elev };
  }
  // { blob or img, lift, grid, box, strict, strips } → { mask: where its trees are on the grid; W, H, strips: the photo itself }
  let img = m.blob ? await createImageBitmap(m.blob) : m.img; const out = { W: img.width, H: img.height };
  if (m.lift) {   // (a dim print, screened on itself part of the way: terrain3d.js nysPhoto)
    const cv = canvas(img.width, img.height), g = cv.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = m.lift; g.drawImage(img, 0, 0);
    img.close(); img = await createImageBitmap(cv); cv.width = cv.height = 0;
  }
  if (m.grid) out.mask = canopyMask(m.grid, photoAtCells(m.grid, { ...m.box, img }), m.strict);
  if (m.strips) { out.strips = []; for (let y = 0; y < img.height; y += m.strips) out.strips.push(await createImageBitmap(img, 0, y, img.width, Math.min(m.strips, img.height - y))); }
  if (m.blob || m.lift) img.close();
  return out;
}

let worker = null, n = 0; const waits = new Map();
export function ask(m) {
  if (worker === null) try {
    worker = new Worker(new URL('./groundwork.js', import.meta.url), { type: 'module', name: 'groundwork' });
    worker.onmessage = ({ data: { id, out, err } }) => { const w = waits.get(id); waits.delete(id); if (err) w?.fail(new Error(err)); else w?.ok(out); };
    worker.onerror = e => { console.warn('[groundwork] no worker:', e.message || e.type); worker = undefined; for (const w of waits.values()) task(w.m).then(w.ok, w.fail); waits.clear(); };
  } catch (_) { worker = undefined; }
  if (!worker) return task(m);
  return new Promise((ok, fail) => { const id = ++n; waits.set(id, { m, ok, fail }); worker.postMessage({ id, m }); });
}
if (typeof window === 'undefined') onmessage = async ({ data: { id, m } }) => {
  try { const out = await task(m); postMessage({ id, out }, [out.elev?.buffer, out.mask?.buffer, ...(out.strips || [])].filter(Boolean)); }
  catch (err) { postMessage({ id, err: String(err?.message || err) }); }
};

// The chart's water (bay3d.js chartWater: why, and which regions): low ground off the chart's land is water (-3)
function water(g, fc, [bw, bs, be, bn], keep = null) {
  const cv = canvas(g.w, g.h), cx = cv.getContext('2d');
  cx.fillStyle = '#fff';
  for (const f of fc.features) for (const poly of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) {
    cx.beginPath();
    for (const ring of poly) ring.forEach(([lo, la], i) => { const x = (lo - g.west) / g.dx, y = (g.north - la) / g.dy; if (i) cx.lineTo(x, y); else cx.moveTo(x, y); });
    cx.fill('evenodd');
  }
  const px = cx.getImageData(0, 0, g.w, g.h).data;
  for (let r = 0; r < g.h; r++) {
    const lat = g.north - (r + 0.5) * g.dy; if (lat < bs || lat > bn) continue;
    for (let c = 0; c < g.w; c++) {
      const i = r * g.w + c, lon = g.west + (c + 0.5) * g.dx;
      if (lon >= bw && lon <= be && g.elev[i] > -3 && g.elev[i] < 1.5 && px[i * 4 + 3] < 128 && !(keep && keep[i * 4 + 3] > 127)) g.elev[i] = -3;
    }
  }
}
// (v1370, New York) rings of [lon, lat] filled on the grid's cells: the dry banks its buildings and streets stand on, which
// the survey or the chart has as water (www/data/dry/, design/nyc/dry_banks.py)
function fillRings(g, rings) {
  const cx = canvas(g.w, g.h).getContext('2d'); cx.beginPath();
  for (const R of rings) R.forEach(([lo, la], i) => { const x = (lo - g.west) / g.dx, y = (g.north - la) / g.dy; if (i) cx.lineTo(x, y); else cx.moveTo(x, y); });
  cx.fill('nonzero'); return cx.getImageData(0, 0, g.w, g.h).data;
}
// (v1138, Boston) "water" that's a hollow in the land: the Pike's trench and the city's filled ground read at sea level
// in 3DEP, as water does, and came out as blue blotches across the South End. Each patch of water closed in by land
// (not touching the grid's edge) smaller than maxM2 square metres is land again; a real pond that small shows in the
// photo as itself.
function dryPits(g, maxM2) {
  const { w, h, elev } = g, cellM2 = g.dx * 111320 * Math.cos((g.north - g.dy * h / 2) * Math.PI / 180) * g.dy * 111120, maxN = maxM2 / cellM2;
  const seen = new Uint8Array(w * h), stack = [], comp = [];
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || elev[s] !== -3) continue;
    let edge = false; comp.length = 0; stack.push(s); seen[s] = 1;
    while (stack.length) {
      const i = stack.pop(); comp.push(i); const x = i % w, y = (i - x) / w;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = true;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && !seen[j] && elev[j] === -3) { seen[j] = 1; stack.push(j); }
    }
    if (!edge && comp.length < maxN) for (const i of comp) elev[i] = 0.8;
  }
}
// Sample a photo onto a DEM grid: one RGBA value per cell.
export function photoAtCells(dem, t) {
  const out = new Uint8ClampedArray(dem.w * dem.h * 4);
  const c0 = Math.max(0, Math.floor((t.west - dem.west) / dem.dx)), c1 = Math.min(dem.w, Math.ceil((t.east - dem.west) / dem.dx));
  const r0 = Math.max(0, Math.floor((dem.north - t.north) / dem.dy)), r1 = Math.min(dem.h, Math.ceil((dem.north - t.south) / dem.dy));
  if (c1 <= c0 || r1 <= r0) return out;
  const cv = canvas(c1 - c0, r1 - r0);
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.drawImage(t.img, (t.west - dem.west) / dem.dx - c0, (dem.north - t.north) / dem.dy - r0, (t.east - t.west) / dem.dx, (t.north - t.south) / dem.dy);
  const px = c.getImageData(0, 0, cv.width, cv.height).data;
  for (let r = r0; r < r1; r++) for (let x = c0; x < c1; x++) {
    const sI = ((r - r0) * cv.width + (x - c0)) * 4, d = (r * dem.w + x) * 4;
    if (px[sI + 3]) { out[d] = px[sI]; out[d + 1] = px[sI + 1]; out[d + 2] = px[sI + 2]; out[d + 3] = 255; }
  }
  return out;
}
// where the photo shows trees, 0-1 a cell (terrain3d.js addCanopy)
export function canopyMask(dem, px, strict) {
  const { w, h } = dem;
  let m = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], lum = 0.3 * r + 0.59 * g + 0.11 * b;
    const green = strict ? g >= r + 8 && g >= b + 6 && lum > 30 && lum < 130 : lum < 105 && g >= r - 4 && g >= b - 12;
    m[i] = (dem.elev[i] > 0.8 && px[i * 4 + 3] > 0 && green) ? 1 : 0;
  }
  for (let pass = 0; pass < 3; pass++) {
    const o = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      o[i] = (m[i] * 4 + m[i - 1] + m[i + 1] + m[i - w] + m[i + w]) / 8;
    }
    m = o;
  }
  return m;
}
