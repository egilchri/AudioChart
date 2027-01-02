// Shared by the 3D helm view (helm3d.js) and the bird's-eye bay view (bay3d.js): world
// coordinates, cached downloads, USGS 3DEP elevation, USDA NAIP photos, terrain meshes, and the
// prebuilt town buildings. Moved out of helm3d.js unchanged (v844) so both views use one copy.
import * as THREE from 'three';
import { REGIONS3D, region3dId } from './regions3d.js';
import { buildLandmark } from './landmarks3d.js';
import { now, sliced, Floats, normals, sphere } from './slice.js';
import { ask, photoAtCells, canopyMask } from './groundwork.js';
export { photoAtCells };

// World frame: metres east (x) and south (z) of a fixed origin in the middle of the bay shown (mid Penobscot Bay,
// or Casco Bay since v992: regions3d.js); y up.
export const REGION3D = region3dId();
const SEACOAST = REGION3D === 'piscataqua' || REGION3D === 'exeter';   // (Portsmouth and Exeter: the same photo's faults, the same trees)
export const [LON0, LAT0] = REGIONS3D[REGION3D].origin;
export const MX = 111320 * Math.cos(LAT0 * Math.PI / 180), MY = 111120;
export const wx = lon => (lon - LON0) * MX, wz = lat => -(lat - LAT0) * MY;

// ── Cached fetches (Cache Storage, so a second run, or one offline, needs no network) ──
const CACHE_NAME = 'audiochart-helm3d-v1';
export const cacheP = ('caches' in window) ? caches.open(CACHE_NAME).catch(() => null) : Promise.resolve(null);
// (v1230) the elevation grids cached before v1230's fix (key dem/), any of them maybe sea where a download had failed: let go
cacheP.then(c => c && c.keys().then(ks => { for (const r of ks) if (r.url.includes('/__helm3d/dem/')) c.delete(r); })).catch(() => {});
export async function cachedFetch(url, key = url, init) {
  const c = await cacheP;
  if (c) { const hit = await c.match(key); if (hit) return hit; }
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  if (c) c.put(key, res.clone()).catch(() => {});
  return res;
}
export const SYNTH = location.origin + '/__helm3d/';
export const tlog = window.__helm3dLog = []; const T0 = performance.now(); export const tmark = (what) => tlog.push(`${Math.round(performance.now() - T0)} ${what}`);   // cache keys for data we compute (never fetched)

// ── USGS 3DEP elevation: 1/3 arc-second COGs, read by window through geotiff.js ──
// (v1314, London) a region outside the United States names its own 1°-square files in its `dem` (regions3d.js): built in
// the same shape as 3DEP's (design/london/build_dem.py: Ordnance Survey's Terrain 50, the water burnt in from OpenStreetMap)
// and kept in www/data/dem/<region>/
const LOCAL_DEM = new Set(REGIONS3D[REGION3D].dem || []);
const COG = cell => LOCAL_DEM.has(cell) ? new URL(`./data/dem/${REGION3D}/USGS_13_${cell}.tif`, location.href).href : `https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/${cell}/USGS_13_${cell}.tif`;
// (the files' compression undone in workers: done here, each window held the page for up to half a second)
let pool = null; const decodePool = () => { if (pool === null) try { pool = new GeoTIFF.Pool(2); } catch (_) { pool = undefined; } return pool; };
const cogs = new Map();
// (v1230: "Why is SF inundated with water in the Marina District?" A failed open was kept for the whole visit and read as
// "no file, open ocean": every ground tile after one network hiccup came up sea, and was cached so. Now a failed open is
// forgotten, tried again, and is ocean only when the file plainly isn't there.)
const cogFor = cell => { if (!cogs.has(cell)) cogs.set(cell, GeoTIFF.fromUrl(COG(cell), { allowFullFile: false }).catch(err => { cogs.delete(cell); throw err; })); return cogs.get(cell); };
const missing = new Map();   // cell → true when the file plainly isn't there (a 403/404: S3's answer for no such file)
async function openCell(cell) {
  for (let k = 0; ; k++) {
    try { return await cogFor(cell); } catch (_) {}
    if (!missing.has(cell)) { try { const r = await fetch(COG(cell), { method: 'HEAD' }); if (r.status === 403 || r.status === 404) missing.set(cell, true); } catch (_) {} }
    if (missing.get(cell)) return null;   // no file = open ocean or outside coverage
    if (k >= 2) return undefined;   // (still failing: a hiccup, not the sea)
    await new Promise(r => setTimeout(r, 800 * (k + 1) ** 2));
  }
}
const cellsFor = (w, s, e, n) => {
  const out = [];
  for (let la = Math.floor(s) + 1; la <= Math.floor(n) + 1; la++) for (let lo = Math.ceil(-e); lo <= Math.ceil(-w); lo++) out.push(`n${la}w${String(lo).padStart(3, '0')}`);
  return out;
};
// level 0 = 10 m, 2 = ~37 m (the files' own overviews). Water and no-data come back as -3 m.
// below (v1118, the Sacramento-San Joaquin Delta): land below sea level (its islands lie 2 to 6 m under, behind levees)
// read as just above it, not as water. USGS's water is flattened at its surface (about 0 m in the tidal Bay and Delta), so
// below -0.3 m is ground, not water.
export async function readDem(w, s, e, n, level, below = false) {
  const key = `${SYNTH}dem2/${level}${below ? 'b' : ''}/${w.toFixed(5)},${s.toFixed(5)},${e.toFixed(5)},${n.toFixed(5)}`;
  const c = await cacheP;
  if (c) {
    const hit = await c.match(key);
    if (hit) { const meta = JSON.parse(hit.headers.get('x-grid')); return { ...meta, elev: new Float32Array(await hit.arrayBuffer()) }; }
  }
  // open every 1°-square file the window touches at once, then read them all in parallel
  let partial = false;
  const opened = (await Promise.all(cellsFor(w, s, e, n).map(async cell => {
    const tiff = await openCell(cell); if (tiff === undefined) partial = true; if (!tiff) return null;
    const img0 = await tiff.getImage(0), lv = LOCAL_DEM.has(cell) ? Math.max(0, level - (REGIONS3D[REGION3D].demShift || 0)) : level, img = await tiff.getImage(Math.min(lv, (await tiff.getImageCount()) - 1));   // (v1314: a region's own files are coarser than 3DEP's; demShift levels nearer full size)
    const [ox, oy] = img0.getOrigin(), f = img0.getWidth() / img.getWidth();
    return { img, ox, oy, dx: img0.getResolution()[0] * f, dy: -img0.getResolution()[1] * f };
  }))).filter(Boolean);
  tmark(`dem L${level} opened ${opened.length}`);
  let grid = null;
  if (opened.length) {
    const { ox, oy, dx, dy } = opened[0];
    const west = ox + Math.floor((w - ox) / dx) * dx, north = oy - Math.floor((oy - n) / dy) * dy;
    const gw = Math.ceil((e - west) / dx), gh = Math.ceil((north - s) / dy);
    grid = { w: gw, h: gh, west, north, dx, dy, elev: new Float32Array(gw * gh).fill(-3) };
    await Promise.all(opened.map(async ({ img, ox, oy, dx, dy }) => {
      const x0 = Math.round((grid.west - ox) / dx), y0 = Math.round((oy - grid.north) / dy);
      const win = [Math.max(0, x0), Math.max(0, y0), Math.min(img.getWidth(), x0 + grid.w), Math.min(img.getHeight(), y0 + grid.h)];
      if (win[2] <= win[0] || win[3] <= win[1]) return;
      const data = (await img.readRasters({ window: win, samples: [0], pool: decodePool() }))[0], ww = win[2] - win[0];
      for (let y = win[1]; y < win[3]; y++) for (let x = win[0]; x < win[2]; x++) {
        const v = data[(y - win[1]) * ww + (x - win[0])];
        grid.elev[(y - y0) * grid.w + (x - x0)] = (v > 0.4 && v < 9000) ? v : below && v < -0.3 && v > -60 ? 0.8 : -3;
      }
    }));
    tmark(`dem L${level} read`);
  }
  if (!grid) {   // nothing but water
    const dx = 1 / 10800 * (level ? 4 : 1);
    const gw = Math.ceil((e - w) / dx), gh = Math.ceil((n - s) / dx);
    grid = { w: gw, h: gh, west: w, north: n, dx, dy: dx, elev: new Float32Array(gw * gh).fill(-3) };
  }
  if (partial) { grid.partial = true; return grid; }   // (a file that wouldn't open reads as water here: never cached, v1230)
  if (c) {
    const { elev, ...meta } = grid;
    c.put(key, new Response(elev.buffer.slice(0), { headers: { 'x-grid': JSON.stringify(meta) } })).catch(() => {});
  }
  return grid;
}

// ── USDA NAIP aerial photos through The National Map's image service ──
// The service snaps every request to square pixels in degrees, so ask for square pixels and
// account for that (v1 of the sample, which did not, was misaligned by hundreds of metres).
// ── NOAA NCEI topobathy (v928, Empty Bay): land and seabed as one surface, metres NAVD 88, from NCEI's
// DEM_all mosaic (CUDEM 1/9 arc-second, about 3 m, across Penobscot Bay; coarser models beyond). USGS 3DEP
// above stops at the waterline (water reads -3 m). Same grid shape as readDem's; res in degrees per cell.
const NCEI = 'https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_all/ImageServer/exportImage';
export async function readTopobathy(w, s, e, n, res) {
  const W = Math.round((e - w) / res), H = Math.round((n - s) / res);
  const r = Math.max((e - w) / W, (n - s) / H), cx = (w + e) / 2, cy = (s + n) / 2;   // square cells, as the service wants
  const q = new URLSearchParams({ bbox: `${cx - W * r / 2},${cy - H * r / 2},${cx + W * r / 2},${cy + H * r / 2}`, bboxSR: 4326, imageSR: 4326, size: `${W},${H}`,
    format: 'tiff', pixelType: 'F32', interpolation: 'RSP_BilinearInterpolation', compression: 'LZW' });
  tmark('topobathy start');
  const buf = await (await cachedFetch(`${NCEI}?${q}&f=image`)).arrayBuffer();
  const img = await (await GeoTIFF.fromArrayBuffer(buf)).getImage();
  const data = (await img.readRasters({ samples: [0] }))[0];
  const [ox, oy] = img.getOrigin(), [rx, ry] = img.getResolution();
  const elev = new Float32Array(data.length);
  for (let i = 0; i < data.length; i++) { const v = data[i]; elev[i] = v > -11000 && v < 9000 ? v : -3; }   // no-data: sea level
  tmark('topobathy done');
  const g = { w: img.getWidth(), h: img.getHeight(), west: ox, north: oy, dx: rx, dy: -ry, elev };
  fillPits(g); return g;
}
// (v1308, the user: "You have a waterfall on the side [of the Rockland library], which is crazy") pits in NCEI's lidar
// ground, well above the sea, that it gives as holes down to below sea level: the ground's shader drew them as water,
// boulders round their rims, and from the street their walls read as a waterfall. Each box's cells lower than `below`
// are filled across, row by row, between the good ground either side.
const PITS = [
  { w: -69.11250, e: -69.11212, s: 44.10550, n: 44.10574, below: 6.0 },   // north of Rockland Public Library (to -3.3 m, in ground at 7-9 m)
];
function fillPits(g) {
  for (const P of PITS) {
    if (P.e < g.west || P.w > g.west + g.w * g.dx || P.n < g.north - g.h * g.dy || P.s > g.north) continue;
    const c0 = Math.max(0, Math.floor((P.w - g.west) / g.dx)), c1 = Math.min(g.w - 1, Math.ceil((P.e - g.west) / g.dx));
    const r0 = Math.max(0, Math.floor((g.north - P.n) / g.dy)), r1 = Math.min(g.h - 1, Math.ceil((g.north - P.s) / g.dy));
    for (let r = r0; r <= r1; r++) {
      const E = g.elev, row = r * g.w; let c = c0;
      while (c <= c1) {
        if (E[row + c] >= P.below) { c++; continue; }
        let d = c; while (d + 1 <= c1 && E[row + d + 1] < P.below) d++;
        const L = c > 0 && E[row + c - 1] >= P.below ? E[row + c - 1] : null, R = d < g.w - 1 && E[row + d + 1] >= P.below ? E[row + d + 1] : null;
        const a = L ?? R ?? P.below + 1, b = R ?? L ?? P.below + 1;
        for (let k = c; k <= d; k++) E[row + k] = a + (b - a) * (k - c + 1) / (d - c + 2);
        c = d + 1;
      }
    }
  }
}

const NAIP = 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage';
// When NAIP's service hangs (v1117: on 2026-11-05 every export timed out and Marin came up bare grey), the photos come
// from The National Map's cached imagery basemap instead (USGS Imagery Only: NAIP and other public-domain photos, served
// from a different system). NAIP gets 25 s; after two of its failures in a row it's skipped for this visit.
const USGS_IMG = 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export';
let naipFails = 0, patientFails = 0;
export const PHOTO_SOURCES = new Set();   // (which have been used, for the credits)
// (v1314, London) a region outside NAIP's reach names a WMS for its photos (regions3d.js photoWms): London's is EOX's
// Sentinel-2 cloudless mosaic, 10 m a pixel
const PHOTO_WMS = REGIONS3D[REGION3D].photoWms || null;
async function wmsPhoto(w, s, e, n, maxPx, raw = false) {
  // (v1328, reported: "It seems to be stuck on loading aerial photos in the British London view") kept with the site, the
  // overview's and the tiles' (design/london/fetch_photos.py); anything else asked of the service, for no more pixels than it
  // has: it was asked for 4,000 where its mosaic holds 800, and took many seconds over each
  maxPx = Math.max(64, Math.min(maxPx, Math.round(Math.max(e - w, n - s) / 0.00006)));
  const res = Math.max(e - w, n - s) / maxPx, W = Math.min(4096, Math.round((e - w) / res)), H = Math.min(4096, Math.round((n - s) / res));
  const kept = PHOTO_WMS.kept && maxPx > 700 ? `${PHOTO_WMS.kept}/${[w, s, e, n].map(v => v.toFixed(3)).join('_')}.jpg` : null;
  const u = `${PHOTO_WMS.url}?service=WMS&version=1.1.1&request=GetMap&layers=${PHOTO_WMS.layer}&styles=&srs=EPSG:4326&bbox=${w},${s},${e},${n}&width=${W}&height=${H}&format=image/jpeg`;
  let blob = null;
  if (kept) try { const r = await cachedFetch(kept); if (r.ok) blob = await r.blob(); } catch (_) {}
  if (!blob) { const ctl = new AbortController(), kill = setTimeout(() => ctl.abort(), 30000); try { blob = await (await cachedFetch(u, u, { signal: ctl.signal })).blob(); } finally { clearTimeout(kill); } }
  PHOTO_SOURCES.add(PHOTO_WMS.src || 'wms');
  if (raw) return { blob, lift: PHOTO_WMS.lift || 0, west: w, east: e, south: s, north: n };
  let img = await createImageBitmap(blob);
  // (v1318: Sentinel-2's mosaic is dark, a mean of 64 where NAIP's is over 100: a city at dusk. `lift` screens it on itself,
  // 1 - (1 - x)^2, that much of the way)
  if (PHOTO_WMS.lift) try {
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d');
    cx.drawImage(img, 0, 0); cx.globalCompositeOperation = 'screen'; cx.globalAlpha = PHOTO_WMS.lift; cx.drawImage(img, 0, 0);
    const up = await createImageBitmap(cv); img.close?.(); img = up; cv.width = cv.height = 0;
  } catch (err) { console.warn('[terrain3d] photo lift', err); }
  return { img, west: w, east: e, south: s, north: n };
}
// NAIP with a state missing (December 2026: all of Maine solid black, so Kittery and York across the river from Portsmouth
// were a black hole). What's solid black, a sixteenth of the photo's size at a time and one step round it, is drawn from the
// USGS's other imagery, the same box at the same size.
async function fillBlack(blob, url) {
  const img = await createImageBitmap(blob).catch(() => { throw Object.assign(new Error('no picture'), { name: `no picture: ${blob.type} ${blob.size}`, bad: true }); }), W = img.width, H = img.height, w = Math.ceil(W / 16), h = Math.ceil(H / 16);
  const small = new OffscreenCanvas(w, h), sx = small.getContext('2d', { willReadFrequently: true }); sx.drawImage(img, 0, 0, w, h);
  const d = sx.getImageData(0, 0, w, h), p = d.data, on = new Uint8Array(w * h); let n = 0;
  for (let i = 0; i < on.length; i++) if (p[i * 4] + p[i * 4 + 1] + p[i * 4 + 2] < 9) { on[i] = 1; n++; }
  if (n < on.length * 0.01) { img.close(); return blob; }
  let fill; try { fill = await createImageBitmap(await (await cachedFetch(url)).blob()); } catch (err) { img.close(); throw err; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = 0; for (let v = Math.max(0, y - 1); v <= Math.min(h - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) a |= on[v * w + u];
    p[(y * w + x) * 4 + 3] = a ? 255 : 0;
  }
  sx.putImageData(d, 0, 0);
  const top = new OffscreenCanvas(W, H), tx = top.getContext('2d'); tx.drawImage(small, 0, 0, W, H); tx.globalCompositeOperation = 'source-in'; tx.drawImage(fill, 0, 0, W, H);
  const out = new OffscreenCanvas(W, H), ox = out.getContext('2d'); ox.drawImage(img, 0, 0); ox.drawImage(top, 0, 0); img.close(); fill.close(); PHOTO_SOURCES.add('usgs');
  return out.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
}
// raw: as it came, { blob } in place of { img }, for photoTexture and addCanopyAway to unpack in the worker
// `wait`: how long NAIP may take. The ground's own photos can't hold the page up; the close-up one can come late over
// what's there, and by December 2026 NAIP was answering in 30 to 45 s: given up on at 25, it left the coarse one in its place.
export async function photo(w, s, e, n, maxPx = 4000, raw = false, wait = 25000) {
  if (PHOTO_WMS) return wmsPhoto(w, s, e, n, maxPx, raw);
  const res = Math.max(e - w, n - s) / maxPx, W = Math.round((e - w) / res), H = Math.round((n - s) / res);
  const q = new URLSearchParams({ bbox: `${w},${s},${e},${n}`, bboxSR: 4326, imageSR: 4326, size: `${W},${H}`, format: 'jpg', compressionQuality: 82 });
  const naipUrl = `${NAIP}?${q}&f=image`, usgsUrl = `${USGS_IMG}?${q}&f=image`;
  tmark('photo start');
  let blob = null; const c = await cacheP;
  // (Exeter: its ground kept with the site, so the service's slow days don't leave it plain: design/buildings/exeter_photos.py)
  const kept = REGIONS3D[REGION3D].photoKept; if (kept && maxPx === 4000) try { const b = await (await cachedFetch(`${kept}/${[w, s, e, n].map(v => v.toFixed(3)).join('_')}.jpg`)).blob(); if (/^image/.test(b.type)) { blob = b; PHOTO_SOURCES.add('naip'); } } catch (_) {}
  const own = !!blob;
  if (!blob) for (const [u, src] of [[naipUrl, 'naip'], [usgsUrl, 'usgs']]) { const hit = c && await c.match(u); if (hit) { blob = await hit.blob(); PHOTO_SOURCES.add(src); break; } }
  if (!blob && (naipFails < 2 || (wait > 25000 && patientFails < 2))) {
    const ctl = new AbortController(), kill = setTimeout(() => ctl.abort(), wait);
    try { blob = await (await cachedFetch(naipUrl, naipUrl, { signal: ctl.signal })).blob(); if (wait > 25000) patientFails = 0; else naipFails = 0; PHOTO_SOURCES.add('naip'); }
    catch (err) { if (wait > 25000) patientFails++; else naipFails++; console.warn('[terrain3d] NAIP photo failed, trying USGS imagery', err?.name || err); }
    finally { clearTimeout(kill); }
  }
  if (blob && SEACOAST && !own) blob = await fillBlack(blob, usgsUrl).catch(err => { console.warn('[terrain3d] black part of the photo not filled', err?.name || err); return err?.bad ? null : blob; });
  // (2027-01-01: NAIP's service sometimes answers, as if all were well, with something that's no picture: not kept, and the USGS's used)
  if (blob && !/^image\//.test(blob.type || 'image/')) blob = null;
  if (!blob) { c?.delete(naipUrl).catch(() => {}); blob = await (await cachedFetch(usgsUrl)).blob(); PHOTO_SOURCES.add('usgs'); }
  tmark('photo done');
  // The service grows the box about its centre until the pixels are square; the same rule here
  // reproduces the extent it reports (checked against its f=json answers to ~1e-12°), saving a
  // round trip to a service that is sometimes very slow.
  const r = Math.max((e - w) / W, (n - s) / H), cx = (w + e) / 2, cy = (s + n) / 2;
  return { ...(raw ? { blob } : { img: await createImageBitmap(blob) }), west: cx - W * r / 2, east: cx + W * r / 2, south: cy - H * r / 2, north: cy + H * r / 2 };
}

// ── Maine's own orthophotos (v1261, asked of Camden's ground close up: "look how blurry this is"): the state's coastal
// flights (Maine GeoLibrary / Maine DEP, James W. Sewall), 12.5–15 cm a pixel against NAIP's 60 cm, leaf-on, served by
// the state's image service (it lets this site load them). For the close-up photo only: a box wholly inside one of
// these flights' boxes, asked of the newest first. Outside a flight's actual coverage the service paints black, so a
// photo with any real share of pure black (or white) is refused and the caller falls back to NAIP.
const MAINE_ORTHO = 'https://gis.maine.gov/image/rest/services/Coastal/';
const MAINE_SETS = [
  ['Maine_Orthoimagery_Coastal_Acadia_2025', [-68.63, 44.075, -67.5, 44.666]],
  ['Maine_Orthoimagery_Coastal_Penobscot_Bay_2024', [-69.26, 43.754, -68.493, 44.681]],
  ['orthoCoastalMidcoast2023', [-70.005, 43.677, -69.113, 44.393]],
  ['orthoCoastalCascoBay2022', [-70.385, 43.507, -69.723, 43.987]],
  ['orthoCoastalSouthCoast2021', [-70.735, 43.036, -70.178, 43.634]]];   // (v1391: not Portsmouth's waterfront, nor Kittery's Foreside (v1392): its shadows there are bright blue-green and purple)
let maineFails = 0;
// New York State's (NYS ITS), 15 cm, leaf-off in spring: Central Park's ground close up, its paths, lawns and rock under the
// bare trees, where the summer photo has only their crowns and black shade. A regional box, as Maine's flights are.
const NYS_ORTHO = 'https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer/export', NYS_BOX = [-73.9835, 40.763, -73.948, 40.802];
let nysFails = 0;
async function nysPhoto(w, s, e, n, maxPx, raw = false) {
  const r = Math.max(e - w, n - s) / maxPx, W = Math.round((e - w) / r), H = Math.round((n - s) / r), cx = (w + e) / 2, cy = (s + n) / 2;
  const b = { west: cx - W * r / 2, east: cx + W * r / 2, south: cy - H * r / 2, north: cy + H * r / 2 };   // (square pixels asked for, so none added)
  const q = new URLSearchParams({ bbox: `${b.west},${b.south},${b.east},${b.north}`, bboxSR: 4326, imageSR: 4326, size: `${W},${H}`, format: 'jpg', f: 'image' }), u = `${NYS_ORTHO}?${q}`;
  const ctl = new AbortController(), kill = setTimeout(() => ctl.abort(), 30000);
  try { const blob = await (await cachedFetch(u, u, { signal: ctl.signal })).blob(); if (raw) { nysFails = 0; PHOTO_SOURCES.add('nys'); return { blob, lift: 0.5, ...b, spring: true }; }
    let img = await createImageBitmap(blob); nysFails = 0;
    // (a hazy, dim print beside NAIP's: screened on itself part of the way, as London's is)
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d');
    g.drawImage(img, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.5; g.drawImage(img, 0, 0);
    img.close?.(); img = await createImageBitmap(cv); cv.width = cv.height = 0;
    PHOTO_SOURCES.add('nys'); return { img, ...b, spring: true }; } finally { clearTimeout(kill); }
}
export async function finePhoto(w, s, e, n, maxPx = 3200, raw = false) {
  if (PHOTO_WMS) return wmsPhoto(w, s, e, n, Math.min(maxPx, 2048), raw);
  const mw = (w + e) / 2, ms = (s + n) / 2;
  if (nysFails < 3 && mw > NYS_BOX[0] && mw < NYS_BOX[2] && ms > NYS_BOX[1] && ms < NYS_BOX[3]) try { return await nysPhoto(w, s, e, n, maxPx, raw); } catch (err) { nysFails++; console.warn('[terrain3d] NYS orthophoto failed', err?.name || err); }
  const sets = MAINE_SETS.filter(([, b]) => w >= b[0] && e <= b[2] && s >= b[1] && n <= b[3]);
  if (sets.length && maineFails < 3) {
    const res = Math.max(e - w, n - s) / maxPx, W = Math.round((e - w) / res), H = Math.round((n - s) / res);
    const q = new URLSearchParams({ bbox: `${w},${s},${e},${n}`, bboxSR: 4326, imageSR: 4326, size: `${W},${H}`, format: 'jpg', compressionQuality: 85 });
    for (const [name] of sets) {
      const ctl = new AbortController(), kill = setTimeout(() => ctl.abort(), 40000);
      try {
        const u = `${MAINE_ORTHO}${name}/ImageServer/exportImage?${q}&f=image`;
        const blob = await (await cachedFetch(u, u, { signal: ctl.signal })).blob(), img = await createImageBitmap(blob);
        // (no coverage: black. Look at it small, and count the pixels that are black through and through)
        const cv = new OffscreenCanvas(48, 48), cx2 = cv.getContext('2d'); cx2.drawImage(img, 0, 0, 48, 48);
        // (or white: the 2021 South Coast flight's, which stops along a line through downtown Portsmouth, and left Market
        // Square and the South End under a blank white sheet)
        const px = cx2.getImageData(0, 0, 48, 48).data; let black = 0, white = 0;
        for (let i = 0; i < px.length; i += 4) { if (px[i] + px[i + 1] + px[i + 2] < 9) black++; else if (Math.min(px[i], px[i + 1], px[i + 2]) > 252) white++; }
        if (black > 48 * 48 * 0.01 || white > 48 * 48 * 0.03) { img.close?.(); continue; }
        maineFails = 0; PHOTO_SOURCES.add('maine');
        const r = Math.max((e - w) / W, (n - s) / H), cx = (w + e) / 2, cy = (s + n) / 2;
        return { img, west: cx - W * r / 2, east: cx + W * r / 2, south: cy - H * r / 2, north: cy + H * r / 2 };
      } catch (err) { maineFails++; console.warn('[terrain3d] Maine orthophoto failed', name, err?.name || err); }
      finally { clearTimeout(kill); }
    }
  }
  return photo(w, s, e, n, Math.min(2600, Math.round(Math.max((e - w) * MX, (n - s) * MY) / 0.55)), raw, 90000);
}

// The close-up photo layer (v1255 in Bird's-eye; v1262 shared with the helm): one sharper photo where you're looking,
// laid over every ground material wrapped with detailPhoto() in its shader, faded out at its box's edges. DETAIL keeps
// its texture, its box (world x0, z0, x1, z1) and the fetch's bookkeeping; showDetail() puts a fetched photo in.
// (the State's photo is early spring's: its long shadows navy blue, its ground bare and brown under trees drawn in leaf. The
// shadows to a plain dark, the brown part of the way to grass; a pool's blue and a path's grey left alone)
export const SUMMER = `vec3 summer(vec3 c) { float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c.g = max(c.g, min((c.r + c.b) * 0.5, c.g * 1.18));   // (its purple cast)
  float sat = (c.b - c.r) / max(l, 0.004), navy = smoothstep(0.0, 0.35, sat) * (1.0 - smoothstep(0.08, 0.13, l) * smoothstep(0.55, 0.8, sat)) * (1.0 - smoothstep(0.2, 0.36, l));
  c = mix(c, l * vec3(1.02, 1.0, 0.92) + vec3(0.012, 0.012, 0.010), navy);
  float brown = smoothstep(1.15, 1.7, c.r / max(c.b, 0.004)) * (1.0 - smoothstep(0.16, 0.34, l)); return mix(c, l * vec3(0.88, 1.10, 0.42), 0.5 * brown); }`;
export const DETAIL = { spring: { value: 0 }, tex: { value: null }, rect: { value: new THREE.Vector4(0, 0, -1, -1) }, on: { value: 0 }, busy: false, key: '', still: 0, last: '' };
DETAIL.tex.value = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); DETAIL.tex.value.needsUpdate = true;
// (v1393) The national photo's shadows are blue, and Kittery's Foreside, half shade in it, was navy ground round every house:
// what's dark and bluer than it is red or green goes a plain dark, a little lighter. (linear colours)
const PLAIN_SHADE = `
  { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)), k = (1.0 - smoothstep(0.05, 0.16, l)) * smoothstep(1.0, 1.25, c.b / max(0.002, max(c.r, c.g)));
    diffuseColor.rgb = mix(c, vec3(1.04, 1.0, 0.90) * (l * 0.8 + 0.028), k); }`;
export function detailPhoto(mat) {
  const was = mat.onBeforeCompile, key = mat.customProgramCacheKey, DET = DETAIL;
  mat.onBeforeCompile = (sh, r) => {
    was?.call(mat, sh, r);
    sh.uniforms.uDet = DET.tex; sh.uniforms.uDetRect = DET.rect; sh.uniforms.uDetOn = DET.on; sh.uniforms.uDetSpring = DET.spring;
    sh.vertexShader = 'varying vec2 vDetW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vDetW = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = 'uniform sampler2D uDet;\nuniform vec4 uDetRect;\nuniform float uDetOn;\nuniform float uDetSpring;\nvarying vec2 vDetW;\n' + SUMMER + '\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  if (uDetOn > 0.0) { vec2 du = (vDetW - uDetRect.xy) / (uDetRect.zw - uDetRect.xy);
    vec2 eg = min(du, 1.0 - du); float k = smoothstep(0.0, 0.12, min(eg.x, eg.y)) * uDetOn;
    if (k > 0.0) { vec3 dc = texture2D(uDet, du).rgb; if (uDetSpring > 0.5) dc = summer(dc); diffuseColor.rgb = mix(diffuseColor.rgb, dc, k); } }${SEACOAST ? PLAIN_SHADE : ''}`);
  };
  mat.customProgramCacheKey = () => (key ? key.call(mat) : '') + '+det';
  return mat;
}
// A raw photo as a texture (photo(..., raw)): unpacked in the worker and sent to the graphics card a strip at a turn (a whole
// one, 4,000 pixels square, held the page for up to a third of a second). In it goes only when it's all there.
const STRIP = 256;
// dem: that grid's trees found from it on the way (addCanopy's, with the same liftAt and strict)
export async function photoTexture(ph, renderer, aniso = 8, pri = 0, dem = null, liftAt = null, strict = false) {
  const { W, H, strips, mask } = await ask({ blob: ph.blob, lift: ph.lift, strips: STRIP, ...(dem ? forTrees(dem, ph, strict) : {}) });
  if (dem) lift(dem, mask, liftAt);
  const t = new THREE.FramebufferTexture(W, H); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;   // (three.js's name for a texture with room made and nothing in it yet)
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  await sliced((function* () {
    renderer.initTexture(t); yield; const at = new THREE.Vector2();
    for (let k = 0; k < strips.length; k++) { t.generateMipmaps = k === strips.length - 1; at.set(0, k * STRIP); renderer.copyTextureToTexture(at, { image: strips[k] }, t); strips[k].close(); yield; }
  })(), pri);
  return t;
}
export function showDetail(ph, aniso = 8) {   // (ph.tex: photoTexture's, already made)
  const t = ph.tex || new THREE.Texture(ph.img); if (!ph.tex) { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; }
  const old = DETAIL.tex.value; DETAIL.tex.value = t; old.image?.close?.(); old.dispose();
  DETAIL.rect.value.set(wx(ph.west), wz(ph.north), wx(ph.east), wz(ph.south)); DETAIL.on.value = 1; DETAIL.spring.value = ph.spring ? 1 : 0;
}

// Tree height: the elevation is bare earth, so lift cells the photo shows as forest
// (dark, green-leaning) by a typical Maine spruce height, smoothed at the edges.
// liftAt(x, y) → 0..1 lets the 3D-tree corridor near the route use real trees instead.
// strict (v1032, a city's: SF Bay, New York): only plainly green cells are trees. The loose test (dark, not red
// or blue) took Brooklyn's building shadows and dark roofs for forest and planted spruce on them.
export function addCanopy(dem, t, liftAt = null, strict = false) {
  lift(dem, canopyMask(dem, photoAtCells(dem, t), strict), liftAt);
}
// the same with the photo unpacked and its trees found in the worker (t.blob: photo()'s, raw)
export async function addCanopyAway(dem, t, liftAt = null, strict = false) {
  lift(dem, (await ask({ blob: t.blob, img: t.blob ? null : t.img, lift: t.lift, ...forTrees(dem, t, strict) })).mask, liftAt);
}
const forTrees = ({ w, h, west, north, dx, dy, elev }, t, strict) => ({ grid: { w, h, west, north, dx, dy, elev }, box: { west: t.west, east: t.east, south: t.south, north: t.north }, strict });
function lift(dem, m, liftAt) {
  const { w, h } = dem;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (dem.elev[i] <= 0.8) continue;
    const xm = x * dem.dx * MX, ym = y * dem.dy * MY;   // metres, for a smooth stand-height variation
    const lift = liftAt ? liftAt(x, y) : 1;
    if (lift > 0) dem.elev[i] += lift * m[i] * (13 + 2.5 * Math.sin(xm / 70) * Math.cos(ym / 55) + 1.5 * Math.sin(xm / 23 + ym / 31));
  }
  dem.canopy = m;
}

// One mesh over a DEM grid (optionally only the cells under a photo), at a stride:
// 1 = every cell, 4 = every 4th, for terrain far from the boat. yOf, if given, maps an elevation
// to the mesh's height (Empty Bay deepens the seabed by its exaggeration). uvT, if given, is a different photo to
// take the texture coordinates from (bay3d.js: the whole bay's, under a tile still waiting for its own; v1049).
// gridMesh: at once; gridMeshJob: the same as a job for slice.js's sliced().
export const gridMesh = (...a) => now(gridMeshJob(...a));
export function* gridMeshJob(dem, t, stride, mat, yOf = null, uvT = t) {
  const c0 = Math.max(0, Math.floor((t.west - dem.west) / dem.dx - 1)), c1 = Math.min(dem.w - 1, Math.ceil((t.east - dem.west) / dem.dx));
  const r0 = Math.max(0, Math.floor((dem.north - t.north) / dem.dy - 1)), r1 = Math.min(dem.h - 1, Math.ceil((dem.north - t.south) / dem.dy));
  const cols = [], rows = [];
  for (let x = c0; x < c1; x += stride) cols.push(x); cols.push(c1);
  for (let y = r0; y < r1; y += stride) rows.push(y); rows.push(r1);
  const w = cols.length, h = rows.length;
  const pos = new Float32Array(w * h * 3), uv = new Float32Array(w * h * 2), gidx = new Int32Array(w * h);
  for (let y = 0; y < h; y++) { const gy = rows[y]; if (y % 8 === 0) yield; for (let x = 0; x < w; x++) {
    const gx = cols[x], gi = gy * dem.w + gx, i = y * w + x;
    const lon = dem.west + (gx + 0.5) * dem.dx, lat = dem.north - (gy + 0.5) * dem.dy;
    pos[i * 3] = wx(lon); pos[i * 3 + 1] = yOf ? yOf(dem.elev[gi]) : dem.elev[gi]; pos[i * 3 + 2] = wz(lat); gidx[i] = gi;
    uv[i * 2] = (lon - uvT.west) / (uvT.east - uvT.west); uv[i * 2 + 1] = (uvT.north - lat) / (uvT.north - uvT.south);   // ImageBitmap textures aren't flipped
  } }
  const idx = new Uint32Array((w - 1) * (h - 1) * 6); let k = 0;
  for (let y = 0; y < h - 1; y++) { if (y % 16 === 0) yield; for (let x = 0; x < w - 1; x++) {
    const a = y * w + x, b = a + 1, c = a + w, d = c + 1;
    idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d;
  } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  yield* normals(g); yield* sphere(g);
  if (dem.rock) { const rk = new Float32Array(w * h); for (let i = 0; i < w * h; i++) rk[i] = dem.rock[gidx[i]]; g.setAttribute('rock', new THREE.BufferAttribute(rk, 1)); }   // (a cliff's face: cliffDem)
  const mesh = new THREE.Mesh(g, mat); mesh.userData.gidx = gidx; mesh.userData.gw = w; mesh.userData.gh = h;   // (gw x gh vertices: helm3d's shore patches skirt it)
  return mesh;
}
// Cliffs (v1191, asked of New York: "are you depicting the Palisades?"): USGS's 10 m ground smooths a wall of rock 50-100 m
// high into a 30-35 degree slope, wooded in the photo. Along a cliff's mapped line (OpenStreetMap natural=cliff), within
// BAND m of it, the ground between the foot and the top (the lowest and highest dry ground within 90 m) is steepened:
// its middle drawn together, about three times as steep (a wall), the top and the foot as they were; and the steep part is marked as
// rock (dem.rock, 0-1: gridMesh's 'rock' for the ground's shader, and no trees on it). Once per grid.
export const cliffDem = (...a) => now(cliffDemJob(...a));   // (cliffDemJob: the same as a job for slice.js's sliced())
export function* cliffDemJob(dem, lines, BAND = 60) {
  if (!lines?.length || dem.cliffed) return dem;
  dem.cliffed = true;
  const { w, h, elev } = dem, lat0 = dem.north - dem.dy * h / 2, mx = dem.dx * 111320 * Math.cos(lat0 * Math.PI / 180), my = dem.dy * 111120;
  const dist = new Float32Array(w * h).fill(1e9), band = [];
  const bx = Math.ceil(BAND / mx) + 1, by = Math.ceil(BAND / my) + 1;
  let q0 = 0;
  for (const L of lines) for (let k = 0; k + 1 < L.length; k++) {
    if (++q0 % 64 === 0) yield;
    const ax = (L[k][0] - dem.west) / dem.dx, ay = (dem.north - L[k][1]) / dem.dy, cx = (L[k + 1][0] - dem.west) / dem.dx, cy = (dem.north - L[k + 1][1]) / dem.dy;
    const x0 = Math.max(0, Math.floor(Math.min(ax, cx)) - bx), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, cx)) + bx), y0 = Math.max(0, Math.floor(Math.min(ay, cy)) - by), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, cy)) + by);
    if (x0 > x1 || y0 > y1) continue;
    const ux = (cx - ax) * mx, uy = (cy - ay) * my, uu = ux * ux + uy * uy || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = (x + 0.5 - ax) * mx, py = (y + 0.5 - ay) * my, t = Math.max(0, Math.min(1, (px * ux + py * uy) / uu));
      const d = Math.hypot(px - t * ux, py - t * uy), i = y * w + x;
      if (d < BAND && dist[i] >= BAND) band.push(i);
      if (d < dist[i]) dist[i] = d;
    }
  }
  if (!band.length) return dem;
  const orig = elev.slice(), rx = Math.ceil(90 / mx), ry = Math.ceil(90 / my);
  const ss = t => t * t * t * (t * (t * 6 - 15) + 10), sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (const i of band) {
    if (++q0 % 256 === 0) yield;
    const e = orig[i]; if (e < -2.5) continue;   // (the water off its foot stays water)
    const x = i % w, y = (i - x) / w; let lo = Infinity, hi = -Infinity;
    for (let yy = Math.max(0, y - ry); yy <= Math.min(h - 1, y + ry); yy++) for (let xx = Math.max(0, x - rx); xx <= Math.min(w - 1, x + rx); xx++) {
      const v = orig[yy * w + xx]; if (v < -2.5) continue; if (v < lo) lo = v; if (v > hi) hi = v;
    }
    if (hi - lo < 12) continue;
    const t = (e - lo) / (hi - lo), f = t <= 0.12 || t >= 0.88 ? t : 0.12 + 0.76 * ss(ss((t - 0.12) / 0.76));
    elev[i] = e + (lo + f * (hi - lo) - e) * (1 - sm(0.6 * BAND, BAND, dist[i]));
  }
  const rock = new Float32Array(w * h);
  for (const i of band) {
    const x = i % w, y = (i - x) / w; if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1 || elev[i] < -2.5) continue;
    const g = Math.hypot((elev[i + 1] - elev[i - 1]) / (2 * mx), (elev[i + w] - elev[i - w]) / (2 * my));
    rock[i] = sm(0.8, 1.4, g) * (1 - sm(0.7 * BAND, BAND, dist[i]));   // (39 degrees and steeper: rock by 54)
  }
  dem.rock = rock;
  return dem;
}
export function photoMat(t, aniso = 8, opts = {}) {
  const tex = t.tex || new THREE.Texture(t.img);   // (t.tex: photoTexture's, already made)
  if (!t.tex) { tex.flipY = false; tex.needsUpdate = true; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = aniso; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; }
  const m = new THREE.MeshLambertMaterial({ map: tex });
  if (opts.shore) shoreShader(m);
  return m;
}
// A city's ground from a ten-metre satellite photo (v1357, London): close to, that photo is brown and tan smears, and black where
// a tree's shade fell. Near the eye each patch is drawn as what its colour says it is, paving and yards or grass, with a grain
// of its own; from high up, and far off, the photo as it was. The banks' steep edge is kept from going black, the foreshore mud.
export function cityShader(m, keep = '', grey = false) {   // (grey: New York's paving, asphalt and concrete, not London's stone)
    // keep: where not to (GLSL, 1 there: a park with its own ground)
  const was = m.onBeforeCompile, wasKey = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    was?.call(m, sh, r);
    sh.vertexShader = 'varying vec3 vCityW;\n' + sh.vertexShader.replace('#include <project_vertex>', 'vCityW = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <project_vertex>');
    sh.fragmentShader = `varying vec3 vCityW;
      float ctH(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
      float ctN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ctH(i), ctH(i + vec2(1, 0)), f.x), mix(ctH(i + vec2(0, 1)), ctH(i + vec2(1, 1)), f.x), f.y); }\n` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      if (vCityW.y > -1.0) {
        vec2 q = vCityW.xz; float dd = length(fwidth(q)), near = (1.0 - smoothstep(6.0, 40.0, dd))${keep && ` * (1.0 - (${keep}))`};
        vec3 c = diffuseColor.rgb; float L = dot(c, vec3(0.3, 0.59, 0.11)), veg = (c.g - 0.55 * c.r - 0.45 * c.b) / (L + 0.03);
        float a = ctN(q / 19.0), b = ctN(q / 5.3 + 7.0), g = ctN(q / 1.1 + 3.0), fine = 1.0 - smoothstep(0.3, 1.6, dd), lum = clamp(0.72 + 0.55 * sqrt(L), 0.75, 1.15);
        veg = ${REGION3D === 'london' || grey ? 'smoothstep(0.03, 0.075, veg + (b - 0.5) * 0.03)' : 'smoothstep(0.0, 0.16, veg)'};   // (London and New York: one or the other, halfway between is sand)
        vec3 pave = mix(${grey ? 'vec3(0.2, 0.202, 0.2), vec3(0.29, 0.288, 0.278)' : REGION3D === 'london' ? 'vec3(0.235, 0.23, 0.22), vec3(0.315, 0.31, 0.295)' : 'vec3(0.245, 0.235, 0.215), vec3(0.33, 0.315, 0.285)'}, a) * (0.9 + 0.2 * b), grass = mix(vec3(0.105, 0.15, 0.052), vec3(0.165, 0.205, 0.08), a) * (0.88 + 0.24 * b);
        vec3 k = mix(pave, grass, veg) * lum * (1.0 + fine * (g - 0.5) * 0.22);
        k = mix(vec3(0.17, 0.15, 0.115) * (0.85 + 0.3 * b), k, smoothstep(1.2, 2.8, vCityW.y));
        diffuseColor.rgb = mix(c, k, 0.88 * near);
      }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal = normalize(mix(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), 0.75 * (1.0 - smoothstep(4.0, 9.0, vCityW.y))));`);
  };
  m.customProgramCacheKey = () => (wasKey ? wasKey.call(m) : '') + '+city' + (keep && 'k') + (grey ? 'g' : '');
  return m;
}
// The shore between the tides (v1243, asked: "add more detail to the shoreline of the Fox Islands Thorofare"). The aerial photo
// runs its trees and lawns straight into the water, and the 10 m ground can't hold a ledge; the ground's lowest few metres over
// the water (y 0) are painted as a Maine shore is at half tide: dark olive rockweed hanging from the water up to about 1.3 m,
// then bare granite whitened by barnacles to about 2.4 m, fading into the photo above, every edge broken up by a noise of its
// own so the bands wander as they do along a real ledge. Seen from the deck; from far off it's narrower than a pixel.
export function shoreShader(m) {
  // (v1246, Bird's-eye) on top of whatever the material's shader already does (bay3d.js grades its photos the same way)
  const was = m.onBeforeCompile, wasKey = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    was?.call(m, sh, r);
    sh.vertexShader = 'varying vec3 vShoreW;\nvarying float vShoreUp;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
  { vec4 shw = vec4(transformed, 1.0); vec3 shn = objectNormal;
  #ifdef USE_INSTANCING
    shw = instanceMatrix * shw; shn = mat3(instanceMatrix) * shn;   // (v1252: a rock's place in the world, not its own -1..1; every rock had read as all weed)
  #endif
    vShoreW = (modelMatrix * shw).xyz; vShoreUp = normalize(mat3(modelMatrix) * shn).y; }`);
    sh.fragmentShader = `varying vec3 vShoreW;
varying float vShoreUp;
float shH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float shN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(shH(i), shH(i + vec2(1, 0)), f.x), mix(shH(i + vec2(0, 1)), shH(i + vec2(1, 1)), f.x), f.y); }
float shF(vec2 p) { return 0.5 * shN(p) + 0.3 * shN(p * 2.7 + 17.0) + 0.2 * shN(p * 7.3 + 41.0); }
` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  {   // (after the instance colour: the bands are the bands, on a rock or the ground)
    float y = vShoreW.y; vec2 q = vShoreW.xz;
    float n = shF(q * 0.21), fine = shF(q * 1.9);
    float weedTop = 0.55 + 0.5 * (n - 0.5), rockTop = 1.9 + 0.8 * (shF(q * 0.09 + 5.0) - 0.5);   // (v1252: at mid-tide only the top of the weed is out; was 1.15, a brown skirt round every island)
    vec3 weed = pow(mix(vec3(0.36, 0.3, 0.12), vec3(0.56, 0.47, 0.2), fine) * (0.85 + 0.3 * n), vec3(2.2));   // (rockweed in the sun: olive-gold)   // (sRGB picks, made linear)
    vec3 rock = pow(mix(vec3(0.5, 0.47, 0.44), vec3(0.68, 0.63, 0.59), fine), vec3(2.2));
    rock = mix(rock, pow(vec3(0.8, 0.79, 0.75), vec3(2.2)), smoothstep(0.62, 0.8, shF(q * 3.1 + 9.0)) * smoothstep(rockTop, weedTop, y));   // barnacles
    rock *= 0.72 + 0.28 * smoothstep(weedTop, weedTop + 0.5, y);   // still wet just above the weed
    vec3 shore = mix(weed, rock, smoothstep(weedTop - 0.12, weedTop + 0.12, y));
    // here and there a pocket beach of grey-tan gravel and cobbles instead, darker where the tide has just left it
    float beach = smoothstep(0.66, 0.74, shF(q * 0.012 + 23.0));
    vec3 gravel = pow(mix(vec3(0.5, 0.47, 0.41), vec3(0.66, 0.62, 0.55), fine) * (0.8 + 0.2 * smoothstep(0.0, 1.5, y)), vec3(2.2));
    shore = mix(shore, gravel, beach);
    float k = 1.0 - smoothstep(rockTop - 0.35, rockTop + 0.35, y);
    // above the tides, steep low ground is bare ledge (granite, lichen-grey), not the photo's smear of trees and lawn
    float ledge = (1.0 - smoothstep(0.86, 0.97, vShoreUp)) * (1.0 - smoothstep(4.5 + 3.0 * n, 7.0 + 3.0 * n, y)) * step(0.0, y);
    vec3 granite = pow(mix(vec3(0.52, 0.5, 0.47), vec3(0.66, 0.6, 0.55), shF(q * 0.7 + 3.0)) * (0.85 + 0.3 * fine), vec3(2.2));
    // (v1257, asked: "the embankment looks fake": all of a steep bank was one smooth grey) ledge in outcrops, with its joints:
    // the sheeting that runs level-ish through Maine granite and the cracks across it, dark lines, lichen-blotched; between
    // the outcrops, a bank of earth and grass and roots, the photo's own colour through it
    float dd = length(fwidth(q));   // (metres per pixel here: fine detail fades out before it can shimmer)
    float nearF = 1.0 - smoothstep(0.08, 0.5, dd);
    float isGround = 1.0, outcrop = 0.0;
  #ifdef USE_INSTANCING
    isGround = 0.0;   // (a rock is all rock)
  #endif
    float cover = ledge * (1.0 - k);
    if (cover > 0.001) {   // (only on a steep bank: the rest of the land skips all this)
      cover *= smoothstep(0.1, 0.35, shF(q * 0.13 + 11.0) + 0.25);
      outcrop = isGround > 0.5 ? smoothstep(0.42, 0.56, shF(q * 0.08 + 11.0)) : 1.0;
      if (nearF > 0.0) {
        float sheet = 1.0 - smoothstep(0.0, 0.05 + dd * 0.5, abs(fract(y * 0.75 + shN(q * 0.15) * 1.3) - 0.5) - 0.44);
        float crack = 1.0 - smoothstep(0.0, 0.03 + dd * 0.5, abs(shN(q * vec2(0.55, 0.23) + y * 0.2) - 0.5));
        granite *= 1.0 - 0.55 * max(sheet, crack * 0.8) * nearF;
        granite = mix(granite, pow(vec3(0.74, 0.74, 0.66), vec3(2.2)), smoothstep(0.66, 0.8, shN(q * 1.7 + 31.0)) * 0.6 * nearF);   // pale lichen
      }
      vec3 bank = granite;
      if (outcrop < 0.999) {
        vec3 earth = pow(mix(vec3(0.4, 0.33, 0.24), vec3(0.5, 0.44, 0.33), shN(q * 1.3 + 51.0)), vec3(2.2));
        vec3 grass = pow(mix(vec3(0.33, 0.38, 0.2), vec3(0.45, 0.5, 0.27), shN(q * 0.9 + 61.0)), vec3(2.2));
        bank = mix(earth, grass, smoothstep(0.35, 0.7, shF(q * 0.35 + 71.0) + (vShoreUp - 0.85) * 1.5));
        bank = mix(bank, diffuseColor.rgb, 0.45) * (0.75 + 0.5 * shN(q * 3.3 + 81.0) * nearF + 0.25 * (1.0 - nearF));
      }
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(bank, granite, outcrop), cover);
    }
    // and above the tides on any land, close up, the photo's blur broken by tufts and shadows a metre or less across
    if (nearF * isGround > 0.0) diffuseColor.rgb *= 1.0 - nearF * (1.0 - k) * (0.5 * shN(q * 2.1 + 91.0) - 0.25) * (1.0 - cover * outcrop);
    diffuseColor.rgb = mix(diffuseColor.rgb, shore, k);
    diffuseColor.rgb *= 1.0 - 0.5 * (1.0 - smoothstep(rockTop - 0.45, rockTop - 0.1, y)) * smoothstep(rockTop - 0.95, rockTop - 0.7, y) * (0.4 + 0.6 * shF(q * 0.8 + 2.0)) * (1.0 - beach);   // the black zone (lichen), just above the barnacles
  }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  #ifndef USE_INSTANCING
  {   // (v1257) a steep bank isn't smooth: lumps of ledge and earth catch the light and throw small shadows (a bump from the
      // same noise, in the world; fading out with distance, and on level ground)
    vec3 P = vShoreW; float dd = length(fwidth(P.xz)), st = 1.0 - smoothstep(0.8, 0.96, vShoreUp);
    float amt = st * (1.0 - smoothstep(0.15, 1.2, dd)) * step(0.3, P.y);
    if (amt > 0.0) {
      #define BH(p) (shN((p).xz * 0.7) * 0.8 + shN(vec2(((p).x + (p).z) * 0.5, (p).y * 1.4)) * 0.9 + shN((p).xz * 2.6 + (p).y) * 0.25)
      const float e = 0.2; float b0 = BH(P);
      vec3 gw = vec3(BH(P + vec3(e, 0, 0)) - b0, BH(P + vec3(0, e, 0)) - b0, BH(P + vec3(0, 0, e)) - b0) / e;
      normal = normalize(normal - (viewMatrix * vec4(gw, 0.0)).xyz * 0.9 * amt);
    }
  }
  #endif`);
  };
  m.customProgramCacheKey = () => (wasKey ? wasKey.call(m) : '') + '+shore';
  return m;
}

// Spruce for 3D trees: a tiered lathe up close, a plain cone farther off. Unit height; instances
// scale them. White material so per-instance colours show as they are. Made once, shared.
// A street or park tree (v1032, for SF Bay and New York): a trunk and a round crown, unit height
let BROADLEAF = null;
export function broadleaf() {
  if (BROADLEAF) return BROADLEAF;
  const prof = [[0.07, 0], [0.07, 0.32], [0.55, 0.38], [0.92, 0.55], [0.95, 0.7], [0.75, 0.88], [0.4, 0.98], [0.02, 1]];
  const detailed = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r, h)), 7);
  const simple = new THREE.IcosahedronGeometry(0.75, 0); simple.translate(0, 0.62, 0);
  if (REGION3D === 'sf-bay' || REGION3D === 'new-york-harbor' || REGION3D === 'london' || SEACOAST) {   // (v1364; and New York's, and London's) a rounded, uneven crown of three clumps, as its street trees' (sfstreets3d.js)
    const pos = [], add = g => { g = g.index ? g.toNonIndexed() : g; pos.push(...g.attributes.position.array); }, tk = new THREE.CylinderGeometry(0.05, 0.075, 0.5, 5, 1, true); tk.translate(0, 0.25, 0); add(tk);
    for (const [r, x, y, z] of [[0.62, 0, 0.64, 0], [0.45, 0.4, 0.74, 0.2], [0.44, -0.36, 0.72, -0.26]]) { const b = new THREE.IcosahedronGeometry(1, 1), q = b.attributes.position; for (let i = 0; i < q.count; i++) { const X = q.getX(i), Y = q.getY(i), Z = q.getZ(i), k = r * (1 + 0.16 * Math.sin(X * 5.1 + x * 40) * Math.sin(Z * 4.7 + y * 30)); q.setXYZ(i, X * k + x, Y * k * 0.52 + y, Z * k + z); } add(b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    if (SEACOAST) {   // (seen from a drone among them: round, not faceted, and dappled with leaves)
      const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), trunk = tk.toNonIndexed().attributes.position.count;
      for (let i = trunk; i < p.count; i++) { const [, x, y, z] = [[0, 0, 0.64, 0], [0, 0.4, 0.74, 0.2], [0, -0.36, 0.72, -0.26]][Math.min(2, Math.floor((i - trunk) / ((p.count - trunk) / 3)))]; v.set(p.getX(i) - x, (p.getY(i) - y) * 2.6, p.getZ(i) - z).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
      const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      mat.onBeforeCompile = s => {
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLeaf; varying float vTrunk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTrunk = step(length(position.xz), 0.08) * step(position.y, 0.505); vLeaf = (instanceMatrix * vec4(position, 1.0)).xyz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vLeaf; varying float vTrunk; float lh(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float ln(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(lh(i), lh(i + vec3(1,0,0)), f.x), mix(lh(i + vec3(0,1,0)), lh(i + vec3(1,1,0)), f.x), f.y), mix(mix(lh(i + vec3(0,0,1)), lh(i + vec3(1,0,1)), f.x), mix(lh(i + vec3(0,1,1)), lh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
          .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 q = mod(vLeaf, 512.0); float px = length(fwidth(vLeaf)), a = ln(q * 1.1), b = ln(q * 4.5), k = 1.0 - smoothstep(0.12, 0.5, px); diffuseColor.rgb = vTrunk > 0.5 ? vec3(0.085, 0.066, 0.05) * (0.7 + 0.6 * b) : diffuseColor.rgb * (0.62 + 0.5 * a + k * (0.75 * b - 0.3)); }`);
      };
      if (REGION3D === 'exeter') {   // (its woods seen from a helicopter, beside the campus's own trees: low round crowns, not dark points)
        const far = new THREE.IcosahedronGeometry(1, 0), q = far.attributes.position, u = far.attributes.normal; for (let i = 0; i < q.count; i++) { const X = q.getX(i), Y = q.getY(i), Z = q.getZ(i), k = 1 + 0.14 * Math.sin(X * 5 + 1) * Math.sin(Z * 4.6 + 2); q.setXYZ(i, X * k * 1.06, 0.6 + Y * 0.42, Z * k * 1.06); u.setXYZ(i, X * 0.7, Y + 0.45, Z * 0.7); }
        return (BROADLEAF = { detailed: g, simple: far, mat });
      }
      return (BROADLEAF = { detailed: g, simple, mat });
    }
    return (BROADLEAF = { detailed: g, simple, mat: new THREE.MeshLambertMaterial({ color: 0xffffff }) });
  }
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  return (BROADLEAF = { detailed, simple, mat });
}
// Granite along the waterline (v1243, the Fox Islands Thorofare): boulders and tilted ledge slabs where the ground meets the
// water, so the shore isn't the 10 m grid's one straight step. Shaded by shoreShader too, so each carries its own rockweed
// below about 1.2 m and its barnacles above. Every shore cell (land beside water) near enough (keep(x, y)) gets a few, strung
// along the water's edge between the two cells' centres; their placement is the cell's own, so a tile loads the same rocks
// every time. keep(x, y): 0 none, 1 plain (far), 2 detailed (near). Returns InstancedMeshes (none, one or two).
let ROCK = null;
// (v1252) Maine granite: a rounded block, split along a few joints (flat faces), weathered lumpy. A cube-sphere, so a
// low-poly one still reads as a block, not a ball; n segments a side. Smooth normals: the joints stay soft-edged.
function graniteBlock(n, seed) {
  let sd = seed * 7919 + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const box = new THREE.BoxGeometry(2, 2, 2, n, n, n), p = box.attributes.position, v = new THREE.Vector3(), u = new THREE.Vector3();
  const cuts = []; for (let k = 0, m = 2 + Math.floor(rnd() * 3); k < m; k++) {
    const th = rnd() * 6.283, ph = (rnd() - 0.35) * 1.5; cuts.push([new THREE.Vector3(Math.cos(th) * Math.cos(ph), Math.sin(ph), Math.sin(th) * Math.cos(ph)), 0.55 + rnd() * 0.3]); }
  const ax = [0.9 + rnd() * 0.5, 0.55 + rnd() * 0.3, 0.75 + rnd() * 0.4], f = [rnd() * 9, rnd() * 9, rnd() * 9];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); u.copy(v).normalize().multiplyScalar(1.15);
    v.lerp(u, 0.5);   // half box, half ball: a block worn round
    v.multiplyScalar(1 + 0.07 * Math.sin(v.x * 4.3 + f[0]) * Math.sin(v.y * 3.7 + f[1]) + 0.05 * Math.sin(v.z * 7.1 + v.x * 2.3 + f[2]));
    for (const [c, d] of cuts) { const e = v.dot(c); if (e > d) v.addScaledVector(c, d - e); }   // the joints
    v.set(v.x * ax[0], v.y * ax[1], v.z * ax[2]);
    if (v.y < -0.25) v.y = -0.25 + (v.y + 0.25) * 0.3;   // flat-bottomed, sat down
    p.setXYZ(i, v.x, v.y, v.z);
  }
  // BoxGeometry's faces don't share their edge vertices: weld for smooth normals, then hand them back
  box.computeVertexNormals();
  const key = i => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`, sum = new Map(), nr = box.attributes.normal;
  for (let i = 0; i < p.count; i++) { const k = key(i), s0 = sum.get(k) || [0, 0, 0]; s0[0] += nr.getX(i); s0[1] += nr.getY(i); s0[2] += nr.getZ(i); sum.set(k, s0); }
  for (let i = 0; i < p.count; i++) { const s0 = sum.get(key(i)), l = Math.hypot(...s0) || 1; nr.setXYZ(i, s0[0] / l, s0[1] / l, s0[2] / l); }
  box.deleteAttribute('uv');
  return box;
}
function rockGeo() {
  if (ROCK) return ROCK;
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  mat.onBeforeCompile = sh => {   // (shoreShader below declares vShoreW and shF; this runs after its bands) lichen and grain on the dry rock
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float ry = vShoreW.y; vec2 rq = vShoreW.xz + vShoreW.y * 0.7; float dry = smoothstep(1.0, 1.5, ry);
    float lich = smoothstep(0.6, 0.72, shF(rq * 1.3 + 3.0)), grain = shF(rq * 9.0);
    diffuseColor.rgb *= mix(1.0, 0.86 + 0.24 * grain, dry);
    diffuseColor.rgb = mix(diffuseColor.rgb, pow(vec3(0.74, 0.76, 0.66), vec3(2.2)), lich * dry * 0.7);   // grey-green crust lichen
  }`);
  };
  mat.customProgramCacheKey = () => 'granite';
  return (ROCK = { g: [null, [0, 1, 2].map(k => graniteBlock(3, k + 1)), [0, 1, 2].map(k => graniteBlock(5, k + 1))], mat: shoreShader(mat) });
}
export function shoreRocks(dem, keep, seed = 1, opts = {}) {   // opts (v1245, NOAA's 3 m ground): wl, the waterline's height in the grid (USGS: -2.5, its water reads -3; topobathy: 0); p, the chance a shore edge gets rocks
  const { w, h, elev } = dem, R = rockGeo(), spots = [];
  let sd = (Math.abs(Math.round(seed)) % 2147483646) + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const WL = opts.wl ?? -2.5, PR = opts.p ?? 1, mPerCell = dem.dx * MX;
  // the ground under a point of the grid (cell centres at +0.5); the water's -3 read as the bottom just off a ledge
  const ground = (gx, gy) => {
    const fx = Math.min(w - 1.001, Math.max(0, gx - 0.5)), fy = Math.min(h - 1.001, Math.max(0, gy - 0.5)), x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0;
    const e = (x, y) => { const v = elev[y * w + x]; return v <= WL ? -1.4 : v; };
    return (e(x0, y0) * (1 - tx) + e(x0 + 1, y0) * tx) * (1 - ty) + (e(x0, y0 + 1) * (1 - tx) + e(x0 + 1, y0 + 1) * tx) * ty;
  };
  // (v1253) in stretches: boulder piles here, bare ledge there, not an even necklace round every island. A value noise
  // over the world, about 45 m across, the same whichever grid the rocks are on
  const hsh = (a, b) => { let t = Math.imul(a, 374761393) + Math.imul(b, 668265263) | 0; t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  const patchy = (lon, lat) => { const u = lon * MX / 45, v = lat * MY / 45, i0 = Math.floor(u), j0 = Math.floor(v); let fu = u - i0, fv = v - j0; fu = fu * fu * (3 - 2 * fu); fv = fv * fv * (3 - 2 * fv);
    const a = hsh(i0, j0), b = hsh(i0 + 1, j0), c = hsh(i0, j0 + 1), d = hsh(i0 + 1, j0 + 1); return (a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv; };
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, e = elev[i];
    if (e <= WL || e > 12) continue;
    const lod = keep(x, y); if (!lod) continue;
    const pn = patchy(dem.west + (x + 0.5) * dem.dx, dem.north - (y + 0.5) * dem.dy), gate = Math.min(1, 0.25 + 1.6 * Math.max(0, pn - 0.35) ** 1.2);
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (elev[i + oy * w + ox] > WL || rnd() > PR * gate) continue;   // that side is land too (or this edge goes without)
      // a few to an edge, in clusters: from up the slope (bedrock breaking through) to just off it (half-tide ledges)
      const n = 1 + Math.floor(rnd() * 3.2 * Math.min(1.6, mPerCell / 6));
      const c0 = rnd() - 0.5;
      for (let k = 0; k < n; k++) {
        const along = Math.max(-0.5, Math.min(0.5, c0 + (rnd() - 0.5) * 0.6)), out = 0.5 + (rnd() * 1.25 - 0.55) * Math.min(1, 6 / mPerCell + 0.4);
        const gx = x + 0.5 + ox * out + (oy ? along : 0), gy = y + 0.5 + oy * out + (ox ? along : 0);
        spots.push([wx(dem.west + gx * dem.dx), wz(dem.north - gy * dem.dy), ground(gx, gy), ox, oy, rnd(), rnd(), rnd(), rnd(), lod, Math.floor(rnd() * 3)]);
      }
    }
    // (v1252) and up a steep shore, the ledge breaking through the slope: blocks sunk into it, dipping downhill
    if (e < 7 && rnd() < PR * 0.55 * Math.min(1, (mPerCell / 7) ** 2) * (0.4 + gate)) {
      const sx = (elev[i + 1] - elev[i - 1]) / (2 * mPerCell), sy = (elev[i + w] - elev[i - w]) / (2 * mPerCell), g = Math.hypot(sx, sy);
      if (g > 0.22 && Math.min(elev[i + 1], elev[i - 1], elev[i + w], elev[i - w]) > WL - 0.5) {
        const gx = x + 0.2 + rnd() * 0.6, gy = y + 0.2 + rnd() * 0.6;
        spots.push([wx(dem.west + gx * dem.dx), wz(dem.north - gy * dem.dy), ground(gx, gy), -sx / g, -sy / g, 0.1, rnd(), rnd(), rnd(), lod, Math.floor(rnd() * 3), 1]);
      }
    }
  }
  const out = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qt = new THREE.Quaternion(), ax = new THREE.Vector3(), sc = new THREE.Vector3(), pv = new THREE.Vector3(), col = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0);
  for (const lod of [1, 2]) for (let vr = 0; vr < 3; vr++) {
    const set = spots.filter(sp => sp[9] === lod && sp[10] === vr); if (!set.length) continue;
    const im = new THREE.InstancedMesh(R.g[lod][vr], R.mat, set.length);
    set.forEach(([px, pz, gy, ox, oy, a, b, c, d, , , up], j) => {
      const slab = a < 0.35;
      // a ledge slab, long along the shore and dipping to the water; or a boulder, mostly small
      const s = slab ? 1.4 + b * 1.8 : 0.45 + b * b * 1.7;
      if (slab) sc.set(s, 0.7 + d * 0.6, s * (0.55 + c * 0.35));   // (thick: a block of the ledge, not a plate) else sc.set(s * (0.8 + c * 0.4), s * (0.6 + d * 0.35), s * (0.75 + d * 0.4));
      q.setFromAxisAngle(Y, slab ? Math.atan2(ox, oy) + (c - 0.5) * 0.6 : a * 40);   // (a slab's local z out to the water)
      ax.set(oy, 0, -ox).normalize(); qt.setFromAxisAngle(ax, slab ? 0.12 + d * 0.25 : (c - 0.5) * 0.3); q.premultiply(qt);
      // sat into the ground, not on it; but the 10 m ground's shore cells often read below the water (the intertidal, smeared), so
      // a rock at the edge still breaks the surface, a little to a lot (at mid-tide, the water at 0)
      pv.set(px, up ? gy - sc.y * 0.5 : Math.max(gy - sc.y * (slab ? 0.35 : 0.3 + c * 0.25), -sc.y * 0.1 + b * 1.1), pz);
      im.setMatrixAt(j, m4.compose(pv, q, sc));
      const t = 0.5 + 0.17 * d, pink = c * c;
      col.setRGB(t + 0.07 * pink, t - 0.005 + 0.01 * b, t - 0.03 - 0.04 * pink); im.setColorAt(j, col.convertSRGBToLinear());   // granite, grey to pink
    });
    im.instanceMatrix.needsUpdate = true;
    out.push(im);
  }
  return out;
}
// (v1257) the scrub along a Maine shore, between the rocks and the spruce: bayberry, wild rose, alder. A lumpy low mound,
// unit size, its top lit and its underside in shade (vertex shade, for spruce()'s material)
let SHRUB = null;
export function shrub() {
  if (SHRUB) return SHRUB;
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, c = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), j = 0.8 + 0.35 * Math.abs(Math.sin(x * 5.1 + y * 3.7) * Math.cos(z * 4.3 - y * 2.9));
    p.setXYZ(i, x * j, Math.max(-0.2, y) * j * 0.75 + 0.15, z * j); const k = 0.35 + 0.65 * Math.max(0, (y + 0.3) / 1.3) * (j - 0.55) / 0.6; c.push(k, k, k);
  }
  g.deleteAttribute('uv'); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  return (SHRUB = g);
}
let SPRUCE = null;
export function spruce() {
  if (SPRUCE) return SPRUCE;
  // (v1257, asked: "trees ... look fake": the old one was a smooth six-sided lathe of three cones, its flared skirt a point
  // underneath) a red spruce as it stands on a Maine shore: a bare trunk at the foot, then eight tiers of branches, each a
  // ring of ragged points drooping at the tips, narrowing to a spire. Vertex shade: the sunlit tips full, in toward the trunk
  // darker, the undersides darkest. Flat-faceted, so the light breaks up like needles, not a cone's smooth sweep.
  let sd = 4243; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const pos = [], col = [];
  const tri = (a, b, c, ka, kb, kc) => { pos.push(...a, ...b, ...c); col.push(ka, ka, ka, kb, kb, kb, kc, kc, kc); };
  const TIERS = 7, RIM = 10, base = 0.13;   // (~110 triangles: there are tens of thousands near a route)
  for (let k = 0; k < TIERS; k++) {
    const f = k / TIERS, h0 = base + f * (0.9 - base), th = (0.9 - base) / TIERS * 1.75;
    const R = 0.98 * (1 - f) ** 0.85 * (0.85 + 0.3 * rnd()) + 0.05, apex = [0, h0 + th, 0], under = [0, h0 + th * 0.35, 0];
    const rim = []; const a0 = rnd() * 6.28;
    for (let s = 0; s < RIM; s++) {
      const a = a0 + s / RIM * 6.283 + (rnd() - 0.5) * 0.25, tip = s % 2 === 0, r = R * (tip ? 0.9 + 0.25 * rnd() : 0.55 + 0.15 * rnd());
      rim.push([Math.cos(a) * r, h0 - (tip ? 0.035 + 0.04 * rnd() : -0.01) * (0.6 + R), Math.sin(a) * r, tip ? 1.0 : 0.62]);
    }
    for (let s = 0; s < RIM; s++) {
      const p = rim[s], q = rim[(s + 1) % RIM];
      tri(apex, [q[0], q[1], q[2]], [p[0], p[1], p[2]], 0.42, q[3], p[3]);   // the top of the tier
      if (k < 3) tri(under, [p[0], p[1], p[2]], [q[0], q[1], q[2]], 0.2, p[3] * 0.45, q[3] * 0.45);   // its underside, in its own shade (only the low tiers': higher ones are seen from below only past their neighbours)
    }
  }
  { const top = [0, 1, 0]; for (let s = 0; s < 3; s++) { const a = s / 3 * 6.283, b = (s + 1) / 3 * 6.283, r = 0.05;   // the leader
    tri(top, [Math.cos(b) * r, 0.86, Math.sin(b) * r], [Math.cos(a) * r, 0.86, Math.sin(a) * r], 0.8, 0.5, 0.5); } }
  for (let s = 0; s < 4; s++) { const a = s / 4 * 6.283, b = (s + 1) / 4 * 6.283, r = 0.035, c = 1.9;   // the trunk (shade over 1: the bark reads lighter than needles under the same tint)
    const A0 = [Math.cos(a) * r, -0.1, Math.sin(a) * r], B0 = [Math.cos(b) * r, -0.1, Math.sin(b) * r], A1 = [A0[0] * 0.7, base + 0.05, A0[2] * 0.7], B1 = [B0[0] * 0.7, base + 0.05, B0[2] * 0.7];
    tri(A0, B1, B0, c, c, c); tri(A0, A1, B1, c, c, c); }
  const detailed = new THREE.BufferGeometry();
  detailed.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); detailed.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  detailed.computeVertexNormals();
  const simple = new THREE.ConeGeometry(0.8, 1, 6, 1, true); simple.translate(0, 0.5, 0);   // (far off: a plain cone, darker at its foot)
  { const p = simple.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const k = 0.45 + 0.4 * p.getY(i); c.push(k, k, k); }
    simple.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
  return (SPRUCE = { detailed, simple, mat });
}

// Town buildings and wharves (v833 on). Prebuilt per town by
// design/buildings/build_buildings.py: OpenStreetMap footprints, eave and ridge heights and
// ground level from USGS 3DEP lidar, roof colours from the NAIP photo. Rectangular footprints get
// a gable roof along their long side; the rest keep their outline with a flat roof. All walls
// share one mesh and all roofs another, so a whole town is two draw calls.
function townTex(draw) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  draw(cv.getContext('2d'));
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4; return t;
}
const WALL_TEX = townTex(c => {   // one window bay of one storey: clapboard, a trimmed sash window
  c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 128);
  c.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 4; y < 128; y += 8) c.fillRect(0, y, 128, 1.5);
  c.fillStyle = '#f4f4f0'; c.fillRect(40, 30, 48, 66);                // trim
  c.fillStyle = '#26313a'; c.fillRect(45, 35, 38, 56);                // glass
  c.fillStyle = '#e8e8e2'; c.fillRect(45, 61, 38, 4); c.fillRect(62, 35, 4, 56);   // muntins
});
const ROOF_TEX = townTex(c => {   // asphalt shingle courses
  c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 16) {
    c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(0, y, 128, 2);
    c.fillStyle = 'rgba(0,0,0,0.07)'; for (let x = (y / 16) % 2 ? 0 : 16; x < 128; x += 32) c.fillRect(x, y, 2, 16);
  }
});
// Night (helm3d's Night view, v855): 0 by day; at 1 about half the windows glow, chosen per window
// from a hash of its bay and storey and the building's wall colour, so each house differs.
export const TOWN_NIGHT = { value: 0 };
const GLASS_TEX = townTex(c => {   // the glass panes of WALL_TEX, white on black
  c.fillStyle = '#000'; c.fillRect(0, 0, 128, 128);
  c.fillStyle = '#fff'; c.fillRect(45, 35, 38, 56);
  c.fillStyle = '#000'; c.fillRect(45, 61, 38, 4); c.fillRect(62, 35, 4, 56);
});
const SHUT_TEX = townTex(c => {   // (v1250) the shutters either side of WALL_TEX's window, white on black
  c.fillStyle = '#000'; c.fillRect(0, 0, 128, 128);
  c.fillStyle = '#fff'; c.fillRect(27, 33, 12, 60); c.fillRect(89, 33, 12, 60);
});
// (a city's own walls and roofs, nycwalls3d.js or ldnhouses3d.js: handed in by bay3d.js before its first district's built, so nobody else loads them)
let CITY = null;
export const useCity = m => { CITY = m; };
function wallMat() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: WALL_TEX, side: THREE.DoubleSide, emissive: 0xffc77a, emissiveMap: GLASS_TEX });
  m.onBeforeCompile = sh => {
    sh.uniforms.townNight = TOWN_NIGHT; sh.uniforms.shutTex = { value: SHUT_TEX };
    // (v1250, Camden round 4) a house's walls (attribute house = 1): dark shutters beside its windows on about half of
    // them (picked by the wall colour, so all of a house or none), black-green, black or deep blue; and every building
    // stands on a band of grey granite a couple of feet high
    sh.vertexShader = 'attribute float house;\nvarying float vHouse;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vHouse = house;');
    sh.fragmentShader = `float sfGlass = -1.0;
uniform float townNight;\nuniform sampler2D shutTex;\nvarying float vHouse;
    // (v1350) how much of a dot w wide, at x, is taken up by the stripe a..b of every unit: a window smaller than a dot greys it, where step() made it all black or none ("like I'm looking through a screen door")
    float stripeTo(float x, float a, float b) { return floor(x) * (b - a) + clamp(fract(x) - a, 0.0, b - a); }
    float stripe(float x, float a, float b, float w) { w = max(w, 0.004); return clamp((stripeTo(x + w * 0.5, a, b) - stripeTo(x - w * 0.5, a, b)) / w, 0.0, 1.0); }\n` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      ${CITY ? CITY.WALL_GLSL : ''}if (vHouse > 19.5) {   // (v1364) San Francisco: 20 + its floors, + 50 a wall on the street, + 100 a blank one, + 150 a bay window's face
        float hs = vHouse - 20.0, kind = floor((hs + 0.5) / 50.0), fl = floor(hs - kind * 50.0 + 0.5);
        vec2 uv = vMapUv, w = fract(uv), fw = fwidth(uv); float fx = clamp(fw.x, 0.004, 0.5), fy = clamp(fw.y, 0.004, 0.5), near = 1.0 - smoothstep(0.05, 0.16, max(fx, fy));
        float hb = fract(sin(dot(vColor.rgb, vec3(12.9, 78.2, 37.7))) * 43758.5453), hw = fract(sin(dot(floor(uv), vec2(12.99, 78.23)) + hb * 40.0) * 43758.55);
        float wood = step(0.55, hb) * step(fl, 4.5), up = step(1.0, uv.y) * step(uv.y, fl - 0.02);
        vec3 base = vColor.rgb, trim = hb > 0.8 ? vec3(0.8, 0.77, 0.68) : hb > 0.35 ? vec3(0.78, 0.78, 0.75) : base * 0.62, c = base;
        c *= 1.0 - 0.14 * wood * near * step(fract(uv.y * 22.0), 0.16);   // (wood siding on nearly half; the rest smooth stucco)
        c *= 0.97 + 0.06 * fract(sin(dot(floor(uv * vec2(5.0, 4.0)), vec2(7.1, 3.7))) * 917.3) * near;
        float glass = 0.0, cas = 0.0, bar = 0.0; vec3 gl = mix(vec3(0.05, 0.06, 0.07), vec3(0.17, 0.22, 0.27), clamp(w.y * 1.3 - 0.35, 0.0, 1.0)) * (0.55 + 0.9 * hw); if (hw > 0.72) gl = mix(gl, vec3(0.5, 0.48, 0.42), 0.55 * step(0.5, w.y));   // (the sky in the glass; now and then a blind half down)
        if (kind < 0.5) {   // the yard side: a plain window to a bay
          glass = stripe(uv.x, 0.34, 0.66, fx) * stripe(uv.y, 0.3, 0.74, fy); cas = stripe(uv.x, 0.31, 0.69, fx) * stripe(uv.y, 0.26, 0.78, fy); bar = step(abs(w.y - 0.52), 0.016);
          glass *= step(0.0, uv.y) * step(uv.y, fl); cas *= step(0.0, uv.y) * step(uv.y, fl);
        } else if (kind < 1.5) {   // the street: a garage and an entrance by turns, windows over them, a cornice
          float gar = 1.0 - step(0.5, mod(floor(uv.x), 2.0));
          if (uv.y < 1.0) {
            if (gar > 0.5) {   // the garage door, panelled
              float dr = stripe(uv.x, 0.12, 0.88, fx) * step(0.0, uv.y) * (1.0 - smoothstep(0.76 - fy, 0.76 + fy, uv.y)); vec3 dc = hw > 0.66 ? vec3(0.72, 0.71, 0.67) : hw > 0.33 ? vec3(0.16, 0.09, 0.05) : base * 0.55;
              dc *= 1.0 - 0.3 * near * max(step(fract(uv.y * 5.3), 0.09), step(fract((uv.x - 0.12) * 5.26), 0.05));
              c = mix(c, trim, stripe(uv.x, 0.08, 0.92, fx) * step(0.0, uv.y) * (1.0 - smoothstep(0.8 - fy, 0.8 + fy, uv.y))); c = mix(c, dc, dr);
            } else {   // the way in: a dark recess, its door at the back of it, a small window beside
              float inn = stripe(uv.x, 0.3, 0.66, fx) * step(0.0, uv.y) * (1.0 - smoothstep(0.82 - fy, 0.82 + fy, uv.y)), door = stripe(uv.x, 0.38, 0.58, fx) * step(uv.y, 0.72) * step(0.12, uv.y);
              c = mix(c, trim, stripe(uv.x, 0.25, 0.71, fx) * step(0.0, uv.y) * (1.0 - smoothstep(0.88 - fy, 0.88 + fy, uv.y)));
              c = mix(c, base * 0.16, inn); c = mix(c, hw > 0.5 ? vec3(0.12, 0.05, 0.03) : vec3(0.05, 0.07, 0.09), door * near);
              c = mix(c, vec3(0.42, 0.4, 0.37), inn * step(uv.y, 0.12));   // (its steps)
            }
          } else { glass = up * stripe(uv.x, 0.24, 0.76, fx) * stripe(uv.y, 0.24, 0.78, fy); cas = up * stripe(uv.x, 0.19, 0.81, fx) * stripe(uv.y, 0.18, 0.86, fy); bar = max(step(abs(w.x - 0.5), 0.022), step(abs(w.y - 0.56), 0.014)); }
        } else if (kind > 2.5) {   // a bay window's face
          glass = up * stripe(uv.x, 0.14, 0.86, fx) * stripe(uv.y, 0.22, 0.8, fy); cas = up * stripe(uv.x, 0.03, 0.97, fx) * stripe(uv.y, 0.17, 0.87, fy); bar = step(abs(w.y - 0.56), 0.014);
          c = mix(c, base * 0.86, up * stripe(uv.y, 0.02, 0.13, fy) * stripe(uv.x, 0.12, 0.88, fx));   // (the panel under the sill)
        } else c *= 0.93;
        c = mix(c, trim, cas); c = mix(c, mix(gl, trim * 0.9, bar * near), glass);
        if (kind > 0.5 && (kind < 1.5 || kind > 2.5)) {
          c = mix(c, trim, stripe(uv.y, 0.95, 1.03, fy) * step(0.5, uv.y) * step(uv.y, 1.5) * step(1.5, fl) * 0.85);   // the belt over the garage
          float t = uv.y - fl; c = mix(c, trim, smoothstep(-0.13 - fy, -0.13 + fy, t)); c = mix(c, trim * 0.45, step(-0.13, t) * step(t, -0.075) * mix(0.5, step(0.45, fract(uv.x * 9.0)), near));   // the cornice, its brackets' shadows under it
        }
        c *= 0.8 + 0.2 * smoothstep(-0.3, 0.35, uv.y);   // (dirt and shade at its foot)
        if (uv.y < 0.0) c = mix(c, vec3(0.3, 0.29, 0.27), 0.7);
        sfGlass = glass * (1.0 - bar * near);
        diffuseColor.rgb = c / max(vColor.rgb, vec3(0.03));
      } else if (vHouse > 7.5) {   // (v1318) London: 8 masonry (stock brick, stone or stucco by its colour) with sash windows, 9 a glass curtain wall
        vec2 uv = vMapUv, w = fract(uv), cell = floor(uv), fw = fwidth(uv); float near = 1.0 - smoothstep(0.25, 0.6, max(fw.x, fw.y));
        float hb = fract(sin(dot(vColor.rgb, vec3(12.9, 78.2, 37.7))) * 43758.5453), hw = fract(sin(dot(cell, vec2(12.99, 78.23)) + hb * 40.0) * 43758.55);
        vec3 c = vColor.rgb;
        if (vHouse > 8.5) {   // panes floor to ceiling, each its own shade, a darker band at the slab, thin mullions, paler up the tower (the sky in it)
          vec3 g = c * (0.72 + 0.34 * hw) + vec3(0.02, 0.035, 0.05) * smoothstep(0.0, 40.0, uv.y);
          g = mix(g, c * 0.5, stripe(uv.y, 0.0, 0.2, fw.y));
          float mull = max(stripe(uv.x, 0.0, 0.05, fw.x), stripe(uv.x, 0.48, 0.52, fw.x)); g = mix(g, c * 1.25 + 0.03, max(mull, stripe(uv.y, 0.175, 0.225, fw.y)) * 0.7);
          c = mix(c * 0.86, g, near);
        } else {
          float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), stone = step(hi - lo, hi * 0.36);   // (greyish: stone)
          vec2 mm = uv * vec2(2.8, 3.1), bq = stone > 0.5 ? mm / vec2(1.1, 0.42) : mm / vec2(0.225, 0.075); float row = floor(bq.y); bq.x += mod(row, 2.0) * 0.5;
          vec2 f = fract(bq), bf = fwidth(bq); float fine = 1.0 - smoothstep(0.25, 0.7, max(bf.x, bf.y)), tint = fract(sin(dot(floor(bq), vec2(12.99, 78.23))) * 43758.55);
          c *= mix(1.0, stone > 0.5 ? 0.95 + 0.08 * tint : 0.84 + 0.28 * tint, fine);
          c = mix(c, stone > 0.5 ? vColor.rgb * 0.72 : vec3(0.36, 0.33, 0.28), fine * 0.6 * max(1.0 - smoothstep(0.0, stone > 0.5 ? 0.05 : 0.12, f.y), 1.0 - smoothstep(0.0, stone > 0.5 ? 0.02 : 0.05, min(f.x, 1.0 - f.x))));
          vec3 trim = mix(vec3(0.62, 0.59, 0.52), vColor.rgb * 1.12, stone);
          if (uv.y < 1.0 && stone < 0.5 && hb > 0.5) c = vec3(0.66, 0.63, 0.56) * (1.0 - 0.18 * fine * step(fract(mm.y / 0.45), 0.08));   // (a stuccoed ground floor under brick)
          c = mix(c, trim, step(1.0, uv.y) * step(uv.y, 1.05) * 0.8);   // the string course over it
          float glass = stripe(uv.x, 0.34, 0.66, fw.x) * stripe(uv.y, 0.22, 0.78, fw.y);
          c = mix(c, trim, stripe(uv.x, 0.31, 0.69, fw.x) * stripe(uv.y, 0.16, 0.86, fw.y) * (1.0 - glass));
          float bar = max(step(abs(w.y - 0.5), 0.014), max(step(abs(w.x - 0.5), 0.01), step(abs(abs(w.y - 0.5) - 0.14), 0.007))), up = step(0.0, uv.y);
          c = mix(c, mix(vec3(0.03, 0.038, 0.046) * (0.7 + 0.9 * hw), vec3(0.62, 0.61, 0.57), bar * (1.0 - smoothstep(0.025, 0.07, max(fw.x, fw.y)))), glass * up * mix(0.7, 1.0, near));
        }
        diffuseColor.rgb = c / max(vColor.rgb, vec3(0.03));   // (the wall's colour is multiplied in after this)
      } else if (vHouse > 4.5 && vHouse < 6.5) {   // (v1279) weathered cedar shingles, grey-brown, 13 cm courses, a granite underpinning (Southwest Harbor's 1895 library)
        vec2 mm = vec2(vMapUv.x * ${BAY_M.toFixed(3)}, vMapUv.y * ${STOREY_M.toFixed(3)}); float row = floor(mm.y / 0.13), off = fract(sin(row * 12.9898) * 43758.55);
        vec2 bq = vec2((mm.x + off * 0.5) / 0.21, mm.y / 0.13), f = fract(bq), fw = fwidth(bq); float far = smoothstep(0.25, 0.7, max(fw.x, fw.y));
        float hb = fract(sin(dot(floor(bq), vec2(12.99, 78.23))) * 43758.55);
        float butt = (1.0 - smoothstep(0.0, 0.2, f.y)) * (1.0 - far), joint = (1.0 - smoothstep(0.0, 0.06, min(f.x, 1.0 - f.x))) * (1.0 - far);
        float soft = step(5.2, vHouse) * step(vHouse, 5.3);   // (v1299, b.sh 3: newer shingles, silvered evenly, fine courses: Northeast Harbor's library, from the user's photographs)
        vec3 c = vColor.rgb * mix(mix(0.8 + 0.34 * hb, 0.93 + 0.1 * hb, soft), 1.0, far) * (1.0 - mix(0.32, 0.14, soft) * butt) * (1.0 - mix(0.28, 0.1, soft) * joint);
        diffuseColor.rgb = mix(c, vec3(0.42, 0.41, 0.39), 1.0 - smoothstep(0.17, 0.2, vMapUv.y));
        if (vHouse > 5.5 && vMapUv.y > 0.0) {   // (v1288, b.sh 2) shingles with windows of their own, white-cased (a building that isn't a landmark: Southwest Harbor library's 2001 wing)
          vec2 w = fract(vMapUv); float trim = step(0.3125, w.x) * step(w.x, 0.6875) * step(0.25, w.y) * step(w.y, 0.766);
          float glass = step(0.352, w.x) * step(w.x, 0.648) * step(0.289, w.y) * step(w.y, 0.727) * (1.0 - step(abs(w.y - 0.5), 0.016)) * (1.0 - step(abs(w.x - 0.5), 0.016));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.93, 0.9), trim); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.04, 0.05), glass);
        }
      } else if (vHouse > 3.5 && vHouse < 6.5) {   // (v1278) plain white clapboard, a granite underpinning (a landmark that draws its own windows: North Haven's library)
        float cy = vMapUv.y * ${STOREY_M.toFixed(3)} / 0.13, fc = fract(cy), far = smoothstep(0.3, 0.8, fwidth(cy));
        vec3 c = vColor.rgb * mix(0.86 + 0.14 * smoothstep(0.0, 0.9, fc), 0.95, far);
        diffuseColor.rgb = mix(c, vec3(0.42, 0.41, 0.39), 1.0 - smoothstep(0.17, 0.2, vMapUv.y));
      } else if (vHouse > 2.5 && vHouse < 6.5) {   // (v1276) rough-faced granite ashlar (a landmark that draws its own windows: Rockland's library)
        vec2 mm = vec2(vMapUv.x * ${BAY_M.toFixed(3)}, vMapUv.y * ${STOREY_M.toFixed(3)}); float row = floor(mm.y / 0.42), off = fract(sin(row * 12.9898) * 43758.55);
        vec2 bq = vec2((mm.x + off * 1.3) / 1.05, mm.y / 0.42), f = fract(bq), fw = fwidth(bq); float far = smoothstep(0.25, 0.7, max(fw.x, fw.y));
        float mort = max(1.0 - smoothstep(0.0, 0.07, f.y), 1.0 - smoothstep(0.0, 0.035, min(f.x, 1.0 - f.x))) * (1.0 - far);
        float hb = fract(sin(dot(floor(bq), vec2(12.99, 78.23))) * 43758.55), rough = fract(sin(dot(floor(mm * 11.0), vec2(4.1, 7.7))) * 9137.1);
        vec3 c = vColor.rgb * (0.84 + 0.24 * hb) * (0.93 + 0.1 * rough * (1.0 - far));
        diffuseColor.rgb = mix(c, vColor.rgb * 0.6, mort * 0.8);
      } else if (vHouse > 1.5) {   // (v1256, Camden round 7) a brick block of 1893: courses, stone lintels and sills, a shopfront below
        vec2 uv = vMapUv; float hb = fract(sin(dot(vColor.rgb, vec3(12.9, 78.2, 37.7))) * 43758.5453);
        vec2 bq = vec2(uv.x * ${(BAY_M*1.25).toFixed(3)} / 0.215, uv.y * ${(STOREY_M*1.2).toFixed(3)} / 0.077); float row = floor(bq.y); bq.x += mod(row, 2.0) * 0.5;
        vec2 f = fract(bq), fw = fwidth(bq); float far = smoothstep(0.25, 0.7, max(fw.x, fw.y));
        float mort = max(1.0 - smoothstep(0.0, 0.09, f.y), 1.0 - smoothstep(0.0, 0.05, min(f.x, 1.0 - f.x))) * (1.0 - far);
        float tint = 0.86 + 0.24 * fract(sin(dot(floor(bq), vec2(12.99, 78.23))) * 43758.55);
        vec3 c = mix(vColor.rgb * mix(tint, 1.0, far), vec3(0.3, 0.27, 0.23), 0.14 * far);   // (far off, the mortar greys it)
        c = mix(c, vec3(0.42, 0.4, 0.36), mort * 0.75);
        vec2 w = vec2(fract(uv.x), fract(uv.y));
        if (vHouse > 6.5) { c = mix(c, vec3(0.42, 0.41, 0.39), 1.0 - smoothstep(0.1, 0.12, uv.y)); }   // (b.bp: plain brick on a concrete foot)
        else if (uv.y >= 1.0 || (vHouse > 2.3 && uv.y > 0.0)) {   // upper floors: a sash window, a stone lintel above and a sill below
          float inW = step(0.33, w.x) * step(w.x, 0.67);
          float glass = inW * step(0.24, w.y) * step(w.y, 0.76);
          float stone = step(0.31, w.x) * step(w.x, 0.69) * (step(0.76, w.y) * step(w.y, 0.84) + step(0.19, w.y) * step(w.y, 0.24));
          c = mix(c, vec3(0.62, 0.6, 0.55), stone);
          c = mix(c, vHouse > 2.1 && vHouse < 2.5 ? vec3(0.05, 0.06, 0.07) : vec3(0.018, 0.022, 0.028), glass * (1.0 - step(abs(w.y - 0.5), 0.015)) * (1.0 - step(abs(w.x - 0.5), 0.012)));
          c = mix(c, vec3(0.6, 0.58, 0.54), glass * max(step(abs(w.y - 0.5), 0.015), step(abs(w.x - 0.5), 0.012)));
        } else if (uv.y > 0.0) {   // the shopfront: big panes on a low base, a signboard over them, its colour the shop's
          vec3 sign = hb > 0.75 ? vec3(0.02, 0.06, 0.035) : hb > 0.5 ? vec3(0.012, 0.012, 0.014) : hb > 0.25 ? vec3(0.09, 0.012, 0.015) : vec3(0.01, 0.02, 0.06);
          float pane = step(0.07, w.x) * step(w.x, 0.93) * step(0.16, w.y) * step(w.y, 0.74);
          float frame = step(0.04, w.x) * step(w.x, 0.96) * step(0.06, w.y) * step(w.y, 0.94);
          c = mix(c, sign, frame);
          c = mix(c, vHouse > 2.1 && vHouse < 2.5 ? vec3(0.2, 0.23, 0.25) + 0.12 * w.y : vec3(0.025, 0.03, 0.035) + 0.05 * w.y, pane);
        }
        diffuseColor.rgb = c;
      } else
      { float hh = fract(sin(dot(vColor.rgb, vec3(41.3, 289.1, 97.7))) * 43758.5453);
        float sm = texture2D(shutTex, vMapUv).r * vHouse * step(0.5, hh) * step(0.0, vMapUv.y);
        vec3 sc = hh > 0.85 ? vec3(0.012, 0.022, 0.05) : hh > 0.7 ? vec3(0.01, 0.01, 0.01) : vec3(0.012, 0.03, 0.018);
        diffuseColor.rgb = mix(diffuseColor.rgb, sc / max(vColor.rgb, vec3(0.05)), sm);
        float fnd = (1.0 - smoothstep(0.17, 0.2, vMapUv.y)) * step(vHouse, 1.5) + (1.0 - step(0.0, vMapUv.y)) * step(1.5, vHouse);   // (a brick block's shopfront comes down to the sidewalk)
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.2, 0.19) / max(vColor.rgb, vec3(0.05)), fnd); }`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if ((vHouse > 2.5 && vHouse < 5.5) || (vHouse > 6.5 && vHouse < 7.5)) totalEmissiveRadiance *= 0.0;
      if (sfGlass > -0.5) totalEmissiveRadiance = emissive * sfGlass;
      { float h = fract(sin(dot(floor(vEmissiveMapUv) + vColor.rg * 97.0 + vColor.b * 31.0, vec2(12.9898, 78.233))) * 43758.5453);
        totalEmissiveRadiance *= townNight * step(0.5, h) * (0.7 + 1.2 * h); }`);
  };
  return m;
}
// (v1364) San Francisco's flat roofs, seen from over them: tar and gravel in rolled strips, patched, stained and ponded, pale
// sheet on some; the slopes keep their shingles
function sfRoofMat() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: ROOF_TEX });
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vRoofP;\nvarying float vRoofN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRoofP = position; vRoofN = abs(normal.y);');
    sh.fragmentShader = `varying vec3 vRoofP;\nvarying float vRoofN;
    float rfH(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float rfN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(rfH(i), rfH(i + vec2(1.0, 0.0)), f.x), mix(rfH(i + vec2(0.0, 1.0)), rfH(i + 1.0), f.x), f.y); }\n` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      if (vRoofN > 0.985) {
        vec2 p = vRoofP.xz; float a = rfH(floor(vColor.rg * 397.0) + 3.0) > 0.5 ? 0.15 : 0.94; vec2 q = vec2(cos(a) * p.x + sin(a) * p.y, -sin(a) * p.x + cos(a) * p.y);
        float w = max(fwidth(q.x), fwidth(q.y)), near = 1.0 - smoothstep(0.12, 0.5, w);
        float k = 0.82 + 0.3 * rfN(p * 0.16) + 0.14 * (rfN(p * 0.9) - 0.5);
        k *= 1.0 - 0.2 * near * (1.0 - smoothstep(0.03, 0.06, abs(fract(q.x) - 0.5)));   // the strips' laps, a metre apart
        k *= 1.0 - 0.28 * smoothstep(0.66, 0.78, rfN(p * 0.23 + 19.0));   // where the rain stands
        float pt = step(0.93, rfH(floor(q * vec2(0.5, 0.33)) + 7.0)); k *= mix(1.0, 0.78, pt * near);   // a patch
        diffuseColor.rgb *= k;
      }`);
  };
  m.customProgramCacheKey = () => 'sfroof'; return m;
}
const PART = 98304;   // vertices a piece (a multiple of 3 and of 6)
export const BAY_M = 2.8, STOREY_M = 2.9, SHINGLE_M = 2.2;
export const buildTown = T => now(buildTownJob(T));   // (buildTownJob: the same as a job for slice.js's sliced())
export function* buildTownJob(T) {   // → a Group of the town's buildings and wharves, in world coordinates
  const group = new THREE.Group(); group.name = T.name;
  const soup = hs => ({ pos: new Floats(), uv: new Floats(), col: new Floats(), ...(hs ? { hs: new Floats() } : {}) });   // (typed: a district is a few million numbers)
  let wall = soup(true), roof = soup(), chim = soup();
  // (v1274) a landmark with userData.ownBody: its body drawn as the others are, but into meshes of its own, handed to it
  // (ownBody(meshes)), so it can hide them (a library you've walked into: its walls out of the way of its windows)
  const LDN = /, London$/.test(T.name), SF = REGION3D === 'sf-bay' && T.buildings.some(b => b.w), SHEDS = /Presidio|piers/i.test(T.name), NY = REGION3D === 'new-york-harbor' && CITY && T.buildings.some(b => b.w), iron = NY ? soup() : null, PL = NY ? CITY.placeOf(T.name) : null;   // (PL: Brooklyn, Queens, New Jersey)
  const town = { wall, roof, chim }, LIST = T.buildings.slice(), lmByName = new Map(); let owning = null;   // (lmByName, v1293: for b.wb)
  function* meshesOf(Gs, into, parts = false) {
    const out = [];
    for (const [G, map] of Gs) {
      if (!G.pos.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(yield* G.pos.done(), 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(yield* G.uv.done(), 2));
      geo.setAttribute('color', new THREE.BufferAttribute(yield* G.col.done(), 3));
      if (G.hs) geo.setAttribute('house', new THREE.BufferAttribute(yield* G.hs.done(), 1));
      yield* normals(geo); if (LDN && CITY) yield* CITY.pack(geo);   // (a third less to hold)
      const mat = map === WALL_TEX ? wallMat() : map === 'iron' ? CITY.ironMat() : map === ROOF_TEX && (SF || LDN) ? sfRoofMat() : map === ROOF_TEX && NY ? CITY.roofMat(ROOF_TEX) : new THREE.MeshLambertMaterial({ vertexColors: true, ...(map ? { map } : {}) }), n = geo.attributes.position.count;
      // (parts) a whole district's walls are 25 MB, a freeze to send to the graphics card at one drawing: in pieces, each a
      // view of the same arrays, marked for bay3d.js to bring in one a frame
      for (let o = 0; o < n; o += parts ? PART : n) {
        let g = geo;
        if (parts && n > PART) { g = new THREE.BufferGeometry(); for (const k in geo.attributes) { const a = geo.attributes[k], z = a.itemSize; g.setAttribute(k, new THREE.BufferAttribute(a.array.subarray(o * z, Math.min(n, o + PART) * z), z, a.normalized)); } }
        yield* sphere(g); const m = new THREE.Mesh(g, mat); if (parts) m.userData.part = true; into.add(m); out.push(m);
      }
    }
    return out;
  }
  const ownDone = function* () { if (!owning) return; const lg = owning; owning = null; lg.userData.ownBody(yield* meshesOf([[wall, WALL_TEX], [roof, ROOF_TEX], [chim, null]], lg)); ({ wall, roof, chim } = town); };
  let curHouse = 0;   // (v1250) the building being drawn is a house: its walls get shutters
  const lin = (rgb, f = 1) => { const c = new THREE.Color().setRGB(rgb[0] / 255 * f, rgb[1] / 255 * f, rgb[2] / 255 * f, THREE.SRGBColorSpace); return [c.r, c.g, c.b]; };
  // a quad a-b-c-d (counter-clockwise seen from outside), uv per corner
  function quad(G, a, b, c, d, ua, ub, uc, ud, col) {
    vert(G, a, ua, col); vert(G, b, ub, col); vert(G, c, uc, col); vert(G, a, ua, col); vert(G, c, uc, col); vert(G, d, ud, col);
  }
  function tri(G, a, b, c, ua, ub, uc, col) { vert(G, a, ua, col); vert(G, b, ub, col); vert(G, c, uc, col); }
  function vert(G, p, u, col) {
    const { pos, uv, col: cl, hs } = G; pos.room(3); uv.room(2); cl.room(3);
    let i = pos.n; pos.a[i] = p[0]; pos.a[i + 1] = p[1]; pos.a[i + 2] = p[2]; pos.n = i + 3;
    i = uv.n; uv.a[i] = u[0]; uv.a[i + 1] = u[1]; uv.n = i + 2;
    i = cl.n; cl.a[i] = col[0]; cl.a[i + 1] = col[1]; cl.a[i + 2] = col[2]; cl.n = i + 3;
    if (hs) { hs.room(1); hs.a[hs.n++] = curHouse; }
  }
  function boxAt(G, x, z, ux, uz, w, d, y0, y1, col) {   // an upright box, w along (ux, uz), d across it
    const c = (s, t) => [x + ux * s * w / 2 - uz * t * d / 2, z + uz * s * w / 2 + ux * t * d / 2], q = [c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)], o = [0, 0];
    for (let i = 0; i < 4; i++) { const [ax, az] = q[i], [bx, bz] = q[(i + 1) % 4]; quad(G, [ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], o, o, o, o, col); quad(G, [ax, y1, az], [bx, y1, bz], [bx, y0, bz], [ax, y0, az], o, o, o, o, col); }
    quad(G, [q[0][0], y1, q[0][1]], [q[1][0], y1, q[1][1]], [q[2][0], y1, q[2][1]], [q[3][0], y1, q[3][1]], o, o, o, o, col);
    quad(G, [q[3][0], y1, q[3][1]], [q[2][0], y1, q[2][1]], [q[1][0], y1, q[1][1]], [q[0][0], y1, q[0][1]], o, o, o, o, col);
  }
  let bay = BAY_M, storey = STOREY_M;
  const GB_IN = 0.3, GB_UP = 0.62;   // (v1288, b.gb) a gambrel's break: 30% of the half-span in from the eaves, 62% of the rise up   // window spacing; wider on big commercial and wharf buildings
  function wallStrip(ax, az, bx, bz, y0, y1, g, col) {   // outward = right of a→b when the ring is clockwise in x/z
    const L = Math.hypot(bx - ax, bz - az), u1 = L / bay, v0 = (y0 - g) / storey, v1 = (y1 - g) / storey;
    quad(wall, [ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], [0, v0], [u1, v0], [u1, v1], [0, v1], col);
  }
  // (v1364) San Francisco's walls (b.w, a letter a side: design/sf/house_walls.py): the street's in units of a garage's or
  // a doorway's width, with bay windows standing out over the garages; the yard's plain; a neighbour's blank
  const FLAT_UV = [0.06, 0.06];   // (a spot of ROOF_TEX with nothing on it: a tar roof, not shingles)
  function sfWall(ax, az, bx, bz, y0, y1, g, col, k, fl, up, h) {
    const L = Math.hypot(bx - ax, bz - az), v = y => (y - g) / storey; if (L < 0.02) return;
    if (k === '1' && L < 3) k = '0';
    const n = k === '1' ? Math.max(1, Math.round(L / 3.8)) : 0, o = n && n % 2 === 0 && h > 0.5 ? 1 : 0, u1 = n || L / BAY_M, hv = 20 + fl;
    curHouse = hv + (k === '1' ? 50 : k === '2' || (k === '0' && L < 2) ? 100 : 0);
    quad(wall, [ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], [o, v(y0)], [o + u1, v(y0)], [o + u1, v(y1)], [o, v(y1)], col);
    if (!n || !up || fl < 2) return;
    const ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz * SIDE, nz = ux * SIDE, U = L / n, D = 0.85, yb = g + storey * 0.98, at = (a, d) => [ax + ux * a + nx * d, az + uz * a + nz * d];
    for (let i = 0; i < n; i++) {
      if ((i + o) % 2) continue;
      const a = i * U, Q = [at(a + U * 0.1, 0), at(a + U * 0.28, D), at(a + U * 0.72, D), at(a + U * 0.9, 0)];
      curHouse = hv + 150;
      for (let j = 0; j < 3; j++) { const [p, q] = [Q[j], Q[j + 1]]; quad(wall, [p[0], yb, p[1]], [q[0], yb, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], [i, v(yb)], [i + 1, v(yb)], [i + 1, v(y1)], [i, v(y1)], col); }
      curHouse = hv + 100; quad(wall, [Q[3][0], yb, Q[3][1]], [Q[2][0], yb, Q[2][1]], [Q[1][0], yb, Q[1][1]], [Q[0][0], yb, Q[0][1]], [0, 0.2], [1, 0.2], [1, 0.2], [0, 0.2], col);   // its underside
      quad(roof, ...Q.map(q => [q[0], y1 - 0.02, q[1]]).reverse(), FLAT_UV, FLAT_UV, FLAT_UV, FLAT_UV, col);
    }
  }
  // (v1364) what stands on a flat roof: a stair's shed on many a block of flats, skylights and vents on a house, the plant
  // on a big one; each only where all its corners are over the roof
  function lid(x, z, ux, uz, w, d, y0, y1, col, top = col) {
    const c = (s, t) => [x + ux * s * w / 2 - uz * t * d / 2, z + uz * s * w / 2 + ux * t * d / 2], q = [c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)], o = [0, 0];
    for (let i = 0; i < 4; i++) { const [ax, az] = q[i], [bx, bz] = q[(i + 1) % 4]; quad(chim, [ax, y1, az], [bx, y1, bz], [bx, y0, bz], [ax, y0, az], o, o, o, o, col); }
    quad(chim, [q[3][0], y1, q[3][1]], [q[2][0], y1, q[2][1]], [q[1][0], y1, q[1][1]], [q[0][0], y1, q[0][1]], o, o, o, o, top);
  }
  const SKY = [0.2, 0.27, 0.32], CURB = [0.5, 0.5, 0.48], TIN = [0.42, 0.43, 0.44], SHED = [0.52, 0.5, 0.46];
  function sfRoofTop(P, y, area, fl, h) {
    if (area < 55) return;
    const inP = (x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    let ux = 1, uz = 0, bl = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; P.forEach(([x, z], i) => { const [x2, z2] = P[(i + 1) % P.length], L = Math.hypot(x2 - x, z2 - z); if (L > bl) { bl = L; ux = (x2 - x) / L; uz = (z2 - z) / L; } x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); });
    let sd = Math.floor(h * 2147480000) + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, spot = (w, d) => { for (let t = 0; t < 7; t++) { const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(); if ([[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([a, c]) => inP(x + ux * a * (w / 2 + 0.6) - uz * c * (d / 2 + 0.6), z + uz * a * (w / 2 + 0.6) + ux * c * (d / 2 + 0.6)))) return [x, z]; } return null; };
    const put = (w, d, up, col, top) => { const s = spot(w, d); if (s) lid(s[0], s[1], ux, uz, w, d, y - 0.05, y + up, col, top); };
    if (area > 420) { put(Math.min(7, area ** 0.5 * 0.28), Math.min(5, area ** 0.5 * 0.2), 2.6, SHED); const n = Math.min(6, Math.floor(area / 420)); for (let i = 0; i < n; i++) put(2.2 + rnd() * 1.4, 1.6, 1.1 + rnd() * 0.5, TIN); }
    else { if (fl > 2 && rnd() < 0.4) put(2.9, 1.9, 2.3, SHED); if (rnd() < 0.7) put(1.5, 1, 0.3, CURB, SKY); if (rnd() < 0.55) put(0.5, 0.5, 0.75, TIN); }
  }
  let built = 0, SIDE = 1;
  for (let b of LIST) {
    yield* ownDone(); if (++built % 8 === 0) yield;
    // (v1293) b.wb: a block that's part of a landmark you can go inside (Southwest Harbor library's wing): built on its own,
    // last, and handed to that landmark (userData.wingBody), which hides it while you're in the room it stands round
    if (b.wbOf) { const lg = lmByName.get(b.wbOf.wb), G2 = new THREE.Group(); group.add(G2); G2.userData.ownBody = ms => lg?.userData.wingBody?.(ms); b.ownOf = b.wbOf; b.lg = G2; }
    else if (b.wb) { LIST.push({ wbOf: b }); continue; }
    if (b.ownOf) { owning = b.lg; wall = soup(true); roof = soup(); chim = soup(); b = b.ownOf; }
    else if (b.lm) { const lg = buildLandmark(b, wx, wz); if (lg) { group.add(lg); if (b.n) lmByName.set(b.n, lg); if (lg.userData.ownBody) { LIST.push({ ownOf: b, lg }); continue; } if (!lg.userData.keepBody) continue; } }   // (a steeple keeps its church's body: v1248)   // (v1205) modelled by hand: landmarks3d.js
    const g = b.g ?? 2.5, foot = b.mh ? g + b.mh : g - 3; let eave = g + b.e, ridge = g + b.r;
    const wc = lin(b.wc, 1.12), rc = PL && b.s === 'flat' ? lin(CITY.roofColour(CITY.hashAt(wx(b.p[0][0]), wz(b.p[0][1]))), 1) : lin(b.rc, 1.08);   // (a tower's tar or gravel, not the photo's green)
    let P = b.p.map(([lo, la]) => [wx(lo), wz(la)]);
    // make the ring wind so the outside is on the right of each edge (signed area in x/z)
    if (b.po) {   // a front porch (design/buildings/fit_houses.py), its first edge the open one: a floor on its skirting, posts, a rail, a shallow roof
      const [p, q, , o] = P, L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, dx = o[0] - p[0], dz = o[1] - p[1], D = Math.hypot(dx, dz) || 1, ix = dx / D, iz = dz / D;
      const on = (a, d) => [p[0] + ux * a + ix * d, p[1] + uz * a + iz * d], put = (a, d, w, t, y0, y1, c) => { const [x, z] = on(a, d); boxAt(chim, x, z, ux, uz, w, t, y0, y1, c); }, TRIM = lin([232, 230, 222]), fl = g + 0.75, top = g + b.e;
      put(L / 2, D / 2, L, D, g - 1.5, fl, lin([128, 126, 120])); put(L / 2, D / 2 - 0.1, L + 0.4, D + 0.3, top - 0.3, top, rc); put(L / 2, 0.16, L, 0.2, top - 0.55, top - 0.3, TRIM);
      const n = Math.max(1, Math.round(L / 2.6)), gap = n > 1 ? Math.floor(n / 2) : -1; for (let i = 0; i <= n; i++) put(0.12 + (L - 0.24) * i / n, 0.16, 0.17, 0.17, fl, top - 0.5, TRIM);
      for (let i = 0; i < n; i++) if (i !== gap) put(0.12 + (L - 0.24) * (i + 0.5) / n, 0.16, (L - 0.24) / n, 0.07, fl + 0.75, fl + 0.85, TRIM);
      const sa = n > 1 ? 0.12 + (L - 0.24) * (gap + 0.5) / n : L / 2; for (let i = 0; i < 3; i++) put(sa, -0.15 - i * 0.28, 1.3, 0.3, g - 0.5, fl - 0.19 * (i + 1), lin([150, 148, 142]));   // its steps
      continue;
    }
    let A = 0; for (let i = 0; i < P.length; i++) { const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length]; A += x1 * z2 - x2 * z1; }
    bay = b.cw ? BAY_M * 3.2 : Math.abs(A) / 2 > 350 ? BAY_M * 2 : BAY_M;   // (cw: a curtain wall, big panes on tall floors: an airport's terminals, v1111)
    storey = b.cw ? STOREY_M * 1.7 : STOREY_M;
    const glassy = SF && b.cw && !b.lm;   // (v1364: San Francisco's glass towers, as London's)
    if (LDN || b.tw || glassy) { const H = Math.max(b.e, 2.5); bay = b.cw ? 3 : 2.8; storey = H / Math.max(1, Math.round(H / (b.cw ? 3.9 : 3.2))); }   // (whole floors to its eave)
    curHouse = b.bp || b.nw ? 7 : b.sh === 2 ? 6 : b.sh === 3 ? 5.25 : b.sh ? 5 : b.cb ? 4 : b.gr ? 3 : b.bk ? (b.bk === 3 ? 2.4 : b.bk === 2 ? 2.2 : 2) : !b.cw && !b.lm && Math.abs(A) / 2 < 260 && b.e < 9 ? 1 : 0;
    if ((LDN || b.tw || glassy) && !b.nw) curHouse = b.cw ? 9 : 8;   // (v1318: wallMat's London walls; b.tw, v1352: New York's towers, design/nyc/tower_walls.py)
    if (NY && curHouse === 8 && !b.lm) curHouse = 300 + Math.max(1, Math.min(99, Math.round(b.e / storey)));   // (New York's mapped tower pieces: the same masonry and windows as their neighbours)
    if (b.bp) { bay = BAY_M * 1.25; storey = STOREY_M * 1.2; }   // (v1297, b.bp: plain brick, its own colour, no windows of the texture's: a landmark draws the real ones, Bernard's 1922 library)
    if (b.bk) {   // (v1256) brick, red-brown, a little different block to block; taller floors, wider bays
      const h = Math.abs(Math.sin(P[0][0] * 7.13 + P[0][1] * 3.71) * 43758.5453) % 1;
      wc.splice(0, 3, ...lin(b.bk > 1 && b.st ? [196, 193, 186] : b.bk > 1 ? [176 + h * 22, 143 + h * 14, 132 + h * 12] : [168 + h * 24, 102 + h * 16, 84 + h * 10], 1.1));   // (bk 2: Portsmouth's, a browner red: the view's contrast deepens it; bk 3: with no shop below; st: in granite)
      // (old brick: brown-red, not fire-engine)
      bay = BAY_M * 1.25; storey = b.fl ? b.e / b.fl : STOREY_M * 1.2;   // (b.fl: its floors as the record gives them, the Opera House's three, its theatre floor tall)
    }
    if (b.lm === 'steeple') { bay = BAY_M * 1.5; storey = Math.max(STOREY_M, b.e * 0.92); }   // (v1248) a meeting house: one tall window to a bay, floor to eaves
    if (A < 0) P = P.reverse();
    if (LDN && CITY?.mine(b, Math.abs(A) / 2)) { CITY.house(b, P, A < 0 ? [...b.w.slice(0, -1)].reverse().join('') + b.w.slice(-1) : b.w, Math.abs(A) / 2, g, Math.abs(Math.sin(P[0][0] * 12.9898 + P[0][1] * 78.233) * 43758.5453) % 1, { quad, tri, lid, wall, roof, chim, lin, setHouse: v => { curHouse = v; } }); continue; }
    const ny = NY && b.w && !b.cw && !b.lm && !b.nw && (PL || (b.s !== 'gable' || Math.abs(A) / 2 > 45) && b.e > 2.5);
    const sf = SF && b.w && !b.cw && !b.lm && !b.bp ? (A < 0 ? [...b.w.slice(0, -1)].reverse().join('') + b.w.slice(-1) : b.w) : null, sfA = Math.abs(A) / 2; let form = b.s, sfFl = 0, sfH = 0;
    if (sf) {
      sfH = Math.abs(Math.sin(P[0][0] * 12.9898 + P[0][1] * 78.233) * 43758.5453) % 1;
      if (form === 'gable' && !SHEDS && (b.e > 9.5 || (sfA > 260 && sfA < 3000) || sfA < 45 || sf.includes('2'))) { form = 'flat'; eave = ridge = g + (b.e + b.r) / 2; }   // (a row house's or a block's roof is flat behind its cornice)
      sfFl = Math.max(1, Math.min(48, Math.round((eave - g) / (form === 'gable' && sfA > 900 || SHEDS && sfA > 2500 ? 6.5 : 3.1))));   // (a pier's shed: tall floors)
      storey = Math.max(eave - g, 2.2) / sfFl;
      let a2 = 0; for (let i = 0; i < P.length; i++) { const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length]; a2 += x1 * z2 - x2 * z1; } SIDE = a2 > 0 ? -1 : 1;
    }
    // (v1318, London, asked: "the more realistic the buildings look the better") a building's part as OpenStreetMap has it:
    // its underside where it starts above the ground (mh: a walkway, a clock's stage), and its top a single slope (z, the
    // top at each corner: the Shard's faces), a point ('pyr') or a dome, from the eave up to the ridge
    if (b.mh || b.z || b.s === 'pyr' || b.s === 'dome') {
      const n = P.length, tris = THREE.ShapeUtils.triangulateShape(P.map(([x, z]) => new THREE.Vector2(x, z)), []), uv = p => [(p[0] + p[1] * 0.5) / SHINGLE_M, (p[2] + p[1] * 0.5) / SHINGLE_M];
      const both = (a, c, d, col) => { tri(roof, a, c, d, uv(a), uv(c), uv(d), col); tri(roof, d, c, a, uv(d), uv(c), uv(a), col); };
      const Z = b.z ? (A < 0 ? [...b.z].reverse() : b.z).map(v => g + v) : null, cap = h => { for (const t of tris) { const q3 = t.map(i => [P[i][0], h(i), P[i][1]]), nrm = [(q3[1][1] - q3[0][1]) * (q3[2][2] - q3[0][2]) - (q3[1][2] - q3[0][2]) * (q3[2][1] - q3[0][1]), (q3[1][2] - q3[0][2]) * (q3[2][0] - q3[0][0]) - (q3[1][0] - q3[0][0]) * (q3[2][2] - q3[0][2]), (q3[1][0] - q3[0][0]) * (q3[2][1] - q3[0][1]) - (q3[1][1] - q3[0][1]) * (q3[2][0] - q3[0][0])], hz = Math.hypot(nrm[0], nrm[2]);
        if (b.cw && NY && hz > Math.abs(nrm[1]) * 1.2) { const W = p => [(p[0] * nrm[2] - p[2] * nrm[0]) / hz / bay, (p[1] - g) / storey]; tri(wall, ...q3, ...q3.map(W), wc); continue; }   // (a tower's sloping glass: its windows, lit at night, not a roof)
        both(...t.map(i => [P[i][0], h(i), P[i][1]]), rc); } };
      if (b.mh) for (const t of tris) both(...t.map(i => [P[i][0], foot, P[i][1]]), wc);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, [ax, az] = P[i], [bx, bz] = P[j], y0 = Z ? Z[i] : eave, y1 = Z ? Z[j] : eave, u1 = Math.hypot(bx - ax, bz - az) / bay, v = y => (y - g) / storey;
        if (Math.max(y0, y1) > foot + 0.05) quad(wall, [ax, foot, az], [bx, foot, bz], [bx, y1, bz], [ax, y0, az], [0, v(foot)], [u1, v(foot)], [u1, v(y1)], [0, v(y0)], wc);
      }
      if (b.s === 'pyr' || b.s === 'dome') {
        let cx = 0, cz = 0; for (const [x, z] of P) { cx += x / n; cz += z / n; }
        const N = b.s === 'dome' ? 6 : 1, ring = k => { const f = k / N, r = b.s === 'dome' ? Math.cos(f * Math.PI / 2) : 1 - f, y = eave + (ridge - eave) * (b.s === 'dome' ? Math.sin(f * Math.PI / 2) : f); return P.map(([x, z]) => [cx + (x - cx) * r, y, cz + (z - cz) * r]); };
        for (let k = 0; k < N; k++) { const lo = ring(k), hi = ring(k + 1); for (let i = 0; i < n; i++) { const j = (i + 1) % n; both(lo[i], lo[j], hi[j], rc); if (k < N - 1) both(lo[i], hi[j], hi[i], rc); } }
      } else cap(i => Z ? Z[i] : ridge);
      continue;
    }
    if (ny) {   // New York's (nycwalls3d.js)
      let a2 = 0; for (let i = 0; i < P.length; i++) { const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length]; a2 += x1 * z2 - x2 * z1; } SIDE = a2 > 0 ? -1 : 1;
      const w = A < 0 ? [...b.w.slice(0, -1)].reverse().join('') + b.w.slice(-1) : b.w, h = CITY.hashAt(P[0][0], P[0][1]), top = b.s === 'gable' ? g + (b.e + b.r) / 2 : eave, fl = Math.max(1, Math.min(99, Math.round((top - g) / 3.25)));
      const rcN = lin(CITY.roofColour(h), 1), flat = P.map(([x, z]) => new THREE.Vector2(x, z));
      const D = { quad, tri, lin, wall, roof, chim, iron, house: v => { curHouse = v; } }, lay = rcF => { for (const t of THREE.ShapeUtils.triangulateShape(flat, [])) { const [a, c, d] = t.map(i => [P[i][0], top, P[i][1]]), up = (c[2] - a[2]) * (d[0] - a[0]) - (c[0] - a[0]) * (d[2] - a[2]) > 0; tri(roof, a, up ? c : d, up ? d : c, FLAT_UV, FLAT_UV, FLAT_UV, rcF); } };
      if (PL) { CITY.drawOther(D, PL, { P, k: w, foot, eave, top, g, wc: b.wc, area: Math.abs(A) / 2, h, SIDE, gable: b.s === 'gable', flat: lay }); continue; }
      CITY.drawBuilding(D, { P, k: w, foot, eave: top, g, wc: lin(CITY.wallColour(b.wc, h, fl, b.w, Math.abs(A) / 2), 1.05), fl, h, area: Math.abs(A) / 2, SIDE });
      lay(rcN);
      continue;
    }
    if (form === 'gable') {
      // the footprint's minimum-area rectangle; ridge along its long side
      let best = null;
      for (let i = 0; i < P.length; i++) {
        const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length], L = Math.hypot(x2 - x1, z2 - z1); if (L < 1e-3) continue;
        const ux = (x2 - x1) / L, uz = (z2 - z1) / L; let a0 = Infinity, a1 = -Infinity, c0 = Infinity, c1 = -Infinity;
        for (const [x, z] of P) { const a = x * ux + z * uz, c = -x * uz + z * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); c0 = Math.min(c0, c); c1 = Math.max(c1, c); }
        const area = (a1 - a0) * (c1 - c0); if (!best || area < best.area) best = { area, ux, uz, a0, a1, c0, c1 };
      }
      let { ux, uz, a0, a1, c0, c1 } = best;
      if ((a1 - a0 < c1 - c0) !== !!b.rx) { [ux, uz] = [-uz, ux]; [a0, a1, c0, c1] = [c0, c1, -a1, -a0]; }   // u = long axis (b.rx: the short one, its ridge measured to run that way)
      const at = (a, c) => [a * ux - c * uz, a * uz + c * ux];   // back to x/z
      const k = [at(a0, c0), at(a1, c0), at(a1, c1), at(a0, c1)];
      let ar = 0; for (let i = 0; i < 4; i++) { const [x1, z1] = k[i], [x2, z2] = k[(i + 1) % 4]; ar += x1 * z2 - x2 * z1; }
      if (ar < 0) k.reverse();
      const hv = curHouse, endHv = (b.nwe || b.nwa) && hv === 6 ? 5 : hv, sideHv = b.nwa && hv === 6 ? 5 : hv;   // (v1290, b.nwa: none on its sides either)   // (v1289, b.nwe: no windows of the texture's on its ends; a landmark draws the real ones: Southwest Harbor library's wing)
      for (let i = 0; i < 4; i++) { const short = Math.abs(Math.hypot(k[(i + 1) % 4][0] - k[i][0], k[(i + 1) % 4][1] - k[i][1]) - (c1 - c0)) < 0.01; if (sf) { const m = [(k[i][0] + k[(i + 1) % 4][0]) / 2, (k[i][1] + k[(i + 1) % 4][1]) / 2]; let bj = 0, bd = 1e9; for (let j = 0; j < P.length; j++) { const q = P[(j + 1) % P.length], d = Math.hypot((P[j][0] + q[0]) / 2 - m[0], (P[j][1] + q[1]) / 2 - m[1]) - 0.3 * Math.hypot(q[0] - P[j][0], q[1] - P[j][1]); if (d < bd) { bd = d; bj = j; } } sfWall(k[i][0], k[i][1], k[(i + 1) % 4][0], k[(i + 1) % 4][1], foot, eave, g, wc, sf[bj], sfFl, false, sfH); continue; } curHouse = short ? endHv : sideHv; wallStrip(k[i][0], k[i][1], k[(i + 1) % 4][0], k[(i + 1) % 4][1], foot, eave, g, wc); }
      curHouse = sf ? 120 + sfFl : endHv;
      // gable ends: triangles on the two short sides
      const half = (c1 - c0) / 2, cm = (c0 + c1) / 2, rise = ridge - eave, vE = (eave - g) / (sf ? storey : STOREY_M), vR = (ridge - g) / (sf ? storey : STOREY_M);
      for (const a of [a0, a1]) {
        const p = at(a, c0), q = at(a, c1), m = at(a, cm), out = a === a0 ? -1 : 1;
        const [P1, P2] = (out > 0) === (ar >= 0) ? [p, q] : [q, p];
        if (b.gb) {   // (v1288) a gambrel's end: the steep lower slopes up to the break, the shallow gable over them
          const bk = half * GB_IN, yb = eave + rise * GB_UP, vB = (yb - g) / STOREY_M, sgn = P1 === p ? 1 : -1, B1 = at(a, sgn > 0 ? c0 + bk : c1 - bk), B2 = at(a, sgn > 0 ? c1 - bk : c0 + bk);
          quad(wall, [P1[0], eave, P1[1]], [P2[0], eave, P2[1]], [B2[0], yb, B2[1]], [B1[0], yb, B1[1]], [0, vE], [2 * half / bay, vE], [(2 * half - bk) / bay, vB], [bk / bay, vB], wc);
          tri(wall, [B1[0], yb, B1[1]], [B2[0], yb, B2[1]], [m[0], ridge, m[1]], [bk / bay, vB], [(2 * half - bk) / bay, vB], [half / bay, vR], wc);
        } else tri(wall, [P1[0], eave, P1[1]], [P2[0], eave, P2[1]], [m[0], ridge, m[1]], [0, vE], [2 * half / bay, vE], [half / bay, vR], wc);
      }
      curHouse = hv;
      // (v1250) a house's brick chimney or two, astride the ridge, placed by a hash of where it stands
      if (curHouse && (curHouse < 3 || (LDN && curHouse === 8 && rise < 4 && ridge - g < 14)) && a1 - a0 < 22 && !b.nch) {   // (nch: none, v1279: Southwest Harbor library's newer wings)   // (not on a landmark that draws its own: v1278)
        const hsh = Math.abs(Math.sin(P[0][0] * 12.9898 + P[0][1] * 78.233) * 43758.5453) % 1, n = a1 - a0 > 13 ? 2 : 1;
        const bc = lin(hsh > 0.8 ? [236, 234, 226] : [128 + hsh * 30, 62 + hsh * 12, 48], 1);   // (now and then painted white)
        for (let i = 0; i < n; i++) {
          const f = n === 2 ? (i ? 0.82 : 0.18) : 0.3 + hsh * 0.4, [cx, cz] = at(a0 + (a1 - a0) * f, cm);
          boxAt(chim, cx, cz, ux, uz, 0.75, 0.9, ridge - 1.2, ridge + 1.0, bc);
        }
      }
      // roof: two slopes with a little overhang at the eaves and the gable ends
      const oh = 0.45, ohEnd = 0.3, drop = rise / half * oh, slopeLen = Math.hypot(half + oh, rise + drop) / SHINGLE_M, runLen = (a1 - a0 + 2 * ohEnd) / SHINGLE_M;
      if (b.gb) for (const side of [-1, 1]) {   // (v1288) a gambrel: two slopes a side, the lower steep, the upper shallow
        const bk = half * GB_IN, yb = eave + rise * GB_UP, cb = side < 0 ? c0 + bk : c1 - bk, ce = side < 0 ? c0 - oh : c1 + oh, ye = eave - (rise * GB_UP / bk) * oh;
        for (const [ca, ya, cc, yc] of [[ce, ye, cb, yb], [cb, yb, cm, ridge]]) {
          const e0 = at(a0 - ohEnd, ca), e1 = at(a1 + ohEnd, ca), r0 = at(a0 - ohEnd, cc), r1 = at(a1 + ohEnd, cc), sl = Math.hypot(cc - ca, yc - ya) / SHINGLE_M;
          const pts = [[e0[0], ya, e0[1]], [e1[0], ya, e1[1]], [r1[0], yc, r1[1]], [r0[0], yc, r0[1]]], uvs = [[0, 0], [runLen, 0], [runLen, sl], [0, sl]];
          quad(roof, pts[0], pts[1], pts[2], pts[3], uvs[0], uvs[1], uvs[2], uvs[3], rc); quad(roof, pts[3], pts[2], pts[1], pts[0], uvs[3], uvs[2], uvs[1], uvs[0], rc);
        }
      }
      else for (const side of [-1, 1]) {
        const ce = side < 0 ? c0 - oh : c1 + oh, e0 = at(a0 - ohEnd, ce), e1 = at(a1 + ohEnd, ce), r0 = at(a0 - ohEnd, cm), r1 = at(a1 + ohEnd, cm), ye = eave - drop;
        const pts = [[e0[0], ye, e0[1]], [e1[0], ye, e1[1]], [r1[0], ridge, r1[1]], [r0[0], ridge, r0[1]]];
        const uvs = [[0, 0], [runLen, 0], [runLen, slopeLen], [0, slopeLen]];
        // both windings, so each slope shows from above whatever the rectangle's handedness
        quad(roof, pts[0], pts[1], pts[2], pts[3], uvs[0], uvs[1], uvs[2], uvs[3], rc);
        quad(roof, pts[3], pts[2], pts[1], pts[0], uvs[3], uvs[2], uvs[1], uvs[0], rc);
      }
    } else {
      // (v1263, asked at street level in Camden: "what's wrong with this building?") a Maine town's "flat" building whose
      // lidar top stands well over its eaves had lost its roof: 566 of Camden's 744, the Whitehall Inn drawn 5.7 m high
      // under a 21 m top. The footprint classifier's miss, not a flat roof: given a hipped one over the footprint's
      // smallest rectangle, up to the measured top, no steeper than ~42° (past that, the walls are taller: the eave the
      // lidar gave was too low). The cities' flat roofs are left alone.
      let hip = null;
      if ((T.bbox?.[1] > 43 || T.hip) && !b.bk && !b.cw && ridge - eave > (b.hp ? 0.7 : 2.5)) {
        let best = null;
        for (let i = 0; i < P.length; i++) {
          const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length], L = Math.hypot(x2 - x1, z2 - z1); if (L < 1e-3) continue;
          const ux = (x2 - x1) / L, uz = (z2 - z1) / L; let a0 = Infinity, a1 = -Infinity, c0 = Infinity, c1 = -Infinity;
          for (const [x, z] of P) { const a = x * ux + z * uz, c = -x * uz + z * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); c0 = Math.min(c0, c); c1 = Math.max(c1, c); }
          const area = (a1 - a0) * (c1 - c0); if (!best || area < best.area) best = { area, ux, uz, a0, a1, c0, c1 };
        }
        // (only where a hipped roof fits: house-sized and close to its rectangle; Rockland's big irregular blocks keep
        // their flat tops, the rectangle round an L or a mill would roof over its neighbours)
        let area = 0; for (let i = 0; i < P.length; i++) { const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length]; area += x1 * z2 - x2 * z1; }
        area = Math.abs(area) / 2;
        if (best && (area > 1200 || area < best.area * 0.8)) best = null;
        hip = best; if (hip && hip.a1 - hip.a0 < hip.c1 - hip.c0) { const { ux, uz, a0, a1, c0, c1 } = hip; Object.assign(hip, { ux: -uz, uz: ux, a0: c0, a1: c1, c0: -a1, c1: -a0 }); }   // u = long axis
        if (hip) hip.eave = Math.max(eave, ridge - (hip.c1 - hip.c0) / 2 * 0.9);
      }
      const eaveW = hip ? hip.eave : eave;
      if (sf) sfRoofTop(P, eave, sfA, sfFl, sfH);   // (v1364)
      if (sf) for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length]; sfWall(P[i][0], P[i][1], q[0], q[1], foot, eave + 0.4, g, wc, sf[i], sfFl, sfA < 700 && sfFl < 7, sfH); }   // (0.4: its parapet)
      else for (let i = 0; i < P.length; i++) wallStrip(P[i][0], P[i][1], P[(i + 1) % P.length][0], P[(i + 1) % P.length][1], foot, LDN && !b.nw && b.e > 6 ? eaveW + 0.45 : eaveW, g, wc);   // (v1318: London's parapets, the roof behind them)
      if ((LDN || PL) && !b.nw && b.e > 12 && Math.abs(A) / 2 > 260) {   // (v1318) its lift and plant rooms, on a flat roof with the room (their corners all inside it)
        const inP = (x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
        let ux = 1, uz = 0, bl = 0, cx = 0, cz = 0; P.forEach(([x, z], i) => { const [x2, z2] = P[(i + 1) % P.length], L = Math.hypot(x2 - x, z2 - z); cx += x / P.length; cz += z / P.length; if (L > bl) { bl = L; ux = (x2 - x) / L; uz = (z2 - z) / L; } });
        const h = Math.abs(Math.sin(P[0][0] * 12.9898 + P[0][1] * 78.233) * 43758.5453) % 1, side = Math.sqrt(Math.abs(A) / 2);
        for (const [f, k, w, d, up] of [[0.12, 0.05, 0.3, 0.2, 3], [-0.22, -0.08, 0.14, 0.12, 2.2]]) {
          const px = cx + (ux * f * (h > 0.5 ? 1 : -1) - uz * k) * side, pz = cz + (uz * f * (h > 0.5 ? 1 : -1) + ux * k) * side, sx = w * side * (0.7 + 0.5 * h), sz = d * side;
          if ([[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([a, c]) => inP(px + ux * a * sx / 2 - uz * c * sz / 2, pz + uz * a * sx / 2 + ux * c * sz / 2))) boxAt(chim, px, pz, ux, uz, sx, sz, eave - 0.2, eave + up, lin(h > 0.5 ? [150, 150, 146] : [120, 122, 124], 1));
        }
      }
      if (b.bk) {   // (v1256) a brick block's cornice: a band standing out from the wall at the roofline, dark-painted
        let cx = 0, cz = 0; for (const [x, z] of P) { cx += x / P.length; cz += z / P.length; }
        const cc = lin([64, 58, 52], 1), o = 0.4, y0 = eave - 0.65, y1 = eave + 0.3;
        for (let i = 0; i < P.length; i++) {
          const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], L = Math.hypot(bx - ax, bz - az); if (L < 0.5) continue;
          let nx = (bz - az) / L, nz = -(bx - ax) / L; if (nx * ((ax + bx) / 2 - cx) + nz * ((az + bz) / 2 - cz) < 0) { nx = -nx; nz = -nz; }
          const A0 = [ax + nx * o, az + nz * o], B0 = [bx + nx * o, bz + nz * o], q0 = [0, 0];
          for (const [p1, p2, p3, p4] of [[[A0[0], y0, A0[1]], [B0[0], y0, B0[1]], [B0[0], y1, B0[1]], [A0[0], y1, A0[1]]],   // its face
            [[A0[0], y1, A0[1]], [B0[0], y1, B0[1]], [bx, y1, bz], [ax, y1, az]],   // its top
            [[ax, y0, az], [bx, y0, bz], [B0[0], y0, B0[1]], [A0[0], y0, A0[1]]]]) {   // its underside
            quad(chim, p1, p2, p3, p4, q0, q0, q0, q0, cc); quad(chim, p4, p3, p2, p1, q0, q0, q0, q0, cc);
          }
        }
      }
      if (hip) {   // (v1263) its hipped roof, from the walls' top to the measured top
        const { ux, uz, a0, a1, c0, c1 } = hip, at = (a, c) => [a * ux - c * uz, a * uz + c * ux], oh = 0.4, half = (c1 - c0) / 2, cm = (c0 + c1) / 2, ye = hip.eave, top = ridge;
        const rA = Math.min((a0 + a1) / 2, a0 + half), rB = Math.max((a0 + a1) / 2, a1 - half);
        const E = [at(a0 - oh, c0 - oh), at(a1 + oh, c0 - oh), at(a1 + oh, c1 + oh), at(a0 - oh, c1 + oh)].map(([x, z]) => [x, ye, z]);
        const R0 = at(rA, cm), R1 = at(rB, cm), r0 = [R0[0], top, R0[1]], r1 = [R1[0], top, R1[1]];
        const uv = p => [p[0] / SHINGLE_M, p[2] / SHINGLE_M + p[1] / SHINGLE_M];
        // (the footprint's top, flat, under it: an L's wing outside the rectangle isn't left open)
        const contour = P.map(([x, z]) => new THREE.Vector2(x, z));
        for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(contour, [])) { const t = [P[i], P[j], P[k]].map(([x, z]) => [x, ye, z]); tri(roof, t[0], t[1], t[2], uv(t[0]), uv(t[1]), uv(t[2]), rc); tri(roof, t[2], t[1], t[0], uv(t[2]), uv(t[1]), uv(t[0]), rc); }
        for (const t of [[E[0], E[1], r1, r0], [E[2], E[3], r0, r1]]) { quad(roof, ...t, ...t.map(uv), rc); const r = [...t].reverse(); quad(roof, ...r, ...r.map(uv), rc); }   // the long slopes
        for (const t of [[E[1], E[2], r1], [E[3], E[0], r0]]) { tri(roof, ...t, ...t.map(uv), rc); tri(roof, t[2], t[1], t[0], uv(t[2]), uv(t[1]), uv(t[0]), rc); }   // the hips
        continue;
      }
      const contour = P.map(([x, z]) => new THREE.Vector2(x, z));
      for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(contour, [])) {
        const t = [P[i], P[j], P[k]].map(([x, z]) => [x, eave, z]), uv = [P[i], P[j], P[k]].map(([x, z]) => sf || LDN ? FLAT_UV : [x / SHINGLE_M, z / SHINGLE_M]);
        tri(roof, t[0], t[1], t[2], uv[0], uv[1], uv[2], rc); tri(roof, t[2], t[1], t[0], uv[2], uv[1], uv[0], rc);
      }
    }
  }
  yield* ownDone();
  yield* meshesOf([[wall, WALL_TEX], [roof, ROOF_TEX], [chim, null], ...(iron ? [[iron, 'iron']] : [])], group, true);
  // wharves and piers: a plank deck at the lidar's deck height on pilings; breakwaters in granite
  const deckMat = new THREE.MeshLambertMaterial({ color: 0x8a7a64 }), pileMat = new THREE.MeshLambertMaterial({ color: 0x4b4136 }), stoneMat = new THREE.MeshLambertMaterial({ color: 0x8d877f });
  const pileGeo = new THREE.CylinderGeometry(0.18, 0.18, 1, 6), piles = [];
  const floats = [], fixed = [];
  for (const pr of T.piers) {
    const P = pr.p.map(([lo, la]) => [wx(lo), wz(la)]), deckY = Math.max(0.6, pr.d), stone = pr.kind === 'breakwater';
    if (pr.fl && !pr.area) { floats.push({ P, w: pr.w }); continue; }   // a float (v1244): at the water, below
    if (!stone) fixed.push({ P, deckY, area: pr.area });
    if (pr.area && !stone) {
      const shape = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.translate(0, deckY - 0.35, 0);
      group.add(new THREE.Mesh(geo, deckMat));
      const xs = P.map(p => p[0]), zs = P.map(p => p[1]);
      for (let x = Math.min(...xs); x <= Math.max(...xs); x += 3.5) for (let z = Math.min(...zs); z <= Math.max(...zs); z += 3.5) {
        let inside = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside; }
        if (inside) piles.push([x, z, deckY]);
      }
      continue;
    }
    for (let i = 0; i + 1 < P.length; i++) {
      const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.5) continue;
      const h = stone ? deckY + 3 : 0.35, m = new THREE.Mesh(new THREE.BoxGeometry(pr.w, h, L + (stone ? 0 : pr.w * 0.5)), stone ? stoneMat : deckMat);
      m.position.set((ax + bx) / 2, deckY - h / 2, (az + bz) / 2); m.rotation.y = Math.atan2(bx - ax, bz - az); group.add(m);
      if (!stone) for (let t = 0; t <= L; t += 3.5) for (const sgn of [-1, 1]) {
        const nx = (bz - az) / L * sgn * pr.w * 0.4, nz = -(bx - ax) / L * sgn * pr.w * 0.4;
        piles.push([ax + (bx - ax) * t / L + nx, az + (bz - az) * t / L + nz, deckY]);
      }
    }
  }
  if (piles.length) {
    const inst = new THREE.InstancedMesh(pileGeo, pileMat, piles.length), mtx = new THREE.Matrix4();
    piles.forEach(([x, z, y], i) => { const h = y + 3; inst.setMatrixAt(i, mtx.makeScale(1, h, 1).setPosition(x, y - h / 2, z)); });
    group.add(inst);
  }
  if (floats.length) addFloats(group, floats, fixed);
  return group;
}
// Floats and their gangways (v1244, asked of the Fox Islands Thorofare: "do the floats and gangways next"). A float
// (OpenStreetMap's floating=yes pier) rides the tide, so it's drawn at the water whatever the lidar saw: a weathered plank
// deck 0.35 m up on dark flotation. Where a float meets a fixed pier, its first few metres are the gangway instead: an
// aluminium ramp with handrails from the pier's deck down to the float; where it stops short of one (within 14 m), the
// gangway spans the gap. A float with no pier near it is left without one: its way ashore isn't in the data.
const FLOAT_Y = 0.35, GANG_W = 0.95;
let FLOAT_MATS = null;
function addFloats(group, floats, fixed) {
  const M = FLOAT_MATS || (FLOAT_MATS = { deck: new THREE.MeshLambertMaterial({ color: 0x9a9286 }), body: new THREE.MeshLambertMaterial({ color: 0x2c2d2e }),
    alu: new THREE.MeshLambertMaterial({ color: 0xb9bdc0 }) });
  const near = (x, z) => {   // the nearest point on a fixed pier: [distance, x, z, deck height]
    let best = [Infinity];
    for (const f of fixed) {
      const segs = f.area ? f.P.map((p, i) => [p, f.P[(i + 1) % f.P.length]]) : f.P.slice(1).map((p, i) => [f.P[i], p]);
      for (const [[ax, az], [bx, bz]] of segs) {
        const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        const px = ax + t * dx, pz = az + t * dz, d = Math.hypot(x - px, z - pz);
        if (d < best[0]) best = [d, px, pz, f.deckY];
      }
    }
    return best;
  };
  // every piece is a box: gathered as matrices, drawn as one instanced mesh per material (Kittery has 160 floats)
  const boxes = { deck: [], body: [], alu: [] }, o3 = new THREE.Object3D();
  const slab = (ax, az, bx, bz, w, h, y0, y1, kind) => {   // a box h high from (a, y0) to (b, y1), w wide, along a-b (sloping if y0 != y1)
    const L = Math.hypot(bx - ax, bz - az, y1 - y0); if (L < 0.3) return;
    o3.position.set((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2); o3.scale.set(1, 1, 1); o3.lookAt(bx, y1, bz); o3.scale.set(w, h, L); o3.updateMatrix();
    boxes[kind].push(o3.matrix.clone());
  };
  const post = (x, y, z) => { o3.rotation.set(0, 0, 0); o3.position.set(x, y + 0.475, z); o3.scale.set(0.04, 0.95, 0.04); o3.updateMatrix(); boxes.alu.push(o3.matrix.clone()); };
  const gangway = (ax, ay, az, bx, by, bz) => {
    const L = Math.hypot(bx - ax, bz - az); if (L < 0.3) return;
    slab(ax, az, bx, bz, GANG_W, 0.07, ay, by, 'alu');
    const nx = (bz - az) / L * GANG_W / 2, nz = -(bx - ax) / L * GANG_W / 2;
    for (const s of [-1, 1]) {   // a handrail each side, on posts every 1.5 m
      slab(ax + s * nx, az + s * nz, bx + s * nx, bz + s * nz, 0.05, 0.05, ay + 0.95, by + 0.95, 'alu');
      for (let t = 0; t <= 1.001; t += 1.5 / Math.max(1.5, L)) post(ax + (bx - ax) * t + s * nx, ay + (by - ay) * t, az + (bz - az) * t + s * nz);
    }
  };
  for (const fl of floats) {
    let P = fl.P.map(p => p.slice());
    const w = Math.min(fl.w || 3, 3.6);
    for (const end of [0, 1]) {
      const i = end ? P.length - 1 : 0, j = end ? P.length - 2 : 1, [x, z] = P[i], [d, px, pz, deckY] = near(x, z);
      if (d > 14) continue;
      if (d > 1.5) { gangway(px, deckY, pz, x, FLOAT_Y + 0.05, z); continue; }   // across the gap
      // the float starts at the pier: its first metres are the gangway, as long as the drop needs (no steeper than ~1 in 3)
      const [ox, oz] = P[j], seg = Math.hypot(ox - x, oz - z), G = Math.min(seg * 0.6, Math.max(6, (deckY - FLOAT_Y) * 3));
      const gx = x + (ox - x) * G / seg, gz = z + (oz - z) * G / seg;
      gangway(x, deckY, z, gx, FLOAT_Y + 0.05, gz);
      P[i] = [gx, gz];
    }
    for (let k = 0; k + 1 < P.length; k++) {
      const [ax, az] = P[k], [bx, bz] = P[k + 1];
      slab(ax, az, bx, bz, w, 0.12, FLOAT_Y - 0.06, FLOAT_Y - 0.06, 'deck');
      slab(ax, az, bx, bz, w - 0.25, 0.55, -0.15, -0.15, 'body');
    }
  }
  const unit = new THREE.BoxGeometry(1, 1, 1);
  for (const k in boxes) {
    if (!boxes[k].length) continue;
    const im = new THREE.InstancedMesh(unit, M[k], boxes[k].length);
    boxes[k].forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); group.add(im);
  }
}
// Free a town (or any group) built above.
export function disposeGroup(g) {
  g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map !== WALL_TEX && o.material.map !== ROOF_TEX) o.material.dispose?.(); });
}
