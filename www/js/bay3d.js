// AudioChart bird's-eye view of Penobscot Bay (v844): the whole bay in 3D from USGS 3DEP elevation
// and USDA NAIP photos, with a camera you fly yourself and a list of the towns that have
// buildings (www/data/buildings) to fly down to. Opened from the map-type menu ("3D Bird's-eye",
// shown over the chart in an iframe with embed=1) or directly as bay3d.html
// [?lat=&lon=&dist=metres | ?town=<file stem>]. Terrain, photos and buildings come from the same
// code as the 3D helm view (terrain3d.js), so both share one download cache.
//
// Two levels of detail: one coarse mesh of the whole bay (~80 m elevation, one ~35 m photo), and
// the helm view's 10 m tiles (0.07° × 0.045°, each with its own photo) loaded only around where
// you are looking once you are low enough to see them. Town buildings load near their town.
import * as THREE from 'three';
import { Water } from './lib/three/Water.js';
import { makeWakes } from './wake3d.js';
import { PHOTO_SOURCES, REGION3D, LON0, LAT0, MX, MY, wx, wz, readDem, readTopobathy, photo, finePhoto, DETAIL, detailPhoto, showDetail, addCanopyAway, photoTexture, gridMesh, gridMeshJob, cliffDemJob, photoMat, shoreShader, shoreRocks, buildTown, buildTownJob, useCity, disposeGroup, spruce, broadleaf, TOWN_NIGHT, cityShader } from './terrain3d.js';
import { sliced, Floats } from './slice.js';
import { ask } from './groundwork.js';   // (long work in short slices, so the page never holds still for it)
import { sunPos, SUN, makeSky, makeEnv, glowSprite, flashFor, flashOn, sectorColour, weatherPanel, startConditions, makeTrimmer, cycleLook } from './weather3d.js';
import { makeSailboat, fleetType } from './sailboat3d.js';
import { makeAngelique, makeBowdoin } from './angelique3d.js';
import { makeWildlife, ledgesFrom } from './wildlife3d.js';
import { makeMoorings } from './moorings3d.js';
import { LIGHTHOUSES, CLEARINGS, inClearing, INTERIORS } from './landmarks3d.js';
import { callsOn, trackOf, alongTrack, cruiseState, ferryState, ferryDepartures, ferryLine, ferrySlipModel, terminalLot, terminalHouse, cruiseShipModel, ferryModelSimple, launchModel, cblModel, mins } from './vessels.js';
import { REGIONS3D, REGION3D_KEY, regions3dOffered } from './regions3d.js';
import { setRegionTZ, minOfDay, bayMs, bayDay, bayTime, bayDayTime } from './regiontime.js';
import { makeBridges } from './bridges3d.js';
import { setShips } from './ships3d.js';
import { identify, liveModel, knownList, towOf } from './livefleet.js';
import { BUOY_F, makeBuoyF, buoyTime, topCurrent, strongest, tideWord, compass16 } from './buoyf.js';
import { makeCurrents, layerAt } from './currents.js';
import { OBS, makeObs, windWords, wavesWords } from './obs.js';
import { GAUGES, gaugePage, makeTideGauge, predAt, trendAt, nextTurns, tideChart } from './tidegauge.js';
import { makeFlyover, orderStops, offLeg } from './flyover.js';
import * as Voice from './piper_voice.js';
import { makeOverview } from './overview2d.js';
// (v1153) The armchair layer (aircraft, trains, the T's tunnels and stations, freeway traffic, airports) is loaded
// only where it's wanted (`WANT_AC`, below), so a boater's Bird's-eye in Maine doesn't download it: loadArmchair().
import { makeAisFeed, OPENWATERS_CREDIT, aisStatus, aisName, aisDest, setKnown, knownFor, aisFlag, aisRot, aisPos, aisAgo, aisLookup, aisImo, aisCallsign, AIS_CREDIT } from './ais.js';

const statusEl = document.getElementById('status');
const loadingEl = document.getElementById('loading');
const fail = (msg) => { statusEl.textContent = msg; statusEl.hidden = false; };
window.addEventListener('error', e => fail('Something went wrong: ' + e.message));

const params = new URLSearchParams(location.search);
if (params.get('embed')) document.body.classList.add('embed');
// Ted's Birdseye (v1067, requested: "a strictly birdseye display and UI with everything 'not birdseye' removed ...
// distinguish the two UI's, in terms of branding and emphasis"): ?app=birdseye (birdseye/ comes here with it) is
// Bird's-eye on its own: its own name, every bay offered, and nothing that leads into AudioChart's chart (as an
// armchair bay). AudioChart stays the parent brand ("I still want AudioChart to be the 'parent branding'"): the
// name reads "Ted's Birdseye, from AudioChart", the About AudioChart link stays, the helicopter keeps its logo.
const TED = params.get('app') === 'birdseye';
if (TED) document.body.classList.add('ted');
// NYC Live (v1315, asked: "a simplified version of the New York birdseye, for people who are just interested in
// monitoring trains and buses ... drastically simplified ... not for me, but for those people", "keep the 3D", "dead
// simple to operate"): ?app=nyc is New York's Bird's-eye with the live trains and buses on from the start and nearly
// everything else hidden (the panel, the bays, the toolbar, the weather, the clock, the camera pad, the planes); a bar
// at the bottom: Find (a subway line, a railroad, a bus route: flies to the nearest and follows her), Whole city, Subway
// map. Tap a train or bus for her card: Follow, or ride in her cab. bay3d.html's body.nyclive rules; nycBar() below.
const NYCLIVE = params.get('app') === 'nyc';
if (NYCLIVE) document.body.classList.add('nyclive');
// Empty Bay (v928, the user's idea: "a birdseye view, zoomable, of Penobscot Bay, with no water in it"):
// NOAA's land-and-seabed surface in place of USGS's land-only one, no water, the seabed coloured by depth
// with 10 m contours and deepened by EXAG (1-10x; 100 m of depth over 40 km is all but flat at 1x), and
// nothing afloat. Land, photos, towns and trees as ever.
const EMPTY = params.has('empty');
if (EMPTY) document.body.classList.add('empty');
const EXAG_KEY = 'audiochart-emptybay-exag';
let EXAG = 4; try { EXAG = clampNum(Number(localStorage.getItem(EXAG_KEY)) || 4, 1, 10); } catch (_) {}
function clampNum(v, a, b) { return Math.max(a, Math.min(b, v)); }
const yOf = EMPTY ? (h => h < 0 ? h * EXAG : h) : null;
const demFor = (w, s, e, n, fine) => EMPTY ? readTopobathy(w, s, e, n, fine ? 0.0001 : 0.0012) : readDem(w, s, e, n, fine ? 0 : 3, !!REGIONS3D[REGION3D].belowSea).then(chartWater).then(mooredWater).then(pondGround).then(campusDry);
// (a park's lakes and ponds, v1344: the ground round them never under their level; parkwater3d.js)
const pondsP = REGIONS3D[REGION3D].parkWater && !EMPTY && !NYCLIVE ? Promise.all([import('./parkwater3d.js'), getJSON(`./data/parkwater/${REGIONS3D[REGION3D].parkWater}.json`)]).catch(err => { console.warn('[bay3d] park water', err); return null; }) : null;
const campusDry = g => { if (REGIONS3D[REGION3D].campus) for (let i = 0; i < g.elev.length; i++) if (g.elev[i] < 1.5) g.elev[i] = 1.5; return g; };   // (the river beside the campus is none of it: no water there)
const pondGround = async g => { const P = pondsP && await pondsP; return P ? P[0].levelGround(g, P[1]) : g; };
const lonOf = x => x / MX + LON0, latOf = z => -z / MY + LAT0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DEG = Math.PI / 180;

// The overview reaches past the bay so its horizon is land, not open sea; the camera's target
// stays inside the bay itself. Which bay: Penobscot, or Casco (v992; regions3d.js, its chart region RID).
const REG = REGIONS3D[REGION3D], RID = REGION3D, PENOBSCOT = RID === 'penobscot-bay';
setRegionTZ(REG.tz);   // (the scene's clock is the bay's: v1041)
// The armchair layer (v1153): in Ted's Birdseye, an armchair bay (SF, New York, Boston), or a bay with tracks,
// freeways or an airport drawn, it's loaded before the scene's built, as the static imports were. In AudioChart's
// Maine bays it isn't: a boater's Live shows the ships, and ✈🚆 (by 📡 Live) fetches it on first use.
// ── (v1169, asked: "some visual way to trace the loading process ... track progress") the loading list: each stage a row,
// waiting, under way (spinning), done (ticked) or failed, with its count; the share of them done along a bar; gone
// 2.5 s after the last is in, until one starts again (a new close-up's tiles); L shows it again
const LOAD = (() => {
  const el = document.getElementById('loadlist'), rows = new Map(); let hideT = null, held = false;   // (once gone it stays gone: later loads, a close-up's, show in the small pill)
  setTimeout(() => { if (!held) el?.classList.add('gone'); }, 45000);   // (whatever's still out at 45 s: no list over the bay for good)
  function draw() {
    if (!el) return;
    const all = [...rows.values()], fin = all.filter(r => r.state === 'done' || r.state === 'fail' || r.state === 'skip').length, f = all.length ? fin / all.length : 0;
    el.innerHTML = `<div class="lh">Loading ${REG.city || REG.name}<span>${Math.round(f * 100)}%</span></div><div class="lbar"><i style="width:${(f * 100).toFixed(0)}%"></i></div>`
      + all.map(r => `<div class="lr ${r.state}"><b></b>${r.label}<em>${r.note}</em></div>`).join('');
    if (fin === all.length) { if (!hideT && !held) hideT = setTimeout(() => el.classList.add('gone'), 2500); }
    else if (hideT) { clearTimeout(hideT); hideT = null; }
  }
  const set = (key, label, state, note = '') => { if (REG.campus && /^(live|chart|bridges)$/.test(key)) return; const r = rows.get(key);   // (a campus has none)
    if (r && r.state === state && r.note === note) return; rows.set(key, { label: label ?? r?.label ?? key, state, note }); draw(); };
  addEventListener('keydown', e => { if ((e.key === 'l' || e.key === 'L') && e.target === document.body && !e.metaKey && !e.ctrlKey) { held = el.classList.contains('gone'); el.classList.toggle('gone', !held); } });
  return { get showing() { return !!el && !el.classList.contains('gone'); }, wait: (k, l, n) => set(k, l, 'wait', n), start: (k, l, n) => set(k, l, 'run', n), done: (k, l, n) => set(k, l, 'done', n), fail: (k, l, n) => set(k, l, 'fail', n), skip: (k, l, n) => set(k, l, 'skip', n), has: k => rows.has(k) };
})();
const WANT_AC = TED || !!REG.armchair || !!REG.rail || !!REG.roads || !!(REG.airports || []).length;
let AC = null, acLoading = null;
function loadArmchair() {
  return acLoading ||= Promise.all([import('./aircraft3d.js'), import('./cockpit.js'), import('./flightroute.js'), import('./trains3d.js'),
    import('./track3d.js'), import('./subway3d.js'), import('./traffic3d.js'), import('./airport3d.js'), import('./buses3d.js'), import('./streets3d.js')])
    .then(([aircraft, cockpit, flight, trains, track, subway, traffic, airport, buses, streets]) => (AC = { ...aircraft, ...cockpit, ...flight, ...trains, ...track, ...subway, ...traffic, ...airport, ...buses, ...streets }));
}
// the rows to come, in their order
LOAD.wait('terrain', 'Elevation'); LOAD.wait('photo', 'Aerial photo'); if (!EMPTY) { LOAD.wait('chart', 'Chart: names and buoys'); LOAD.wait('bridges', 'Bridges'); }
if (WANT_AC) { LOAD.wait('ac', REG.campus ? 'Streets' : 'Planes and trains'); if (REG.rail) LOAD.wait('tracks', 'Railway tracks'); if (REG.roads) LOAD.wait('roads', 'Freeways'); if ((REG.airports || []).length) LOAD.wait('airport', 'Airport'); }
if (!EMPTY) { LOAD.wait('towns', 'Buildings'); LOAD.wait('detail', 'Close-up ground'); LOAD.wait('live', WANT_AC ? 'Live: ships, planes, trains' : 'Live: ships'); }
if (WANT_AC) { LOAD.start('ac'); await loadArmchair().then(() => LOAD.done('ac'), e => { LOAD.fail('ac', null, 'failed'); throw e; }); }
// (until it's loaded, or where it never is: the flight lookups answer nothing)
const destOf = a => AC ? AC.destOf(a) : null, originOf = a => AC ? AC.originOf(a) : null, airportInfo = c => AC ? AC.airportInfo(c) : null;
const OVERVIEW = REG.overview;
const BROADLEAF = REG.trees === 'broadleaf';   // (v1032: a city's trees, and only plainly green cells; terrain3d.js addCanopy)
const BAY = REG.bay;
for (const [lon, lat, r] of REG.clear || []) CLEARINGS.push({ x: wx(lon), z: wz(lat), r });   // (a region's own places with no trees: Fenway Park)
const WHOLE = { ...REG.whole, tilt: 40 * DEG, az: 0 };
const MIN_DIST = 120, MAX_DIST = 140000;
// The chart's water (v1020, SF Bay): USGS's elevation sets the Bay's inland water (the Oakland Estuary, the
// Carquinez Strait) flat at about 0.6 m, the same as Foster City's land, so no height can tell them apart. Where a
// region asks (regions3d.js chartWater, the box its chart covers), low ground off the chart's land (the region
// build's land.geojson) is water.
// (v1191) a region's cliffs (regions3d.js cliffs; design/cliffs): the close-up ground steepened along them, faced with rock
const cliffsP = REG.cliffs && !EMPTY ? getJSON(`./data/cliffs/${RID}.json`).catch(() => null) : null;
// (v1321) the moored ships (regions3d.js moored): London's ground is 14 by 23 m a cell, so its small docks (St Mary Overie's,
// the Golden Hinde's) and the river's edge had ground over ships afloat. The cells under each are water.
const mooredP = REG.moored && !EMPTY ? getJSON(`./data/moored/${REG.moored}.json`).catch(err => { console.warn('[bay3d] moored ships', err); return null; }) : null;
async function mooredWater(g) {
  const J = await mooredP; if (!J || g.dy * 111320 > 60) return g;   // (from far off, cells too big to open)
  for (const s of J.ships) {
    if (s.k === 'cuttysark') continue;   // (she's ashore, over her dry dock)
    const [lo, la] = s.p; if (lo < g.west || la > g.north || lo > g.west + g.w * g.dx || la < g.north - g.h * g.dy) continue;
    const a = s.h * Math.PI / 180, S = Math.sin(a), C = Math.cos(a), kx = 111320 * Math.cos(la * Math.PI / 180), n = Math.ceil(s.L / 6), m = Math.ceil(s.B / 6);
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const f = (i / n - 0.5) * s.L, t = (j / m - 0.5) * s.B, c = Math.floor((lo + (S * f + C * t) / kx - g.west) / g.dx), q = Math.floor((g.north - la - (C * f - S * t) / 111320) / g.dy);
      if (c >= 0 && q >= 0 && c < g.w && q < g.h && g.elev[q * g.w + c] > -3) g.elev[q * g.w + c] = -3;
    }
  }
  return g;
}
// (in a worker, groundwork.js: done here it held the page for seconds a tile)
async function chartWater(g) {
  if (!REG.chartWater || EMPTY) return g;
  g.elev = (await ask({ water: { url: new URL(`./data/regions/${RID}/land.geojson`, location.href).href, box: REG.chartWater, pits: REG.dryPits || 0, dry: REG.dryBanks ? new URL(`./data/dry/${RID}.json`, location.href).href : null }, g })).elev; return g;
}
// The bay's name on the page, and the switch between the bays (v992): another bay is a fresh page (its own world
// frame, terrain and traffic), so the switch reloads with ?region=, keeping the embed, Empty Bay and route, and
// remembers the choice for next time.
document.title = NYCLIVE ? 'NYC Live: trains and buses in 3D' : TED ? `${REG.name} · Ted's Birdseye · AudioChart` : `${REG.name} 3D · AudioChart`;
{
  const h1 = document.querySelector('.panel h1'); if (h1?.firstChild) h1.firstChild.textContent = REG.name;
  if (TED && h1?.lastChild) h1.lastChild.textContent = "Ted's Birdseye, from AudioChart";
}
const LOADING = `Loading ${REG.city || REG.name}…`;   // (v1325, asked: "Downloading the bay" wasn't right for a city)
statusEl.textContent = LOADING;
// Armchair bays (v1044, requested): San Francisco and New York have no chart in AudioChart, so Bird's-eye there leaves
// out what leads to one: the route waypoints (your routes are Maine's), 🗺 Chart, and the link into the app (an
// "About AudioChart" link to the sailors page instead).
const ARMCHAIR = !!REG.armchair || TED, PLACES = REG.campus ? 'Places' : 'Towns';
if (REG.campus) { document.body.classList.add('campus'); const w = document.getElementById('whole'), t = document.getElementById('townsect'); if (w) w.textContent = '⤢ Whole campus'; if (t) t.textContent = 'On campus'; document.getElementById('towns-toggle').textContent = 'Places ▾'; }   // (no ships, planes or trains: bay3d.html hides their buttons)
if (ARMCHAIR) {
  const wp = document.getElementById('wproute');
  for (const el of [wp?.previousElementSibling, wp, document.getElementById('sailrow'), document.getElementById('sailnote')]) if (el) { el.hidden = true; el.style.display = 'none'; }
  const back = document.querySelector('.panel a.back'); if (back) { back.href = './sailors/'; back.textContent = 'About AudioChart'; if (TED) back.target = '_blank'; }   // (in Ted's Birdseye's frame: not over the view)
  // the tours (v1202, asked: a way to the tour page from Ted's Birdseye): the narrated videos, beside About AudioChart
  if (TED && back) { const t = document.createElement('a'); t.className = 'back tours'; t.href = new URL('../birdseye/tour.html', location.href).href; t.target = '_blank'; t.textContent = '🎬 Watch the tours'; t.title = 'Narrated videos of Ted\'s Birdseye: New York\'s buses, San Francisco Bay live'; back.before(t); back.before(document.createTextNode(' ')); }
  const help = document.getElementById('help');
  if (help) help.textContent = 'Drag to move · right-drag or Shift-drag to turn and tilt · ⤒ Level (or the T key) to look out at the horizon · scroll or pinch to zoom · click a place · ' + (REG.campus ? '' : '📡 Live for the ships there now; click one for her card · ') + 'Weather (N)';
}
try { if (/bay3d\.html$/.test(location.pathname)) localStorage.setItem(REGION3D_KEY, RID); } catch (_) {}
{
  const sw = document.getElementById('bayswitch'), offered = TED ? Object.keys(REGIONS3D) : regions3dOffered(RID);
  if (sw && offered.length > 1) {
    for (const id of offered) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = REGIONS3D[id].short; b.title = id === RID ? `Showing ${REGIONS3D[id].name}` : `Go to ${REGIONS3D[id].name}`;
      b.classList.toggle('on', id === RID); b.setAttribute('aria-pressed', String(id === RID));
      b.addEventListener('click', () => {
        if (id === RID) return;
        try { localStorage.setItem(REGION3D_KEY, id); } catch (_) {}
        const q = new URLSearchParams();
        for (const k of ['embed', 'empty', 'route', 'boat', 'ais', 'app']) if (params.has(k)) q.set(k, params.get(k));
        q.set('region', id);
        location.replace(`${location.pathname}?${q}`);
      });
      sw.appendChild(b);
    }
    if (params.get('embed')) document.body.appendChild(sw);   // (out of the panel, which the chart hides)
    sw.hidden = false;
  }
}

async function getJSON(url) { const r = await fetch(url); if (!r.ok) throw new Error(`Could not load ${url}`); return r.json(); }

async function main() {
// ── Renderer, scene, light ──
const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.62;   // (v1168: a little brighter, 0.55 before)
const sceneEl = document.getElementById('scene');
// How finely the scene is drawn (v1350, reported: "It's not very crisp, and it's like I'm looking through a screen door"): it
// was never more than 1.25 dots a CSS pixel (v844), half what a Retina screen has with the page zoomed in. Now the screen's own,
// up to 2.5 and 8 million dots in all. Where that makes the picture jerk, half as many dots, then a quarter; if fewer don't
// help (it's the processor that's busy, not the graphics), back it goes. Phones and tablets stay at 1.25, for their batteries.
const crisp = { k: 0, dpr: 0, w: 0, h: 0, gaps: [], last: 0, slow: 0, tried: null, wait: 0, since: 0, touch: matchMedia('(pointer: coarse)').matches };
const crispAt = k => { const top = Math.min(crisp.touch ? 1.25 : 2.5, devicePixelRatio, Math.max(1, Math.sqrt(8e6 / Math.max(1, sceneEl.clientWidth * sceneEl.clientHeight)))); return Math.max(Math.min(1.25, top), top / Math.SQRT2 ** k); };
function setCrisp(k = crisp.k) { crisp.k = k; crisp.dpr = devicePixelRatio; crisp.gaps.length = 0; const r = crispAt(k); if (Math.abs(renderer.getPixelRatio() - r) > 0.01) renderer.setPixelRatio(r); }
function stepCrisp(moving) {   // (each frame, just before it's drawn; judged only on frames drawn at full rate)
  const C = crisp, now = performance.now(), gap = now - C.last; C.last = now;
  if (devicePixelRatio !== C.dpr) setCrisp();   // (zoomed, or moved to another screen)
  if (!moving || gap > 250) return;
  C.gaps.push(gap); if (C.gaps.length < 90) return;
  const m = C.gaps.sort((a, b) => a - b)[45]; C.gaps.length = 0;
  if (C.tried) { const T = C.tried; C.tried = null; C.slow = 0; if (m > T.m * 0.85) { C.wait = now + 300000; setCrisp(T.k); } return; }
  if (m > 30) { if (now > C.wait && crispAt(C.k + 1) < crispAt(C.k) - 0.01 && ++C.slow >= 2) { C.tried = { k: C.k, m }; C.since = now; setCrisp(C.k + 1); } }
  else { C.slow = 0; if (C.k && m < 18 && now - C.since > 180000) { C.since = now; setCrisp(C.k - 1); } }   // (quick again: finer, three minutes on)
}
window.__crisp = crisp;   // (testing)
sceneEl.appendChild(renderer.domElement);
const ANISO = renderer.capabilities.getMaxAnisotropy();
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 2, 1, 400000);
const HAZE = new THREE.Color(0xb2cbe0), WARM_HAZE = new THREE.Color(1.1, 1.0, 0.86);
scene.fog = new THREE.FogExp2(HAZE, 0.000075);
const sun = SUN;
const hemi = new THREE.HemisphereLight(0xe4ecf2, 0x4a5644, 1.7); scene.add(hemi);
const dl = new THREE.DirectionalLight(0xfff3e0, 2.1); dl.position.copy(sun).multiplyScalar(1000); scene.add(dl);
const PLAIN = new THREE.MeshLambertMaterial({ color: 0x66735c });
// Empty Bay's seabed: below sea level the photo gives way to a colour for the depth (wet mud and weed at the
// tide line, sand, grey-green silt, slate, dark in the deep holes), darkened along every 10 m contour.
const EXAG_U = { value: EXAG };
const WATER_MIN = -110;   // Empty Bay's water level, m: at this it's empty (the bay's deepest is about −104)
const WATER_MAX = 2;      // a little over sea level: about high water
// The slider (0-1000) is finer near the surface, where the shoals and ledges cover and uncover: the level is
// WATER_MAX less (WATER_MAX - WATER_MIN)(1 - s/1000)². Fill and Drain move the slider evenly, so the sea runs
// up the deep holes fast and slows as it spreads over the flats.
const levelAt = sv => WATER_MAX - (WATER_MAX - WATER_MIN) * (1 - sv / 1000) ** 2;
const sliderAt = lvl => 1000 * (1 - Math.sqrt(clampNum((WATER_MAX - lvl) / (WATER_MAX - WATER_MIN), 0, 1)));
let waterLevel = WATER_MIN, waterFill = 0, waterUI = () => {};   // waterFill: +1 filling, −1 draining
function stepWater(dt) {
  if (!waterFill) return;
  const top = sliderAt(0), sv = clampNum(sliderAt(waterLevel) + waterFill * top / 15 * dt, 0, top);   // empty to sea level in about 15 s
  waterLevel = levelAt(sv);
  if (sv <= 0 || sv >= top) { waterLevel = sv <= 0 ? WATER_MIN : 0; waterFill = 0; }
  waterUI();
}
// A detail tile's mesh runs a cell or two past its photo, into the next tile; there the photo's edge row was smeared
// across, level with the next tile's own and flickering against it: streaks across a lake (v1097, Echo Lake). So a
// tile draws only where its photo is, and the next tile (or the overview, till it comes) shows the rest.
// (v1255, Camden round 6) a sharper photo where you're looking, close up: a tile's photo is 4000 px over ~5.5 km, about
// 1.4 m a pixel and blocky with JPEG, the ground a blur from the drone (Mount Battie's summit, round the steeple). Under
// 1 km, the view's centre gets its own photo, a box two or three times the view's distance across, at the photo
// service's best (NAIP, 0.6 m), laid over every tile's ground in its shader and faded out at the box's edges. Fetched
// again once the view settles somewhere else; one at a time.
const DET = DETAIL;   // (v1262: the close-up photo layer lives in terrain3d.js, shared with the helm)
function updateDetail() {
  if (EMPTY) return;
  // (v1263, at street level too: the ground round you was the coarse overview's smear) standing, the box is round
  // where you are and a little ahead of you, 450 m across: the photo's best, 15 cm where Maine has flown
  const T = touring() ? bird.F : null;   // (v1391: on the drone's high tour, round the place it's looking at, not under the drone: one photo to a place)
  const at = T ? { x: T.lookX, z: T.lookZ } : ground && eye ? { x: wx(eye.lon) + Math.sin(eye.az * DEG) * 80, z: wz(eye.lat) - Math.cos(eye.az * DEG) * 80 } : null;
  const want = at || view.dist < 1000;
  if (!want) { if (DET.on.value) DET.on.value = 0; DET.key = ''; return; }
  const cx = at ? at.x : view.x, cz = at ? at.z : view.z;
  const S = T ? (T.y > 200 ? 1800 : 800) : at ? 450 : clamp(view.dist * 2.6, 450, 1800), k = `${Math.round(cx / (S * 0.25))},${Math.round(cz / (S * 0.25))},${Math.round(Math.log(S) / Math.log(1.5))}`;
  if (k !== DET.last) { DET.last = k; DET.still = performance.now(); return; }   // (wait for it to settle)
  if (k === DET.key || DET.busy || performance.now() - DET.still < 700) return;
  DET.busy = true; DET.key = k;
  const lon = cx / MX + LON0, lat = LAT0 - cz / MY, hw = S / 2 / MX, hh = S / 2 / MY;
  finePhoto(lon - hw, lat - hh, lon + hw, lat + hh, Math.min(3200, Math.round(S / 0.15)), true).then(async ph => {   // (v1261: Maine's own 15 cm photos where they fly, else NAIP's 60 cm)
    if (ph.blob && DET.key === k) ph.tex = await photoTexture(ph, renderer, ANISO, -2e5);
    if (DET.key !== k) { ph.img?.close?.(); ph.tex?.dispose(); return; }
    showDetail(ph, ANISO); updateCredit();
  }).catch(err => { console.warn('[bay3d] detail photo', err?.name || err); DET.key = ''; }).finally(() => { DET.busy = false; });
}
// (v1340) and a park's trees keep the sun off it: how much gets down through them, from parktrees3d.js (off till it is in)
const SHADE = { uShade: { value: new THREE.DataTexture(new Uint8Array([255, 0, 0, 255]), 1, 1) }, uShadeRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uShadeOn: { value: 0 } }; SHADE.uShade.value.needsUpdate = true;
const POND = { uPond: { value: null }, uPondRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uPondOn: { value: 0 } };   // (its lakes: parkwater3d.js's, once it's in)
pondsP?.then(P => { if (P) Object.assign(POND, P[0].POND); });
function treeShade(mat, rock = false) {
  if (!REG.parkTrees) return mat;
  const was = mat.onBeforeCompile, key = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    was.call(mat, sh, r); Object.assign(sh.uniforms, SHADE, POND);
    sh.vertexShader = 'varying vec2 vShW;\nvarying float vShY;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vShW = (modelMatrix * vec4(transformed, 1.0)).xz; vShY = (modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = 'uniform sampler2D uPond;\nuniform vec4 uPondRect;\nuniform float uPondOn;\nvarying float vShY;\nuniform sampler2D uShade;\nuniform vec4 uShadeRect;\nuniform float uShadeOn;\nvarying vec2 vShW;\nfloat tsH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }\nfloat tsN(vec2 p) { p = mod(p, 4096.0); vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(tsH(i), tsH(i + vec2(1, 0)), f.x), mix(tsH(i + vec2(0, 1)), tsH(i + 1.0), f.x), f.y); }\n' + sh.fragmentShader.replace('#include <map_fragment>', `vec2 pond_ = vec2(-8.0, 0.0); if (uPondOn > 0.0) { vec2 pu = (vShW - uPondRect.xy) / uPondRect.zw; if (pu.x > 0.0 && pu.x < 1.0 && pu.y > 0.0 && pu.y < 1.0) pond_ = texture2D(uPond, pu).rg; if (pond_.r > 1.6 || pond_.r > 0.1 + 0.95 * tsN(vShW * 0.75) + 0.3 * tsN(vShW * 5.0)) { ${rock ? 'if (vShY < pond_.g + 0.35) ' : ''}discard; } }   // (a ragged edge, not the map's straight one)
  #include <map_fragment>\n  vec3 leafOn = diffuseColor.rgb;`).replace('#include <color_fragment>', `#include <color_fragment>
  if (uShadeOn > 0.0) { vec2 su = (vShW - uShadeRect.xy) / uShadeRect.zw; if (su.x > 0.0 && su.x < 1.0 && su.y > 0.0 && su.y < 1.0) {
    vec2 sh_ = texture2D(uShade, su).rg; float lit = sh_.r;
    // (the photo's own tree shadows, all but black: up to shaded grass, the shade being ours now)
    float dk = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(diffuseColor.rgb + vec3(0.030, 0.042, 0.018), diffuseColor.rgb, smoothstep(0.0, 0.05, dk));
    // (the close-up photo is early spring's, bare earth; the one under it is summer's: where that is green, grass, as light and
    // dark as the close-up has it; the close-up's paths, pale, stay)
    if (uDetOn > 0.0) { float lm = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)), gn = smoothstep(1.17, 1.42, leafOn.g / max(0.004, max(leafOn.r, leafOn.b))); gn = max(max(gn, 1.0 - smoothstep(0.015, 0.04, dot(leafOn, vec3(0.2126, 0.7152, 0.0722)))), 0.75 * smoothstep(0.5, 0.9, sh_.g)) * (1.0 - smoothstep(0.24, 0.38, lm));
      diffuseColor.rgb = mix(diffuseColor.rgb, (0.42 * lm + 0.078) * mix(vec3(0.80, 1.12, 0.34), vec3(0.95, 1.05, 0.45), tsN(vShW * 0.13)), gn); }
    // flecks of sun under the crowns, and close by, grass instead of the photo's blur (not on what the photo has grey or tan)
    float far_ = length(vViewPosition), gr = smoothstep(1.02, 1.25, diffuseColor.g / max(0.004, max(diffuseColor.r, diffuseColor.b)));
    float fl = tsN(vShW * 1.1) * 0.6 + tsN(vShW * 3.1 + 7.0) * 0.4; lit = clamp(lit + smoothstep(0.60, 0.72, fl) * 0.7 * (1.0 - lit) * step(0.3, sh_.g) * (1.0 - smoothstep(40.0, 120.0, far_)), 0.0, 1.0);
    float bl = tsN(vShW * 23.0) * 0.45 + tsN(vShW * vec2(61.0, 57.0)) * 0.55, nr = 1.0 - smoothstep(6.0, 45.0, far_); diffuseColor.rgb *= 1.0 + nr * mix(0.35, 1.1, gr) * (bl - 0.5) + (1.0 - smoothstep(30.0, 160.0, far_)) * 0.5 * (tsN(vShW * 0.7) * 0.5 + tsN(vShW * 4.3) * 0.5 - 0.5);
    diffuseColor.rgb *= mix(vec3(0.58, 0.62, 0.66), vec3(1.0), lit); } }
  if (pond_.r > -4.0 && uPondOn > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, ${rock ? 'diffuseColor.rgb * 0.45' : 'vec3(0.050, 0.047, 0.030)'}, (1.0 - smoothstep(0.35, 1.1, vShY - pond_.g)) * smoothstep(-2.0, 0.3, pond_.r) * 0.6);   // (the wet margin)`);
  };
  mat.customProgramCacheKey = () => key.call(mat) + '+shade' + (rock ? 'r' : '');
  return mat;
}
function ownPhoto(mat) {
  const was = mat.onBeforeCompile, key = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    was.call(mat, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'if (vMapUv.x < 0.0 || vMapUv.x > 1.0 || vMapUv.y < 0.0 || vMapUv.y > 1.0) discard;\n#include <map_fragment>');
  };
  mat.customProgramCacheKey = () => key.call(mat) + '+own';
  return mat;
}
// (v1168, asked: "do 5 next, the warmer picture") the aerial photos graded a little in the ground's own shader: a
// touch more colour, a little more contrast about mid-grey, and warmer (the USDA and USGS photos come out cool and
// flat under the tone mapping): free, no pass of its own
// (v1191) and a cliff's face (cliffDem's 'rock', 0 elsewhere) as weathered diabase: grey-brown, rusty in places, in
// columns a few metres across (a shade by its column, from where it stands in plan, so they run straight down the face)
function graded(mat) {
  mat.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute float rock;\nvarying float vRock;\nvarying vec2 vPlan;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRock = rock; vPlan = position.xz;');
    sh.fragmentShader = 'varying float vRock;\nvarying vec2 vPlan;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(l), c, 1.22);              // more colour
    c = (c - 0.16) * 1.18 + 0.16;           // more contrast, about a mid-grey (linear)
    c *= vec3(1.1, 1.01, 0.86);             // warmer
    if (vRock > 0.01) {
      vec2 col = floor(vPlan / 2.6); float n = fract(sin(dot(col, vec2(12.9898, 78.233))) * 43758.5453);
      float m = fract(sin(dot(floor(vPlan / 11.0), vec2(39.346, 11.135))) * 24634.6345);
      vec3 rk = mix(vec3(0.245, 0.225, 0.195), vec3(0.290, 0.200, 0.135), smoothstep(0.6, 0.95, m));   // grey-brown, here and there rusty
      rk *= 0.62 + 0.7 * n * n;
      c = mix(c, rk, clamp(vRock, 0.0, 1.0) * 0.9);
    }
    diffuseColor.rgb = max(c, vec3(0.0)); }`);
  };
  mat.customProgramCacheKey = () => 'graded';
  return mat;
}
// Central Park, its four corners: the ground tiles it shares with the streets round it are the city's outside it
const PARK_IN = () => { const [A, B, D] = [[-73.9819, 40.7681], [-73.9730, 40.7644], [-73.9583, 40.8003]].map(([lo, la]) => [wx(lo), wz(la)]), v = P => { const x = P[0] - A[0], z = P[1] - A[1], L = x * x + z * z; return `dot(vCityW.xz - vec2(${A[0].toFixed(1)}, ${A[1].toFixed(1)}), vec2(${(x / L).toExponential(6)}, ${(z / L).toExponential(6)}))`; };
  return `step(abs(${v(B)} - 0.5), 0.5) * step(abs(${v(D)} - 0.5), 0.5)`; };
// (v1396) a campus and nothing round it (regions3d.js campus): past its own grounds, a plain green. The white of the mask is the campus's (design/buildings/exeter_campus.py)
const CAMP = { uCamp: { value: new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1) }, uCampRect: { value: new THREE.Vector4(0, 0, 1, 1) } }; CAMP.uCamp.value.needsUpdate = true;
const campusP = REG.campus && !EMPTY ? getJSON(`./data/landmarks/${REG.campus}.json`) : null;
campusP?.then(async d => { const [w, s, e, n] = d.box, t = await new THREE.TextureLoader().loadAsync(`./data/landmarks/${REG.campus}-campus.png`); t.flipY = false; t.anisotropy = ANISO; CAMP.uCamp.value = t; CAMP.uCampRect.value.set(wx(w), wz(n), wx(e) - wx(w), wz(s) - wz(n)); }).catch(err => console.warn('[bay3d] campus ground', err));
function campusOnly(mat) {
  if (!REG.campus) return mat;
  const was = mat.onBeforeCompile, key = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    was.call(mat, sh, r); Object.assign(sh.uniforms, CAMP);
    sh.vertexShader = 'varying vec2 vCamp;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vCamp = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = 'uniform sampler2D uCamp;\nuniform vec4 uCampRect;\nvarying vec2 vCamp;\n' + sh.fragmentShader.replace('#include <alphamap_fragment>', `{ vec2 cu = (vCamp - uCampRect.xy) / uCampRect.zw; float k = cu.x > 0.0 && cu.x < 1.0 && cu.y > 0.0 && cu.y < 1.0 ? texture2D(uCamp, cu).r : 0.0;
    diffuseColor.rgb = mix(vec3(${new THREE.Color(0x66735c).toArray().map(v => v.toFixed(4)).join(', ')}), diffuseColor.rgb, k); }\n#include <alphamap_fragment>`);
  };
  mat.customProgramCacheKey = () => key.call(mat) + '+campus'; return mat;
}
const paved = mat => REG.paved || REG.cityGround ? cityShader(mat, '', !!REG.cityWalls) : mat;   // (after seabed: graded() starts the shader's changes afresh)
function seabed(mat) {
  if (!EMPTY) return graded(mat);
  mat.onBeforeCompile = sh => {
    sh.uniforms.uExag = EXAG_U;
    sh.vertexShader = 'varying float vElevY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vElevY = position.y;');
    sh.fragmentShader = `uniform float uExag;
varying float vElevY;
vec3 seabedColour(float d) {
  vec3 c = mix(vec3(0.36, 0.29, 0.17), vec3(0.82, 0.74, 0.55), smoothstep(0.5, 4.0, d));   // weed and mud to sand
  c = mix(c, vec3(0.60, 0.63, 0.50), smoothstep(6.0, 18.0, d));                              // olive silt
  c = mix(c, vec3(0.42, 0.50, 0.58), smoothstep(18.0, 40.0, d));                             // blue-grey mud
  c = mix(c, vec3(0.20, 0.25, 0.38), smoothstep(40.0, 95.0, d));                             // the deep holes
  return pow(c, vec3(2.2)) * 1.15;
}
` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  if (vElevY < 0.0) {
    float d = -vElevY / uExag;
    diffuseColor.rgb = seabedColour(d);
    float fw = max(fwidth(d / 10.0), 1e-4), line = abs(fract(d / 10.0 + 0.5) - 0.5) / fw;
    diffuseColor.rgb *= mix(0.62, 1.0, smoothstep(0.6, 1.6, line));
  }`);
  };
  mat.customProgramCacheKey = () => 'seabed';
  return mat;
}
seabed(PLAIN);

// ── Camera: a target point on the water, a distance from it, a heading and a tilt ──
// az = the direction you are looking (0 = north); tilt = 0 straight down, up to ~80° near the horizon.
const view = { x: wx(WHOLE.lon), z: wz(WHOLE.lat), dist: WHOLE.dist, az: WHOLE.az, tilt: WHOLE.tilt };
// Level (v1129, requested: "a tip feature, so I can view horizontally … see aircraft … more from the side"): tipped,
// the view may go down to the horizon at any distance, the eye kept clear of the hills and aimed a little up, so the
// sky (and the planes in it) fills the upper part of the frame
let tipped = false;
const TIP = 87 * DEG;
const maxTilt = d => tipped ? 88 * DEG : DEG * (d > 40000 ? 55 : d < 2000 ? 80 : 80 - 25 * Math.log(d / 2000) / Math.log(20));
function clampView() {
  view.dist = clamp(view.dist, fly?.on() ? 40 : MIN_DIST, MAX_DIST);   // (closer in on the helipad, for the take-off: v1049)
  view.tilt = clamp(view.tilt, 0.05, maxTilt(view.dist));   // never quite straight down, so 'up' stays defined
  view.x = clamp(view.x, wx(BAY[0]), wx(BAY[2])); view.z = clamp(view.z, wz(BAY[3]), wz(BAY[1]));
}
// (v1156, reported following an NYC Ferry up the East River: "This ferry is driving right through Manhattan": the follow
// camera, behind her, stood inside a tower ashore, its wall filling the view) a camera inside a building rises over its
// roof (roofCheck: roofAt, below, once the towns' roofs are known)
let roofCheck = null, sightCheck = null, heroDrift = false, heroT = 0;
function placeCamera() {
  const h = view.dist * Math.sin(view.tilt), fx = Math.sin(view.az), fz = -Math.cos(view.az);
  camera.position.set(view.x - fx * h, view.dist * Math.cos(view.tilt), view.z - fz * h);
  const lift = tipped ? Math.max(0, view.tilt - 75 * DEG) / (13 * DEG) * view.dist * 0.12 : 0;   // (level: aim up, more sky)
  if (tipped) { const gy = heightAt(lonOf(camera.position.x), latOf(camera.position.z)); if (camera.position.y < gy + 25) camera.position.y = gy + 25; }
  { const rf = roofCheck?.(camera.position.x, camera.position.z) ?? -Infinity; if (rf > camera.position.y - 4) camera.position.y = rf + 8; }
  sightCheck?.();   // (and, following a vessel, high enough to see her over the towers between)
  camera.lookAt(view.x, lift, view.z);
  camera.near = clamp(view.dist * 0.002, 0.5, 50); camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), seaPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitV = new THREE.Vector3();
function groundAt(clientX, clientY) {   // where a screen point meets sea level, or null above the horizon
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set((clientX - r.left) / r.width * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (ray.ray.direction.y > -0.01) return null;
  return ray.ray.intersectPlane(seaPlane, hitV) ? [hitV.x, hitV.z] : null;
}

// ── Flying: target, heading and tilt ease over; the distance rises in between when the hop is long ──
let anim = null, fly = null, picking = null, pickAt = null;   // (picking: a Flyover take-off or landing spot, by a tap: v1049)   // (fly: a flyover under way, flyover.js; below)
// riding a vessel (v919 Bowdoin's crow's nest; v937 any vessel underway, at her helm or by drone), below
const nest = { on: false, v: null, mode: 'nest', yaw: 0, pitch: -3, zoom: 1, prev: null, drag: null };
const zoomRange = () => ORBITS(nest.mode) ? [0.2, 5] : [1, 7];   // the drone closes in or stands off; the glasses magnify
function flyTo(to, dur = 2600) {
  const from = { ...view };
  let daz = ((to.az ?? from.az) - from.az) % (2 * Math.PI); if (daz > Math.PI) daz -= 2 * Math.PI; if (daz < -Math.PI) daz += 2 * Math.PI;
  const hop = Math.hypot(to.x - from.x, to.z - from.z);
  const peak = Math.max(from.dist, to.dist, hop * 0.9);
  anim = { t0: performance.now(), dur, from, to: { ...to, az: from.az + daz, tilt: to.tilt ?? from.tilt },
    bump: Math.max(0, Math.log(peak) - Math.max(Math.log(from.dist), Math.log(to.dist))) };
}
function stepAnim(now) {
  if (!anim) return;
  if (follow) { anim.to.x = follow.x; anim.to.z = follow.z; }   // she keeps sailing while we fly there
  const u = clamp((now - anim.t0) / anim.dur, 0, 1), e = u * u * (3 - 2 * u), { from, to } = anim;
  view.x = from.x + (to.x - from.x) * e; view.z = from.z + (to.z - from.z) * e;
  view.az = from.az + (to.az - from.az) * e; view.tilt = from.tilt + (to.tilt - from.tilt) * e;
  view.dist = Math.exp(Math.log(from.dist) + (Math.log(to.dist) - Math.log(from.dist)) * e + anim.bump * Math.sin(Math.PI * u));
  if (u >= 1) anim = null;
}

// ── Pointer and wheel: drag to move, right/Shift-drag to turn and tilt, wheel/pinch to zoom ──
const pointers = new Map();
let drag = null;
// (v1210) standing at street level where you are (the blue pillar tapped): { prev view, drag } while on; see meDot
let ground = null;
// (v1211, asked: "At street level, let me walk forward with the arrow keys") the arrow keys held down while standing there
const walkKeys = new Set();
// (v1213, asked: "drive around in drone view. Arrows should control forward, turn left, turn right, turn 180. Also, there
// should be a speed control") the speeds at street level, walking or by drone, picked with − / + in its bar (or - and +)
const GROUND_SPEEDS = [1.6, 3.5, 7, 13.4, 27];   // m/s: walking, jogging, a bike, 30 mph, 60 mph
const mph = ms => Math.round(ms * 2.237);
// by drone, ← or → turns at the next corner ahead on your street (the way a driver means it), there and then if you're at
// one or there's none ahead; ↓ turns you round where you are
function droneTurn(delta) {
  if (!ground || !eye) return;
  ground.pending = null;
  if (delta !== 180) {
    const x = wx(eye.lon), z = wz(eye.lat), hx = Math.sin(eye.az * DEG), hz = -Math.cos(eye.az * DEG), on = streetOf(x, z, eye.az);
    let best = null, bd = 600;
    if (on) for (const t of townList) if (t.junctions) for (const j of t.junctions) {
      if (!j.names.has(on)) continue;
      const ahead = (j.x - x) * hx + (j.z - z) * hz, side = Math.abs((j.x - x) * hz - (j.z - z) * hx);
      if (ahead > 10 && ahead < bd && side < 25) { bd = ahead; best = j; }
    }
    if (best) { const other = [...best.names].find(n => n !== on); ground.pending = { delta, j: best, name: other ? shortSt(other) : '' }; ground.sync?.(); return; }
  }
  ground.turnTo = ((ground.turnTo ?? eye.az) + delta + 360) % 360; ground.sync?.();
}
// ── The drone you fly yourself (v1330, asked: "Let's setup a drone icon next to little man icon that we can drag onto the
// map, and fly around, like over the river at various heights"): ground.mode 'fly'. You look out from her own camera, over
// land or water: ↑↓ ahead and back the way she's pointed, ←→ turn, W and S (or Page Up and Down, or the ▲▼ buttons held)
// up and down, 2 to 600 m, drag to look round and down. ground.flyH: her height over the ground or the water under her;
// kept 2 m clear of the roofs. ground.v: her speed, picked up and lost gently.
const FLY_SPEEDS = [5, 13.4, 27, 60, 120], FLY_MIN = 2, FLY_MAX = 600;
const flyKey = k => ({ w: 'Up', W: 'Up', PageUp: 'Up', s: 'Down', S: 'Down', PageDown: 'Down' })[k] || null;
function stepFly(dt) {
  const G = ground, has = k => walkKeys.has(k) ? 1 : 0, ease = Math.min(1, dt * 3), top = FLY_SPEEDS[G.speed.fly] * (walkKeys.shiftHeld ? 2 : 1);
  const V = G.v ||= { go: 0, up: 0, turn: 0 };
  if (G.out) {   // (v1341) gliding out of a capsule of the London Eye, clear of the wheel, before she's yours
    const O = G.out; O.t = Math.min(1, O.t + dt / 2); const k = O.t * O.t * (3 - 2 * O.t);
    eye.lon = lonOf(O.x + O.dx * k); eye.lat = latOf(O.z + O.dz * k); G.flyY = O.y; G.flyH = O.y - Math.max(0, heightAt(eye.lon, eye.lat) || 0);
    if (O.t >= 1) { G.out = null; if (O.river) followRiver(); } return;
  }
  if (G.river) { stepRiver(dt); return; }
  V.go += ((has('ArrowUp') - has('ArrowDown')) * top - V.go) * ease; V.turn += ((has('ArrowRight') - has('ArrowLeft')) * 60 - V.turn) * Math.min(1, dt * 6);
  V.up += ((has('Up') - has('Down')) * clamp(G.flyH * 0.6, 3, 90) - V.up) * Math.min(1, dt * 5);   // (finer near the water)
  if (Math.abs(V.go) < 0.05) V.go = 0; if (Math.abs(V.turn) < 0.1) V.turn = 0; if (Math.abs(V.up) < 0.03) V.up = 0;
  eye.az = (eye.az + V.turn * dt + 360) % 360;
  const surf = (x, z) => Math.max(0, heightAt(lonOf(x), latOf(z)) || 0), x = wx(eye.lon), z = wz(eye.lat), g0 = surf(x, z), a = eye.az * DEG;
  let nx = x + Math.sin(a) * V.go * dt, nz = z - Math.cos(a) * V.go * dt;
  if (!(G.inRegion?.(lonOf(nx), latOf(nz)) ?? true)) { nx = x; nz = z; V.go = 0; }
  let y = clamp((G.flyY ??= g0 + G.flyH) + V.up * dt, surf(nx, nz) + FLY_MIN, surf(nx, nz) + FLY_MAX);
  const roof = roofAt(nx, nz);
  if (inBuilding(nx, nz) && y < roof + 2) { if (y > roof - 6 || inBuilding(x, z)) y = roof + 2; else { nx = x; nz = z; V.go = 0; y = Math.max(y, g0 + FLY_MIN); } }   // (over a roof just ahead of her; stopped by a wall)
  eye.lon = lonOf(nx); eye.lat = latOf(nz); G.flyY = y; G.flyH = y - surf(nx, nz);
  if (performance.now() - (G.synced || 0) > 250) { G.synced = performance.now(); G.sync?.(); }
}
// ── Following the river (v1341, asked: "a helicopter to fly along the river. Or a drone. The point is, it should be easy to
// stay on the river") ── the drone flies the Thames's course by herself (data/rivers/, OpenStreetMap's line, Kew to Erith),
// round its bends and up over its bridges; you choose the speed, the height, where to look, and which bank to keep to. ↓ turns
// her round. ground.river: { s: metres along it, v: her speed along it, dir, side: metres to her right of its middle, y: the height
// you've asked for, az: her heading, ex, ez: what's left of the way in to it }
let course = null;
const makeCourse = (J, open) => ({ name: J.name, reaches: J.reaches, open, side: J.side, step: J.step, bridges: J.bridges, ground: J.ground, clear: J.clear, P: J.pts.map(([lon, lat]) => [wx(lon), wz(lat)]), len: (J.pts.length - 1) * J.step });
// (v1347) San Francisco's isn't a river's (`course: true`): the helicopter's alone, over open water, and no more than `side` to
// either side of it, clear of the bridges' towers
if ((REG.river || REG.course) && !EMPTY) fetch(`./data/rivers/${RID}.json`).then(r => r.ok ? r.json() : null).then(J => { if (J) { course = makeCourse(J, !REG.river); birdInit(); } }).catch(err => console.warn('[bay3d] river', err));
const courseAt = (s, C = course) => { const i = clamp(s / C.step, 0, C.P.length - 1.001), k = Math.floor(i), f = i - k, a = C.P[k], b = C.P[k + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
const courseAz = (s, dir, C = course) => { const a = courseAt(s - 45 * dir, C), b = courseAt(s + 45 * dir, C); return (Math.atan2(b[0] - a[0], -(b[1] - a[1])) / DEG + 360) % 360; };
const turnTo = (a, b) => ((b - a + 540) % 360) - 180;   // (from bearing a to b, the short way)
function courseNear(x, z, C = course) { let best = 0, bd = Infinity; if (C) C.P.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; best = i; } }); return { s: best * (C?.step || 0), d: bd }; }
function followRiver() {
  const G = ground; if (!course || course.open || !G || G.mode !== 'fly' || !eye) return false;
  const x = wx(eye.lon), z = wz(eye.lat), s = clamp(courseNear(x, z).s, 60, course.len - 60), p = courseAt(s), dir = Math.abs(turnTo(eye.az, courseAz(s, 1))) <= 90 ? 1 : -1;
  G.v ||= { go: 0, up: 0, turn: 0 }; G.out = null; walkKeys.clear();
  G.river = { s, dir, v: 0, side: 0, az: eye.az, y: G.flyY ?? G.flyH, ex: x - p[0], ez: z - p[1], down: false }; G.sync?.(); return true;
}
function stepRiver(dt) {
  const G = ground, R = G.river, V = G.v, has = k => walkKeys.has(k) ? 1 : 0, top = FLY_SPEEDS[G.speed.fly] * (walkKeys.shiftHeld || has('ArrowUp') ? 2 : 1);
  if (has('ArrowDown') && !R.down) { R.dir = -R.dir; R.side = -R.side; } R.down = !!has('ArrowDown');
  if (R.s <= 60) R.dir = 1; else if (R.s >= course.len - 60) R.dir = -1;   // (the end of it: about)
  R.v += (R.dir * top - R.v) * Math.min(1, dt * 1.2); R.s = clamp(R.s + R.v * dt, 50, course.len - 50); V.go = Math.abs(R.v);
  const h = turnTo(R.az, courseAz(R.s, R.dir)), st = clamp(h * Math.min(1, dt * 1.8), -75 * dt, 75 * dt);
  R.az = (R.az + st + 360) % 360; eye.az = (eye.az + st + 360) % 360; V.turn += (clamp(st / Math.max(dt, 0.001), -60, 60) - V.turn) * Math.min(1, dt * 4);   // (you go round with her, still looking to the side you'd turned to)
  // to one bank or the other, as far as there's 25 m of water beyond her
  const [cx, cz] = courseAt(R.s), a = courseAz(R.s, R.dir) * DEG, rx = Math.cos(a), rz = Math.sin(a), wet = o => { const q = o + Math.sign(o) * 25; return isWater(cx + rx * q, cz + rz * q); };
  const want = R.side + (has('ArrowRight') - has('ArrowLeft')) * clamp(V.go, 12, 40) * dt; if (Math.abs(want) < Math.abs(R.side) || wet(want)) R.side = want;
  if (R.side && !wet(R.side)) R.side -= Math.sign(R.side) * Math.min(Math.abs(R.side), Math.max(20, V.go) * dt);
  const k = Math.exp(-dt / 1.6); R.ex *= k; R.ez *= k;
  const x = cx + rx * R.side + R.ex, z = cz + rz * R.side + R.ez;
  V.up += ((has('Up') - has('Down')) * clamp(R.y * 0.6, 3, 90) - V.up) * Math.min(1, dt * 5); R.y = clamp(R.y + V.up * dt, FLY_MIN, FLY_MAX);
  let floor = 0; for (const [at, c] of course.bridges) { const d = Math.abs(R.s - at); if (d < 260) { const u = clamp((260 - d) / 200, 0, 1); floor = Math.max(floor, c * u * u * (3 - 2 * u)); } }   // (up over a bridge, and down again)
  eye.lon = lonOf(x); eye.lat = latOf(z); G.flyY = Math.max(R.y, floor); G.flyH = G.flyY - Math.max(0, heightAt(eye.lon, eye.lat) || 0);
  if (performance.now() - (G.synced || 0) > 250) { G.synced = performance.now(); G.sync?.(); }
}
const reachAt = (s, C = course) => C.reaches?.filter(q => s >= q[0]).pop()?.[1];   // (v1349) which river, where her course takes in more than one: New York's
const nextBridge = R => { let b = null; for (const q of course.bridges) if ((q[0] - R.s) * R.dir > 0 && (!b || Math.abs(q[0] - R.s) < Math.abs(b[0] - R.s))) b = q; return b; };
// ── The Birdseye helicopter (v1345, asked: "Add a helicopter I can see flying along the river. And of course, the ability to sit
// in the passenger seat") ── birdheli3d.js: up and down the course all the time. A tap on her, or 🚁 Tours, and you fly
// alongside; the little man dropped on her sits you beside the pilot. eye.heli { seat, far }; tours: tours3d.js.
// (v1354, asked: "Can we have 2 or 3 helicopters simultaneously, so we can visually choose which one to hitch a ride on?") birds: all of
// them, each flying one tour to and fro in her own colour; bird: the one you're with, or were last.
const BIRD_COLS = [['Red', 0xc8202a], ['Blue', 0x1f5fb5], ['Yellow', 0xe5a812], ['Green', 0x2c8f45]];
let birds = [];   // (b.C: the course she flies, b.lo, b.hi: how much of it)
let bird = null, birdTour = null, TOUR_LIST = null, birdSay = null; const HSPD = [13.4, 27, 40, 54, 67];
async function birdInit() {
  try {
    const [m, T] = await Promise.all([import('./birdheli3d.js'), import('./tours3d.js')]), L = T.TOURS[RID]; if (!L) return;
    while (!window.__bay3d) await new Promise(r => setTimeout(r, 200));   // (the river's line can come in before the rest of this page has run)
    const s = ([lon, lat], C = course) => courseNear(wx(lon), wz(lat), C).s, sightsOn = (list, C) => list.map(([name, lon, lat, say, at]) => ({ name, say, x: wx(lon), z: wz(lat), s: s(at || [lon, lat], C) }));
    course.sights = sightsOn(L.sights, course); [course.lo, course.hi] = L.range.map(q => s(q)).sort((a, b) => a - b);
    const over = {};   // (v1355) courses of their own, over the land: { sights, … } by name, their lines in data/rivers/<name>.json (or over other water, with no `ground`: New York's harbor, v1359)
    for (const [id, q] of Object.entries(L.courses || {})) { try { const C = over[id] = makeCourse(await (await fetch(`./data/rivers/${id}.json`)).json(), true); C.land = !!C.ground; C.sights = sightsOn(q.sights, C); C.lo = 60; C.hi = C.len - 60; } catch (err) { console.warn('[bay3d] course', id, err); } }
    TOUR_LIST = L.tours.filter(q => !q.course || over[q.course]).map(q => { const C = over[q.course] || course; return { ...q, C, s0: s(q.from, C), s1: s(q.to, C) }; });
    const make = (C, at, colour) => { const b = m.makeBirdHeli({ scene, course: C, at: d => courseAt(d, C), turn: turnTo, isWater: C.land ? () => true : isWater, start: s(at, C), lo: C.lo, hi: C.hi, colour }); b.C = C; b.lit(env.lightsK); return b; };
    if (!L.fleet) { const b = make(course, L.start); b.T = null; b.label = '🚁 Birdseye helicopter'; birds = [b]; }
    else birds = L.fleet.filter(([id]) => TOUR_LIST.some(q => q.id === id)).map(([id, at, way], i) => {
      const T = TOUR_LIST.find(q => q.id === id), [col, colour] = BIRD_COLS[i], b = make(T.C, at, colour);
      b.T = T; b.col = col; b.y0 = T.y + (T.C.land ? 0 : 12 * i); b.label = `🚁 ${col} · ${T.name}`; b.go(s(at, T.C), way * Math.sign(T.s1 - T.s0), b.y0, 1); return b;
    });
    setBird(birds[0]); lblTick = 0;
    if (REG.patrol) { const b = await (await import('./patrol3d.js')).makePatrol({ region: RID, scene, wx, wz, heightAt, at: courseAt, turn: turnTo }); b.lit(env.lightsK); birds.push(b); lblTick = 0; }   // (v1369) the Quality Patrol, after the rest: she gives way to them
  } catch (err) { console.warn('[bay3d] helicopter', err); }
}
// the Quality Patrol's drone (drone3d.js), where a region has one (REG.drone): another of the birds, with no need of a course or tours
let droneWanted = null;   // (picked in Tours before it was in: it waits for the close-up ground, which the whole bay's view never loads)
const droneBird = () => birds.find(b => b.drone && !b.pigeon && !b.tour && !b.truck && !b.runner);
function rideDrone(how) {   // new: from the newest place; eye: by its camera; behind
  const b = droneBird(); if (!b) { droneWanted = how; if (ground) window.__meDot?.up(); anim = null; heroDrift = false; Object.assign(view, { x: wx(REG.drone[0]), z: wz(REG.drone[1]), dist: 450, tilt: 58 * DEG }); clampView(); placeCamera(); return; }
  if (rideBird(b, how === 'eye') && how === 'new' && b.patrol.fresh) { b.patrol.jump(b.patrol.fresh); eye.az = b.F.az; }
}
// (v1390, asked: "a tour with the drone much higher up, to get more overall perspective of the city ... then dip down into specific areas of
// interest") the same drone on a second way, high round the city and down to its best places: fetched when it's first picked, and in the sky
// only while you're with it (the round's then out of it: there's one drone)
let highDrone = null;
async function rideHigh(how) {
  highDrone ??= import('./drone3d.js').then(m => m.makeDrone({ region: RID, which: '-high', scene, wx, wz, heightAt, turn: turnTo })).then(b => { b.lit(env.lightsK); birds.push(b); return b; });
  let b; try { b = await highDrone; } catch (err) { highDrone = null; console.warn('[bay3d] high tour', err); return; }
  b.F.speed = 1; b.go(0, 1); b.patrol.step(); if (!rideBird(b, how !== 'behind')) return; eye.az = b.F.lookAz; eye.pitch = b.F.lookPitch; ground.sync?.();
}
const touring = () => birdOn() && !!bird.tour;
const droneActs = fresh => [...(fresh ? [['🆕 Newest places', fresh.name ? `Start at ${fresh.name}` : 'Start at the newest', () => rideDrone('new')]] : []), ['📷 Its camera', 'See what it sees', () => rideDrone('eye')], ['👁 Behind it', 'Follow just behind', () => rideDrone('behind')]];
if (REG.drone && !EMPTY) (async () => {
  const m = await import('./drone3d.js'); while (!window.__bay3d) await new Promise(r => setTimeout(r, 200));
  const lon = REG.drone[0], lat = REG.drone[1]; for (let i = 0; i < 240 && !tiles.some(T => T.state === 'ready' && lon >= T.w && lon < T.e && lat >= T.s && lat < T.n); i++) await new Promise(r => setTimeout(r, 500));   // (its heights are over the drawn ground: once that's in)
  const b = await m.makeDrone({ region: RID, scene, wx, wz, heightAt, turn: turnTo }); b.lit(env.lightsK); birds.push(b); if (!bird) setBird(b); lblTick = 0; if (droneWanted) { const how = droneWanted; droneWanted = null; if (!ground) rideDrone(how); }
})().catch(err => console.warn('[bay3d] drone', err));
// (2026-12-30, asked: "an approach video coming from the kittery side of the memorial bridge, I need a road-based Quality Patrol vehicle") its truck,
// round a loop of real streets and the bridge between them (patroltruck3d.js), where a region has one (REG.drive): in once the bridge and the
// close-up ground are; picked in Tours before then, it waits for them
let truckWanted = null; const truckBird = () => birds.find(b => b.truck);
function roadY(x, z) {   // the street as it's drawn there (streets3d.js); the ground, where there's none yet
  const lon = lonOf(x), lat = latOf(z), M = 0.0002; for (const t of townList) if (t.winter?.group && lon >= t.bbox[0] - M && lon < t.bbox[2] + M && lat >= t.bbox[1] - M && lat < t.bbox[3] + M) return t.winter.yAt(x, z, 0.3);
  return Math.max(0, heightAt(lon, lat) || 0) + 0.3;
}
function rideTruck(how) {   // from the start, in Kittery: at the wheel, or behind it
  const b = truckBird(); if (!b) { truckWanted = how; if (ground) window.__meDot?.up(); anim = null; heroDrift = false; Object.assign(view, { x: wx(REG.drive.at[0]), z: wz(REG.drive.at[1]), dist: 450, tilt: 58 * DEG }); clampView(); placeCamera(); return; }
  b.F.speed = 1; b.go(0); b.patrol.step(); if (rideBird(b, how === 'seat')) { eye.az = b.F.az; ground.sync?.(); }
}
if (REG.drive && !EMPTY) (async () => {
  const m = await import('./patroltruck3d.js'); while (!window.__bay3d) await new Promise(r => setTimeout(r, 200));
  const [lon, lat] = REG.drive.at; for (let i = 0; i < 240 && !(bridges && tiles.some(T => T.state === 'ready' && lon >= T.w && lon < T.e && lat >= T.s && lat < T.n)); i++) await new Promise(r => setTimeout(r, 500));
  const b = await m.makeTruck({ region: RID, scene, wx, wz, roadY, deck: name => bridges?.deckOf(name), turn: turnTo, eye: camera.position }); b.lit(env.lightsK); birds.push(b); if (!bird) setBird(b); lblTick = 0; if (truckWanted) { const how = truckWanted; truckWanted = null; if (!ground) rideTruck(how); }
})().catch(err => console.warn('[bay3d] truck', err));
// (2026-12-30, asked: "can we have a jogger with a Quality Patrol jersey?") and its jogger, round downtown on the sidewalks (patroljogger3d.js, REG.jog)
let jogWanted = null; const jogBird = () => birds.find(b => b.runner);
function rideJogger(how) {   // as his eyes see it, or just behind him; wherever he's got to
  const b = jogBird(); if (!b) { jogWanted = how; if (ground) window.__meDot?.up(); anim = null; heroDrift = false; Object.assign(view, { x: wx(REG.jog.at[0]), z: wz(REG.jog.at[1]), dist: 450, tilt: 58 * DEG }); clampView(); placeCamera(); return; }
  b.F.speed = 1; rideBird(b, how === 'seat');
}
if (REG.jog && !EMPTY) (async () => {
  const m = await import('./patroljogger3d.js'); while (!window.__bay3d) await new Promise(r => setTimeout(r, 200));
  const [lon, lat] = REG.jog.at; for (let i = 0; i < 240 && !tiles.some(T => T.state === 'ready' && lon >= T.w && lon < T.e && lat >= T.s && lat < T.n); i++) await new Promise(r => setTimeout(r, 500));
  const b = await m.makeJogger({ region: RID, scene, wx, wz, roadY, turn: turnTo, eye: camera.position, traffic: (...a) => !!truckBird()?.coming(...a) }); b.lit(env.lightsK); birds.push(b); (function meet() { const t = truckBird(); if (t) t.walker = b.F; else if (REG.drive) setTimeout(meet, 3000); })(); if (!bird) setBird(b); lblTick = 0; if (jogWanted) { const how = jogWanted; jogWanted = null; if (!ground) rideJogger(how); }
})().catch(err => console.warn('[bay3d] jogger', err));
// (2027-01-01, asked for the Exeter campus: "fly in, in a helicopter, from way up high and land in the quad ... and have an old guy ... get out and walk around")
// a show (landing3d.js, REG.landing), fetched when it's picked, or by ?show=landing; it begins once the ground it comes down on is drawn
let landingShow = null, landingWait = 0;
async function rideLanding(how) {
  const [lon, lat] = REG.landing.at, go = ++landingWait; if (ground && !birdOn()) window.__meDot?.up(); if (!ground) { anim = null; heroDrift = false; }
  landingShow ??= import('./landing3d.js').then(m => m.makeLanding({ region: RID, scene, wx, wz, heightAt, turn: turnTo, inBuilding: (x, z) => inBuilding(x, z) })).then(b => { b.lit(env.lightsK); birds.push(b); return b; });
  const near = () => tiles.some(T => T.state === 'ready' && lon >= T.w && lon < T.e && lat >= T.s && lat < T.n); if (!near()) { if (ground) window.__meDot?.up(); Object.assign(view, { x: wx(lon), z: wz(lat), dist: 700, tilt: 50 * DEG }); clampView(); placeCamera(); for (let i = 0; i < 120 && !(near() && landmarks); i++) await new Promise(r => setTimeout(r, 500)); }
  let b; try { b = await landingShow; } catch (err) { landingShow = null; console.warn('[bay3d] landing', err); return; } if (go !== landingWait) return;
  document.getElementById('loadlist')?.classList.add('gone'); b.F.speed = 1; b.F.hold = false; b.go(0); b.patrol.step(); if (!rideBird(b, how === 'seat')) return; b.go(0); eye.heli.held = 0; eye.heli.back = 1; ground.sync?.();
}
if (REG.landing && !EMPTY && params.get('show') === 'landing') (async () => { while (!(window.__bay3d && window.__meDot)) await new Promise(r => setTimeout(r, 300)); for (let i = 0; i < 60 && LOAD.showing; i++) await new Promise(r => setTimeout(r, 250)); rideLanding('watch'); })();   // (15 s at most for the rest of what's loading)
// (and its pigeon: its heights are its own data's, so it needn't wait for the ground as the drone does; ?pigeon=0 leaves it out)
if (REG.drone && !REG.campus && !EMPTY && params.get('pigeon') !== '0') (async () => {
  const m = await import('./pigeon3d.js'); while (!window.__bay3d) await new Promise(r => setTimeout(r, 200));
  for (const which of REG.pigeons || ['']) { const g = await m.makePigeon({ region: RID, which, scene, wx, wz, heightAt, turn: turnTo }); g.lit(env.lightsK); birds.push(g); if (!bird) setBird(g); lblTick = 0; }
})().catch(err => console.warn('[bay3d] pigeon', err));
window.__birds = { get all() { return birds; }, idle: dt => { for (const b of birds) idleBird(b, dt); } };   // (for testing)
function setBird(b) { bird = window.__bird = b; }
// one flying by herself: to and fro along her tour, at an easy speed, and up over any other she meets
function idleBird(b, dt) {
  if (b.drone) { b.patrol.step(dt); b.update(dt); return; }
  if (!b.T && !b.patrol) { b.update(dt); return; }   // (a city with just the one: up and down the whole course)
  const F = b.F, a = b.T && Math.min(b.T.s0, b.T.s1), z = b.T && Math.max(b.T.s0, b.T.s1); F.speed = b.patrol?.cruise ?? 1;
  if (b.patrol) b.patrol.step(dt); else if (F.s >= a && F.s <= z) b.range(a, z); else { b.range(b.C.lo, b.C.hi); if ((F.s < a) !== (F.dir > 0)) b.about(); }   // (left off her tour: back to it)
  let y = b.y0; for (const o of birds) { if (o === b || !(birdOn() && o === bird) && birds.indexOf(o) > birds.indexOf(b)) continue; if (Math.hypot(o.F.x - F.x, o.F.z - F.z) < 900) y = Math.max(y, o.F.y + 45 - b.base); }
  F.want += clamp(y - F.want, -8 * dt, 20 * dt); b.update(dt);
}
// aboard one that's already on her way: the rest of her tour, its sights named as she comes to them
function rideBird(b, seat, shot = false, high = false) {   // (shot: the pigeon seen from a drone keeping up with it, going slowly round it)
  if (shot || high) { if (rideBird(b, false)) seatBird(false, shot, high); return birdOn(); }
  if (birdOn() && b === bird) { seatBird(seat); return true; }
  if (!window.__meDot?.boardBird(seat, b)) return false;
  if (b.patrol) { b.patrol.said = null; birdTour = { name: b.drone ? b.name : 'Quality Patrol', joined: true, dir: 1, s1: Infinity }; if (!birdSay) birdVoice(); ground.sync?.(); return true; }   // (v1369: round and round, no end to it)
  if (!b.T) return true;   // (no tour: she goes where she was going)
  for (const q of b.C.sights) q.seen = -1e9; bird.F.speed = b.T.speed; if (Math.abs(tourEnd(b) - b.F.s) < 400) b.about();
  birdTour = { ...b.T, joined: true, dir: b.F.dir, s1: tourEnd(b) }; if (birdSay) birdSay(`${b.T.name}.`); else birdVoice(); ground.sync?.(); return true;
}
const tourEnd = b => b.F.dir > 0 ? Math.max(b.T.s0, b.T.s1) : Math.min(b.T.s0, b.T.s1);
const birdOn = () => !!eye?.heli;
function stepBird(dt) {
  if (!bird) return; const on = birdOn();
  for (const b of birds) {
    if (b.landing && !b.landing.up && !(on && b === bird) && !(eye && Math.hypot(wx(eye.lon) - b.F.x, wz(eye.lat) - b.F.z) < (b.show ? 160 : 45))) { b.rise(); ground?.sync?.(); }   // (left behind, it goes back up to its round)
    b.F.shown = !fly?.on() && (b.tour ? on && b === bird || !!b.landing : !(b === droneBird() && (touring() || birds.some(o => o.tour && o.landing)))); if (b.tour && !b.F.shown) { b.group.visible = false; continue; } if (!on || b !== bird) idleBird(b, dt);   // (a flyover is one of them)
    b.group.scale.setScalar(on ? (b === bird && eye.heli.high ? eye.heli.high.L / 15 * eye.fov / HIGH_FOV : 1) : clamp(camera.position.distanceTo(b.group.position) / (b.big || 180), 1, b.pigeon ? 9 : b.truck ? 6 : b.runner ? 10 : b.drone ? 14 : 8));   // (big enough to find from up in the map's sky)
  }
  if (!on) { bird.look = bird.sight = null; bird.front = bird.down = walkKeys.tap = false; return; }
  const has = k => walkKeys.has(k) ? 1 : 0, F = bird.F, a0 = F.view ?? F.az;
  const down = !bird.patrol && (has('ArrowDown') || walkKeys.tap); walkKeys.tap = false;   // (v1355: a quick tap counts, let go before a slow frame saw it)
  if (down && !bird.down && (!birdTour || birdTour.joined) && !F.hold) { bird.about(); if (birdTour) { birdTour.dir = F.dir; birdTour.s1 = tourEnd(bird); } } bird.down = !!has('ArrowDown');
  bird.update(dt, birdOn() ? { fast: has('ArrowUp') || walkKeys.shiftHeld, right: has('ArrowRight') - has('ArrowLeft'), up: has('Up') - has('Down'), edge: has('ArrowUp') - has('ArrowDown') } : {}, birdInfo);
  if (birdOn() && !eye.heli.high && !(bird.tour && !eye.heli.held)) eye.az = (eye.az + turnTo(a0, F.view != null && !eye.heli.seat ? F.view : F.view != null ? (F.view = F.az) : F.az) + 360) % 360;   // (you go round with her; the pigeon says itself when you do, behind it)
  if (birdOn() && eye.heli.high) bird.group.position.y += bird.group.scale.x * 0.35;   // (as big as it's drawn from up there, its wings clear the roofs)
  if (birdOn() && eye.heli.shot) { if (ground?.drag) eye.heli.held = 4; else if ((eye.heli.held = (eye.heli.held || 0) - dt) < 0) eye.az = (eye.az + 11 * dt) % 360; }   // (slowly round it; where you put it, for a few seconds after a drag)
  if (bird.look) {   // (v1350) and your head to the front, toward what she's turned to see, till you drag
    if (!birdOn() || !F.hold || ground?.drag) bird.look = null;
    else {   // (from the seat her nose stops 16° to the right of it, so it's in your own window, clear of the panel; outside, from further back, to take it all in)
      const q = bird.look, k = Math.min(1, dt * 1.8), S = eye.heli.seat, to = bearingTo(q), d = Math.hypot(q.x - F.x, q.z - F.z), swung = Math.abs(turnTo(F.az, F.face ?? F.az)) < 40; F.face = (to + (S ? 16 : 0)) % 360;
      eye.az = (eye.az + (swung ? turnTo(eye.az, to) : -turnTo(F.az, eye.az)) * k + 360) % 360; eye.pitch += (clamp(Math.atan2(50 - F.y, d) / DEG, S ? -9 : -15, 6) - eye.pitch) * k;
    }
  }
  if (bird.front) { const o = birdOn() && !F.hold && !ground?.drag ? turnTo(F.az, eye.az) : 0; if (Math.abs(o) < 0.5) bird.front = false; else eye.az = (eye.az - o * Math.min(1, dt * 1.8) + 360) % 360; }   // (flying on: eyes front again)
  birdBack(dt); if (bird.patrol) patrolView(dt); else birdSights();
  if (birdTour && (F.s - birdTour.s1) * birdTour.dir >= 0) { birdTour = null; bird.done = performance.now(); birdSay?.('That\'s the end of the tour.'); ground?.sync?.(); }
  if (birdOn() && performance.now() - (bird.synced || 0) > 250) { bird.synced = performance.now(); ground?.sync?.(); }
}
// (v1369) with the Quality Patrol: your head turned to the place she's circling, till you drag; what it is and what was improved, on the
// bar all the while and said once
function patrolView(dt) {
  if (!birdOn()) { bird.sight = null; return; } const F = bird.F, P = bird.patrol, was = P.stop, q = P.step(dt), H = eye.heli, k = Math.min(1, dt * 1.5);
  if (was && !q) bird.front = !P.free;
  if (q !== (bird.sight?.q || null)) { bird.sight = q && { q, t: performance.now(), text: P.text(q) }; ground?.sync?.(); }
  if (q && P.said !== q && birdSay) { P.said = q; birdSay(P.voice(q)); }
  if (bird.show) {   // (the landing: its camera's its own, as in a film; a drag or the wheel is yours for a few seconds, and on the walk for as long as you like)
    H.held = ground?.drag ? (F.free ? 1e9 : 5) : Math.max(0, (H.held || 0) - dt); if (H.held) { H.back = 0; return; } H.back = Math.min(1, (H.back ?? 1) + dt / 2.5); const e = H.back >= 1 ? 1 : Math.min(1, dt * (1 + 5 * H.back));
    eye.az = (eye.az + turnTo(eye.az, H.seat ? F.seatAz : F.lookAz) * e + 360) % 360; eye.pitch += ((H.seat ? F.seatPitch : F.lookPitch) - eye.pitch) * e; if (!H.seat) H.far += (F.far - H.far) * e; return;
  }
  if (bird.tour) {   // (its camera keeps itself on the place; a drag's yours for a few seconds, and it eases back)
    H.held = ground?.drag ? 5 : Math.max(0, (H.held || 0) - dt); if (H.held) { H.back = 0; return; } H.back = Math.min(1, (H.back ?? 1) + dt / 2.5); const e = H.back >= 1 ? 1 : Math.min(1, dt * (1 + 5 * H.back));
    const up = H.seat ? 0 : 7; eye.az = (eye.az + turnTo(eye.az, F.lookAz) * e + 360) % 360; eye.pitch += (clamp(F.lookPitch - up, -80, 10) - eye.pitch) * e; return;
  }
  if (bird.drone && !P.looks) return;   // (its places are the street under it: eyes ahead, or wherever you've turned them)
  if (bird.drone) {   // (the Exeter campus: a hall beside its way has a point to look at, and it turns to that, and ahead again; a drag's yours till the next place)
    if (was !== q) P.free = false; if (ground?.drag) P.free = true; if (F.hold || P.free || bird.landing) return;
    const L = q?.look, far = L && Math.hypot(wx(L[0]) - F.x, wz(L[1]) - F.z), up = H.seat ? 0 : 9;
    const az = L ? (Math.atan2(wx(L[0]) - F.x, F.z - wz(L[1])) / DEG + 360) % 360 : F.az, tip = L ? Math.atan2((q.lookY ??= Math.max(0, heightAt(L[0], L[1]) || 0) + L[2]) - F.y, far) / DEG : -6;
    eye.az = (eye.az + turnTo(eye.az, az) * k + 360) % 360; eye.pitch += (clamp(tip - up, -38, 8) - eye.pitch) * k; return;
  }
  if (walkKeys.has('ArrowUp') && !F.hold) P.skip();
  if (ground?.drag) P.free = true; if (F.hold || P.free) return;
  const d = q && Math.hypot(q.x - F.x, q.z - F.z), to = q && Math.atan2(q.y + 6 - F.y, d) / DEG;
  if (q) eye.az = (eye.az + turnTo(eye.az, H.seat ? F.az + clamp(turnTo(F.az, bearingTo(q)), -100, 70) : bearingTo(q) + (q.wait ? 15 : 0)) * k + 360) % 360;   // (from the seat, never round to the back of the cabin while she's still turning; hovering, seen from outside: the place beside her, not hidden behind her)
  eye.pitch += ((q ? H.seat ? clamp(to + 6, -34, 0) : clamp(to + 11, -40, -4) : H.seat ? -8 : -12) - eye.pitch) * k;   // (from outside, the place just under her, not behind her)
}
function birdBack(dt) { if (!birdOn() || bird.farTo == null) return; const H = eye.heli; H.far += (bird.farTo - H.far) * Math.min(1, dt * 1.5); if (Math.abs(bird.farTo - H.far) < 0.3) bird.farTo = null; }
const bearingTo = q => (Math.atan2(q.x - bird.F.x, -(q.z - bird.F.z)) / DEG + 360) % 360;
// Hovering (v1350, asked: "when I get to the London Eye, I want to be able to pause and look at it"): she stops where she is,
// over the water, and turns her nose to one sight after another, the nearest first
function hoverBird(on = !bird.F.hold) { if (!birdOn() || ground.landing) return; if (on) birdSay?.stop?.(); bird.front = !on && !!bird.look; bird.hover(on); bird.look = null; bird.looked = []; bird.first = on ? bird.sight?.q : null; if (!on && bird.far0) { bird.farTo = bird.far0; bird.far0 = null; } if (on) bird.done = 0; ground.sync?.(); }
function nextLook() {
  const F = bird.F, S = (bird.C.sights || []).map(q => ({ q, d: Math.hypot(q.x - F.x, q.z - F.z) })).filter(o => o.d < 1200 && o.d > 40).sort((a, b) => a.d - b.d).slice(0, 5).map(o => o.q);
  if (bird.first && S.includes(bird.first) && !bird.looked?.includes(bird.first)) return bird.first;   // (the one she's just named)
  return S.find(q => !bird.looked?.includes(q)) || S.find(q => q !== bird.looked?.at(-1)) || null;
}
function lookBird() { const q = birdOn() && bird.F.hold && nextLook(); if (!q) return; if (bird.looked.includes(q)) bird.looked = []; bird.looked.push(q); bird.look = q; if (eye.heli.far < 60) { bird.far0 ??= eye.heli.far; bird.farTo = 60; } ground.sync?.(); }
const birdFar = m => m < 950 ? `${Math.round(m / 50) * 50} m` : `${(m / 1609.34).toFixed(1)} miles`;
// what's next: a river's bridges; over open water, the sights
function nextUp(F) {
  const C = bird.C;
  if (!C.open) return nextBridge(F);
  let b = null; if (bird.patrol) { const q = bird.patrol.next(); b = q && { q }; } else for (const q of C.sights || []) { const d = (q.s - F.s) * F.dir; if (d > 0 && (!b || d < b.d)) b = { d, q }; }
  return b && [b.q.s, 0, inPrint(b.q.name).replace(/^the /, 'The '), Math.hypot(b.q.x - F.x, b.q.z - F.z)];   // (how far off it is itself, not along her way)
}
function birdInfo() { const C = bird.C, nb = nextUp(bird.F); return { where: reachAt(bird.F.s, C) || (C.open ? C.name : `River ${C.name}`), next: nb?.[2] || '', far: nb ? birdFar(nb[3] ?? Math.abs(nb[0] - bird.F.s)) : '' }; }
const inPrint = t => t.replace(/\b([A-Z]) (?=[A-Z]\b)/g, '$1');   // (letters are set apart for the voice: H M S, U S S, M I T)
// the sights, as she comes to them: named in the bar, and said on a tour
function birdSights() {
  if (!birdOn()) { bird.sight = null; return; } const F = bird.F, C = bird.C, now = performance.now();
  if (bird.sight && (now - bird.sight.t > 9000 || (now - bird.sight.t > 5000 && C.sights.some(q => q !== bird.sight.q && near(q))))) bird.sight = null;
  function near(q) { const d = (q.s - F.s) * F.dir; return d > 60 && d < Math.max(420, Math.abs(F.v) * 9) && !(q.seen > now - 60000); }
  if (F.hold) for (const q of C.sights) if (q.seen > now - 60000) q.seen = now;   // (hovering, a sight she's named isn't named again)
  if (bird.sight) return; const q = C.sights.filter(near).sort((a, b) => (a.s - b.s) * F.dir)[0]; if (!q) return;
  q.seen = now; const [ax, az] = courseAt(q.s, C), h = courseAz(q.s, F.dir, C) * DEG, far = Math.hypot(q.x - ax, q.z - az), on = far < 60 || (q.x - ax) * Math.sin(h) - (q.z - az) * Math.cos(h) > far * 0.94, right = (q.x - ax) * Math.cos(h) + (q.z - az) * Math.sin(h) > 0;
  bird.sight = { q, t: now, text: `${on ? 'Ahead' : right ? 'On the right' : 'On the left'}: ${inPrint(q.name)}` };
  if (birdTour) birdSay?.(`${on ? 'Ahead,' : right ? 'On the right,' : 'On the left,'} ${q.name}${q.say ? `, ${q.say}` : ''}.`); ground?.sync?.();
}
let birdTalk = true; try { birdTalk = localStorage.getItem('audiochart-bay3d-birdtalk') !== '0'; } catch (_) {}
function birdVoice() { if (birdSay) return; import('./tts.js').then(t => { birdSay = x => { if (birdTalk) try { t.say(x); } catch (_) {} }; birdSay.stop = () => { try { t.stop(); } catch (_) {} }; if (birdTour) birdSay(`${birdTour.name}.`); }).catch(() => {}); }
function boardBird(seat) { return window.__meDot?.boardBird(seat); }
function startTour(T, seat) {
  if (!bird) return; birdSay?.stop?.(); const dir = T.s1 > T.s0 ? 1 : -1; if (!birdOn() || bird.C !== T.C) { if (birdOn()) window.__meDot.up(); setBird(birds.find(b => b.T?.id === T.id) || birds.find(b => b.C === T.C) || bird); } bird.range(bird.C.lo, bird.C.hi); bird.go(T.s0, dir, T.y, T.speed); for (const q of T.C.sights) q.seen = -1e9; bird.sight = null;
  if (!birdOn()) boardBird(seat); else seatBird(seat); if (!birdOn()) return; eye.az = bird.F.az; eye.pitch = seat ? -8 : -12;
  birdTour = { ...T, dir }; if (birdSay) birdSay(`${T.name}.`); else birdVoice(); ground.sync?.();
}
// a picture of the view, as it's next drawn: nothing over it, only its credit in the corner. On a phone, to its share sheet (Save Image); else a download
let wantPhoto = null;
function takePhoto() { wantPhoto = `${TED ? "Ted's Birdseye" : "Bird's-eye"}, ${bird?.name || REG.short}, ${REG.short}`; }
function photoNow() {   // (straight after the frame is drawn, while the canvas still holds it)
  const name = wantPhoto; wantPhoto = null; const s = renderer.domElement, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = s.width; c.height = s.height; x.drawImage(s, 0, 0);
  const h = Math.max(12, Math.round(c.height / 52)), words = `${TED ? "Ted's Birdseye" : "Bird's-eye"} · USGS 3DEP · USDA NAIP · NOAA · © OpenStreetMap contributors`; x.font = `${h}px system-ui, sans-serif`; x.textBaseline = 'bottom'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = h / 3; x.fillStyle = 'rgba(255,255,255,.88)'; x.fillText(words, h * 0.7, c.height - h * 0.6, c.width - h * 1.4);
  c.toBlob(async b => { if (!b) return; const file = new File([b], `${name}, ${new Date().toLocaleString('sv').replace(' ', ' ').replace(/:/g, '.')}.jpg`, { type: 'image/jpeg' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (err) { if (err?.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); const q = document.querySelector('.hsave'); if (q) { q.textContent = '✓ Saved to downloads'; setTimeout(() => { q.textContent = '📸 Save picture'; }, 2500); } }, 'image/jpeg', 0.93);
}
const SHOT = 2.3;   // metres from the pigeon to the drone filming it
// (v1378, asked: "a perspective from much higher where we can get an overall sense of the pigeon's route. I thought drone would give us that") the whole
// of its way from the air, drawn along the streets, and it on it, much larger than life; a drag turns and tilts it, the wheel closes in on it
let highLine = null;
function highWay(b) {
  if (highLine) { scene.remove(highLine); highLine.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); highLine = null; } if (!b) return null;
  const W = b.way, g = new THREE.Group(), n = W.length, dirs = W.map((_, i) => { const a = W[b.round ? (i - 2 + n) % n : Math.max(0, i - 2)], c = W[b.round ? (i + 2) % n : Math.min(n - 1, i + 2)], L = Math.hypot(c[0] - a[0], c[2] - a[2]) || 1; return [-(c[2] - a[2]) / L, (c[0] - a[0]) / L]; });
  for (const [w, color, o] of [[7.5, 0x1b2328, 0.55], [4.6, 0xffc53a, 0.95]]) { const p = [], ix = []; W.forEach(([x, y, z], i) => { const [u, v] = dirs[i]; p.push(x - u * w / 2, y, z - v * w / 2, x + u * w / 2, y, z + v * w / 2); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix); const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); m.renderOrder = 40 + g.children.length; m.frustumCulled = false; g.add(m); }
  const flat = (geo, color, order) => { const m = new THREE.Mesh(geo.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = order; m.frustumCulled = false; g.add(m); return m; };
  if (!b.round) for (const q of [W[0], W[n - 1]]) { flat(new THREE.CircleGeometry(13, 28), 0x1b2328, 42).position.set(...q); flat(new THREE.CircleGeometry(9.5, 28), 0xffffff, 43).position.set(...q); }   // (its two ends)
  const rings = [flat(new THREE.RingGeometry(0.022, 0.032, 48), 0xffffff, 44), flat(new THREE.RingGeometry(0.0235, 0.0305, 48), 0xe8261c, 45)];   // (round the pigeon, to find it by)
  scene.add(g); highLine = g; const xs = W.map(p => p[0]), zs = W.map(p => p[2]), mid = a => (Math.min(...a) + Math.max(...a)) / 2;
  return { x: mid(xs), z: mid(zs), y: W.reduce((a, p) => a + p[1], 0) / n, pts: W.filter((_, i) => i % 12 === 0 || i === n - 1), rings, L: 1500 };
}
function highCamera(H) {   // (as near as takes in all of it, whichever way it's turned)
  eye.pitch = clamp(eye.pitch, -88, -24); const F = bird.F, p = eye.pitch * DEG, a = eye.az * DEG, c = Math.cos(p), f = [Math.sin(a) * c, Math.sin(p), -Math.cos(a) * c], r = [Math.cos(a), 0, Math.sin(a)], u = [-Math.sin(a) * Math.sin(p), c, Math.cos(a) * Math.sin(p)], tv = Math.tan(HIGH_FOV / 2 * DEG) * 0.78, th = Math.tan(HIGH_FOV / 2 * DEG) * camera.aspect * 0.86; let L = 200;
  for (const q of H.pts) { const d = [q[0] - H.x, q[1] - H.y, q[2] - H.z], dot = v => d[0] * v[0] + d[1] * v[1] + d[2] * v[2]; L = Math.max(L, Math.abs(dot(r)) / th - dot(f), Math.abs(dot(u)) / tv - dot(f)); }
  H.L = L; const k = clamp((HIGH_FOV - eye.fov) / 14, 0, 1), x = H.x + (F.x - H.x) * k, y = H.y + (F.y - H.y) * k, z = H.z + (F.z - H.z) * k; camera.position.set(x - f[0] * L, y - f[1] * L, z - f[2] * L); camera.lookAt(x, y, z);
  for (const m of H.rings) { m.position.set(F.x, F.y, F.z); m.scale.setScalar(L * eye.fov / HIGH_FOV); }
  camera.fov = eye.fov; camera.near = 5; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); eye.lon = lonOf(F.x); eye.lat = latOf(F.z); view.x = x; view.z = z; view.az = a; view.dist = L;
}
const HIGH_FOV = 45;
function seatBird(seat, shot = false, high = false) { if (!birdOn()) return; if (!high !== !eye.heli.high) eye.heli.high = highWay(high ? bird : null); eye.heli.shot = shot; eye.heli.far = shot ? SHOT : bird.far || 30; eye.heli.seat = seat; bird.seat(seat); document.body.classList.toggle('heliseat', seat && !bird.drone); eye.fov = high ? HIGH_FOV : seat ? 72 : 55; eye.pitch = high ? -62 : seat ? (bird.truck || bird.runner ? -2 : -8) : shot ? -14 : bird.pigeon ? -23 : bird.runner ? -5 : -12; eye.az = high ? 0 : ((bird.F.view ?? bird.F.az) + (shot ? 35 : 0)) % 360; ground.sync?.(); }
function openTours(btn) {
  let m = document.getElementById('insidemenu'); if (m) { m.remove(); return; }
  m = document.createElement('div'); m.id = 'insidemenu'; m.className = 'tours'; m.setAttribute('role', 'menu');
  const head = t => { const h = document.createElement('div'); h.className = 'imtown'; h.textContent = t; m.appendChild(h); };
  const row = (name, about, acts) => { const d = document.createElement('div'); d.className = acts.length > 2 ? 'tour four' : 'tour'; const n = document.createElement('span'); n.innerHTML = '<b></b><small></small>'; n.firstChild.textContent = name; n.lastChild.textContent = about; d.appendChild(n);
    for (const [t, title, fn] of acts) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.textContent = t; b.title = title; b.addEventListener('click', () => { m.remove(); fn(); }); d.appendChild(b); } m.appendChild(d); };
  if (bird) {
    if (REG.highTour && !EMPTY) { head('Drone tour'); row(REG.highTour.name, REG.highTour.about, [['📷 Its camera', 'From the start, seeing what it sees', () => rideHigh('eye')], ['👁 Behind it', 'From the start, following just behind', () => rideHigh('behind')]]); }
    if (REG.landing && !EMPTY) { head('A landing'); row(REG.landing.name, REG.landing.about, [['▶ Watch', 'From the start, as in a film', () => rideLanding('watch')], ['💺 His seat', 'From the start, from the passenger seat; then as he sees it, on foot', () => rideLanding('seat')]]); }
    if (REG.drive && !EMPTY) { head('By road'); row(REG.drive.name, REG.drive.about, [['💺 At the wheel', 'From the start, from the driver\'s seat', () => rideTruck('seat')], ['👁 Behind it', 'From the start, following just behind', () => rideTruck('behind')]]); }
    if (REG.jog && !EMPTY) { head('On foot'); row(REG.jog.name, REG.jog.about, [['👁 His eyes', 'See what he sees', () => rideJogger('seat')], ['🏃 Behind him', 'Keep up, just behind', () => rideJogger('behind')]]); }
    if (TOUR_LIST) head('Helicopter tours');
    for (const T of TOUR_LIST || []) row(T.name, `${T.about} · ${Math.max(1, Math.round(Math.abs(T.s1 - T.s0) / HSPD[T.speed] / 60))} min`, [['💺 Aboard', 'From the passenger seat', () => startTour(T, true)], ['👁 Outside', 'Flying alongside her', () => startTour(T, false)]]);
    head(birds[0].T || birds.some(b => b.drone && !b.truck && !b.runner) ? 'In the air now' : 'No tour'); for (const b of birds) if (b.tour || b.truck || b.runner) continue; else if (b.pigeon) row(b.name, b.trip || 'Round the streets, checking how real they look', [['👁 Its eyes', 'See what it sees', () => { b.start(); rideBird(b, true); }], ['🐦 Behind it', 'Fly just behind', () => { b.start(); rideBird(b, false); }], ['🚁 Drone shot', 'See it from a drone going slowly round it, and save a picture', () => { b.start(); rideBird(b, false, true); }], ['🗺 From above', 'Its whole way from high up', () => { b.start(); rideBird(b, false, false, true); }]]); else if (b.drone) row('Quality Patrol drone', `${b.patrol.places.length} places improved lately, from ${b.patrol.places[0].name} to ${b.patrol.places.at(-1).name}. Now: ${(b.patrol.stop || b.patrol.places[0]).name}`, droneActs(b.patrol.fresh)); else row(b.patrol ? 'Quality Patrol' : b.T ? `${b.col} helicopter` : 'Join her where she is now', b.patrol ? `Round the ${b.patrol.places.length} places improved lately. ${b.patrol.stop ? 'Now' : 'Next'}: ${(b.patrol.stop || b.patrol.next()).name}` : b.T ? `Join her on her way: ${b.T.name}` : `Up and down the ${course.name}`, [['💺 Aboard', 'Sit beside the pilot', () => rideBird(b, true)], ['👁 Outside', 'Fly alongside her', () => rideBird(b, false)]]);
    if (REG.drone && !EMPTY && !droneBird()) row('Quality Patrol drone', 'Past the places improved lately. Pick one and it takes you there: a few seconds', droneActs(true));   // (v1389, asked: "I don't see a quality patrol drone": listed before it's in)
  }
  const bt = document.getElementById('bridgetour'); if (bt && !bt.hidden) { head(bird ? 'Flyover' : 'Helicopter tours'); row(bt.textContent.replace(/^✈ /, ''), 'Over the big bridges, one after another', [['▶ Fly', bt.title, () => { if (ground) window.__meDot?.up(); bt.click(); }]]); }
  const r = btn.getBoundingClientRect(); document.body.appendChild(m); m.style.left = `${clamp(r.left, 8, Math.max(8, innerWidth - m.offsetWidth - 8))}px`; m.style.top = `${r.bottom + 6 + m.offsetHeight < innerHeight ? r.bottom + 6 : Math.max(8, r.top - m.offsetHeight - 6)}px`;   // (over the button where there's no room under it: a phone)
  m.querySelector('button')?.focus();
  const off = e => { if (!m.contains(e.target) && e.target !== btn) { m.remove(); document.removeEventListener('pointerdown', off, true); } };
  document.addEventListener('pointerdown', off, true); m.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); m.remove(); btn.focus(); } });
}
{ const b = document.getElementById('toursbtn'); if (b) { b.addEventListener('click', () => { b.blur(); openTours(b); }); setInterval(() => { b.hidden = EMPTY || !ARMCHAIR || !(bird || document.getElementById('bridgetour')?.hidden === false); }, 1000); } }
const EYE_RATES = [1, 5, 15, 60];   // (v1338) riding the London Eye: its real speed, half an hour round, or hurried (15 to start with: v1339)
function setGroundSpeed(d) { if (!ground) return; if (birdOn()) { if (bird.F.hold) { if (d > 0) hoverBird(false); return; } if (d < 0 && !bird.F.speed) { hoverBird(true); return; } bird.F.speed = clamp(bird.F.speed + d, 0, HSPD.length - 1); ground.sync?.(); return; } if (eye?.pod) { eyeWheel.rate = EYE_RATES[clamp(EYE_RATES.indexOf(eyeWheel.rate) + d, 0, EYE_RATES.length - 1)]; ground.sync?.(); return; } const m = ground.mode; ground.speed[m] = clamp(ground.speed[m] + d, 0, (m === 'fly' ? FLY_SPEEDS : GROUND_SPEEDS).length - 1); ground.sync?.(); }
addEventListener('keyup', e => { walkKeys.delete(e.key); if (flyKey(e.key)) walkKeys.delete(flyKey(e.key)); });
addEventListener('blur', () => walkKeys.clear());
sceneEl.addEventListener('contextmenu', e => e.preventDefault());
let tap0 = null;   // a tap (down and up, hardly moved) picks a live vessel: her AIS card (v988)
sceneEl.addEventListener('pointerdown', e => {
  if (ground) { sceneEl.setPointerCapture(e.pointerId); ground.drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; return; }   // (at street level: drag to look round)
  tap0 = pointers.size ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  if (nest.on) { sceneEl.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); nest.drag = pointers.size === 1 ? { x: e.clientX, y: e.clientY } : { pinch: pinchState(), zoom: nest.zoom }; return; }   // in the crow's nest: look round
  anim = null; fly?.pause(); sceneEl.setPointerCapture(e.pointerId);   // (following stops when you drag, not on a tap: v988; a flyover pauses)
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  sceneEl.classList.add('dragging');
  if (pointers.size === 1) drag = { mode: (e.button === 2 || e.shiftKey || e.ctrlKey) ? 'turn' : 'pan', x: e.clientX, y: e.clientY, anchor: groundAt(e.clientX, e.clientY) };
  else drag = { mode: 'pinch', ...pinchState() };
});
function pinchState() {
  const [a, b] = [...pointers.values()];
  return { d: Math.hypot(b.x - a.x, b.y - a.y), ang: Math.atan2(b.y - a.y, b.x - a.x), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
}
sceneEl.addEventListener('pointermove', e => {
  if (ground) { const g = ground.drag; if (!g || !eye) return; eye.az = (eye.az - (e.clientX - g.x) * 0.25 + 360) % 360; ground.turnTo = null;
    if (ground.mode === 'drone') ground.droneH = clamp(ground.droneH + (e.clientY - g.y) * 0.4, 10, 220);   // (by drone: drag down to climb, up to come down)
    else eye.pitch = clamp((eye.pitch || 0) + (e.clientY - g.y) * 0.2, ground.mode === 'fly' ? -89 : eye.pod ? -65 : -40, 60);
    g.x = e.clientX; g.y = e.clientY; return; }
  if (nest.on) {
    if (!pointers.has(e.pointerId) || !nest.drag) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (nest.drag.pinch && pointers.size >= 2) { nest.zoom = clamp(nest.drag.zoom * pinchState().d / Math.max(1, nest.drag.pinch.d), ...zoomRange()); return; }
    const k = ORBITS(nest.mode) ? 0.25 : 0.12 / nest.zoom;   // degrees a pixel: finer through the glasses
    nest.yaw = ((nest.yaw - (e.clientX - nest.drag.x) * k + 540) % 360) - 180; nest.pitch = clamp(nest.pitch + (e.clientY - nest.drag.y) * k, -60, 30);
    nest.drag.x = e.clientX; nest.drag.y = e.clientY; return;
  }
  if (!pointers.has(e.pointerId) || !drag) return;
  if (follow && (!tap0 || Math.hypot(e.clientX - tap0.x, e.clientY - tap0.y) >= 7)) stopFollow();
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (drag.mode === 'pan') {
    if (!drag.anchor) { drag.anchor = groundAt(e.clientX, e.clientY); return; }
    const hit = groundAt(e.clientX, e.clientY); if (!hit) return;
    view.x += drag.anchor[0] - hit[0]; view.z += drag.anchor[1] - hit[1]; clampView(); placeCamera();
  } else if (drag.mode === 'turn') {
    view.az -= (e.clientX - drag.x) * 0.005; view.tilt += (e.clientY - drag.y) * 0.004;
    drag.x = e.clientX; drag.y = e.clientY; clampView(); placeCamera();
  } else if (pointers.size >= 2) {
    const p = pinchState();
    const anchor = groundAt(p.mx, p.my);
    view.dist *= drag.d / Math.max(1, p.d);
    view.az -= (p.ang - drag.ang);
    view.tilt += (p.my - drag.my) * 0.004;
    clampView(); placeCamera();
    const hit = anchor && groundAt(p.mx, p.my);
    if (anchor && hit) { view.x += anchor[0] - hit[0]; view.z += anchor[1] - hit[1]; clampView(); placeCamera(); }
    Object.assign(drag, p);
  }
});
const endPointer = e => {
  if (ground) { const g = ground.drag; ground.drag = null;   // (v1272: inside, a tap walks you there)
    if (g && eye?.heli?.high && e.type === 'pointerup' && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 7 && performance.now() - g.t < 600) { const h = window.__meDot.landAt(e.clientX, e.clientY); if (h) window.__meDot.comeDown(wx(h.lon), wz(h.lat)); return; }   // (v1379: from high up, a tap lands you there)
    if (g && eye?.inside && e.type === 'pointerup' && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 7 && performance.now() - g.t < 600) indoorTap(e.clientX, e.clientY);
    return; }
  pointers.delete(e.pointerId);
  if (tap0 && e.type === 'pointerup' && !pointers.size && Math.hypot(e.clientX - tap0.x, e.clientY - tap0.y) < 7 && performance.now() - tap0.t < 600) tapAt(e.clientX, e.clientY);
  tap0 = null;
  if (nest.on) { nest.drag = pointers.size === 1 ? (() => { const [p] = pointers.values(); return { x: p.x, y: p.y }; })() : null; return; }
  if (!pointers.size) { drag = null; sceneEl.classList.remove('dragging'); }
  else if (pointers.size === 1) { const [p] = pointers.values(); drag = { mode: 'pan', x: p.x, y: p.y, anchor: groundAt(p.x, p.y) }; }
};
sceneEl.addEventListener('pointerup', endPointer); sceneEl.addEventListener('pointercancel', endPointer);
sceneEl.addEventListener('wheel', e => {
  e.preventDefault(); fly?.pause();
  if (bird?.show && birdOn()) eye.heli.held = Math.max(eye.heli.held || 0, bird.F.free ? 1e9 : 5);
  if (birdOn() && !eye.heli.seat && !eye.heli.high) { bird.farTo = bird.far0 = null; eye.heli.far = clamp(eye.heli.far * Math.exp(e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.002)), bird.near || (bird.drone ? 3 : 14), 260); return; }
  if (ground) { if (eye) eye.fov = clamp((eye.fov ?? 62) * Math.exp(e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.002)), eye.heli?.high ? 12 : 25, eye.heli?.high ? HIGH_FOV : 80); return; }   // (at street level: zoom by the lens)
  if (nest.on) { nest.zoom = clamp(nest.zoom * Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.002)), ...zoomRange()); return; }   // the glasses, or the drone in or out
  anim = null;
  const anchor = groundAt(e.clientX, e.clientY);
  view.dist *= Math.exp(e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0015)); clampView(); placeCamera();
  const hit = anchor && groundAt(e.clientX, e.clientY);
  if (anchor && hit) { view.x += anchor[0] - hit[0]; view.z += anchor[1] - hit[1]; clampView(); placeCamera(); }
}, { passive: false });
addEventListener('keydown', e => {
  if (ground && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLInputElement)) {   // (at street level: walk or fly, stepWalk)
    if (ground.route && /^Arrow/.test(e.key)) ground.endRoute?.();   // (v1214: the arrows take you back from the directions)
    if (ground.mode === 'drone' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowDown')) {   // (by drone: a quarter turn each way, or about)
      if (!e.repeat) droneTurn(e.key === 'ArrowLeft' ? -90 : e.key === 'ArrowRight' ? 90 : 180);
      e.preventDefault(); return;
    }
    if (e.key === ' ' && birdOn()) { if (!e.repeat) hoverBird(); e.preventDefault(); return; }   // (v1350)
    if (ground.mode === 'fly' && flyKey(e.key)) { walkKeys.add(flyKey(e.key)); e.preventDefault(); return; }
    if (/^Arrow/.test(e.key)) { walkKeys.add(e.key); if (e.key === 'ArrowDown' && !e.repeat) walkKeys.tap = true; e.preventDefault(); return; }
    if (e.key === '+' || e.key === '=' || e.key === '-') { setGroundSpeed(e.key === '-' ? -1 : 1); e.preventDefault(); return; }
  }
  if (e.target !== document.body) return;
  if (nest.on) {
    const k = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, 2], ArrowDown: [0, -2] }[e.key];
    if (k) { nest.yaw = ((nest.yaw + k[0] / nest.zoom + 540) % 360) - 180; nest.pitch = clamp(nest.pitch + k[1] / nest.zoom, -60, 30); }
    else if (e.key === 'Escape') leaveRide();
    else if (e.key === 'l' || e.key === 'L') lookoutReport();
    else if (e.key === 'h' || e.key === 'H') ride(nest.v, 'helm');
    else if (e.key === 'd' || e.key === 'D') ride(nest.v, 'drone');
    else if (e.key === '+' || e.key === '=') nest.zoom = Math.min(zoomRange()[1], nest.zoom * 1.4);
    else if (e.key === '-') nest.zoom = Math.max(zoomRange()[0], nest.zoom / 1.4);
    else return;
    e.preventDefault(); return;
  }
  const step = view.dist * 0.15, fx = Math.sin(view.az), fz = -Math.cos(view.az);
  const k = { ArrowUp: [fx, fz], ArrowDown: [-fx, -fz], ArrowLeft: [fz, -fx], ArrowRight: [-fz, fx] }[e.key];
  if (k) { view.x += k[0] * step; view.z += k[1] * step; }
  else if (e.key === '+' || e.key === '=') view.dist /= 1.4;
  else if (e.key === '-') view.dist *= 1.4;
  else return;
  e.preventDefault(); anim = null; clampView(); placeCamera();
});
document.getElementById('compass').addEventListener('click', () => flyTo({ x: view.x, z: view.z, dist: view.dist, az: 0, tilt: view.tilt }, 900));
const tipBtn = document.getElementById('tipbtn');
const isLevel = () => tipped && view.tilt > 80 * DEG;
function syncTip() { if (tipBtn) { tipBtn.classList.toggle('on', isLevel()); tipBtn.textContent = isLevel() ? '⤓ Overhead' : '⤒ Level'; } }
let untip = 0;
function toggleTip() {
  if (nest.on) return;
  clearTimeout(untip);
  if (isLevel()) { flyTo({ x: view.x, z: view.z, dist: view.dist, az: view.az, tilt: 50 * DEG }, 1400); untip = setTimeout(() => { tipped = false; syncTip(); }, 1450); }
  else { tipped = true; flyTo({ x: view.x, z: view.z, dist: view.dist, az: view.az, tilt: TIP }, 1400); }
  syncTip(); setTimeout(syncTip, 1450);
}
tipBtn?.addEventListener('click', toggleTip);

// Camera pad (v1237, asked of the helm's Drone pad: "In a window like this I'd like to be able to control tilt, and height
// of birdseye camera"): hold ▲▼ to go higher or lower (the same angle), ⤒⤓ to tilt toward the horizon or straight down,
// Overhead to look straight down. Not in the chart's own Bird's-eye, whose left rail already has Tilt and zoom sliders.
{
  let inChartMapType = false; try { inChartMapType = !!window.frameElement?.closest('#bay3d-wrap'); } catch (_) {}
  if (!inChartMapType) {
    const pad = document.createElement('div'); pad.id = 'campad';
    const st = document.createElement('style');
    st.textContent = `#campad { position: fixed; right: 10px; top: 50%; transform: translateY(-50%); z-index: 30; display: flex; flex-direction: column; gap: 4px;
      padding: 6px; border-radius: 10px; background: rgba(11,22,38,0.78); box-shadow: 0 2px 10px rgba(0,0,0,0.45); user-select: none; -webkit-user-select: none; touch-action: none; }
      #campad[hidden] { display: none; }
      #campad button { min-width: 44px; height: 36px; border: 1px solid rgba(255,255,255,0.18); border-radius: 7px; background: rgba(255,255,255,0.08); color: #e8eef8; font: 600 15px system-ui, sans-serif; cursor: pointer; }
      #campad button.preset { font-size: 12px; height: 28px; }
      #campad button:active { background: rgba(201,212,234,0.35); }
      #campad .cplab { color: #9fb0c8; font: 600 10px system-ui, sans-serif; letter-spacing: 0.08em; text-align: center; margin-top: 2px; }`;
    document.head.appendChild(st);
    const hold = { act: null, t: 0 };
    const step = (now) => {
      if (!hold.act) return;
      const dt = Math.min(0.1, (now - (hold.t || now)) / 1000); hold.t = now;
      if (hold.act === 'up' || hold.act === 'down') {
        if (hold.act === 'up' && view.tilt >= maxTilt(view.dist) - 0.01 && !tipped) tipped = true;   // past the usual limit: toward the horizon, as Level
        view.tilt += (hold.act === 'up' ? 1 : -1) * 28 * DEG * dt;
        if (view.tilt < 75 * DEG && tipped && !isLevel()) { tipped = false; }
        syncTip();
      } else view.dist *= Math.exp((hold.act === 'lower' ? -1 : 1) * 0.9 * dt);
      clampView(); placeCamera();
      requestAnimationFrame(step);
    };
    const B = (act, label, title, cls) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.title = title; if (cls) b.className = cls;
      b.addEventListener('pointerdown', e => {
        e.stopPropagation(); e.preventDefault();
        try { if (nest.on) return; } catch (_) { return; }   // (the page still loading)
        anim = null; heroDrift = false;
        if (act === 'overhead') { clearTimeout(untip); flyTo({ x: view.x, z: view.z, dist: view.dist, az: view.az, tilt: 0.05 }, 1200); setTimeout(() => { tipped = false; syncTip(); }, 1250); return; }
        hold.act = act; hold.t = 0; b.setPointerCapture?.(e.pointerId); requestAnimationFrame(step);
      });
      const stop = () => { if (hold.act === act) hold.act = null; };
      b.addEventListener('pointerup', stop); b.addEventListener('pointercancel', stop); b.addEventListener('lostpointercapture', stop);
      return b;
    };
    const lab = t => { const d = document.createElement('div'); d.className = 'cplab'; d.textContent = t; return d; };
    // ▲▼ for height, as on the helm's Drone pad (Rise / Sink); ⤒ ⤓ for tilt, as on the Level / Overhead button
    pad.append(lab('HEIGHT'), B('higher', '▲', 'Go higher, at the same angle (hold)'), B('lower', '▼', 'Come down lower, at the same angle (hold)'),
      lab('TILT'), B('up', '⤒', 'Tilt toward the horizon (hold)'), B('down', '⤓', 'Tilt toward straight down (hold)'),
      B('overhead', 'Overhead', 'Look straight down', 'preset'));
    document.body.appendChild(pad);
    import('./padtips.js').then(m => m.attachPadTips(pad));   // (quick tips: the browser's own are slow, often stale, none on touch)
    setInterval(() => { let h = false; try { h = !!nest.on || birdOn(); } catch (_) {} if (pad.hidden !== h) pad.hidden = h; }, 400);   // (riding a vessel, or with the helicopter, has its own views)
  }
}
addEventListener('keydown', e => { if (e.target === document.body && (e.key === 't' || e.key === 'T') && !e.metaKey && !e.ctrlKey && !nest.on) { toggleTip(); e.preventDefault(); } });

// ── The whole bay, coarse ──
statusEl.textContent = EMPTY ? `Draining ${REG.name}…` : LOADING;
const [OW, OS, OE, ON] = OVERVIEW;
// The overview's photo in pieces (v1118, requested: the SF region out to Sacramento): one 4000 px photo over 140 km
// would be 35 m a pixel, so a wide overview is cut into pieces of at most 0.7°, each its own photo and mesh (each
// drawing only where its photo is, as a detail tile). A bay that size or smaller is one piece, as before.
const OV_COLS = Math.ceil((OE - OW) / 0.7 - 1e-9), OV_ROWS = Math.ceil((ON - OS) / 0.7 - 1e-9);
const ovPieces = [];
for (let i = 0; i < OV_COLS; i++) for (let j = 0; j < OV_ROWS; j++) {
  const w = OW + (OE - OW) * i / OV_COLS, e = OW + (OE - OW) * (i + 1) / OV_COLS, s = OS + (ON - OS) * j / OV_ROWS, n = OS + (ON - OS) * (j + 1) / OV_ROWS;
  const P = { rect: { west: w, east: e, south: s, north: n }, mesh: null, ph: null, mat: null, photoP: photo(w, s, e, n, OV_COLS * OV_ROWS > 1 ? 2600 : 4000, true) };   // (pieces a little smaller: six at 4000 px would want ~470 MB of GPU memory) P.photoP.catch(() => {});
  ovPieces.push(P);
}
const ovPieceAt = (lon, lat) => ovPieces.find(P => lon >= P.rect.west && lon <= P.rect.east && lat >= P.rect.south && lat <= P.rect.north) || ovPieces[0];
LOAD.start('terrain');
const ov = await demFor(OW, OS, OE, ON, false);
LOAD.done('terrain', null, `${ov.w}×${ov.h}`);
const airports = [];   // (the region's airports' ground, v1111: below, once the towns are listed)
const OV_STRIDE = ov.w * ov.h > 1.2e6 ? 2 : 1;
const ovMats = new Set();
for (const P of ovPieces) { P.mesh = gridMesh(ov, P.rect, OV_STRIDE, PLAIN, yOf); scene.add(P.mesh); }
const NO_TREES = REG.noTrees || [], inRing = (R, x, y) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > y) !== (R[j][1] > y) && x < (R[j][0] - R[i][0]) * (y - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; };
let parkTrees = null;   // (Central Park's own trees: parktrees3d.js, below)
let parkRocks = null;   // (Central Park's bedrock: parkrocks3d.js, below)
function heightAt(lon, lat) {
  for (const T of tiles) {
    if (T.state !== 'ready' || lon < T.w || lon >= T.e || lat < T.s || lat >= T.n) continue;
    const d = T.dem, c = Math.floor((lon - d.west) / d.dx), r = Math.floor((d.north - lat) / d.dy);
    return parkRocks ? parkRocks.at(wx(lon), wz(lat), d.elev[r * d.w + c]) : d.elev[r * d.w + c];
  }
  const c = Math.floor((lon - ov.west) / ov.dx), r = Math.floor((ov.north - lat) / ov.dy);
  return (c >= 0 && r >= 0 && c < ov.w && r < ov.h) ? ov.elev[r * ov.w + c] : -3;
}
// (each piece's photo, for a detail tile in it until the tile's own comes: v1049)
LOAD.start('photo', null, `0 of ${ovPieces.length}`);
{ let k = 0, bad = 0; const step = ok => { ok ? k++ : bad++; (k + bad === ovPieces.length ? (bad ? LOAD.fail : LOAD.done) : LOAD.start)('photo', null, ovPieces.length > 1 ? `${k} of ${ovPieces.length}` : bad ? 'failed' : ''); };
  for (const P of ovPieces) P.photoP.then(() => step(true), () => step(false)); }
for (const P of ovPieces) P.photoP.then(async ph => {
  ph.tex = await photoTexture(ph, renderer, ANISO, -3e6, ov, REG.campus ? () => 0 : null, BROADLEAF);
  const mat = campusOnly(paved(seabed(photoMat(ph, ANISO)))), m2 = await sliced(gridMeshJob(ov, ph, OV_STRIDE, ovPieces.length > 1 ? ownPhoto(mat) : mat, yOf), 0);
  P.ph = ph; P.mat = m2.material; ovMats.add(P.mat);
  scene.remove(P.mesh); P.mesh.geometry.dispose(); P.mesh = m2; scene.add(m2);
  for (const T of tiles) if (T.state === 'ready') sinkOverview(T, true, P);
}).catch(err => console.warn('[bay3d] overview photo failed', err));
// Lower the overview under a loaded detail tile (and restore it when the tile goes). Within `inset` of a tile's edge it
// stays up to cover the seam, unless the tile on the other side is loaded too: then it goes 3 m under, as it was level
// with the detail and flickered against it on flat ground (v1097, Echo Lake's grey band: a tile edge crosses the lake)
// (v1332, a sandy slope across the Victoria Memorial's steps: the overview's cells are ~150 m, and there one stood 7 m over
// the real ground) under the lowest of the detail round it, out to the overview's next cells
function sinkOverview(T, down, only = null) {
  const under = (lon, lat, y) => { for (const a of [-1, -0.5, 0, 0.5, 1]) for (const b of [-1, -0.5, 0, 0.5, 1]) { const h = heightAt(lon + a * ov.dx, lat + b * ov.dy); if (h < y) y = h; } return y; };
  for (const P of only ? [only] : ovPieces) {
  if (T.e < P.rect.west - 0.01 || T.w > P.rect.east + 0.01 || T.n < P.rect.south - 0.01 || T.s > P.rect.north + 0.01) continue;
  const pos = P.mesh.geometry.attributes.position, gidx = P.mesh.userData.gidx, inset = 0.0006;
  const gw = P.mesh.userData.gw, gh = P.mesh.userData.gh;
  for (let r = 0; r < gh; r++) {
  const la = ov.north - (Math.floor(gidx[r * gw] / ov.w) + 0.5) * ov.dy; if (la <= T.s - inset || la >= T.n + inset) continue;   // (a row nowhere near)
  for (let i = r * gw; i < (r + 1) * gw; i++) {
  const up = t => !!t && (t === T ? down : t.state === 'ready'), at = (lon, lat) => up(tileAt(lon, lat));
    const gi = gidx[i], gx = gi % ov.w, gy = (gi - gx) / ov.w;
    const lon = ov.west + (gx + 0.5) * ov.dx, lat = ov.north - (gy + 0.5) * ov.dy;
    if (lon <= T.w - inset || lon >= T.e + inset || lat <= T.s - inset || lat >= T.n + inset) continue;
    const t = tileAt(lon, lat), y = yOf ? yOf(ov.elev[gi]) : ov.elev[gi];
    if (up(t) && lon > t.w + inset && lon < t.e - inset && lat > t.s + inset && lat < t.n - inset) pos.setY(i, EMPTY ? -2000 : -40);
    else pos.setY(i, at(lon - inset, lat - inset) && at(lon + inset, lat - inset) && at(lon - inset, lat + inset) && at(lon + inset, lat + inset) ? under(lon, lat, y) - 3 : y);
  } }
  pos.needsUpdate = true;
  }
}

// ── Detail tiles: the helm view's grid (same edges, so the same cached downloads) ──
const TW = 0.07, TH = 0.045;
const tiles = [], tileIx = new Map(), TX0 = Math.floor(BAY[0] / TW) * TW, TY0 = Math.floor(BAY[1] / TH) * TH;
for (let x = TX0; x < BAY[2]; x += TW)
  for (let y = TY0; y < BAY[3]; y += TH) {
    const w = +x.toFixed(4), s = +y.toFixed(4), e = +(x + TW).toFixed(4), n = +(y + TH).toFixed(4);
    const T = { w, s, e, n, x0: wx(w), x1: wx(e), z0: wz(n), z1: wz(s), state: 'idle' };
    tiles.push(T); tileIx.set(`${Math.round((x - TX0) / TW)},${Math.round((y - TY0) / TH)}`, T);
  }
const rectDist = (T, px, pz) => Math.hypot(Math.max(T.x0 - px, 0, px - T.x1), Math.max(T.z0 - pz, 0, pz - T.z1));
const tileAt = (lon, lat) => {   // (the tile whose box holds it; its rounded edges can put it in the next one over)
  const ix = Math.floor((lon - TX0) / TW), iy = Math.floor((lat - TY0) / TH);
  for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) { const T = tileIx.get(`${ix + dx},${iy + dy}`); if (T && lon >= T.w && lon < T.e && lat >= T.s && lat < T.n) return T; }
  return null;
};
async function loadTile(T) {
  T.state = 'loading'; T.t0 = performance.now(); const gen = (T.gen = (T.gen || 0) + 1);
  try {
    const M = 0.0002;
    const photoP = photo(T.w, T.s, T.e, T.n, 4000, true); photoP.catch(() => {});
    const dem = await demFor(T.w - M, T.s - M, T.e + M, T.n + M, true);
    if (dem.partial) throw new Error('elevation download failed');   // (v1230: tried again shortly, not drawn as sea)
    if (cliffsP) await sliced(cliffDemJob(dem, (await cliffsP)?.lines), -1e6);   // (the Palisades as cliffs, rock-faced: v1191)
    if (T.state !== 'loading' || T.gen !== gen) return;
    const rect = { west: T.w, east: T.e, south: T.s, north: T.n };
    // until its own photo comes (the USDA service can take half a minute for a new one), the whole bay's photo and the
    // trees from it, coarser but the right colours, not bare green ground (v1049, requested: "bar harbor is looking a
    // little sparse")
    const OP = ovPieceAt((T.w + T.e) / 2, (T.s + T.n) / 2), ovPh = OP.ph;
    // (v1372: only a tile wholly on that photo: one across the seam of two drew nothing past it, and the sea stood in Boerum Hill's gardens)
    const interim = ovPh && !EMPTY && T.w > ovPh.west - 1e-4 && T.e < ovPh.east + 1e-4 && T.s > ovPh.south - 1e-4 && T.n < ovPh.north + 1e-4, mat0 = interim ? OP.mat : PLAIN, uvT = interim ? ovPh : rect;
    const mine = () => T.state === 'loading' && T.gen === gen, near = () => -1e6 + rectDist(T, view.x, view.z), ex = EXAG;   // (the ground before the buildings, the nearest first)
    if (interim) await addCanopyAway(dem, ovPh, () => 0, BROADLEAF);
    const full = await sliced(gridMeshJob(dem, rect, 1, mat0, yOf, uvT), near, mine), coarse = full && await sliced(gridMeshJob(dem, rect, 4, mat0, yOf, uvT), near, mine);
    if (!coarse || !mine()) { full?.geometry.dispose(); coarse?.geometry.dispose(); return; }
    Object.assign(T, { dem, mat: mat0, photo: 'pending', full, coarse }); if (interim) seatTrees(T); if (EXAG !== ex) queueMicrotask(remeshForExag);   // (the Depth slider moved meanwhile)
    T.full.visible = false; scene.add(T.full, T.coarse); sinkOverview(T, true); T.state = 'ready';
    tracks?.reheight(T.w, T.s, T.e, T.n);   // (the tracks' heights, on the detail ground: v1125)
    freeway?.reheight(T.w, T.s, T.e, T.n);
    photoP.then(async ph => {
      const still = () => T.state === 'ready' && T.gen === gen;
      if (!still()) return;
      ph.tex = await photoTexture(ph, renderer, ANISO, near, dem, () => 0, BROADLEAF);   // (and from it a forest mask only: the 3D trees give the forest its height here)
      if (!still()) { ph.tex.dispose(); return; }
      seatTrees(T);
      // (v1246, asked: "do the Bird's-eye shoreline next") the helm view's shore (v1243): rockweed, barnacled granite,
      // pocket beaches and ledge between the tides in the ground's own shader, and granite boulders along the
      // waterline, shown with the fine ground (from the drone or lower); not in Empty Bay, whose ground is the seabed,
      // nor the city bays (SF, New York, Boston), where low ground is filled land and streets, not ledge and weed
      const SHORE = !EMPTY && !REG.armchair && !REG.belowSea;
      const box = { west: ph.west, east: ph.east, south: ph.south, north: ph.north }; 
      const mat = campusOnly(treeShade(detailPhoto(ownPhoto(SHORE ? shoreShader(seabed(photoMat(ph, ANISO))) : paved(seabed(photoMat(ph, ANISO)))))));
      const full = await sliced(gridMeshJob(dem, ph, 1, mat, yOf), near, still), coarse = full && await sliced(gridMeshJob(dem, ph, 4, mat, yOf), near, still);
      if (coarse) await warm(full);
      if (!coarse || !still()) { full?.geometry.dispose(); coarse?.geometry.dispose(); mat.map.dispose(); mat.dispose(); return; }
      parkRocks?.drop(T); T.box = box; const wasNear = T.full.visible;
      scene.remove(T.full, T.coarse); T.full.geometry.dispose(); T.coarse.geometry.dispose();
      T.full = full; T.coarse = coarse; if (EXAG !== ex) queueMicrotask(remeshForExag);
      T.full.visible = wasNear; T.coarse.visible = !wasNear; scene.add(T.full, T.coarse);
      if (SHORE) {
        T.rocks = shoreRocks(dem, (x, y) => { const lon = dem.west + (x + 0.5) * dem.dx, lat = dem.north - (y + 0.5) * dem.dy;
          return lon < T.w || lon >= T.e || lat < T.s || lat >= T.n ? 0 : 1; }, (T.w + 200) * 1e4 + T.s * 1e3, { p: 0.6 });
        for (const r of T.rocks) r.visible = wasNear;
        if (T.rocks.length) scene.add(...T.rocks);
        T.ph = { west: ph.west, east: ph.east, south: ph.south, north: ph.north }; planPatches(T);
      }
      T.mat = mat; T.photo = 'done'; try { updateCredit(); } catch (_) {}   // (the photos' source, v1117)
    }).catch(err => { console.warn('[bay3d] photo failed', T, err); T.photo = 'failed'; });
  } catch (err) { if (T.gen !== gen) return; console.warn('[bay3d] tile failed', T, err); T.state = 'failed'; T.t0 = performance.now(); }
}
// Empty Bay's depth exaggeration changed: every loaded mesh's heights again from its grid, the sunk
// overview kept sunk under the loaded tiles
// Empty Bay's charted rocks, obstructions and wrecks (v931, requested): hazards.geojson's points, each kind one
// instanced mesh, standing on the seabed where it is (heightAt, deepened by EXAG like the seabed) and drawn
// bigger the farther off you are, so they can be found from up high. Water let back in hides them, as it would.
// Re-placed when tiles load, the Depth slider moves or the view zooms (updateHazards, from the frame's checks).
const hazards = { list: [], meshes: {}, key: '' };
let updateHazards = () => {};
// (v964, asked: "Aren't there any known shipwrecks in deeper water in Penobscot Bay?") plus the wrecks always
// under water, which hazards.geojson's build had left out (data/wrecks_submerged.geojson; INCIDENTS.md 2026-10-21)
if (EMPTY) Promise.all([getJSON(`./data/regions/${RID}/hazards.geojson`), getJSON('./data/wrecks_submerged.geojson').catch(() => ({ features: [] }))]).then(([fc, wr]) => {
  fc = { features: [...fc.features, ...wr.features] };
  const KIND = { 'underwater rock': 'rock', obstruction: 'obstruction', wreck: 'wreck' };
  const seen = new Set();
  for (const f of fc.features) {
    const kind = KIND[f.properties?.label]; if (!kind || f.geometry?.type !== 'Point') continue;
    const [lon, lat] = f.geometry.coordinates, cell = `${kind}|${Math.round(lon * 6000)},${Math.round(lat * 6000)}`;   // the same one on two charts: once (~15 m)
    if (seen.has(cell)) continue; seen.add(cell);
    let sd = Math.round(Math.abs(lon * 1e5 + lat * 7e4)) % 2147483646 + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    hazards.list.push({ kind, lon, lat, x: wx(lon), z: wz(lat), valsou: f.properties.valsou, watlev: f.properties.watlev, name: f.properties.name, turn: rnd() * Math.PI * 2, size: 0.8 + rnd() * 0.5 });
  }
  const geo = {
    rock: new THREE.DodecahedronGeometry(1, 0).scale(1, 0.62, 0.9),
    obstruction: new THREE.BoxGeometry(1.3, 0.9, 1.3),
    wreck: (() => {   // a small hull, keel down, broken off at the stern
      const sh = new THREE.Shape(); sh.moveTo(0, 1.6); sh.quadraticCurveTo(0.7, 0.6, 0.6, -1.3); sh.lineTo(-0.6, -1.3); sh.quadraticCurveTo(-0.7, 0.6, 0, 1.6);
      return new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -0.1, 0);
    })(),
  };
  const col = { rock: 0x625a50, obstruction: 0x6a6488, wreck: 0x9a5426 };
  for (const kind of Object.keys(geo)) {
    const items = hazards.list.filter(h => h.kind === kind);
    const m = new THREE.InstancedMesh(geo[kind], new THREE.MeshLambertMaterial({ color: col[kind] }), Math.max(1, items.length));
    m.count = items.length; m.frustumCulled = false; scene.add(m); hazards.meshes[kind] = { m, items };
  }
  const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  updateHazards = () => {
    const size = clamp(view.dist / 260, 1.5, 45);   // metres: small up close, findable from the heights
    const key = `${tiles.filter(T => T.state === 'ready').length}|${EXAG}|${Math.round(Math.log(size) * 8)}`;
    if (key === hazards.key) return; hazards.key = key; hazards.size = size;
    for (const { m, items } of Object.values(hazards.meshes)) {
      items.forEach((h, i) => {
        const big = h.kind === 'wreck' ? 1.8 : 1, s = size * h.size * big;
        h.y = yOf(Math.min(heightAt(h.lon, h.lat), 0));   // a rock charted on dry land sits at the tide line
        q.setFromAxisAngle(up, h.turn); sc.set(s, s, s); pv.set(h.x, h.y + s * 0.35, h.z);
        m.setMatrixAt(i, mat.compose(pv, q, sc));
      });
      m.instanceMatrix.needsUpdate = true;
    }
  };
  updateHazards();
}).catch(err => console.warn('[bay3d] hazards failed', err));
// what the depth readout says of the one under (or nearest within its size of) a point
function hazardNear(lon, lat) {
  let best = null, bd = Infinity;
  const x = wx(lon), z = wz(lat), r = Math.max(12, (hazards.size || 10) * 1.6);
  for (const h of hazards.list) { const d = Math.hypot(h.x - x, h.z - z); if (d < r && d < bd) { bd = d; best = h; } }
  if (!best) return '';
  const WAT = { 1: 'partly submerged at high water', 2: 'always dry', 3: 'always under water', 4: 'covers and uncovers', 5: 'awash' };
  const v = best.valsou, depth = v == null ? '' : v < 0 ? `dries ${Math.round(-v / 0.3048)} ft at low water` : `${Math.round(v / 0.3048)} ft over it at low water`;
  return [best.name || best.kind[0].toUpperCase() + best.kind.slice(1), depth, WAT[best.watlev]].filter(Boolean).join(' · ');
}
function remeshForExag() {
  const redo = (mesh, dem) => {
    if (!mesh) return;
    const pos = mesh.geometry.attributes.position, gidx = mesh.userData.gidx;
    for (let i = 0; i < gidx.length; i++) pos.setY(i, yOf(dem.elev[gidx[i]]));
    pos.needsUpdate = true; mesh.geometry.computeVertexNormals(); mesh.geometry.computeBoundingSphere();
  };
  for (const P of ovPieces) redo(P.mesh, ov);
  for (const T of tiles) if (T.state === 'ready') { redo(T.full, T.dem); redo(T.coarse, T.dem); sinkOverview(T, true); }
  for (const P of ovPieces) P.mesh.geometry.computeVertexNormals();
}
if (EMPTY) {
  const box = document.getElementById('exagbox'), inp = document.getElementById('exag'), out = document.getElementById('exagval');
  // Water level (v929, requested): let the sea back in, from empty to a little over sea level (NAVD 88, about
  // mean sea level; high water at Rockland is about +1.6 m). Its surface stands at the level, deepened by EXAG
  // like the seabed. ▲ Fill / ▼ Drain run it up or down over about 15 s. Not remembered: it opens empty.
  const lv = document.getElementById('wlevel'), lvOut = document.getElementById('wlevelval'), fillBtn = document.getElementById('wfill');
  if (lv) {
    const show = () => {
      lvOut.textContent = waterLevel <= WATER_MIN ? 'empty' : Math.abs(waterLevel) < 0.25 ? 'sea level' : `${waterLevel > 0 ? '+' : '−'}${Math.round(Math.abs(waterLevel) / 0.3048)} ft`;
      fillBtn.textContent = waterFill ? '❚❚' : waterLevel > -0.25 ? '▼ Drain' : '▲ Fill';
    };
    lv.addEventListener('input', () => { waterLevel = levelAt(Number(lv.value)); waterFill = 0; show(); });
    fillBtn.addEventListener('click', () => { waterFill = waterFill ? 0 : waterLevel > -0.25 ? -1 : 1; show(); });
    waterUI = () => { lv.value = String(Math.round(sliderAt(waterLevel))); show(); };
    show();
  }
  if (box) {
    box.hidden = false; inp.value = String(EXAG); out.textContent = `${EXAG}×`;
    inp.addEventListener('input', () => {
      EXAG = clampNum(Number(inp.value) || 1, 1, 10); EXAG_U.value = EXAG; out.textContent = `${EXAG}×`;
      try { localStorage.setItem(EXAG_KEY, String(EXAG)); } catch (_) {}
      remeshForExag();
    });
    for (const ev of ['pointerdown', 'wheel', 'touchstart']) box.addEventListener(ev, e => e.stopPropagation(), { passive: true });   // not a drag of the view
  }
  // Depth under the pointer (v930, requested): where the line of sight meets the terrain, marched along the ray
  // against heightAt (the meshes have ~600k triangles a tile, too many to pick through on every move) and
  // narrowed by halving; then that spot's true depth, and the water over it when the Water slider has let
  // some in. Mouse: follows the pointer. Touch: a tap shows it for a few seconds.
  const tip = document.createElement('div'); tip.id = 'depthtip'; tip.hidden = true; document.body.appendChild(tip);
  const surfY = (x, z) => yOf(heightAt(lonOf(x), latOf(z)));
  const terrainHit = (cx, cy) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction, at = k => [o.x + d.x * k, o.y + d.y * k, o.z + d.z * k];
    for (let prev = 0, k = 2, i = 0; i < 700 && k < 250000; i++) {
      const [x, y, z] = at(k);
      if (y <= surfY(x, z)) {
        let lo = prev, hi = k;
        for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2, [mx, my, mz] = at(m); if (my <= surfY(mx, mz)) hi = m; else lo = m; }
        const [hx, , hz] = at(hi); return { lon: lonOf(hx), lat: latOf(hz) };
      }
      if (y < -1500) return null;
      prev = k; k += Math.max(3, k * 0.015);
    }
    return null;
  };
  const ftOf = m => Math.round(m / 0.3048).toLocaleString();
  let tipAt = null, tipQueued = false, tipUntil = 0;
  const showTip = () => {
    tipQueued = false;
    const hit = tipAt && terrainHit(tipAt.x, tipAt.y);
    if (!hit) { tip.hidden = true; return; }
    const h = heightAt(hit.lon, hit.lat);
    let txt;
    if (h >= 0.5) txt = `Land · about ${ftOf(h)} ft up`;
    else if (h > -0.5) txt = 'At the tide line';
    else {
      txt = `<b>${ftOf(-h)} ft</b> deep <span>(${Math.round(-h)} m)</span>`;
      if (waterLevel > WATER_MIN && waterLevel > h) txt += `<br>under ${ftOf(waterLevel - h)} ft of water now`;
    }
    const hz = hazardNear(hit.lon, hit.lat);
    if (hz) txt += `<br><b>${hz}</b>`;
    tip.innerHTML = txt; tip.hidden = false; tip.dataset.at = `${hit.lat.toFixed(5)},${hit.lon.toFixed(5)},${h.toFixed(2)}`;   // (for tests)
    const w = tip.offsetWidth, hh = tip.offsetHeight;
    tip.style.left = Math.min(innerWidth - w - 8, tipAt.x + 16) + 'px';
    tip.style.top = Math.max(8, Math.min(innerHeight - hh - 8, tipAt.y - hh - 10)) + 'px';
  };
  const queueTip = () => { if (!tipQueued) { tipQueued = true; requestAnimationFrame(showTip); } };
  let downAt = null;
  sceneEl.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (drag) { tip.hidden = true; return; }
    tipAt = { x: e.clientX, y: e.clientY }; queueTip();
  });
  sceneEl.addEventListener('pointerleave', () => { if (performance.now() > tipUntil) tip.hidden = true; });
  sceneEl.addEventListener('pointerdown', e => { downAt = { x: e.clientX, y: e.clientY }; if (e.pointerType !== 'mouse') tip.hidden = true; });
  sceneEl.addEventListener('pointerup', e => {
    if (e.pointerType === 'mouse' || !downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8) return;
    tipAt = { x: e.clientX, y: e.clientY }; tipUntil = performance.now() + 3500; queueTip();
    setTimeout(() => { if (performance.now() >= tipUntil) tip.hidden = true; }, 3600);
  });
  addEventListener('wheel', () => { if (tipAt) queueTip(); }, { passive: true });
  const sub = document.querySelector('h1 small'); if (sub) sub.textContent = 'Empty Bay: the water drained away';
  document.getElementById('sailboat')?.setAttribute('hidden', '');   // nothing afloat to follow
  document.getElementById('credit').textContent = 'Land and seabed NOAA NCEI CUDEM · Photos USDA NAIP';
  const help = document.getElementById('help');
  if (help) help.textContent = 'Empty Bay: the bay with the water gone. Drag to move · Shift-drag to turn and tilt · scroll or pinch to zoom · Depth deepens the seabed · Water lets the sea back in (▲ Fill) · point (or tap) for the depth, and the charted rocks and wrecks';
}
function dropTile(T) {
  if (T.state === 'loading') { T.state = 'idle'; return; }
  if (T.state !== 'ready') return;
  scene.remove(T.full, T.coarse); T.full.geometry.dispose(); T.coarse.geometry.dispose();
  if (T.rocks) { for (const r of T.rocks) { scene.remove(r); r.dispose(); } T.rocks = null; }
  dropPatches(T); parkRocks?.drop(T);
  if (T.mat !== PLAIN && !ovMats.has(T.mat)) { T.mat.map.dispose(); T.mat.dispose(); }   // (the whole bay's is shared)
  sinkOverview(T, false);
  if (T.spots) { T.spots = null; treesDirty = true; }
  Object.assign(T, { state: 'idle', full: null, coarse: null, dem: null, mat: null, photo: null });
  tracks?.reheight(T.w, T.s, T.e, T.n);   // (back on the whole bay's ground)
  freeway?.reheight(T.w, T.s, T.e, T.n);
}
// ── 3D trees: one spruce per forested 10 m cell of a detail tile (from the photo, as in the
// helm view), on the bare-earth ground. Rebuilt as the view moves: every tree near the camera,
// thinning with distance (kept with chance (K/d)², the kept ones drawn wider to fill in), a
// tiered spruce up close and a plain cone beyond. ~60k trees at most.
const SP = 10;   // floats per tree: x, y, z, height, radius, turn, r, g, b, chance
// (v1118, a SMART train hidden in trees standing on her line: none within 9 m of a railway track, once the tracks are in)
let trackNear = null, roadNear = null, tracks = null, freeway = null;   // (tracks: the railway drawn, v1125, track3d.js; freeway: the freeways' traffic, v1145, traffic3d.js; not `traffic`, the boats')
// a tile's trees placed (again), in slices, the last asked for standing
async function seatTrees(T) {
  const dem = T.dem, k = T.seat = (T.seat || 0) + 1, on = () => T.seat === k && T.dem === dem;
  const S = await sliced(treeSpots(T, dem), () => -3e5 + rectDist(T, view.x, view.z), on);
  if (S && on()) { T.spots = S; treesDirty = true; }
}
const seatAll = () => { for (const T of tiles) if (T.state === 'ready' && T.dem?.canopy) seatTrees(T); treesDirty = true; };
// a town's trees where the lidar has them (REG.treesAt), in place of the photo's guess inside its boxes; turn 100 and up marks one, let stand by a road
let treesAt = null; const inTreesAt = (lon, lat) => treesAt && treesAt.boxes.some(([w, s, e, n]) => lon >= w && lon < e && lat >= s && lat < n);
if (REG.treesAt && !EMPTY) getJSON(`./data/trees/${REG.treesAt}.json`).then(d => { treesAt = d; seatAll(); }).catch(err => console.warn('[bay3d] trees', err));
function* treeSpots(T, dem) {
  let seed = Math.round((T.w + 200) * 1e4 + T.s * 1e3); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out = new Floats();
  for (let y = 1; y < dem.h - 1; y++) { if (y % 4 === 0) yield; for (let x = 1; x < dem.w - 1; x++) {
    const i = y * dem.w + x;
    if (REG.campus || dem.elev[i] <= 0.6 || dem.canopy[i] < 0.45 || dem.rock?.[i] > 0.25) continue;   // (none on a cliff's face: v1191)
    const lon = dem.west + (x + rnd()) * dem.dx, lat = dem.north - (y + rnd()) * dem.dy;
    if (lon < T.w || lon >= T.e || lat < T.s || lat >= T.n) continue;   // the overlap belongs to the neighbour
    if (NO_TREES.some(R => inRing(R, lon, lat))) { rnd(); rnd(); rnd(); rnd(); rnd(); rnd(); continue; }   // (v1359: open ground the photo's green would wood over)
    if (treesAt && inTreesAt(lon, lat)) continue;
    if (parkTrees?.covers(wx(lon), wz(lat))) { rnd(); rnd(); rnd(); rnd(); rnd(); rnd(); continue; }   // (a park with its own trees, each where it stands)
    if (trackNear?.(wx(lon), wz(lat), BROADLEAF ? 13 : 9) || roadNear?.(wx(lon), wz(lat), BROADLEAF ? 7 : 4)) { rnd(); rnd(); rnd(); rnd(); rnd(); rnd(); continue; }   // (v1163: a city's round crowns, up to 7 m across, kept off the track too: a cab looked into them)
    if (BROADLEAF) {   // a city's trees (v1032): shorter, round crowns, a lighter green
      const hgt = 7 + rnd() * 8;
      out.push(wx(lon), dem.elev[i] - 0.5, wz(lat), hgt, hgt * (0.36 + rnd() * 0.12), rnd() * 6.28,
        0.07 + rnd() * 0.05, 0.13 + rnd() * 0.07, 0.05 + rnd() * 0.03, rnd());
      continue;
    }
    const hgt = 9 + rnd() * 10;
    out.push(wx(lon), dem.elev[i] - 0.5, wz(lat), hgt, hgt * (0.19 + rnd() * 0.08), rnd() * 6.28,
      0.055 + rnd() * 0.035, 0.09 + rnd() * 0.05, 0.07 + rnd() * 0.03, rnd());
  } }
  if (treesAt) { const L = treesAt.trees, [w0, s0] = treesAt.boxes[0];
    for (let i = 0; i < L.length; i += 4) { if (i % 16000 === 0) yield; const lon = w0 + L[i] / 1e6, lat = s0 + L[i + 1] / 1e6; if (lon < T.w || lon >= T.e || lat < T.s || lat >= T.n || parkTrees?.covers(wx(lon), wz(lat))) continue;
      const x = Math.min(dem.w - 1, Math.max(0, Math.floor((lon - dem.west) / dem.dx))), y = Math.min(dem.h - 1, Math.max(0, Math.floor((dem.north - lat) / dem.dy))), g = dem.elev[y * dem.w + x]; if (!(g > 0.3)) continue;
      out.push(wx(lon), g - 0.3, wz(lat), L[i + 2] / 10, L[i + 3] / 10, 100 + rnd() * 6.28, 0.07 + rnd() * 0.05, 0.13 + rnd() * 0.07, 0.05 + rnd() * 0.03, rnd()); } }
  const S = yield* out.done(); parkRocks?.seat(S, SP); return S;
}
// what's about to be drawn for the first time, its shaders made ready beforehand, side by side in the graphics driver: asked
// for at its first drawing, the page waits on each in turn. Both ways it's drawn: in the view, and in the water's mirror
// (which has no tone mapping of its own, so shaders of its own). Never waited on for more than 3 s.
const mirrorish = new THREE.WebGLRenderTarget(1, 1);
async function warm(o) {
  try {
    const was = renderer.getRenderTarget(), ready = [renderer.compileAsync(o, camera, scene)];
    await Promise.race([ready[0], new Promise(ok => setTimeout(ok, 3000))]);
    renderer.setRenderTarget(mirrorish); try { ready.push(renderer.compileAsync(o, camera, scene)); } finally { renderer.setRenderTarget(was); }
    await Promise.race([ready[1], new Promise(ok => setTimeout(ok, 3000))]);
  } catch (err) { console.warn('[bay3d] shaders', err); }
}
const cellOf = (x, z) => (Math.floor(x / 4) + 1e6) * 4194304 + Math.floor(z / 4) + 2097152;   // (a 4 m cell as one number: a name spelt for every tree took a fifth of a second)
const roadCells = [];   // (v1263: no trees in a village's roads; townStreets)
const TREE_CAP = 60000, NEAR_TREE = 600;
const TREES = (() => {
  const { detailed, simple, mat } = BROADLEAF ? broadleaf() : spruce();
  const mk = geo => { const m = new THREE.InstancedMesh(geo, mat, TREE_CAP); m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  return { near: mk(detailed), far: mk(simple), K: 900, at: null, did: -1e9, tune: false };
})();
let treesDirty = false, treeFogCut = -Infinity;   // above a fog bank, trees standing in it are hidden (v871)
// (snow3d.js) a tree in winter: bare, its bark grey-brown, a little different each; about one in seven an evergreen
function winterTree(WT, A, i, d2, wide) {
  const u = Math.abs(Math.sin(A[i] * 12.99 + A[i + 2] * 78.23) * 43758.5) % 1, fir = u < 0.14, near = d2 < (fir ? 360000 : 62500), m = fir ? (near ? WT.firNear : WT.firFar) : near ? WT.near : WT.far; if (m.count >= m.instanceMatrix.count) return;
  const w = A[i + 4] * wide * (fir ? 0.62 : 1), M = m.instanceMatrix.array, C = m.instanceColor.array, k = m.count++, o = k * 16, c = Math.cos(A[i + 5]) * w, s = Math.sin(A[i + 5]) * w;
  M[o] = c; M[o + 2] = -s; M[o + 5] = A[i + 3]; M[o + 8] = s; M[o + 10] = c; M[o + 12] = A[i]; M[o + 13] = A[i + 1]; M[o + 14] = A[i + 2]; M[o + 15] = 1;
  const b = fir ? 0.8 + u * 3 : 0.8 + 0.5 * ((u * 7) % 1); C.set(fir ? [0.045 * b, 0.075 * b, 0.05 * b] : [0.115 * b, 0.10 * b, 0.088 * b], k * 3);
}
function updateTrees() {
  const cp = camera.position, on = view.dist < DETAIL_BELOW;
  const moved = !TREES.at || Math.hypot(cp.x - TREES.at.x, cp.y - TREES.at.y, cp.z - TREES.at.z) > Math.max(40, view.dist * 0.06);
  // (while the ground's coming in something changes several times a second, each time every tree again: at most every
  // 1.2 s then, unless you've moved)
  const due = treesDirty && (TREES.tune || performance.now() - TREES.did > 1200);
  if (parkTrees) { if (due && !TREES.tune) { parkTrees.dirty(); parkWater?.dirty(); } parkTrees.update(camera, on, treeFogCut); }
  if (!due && !moved) return;
  if (due) { treesDirty = TREES.tune = false; TREES.did = performance.now(); } TREES.at = cp.clone();
  let nN = 0, nF = 0; const WT = snow?.trees; if (WT) for (const m of Object.values(WT)) m.count = 0;   // (WT: the winter's trees, snow3d.js)
  if (on) {
    const R = clamp(view.dist * 2.4, 1500, 6000), K2 = TREES.K * TREES.K;
    for (const mesh of WT ? [] : [TREES.near, TREES.far]) mesh.instanceColor ||= new THREE.InstancedBufferAttribute(new Float32Array(TREE_CAP * 3).fill(1), 3);
    let wanted = 0;
    for (const T of tiles) {
      if (!T.spots || rectDist(T, view.x, view.z) > R) continue;
      const A = T.spots; if (A.rdN !== roadCells.length) { A.rd = new Uint8Array(Math.ceil(A.length / SP)); A.rdN = roadCells.length; } const rd = A.rd;   // (each tree's answer kept until there are more roads)
      for (let i = 0; i < A.length; i += SP) {
        const dx = A[i] - cp.x, dy = A[i + 1] - cp.y, dz = A[i + 2] - cp.z, d2 = dx * dx + dy * dy + dz * dz;
        const keep = d2 < K2 ? 1 : K2 / d2;
        if (A[i + 9] > keep || A[i + 1] < treeFogCut) continue;
        if (CLEARINGS.length && inClearing(A[i], A[i + 2])) continue;   // (v1260: a landmark's lawn)
        if (roadCells.length && A[i + 5] < 50) { const j = i / SP; if (!rd[j]) { const x = A[i], z = A[i + 2], k = cellOf(x, z); rd[j] = roadCells.some(C => C.at ? C.at(x, z) : C.has(k)) ? 2 : 1; } if (rd[j] === 2) continue; }
        { const ex = A[i] - view.x, ez = A[i + 2] - view.z; if (ex * ex + ez * ez > R * R) continue; }
        wanted++;
        if (WT) { winterTree(WT, A, i, d2, Math.min(2.5, 1 / Math.sqrt(keep))); continue; }
        const near = d2 < NEAR_TREE * NEAR_TREE, mesh = near ? TREES.near : TREES.far, k = near ? nN : nF;
        if (k >= TREE_CAP) continue;
        const wide = Math.min(2.5, 1 / Math.sqrt(keep));
        // (written straight in: turned about the upright, scaled, stood in its place)
        const M = mesh.instanceMatrix.array, o = k * 16, w = A[i + 4] * wide, c = Math.cos(A[i + 5]) * w, s = Math.sin(A[i + 5]) * w;
        M[o] = c; M[o + 2] = -s; M[o + 5] = A[i + 3]; M[o + 8] = s; M[o + 10] = c; M[o + 12] = A[i]; M[o + 13] = A[i + 1]; M[o + 14] = A[i + 2]; M[o + 15] = 1;
        const C = mesh.instanceColor.array, j = k * 3; C[j] = A[i + 6]; C[j + 1] = A[i + 7]; C[j + 2] = A[i + 8];
        if (near) nN++; else nF++;
      }
    }
    // keep the total near the cap: thin harder next time if over, less if well under
    if (wanted > TREE_CAP * 1.6) TREES.K *= 0.85; else if (wanted < TREE_CAP * 0.6 && TREES.K < 1800) { TREES.K *= 1.15; treesDirty = TREES.tune = true; }
  }
  if (WT) for (const m of Object.values(WT)) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  for (const [mesh, n] of [[TREES.near, nN], [TREES.far, nF]]) {
    mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
}

// (v1253, Camden round 5) NOAA's 3 m topobathy for the shore, as the helm view has had since v1245: the 10 m ground drew
// every shore as a staircase of 7 m steps, an island's edge as a ramp. Under the drone (the view's centre within
// PATCH_M), each 1/120th of a tile with shore in it gets the finer ground, its own rocks, and the trees re-seated on it.
const PW = TW / 12, PH = TH / 10, PATCH_M = 1200, PRES = 0.00003;
let patchLoading = 0;
function planPatches(T) {
  const dem = T.dem, E = dem.elev, W = dem.w; T.patches = [];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 10; j++) {
    const w = T.w + i * PW, e = w + PW, s = T.s + j * PH, n = s + PH;
    const x0 = Math.max(1, Math.floor((w - dem.west) / dem.dx)), x1 = Math.min(W - 2, Math.ceil((e - dem.west) / dem.dx));
    const y0 = Math.max(1, Math.floor((dem.north - n) / dem.dy)), y1 = Math.min(dem.h - 2, Math.ceil((dem.north - s) / dem.dy));
    let shore = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = y * W + x;
      if (E[k] > -2.5 && (E[k - 1] <= -2.5 || E[k + 1] <= -2.5 || E[k - W] <= -2.5 || E[k + W] <= -2.5)) shore++;
    }
    if (shore >= 3) T.patches.push({ w, s, e, n, x0: wx(w), x1: wx(e), z0: wz(n), z1: wz(s), state: 'idle', meshes: [] });
  }
}
function skirtOf(mesh) {   // a curtain hanging 6 m from the patch's edge, so no gap shows where it meets the 10 m ground
  const { gw, gh } = mesh.userData, P = mesh.geometry.attributes.position, U = mesh.geometry.attributes.uv, ring = [];
  for (let x = 0; x < gw; x++) ring.push(x);
  for (let y = 1; y < gh; y++) ring.push(y * gw + gw - 1);
  for (let x = gw - 2; x >= 0; x--) ring.push((gh - 1) * gw + x);
  for (let y = gh - 2; y >= 0; y--) ring.push(y * gw);
  const pos = [], uv = [], idx = [];
  ring.forEach((v, k) => { pos.push(P.getX(v), P.getY(v), P.getZ(v), P.getX(v), P.getY(v) - 6, P.getZ(v)); uv.push(U.getX(v), U.getY(v), U.getX(v), U.getY(v));
    if (k) { const a = 2 * (k - 1), b = 2 * k; idx.push(a, a + 1, b, b, a + 1, b + 1, a, b, a + 1, b, b + 1, a + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, mesh.material);
}
async function loadPatch(T, P) {
  P.state = 'loading'; const gen = T.gen, full = T.full;
  try {
    const g = await readTopobathy(P.w - 2 * PRES, P.s - 2 * PRES, P.e + 2 * PRES, P.n + 2 * PRES, PRES);
    if (T.state !== 'ready' || T.gen !== gen || T.full !== full || !T.patches?.includes(P)) return;
    let land = 0; for (const v of g.elev) if (v > 0.5) land++;
    if (land < 20) { P.state = 'done'; return; }   // (no topobathy here: keep the 10 m ground)
    const mesh = gridMesh(g, { west: P.w, east: P.e, south: P.s, north: P.n }, 1, T.mat, null, T.ph);
    P.meshes.push(mesh, skirtOf(mesh));
    const at = (x, z) => { const fx = Math.max(0, Math.min(g.w - 1.001, ((x / MX + LON0) - g.west) / g.dx - 0.5)), fy = Math.max(0, Math.min(g.h - 1.001, (g.north - (LAT0 - z / MY)) / g.dy - 0.5));
      const ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, E = g.elev, k = iy * g.w + ix;
      return (E[k] * (1 - tx) + E[k + 1] * tx) * (1 - ty) + (E[k + g.w] * (1 - tx) + E[k + g.w + 1] * tx) * ty; };
    const inP = (x, z) => x >= P.x0 && x < P.x1 && z >= P.z0 && z < P.z1;
    // sink the 10 m ground under it (its vertices a little inside the patch's edge), and take its rocks out
    const pos = T.full.geometry.attributes.position, ix0 = P.x0 + 4, ix1 = P.x1 - 4, iz0 = P.z0 + 4, iz1 = P.z1 - 4;
    for (let v = 0; v < pos.count; v++) { const x = pos.getX(v), z = pos.getZ(v); if (x > ix0 && x < ix1 && z > iz0 && z < iz1) pos.setY(v, -40); }
    pos.needsUpdate = true;
    const m4 = new THREE.Matrix4(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (const im of T.rocks || []) { let hit = false; for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); if (inP(m4.elements[12], m4.elements[14])) { im.setMatrixAt(i, zero); hit = true; } } if (hit) im.instanceMatrix.needsUpdate = true; }
    if (T.spots) { const S = T.spots; for (let i = 0; i < S.length; i += 10) if (inP(S[i], S[i + 2])) { const y = at(S[i], S[i + 2]); if (y < 1.2) S[i + 3] = 0; else S[i + 1] = y - 0.5; } treesDirty = true; }
    P.meshes.push(...shoreRocks(g, (x, y) => { const lon = g.west + (x + 0.5) * g.dx, lat = g.north - (y + 0.5) * g.dy; return lon >= P.w && lon < P.e && lat >= P.s && lat < P.n ? 1 : 0; },
      Math.round(P.w * 1e5 + P.s * 1e4), { wl: 0, p: 0.8 }));   // (on 3 m cells, without the stretches, 0.7 strung a necklace of boulders round an island)
    for (const m of P.meshes) m.visible = T.full.visible;
    scene.add(...P.meshes);
    P.state = 'done';
  } catch (err) { console.warn('[bay3d] shore patch', err); P.state = 'failed'; }
}
function dropPatches(T) {
  for (const P of T.patches || []) { scene.remove(...P.meshes); for (const m of P.meshes) { if (m.isInstancedMesh) m.dispose(); else m.geometry.dispose(); } P.meshes = []; }
  T.patches = null;
}
function updatePatches() {
  const pend = [], near = view.dist < 1500 || nest.on;
  for (const T of tiles) {
    if (T.state !== 'ready' || !T.patches) continue;
    for (const P of T.patches) { for (const m of P.meshes) m.visible = T.full.visible; if (near && P.state === 'idle' && T.full.visible && rectDist(P, view.x, view.z) < PATCH_M) pend.push([T, P]); }
  }
  pend.sort((a, b) => rectDist(a[1], view.x, view.z) - rectDist(b[1], view.x, view.z));
  while (patchLoading < 2 && pend.length) { const [T, P] = pend.shift(); patchLoading++; loadPatch(T, P).finally(() => { patchLoading--; }); }
}

// A park's bedrock as it is (asked of Central Park: "make it super realistic. Let's start with the rock formations"): the real
// outcrops from lidar and photos, in place of the 10 m ground there (parkrocks3d.js; design/parks/build_rocks.py)
if (REG.parkRocks && !EMPTY && !NYCLIVE) import('./parkrocks3d.js').then(m => m.makeParkRocks({ scene, url: `./data/rocks/${REG.parkRocks}`, tiles, wx, wz, aniso: ANISO,
  wrap: (map, rock) => { const m2 = new THREE.MeshLambertMaterial({ map }); return treeShade(detailPhoto(ownPhoto(rock || !REG.cityGround ? seabed(m2) : cityShader(seabed(m2), PARK_IN(), true))), rock); } })).then(p => {
  parkRocks = p; for (const T of tiles) if (T.spots) p.seat(T.spots, SP); treesDirty = true; try { updateCredit(); } catch (_) {}
}).catch(err => console.warn('[bay3d] park rocks', err));
// and its trees (asked: "start on the trees"): each one where the city's lidar has it (parktrees3d.js; design/parks/build_trees.py)
if (REG.parkTrees && !EMPTY && !NYCLIVE) Promise.all([import('./parktrees3d.js'), pondsP]).then(([m, P]) => m.makeParkTrees({ scene, renderer, shrubs: P && { list: P[1].shrubs, west: P[1].west, south: P[1].south }, sun: () => dl.position, shade: SHADE, url: `./data/trees/${REG.parkTrees}`, wx, wz, aniso: ANISO,
  ground: (x, z) => tiles.some(T => T.state === 'ready' && x >= T.x0 && x < T.x1 && z >= T.z0 && z < T.z1) ? heightAt(lonOf(x), latOf(z)) : null })).then(p => {
  parkTrees = p; seatAll(); try { updateCredit(); } catch (_) {}
}).catch(err => console.warn('[bay3d] park trees', err));
// and its lakes and ponds (asked: "start on the Lake"): their real shores and levels, mirroring what's round them (parkwater3d.js)
const drawnGround = (x, z) => {   // the ground as the fine tile draws it (gridMesh's two triangles a cell)
  const T = tiles.find(T => T.state === 'ready' && x >= T.x0 && x < T.x1 && z >= T.z0 && z < T.z1); if (!T) return null;
  const d = T.dem, fx = clamp((lonOf(x) - d.west) / d.dx - 0.5, 0, d.w - 1.001), fy = clamp((d.north - latOf(z)) / d.dy - 0.5, 0, d.h - 1.001), c = fx | 0, r = fy | 0, u = fx - c, v = fy - r, i = r * d.w + c, E = d.elev, a = E[i], b = E[i + 1], e = E[i + d.w], f = E[i + d.w + 1];
  return u + v < 1 ? a + (b - a) * u + (e - a) * v : f + (e - f) * (1 - u) + (b - f) * (1 - v); };
let parkWater = null, pondFrame = 0;
// and Bow Bridge over the Lake (v1346; parkbridges3d.js): walkable, between its railings
let parkBridges = null;
if (REG.parkBridges && !EMPTY && !NYCLIVE) import('./parkbridges3d.js').then(m => { parkBridges = m.makeParkBridges({ scene, wx, wz }); }).catch(err => console.warn('[bay3d] park bridges', err));

const DETAIL_BELOW = 7000;   // camera distance under which 10 m tiles load
function updateTiles() {
  const R = clamp(view.dist * 1.1, 2500, 6500), low = view.dist < DETAIL_BELOW;
  for (const T of tiles) {
    const d = rectDist(T, view.x, view.z);
    if (T.state === 'ready') { const fine = d < 2500 && (view.dist < 3500 || nest.on); T.full.visible = fine; T.coarse.visible = !fine; if (T.rocks) for (const r of T.rocks) r.visible = fine; }   // (v1193: riding, the ground round her is the fine one: a bus's cab had driven on the 40 m ground, a green blur)
    if ((d > R + 4000 || view.dist > DETAIL_BELOW * 2) && (T.state === 'ready' || T.state === 'loading')) dropTile(T);
  }
  if (low) {
    const want = tiles.filter(T => T.state === 'idle' && rectDist(T, view.x, view.z) < R).sort((a, b) => rectDist(a, view.x, view.z) - rectDist(b, view.x, view.z));
    // two at a time, counting only tiles still loading (v1118: a tile dropped while its elevation download hung kept
    // its slot, and once two had, no detail loaded again: Windsor stayed blurred); one stuck 90 s is tried again
    const now = performance.now(); let n = 0;
    for (const T of tiles) if (T.state === 'loading') { if (now - T.t0 > 90000) T.state = 'idle'; else n++; }
    for (const T of tiles) if (T.state === 'failed' && now - T.t0 > 20000) T.state = 'idle';   // (v1230: a failed one, tried again)
    while (n < 2 && want.length) { loadTile(want.shift()); n++; }
  }
  const near = tiles.filter(T => rectDist(T, view.x, view.z) < 2500);
  const busy = low && near.some(T => T.state === 'loading' || (T.state === 'ready' && T.photo === 'pending'));
  loadingEl.textContent = near.some(T => T.state === 'loading') ? 'Loading detail…' : 'Loading aerial photos…';
  loadingEl.hidden = (!busy && !townsLoading) || LOAD.showing;
  // (v1169) the loading list's close-up ground and buildings: the tiles round the view, and the towns coming in
  if (low) { const want = near.length, ready = near.filter(T => T.state === 'ready').length; (busy ? LOAD.start : LOAD.done)('detail', null, want ? `${ready} of ${want}` : ''); }
  else LOAD.done('detail', null, 'from closer in');
  const tReady = townList.filter(t => t.state === 'ready').length;
  if (townsLoading) LOAD.start('towns', null, `${tReady} areas, ${townsLoading} coming`); else if (performance.now() > 9000 || tReady) LOAD.done('towns', null, tReady ? `${tReady} area${tReady > 1 ? 's' : ''}` : 'none near');
}

// ── Towns: listed from index.json, buildings built when you come near ──
let townsLoading = 0;
const townList = (await getJSON('./data/buildings/index.json').catch(() => [])).filter(t => { const [w, s, e, n] = t.bbox; return (!t.region || t.region === RID) && e > OVERVIEW[0] && w < OVERVIEW[2] && n > OVERVIEW[1] && s < OVERVIEW[3]; }).map(t => {
  const [w, s, e, n] = t.bbox, lon = (w + e) / 2, lat = (s + n) / 2;
  return { ...t, id: t.file.replace(/\.json$/, ''), short: t.name.split(/, | and /)[0], lon, lat, x: wx(lon), z: wz(lat), group: null, state: 'idle', credit: '' };
}).sort((a, b) => a.short.localeCompare(b.short));
// the Maine State ferry slips (v943, below), placed once the ferries are loaded; a town's own piers that stand
// where a slip does give way to it
const slips = [];
let slipsReadyResolve; const slipsReady = new Promise(r => { slipsReadyResolve = r; setTimeout(r, 8000); });
const creditEl = document.getElementById('credit');
// the help line sits above the credits, however many lines they take (v1045: they overlapped on a laptop)
try { new ResizeObserver(() => document.documentElement.style.setProperty('--credit-h', creditEl.offsetHeight + 'px')).observe(creditEl); } catch (_) {}
try { const sc = document.getElementById('scale'); new ResizeObserver(() => document.documentElement.style.setProperty('--scale-h', sc.offsetHeight + 'px')).observe(sc); } catch (_) {}   // (the flyover's bar sits above it on a phone: v1046)
let bridges = null, onBridges = null;   // (v1020, below; onBridges: the Bridges list, v1047)
// the version, first on the credits line, bottom left (v1073: "I don't see the version number on the page"; v1074: "put
// it in the bottom left corner")
const VER = (self.BIRDSEYE_VERSION || self.APP_VERSION) ? `${self.BIRDSEYE_VERSION || self.APP_VERSION} · ` : '';   // (v1153: Bird's-eye's own: birdseye_version.js)
creditEl.textContent = VER + creditEl.textContent;
function updateCredit() {
  const shown = townList.filter(t => t.group);
  creditEl.textContent = VER + (REG.armchair && !REG.campus && !EMPTY && !NYCLIVE ? OPENWATERS_CREDIT + ' · ' : '') + (EMPTY ? 'Land and seabed NOAA NCEI CUDEM · Photos USDA NAIP' : REG.credit ? REG.credit : `Elevation USGS 3DEP · Photos ${PHOTO_SOURCES.has('usgs') && !PHOTO_SOURCES.has('naip') ? 'USGS The National Map' : PHOTO_SOURCES.has('usgs') ? 'USDA NAIP, USGS The National Map' : 'USDA NAIP'}${PHOTO_SOURCES.has('maine') ? ', Maine GeoLibrary' : ''}${PHOTO_SOURCES.has('nys') ? ', NYS ITS' : ''}`) + (parkRocks ? ' · ' + parkRocks.credit : '') + (parkTrees ? ' · ' + parkTrees.credit : '') + (parkWater ? ' · ' + parkWater.credit : '') + (bridges ? ' · ' + bridges.credit : '') + (freeway ? ' · ' + freeway.credit : '') + (airports.length ? ' · ' + airports[0].credit : '') + (shown.length ? ' · Buildings © OpenStreetMap contributors' + (shown.some(t => /Microsoft/.test(t.credit)) ? ', Microsoft' : '') + (shown.some(t => /NYC Open Data/.test(t.credit)) ? ', NYC Open Data' : '') : '');
}
// An airport's ground (v1111, requested: "let's add lots of detail to San Francisco Airport"; airport3d.js): her
// runways and their markings, taxiways, aprons, lights, jet bridges, tower, AirTrain, set on the 10 m elevation the
// detail tiles use (the overview's is too coarse: her runways would sink into it in places)
if (!EMPTY) for (const id of REG.airports || []) (async () => {
  LOAD.start('airport');
  try {
    const d = await getJSON(`./data/airports/${id}.json`), all = [...d.runways.flatMap(r => r.ends), ...d.aprons.flat(), ...d.lightPiers.flatMap(p => p.pts)];
    const w = Math.min(...all.map(p => p[0])) - 0.004, e = Math.max(...all.map(p => p[0])) + 0.004, s = Math.min(...all.map(p => p[1])) - 0.004, n = Math.max(...all.map(p => p[1])) + 0.004;
    const dem = await demFor(w, s, e, n, true);
    const hAt = (lon, lat) => { const c = (lon - dem.west) / dem.dx - 0.5, r = (dem.north - lat) / dem.dy - 0.5; if (c < 0 || r < 0 || c >= dem.w - 1 || r >= dem.h - 1) return heightAt(lon, lat);
      const ci = Math.floor(c), ri = Math.floor(r), fc = c - ci, fr = r - ri, i = ri * dem.w + ci, E = dem.elev;
      return (E[i] * (1 - fc) + E[i + 1] * fc) * (1 - fr) + (E[i + dem.w] * (1 - fc) + E[i + dem.w + 1] * fc) * fr; };
    const ap = AC.makeAirport({ data: d, wx, wz, heightAt: hAt }); ap.credit = d.credit; scene.add(ap.group); airports.push(ap); updateCredit(); LOAD.done('airport', null, id.toUpperCase());
  } catch (err) { LOAD.fail('airport', null, 'failed'); console.warn('[bay3d] airport', id, err); }
})();
const arriving = [];   // (a district's pieces, one brought in a frame: frame())
// (a city's walls, roofs and streets are over a gigabyte of numbers, needed only until the graphics card has them: let go then)
const slim = g => { if (REG.cityWalls) g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position?.count > 3000) {
  if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();   // (measured first: the Lake's mirror asks how big things are, long after)
  for (const a of [...Object.values(o.geometry.attributes), o.geometry.index]) a?.onUpload(function () { this.array = null; }); } }); return g; };
// one piece a frame goes to the graphics card, in the picture or not: left till it's looked at, a turn of the head sent them all at once
let landed = [];
function arrive(count = 1) {
  for (const [m, cull] of landed) m.frustumCulled = cull; landed = [];
  for (let k = arriving.length; k-- > 0;) { let p = arriving[k]; while (p.parent) p = p.parent; if (p !== scene) arriving.splice(k, 1); }   // (not those of a district let go of since)
  while (count-- > 0 && arriveOne());
}
function arriveOne() {
  let i = -1, near = Infinity;   // (the nearest first)
  arriving.forEach((m, k) => { for (let p = m.parent; p; p = p.parent) if (!p.visible) return; const c = m.geometry.boundingSphere?.center, d = c ? Math.hypot(c.x - view.x, c.z - view.z) : 0; if (d < near) { near = d; i = k; } }); if (i < 0) return false;
  const m = arriving.splice(i, 1)[0]; landed.push([m, m.frustumCulled]); m.visible = true; m.frustumCulled = false; return true;
}
// a district's streets the same, from when they're first shown
function showStreets(t) {
  const on = t.streets.visible = streetsShown(t), n = t.streets.children.length; if (!on || RID === 'london' || t.streetsUp === n) return; t.streetsUp = n;   // (London's come in whole)
  t.streets.traverse(o => { if (o.isMesh && !o.parent.isLOD && !o.userData.up) {   // (not the clumps of trees, cars and lamps: their LOD shows them itself, and hundreds in the queue kept the buildings behind them waiting for minutes)
    o.userData.up = true; if (o.visible) { o.visible = false; arriving.push(o); } } });
}
async function loadTown(t) {
  t.state = 'loading'; townsLoading++; const gen = (t.gen = (t.gen || 0) + 1);
  try {
    const T = t.data || (t.data = await getJSON(`./data/buildings/${t.file}`));
    if (t.state !== 'loading' || t.gen !== gen) return;
    await slipsReady; if (t.state !== 'loading' || t.gen !== gen) return;
    const near = pr => slips.some(sl => pr.p.some(([lo, la]) => inSlip(sl, wx(lo), wz(la))));   // (within a slip's piers, v949)
    const mine = () => t.state === 'loading' && t.gen === gen, pri = () => Math.hypot(t.x - view.x, t.z - view.z);   // (the nearest district first)
    if (RID === 'london') { ldnP ??= import('./ldnhouses3d.js').then(useCity); await ldnP; }   // (its own houses: before its first district's walls are made)
    if (REG.cityWalls && T.buildings.some(b => b.w)) { useCity(await import('./nycwalls3d.js')); if (!mine()) return; }   // (New York's brownstones, walk-ups and roofs)
    const group = await sliced(buildTownJob(slips.length ? { ...T, piers: T.piers.filter(pr => !near(pr)) } : T), pri, mine);
    const roofs = group && await sliced(roofGrid(T), pri, mine), foot = roofs && await sliced(footIndex(T), pri, mine);
    if (foot && mine()) await warm(group);
    if (!foot || !mine()) { if (group) disposeGroup(group); return; }
    t.group = group;
    for (const h of moorings?.harbors || []) if (h.spots && Math.hypot(h.x - t.x, h.z - t.z) < 4000) moorings.relayout(h);   // lay them out again clear of its piers
    if (T.buildings.some(b => b.lm)) treesDirty = true;   // (its landmarks' clearings, v1260)
    t.lmLbl = T.buildings.filter(b => b.lbl).map(b => { const [lo, la] = b.at || b.in?.at || b.ch?.[0]?.[0] || b.p[0]; return { text: b.n, x: wx(lo), y: (b.g || 0) + Math.max(b.r || 0, 4) + 6, z: wz(la) }; });   // (v1260: its landmarks' names, close in)
    t.roofs = roofs;   // (for the ride cameras, v1140)
    t.foot = foot;   // (v1194: a bus's street cameras, wall by wall)
    for (const m of t.group.children) if (m.userData.part) { slim(m); m.visible = false; arriving.push(m); }
    t.credit = T.credit || ''; scene.add(t.group); t.state = 'ready'; updateCredit();
    if ((REG.streets && AC?.makeStreets) || t.roads) townStreets(t, T).catch(err => console.warn('[bay3d] streets', t.file, err));   // (v1263: a town with its streets built, index.json "roads": 1, loads only streets3d.js)
  } catch (err) { console.warn('[bay3d] town', t.file, err); if (t.gen === gen) t.state = 'failed'; }
  finally { townsLoading--; }
}
// (v1193) a town's streets (streets3d.js, www/data/streets/; regions3d.js streets): laid on the 10 m ground, as the detail
// tiles draw it (its own download of the town's box, interpolated); shown only where that ground is (close in, or riding)
let furnP = null, ldnP = null;
let streetsMod = null;
async function townStreets(t, T) {
  const group0 = t.group, get = () => getJSON(`./data/streets/${t.file}`).catch(e => /^Could not load/.test(e?.message) ? null : undefined); let data = await get();
  for (const s of [2, 6, 20]) { if (data !== undefined || t.group !== group0) break; await new Promise(ok => setTimeout(ok, s * 1000)); data = await get(); }   // (a fetch dropped: asked again, or the district stood without its streets)
  if (!data?.ways?.length || !t.group || t.group !== group0) return;
  t.lanes = laneIndex(data);   // (v1194: where the buses drive)
  t.streetRaw = data;   // (v1214: for walking directions, kept)
  t.junctions = junctionsOf(data);   // (v1209: the cross streets, for a followed bus's street signs)
  if (REG.cityWalls && !streetsShown(t, 3500)) { await new Promise(ok => { t.wake = ok; }); if (!t.group || t.state !== 'ready' || t.streetRaw !== data) return; }   // (laid once she's near: a hundred and sixty megabytes of streets too far off to show)
  const [w, s, e, n] = T.bbox, M = 0.003, dem = await demFor(w - M, s - M, e + M, n + M, true);
  if (cliffsP) await sliced(cliffDemJob(dem, (await cliffsP)?.lines), -1e5);
  if (!t.group || t.state !== 'ready') return;
  const hAt = (lon, lat) => { const c = (lon - dem.west) / dem.dx - 0.5, r = (dem.north - lat) / dem.dy - 0.5; if (c < 0 || r < 0 || c >= dem.w - 1 || r >= dem.h - 1) return heightAt(lon, lat);
    const ci = Math.floor(c), ri = Math.floor(r), fc = c - ci, fr = r - ri, i = ri * dem.w + ci, E = dem.elev;
    if (REG.cityWalls) {   // (New York: on the ground's own triangles (gridMesh's), and a little over it where it bends sharply between them: it came up through the roads on the Palisades' slopes and beside the expressways' cuttings)
      const W = dem.w, bend = k => k < W || k >= E.length - W ? 0 : Math.max(0, 2 * E[k] - E[k - 1] - E[k + 1], 2 * E[k] - E[k - W] - E[k + W], 2 * E[k] - E[k - W + 1] - E[k + W - 1]);
      const y = fc + fr <= 1 ? E[i] + (E[i + 1] - E[i]) * fc + (E[i + W] - E[i]) * fr : E[i + W + 1] + (E[i + W] - E[i + W + 1]) * (1 - fc) + (E[i + 1] - E[i + W + 1]) * (1 - fr);
      return y + Math.min(1.2, 0.14 * ((bend(i) * (1 - fc) + bend(i + 1) * fc) * (1 - fr) + (bend(i + W) * (1 - fc) + bend(i + W + 1) * fc) * fr));
    }
    return (E[i] * (1 - fc) + E[i + 1] * fc) * (1 - fr) + (E[i + dem.w] * (1 - fc) + E[i + dem.w + 1] * fc) * fr; };
  // (v1200) the region's bus shelters and newsstands (NYC Open Data; design/streets/build_furniture.py), the area's own
  furnP ??= getJSON(`./data/streets/furniture-${RID}.json`).catch(() => null);
  const F = await furnP, inT = ([lo, la]) => lo >= w - M && lo <= e + M && la >= s - M && la <= n + M;
  const furn = F ? { shelters: F.shelters.filter(inT), newsstands: F.newsstands.filter(inT) } : null;
  if (!t.group || t.state !== 'ready') return;
  const makeStreetsJob = AC?.makeStreetsJob || (await (streetsMod ??= import('./streets3d.js'))).makeStreetsJob; if (!t.group || t.state !== 'ready') return;
  if (t.roads) {   // (v1263) a village's roads: 4 m cells the roadway and its sidewalks cover, kept clear of the photo's trees
    const C = new Set();
    for (const r of data.ways) { const R = r.w / 2 + (r.sw ? r.k || 4.2 : 0.5), P = r.p.map(([lo, la]) => [wx(lo), wz(la)]);
      for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az);
        for (let u = 0; u <= L; u += 2) { const x = ax + (bx - ax) * u / (L || 1), z = az + (bz - az) * u / (L || 1);
          for (let dx = -R; dx <= R; dx += 2) for (let dz = -R; dz <= R; dz += 2) if (dx * dx + dz * dz <= R * R) C.add(cellOf(x + dx, z + dz)); } } }
    roadCells.push(C); treesDirty = true;
  }
  const city = data.style === 'uk' ? await import('./ldnstreets3d.js') : null; if (!t.group || t.state !== 'ready') return;   // (London's own)
  if (city && !t.sfCells) { const C = await sliced(city.cellsJob({ data, bbox: T.bbox, wx, wz }), () => 1.5e4, () => !!t.group); if (C) { t.sfCells = true; roadCells.push(C); treesDirty = true; } if (!t.group || t.state !== 'ready') return; }
  if ((data.style === 'sf' || data.style === 'nyc') && !t.sfCells) {   // (v1364) the same for San Francisco, a slice at a time: the photo's trees kept off the streets, which have their own
    const C = await sliced((function* () { const C = new Set(); let n = 0;
      for (const r of data.ways) { if (++n % 20 === 0) yield; const R = r.w / 2 + (r.c === 'ser' ? 0.5 : 3.5), P = r.p.map(([lo, la]) => [wx(lo), wz(la)]);
        for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L, nz = (bx - ax) / L;
          for (let u = 0; u <= L; u += 3) for (let o = -R; o <= R; o += 3) C.add(cellOf(ax + (bx - ax) * u / L + nx * o, az + (bz - az) * u / L + nz * o)); } }
      return C; })(), () => 1.5e4, () => !!t.group);
    if (C) { t.sfCells = true; roadCells.push(C); treesDirty = true; } if (!t.group || t.state !== 'ready') return;
  }
  let clear = null;   // (v1392) no lamp post or hydrant in the way of a bridge's ramp that lands among the streets
  if (REG.drive) { const J = await getJSON(`./data/bridges/${RID}.json`).catch(() => null), D = (J?.bridges || []).filter(b => b.road).map(b => ({ r: b.w / 2 + 0.2, p: b.pts.map(([lo, la]) => [wx(lo), wz(la)]) })); if (!t.group || t.state !== 'ready') return;
    clear = (x, z) => D.every(b => b.p.every(([bx, bz], i) => { if (!i) return true; const [ax, az] = b.p[i - 1], dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * u - x, az + dz * u - z) > b.r; })); }
  const group = t.group, made = await sliced(makeStreetsJob({ data, wx, wz, hAt, lonOf, latOf, furn, cells: !!REG.cityWalls, city, clear }), () => 1e4 + Math.hypot(t.x - view.x, t.z - view.z), () => t.group === group);   // (after the buildings)
  if (made && t.group === group) await warm(made.group);
  if (!made) return; if (t.group !== group) { disposeGroup(made.group); return; }
  if (REG.snow) { made.group.userData.snowLow = true; t.winter = { get group() { return t.group === group && group; }, streets: made.group, W: made.W, yAt: made.yAt, lights: made.lights, buildings: T.buildings }; }
  t.streets = slim(made.group); t.streetsUp = 0; t.group.add(t.streets); showStreets(t);
  if (data.style === 'sf' || city) {   // (v1364) San Francisco's street trees and parked cars; London's
    const job = city?.streetsJob || (await import('./sfstreets3d.js')).sfStreetsJob; if (t.group !== group) return;
    const extra = await sliced(job({ data, W: made.W, yAt: made.yAt, wx, wz }), () => 2e4 + Math.hypot(t.x - view.x, t.z - view.z), () => t.group === group);
    if (extra && t.group === group) made.group.add(extra);
  }
  if (data.style === 'nyc') {   // Manhattan's paving, bus lanes and parked cars
    const { nycStreetsJob } = await import('./nycstreets3d.js'); if (t.group !== group) return;
    const extra = await sliced(nycStreetsJob({ data, W: made.W, yAt: made.yAt, wx, wz }), () => 2e4 + Math.hypot(t.x - view.x, t.z - view.z), () => t.group === group);
    if (extra && t.group === group) made.group.add(extra);
  }
}
// (v1194, reported riding a bus: "in cab view sometimes the bus is on the sidewalk or on the wrong side of the street"):
// a bus's GPS is good to 10-20 m, and she was drawn where it put her, so across the double yellow or on the pavement.
// Each street's runs by 40 m cell, with where its right-hand lane is: a bus near a street going its way (either way on a
// two-way street) is put in its kerb lane, square to it.
const LANE_CELL = 40;
function laneIndex(data) {
  const G = new Map();
  for (const r of data.ways) {
    if (r.c === 'ser' || r.p.length < 2) continue;
    // (v1203, asked: "move the bus over toward the curb", then v1204: "now it's too far to the right. It should be in the
    // middle of the lane"): her lane as drawn (streets3d.js) runs from the last dashed line (or the double yellow) out to
    // the kerb at the road's full width; she drives down the middle of it, never nearer the kerb than 1.4 m
    const hw = r.w / 2, L = r.l || 1, travel = Math.min(r.w - 1, L * 3.2), lw = travel / L, per = r.o ? L : Math.floor(L / 2);
    const inner = r.o ? (L > 1 ? travel / 2 - lw : -hw) : (per > 1 ? (per - 1) * lw : 0);
    const off = Math.max(r.o ? 0 : 1.5, Math.min((inner + hw) / 2, hw - 1.4));
    for (let i = 1; i < r.p.length; i++) {
      const ax = wx(r.p[i - 1][0]), az = wz(r.p[i - 1][1]), bx = wx(r.p[i][0]), bz = wz(r.p[i][1]), len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
      const seg = { ax, az, dx: (bx - ax) / len, dz: (bz - az) / len, len, off, reach: r.w / 2 + 6, n: r.n || '' }, keys = new Set();
      for (let k = 0, n = Math.ceil(len / 20); k <= n; k++) keys.add(`${Math.floor((ax + (bx - ax) * k / n) / LANE_CELL)},${Math.floor((az + (bz - az) * k / n) / LANE_CELL)}`);
      for (const k of keys) (G.get(k) || G.set(k, []).get(k)).push(seg);
    }
  }
  return G;
}
// (v1209, asked: "It should label the streets and cross streets as I follow a bus") where named streets meet: the points
// two or more named ways share (OSM's junction nodes), each with the names that meet there
function junctionsOf(data) {
  const J = new Map();
  for (const r of data.ways) if (r.n && r.c !== 'ser') for (const [lo, la] of r.p) { const k = `${lo},${la}`; let j = J.get(k); if (!j) J.set(k, j = { lon: lo, lat: la, x: wx(lo), z: wz(la), names: new Set() }); j.names.add(r.n); }
  return [...J.values()].filter(j => j.names.size > 1);
}
// (v1211, asked: "Clicking on the column should bring you down to street level, but to the nearest actual named street")
// the nearest point on a named street to (x, z), within R m: { x, z, n, az } (az: along it, the way nearer `prefer`, deg)
function nearestStreet(x, z, R, prefer = 0) {
  const cx = Math.floor(x / LANE_CELL), cz = Math.floor(z / LANE_CELL), K = Math.ceil(R / LANE_CELL);
  let best = null, bd = R;
  for (const t of townList) if (t.lanes) for (let i = -K; i <= K; i++) for (let k = -K; k <= K; k++) for (const g of t.lanes.get(`${cx + i},${cz + k}`) || []) {
    if (!g.n) continue;
    const u = clamp((x - g.ax) * g.dx + (z - g.az) * g.dz, 0, g.len), px = g.ax + g.dx * u, pz = g.az + g.dz * u, d = Math.hypot(x - px, z - pz);
    if (d < bd) { bd = d; best = { x: px, z: pz, n: g.n, dx: g.dx, dz: g.dz, d, hw: Math.max(3, g.reach - 6) }; }
  }
  if (!best) return null;
  let az = Math.atan2(best.dx, -best.dz) / DEG; const diff = Math.abs(((az - prefer + 540) % 360) - 180);
  if (diff > 90) az += 180;
  best.az = (az + 360) % 360; return best;
}
// the street a bus is on: the nearest named run near her, square to her heading if any is (else the nearest at all)
function streetOf(x, z, h) {
  const hx = Math.sin(h * DEG), hz = -Math.cos(h * DEG), cx = Math.floor(x / LANE_CELL), cz = Math.floor(z / LANE_CELL);
  let best = null, bd = Infinity;
  for (const t of townList) if (t.lanes) for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) for (const g of t.lanes.get(`${cx + i},${cz + k}`) || []) {
    if (!g.n) continue;
    const u = clamp((x - g.ax) * g.dx + (z - g.az) * g.dz, 0, g.len), px = g.ax + g.dx * u, pz = g.az + g.dz * u, d = Math.hypot(x - px, z - pz);
    if (d > g.reach + 8) continue;
    const score = d + (Math.abs(g.dx * hx + g.dz * hz) > 0.7 ? 0 : 25);
    if (score < bd) { bd = score; best = g.n; }
  }
  return best;
}
// The signs: one over her for her own street, and one at each of the next few corners ahead for the street crossing
// there, green and white as New York's are. Placed every 0.3 s; drawn where they fall each frame.
const signsEl = document.createElement('div'); signsEl.id = 'streetsigns'; document.body.appendChild(signsEl);
const signPool = [], signV3 = new THREE.Vector3(); let signs = [], signT = 0, signFor = null;
const shortSt = n => n.replace(/\bStreet\b/g, 'St').replace(/\bAvenue\b/g, 'Av').replace(/\bBoulevard\b/g, 'Blvd').replace(/\bPlace\b/g, 'Pl').replace(/\bRoad\b/g, 'Rd').replace(/\bDrive\b/g, 'Dr').replace(/\bParkway\b/g, 'Pkwy').replace(/^(East|West|North|South) (?=\d)/, m => m[0] + ' ');
// (v1210, asked: "Show the street signs when following trains too") any bus or train; a subway's street is the one
// she runs under ("Under Lexington Av"), shown following her from above (the tunnel's own cab view hides them: CSS)
function signBus() {
  const v = nest.on ? nest.v : follow;
  return v && v.kind === 'rail' ? v : null;
}
// the named streets a straight line ahead of her crosses, nearest first: for a train off the street grid (an embankment,
// a cut, a line slanting across the blocks), where no street of her own has corners to name
function crossingsAhead(x, z, hx, hz, R) {
  const seen = new Set(), out = [];
  for (let d = 0; d <= R; d += LANE_CELL / 2) {
    const cx = Math.floor((x + hx * d) / LANE_CELL), cz = Math.floor((z + hz * d) / LANE_CELL);
    for (const t of townList) if (t.lanes) for (const g of t.lanes.get(`${cx},${cz}`) || []) {
      if (!g.n || seen.has(g)) continue; seen.add(g);
      const den = hx * g.dz - hz * g.dx; if (Math.abs(den) < 0.25) continue;   // (running alongside, not across)
      const ox = g.ax - x, oz = g.az - z, tt = (ox * g.dz - oz * g.dx) / den, u = (ox * hz - oz * hx) / den;
      if (tt < -15 || tt > R || u < 0 || u > g.len) continue;
      out.push({ text: shortSt(g.n), x: x + hx * tt, z: z + hz * tt, d: tt });
    }
  }
  return out;
}
// (v1211, asked: "street and any exposed crossings should be labelled as we walk around") at street level: the street
// you're on in the bar, and a sign at each corner within 220 m you can see from where you stand (no wall between)
const groundTxt = () => ground?.mode === 'fly' ? null : document.getElementById('groundtxt');   // (flying, its bar says so itself: v1330)
function walkSigns() {
  const dr = eye.heli && bird?.drone && !bird.tour ? bird.F : null; if (eye.heli && !dr) return [];   // (v1345: no street signs from the helicopter; the patrol's drone is low enough to read them)
  if (eye.pod) {   // (v1338) riding the London Eye: how high, and which way you're going
    const gt = groundTxt(), db = document.querySelector('#groundbar .door'), up = eyeWheel.podAt(eye.pod.i).y, rise = Math.sin(eyeWheel.turn + eye.pod.i * Math.PI / 16) < 0;
    if (db) { db.hidden = false; db.textContent = '🚪 Step off'; db.title = 'Off the wheel, onto the riverbank beside it'; db.door = null; }
    if (gt) { const t = `London Eye, ${Math.round(up * 3.281)} ft up, ${up > 134 ? 'at the top' : up < 6 ? 'at the bottom' : rise ? 'going up' : 'going down'}`; if (gt.textContent !== t) gt.textContent = t; }
    return [];
  }
  const x = dr ? dr.x : wx(eye.lon), z = dr ? dr.z : wz(eye.lat), h = dr ? dr.az : eye.az, hx = Math.sin(h * DEG), hz = -Math.cos(h * DEG), on = streetOf(x, z, h), out = [];
  const I = eye.inside, nd = I ? null : ground?.mode === 'walk' ? doorNear(x, z) : null, db = document.querySelector('#groundbar .door');   // (v1270)
  if (db) { db.hidden = !I && !nd; db.textContent = I ? '🚪 Go out' : nd ? `🚪 Go in: ${nd.name}` : ''; db.door = nd; }
  const gt = groundTxt(); if (gt) { const t = I ? `In ${I.name}${I.label ? `: ${I.label}` : ''}` : on ? `On ${shortSt(on)}` : 'At street level'; if (gt.textContent !== t) gt.textContent = t; }
  if (I) return [];
  for (const t of townList) if (t.junctions) for (const j of t.junctions) {
    const dx = j.x - x, dz = j.z - z, d = Math.hypot(dx, dz); if (d > (dr || ground?.mode === 'drone' ? 380 : 220)) continue;   // (by drone, further: v1213)
    if (d > 12 && (dx * hx + dz * hz) / d < -0.2) continue;   // (behind you: drag or turn round to see it)
    if (dr && on && !j.names.has(on)) continue;   // (the drone: the corners of the street it's flying)
    let seen = true; for (let k = 4; k < d - 6; k += 3) if (inBuilding(x + dx * k / d, z + dz * k / d)) { seen = false; break; }
    if (!seen) continue;
    // (v1214) East and West halves of one street are one street: at 5th Av on W 44th St, just "5th Av"; "E 44th & W 44th" is "44th St"
    const base = n => n.replace(/^(East|West) /, ''), onB = on && base(on), names = [...j.names], mine = on && names.some(n => base(n) === onB);
    const others = [...new Set((mine ? names.filter(n => base(n) !== onB) : names).map(n => names.filter(m => base(m) === base(n)).length > 1 ? base(n) : n))];
    if (!others.length) continue;
    out.push({ text: others.map(shortSt).join(' & '), x: j.x, z: j.z, lon: j.lon, lat: j.lat, d, walk: true, tidy: !!dr });
  }
  out.sort((a, b) => a.d - b.d);
  const seen = new Set(), keep = []; for (const s of out) { if (seen.has(s.text)) continue; seen.add(s.text); keep.push(s); if (keep.length >= 8) break; }
  if (dr && on) { const ax = x + hx * 45, az = z + hz * 45; if (streetOf(ax, az, h) === on) keep.unshift({ me: true, text: shortSt(on), x: ax, z: az, v: { x: ax, z: az }, low: true }); }   // (the drone's own street, on the road ahead of it)
  return keep;
}
// (asked: "We need to see street signs when we fly around portsmouth") flying the ordinary view low over a town
// (REG.airSigns): one sign to a street, on the nearest stretch of it in view, the main streets first and none over
// another. A sign stays where it is while that spot's in view, so they don't hop about as you fly.
const AIR_UP = 1300, airAt = new Map();   // name → where its sign stands
function airSigns() {
  const C = camera.position, up = C.y - Math.max(0, heightAt(lonOf(C.x), latOf(C.z)) || 0); if (up > AIR_UP) { airAt.clear(); return []; }
  const W = sceneEl.clientWidth, H = sceneEl.clientHeight, R = 260 + up * 2.2, best = new Map(), nav = document.getElementById('panel')?.getBoundingClientRect();
  const at = p => { signV3.set(p.x, p.y + 0.5, p.z).project(camera); if (!(signV3.z < 1 && Math.abs(signV3.x) < 0.94 && signV3.y > -0.8 && signV3.y < 0.86)) return null; const X = (signV3.x + 1) / 2 * W, Y = (1 - signV3.y) / 2 * H; return X > W - 125 || nav?.width && X < nav.right + 45 && Y < nav.bottom + 10 ? null : [X, Y]; };   // (clear of the places panel, and the height buttons)
  for (const t of townList) if (t.streetRaw) {
    t.airPts ??= t.streetRaw.ways.filter(r => r.n && r.c !== 'ser').flatMap(r => { const o = [], big = r.c === 'pri' || r.c === 'sec' || r.c === 'ter' ? 1 : 0; for (let i = 1; i < r.p.length; i++) { const [a, b] = r.p[i - 1], [c, d] = r.p[i]; o.push({ n: r.n, big, x: (wx(a) + wx(c)) / 2, z: (wz(b) + wz(d)) / 2, lon: (a + c) / 2, lat: (b + d) / 2 }); } return o; });
    if (!t.airPts.done) { t.airPts.done = true; for (const p of t.airPts) p.near = (t.junctions || []).some(j => Math.abs(j.x - p.x) < 28 && Math.abs(j.z - p.z) < 28) ? 130 : 0; }   // (rather mid-block than at a corner, where it could be either street's)
    for (const p of t.airPts) {
      const d = Math.hypot(p.x - C.x, p.z - C.z); if (d > R || (up > 600 && !p.big)) continue;   // (higher up, the main streets only)
      p.y ??= Math.max(0, heightAt(p.lon, p.lat) || 0); const s = at(p); if (!s) continue;
      const held = airAt.get(p.n) === p, q = Math.hypot((s[0] - W / 2) / W, (s[1] - H * 0.55) / H) * 500 + d * 0.25 + p.near - p.big * 90 - (held ? 1e4 : 0), o = best.get(p.n);
      if (o) o.push({ q, p, s }); else best.set(p.n, [{ q, p, s }]);
    }
  }
  const put = [], out = []; airAt.clear();
  for (const L of best.values()) L.sort((a, b) => a.q - b.q);
  for (const L of [...best.values()].sort((a, b) => a[0].q - b[0].q)) {
    const text = shortSt(L[0].p.n), w = text.length * 3.7 + 14, c = L.find(({ s }) => !put.some(o => Math.abs(o[0] - s[0]) < o[2] + w && Math.abs(o[1] - s[1]) < 30)); if (!c) continue;   // (its best spot taken: the next along it)
    const { p, s } = c; put.push([s[0], s[1], w]); airAt.set(p.n, p); out.push({ text, x: p.x, z: p.z, lon: p.lon, lat: p.lat, air: true }); if (out.length >= (W < 600 ? 9 : 16)) break;
  }
  return out;
}
function updateStreetSigns(now) {
  const walking = !!(ground && eye), v = walking ? null : signBus();
  if (walking) { if (now - signT > 250 || signFor !== 'walk') { signT = now; signFor = 'walk'; signs = eye.heli?.high ? bird.C.sights.filter((q, i, a) => a.findIndex(o => o.name === q.name) === i).map(q => ({ text: shortSt(q.name), x: q.x, z: q.z, tidy: true, beside: true })) : walkSigns(); } }
  else if (!v && REG.airSigns && !follow && !nest.on && !EMPTY) { if (now - signT > 300 || signFor !== 'air') { signT = now; signFor = 'air'; signs = airSigns(); } }
  else if (!v) { if (signs.length) { signs = []; for (const el of signPool) el.hidden = true; } signFor = null; return; }
  else if (now - signT > 300 || signFor !== v) {
    signT = now; signFor = v; signs = [];
    const h = v.h || 0, hx = Math.sin(h * DEG), hz = -Math.cos(h * DEG), on = streetOf(v.x, v.z, h);
    if (on) signs.push({ me: true, text: (v.under ? 'Under ' : '') + shortSt(on), x: v.x, z: v.z, v });
    const near = [];
    for (const t of townList) if (t.junctions) for (const j of t.junctions) {
      const dx = j.x - v.x, dz = j.z - v.z, d = Math.hypot(dx, dz); if (d > 420) continue;
      const ahead = dx * hx + dz * hz; if (ahead < -15) continue;
      if (!on || !j.names.has(on)) continue;
      const others = [...j.names].filter(n => n !== on); if (!others.length) continue;
      near.push({ text: others.map(shortSt).join(' / '), x: j.x, z: j.z, lon: j.lon, lat: j.lat, d: ahead });
    }
    if (!on) near.push(...crossingsAhead(v.x, v.z, hx, hz, 420));
    near.sort((a, b) => a.d - b.d);
    const seen = new Set(); for (const s of near) { if (seen.has(s.text)) continue; seen.add(s.text); signs.push(s); if (seen.size >= 4) break; }
  }
  const W = sceneEl.clientWidth, H = sceneEl.clientHeight, drawn = []; let n = 0;
  for (const s of signs) {
    if (s.me) signV3.set(s.v.x, Math.max(0, heightAt(lonOf(s.v.x), latOf(s.v.z)) || 0) + (s.low ? 1.5 : 9), s.v.z);
    else signV3.set(s.x, Math.max(0, heightAt(s.lon ?? lonOf(s.x), s.lat ?? latOf(s.z)) || 0) + (s.walk ? 3.6 : s.air ? 0.5 : 6), s.z);   // (walking: at a street sign's height on its pole)
    const p = signV3.project(camera); if (p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05) continue;
    if (s.tidy || s.low) { const X = (p.x + 1) / 2 * W + (s.beside ? s.text.length * 3.7 + 26 : 0), Y = (1 - p.y) / 2 * H - (s.low ? 26 : 0), w = s.text.length * 3.7 + 12; if (drawn.some(o => Math.abs(o[0] - X) < o[2] + w && Math.abs(o[1] - Y) < 22)) continue; drawn.push([X, Y, w]); }   // (the far corners, one over another: the nearest shown)
    let el = signPool[n]; if (!el) { el = document.createElement('div'); signsEl.appendChild(el); signPool[n] = el; }
    if (el.textContent !== s.text) el.textContent = s.text;
    el.className = s.me ? 'on' : s.air ? 'air' : '';
    el.style.left = (p.x + 1) / 2 * W + (s.beside ? s.text.length * 3.7 + 26 : 0) + 'px'; el.style.top = (1 - p.y) / 2 * H + 'px'; el.hidden = false; n++;
  }
  for (let i = n; i < signPool.length; i++) signPool[i].hidden = true;
}
window.__airSigns = airSigns;   // (testing: what it costs)
window.__streetSigns = () => signs.map(s => (s.me ? 'ON ' : '') + s.text);   // (testing)
// → { x, z, h } in her lane, or null (no street near going her way: left where her GPS has her)
function laneAt(x, z, h) {
  const hx = Math.sin(h * DEG), hz = -Math.cos(h * DEG), cx = Math.floor(x / LANE_CELL), cz = Math.floor(z / LANE_CELL);
  let best = null, bd = Infinity;
  for (const t of townList) {
    if (!t.lanes || t.state !== 'ready') continue;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const g of t.lanes.get(`${cx + i},${cz + j}`) || []) {
      const dot = g.dx * hx + g.dz * hz; if (Math.abs(dot) < 0.8) continue;   // (a cross street's)
      const u = clamp((x - g.ax) * g.dx + (z - g.az) * g.dz, 0, g.len), px = g.ax + g.dx * u, pz = g.az + g.dz * u, d = Math.hypot(x - px, z - pz);
      if (d < g.reach && d < bd) { bd = d; best = { g, px, pz, s: dot > 0 ? 1 : -1 }; }
    }
  }
  if (!best) return null;
  const { g, px, pz, s } = best, fx = g.dx * s, fz = g.dz * s;   // (her way along it; her right: (−fz, fx))
  return { x: px - fz * g.off, z: pz + fx * g.off, h: (Math.atan2(fx, -fz) / DEG + 360) % 360 };
}
// (only the areas within 2.5 km of the view: as the fine ground; the streets are 200,000-400,000 triangles an area)
function streetsShown(t, far = RID === 'london' ? 1900 : 2500) {
  if (!(view.dist < 3500 || nest.on)) return false;
  const [w, s, e, n] = t.data.bbox, x = clamp(view.x, wx(w), wx(e)), z = clamp(view.z, wz(n), wz(s));
  return Math.hypot(x - view.x, z - view.z) < far;
}
// (v1355: index.json's `near`, metres: a district of plain houses, thousands of them, is in only close by, and let go whole
// once she's past: over San Francisco they'd all be in memory at once)
function updateTowns() {
  const want = [];
  for (const t of townList) {
    if (t.wake && (t.state !== 'ready' || streetsShown(t, 3500))) { t.wake(); t.wake = null; }
    if (t.streets) showStreets(t);
    const d = Math.hypot(t.x - view.x, t.z - view.z);
    if (t.state === 'idle' && d < (t.near || 5000) && view.dist < (t.near ? 5000 : 9000)) want.push([d, t]);
    else if ((t.state === 'ready' || t.state === 'loading') && (d > (t.near ? t.near * 1.6 : RID === 'london' ? 5800 : REG.cityWalls ? 6500 : 9000) || view.dist > (t.near ? 8000 : 16000))) {
      if (t.group) { scene.remove(t.group); disposeGroup(t.group); t.group = null; t.streets = null; t.lanes = null; }
      t.state = 'idle'; if (t.near || RID === 'london' || REG.cityWalls) t.data = t.roofs = t.foot = null; if (RID === 'london' || REG.cityWalls) t.streetRaw = t.junctions = null; updateCredit();
    }
  }
  // (the nearest first, three at a time: a dozen of New York's unpacked and built at once was gigabytes, and a small Mac's
  // memory swapping to disk is a freeze of its own)
  if (want.length && townsLoading < 3) { want.sort((a, b) => a[0] - b[0]); for (const [, t] of want) { if (townsLoading >= 3) break; loadTown(t); } }
}
// Where to look at a town from: tries twelve headings and keeps the one with the most land just
// beyond the waterfront (the town) and the least under the camera and the line in (so it sits
// over open water, looking in). The aim then moves to the shore on the camera's side.
function townView(t) {   // t: {x, z}, a point on the town's waterfront
  const dist = 1100, tilt = 71 * DEG, back = dist * Math.sin(tilt);
  const landAt = (x, z) => heightAt(lonOf(x), latOf(z)) > 0.5;
  let best = null;
  if (t.az != null) best = { az: t.az, fx: Math.sin(t.az), fz: -Math.cos(t.az) };
  else for (let k = 0; k < 12; k++) {
    const az = k * 30 * DEG, fx = Math.sin(az), fz = -Math.cos(az);
    let score = 0;
    for (let r = 100; r <= 900; r += 80) if (landAt(t.x + fx * r, t.z + fz * r)) score += 1;
    for (let r = 200; r <= back * 1.15; r += 80) if (landAt(t.x - fx * r, t.z - fz * r)) score -= r > back * 0.7 ? 3 : 1.5;
    if (!best || score > best.score) best = { score, az, fx, fz };
  }
  let x = t.x, z = t.z;
  for (let r = 0; r <= 1500; r += 40) {   // from inland, walk out toward the camera to the water's edge
    if (!landAt(t.x - best.fx * r, t.z - best.fz * r)) { x = t.x - best.fx * Math.max(0, r - 120); z = t.z - best.fz * Math.max(0, r - 120); break; }
  }
  return { x, z, dist, tilt, az: best.az };
}
// Where to look at a bridge from (v1047): across it at an angle, from whichever side has the most water under the
// camera, far enough back to take in most of it
function bridgeView(b) {   // b: { x, z, az (the deck's bearing), L }
  const dist = clamp(b.L * 0.45, 700, 2600), tilt = 62 * DEG, back = dist * Math.sin(tilt);
  let best = null;
  for (const off of [55, -55, 125, -125]) {
    const az = b.az + off * DEG, fx = Math.sin(az), fz = -Math.cos(az);
    let wet = 0; for (let r = 100; r <= back; r += 80) if (heightAt(lonOf(b.x - fx * r), latOf(b.z - fz * r)) <= 0.5) wet++;
    if (!best || wet > best.wet) best = { wet, az };
  }
  return { x: b.x, z: b.z, dist, tilt, az: best.az };
}
const townsUl = document.getElementById('towns'), wholeBtn = document.getElementById('whole');
let current = null;
function markCurrent(id) {
  current = id; stopFollow(); fly?.end();
  for (const b of document.querySelectorAll('#towns button, #bridges button, #landings button, #mine button')) b.classList.toggle('on', b.dataset.id === id);
  wholeBtn.classList.toggle('on', id === 'whole');
}
// The village and its waterfront: the densest cluster of the town's buildings (or the index's
// "focus" point), seen from the nearest open water (the camera looks from that water toward the cluster).
async function waterfront(t) {
  try { t.data = t.data || await getJSON(`./data/buildings/${t.file}`); } catch (_) { return t; }
  const B = t.data.buildings.map(b => [wx(b.p[0][0]), wz(b.p[0][1])]);
  if (!B.length) return t;
  let vx, vz;
  if (t.focus) { vx = wx(t.focus[0]); vz = wz(t.focus[1]); }   // index.json can name the spot (WoodenBoat: the school, not Brooklin village)
  else {
  const cells = new Map(), C = 250;
  for (const [x, z] of B) { const k = `${Math.floor(x / C)},${Math.floor(z / C)}`; cells.set(k, (cells.get(k) || 0) + 1); }
  const [bk] = [...cells.entries()].sort((a, b) => b[1] - a[1])[0], [cx, cz] = bk.split(',').map(v => (Number(v) + 0.5) * C);
  const near = B.filter(([x, z]) => Math.hypot(x - cx, z - cz) < 400);
  vx = near.reduce((a, p) => a + p[0], 0) / near.length; vz = near.reduce((a, p) => a + p[1], 0) / near.length;
  }
  for (let r = 60; r <= 2000; r += 40) {   // the nearest water that is open (water a little beyond it too)
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * 2 * Math.PI, wxp = vx + Math.sin(a) * r, wzp = vz - Math.cos(a) * r;
      const wet = d => heightAt(lonOf(vx + Math.sin(a) * d), latOf(vz - Math.cos(a) * d)) <= 0.5;
      if (wet(r) && wet(r + 150) && wet(r + 300)) return { x: wxp + (vx - wxp) * 0.35, z: wzp + (vz - wzp) * 0.35, az: Math.atan2(vx - wxp, -(vz - wzp)) };
    }
  }
  return { x: vx, z: vz };
}
async function goTown(t) { markCurrent(t.id); foldPanel(true); const at = await waterfront(t); if (current === t.id) flyTo(townView(at), 3200); }
function goWhole() { flyTo({ x: wx(WHOLE.lon), z: wz(WHOLE.lat), dist: WHOLE.dist, tilt: WHOLE.tilt, az: WHOLE.az }, 2600); markCurrent('whole'); foldPanel(true); }
const goSight = ([, , lat, lon, dist, az]) => { markCurrent(null); foldPanel(true); flyTo({ x: wx(lon), z: wz(lat), dist, tilt: 58 * DEG, az: az * DEG }, 3200); };
if (REG.campus) for (const g of REG.sights) { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = g[0]; b.title = g[1]; b.addEventListener('click', () => goSight(g)); li.append(b); townsUl.appendChild(li); }   // (a campus: its halls, in place of towns)
else for (const t of townList) {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.textContent = t.short; b.title = t.name; b.dataset.id = t.id;
  b.addEventListener('click', () => goTown(t));
  const ck = document.createElement('input'); ck.type = 'checkbox'; ck.dataset.id = t.id; ck.setAttribute('aria-label', `Fly over ${t.name}`); ck.title = 'Fly over it (▶ Fly, below)';
  li.append(ck, b); townsUl.appendChild(li);
}
wholeBtn.addEventListener('click', goWhole);
{ const ts = document.getElementById('townsect'); if (ts) ts.hidden = !townList.length; }
const panel = document.getElementById('panel'), toggle = document.getElementById('towns-toggle');
// On a phone the list folds by itself once you've picked; on a larger screen only with Towns ▴, remembered (v1100)
const FOLD_KEY = 'audiochart-bay3d-panel-folded';
function foldPanel(fold, byHand = false) {
  if (fold && document.body.classList.contains('places')) setPlaces(false);   // (inside AudioChart, the places list closes once you've picked)
  if (!byHand && !matchMedia('(max-width: 640px)').matches) return;
  panel.classList.toggle('folded', fold); toggle.setAttribute('aria-expanded', String(!fold));
  toggle.textContent = fold ? PLACES + ' ▾' : PLACES + ' ▴'; toggle.title = fold ? 'Show the towns, harbors and bridges' : 'Fold the list away';
  if (byHand) try { localStorage.setItem(FOLD_KEY, fold ? '1' : '0'); } catch (_) {}
}
toggle.addEventListener('click', () => foldPanel(!panel.classList.contains('folded'), true));
// (v1213, asked: "I should be able to shrink the window that selects regions, out of the way") − shrinks the whole panel
// to its title, small; a tap on it (or +) brings it back. Remembered.
const MINI_KEY = 'audiochart-bay3d-panel-mini', miniBtn = document.getElementById('panelmin');
function miniPanel(on) {
  panel.classList.toggle('mini', on); if (miniBtn) { miniBtn.textContent = on ? '+' : '−'; miniBtn.title = on ? 'Show the regions and places again' : 'Shrink this out of the way'; miniBtn.setAttribute('aria-expanded', String(!on)); }
  try { localStorage.setItem(MINI_KEY, on ? '1' : '0'); } catch (_) {}
}
// riding the patrol's drone in a narrow window, the panel folds to its title out of the way of the drone's bar, and opens
// again after (not remembered: it's not your doing); opened by hand on the way, it's left alone
let folded = null;
function rideFold(on) {
  document.body.classList.toggle('droneride', on);
  if (on && folded === null) { folded = innerWidth <= 760 && !panel.classList.contains('mini'); if (folded) { miniPanel(true); try { localStorage.setItem(MINI_KEY, '0'); } catch (_) {} } }
  else if (!on && folded !== null) { if (folded && panel.classList.contains('mini')) miniPanel(false); folded = null; }
}
miniBtn?.addEventListener('click', e => { e.stopPropagation(); miniPanel(!panel.classList.contains('mini')); });
panel.querySelector('h1')?.addEventListener('click', () => { if (panel.classList.contains('mini')) miniPanel(false); });
try { if (localStorage.getItem(MINI_KEY) === '1') miniPanel(true); } catch (_) {}
// ✈ Places (v1048): inside AudioChart the panel is hidden (the chart has its own); this opens it, to fly to a place
// or tick some for a Flyover
const placesBtn = document.getElementById('placesbtn');
function setPlaces(on) { document.body.classList.toggle('places', on); placesBtn?.classList.toggle('on', on); if (on) panel.classList.remove('folded'); }
if (placesBtn && document.body.classList.contains('embed')) {
  placesBtn.hidden = false;
  placesBtn.addEventListener('click', () => setPlaces(!document.body.classList.contains('places')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('places')) setPlaces(false); });
}
foldPanel(true);
{ let f = null; try { f = localStorage.getItem(FOLD_KEY); } catch (_) {} if (f === '1' && !matchMedia('(max-width: 640px)').matches) panel.classList.add('folded'); const fd = panel.classList.contains('folded'); toggle.textContent = fd ? PLACES + ' ▾' : PLACES + ' ▴'; toggle.title = fd ? 'Show the towns, harbors and bridges' : 'Fold the list away'; toggle.setAttribute('aria-expanded', String(!fd)); }

// ── Rockland Breakwater (the town file leaves it out; the helm view models it the same way) ──
if (PENOBSCOT) {
  const [[lo0, la0], [lo1, la1]] = [[-69.08197, 44.11540], [-69.07751, 44.10410]];
  const ax = wx(lo0), az = wz(la0), bx = wx(lo1), bz = wz(la1), len = Math.hypot(bx - ax, bz - az);
  const bw = new THREE.Mesh(new THREE.BoxGeometry(7, 9, len), new THREE.MeshLambertMaterial({ color: 0x8d877f }));
  bw.position.set((ax + bx) / 2, -0.5, (az + bz) / 2); bw.rotation.y = Math.atan2(bx - ax, bz - az); scene.add(bw);
}

// ── Buoys and lighthouses from the chart: instanced, drawn larger the farther off they are ──
LOAD.start('chart');
const [navGJ, placesGJ, landGJ] = await Promise.all([
  getJSON(`./data/regions/${RID}/navaid.geojson`).catch(() => ({ features: [] })),
  getJSON(`./data/regions/${RID}/named_places.geojson`).catch(() => ({ features: [] })),
  getJSON('./data/landmarks.json').catch(() => ({ landmarks: [] })),
]);
LOAD.done('chart', null, `${placesGJ.features.length} names`);
const inBay = ([x, y]) => x >= OW && x <= OE && y >= OS && y <= ON;
// ── Bridges (v1020; bridges3d.js): the region's, if it has any ──
LOAD.start('bridges');
makeBridges(RID, heightAt, camera.position).then(B => { LOAD.done('bridges', null, B ? `${B.labels?.length ?? ''}` : 'none'); if (!B) return; bridges = B; if (freeway && B.roadDecks) freeway.setDecks(B.roadDecks); if (tracks && B.railDecks) tracks.setDecks(B.railDecks, B.roadDecks); scene.add(B.group); try { B.night(env.lightsK); } catch (_) {} updateCredit(); onBridges?.(B); })   // (env: once it's made)
  .catch(err => console.warn('[bay3d] bridges', err));
// ── Moored ships and houseboats (v1321; mooredships3d.js, fetched only for a bay that has them) ──
let moored = null;
if (REG.moored && !EMPTY) Promise.all([import('./mooredships3d.js'), mooredP]).then(([m, data]) => { if (!data) return; moored = m.makeMoored({ data, wx, wz, heightAt }); scene.add(moored.group); moored.night(env.lightsK); })
  .catch(err => console.warn('[bay3d] moored ships', err));
// ── The London Eye (v1331; londoneye3d.js, fetched only for a bay that has it) ──
let eyeWheel = null;
if (REG.eye && !EMPTY) import('./londoneye3d.js').then(m => { eyeWheel = m.makeEye({ wx, wz }); scene.add(eyeWheel.group); eyeWheel.night(env.lightsK); })
  .catch(err => console.warn('[bay3d] London Eye', err));
// ── The Tower of London, Tower Bridge, London Bridge (v1333; londonlandmarks3d.js) ──
let landmarks = null;
let banks = null;   // (v1357: the Thames's embankments, londonbanks3d.js)
if (REG.paved && !EMPTY) Promise.all([import('./londonbanks3d.js'), getJSON('./data/rivers/london-banks.json')]).then(([m, J]) => { banks = m.makeBanks({ J, wx, wz }); scene.add(banks.group); banks.night(env.lightsK); }).catch(err => console.warn('[bay3d] banks', err));
function groundAtOf(dem) {   // the detail tiles' own ground, at any spot of it
  return (lon, lat) => { const c = (lon - dem.west) / dem.dx - 0.5, r = (dem.north - lat) / dem.dy - 0.5; if (c < 0 || r < 0 || c >= dem.w - 1 || r >= dem.h - 1) return heightAt(lon, lat);
    const ci = Math.floor(c), ri = Math.floor(r), fc = c - ci, fr = r - ri, i = ri * dem.w + ci, E = dem.elev; return (E[i] * (1 - fc) + E[i + 1] * fc) * (1 - fr) + (E[i + dem.w] * (1 - fc) + E[i + dem.w + 1] * fc) * fr; };
}
// (Portsmouth) Strawbery Banke's and Prescott Park's grounds, laid on the 10 m ground the detail tiles draw
async function strawberyBanke(houses) {
  const [m, data] = await Promise.all([import('./strawberybanke3d.js'), getJSON('./data/landmarks/strawbery-banke.json')]), [w, s, e, n] = [-70.7556, 43.0733, -70.7488, 43.0782], dem = await demFor(w, s, e, n, true);
  const hAt = groundAtOf(dem);
  for (const fn of m.grounds({ data, wx, wz, hAt })) houses.add(fn);
  for (const [text, lo, la, up] of m.NAMES) landmarks.labels.push({ text, x: wx(lo), y: hAt(lo, la) + up, z: wz(la), far: 1600 });
}
// (v1396) Phillips Exeter Academy's campus: its own halls and grounds
async function exeterCampus() {
  const [hs, c, g, data] = await Promise.all([import('./portsmouthhouses3d.js'), import('./exetercampus3d.js'), import('./exetergrounds3d.js'), campusP]), hAt = groundAtOf(await demFor(-70.959, 42.9715, -70.9365, 42.986, true));
  const H = hs.makeHouses({ wx, wz, data: { mid: [-70.9505, 42.9796], houses: [], poles: [] } }); H.group.name = "Exeter's campus"; g.shaded(H.mats, SHADE); for (const fn of g.grounds({ data, wx, wz, hAt })) H.add(fn); for (const fn of c.halls({ data, wx, wz })) H.add(fn);
  const group = new THREE.Group(), labels = c.LABELS.map(([text, [lo, la], y]) => ({ text, x: wx(lo), y, z: wz(la), far: 900 })); group.add(H.group);
  return { group, labels, update: cam => H.update(cam), night: k => H.night(k) };
}
if (REG.campus && !EMPTY) exeterCampus().then(m => { landmarks = m; scene.add(m.group); m.night(env.lightsK); }).catch(err => console.warn('[bay3d] campus', err));
if (REG.landmarks === 'sf' && !EMPTY) import('./sflandmarks3d.js').then(m => { landmarks = m.makeLandmarks({ wx, wz, clock: () => clockMin() }); scene.add(landmarks.group); landmarks.night(env.lightsK); })   // (v1343: the Ferry Building, the Pyramid, Coit Tower, Salesforce Tower)
  .catch(err => console.warn('[bay3d] landmarks', err));
else if (REG.landmarks === 'nyc' && !EMPTY) Promise.all([import('./nyclandmarks3d.js'), getJSON('./data/landmarks/new-york.json')]).then(([m, data]) => { landmarks = m.makeLandmarks({ wx, wz, data }); scene.add(landmarks.group); landmarks.night(env.lightsK); })   // (the Intrepid, the Empire State and Chrysler Buildings, One World Trade Center, the United Nations)
  .catch(err => console.warn('[bay3d] landmarks', err));
else if (REG.landmarks === 'boston' && !EMPTY) Promise.all([import('./bostonlandmarks3d.js'), getJSON('./data/landmarks/boston.json')]).then(([m, data]) => { landmarks = m.makeLandmarks({ wx, wz, data, clock: () => clockMin() }); scene.add(landmarks.group); landmarks.night(env.lightsK); })   // (the State House, the Custom House Tower, the USS Constitution; v1363: the Hancock, Old North, the Longfellow, Fenway)
  .catch(err => console.warn('[bay3d] landmarks', err));
else if (REG.landmarks === 'portsmouth' && !EMPTY) Promise.all([import('./portsmouthlandmarks3d.js'), getJSON('./data/landmarks/portsmouth.json'), import('./portsmouthhouses3d.js'), getJSON('./data/landmarks/portsmouth-houses.json'), getJSON('./data/landmarks/kittery-houses.json').catch(() => null)]).then(([m, data, hs, street, kittery]) => { street.mid = street.houses[Math.floor(street.houses.length / 2)].at; for (const k of ['houses', 'blocks', 'lines']) street[k].push(...kittery?.[k] || []); const houses = hs.makeHouses({ wx, wz, data: street }); landmarks = m.makeLandmarks({ wx, wz, data, clock: () => clockMin(), houses }); scene.add(landmarks.group); landmarks.night(env.lightsK); strawberyBanke(houses).catch(err => console.warn('[bay3d] Strawbery Banke', err)); })   // (North Church, St John's)
  .catch(err => console.warn('[bay3d] landmarks', err));
else if (REG.landmarks && !EMPTY) Promise.all([import('./londonlandmarks3d.js'), getJSON('./data/landmarks/tower-of-london.json').catch(() => null), import('./londondocks3d.js').catch(() => null)]).then(([m, castleData, dk]) => { landmarks = m.makeLandmarks({ wx, wz, castleData, docks: dk?.DOCKS }); scene.add(landmarks.group); landmarks.night(env.lightsK); })
  .catch(err => console.warn('[bay3d] landmarks', err));
const navs = navGJ.features.filter(f => f.geometry?.type === 'Point' && inBay(f.geometry.coordinates));
const BUOY_T = ['BOYLAT', 'BCNLAT', 'BOYSAW', 'BOYSPP', 'BOYCAR', 'BOYISD'];
const buoys = navs.filter(f => BUOY_T.includes(f.properties.objtype)).map(f => ({ x: wx(f.geometry.coordinates[0]), z: wz(f.geometry.coordinates[1]), c: (f.properties.colour || '').split('/')[0], num: ((f.properties.name || '').replace(/"/g, '').match(/(\S{1,3})$/)?.[1] || '').replace(/^(?!.*\d).*$/, '') }));
// every charted light, for the night: a glow that flashes its own characteristic
const litNavs = navs.filter(f => f.properties.objtype === 'LIGHTS').map(f => ({ x: wx(f.geometry.coordinates[0]), z: wz(f.geometry.coordinates[1]), fl: flashFor(f.properties.characteristic), name: f.properties.name, hgt: f.properties.height_m, sec: f.properties.sectors, only: !!f.properties.sector_only, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));
const lightsAshore = navs.filter(f => f.properties.objtype === 'LIGHTS').filter(f => !buoys.some(b => Math.hypot(b.x - wx(f.geometry.coordinates[0]), b.z - wz(f.geometry.coordinates[1])) < 40))
  .map(f => ({ x: wx(f.geometry.coordinates[0]), z: wz(f.geometry.coordinates[1]), y: Math.max(0, heightAt(...f.geometry.coordinates)) }));
// ── Where she is (v1000, requested: "when I look at a tracked vessel in birdseye view, it is difficult to really
// see where she is … put some bearings and range to known items"): the charted marks round a vessel, the nearest
// first and the others spread round her as for a fix by hand-bearing compass, each with its magnetic bearing from
// her and its range. Her card and the follow bar list them, and lines run out to them in the view.
let MAGVAR = PENOBSCOT ? -15.3 : -15.0;
getJSON(`./data/regions/${RID}.json`).then(r => { if (typeof r.magvar === 'number') MAGVAR = r.magvar; }).catch(() => {});
const toMag = t => ((t - MAGVAR) % 360 + 360) % 360;
const magTxt = t => `${String(Math.round(toMag(t)) % 360).padStart(3, '0')}°M`;
const fixMarks = [];
for (const f of navs) {   // named marks (a light, buoy or daybeacon), not one known only by its number
  const n = f.properties.name;
  if (n && /[a-z]{3}/.test(n) && !fixMarks.some(m => m.n === n)) fixMarks.push({ n, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], k: f.properties.objtype === 'LIGHTS' ? 0.7 : 1 });
}
for (const f of placesGJ.features) {   // headlands and islands
  const o = f.properties.objtype, c = f.geometry?.coordinates;
  if (f.geometry?.type === 'Point' && f.properties.name && (o === 'LNDRGN' || o === 'LNDARE') && inBay(c)) fixMarks.push({ n: f.properties.name, lon: c[0], lat: c[1], k: o === 'LNDRGN' ? 0.9 : 1.2 });
}
for (const m of fixMarks) { m.x = wx(m.lon); m.z = wz(m.lat); }
function marksNear(x, z, n = 3) {
  const out = [];
  const c = fixMarks.map(m => ({ m, d: Math.hypot(m.x - x, m.z - z) })).filter(o => o.d > 40 && o.d < 6 * 1852).sort((a, b) => a.d * a.m.k - b.d * b.m.k);
  for (const o of c) {
    o.brg = (Math.atan2(o.m.x - x, -(o.m.z - z)) / DEG + 360) % 360;
    if (out.some(p => Math.abs(((p.brg - o.brg + 540) % 360) - 180) < 35)) continue;   // a fix wants marks well apart
    out.push(o); if (out.length === n) break;
  }
  return out;
}
const fixRange = d => d < 0.25 * 1852 ? `${Math.round(d / 0.9144 / 10) * 10} yd` : `${(d / 1852).toFixed(1)} nm`;
const fixBrg = o => `${String(Math.round(toMag(o.brg)) % 360).padStart(3, '0')}°M`;
const fixText = o => `${o.m.n} bears ${fixBrg(o)}, ${fixRange(o.d)}`;
// 🗺 Chart (v1000, requested: "be able to flip over to chart view"): AudioChart's chart, centred on her with her
// marks drawn, and a way back to this view. Only inside AudioChart, which has the chart.
const chartHook = () => { if (ARMCHAIR) return null; try { return window.parent !== window && window.parent.__audioChartViews?.showVessel ? window.parent.__audioChartViews : null; } catch (_) { return null; } };
function showOnChart(v) {
  const hook = chartHook(); if (!hook) return;
  hook.showVessel(window, {
    lat: latOf(v.z), lon: lonOf(v.x), name: vName(v), mmsi: v.kind === 'ais' ? v.A.mmsi : null,
    sog: v.kind === 'ais' ? v.A.sog : null, cog: v.kind === 'ais' ? v.A.cog : null, cogText: v.kind === 'ais' && v.A.cog != null ? magTxt(v.A.cog) : null,   // (her vector on the chart: v1008)
    marks: marksNear(v.x, v.z).map(o => ({ n: o.m.n, lat: o.m.lat, lon: o.m.lon, text: `${fixBrg(o)}, ${fixRange(o.d)}` })),
  });
}
const BUOY_COL = { red: 0xc23a2e, green: 0x2b8a4a, yellow: 0xe0b531 };
const buoySets = Object.entries({ red: 0, green: 0, yellow: 0, other: 0 }).map(([k]) => {
  const list = buoys.filter(b => (BUOY_COL[b.c] ? b.c : 'other') === k);
  const geo = new THREE.CylinderGeometry(0.7, 0.7, 2.2, 10); geo.translate(0, 1.1, 0);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: BUOY_COL[k] ?? 0xdddddd }), Math.max(1, list.length));
  mesh.count = list.length; mesh.frustumCulled = false; scene.add(mesh);
  return { list, mesh };
});
const towerGeo = new THREE.CylinderGeometry(1.0, 1.6, 10, 12); towerGeo.translate(0, 5, 0);
const towers = new THREE.InstancedMesh(towerGeo, new THREE.MeshLambertMaterial({ color: 0xf0eee6 }), Math.max(1, lightsAshore.length));
towers.count = lightsAshore.length; towers.frustumCulled = false; scene.add(towers);
const m4 = new THREE.Matrix4();
// (v1353) Things drawn bigger from far off, so they can be found, may not stand up over the land for it: seen from the side, none
// is enlarged past TALL metres of height on the screen. Straight down a mast hardly shows, so there they grow as before.
const TALL = 20, _tall = new WeakMap(), _tb = new THREE.Box3();
const capTall = (k, h) => Math.min(k, Math.max(1, TALL / (h * (eye || nest.on ? 1 : Math.max(0.05, Math.sin(view.tilt))))));
const tallOf = g => { let h = _tall.get(g); if (h == null) { h = Math.max(1, _tb.setFromObject(g).max.y / (g.scale.y || 1)); _tall.set(g, h); } return h; };   // (metres, life size; a vessel's group stands at the water)
function updateMarks() {   // scale with distance from the camera so they stay visible from up high
  const cp = camera.position, show = view.dist < 22000, most = capTall(25, 2.2), mostL = capTall(12, 10);
  for (const { list, mesh } of buoySets) {
    mesh.visible = show && list.length > 0;
    if (!mesh.visible) continue;
    list.forEach((b, i) => { let s = clamp(Math.hypot(b.x - cp.x, cp.y, b.z - cp.z) / 700, 1, 25); s = Math.min(s, most); mesh.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(b.x, 0, b.z)); });
    mesh.instanceMatrix.needsUpdate = true;
  }
  lightsAshore.forEach((l, i) => { let s = clamp(Math.hypot(l.x - cp.x, cp.y, l.z - cp.z) / 1500, 1, 12);
    if (s < 2.5 && LIGHTHOUSES.some(L => Math.hypot(L.x - l.x, L.z - l.z) < 40)) s = 0;   // (v1248: near a lighthouse modelled in its town, landmarks3d.js, the plain tower steps aside; far off it still marks the light)
    s = Math.min(s, mostL); towers.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(l.x, l.y, l.z)); });
  towers.instanceMatrix.needsUpdate = true;
}

// ── Water, sky, clouds (as in the helm view, sized for the whole bay) ──
function rippleNormals(size = 256) {
  const hgt = new Float32Array(size * size), data = new Uint8Array(size * size * 4);
  let sd = 11; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const waves = Array.from({ length: 160 }, () => { const k = 2 + rr() * 22, th = rr() * Math.PI * 2; return { kx: Math.round(Math.cos(th) * k), ky: Math.round(Math.sin(th) * k), a: Math.pow(k, -1.4) * (0.6 + rr() * 0.8), p: rr() * 6.283 }; });
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let v = 0; for (const wv of waves) v += wv.a * Math.sin(2 * Math.PI * (wv.kx * x + wv.ky * y) / size + wv.p); hgt[y * size + x] = v; }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = hgt[y * size + (x + 1) % size] - hgt[y * size + (x - 1 + size) % size], dy = hgt[((y + 1) % size) * size + x] - hgt[((y - 1 + size) % size) * size + x];
    const n = new THREE.Vector3(-dx * 0.65, -dy * 0.65, 1).normalize(), o = (y * size + x) * 4;
    data[o] = (n.x * 0.5 + 0.5) * 255; data[o + 1] = (n.y * 0.5 + 0.5) * 255; data[o + 2] = (n.z * 0.5 + 0.5) * 255; data[o + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}
const water = new Water(new THREE.PlaneGeometry(400000, 400000), {
  textureWidth: 512, textureHeight: 512, waterNormals: rippleNormals(),
  sunDirection: sun.clone().normalize(), sunColor: 0xfff4e0, waterColor: 0x3268a0, distortionScale: 1.2, fog: true,
});
water.rotation.x = -Math.PI / 2; water.material.uniforms.size.value = 6;
water.material.fragmentShader = water.material.fragmentShader.replace('float rf0 = 0.3;', 'float rf0 = 0.06;').replace('reflectionSample * 0.9 +', 'reflectionSample * 0.84 +');   // (v1168: a little more of the sky on it, 0.04 and 0.78 before)
water.material.needsUpdate = true;
if (REGION3D === 'sf-bay' || REGION3D === 'new-york-harbor' || REGION3D === 'london') {   // (v1364; New York's and London's too) San Francisco's streets, their trees and parked cars aren't drawn in the sea's mirror: none of them stands where it'd show, and it was half the drawing
  const mirror = water.onBeforeRender;
  const half = REGION3D === 'new-york-harbor', at = new THREE.Vector3(1e9, 0, 0), look = new THREE.Quaternion(); let skip = false;   // (New York: a new mirror every other frame as she flies, as the Park's lake has; at once if the view jumps)
  water.onBeforeRender = (...a) => { if (half) { skip = !skip; if (skip && camera.position.distanceTo(at) < 30 && camera.quaternion.angleTo(look) < 0.03) return; skip = false; at.copy(camera.position); look.copy(camera.quaternion); }
    const off = townList.filter(t => t.streets?.visible); for (const t of off) t.streets.visible = false; mirror(...a); for (const t of off) t.streets.visible = true; };
}
scene.add(water);
// wakes in the water itself (v959, requested: "give Bird's-eye boats the same wake" as the helm view's,
// wake3d.js), for the nearest dozen boats under way; the old painted foam overlays stay off
const wakes = makeWakes(water, 12), WAKE_N = 12;
function updateWakes(dt) {
  const cp = camera.position, list = [];
  const add = (key, g, L, kn, moving) => { if (moving && g.visible) list.push({ key, x: g.position.x, z: g.position.z, rotY: g.rotation.y, L, scale: g.scale.x, kn, moving, d: Math.hypot(g.position.x - cp.x, g.position.z - cp.z) }); };
  if (own.r || own.ext) add('own', own.boat.group, own.boat.L, own.wakeKn, own.wakeOn);
  fleet.forEach((b, i) => add('f' + i, b.boat.group, b.boat.L, b.boat.kn || BOAT_KN, !!b.going));
  traffic.forEach((v, i) => add('t' + i, v.group, v.L, v.kind === 'ferry' ? v.F.knots : v.V.knots, !!(v.on && v.st?.moving)));
  for (const v of live) add('a' + v.mmsi, v.group, v.L, v.A.sog || 0, v.on && !v.stale && (v.A.sog || 0) >= 0.8);   // (v1200: not one unheard, held where she was reckoned)
  list.sort((a, b) => a.d - b.d);
  wakes.update(list.slice(0, WAKE_N), dt);
}
const sky = makeSky(150000); scene.add(sky);
const clouds = (() => {
  const N = 512, img = new ImageData(N, N), rand = (() => { let sd = 5; return () => (sd = (sd * 16807) % 2147483647) / 2147483647; })();
  const octaves = [8, 16, 32, 64].map(L => ({ L, g: Float32Array.from({ length: L * L }, rand) })), smooth = t => t * t * (3 - 2 * t);
  const noise = (x, y) => { let v = 0, amp = 0.5, tot = 0; for (const { L, g } of octaves) { const fx = x / N * L, fy = y / N * L, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = smooth(fx - x0), ty = smooth(fy - y0); const at = (i, j) => g[((j + L) % L) * L + ((i + L) % L)]; const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx, b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx; v += (a + (b - a) * ty) * amp; tot += amp; amp *= 0.5; } return v / tot; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const n = noise(x, y), o = (y * N + x) * 4, a = Math.max(0, Math.min(1, (n - 0.585) / 0.09)), sh = 222 + 33 * Math.min(1, (n - 0.585) / 0.14); img.data[o] = sh; img.data[o + 1] = sh; img.data[o + 2] = Math.min(255, sh + 4); img.data[o + 3] = a * 235; }
  const cv = document.createElement('canvas'); cv.width = cv.height = N; cv.getContext('2d').putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(9, 9); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(90000, 90000), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, toneMapped: false }));
  m.rotation.x = Math.PI / 2; m.position.y = 1500; scene.add(m); return m;
})();

// ── Weather (v860, direct request): the helm view's conditions (weather3d.js), seen from above.
// Fog from up here is a white blanket on the water with the hills standing out of it, until you
// come down into it; a cloud deck hides the sky only from below it; at dusk, at night and in fog
// the lights come out: the charted lights flash, and the towns' windows light up.
const env = makeEnv({ renderer, scene, hemi, dl, sky, water, clouds, starsR: 140000, deckSize: 300000, deckY: 1800, foamR: 1400, foamTile: 24 });
const blanket = (() => {   // the top of a fog bank: a flat layer, with a lumpy cloud-textured skin just over it
  const g = new THREE.Group();
  const flat = new THREE.Mesh(new THREE.PlaneGeometry(300000, 300000), new THREE.MeshBasicMaterial({ color: 0xbcc5cc, transparent: true, opacity: 0.97, fog: true, toneMapped: false }));
  flat.rotation.x = -Math.PI / 2; g.add(flat);
  const tex = clouds.material.map.clone(); tex.needsUpdate = true; tex.repeat.set(36, 36); tex.rotation = 0.6;
  const skin = new THREE.Mesh(new THREE.PlaneGeometry(300000, 300000), new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false, fog: true, toneMapped: false }));
  skin.rotation.x = -Math.PI / 2; skin.position.y = 6; g.add(skin);
  g.visible = false; scene.add(g);
  return { g, flat, skin };
})();
const FOG_TOP = { fog: 70, thick: 110 };
const glows = litNavs.filter(l => l.fl).map(l => {
  const ashore = lightsAshore.some(a => Math.hypot(a.x - l.x, a.z - l.z) < 5);
  const sp = glowSprite(l.fl.col, ashore ? 0.016 : 0.01);
  sp.position.set(l.x, ashore ? Math.max(0, heightAt(l.lon, l.lat)) + 12 : 3, l.z); scene.add(sp);
  return { sp, fl: l.fl, sec: l.sec, only: l.only, phase: Math.random() * 6, range: (ashore ? 9 : 3.5) * 1852 };
});
let wxPanel = null, aboveFog = null;
// ── Snow (asked: "could you also add Snow to the weather widget, where I can pick an amount of snow?"; snow3d.js) ──
// a row of its own in the Weather panel, where the region has it (regions3d.js `snow`); loaded when first picked
let snow = null, snowKey = 'none', snowBtns = [], snowMod = null;
const SNOWS = [['none', 'None'], ['dusting', 'Dusting'], ['6', '6 in'], ['12', '1 ft'], ['24', '2 ft']], snowStore = 'birdseye-snow';
async function setSnow(k) {
  if (!SNOWS.some(o => o[0] === k)) k = 'none'; snowKey = k; for (const b of snowBtns) b.classList.toggle('on', b.dataset.snow === k); document.body.classList.toggle('snowy', k !== 'none');
  try { sessionStorage.setItem(snowStore, k); } catch (_) {}
  if (!snow && k === 'none') return;
  try { const m = await (snowMod ??= import('./snow3d.js')); snow ||= m.makeSnow({ scene, renderer, wx, wz, treeCap: TREE_CAP,
    roots: () => { const kind = m => m.customProgramCacheKey().includes('graded') ? 2 : 1, L = [...tiles.flatMap(T => [T.full, T.coarse, ...(T.rocks || [])]), ...ovPieces.map(P => P.mesh), ...patchMeshes()].filter(Boolean).map(o => ({ o, kind }));
      for (const t of townList) if (t.group) L.push({ o: t.group, kind: m => ({ road: 3, walk: 4, paint: 5 })[m.name] || 1 }); if (landmarks?.group) L.push({ o: landmarks.group, kind: () => 1 });   // (the bridges: plowed bare)
      if (parkTrees) for (const m of [parkTrees.near[0], parkTrees.far]) L.push({ o: m, kind: () => 9 }); return L; },
    blocks: () => [...townList.map(t => t.group), landmarks?.group].filter(Boolean), towns: () => townList.filter(t => t.group && t.winter).map(t => t.winter) }); }
  catch (err) { snowMod = null; console.warn('[bay3d] snow', err); return; }
  if (snowKey === k) { snow.set(k); treesDirty = true; TREES.did = -1e9; for (const m of [TREES.near, TREES.far]) m.count = 0; }
}
const patchMeshes = () => tiles.flatMap(T => (T.patches || []).flatMap(P => P.meshes || []));
const _snowLook = new THREE.Vector3();
function updateSnow() {
  parkTrees?.winter(snow.S.on); if (!snow.S.on) return; camera.getWorldDirection(_snowLook); const c = camera.position;
  snow.update({ camera, dir: dl.position.clone().normalize(), look: _snowLook, y0: Math.max(0, heightAt(lonOf(c.x), latOf(c.z)) || 0), dark: env.night ? 1 : env.T.lights, sun: env.over || env.foggy ? 0 : env.night ? 0.6 : 1 });
}
function snowRow() {
  const panel = document.getElementById('wxpanel'); if (!REG.snow || EMPTY || !panel) return; const row = document.createElement('div'); row.className = 'wxrow'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Snow'); row.innerHTML = '<span>Snow</span>'; row.title = 'How much has fallen: the storm over, the streets plowed';
  snowBtns = SNOWS.map(([k, t]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.snow = k; b.addEventListener('click', () => setSnow(k)); row.append(b); return b; });
  (panel.querySelector('[data-k="wind"]')?.parentElement || panel.lastElementChild).before(row);
  let k = params.get('snow'); try { k ??= sessionStorage.getItem(snowStore); } catch (_) {} setSnow(k || 'none');
}
function applyConditions(next = {}) {
  env.apply(next);
  TOWN_NIGHT.value = env.lightsK; bridges?.night(env.lightsK); moored?.night(env.lightsK); eyeWheel?.night(env.lightsK); for (const b of birds) b.lit(env.lightsK); landmarks?.night(env.lightsK); banks?.night(env.lightsK); freeway?.night(env.lightsK);
  blanket.flat.material.color.copy(env.fogC); blanket.skin.material.color.copy(env.fogC).lerp(new THREE.Color(0xffffff), env.night ? 0.05 : 0.35);
  aboveFog = null;   // re-decide the sky in the next frame
  wxPanel?.sync(env.C, env.W);
}
const _sky = { zen: new THREE.Color(), hor: new THREE.Color() };
function updateWeather(dt, t) {
  const cy = camera.position.y, top = FOG_TOP[env.C.vis];
  // fog: from above its top, the blanket and the sky above it; inside it, the scene fog
  const above = env.foggy && cy > top + 40;
  if (above !== aboveFog) {
    aboveFog = env.aboveFog = above;   // (the moon, as it moves, shows over the fog bank too)
    treeFogCut = above ? top - 4 : -Infinity; treesDirty = true;
    blanket.g.visible = above;
    const su = sky.material.uniforms, T = env.T;
    if (above) {   // the sky over the fog bank: the time of day's own (or the overcast) sky
      _sky.zen.set(env.over ? T.over : T.zen); _sky.hor.set(env.over ? T.fog : T.haze);
      su.zenith.value.copy(_sky.zen); su.horizon.value.copy(_sky.hor); scene.fog.color.copy(_sky.hor).multiply(WARM_HAZE);   // (v1168: the haze a little warmer toward the horizon, night or day)
      su.sunCol.value.fromArray(env.over ? [0, 0, 0] : T.glow); su.moonK.value = env.night && !env.over ? (env.moon?.up ?? 1) : 0;
      env.stars.visible = env.night && !env.over;
    } else env.apply({});   // back to the conditions as they are at sea level
  }
  if (above) blanket.g.position.set(camera.position.x, top, camera.position.z);
  const base = above ? 0.000075 : 1.98 / env.visM;
  scene.fog.density = env.foggy && !above ? base : base * clamp(1500 / cy, 0.03, 1);   // thinner haze the higher you are
  clouds.visible = env.cloudsOn && cy < 1300;
  env.deck.visible = env.deckOn && cy < 1700;
  env.rain.visible = env.rainOn && cy < 1500;
  env.foam.visible = env.foamOn && view.dist < 15000 && !above;
  env.update(dt, camera, { x: view.x, z: view.z }, clamp(view.dist / 400, 1, 20), Math.max(0.06, view.dist * 0.0004));   // lifted a little from up high, clear of the water's depth
  env.stars.position.copy(camera.position);
  // the lights
  const lk = Math.min(1, env.lightsK * 1.4);
  for (const g of glows) {
    if (!lk) { g.sp.visible = false; continue; }
    const d = Math.hypot(g.sp.position.x - camera.position.x, g.sp.position.z - camera.position.z), k = Math.min(1, 1.25 - d / (Math.min(g.range, env.visM * 1.6) + cy)) * lk;
    let col = g.fl.col;
    if (g.sec) {   // a sector light: its colour from where you're looking from (v918)
      col = sectorColour(g.sec, g.only, g.fl.col, Math.atan2(g.sp.position.x - camera.position.x, -(g.sp.position.z - camera.position.z)) * 180 / Math.PI);
      if (col != null) g.sp.material.color.setHex(col);
    }
    g.sp.visible = col != null && k > 0 && flashOn(g.fl, t + g.phase) && !(above && g.sp.position.y < top);
    if (g.sp.visible) g.sp.material.opacity = k;
  }
}

// ── A fleet of sailboats (v870, requested: the helm view's sail trim, seen from the air) ──
// Forty boats on open water, each sailing short legs round its own patch of the bay and trimmed
// to the Weather panel's wind (weather3d.js's makeTrimmer): they never point inside 45° of the
// wind, tack and gybe as they turn, heel to leeward, and stop with sails furled in a calm. Close up
// they sail at a real 5 kn; from higher up time runs faster (up to 20×) so you can see them move.
// Like the buoys, they're drawn bigger the farther off you are.
// Off since v1018 (requested: "wipe all 'fake boats' off the screen. They add confusion", i.e. "the boat aimlessly
// driving around in circles"): ?fleet=1 brings them back (the demo videos were made with them).
const FLEET_N = params.get('fleet') === '1' ? 40 : 0, BOAT_KN = 5, NMm = 1852;
// drawn bigger the farther off, as the buoys are; a big boat needs less of it, so a windjammer stays
// bigger than a daysailer at any range without becoming an island from the heights (v905)
// (v1353, reported from the helicopter and from the tilted map: masts hundreds of metres tall over the hills) with your eye down
// among them (on foot, in the helicopter or a drone, on the London Eye) every vessel is life size, near or far; from the map,
// capTall (above) keeps them low as it tilts, and they grow only toward straight down, where height can't show
const boatScale = (boat, d) => eye ? 1 : capTall(Math.max(1.6, clamp(d / 250, 1.6, 90) * Math.sqrt(8 / boat.L)), tallOf(boat.group));
const isWater = (x, z) => heightAt(lonOf(x), latOf(z)) <= 0.3;
// water there or within ~400 m (the gulls keep to it: v1119)
const nearWater = (x, z) => isWater(x, z) || [0, 1, 2, 3, 4, 5, 6, 7].some(k => isWater(x + 400 * Math.cos(k * 0.785), z + 400 * Math.sin(k * 0.785)));
const clearLeg = (x, z, h, len) => { const a = h * DEG; for (let d = 120; d <= len + 200; d += 120) if (!isWater(x + Math.sin(a) * d, z - Math.cos(a) * d)) return false; return true; };
const fleet = [];
{
  let sd = 20261012; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const [BW, BS, BE, BN] = BAY;
  for (let tries = 0; fleet.length < (EMPTY ? 0 : FLEET_N) && tries < 6000; tries++) {   // nothing afloat in an empty bay
    const x = wx(BW + rnd() * (BE - BW)), z = wz(BS + rnd() * (BN - BS));
    if (fleet.some(b => Math.hypot(b.home.x - x, b.home.z - z) < 1.6 * NMm)) continue;
    let ok = isWater(x, z);
    for (let k = 0; ok && k < 8; k++) ok = isWater(x + Math.sin(k * Math.PI / 4) * 0.45 * NMm, z - Math.cos(k * Math.PI / 4) * 0.45 * NMm);
    if (!ok) continue;
    const boat = makeSailboat(fleetType(rnd), fleet.length);   // a mixed fleet (v905)
    scene.add(boat.group);
    fleet.push({ boat, home: { x, z }, x, z, h: rnd() * 360, want: null, left: 0, trim: makeTrimmer(), rnd });
  }
}
// The schooner Bowdoin (v919, requested): always in the fleet, sailing her own patch of East Penobscot Bay
// off Castine, Maine Maritime Academy's home port; the nearest open water to there with room to sail.
const OWN_TYPE = (() => { let b = params.get('boat'); if (!b) { try { b = localStorage.getItem('audiochart-boat'); } catch (_) {} } return b === 'angelique' || b === 'bowdoin' ? b : 'cd25'; })();
const OWN_NAME = { cd25: 'Sea Nymph', angelique: 'Angelique', bowdoin: 'Bowdoin' }[OWN_TYPE];
// (when she's your own boat, chosen in the helm view, she's that one, not a second Bowdoin in the fleet)
let bowdoin = null;
if (OWN_TYPE !== 'bowdoin' && !EMPTY && PENOBSCOT) {   // (she sails from Castine: Penobscot Bay's)
  const c = { x: wx(-68.84), z: wz(44.33) };
  const roomy = (x, z) => isWater(x, z) && [0, 1, 2, 3, 4, 5, 6, 7].every(k => isWater(x + Math.sin(k * Math.PI / 4) * 0.45 * NMm, z - Math.cos(k * Math.PI / 4) * 0.45 * NMm));
  let at = null;
  for (let r = 0; !at && r <= 4 * NMm; r += 300) for (let k = 0; k < Math.max(1, Math.round(r / 300)) * 6 && !at; k++) {
    const a = k / (Math.max(1, Math.round(r / 300)) * 6) * 2 * Math.PI, x = c.x + Math.sin(a) * r, z = c.z - Math.cos(a) * r;
    if (roomy(x, z)) at = { x, z };
  }
  if (at) {
    let sd = 1921; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const boat = makeSailboat('bowdoin', 1921);
    scene.add(boat.group);
    bowdoin = { boat, name: 'Bowdoin', home: at, x: at.x, z: at.z, h: 200, want: null, left: 0, trim: makeTrimmer(), rnd };
    fleet.push(bowdoin);
  }
}
function pickLeg(b) {
  const wf = env.C.windFrom, calm = env.W.heel === 0, away = Math.hypot(b.x - b.home.x, b.z - b.home.z);
  const homeBrg = Math.atan2(b.home.x - b.x, -(b.home.z - b.z)) / DEG;
  for (let i = 0; i < 30; i++) {
    const h = (b.rnd() * 360), twa = Math.abs(((wf - h + 540) % 360) - 180), len = (0.25 + b.rnd() * 0.3) * NMm;
    if (!calm && !b.boat.power && twa < 45) continue;   // a powerboat goes any way she likes
    if (away > 0.45 * NMm && Math.cos((h - homeBrg) * DEG) < 0.3) continue;   // head back toward home
    if (!clearLeg(b.x, b.z, h, len)) continue;
    b.want = h; b.left = len; return;
  }
  b.want = homeBrg; b.left = 300;   // nothing better: back toward open water at home
}
// ⛵ Follow a sailboat (v871): the boats are small and spread over the bay, so this flies to the
// one nearest the middle of the view (the next one along on each click) and keeps it centred,
// seen from off its quarter, until you drag or zoom.
let follow = null;
function followBoat() {
  if (!fleet.length) return;
  const order = fleet.map(b => ({ b, d: Math.hypot(b.x - view.x, b.z - view.z) })).sort((p, q) => p.d - q.d).map(o => o.b);
  const b = follow ? fleet[(fleet.indexOf(follow) + 1) % fleet.length] : order[0];
  markCurrent(null); document.getElementById('sailboat').classList.add('on'); foldPanel(true);
  if (aboveFog || env.foggy) applyConditions({ vis: 'clear' });   // in fog you'd never find her
  if (env.W.heel === 0) applyConditions({ wind: 'breezy' });       // and in a calm she isn't sailing
  follow = b;
  flyTo({ x: b.x, z: b.z, dist: 150, tilt: 62 * DEG, az: (b.h + 35) * DEG }, 3000);
}
document.getElementById('sailboat').addEventListener('click', followBoat);
document.getElementById('sailboat').hidden = !fleet.some(b => b !== bowdoin);   // (no fleet: nothing to follow but Bowdoin, who has her own button)
function stopFollow() { if (!follow) return; follow = null; document.getElementById('sailboat').classList.remove('on'); }

// ── Bowdoin's crow's nest (v919, requested: "give it a Crow's Nest, and a way to trigger an observation from
// there") ── 🔭 Crow's nest puts you in her ice barrel at the foremast head, 60-odd feet up, riding with her as
// she sails: drag (or the arrow keys) to look round, scroll or pinch for the glasses (up to 7×). Lookout's report
// calls out what's in sight from up there: lighthouses, towns, summits and nearby vessels, each with its bearing
// off her bow, as a lookout would ("Owls Head Light, broad on the port bow, 6.2 nm"), shown and spoken.
// Come down (or Esc) flies you back to where you were.
// Every window shrinks (v940, the standing request: "all windows should be shrinkable"): the – in its corner folds
// it to its first line, + opens it again, remembered for each window. (The ride's chart shrinks with a tap.)
function shrinkable(el) {
  if (!el || el.querySelector(':scope > .shrinker')) return;
  const key = `audiochart-bay3d-shrunk-${el.id}`, b = document.createElement('button');
  b.type = 'button'; b.className = 'shrinker';
  const sync = () => { const on = el.classList.contains('shrunk'); b.textContent = on ? '+' : '–'; b.title = on ? 'Open this window out' : 'Shrink this window'; };
  try { el.classList.toggle('shrunk', localStorage.getItem(key) === '1'); } catch (_) {}
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); const on = el.classList.toggle('shrunk'); try { localStorage.setItem(key, on ? '1' : '0'); } catch (_) {} sync(); });
  sync(); el.appendChild(b);
  // opened from its button, a window always opens out (v952: a remembered fold left the Underway and Coming up
  // tables showing only their titles and a +, which read as empty)
  el.openOut = () => { el.classList.remove('shrunk'); try { localStorage.setItem(key, '0'); } catch (_) {} sync(); };
}
for (const id of ['nesthud', 'underway', 'clockpanel']) shrinkable(document.getElementById(id));
const nestHud = document.getElementById('nesthud'), nestRep = document.getElementById('nestrep');
const nestOK = ['nesthud', 'nestrep', 'crowsnest', 'nestdown', 'nestreport', 'bowdoinbtn', 'ridename', 'ridehint'].every(id => document.getElementById(id));   // (a stale cached page may lack them)
// Riding (v937, requested: "zoom in to the helm of any boat underway ... the boat should become the focus, so
// drone view would refer to that"): any vessel in ⛴ Underway, or Bowdoin's 🔭 crow's nest, puts you aboard her,
// riding with her: ⎈ Helm where you'd stand at her wheel (or on a ship's bridge), 🚁 Drone above and astern of her,
// following her round (drag to circle her, scroll or pinch to close in or stand off), 🔭 Nest Bowdoin's ice
// barrel. ⬇ Leave (Esc) leaves you over her, following her in the Bird's-eye view.
const vGroup = v => v.group || v.boat.group;
let syncFollowHud = () => {};   // (the follow bar, below)
const RIDE_BTNS = [['ridehelm', 'helm'], ['ridedrone', 'drone'], ['ridestern', 'stern'], ['rideside', 'side'], ['ridebow', 'bow'], ['ridenest', 'nest']];
const titleCase = t => t.toLowerCase().replace(/(^|[\s.'-])[a-z]/g, c => c.toUpperCase()).replace(/\b(Ii|Iii|Iv)\b/g, r => r.toUpperCase());   // (Maquoit II, Aucocisco III: v993)
function vName(v) {
  if (isMover(v)) return v.title;
  if (v === own) return OWN_NAME;
  if (v === bowdoin) return 'Bowdoin';
  if (v.kind === 'ferry') return titleCase(v.F.vessel || v.F.name).replace(/^Capt\./, 'Captain');
  if (v.kind === 'cruise') return cap(v.V.name);
  if (v.kind === 'ais') return aisName(v.A);
  return cap((KIND[v.boat.type] || 'a sailboat').replace(/^an? /, ''));
}
const vDoing = v => v.boat.power ? 'Hauling traps' : env.W.heel > 0 ? 'Under sail' : 'Becalmed';
const vTitle = v => v.kind === 'cruise' ? `the ${v.V.name}` : vName(v);   // in a sentence
const vLen = v => v.L || v.boat?.L || 8;
// (v1170) at a vessel's helm, how far down to look: her stem just above the wheelhouse console's sill (16° under the middle
// of the view), as a helmsman looks out over her bow; a tug's foredeck had been under the console. Her deck at the stem
// taken as 45% of the helm's height; at most 14° down, at least 3°
// (v1172, asked about New York's tugs and ferries) in a wheelhouse the view's wider (WH_FOV, 62° high: a helmsman sees
// more than 50°), its console's sill 20° under the middle: her stem 4° above it, the horizon a third of the way down
const WH_FOV = 62;
function helmPitch(v) {
  const H = vGroup(v).userData.helm; if (!H) return helmOf(v)[1] > 6 ? -8 : -3;
  const wh = inWheelhouse(v), ahead = H[2] + vLen(v) / 2, drop = H[1] * (wh ? 0.7 : 0.55);   // (a tug's deck at the stem is 70% of the way down from the eye: the JRT Moran's 5.6 m under 7.9)
  if (ahead < 2) return -3;
  return clamp((wh ? 17 : 12) - Math.atan2(drop, ahead) / DEG, wh ? -16 : -14, -3);
}
const helmOf = v => vGroup(v).userData.helmOut || vGroup(v).userData.helm || v.boat?.helm || [0, 2, vLen(v) * 0.35];
// (v1329, reported: "I can't see anything out. From the helm": a Thames Clipper's wheel is inside her cabin, and its walls and
// dark glass were all round the eye) what of her own model stands within 7 m ahead of the eye: the eye goes just ahead of it,
// to her windscreen's outside, where the wheelhouse drawn round the view has its own windows. Worked out once for each model.
const _hr = new THREE.Raycaster();
function helmClear(v) {
  const g = vGroup(v), H = g?.userData.helm; if (!H || g.userData.helmOut || v.boat) return;
  g.updateWorldMatrix(true, true); const m = g.matrixWorld, eye = new THREE.Vector3(...H), k = g.scale.x || 1, o = new THREE.Vector3(), d = new THREE.Vector3(); let out = H[2];
  for (const [yaw, pitch] of [[0, 0], [0, -12], [0, 10], [25, 0], [-25, 0], [25, -10], [-25, -10]]) {
    d.set(Math.sin(yaw * DEG), Math.sin(pitch * DEG), -Math.cos(yaw * DEG) * Math.cos(pitch * DEG)).normalize().transformDirection(m);
    _hr.set(o.copy(eye).applyMatrix4(m), d); _hr.near = 0; _hr.far = 7 * k;
    for (const h of _hr.intersectObject(g, true)) { if (!h.object.visible) continue; const L = g.worldToLocal(h.point.clone()); if (L.y > H[1] - 0.9) out = Math.min(out, L.z); }   // (her foredeck and rails, below the eye, stay in the picture)
  }
  g.userData.helmOut = out < H[2] ? [H[0], H[1], Math.max(out - 0.35, -vLen(v) / 2 - 0.5)] : H;
}
// Stern, Side and Bow (v968, requested: "view this boat from the stern, bow, and sides, like we did elsewhere",
// as the helm view's v955): a camera boat keeping station off her, low on the water, looking at her: astern with
// her wake running toward you, abeam to starboard, or ahead and a little off her starboard bow as she comes on.
// They orbit her as the drone does (drag to circle her, scroll or pinch to close in or stand off), only lower and
// closer. yaw: degrees round from dead astern (−: to starboard); el: degrees up; d: boat lengths off.
const CHASE = { stern: { yaw: 0, el: 7, d: 2.4, label: 'astern of' }, side: { yaw: -90, el: 6, d: 2.6, label: 'abeam of' }, bow: { yaw: -165, el: 6, d: 2.3, label: 'ahead of' } };
const ORBITS = m => m === 'drone' || !!CHASE[m];   // the camera off her, looking at her
function ride(v, mode = 'helm') {
  if (!v || !nestOK || (!vGroup(v).visible && v !== nest.v)) return;
  fly?.end();
  if (mode === 'nest' && !v.boat?.nest) mode = 'helm';
  const was = nest.on;
  if (was && nest.v !== v) insidePlane(nest.v, false);   // (her model back, leaving her for another)
  if (!was) { stopFollow(); anim = null; nest.prev = { ...view }; }
  nest.ugKey = '';   // (the tunnel's title, if she's underground, set again)
  nest.on = true; nest.v = v; nest.mode = mode; nest.yaw = CHASE[mode]?.yaw || 0; nest.pitch = CHASE[mode] ? -CHASE[mode].el : mode === 'drone' ? -16 : mode === 'helm' && v.kind === 'air' ? -6 : mode === 'helm' && v.kind !== 'rail' ? helmPitch(v) : -3; nest.zoom = 1; nestRep.textContent = '';   // (from a high bridge, a little down: her bow in sight)
  if (mode === 'side' && isBus(v)) nest.yaw = 90;   // (v1194: from across the street, not the kerb)
  document.body.classList.add('innest'); nestHud.hidden = false;
  document.getElementById('crowsnest').classList.toggle('on', mode === 'nest');
  const big = vLen(v) > 30 && !v.boat, name = vTitle(v);
  document.getElementById('ridename').textContent = mode === 'nest' ? `${name}'s crow's nest` : mode === 'drone' ? `Drone over ${v === own ? 'your boat' : name}` : CHASE[mode] ? `From a boat ${CHASE[mode].label} ${v === own ? 'your boat' : name}`
    : v === own ? 'At your helm' : big ? `On the bridge of ${name}` : `At the helm of ${v.boat && !v.kind && !/^(Bowdoin|Angelique)$/i.test(name) ? 'a ' + name.toLowerCase() : /^(Bowdoin|Angelique)$/i.test(name) ? 'the ' + name : name}`   /* (v1171: the schooners by name, not "a bowdoin") */;
  for (const [id, m] of RIDE_BTNS) { const b = document.getElementById(id); if (b) { b.classList.toggle('on', m === mode); if (m === 'nest') b.hidden = !v.boat?.nest; } }
  relabel(rideBtns(), isMover(v) ? v.kind : null);
  if (isMover(v)) document.getElementById('ridename').textContent = mode === 'helm' ? `In the ${v.kind === 'air' ? 'cockpit' : 'cab'} of ${name}`
    : mode === 'drone' ? `Drone over ${name}` : `From ${v.kind === 'air' ? 'a plane' : isBus(v) ? 'the street' : 'a drone'} ${{ stern: 'behind', side: 'beside', bow: 'ahead of' }[mode]} ${name}`;
  document.getElementById('ridehint').textContent = ORBITS(mode) ? 'Drag or arrow keys to circle her · scroll or pinch to close in or stand off'
    : mode === 'nest' ? 'Drag or arrow keys to look round · scroll or pinch for the glasses' : 'Drag or arrow keys to look round · scroll or pinch for the binoculars';
  rideStatus();
  if (!was) {
    if (aboveFog || env.foggy) applyConditions({ vis: 'clear' });
    if (v.boat && !v.boat.power && env.W.heel === 0) applyConditions({ wind: 'breezy' });   // a sailboat's sailing
    foldPanel(true);
  }
  camera.fov = 50; camera.near = ORBITS(mode) ? 0.5 : 0.25; camera.updateProjectionMatrix();
}
function leaveRide() {
  if (!nest.on) return;
  const v = nest.v; nest.on = false; nest.v = null; insidePlane(v, false);
  subway.off(); nest.ugKey = ''; document.body.classList.remove('underground');
  document.body.classList.remove('innest'); nestHud.hidden = true; document.getElementById('crowsnest').classList.remove('on');
  camera.fov = 50; camera.near = 1; camera.updateProjectionMatrix();
  // over her, following her (from her quarter, high enough to see where she's bound)
  Object.assign(view, { x: v.x, z: v.z, dist: followDist(v), tilt: 60 * DEG, az: (v.h + 35) * DEG });
  markCurrent(null); follow = v;
}
function setNest(on) { if (on) ride(bowdoin, 'nest'); else leaveRide(); }   // (the crow's nest, as before)
// where a plane's headed (v1327, asked: "There should be a way to get info about the plane I'm following ... Like where it's
// headed, etc."): from and to, as listed for her flight unless what she's doing contradicts it, and how far she has to go
const toGo = (d, a) => d?.nm == null || a.ground ? '' : `${Math.round(d.nm).toLocaleString('en-US')} nm${a.gs > 60 && (a.gs > 250 || d.nm < 40) ? `, about ${(m => m < 90 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`)(Math.max(1, Math.round(d.nm / a.gs * 60)))}` : ''} to go`;
function planeRoute(v) {
  if (v?.kind !== 'air' || !AC) return '';
  const a = v.a, rl = navigator.onLine !== false ? AC.routeLookup(a.flight) : null, d = destOf(a), go = toGo(d, a);
  if (rl && rl.route === undefined) return 'Looking up where she\'s headed…';
  if (rl?.route && AC.judgeRoute(rl.route, a).ok) return `${rl.route.from.city} (${rl.route.from.code}) → ${rl.route.to.city} (${rl.route.to.code})${go ? ` · ${go}` : ''}`;
  if (d) return `Looks headed for ${d.city ? `${d.city} (${d.code})` : d.code}${go ? ` · ${go}` : ''}`;
  return rl?.route ? 'Where she\'s headed isn\'t known: her listed route doesn\'t fit' : 'Where she\'s headed isn\'t listed';
}
const setRoute = (id, v) => { const el = document.getElementById(id), t = v ? planeRoute(v) : ''; if (el) { el.textContent = t; el.hidden = !t; } };
for (const [id, who] of [['rideinfo', () => nest.v], ['followinfo', () => follow]]) document.getElementById(id)?.addEventListener('click', () => { const v = who(); if (v) toggleCard(v); });
const hasCard = v => !!aisCard && !!v && (isMover(v) || v.kind === 'ais');
function rideStatus() {   // what she's doing, under the title
  if (nest.on) { setRoute('rideroute', nest.v); const ib = document.getElementById('rideinfo'); if (ib) ib.hidden = !hasCard(nest.v); }
  const el = document.getElementById('ridestat'); if (!el || !nest.on) return;
  const v = nest.v;
  el.textContent = v.kind ? v.label : v === own ? sailNote.textContent : vDoing(v);
}
setInterval(rideStatus, 1000);
const _nw = new THREE.Vector3(), _nt = new THREE.Vector3();
// a plane's reach (v1134, reported: "when I do a side view on a plane, you need to label the land below so I am oriented"):
// what's labelled (and loaded) is set by view.dist round her, so from up high it's the land she can see, not a boat's
// kilometre round her (about 6 times her height: at 5,000 ft, the towns and places for some 12 km round, up to 36 km at cruise)
const airReach = v => v.kind === 'air' ? clamp(v.y * 6, 5000, 28000) : 0;   // (v1135: 5 km at the least: a light plane at 700 ft had no names round her)
// her cockpit (v1135, cockpit.js): from inside, her own model is hidden (the eye was in her shell) and the cockpit's drawn round the view
let cockpit = null;   // (v1153: made with the armchair layer: buildArmchair)
const cockpitKind = v => v.heli ? 'heli' : v.L > 14 ? 'jet' : 'light';
// (v1167) a working vessel's or a ship's helm is in a wheelhouse: tugs, pilot boats, ferries, cruise ships, cargo ships,
// tankers, cutters, trawlers, dredgers and the like (an open boat, a sailboat, the schooners, your own boat: not)
const WHEELHOUSE = new Set(['tug', 'pilot', 'dredger', 'ferry', 'cruise', 'cargo', 'tanker', 'ship', 'cutter', 'trawler', 'scalloper', 'research', 'osv', 'cable']);
// (v1176) her horn, in a wheelhouse: held, it sounds (a short blast for a tap). Made here, no sound file: two reed-like
// tones a fifth apart through a low filter, a tug's higher and brassier (A2 and E3), a ferry's or a ship's deeper (D2, A2)
let hornCtx = null, hornOn = null;
function hornStart() {
  if (hornOn) return;
  try { hornCtx ??= new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
  const ctx = hornCtx, v = nest.v, deep = v && (v.model !== 'tug' && v.model !== 'pilot'), f0 = deep ? 73.4 : 110, t = ctx.currentTime;
  ctx.resume?.();
  const out = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = deep ? 700 : 1100; lp.Q.value = 0.8;
  out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(0.32, t + 0.12);
  const oscs = [f0, f0 * 1.498, f0 * 2.004].map((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f, t + 0.18); g.gain.value = [0.5, 0.36, 0.14][i]; o.connect(g).connect(lp); o.start(t); return o; });
  lp.connect(out).connect(ctx.destination);
  hornOn = { out, oscs, t0: t };
  document.getElementById('hornbtn')?.classList.add('on');
}
function hornStop() {
  if (!hornOn) return;
  const { out, oscs, t0 } = hornOn, ctx = hornCtx, t = Math.max(ctx.currentTime, t0 + 0.6);   // (a tap is still a short blast)
  out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0, t + 0.35); for (const o of oscs) o.stop(t + 0.4);
  hornOn = null; setTimeout(() => document.getElementById('hornbtn')?.classList.remove('on'), Math.max(0, (t - ctx.currentTime) * 1000));
}
{ const hb = document.getElementById('hornbtn');
  hb?.addEventListener('pointerdown', e => { e.preventDefault(); hb.setPointerCapture?.(e.pointerId); hornStart(); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) hb?.addEventListener(ev, hornStop); }
// (v1175) her searchlight, at night in a wheelhouse: the 🔦 button; it lights where you look
const lampBtn = document.getElementById('lampbtn');
const toggleLamp = () => document.body.classList.toggle('lamp');
lampBtn?.addEventListener('click', toggleLamp);
// (v1180) live harbor radio in a wheelhouse: the 📻 button opens a volunteer's scanner feed on Broadcastify in a new tab
// (a link, not played here: their audio in the page needs their licence). New York's: the Hudson, the East River, the
// Upper and Lower Bays, Newark Bay; the Coast Guard, tugs, ferries. Its channels aren't listed; about 30 s behind.
const HARBOR_RADIO = { 'new-york-harbor': 'https://www.broadcastify.com/listen/feed/17329' };
if (HARBOR_RADIO[RID]) {
  document.body.classList.add('harborradio');
  const openRadio = () => window.open(HARBOR_RADIO[RID], '_blank', 'noopener');
  document.getElementById('radiobtn')?.addEventListener('click', openRadio);
  // (v1181) and the VHF set on the console, its CH 16 (the cockpit's drawn later, so the click's caught on #cockpit)
  document.getElementById('cockpit')?.addEventListener('click', e => { if (e.target.closest?.('.vhf')) openRadio(); });
}
let ckLoading = null;   // (the cockpit's drawing, armchair layer or no: fetched the first time a wheelhouse is wanted, so a boater's Maine bay has it too)
function wantCockpit() { const ck = document.getElementById('cockpit'); if (cockpit || ckLoading || !ck) return; ckLoading = import('./cockpit.js').then(m => { cockpit ??= m.makeCockpit(ck); }).catch(e => { ckLoading = null; console.warn('[bay3d] cockpit', e); }); }
// (v1170) her rate of turn in degrees a minute from AIS's code (±127 turning, rate not given: say 15; −128 not known: 0),
// for the rudder indicator and the wheel (the Staten Island ferry's "not known" had put her rudder hard to port)
const rotDpm = r => r == null || r === -128 ? 0 : Math.abs(r) >= 127 ? Math.sign(r) * 15 : Math.sign(r) * (r / 4.733) ** 2;
// an open boat's helm (v1170): a launch's or a power boat's, at her console, behind its low windscreen
// (v1190: an open console only for a boat up to 18 m; one bigger, whatever she was taken for, has a wheelhouse)
const atConsole = v => !!v && v.kind === 'ais' && (v.model === 'power' || v.model === 'launch') && vLen(v) <= 18;
const inWheelhouse = v => !!v && v !== own && !v.boat && (v.kind === 'ferry' || v.kind === 'cruise' || (v.kind === 'ais' && (WHEELHOUSE.has(v.model) || ((v.model === 'power' || v.model === 'launch') && vLen(v) > 18))));
// (v1169) her heading, unless it can't be: making way at 2 kn or more on a course more than 70° off it (a boat's heading
// sensor set up wrong: the Hornblower Freedom "heading" 319° making 5.6 kn on 167°; her helm view looked astern)
function aisHead(A) {
  const kn = A.sog || 0;
  if (A.hdg != null && A.cog != null && kn >= 2 && Math.abs(((A.hdg - A.cog + 540) % 360) - 180) > 70) return A.cog;
  return A.hdg ?? (kn >= 0.5 ? A.cog : null);
}
// (v1178) her radar's picture, head-up, out to 1.5 nm (43 on the scope): the boats round her (live AIS, the timetabled
// ferries and cruise ships) and the land's echo, from the chart's water, 48 bearings by 16 ranges. Every 2 s (the
// targets every 0.5 s); the same picture handed back between, so the scope's redrawn only when it changes.
const RADAR_R = 1.5 * 1852;
let radarPic = null, radarAt = 0, landAt = 0, landPic = [];
function radarPicture(v) {
  const now = performance.now(); if (radarPic && now - radarAt < 500) return radarPic;
  const h = (v.h || 0) * DEG, polar = (dx, dz) => { const r = Math.hypot(dx, dz), b = Math.atan2(dx, -dz) - h; return [Math.sin(b) * r / RADAR_R * 43, -Math.cos(b) * r / RADAR_R * 43, r]; };
  if (now - landAt > 2000) {
    landAt = now; landPic = [];
    for (let i = 0; i < 48; i++) { const b = i / 48 * Math.PI * 2; for (let k = 1; k <= 16; k++) { const r = k / 16 * RADAR_R, x = v.x + Math.sin(b) * r, z = v.z - Math.cos(b) * r; if (!isWater(x, z)) { const [px, py] = polar(x - v.x, z - v.z); landPic.push([px, py, 1.2 + k * 0.09]); } } }
  }
  const targets = [], lv = new Map(cpaList.map(c => [c.o, c.level]));
  for (const o of [...live, ...traffic]) { if (o === v || !o.on) continue; const [px, py, r] = polar(o.x - v.x, o.z - v.z); if (r < RADAR_R && r > 15) targets.push([px, py, lv.get(o) || 0]); }
  radarAt = now;
  return radarPic = { land: landPic, targets, key: `${landAt}|${targets.map(t => t[0].toFixed(0) + ',' + t[1].toFixed(0) + t[2]).join(';')}` };
}
// ── Close-approach warnings (v1192, agreed: "close-approach warnings" at the helm). Each boat's way over the ground from
// where the scene has her (the same for the live AIS boats and the timetabled ferries and cruise ships), every 2 s;
// then for each moving boat within 2 nm, the closest point of approach (CPA) and the time to it (TCPA), both boats
// holding their course and speed. New York's harbor is crowded and its ferries pass close all day, so only a pass
// inside 0.1 nm (185 m) within 6 minutes is shown; inside 60 m within 2 minutes is danger. Shown at her helm (the
// wheelhouse or an open boat's console): a line over the view for the closest, and the radar's blip marked.
const CPA = { m: 0.1 * 1852, s: 6 * 60, dangerM: 60, dangerS: 120, look: 2 * 1852 };
const motion = new WeakMap();
let cpaList = [], cpaAt = 0, cpaFor = null;
function trackMotion(o, now) {
  const m = motion.get(o);
  if (!m) { motion.set(o, { x: o.x, z: o.z, t: now, vx: 0, vz: 0, ok: false }); return null; }
  const dt = (now - m.t) / 1000;
  if (dt >= 2) {
    const vx = (o.x - m.x) / dt, vz = (o.z - m.z) / dt;
    if (dt > 8 || Math.hypot(vx, vz) > 25) m.ok = false;   // (a jump: a berthing, a new fix far off, or a gap; start again)
    else { m.vx = m.ok ? m.vx * 0.4 + vx * 0.6 : vx; m.vz = m.ok ? m.vz * 0.4 + vz * 0.6 : vz; m.ok = true; }
    m.x = o.x; m.z = o.z; m.t = now;
  }
  return m.ok ? m : null;
}
function closeApproaches(v) {
  const now = performance.now();
  if (cpaFor !== v) { cpaFor = v; cpaList = []; }
  if (now - cpaAt < 1000) return cpaList;
  cpaAt = now;
  const me = trackMotion(v, now), out = [];
  for (const o of [...live, ...traffic]) {
    if (o === v || !o.on || o.berth) continue;
    const rx = o.x - v.x, rz = o.z - v.z, r = Math.hypot(rx, rz);
    if (r > CPA.look) { motion.delete(o); continue; }
    const m = trackMotion(o, now); if (!m || !me) continue;
    if (Math.hypot(m.vx, m.vz) < 0.5) continue;   // (only a boat making way, 1 kn and more: not those lying at the piers)
    const wx_ = m.vx - me.vx, wz_ = m.vz - me.vz, w2 = wx_ * wx_ + wz_ * wz_;
    if (w2 < 0.25) continue;   // (keeping company, as near as they are)
    const t = -(rx * wx_ + rz * wz_) / w2; if (t <= 0 || t > CPA.s) continue;
    const d = Math.hypot(rx + wx_ * t, rz + wz_ * t); if (d > CPA.m) continue;
    const brg = ((Math.atan2(rx, -rz) / DEG - (v.h || 0)) % 360 + 360) % 360;   // (relative: off her bow)
    out.push({ o, d, t, r, brg, level: d < CPA.dangerM && t < CPA.dangerS ? 2 : 1 });
  }
  out.sort((a, b) => b.level - a.level || a.t - b.t);
  return cpaList = out;
}
// (v1219) a vessel's name is whatever she broadcasts: as text, never as markup
const escHtml = t => String(t ?? '').replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
const cpaEl = document.getElementById('cpawarn');
function showCpa(v) {
  if (!cpaEl) return;
  if (!v) { if (!cpaEl.hidden) cpaEl.hidden = true; cpaFor = null; cpaList = []; return; }
  const L = closeApproaches(v), c = L[0];
  if (!c) { cpaEl.hidden = true; return; }
  const side = c.brg < 10 || c.brg > 350 ? 'dead ahead' : c.brg > 170 && c.brg < 190 ? 'astern' : `${c.brg < 180 ? 'starboard' : 'port'} ${Math.round(c.brg < 180 ? c.brg : 360 - c.brg)}°`;
  const mm = Math.floor(c.t / 60), ss = Math.round(c.t % 60), yd = c.d / 0.9144;
  const html = `<b>${c.level > 1 ? '⚠ Danger' : '⚠ Close quarters'}</b> ${escHtml(vName(c.o))}, ${side}, ${(c.r / 1852).toFixed(2)} nm: passes ${yd < 100 ? Math.round(yd / 10) * 10 + ' yd' : (c.d / 1852).toFixed(2) + ' nm'} off ${c.t < 10 ? 'now' : `in ${mm}:${String(ss).padStart(2, '0')}`}${L.length > 1 ? ` <span>+${L.length - 1} more</span>` : ''}`;
  if (cpaEl.dataset.h !== html) { cpaEl.innerHTML = html; cpaEl.dataset.h = html; }   // (the string written, not the browser's re-serialized markup)
  cpaEl.classList.toggle('danger', c.level > 1); cpaEl.hidden = false;
}
function insidePlane(v, inside) {
  showCpa(inside && nest.mode === 'helm' && (inWheelhouse(v) || atConsole(v)) ? v : null);   // (v1192)
  if (inWheelhouse(v)) {
    if (!inside || nest.mode !== 'helm') { cockpit?.hide(); document.body.classList.remove('inwheel'); return; } if (!cockpit) { wantCockpit(); return; }
    // (her bow painted on only where her model has no wheelhouse of its own: one that has shows her real foredeck, her containers)
    cockpit.show('wheelhouse', { bow: vGroup(v).userData.helm ? 'none' : v.kind === 'ferry' ? 'ferry' : v.kind === 'cruise' ? 'ferry' : v.model === 'tug' ? 'tug' : ['ferry', 'cruise'].includes(v.model) ? 'ferry' : ['cargo', 'tanker', 'ship'].includes(v.model) ? 'ship' : 'work' }); document.body.classList.add('inwheel');
    cockpit.update({ hdg: v.h || 0, cog: v.A?.cog ?? null, turn: rotDpm(v.A?.rot), gs: v.A?.sog ?? v.kn ?? 0, yaw: nest.yaw, pitch: nest.pitch, fov: camera.fov, eyeY: helmOf(v)[1], radar: radarPicture(v) }); return;
  }
  if (atConsole(v)) {
    document.body.classList.remove('inwheel');
    const atHelm = inside && nest.mode === 'helm'; document.body.classList.toggle('atconsole', atHelm);   // (v1182: 📻 there too)
    if (!atHelm) { cockpit?.hide(); return; } if (!cockpit) { wantCockpit(); return; }
    cockpit.show('console'); cockpit.update({ hdg: v.h || 0, cog: v.A?.cog ?? null, turn: rotDpm(v.A?.rot), gs: v.A?.sog ?? 0, yaw: nest.yaw, pitch: nest.pitch, fov: camera.fov }); return;
  }
  document.body.classList.remove('inwheel'); document.body.classList.remove('atconsole');
  // (v1161) a train's cab: her front window's frame, her speed and the next stop
  if (v?.kind === 'rail') { if (!inside || nest.mode !== 'helm') { cockpit?.hide(); return; } cockpit?.show(v.bus ? 'bus' : / train$|^PATH$|^Staten Island Railway$|[Ll]ine$|Trolley$/.test(v.a?.rail || '') ? 'train' : 'railroad'); cockpit?.update({ gs: (v.vs ?? v.v ?? 0) * 2.237, next: v.a?.next || '', dest: v.a?.dest || '', turn: v.turn || 0 }); return; }
  if (v?.kind !== 'air') { cockpit?.hide(); return; }
  if (v.model) v.model.visible = !inside;
  if (!inside) { cockpit?.hide(); return; }
  cockpit?.show(cockpitKind(v));
  cockpit?.update({ gs: v.a.gs || 0, alt: Math.max(0, v.y) * 3.281, hdg: v.h || 0, vr: v.a.vr || 0, ground: !!v.a.ground });
}
// (v1140, reported riding Boston's trains: beside one at South Station the camera was inside the next building) the
// loaded towns' roofs, the highest in each 25 m cell, and a ride camera kept where it can see her: round her to the
// nearest bearing with no roof between, else up over the roofs looking down
const ROOF_CELL = 25, roofKey = (x, z) => `${Math.floor(x / ROOF_CELL)},${Math.floor(z / ROOF_CELL)}`;
function* roofGrid(T) {   // (a job for sliced())
  const G = new Map();
  let k0 = 0;
  for (const b of T.buildings || []) {
    if (++k0 % 64 === 0) yield;
    if (!b.e && !b.r) continue;   // (v1261: a landmark that's no building, the falls' pond, the amphitheatre's lawn: walk on it)
    const top = (b.g ?? 0) + (b.r ?? 0); let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [lo, la] of b.p) { const x = wx(lo), z = wz(la); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    for (let cx = Math.floor(x0 / ROOF_CELL); cx <= Math.floor(x1 / ROOF_CELL); cx++) for (let cz = Math.floor(z0 / ROOF_CELL); cz <= Math.floor(z1 / ROOF_CELL); cz++) {
      const k = `${cx},${cz}`; if (!(G.get(k) >= top)) G.set(k, top);
    }
  }
  return G;
}
const roofAt = (x, z) => { let m = -Infinity; const k = roofKey(x, z); for (const t of townList) if (t.state === 'ready' && t.roofs) { const r = t.roofs.get(k); if (r > m) m = r; } return m; };
roofCheck = roofAt;   // (placeCamera's, above: v1156)
// the buildings' own footprints (v1194, asked of a bus's Side view, which rose over the roofs and lost her: "fix the side
// view so I can see the bus"): the roof grid's 25 m squares count most of a city street as roof, so a camera in the street
// needs the walls themselves. A 50 m hash of each area's footprints, and whether a point's inside one.
const FOOT_CELL = 50, footKey = (x, z) => `${Math.floor(x / FOOT_CELL)},${Math.floor(z / FOOT_CELL)}`;
function* footIndex(T) {   // (a job for sliced())
  const F = new Map();
  let k0 = 0;
  for (const b of T.buildings || []) {
    if (++k0 % 64 === 0) yield;
    if (!b.e && !b.r) continue;   // (v1261: a landmark that's no building, the falls' pond, the amphitheatre's lawn: walk on it)
    const xs = b.p.map(([lo]) => wx(lo)), zs = b.p.map(([, la]) => wz(la));
    const r = { xs, zs, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
    for (let cx = Math.floor(r.x0 / FOOT_CELL); cx <= Math.floor(r.x1 / FOOT_CELL); cx++) for (let cz = Math.floor(r.z0 / FOOT_CELL); cz <= Math.floor(r.z1 / FOOT_CELL); cz++) {
      const k = `${cx},${cz}`; (F.get(k) || F.set(k, []).get(k)).push(r);
    }
  }
  return F;
}
function inBuilding(x, z) {
  const k = footKey(x, z);
  for (const t of townList) {
    if (t.state !== 'ready' || !t.foot) continue;
    for (const r of t.foot.get(k) || []) {
      if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1) continue;
      let c = false; const { xs, zs } = r;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) if ((zs[i] > z) !== (zs[j] > z) && x < (xs[j] - xs[i]) * (z - zs[i]) / (zs[j] - zs[i]) + xs[i]) c = !c;
      if (c) return true;
    }
  }
  return false;
}
// how far from (x, z) the camera can stand off along az (the way nestCamera puts it) before a wall; Infinity: clear to max
function clearRun(x, z, az, max) { const dx = -Math.sin(az), dz = Math.cos(az); for (let d = 1; d <= max; d += 0.75) if (inBuilding(x + dx * d, z + dz * d)) return d; return Infinity; }
// a bus's Behind, Side and Ahead (v1194): from the street, at a person's eye, not a drone's: Side from across her
// (her left, the open street, not the kerb and shop fronts on her right), close enough to stay in the street; if a wall's
// too near there, from her other side. → the camera's bearing
function streetCam(v, el) {
  const want = (nest.mode === 'side' ? 11 : nest.mode === 'bow' ? 26 : 22) / nest.zoom;
  _nt.set(v.x, v.y + 1.7, v.z);
  let best = null;
  for (const flip of [0, 180]) {
    const az = (v.h + nest.yaw + flip) * DEG, D = Math.max(3.5, Math.min(want, clearRun(v.x, v.z, az, want + 2) - 1.5));
    if (!best || D > best.D + 0.5) best = { az, D, flip };
    if (D >= Math.min(want, 8)) break;
  }
  if (best.flip) nest.yaw = (nest.yaw + 180 + 540) % 360 - 180;   // (kept there: no flickering between)
  // (v1216, reported: a SIM5 seen from Behind as two tyres and no bus, walls close round her) never inside her: out past
  // her own end or side (her half-length one way, half-width the other) and 2 m more; where the walls leave no room for
  // that, out there all the same but up over her roof, looking down on her
  const rel = (nest.yaw + best.flip) * DEG, need = Math.abs(Math.cos(rel)) * (v.len || 12.2) / 2 + Math.abs(Math.sin(rel)) * 1.3 + 2;
  const { az, D } = best, squeezed = Math.cos(el) * D < need, r = Math.max(need, Math.cos(el) * D), x = v.x - Math.sin(az) * r, z = v.z + Math.cos(az) * r;
  camera.position.set(x, Math.max(heightAt(lonOf(x), latOf(z)) + 1.6, _nt.y + Math.sin(el) * D, squeezed ? v.y + 3 + 3 : -Infinity), z);
  camera.lookAt(_nt); camera.fov = D < 14 ? 62 : 50;   // (close across the street: wide enough for all 40 ft of her)
  return az;
}
// following a vessel (v1156): the line from the eye down to her clear of the roofs between, the eye raised just enough
sightCheck = () => {
  if (!follow) return;
  const c = camera.position, ty = 4; let need = c.y;
  for (let f = 0.12; f < 0.97; f += 0.07) {
    const r = roofAt(c.x + (view.x - c.x) * f, c.z + (view.z - c.z) * f); if (r === -Infinity) continue;
    const at = 1 - f; need = Math.max(need, ty + (r + 3 - ty) / Math.max(0.05, at));   // (y on the line there = ty + (c.y − ty)·(1 − f))
  }
  if (need > c.y) c.y = Math.min(need, c.y + 600);
};
function clearOfRoofs(at, D, el, az0) {
  const pos = az => [at.x - Math.sin(az) * Math.cos(el) * D, Math.max(camera.position.y, at.y + Math.sin(el) * D), at.z + Math.cos(az) * Math.cos(el) * D];
  const blockedBy = ([x, y, z]) => { let worst = -Infinity; for (let f = 0.08; f <= 1.001; f += 0.06) { const px = at.x + (x - at.x) * f, pz = at.z + (z - at.z) * f, py = at.y + (y - at.y) * f, r = roofAt(px, pz); if (r > py - 1.5) worst = Math.max(worst, r); } return worst; };
  if (blockedBy([camera.position.x, camera.position.y, camera.position.z]) === -Infinity) return;
  for (let k = 20; k <= 180; k += 20) for (const sg of [1, -1]) { const p = pos(az0 + sg * k * DEG); if (blockedBy(p) === -Infinity) { camera.position.set(...p); return; } }
  camera.position.y = Math.max(camera.position.y, blockedBy([camera.position.x, camera.position.y, camera.position.z]) + 12);   // (round her all blocked: over the roofs)
}
// (v1205, for the Brooklyn-to-the-Met tour video, asked: "do a POV of the person doing the walking parts") a walker's
// eye on the sidewalk: { lon, lat, az (looking, 0 = north), pitch (degrees up), h (eye height, 1.7 m), fov }; set by
// __bay3d.walkEye (null to give the camera back), placed after everything has moved, every frame
let eye = null;
// (v1270, asked: "walk up to a library, like the Camden library, and went inside") a room you can walk into (INTERIORS,
// landmarks3d.js: the Camden Public Library's reading room): walk up its front steps to the door, or 🚪 Go in, and you're
// inside (eye.inside), on its floor, kept off its walls and furniture; out the way you came in, or 🚪 Go out
const _iv = new THREE.Vector3();
const inLocal = (I, x, z) => { I.frame.updateWorldMatrix(true, false); const v = I.frame.worldToLocal(_iv.set(x, 0, z)); return { x: v.x, z: v.z }; };
const inWorld = (I, x, y, z) => { I.frame.updateWorldMatrix(true, false); const v = I.frame.localToWorld(_iv.set(x, y, z)); return { x: v.x, y: v.y, z: v.z }; };
const azOf = (I, lx, lz) => { const a = inWorld(I, 0, 0, 0), b = inWorld(I, lx, 0, lz); return (Math.atan2(b.x - a.x, -(b.z - a.z)) / DEG + 360) % 360; };   // (a way in its frame, as a bearing)
function doorNear(x, z, r = 25) {   // the nearest door within r m, outside
  let best = null, bd = r;
  for (const I of INTERIORS) { if (I.inner) continue; const D = I.door, a = inWorld(I, D.x + D.out * 2.5, 0, D.z), d = Math.hypot(a.x - x, a.z - z); if (d < bd) { bd = d; best = I; } }
  return best;
}
function goInside(I) {
  if (!ground || !eye) return;
  ground.endRoute?.(); ground.mode = 'walk'; ground.turnTo = null; ground.pending = null;
  const D = I.door, S0 = I.start, p = S0 ? inWorld(I, S0.x, 0, S0.z) : inWorld(I, D.x - D.out * 1.3, 0, D.z);   // (v1309, asked: North Haven in its big room, Bass Harbor in its fireplace room)
  eye.lon = lonOf(p.x); eye.lat = latOf(p.z); eye.az = S0 ? azOf(I, S0.dx, S0.dz) : azOf(I, -D.out, 0); eye.pitch = 2; eye.inside = I; eye.goal = null;
  showRooms(I);
  ground.sync?.(); signT = 0;
}
// (v1293) from one room through to another of the same building (Southwest Harbor: the reading room, the wing's front-desk
// hall): out of this one's way through, in at the other's, facing on in
// (v1295, asked: "work on the layout, so we see the open doorways between rooms") the rooms of a building all shown while
// you're in any of them, so each doorway opens on the next room; their outside walls and glass out of the way
function showRooms(I) {
  for (const J of INTERIORS) { if (J.name === I.name) J.build?.(); J.inside.visible = J.name === I.name; for (const m of J.panes || []) m.visible = true; }
  for (const J of INTERIORS) if (J.name === I.name) for (const m of J.panes || []) m.visible = false;
}
const linkPair = (I, Lk) => { const J = INTERIORS.find(e => (e.key || e.name) === Lk.to), B = J && (J.links || []).find(l => l.to === (I.key || I.name)); return B ? { J, B } : null; };
// (v1295) two rooms whose ways through meet (within 0.6 m): crossed in a step, no fade
const joined = (I, Lk) => { const P = linkPair(I, Lk); if (!P) return false; const a = inWorld(I, Lk.x, 0, Lk.z), b = inWorld(P.J, P.B.x, 0, P.B.z); return Math.hypot(a.x - b.x, a.z - b.z) < 0.6; };
async function goThrough(I, Lk) {
  const P = linkPair(I, Lk); if (!P || !eye) return; const { J, B } = P;
  if (joined(I, Lk)) {   // (step on through, where you are)
    let q = inLocal(J, wx(eye.lon), wz(eye.lat)); if (!freeIn(J, q.x, q.z)) q = { x: B.x - B.out * 0.45, z: Math.max(B.z - B.w / 2 + 0.4, Math.min(B.z + B.w / 2 - 0.4, q.z)) };
    showRooms(J); const w = inWorld(J, q.x, 0, q.z); eye.lon = lonOf(w.x); eye.lat = latOf(w.z); eye.inside = J; ground?.sync?.(); signT = 0; return; }
  eye.goal = null; walkKeys.clear(); await veil(true, 350); if (!eye) { veil(false, 350); return; }
  showRooms(J);
  const w = inWorld(J, B.x - B.out * 1.2, 0, B.z); eye.lon = lonOf(w.x); eye.lat = latOf(w.z); eye.az = azOf(J, -B.out, 0); eye.pitch = 2; eye.inside = J;
  ground?.sync?.(); signT = 0; await veil(false, 350);
}
// (v1313) up or down a stair (Northeast Harbor's, to the floor above): a fade, then stood at the far end of it, facing on
async function goStair(I, S) {
  const J = INTERIORS.find(e => (e.key || e.name) === S.to); if (!J || !eye) return;
  eye.goal = null; walkKeys.clear(); await veil(true, 350); if (!eye) { veil(false, 350); return; }
  showRooms(J); const w = inWorld(J, S.at.x, 0, S.at.z); eye.lon = lonOf(w.x); eye.lat = latOf(w.z); eye.az = azOf(J, S.at.dx, S.at.dz); eye.pitch = S.at.pitch ?? 0; eye.inside = J;
  ground?.sync?.(); signT = 0; await veil(false, 350);
}
function goOutside() {
  const I = eye?.inside; if (!I) return;
  const D = I.door, p = inWorld(I, D.x + D.out * (D.step ?? 3.4), 0, D.z);   // (step, v1336: how far out its steps reach, the British Museum's 19 m)
  eye.lon = lonOf(p.x); eye.lat = latOf(p.z); eye.az = azOf(I, D.out, 0); eye.pitch = 4; eye.inside = null; eye.goal = null; for (const J of INTERIORS) if (J.name === I.name) { J.inside.visible = false; for (const m of J.panes || []) m.visible = true; }
  ground?.sync?.(); signT = 0;
}
const inDoorway = (I, u, v) => (I.links || []).some(Lk => { const d = (u - Lk.x) * Lk.out; return d > -1.0 && d < 0.6 && Math.abs(v - Lk.z) < Lk.w / 2 - 0.3 && (Lk.joined ??= joined(I, Lk)); });   // (v1295)
const inStair = (I, u, v) => (I.stairs || []).find(S => u >= S.x0 && u <= S.x1 && v >= S.z0 && v <= S.z1);   // (v1313) a stair's foot or head: step in, and up or down it
const freeIn = (I, u, v) => { const R = I.room; if (inStair(I, u, v)) return true; return ((I.area ? I.area(u, v) : u >= R.x0 && u <= R.x1 && v >= R.z0 && v <= R.z1) || inDoorway(I, u, v)) && !I.blocks.some(b => u > b[0] - BODY && u < b[1] + BODY && v > b[2] - BODY && v < b[3] + BODY); };
const BODY = 0.28;   // (v1309, the user: "it's too hard to move around inside": the room kept round furniture, was 0.4 m)
// (v1272, asked: "I want to be able to move around the main reading room, and also look out the windows") a tap or click
// inside: you walk that way, as far as the floor goes or the furniture lets you, and end facing where you tapped; tap a
// window and you're at it, looking out
const _ray = new THREE.Raycaster(), _ndc = new THREE.Vector2();
function indoorTap(cx, cy) {
  const I = eye?.inside; if (!I) return;
  const r = renderer.domElement.getBoundingClientRect(); _ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  _ray.setFromCamera(_ndc, camera); const o = _ray.ray.origin, d = _ray.ray.direction;
  const p = inLocal(I, o.x, o.z), q = inLocal(I, o.x + d.x, o.z + d.z), hx = q.x - p.x, hz = q.z - p.z, hl = Math.hypot(hx, hz); if (hl < 1e-3) return;
  const fy = inWorld(I, 0, I.floor, 0).y, far = d.y < -0.01 ? Math.min(30, (fy - o.y) / d.y * hl) : 30;   // (how far along the floor the tap lands)
  // a window tapped: to stand before it, looking straight out
  I.frame.updateWorldMatrix(true, false);
  const lo = I.frame.worldToLocal(o.clone()), ld = I.frame.worldToLocal(o.clone().add(d)).sub(lo);
  const B = I.book;   // (v1273) the book on the table tapped: to the chair beside it, and open it
  if (B && ld.y < -1e-3) {
    const t = (I.floor + 0.79 - lo.y) / ld.y, bu = lo.x + ld.x * t, bv = lo.z + ld.z * t;
    if (t > 0 && Math.hypot(bu - B.u, bv - B.v) < 0.55) {
      const face = azOf(I, B.u - B.stand.u, B.v - B.stand.v);
      if (Math.hypot(p.x - B.stand.u, p.z - B.stand.v) < 0.8) { eye.az = face; eye.pitch = -32; openBook(); return; }
      const path = roomPath(I, p.x, p.z, B.stand.u, B.stand.v); if (path) { eye.goal = { path, face, then: () => { eye.pitch = -32; openBook(); } }; walkKeys.clear(); }
      return;
    }
  }
  let win = null, wt = Infinity;
  for (const w of I.wins || []) {
    const den = ld.x * -w.nx + ld.z * -w.nz; if (den <= 1e-4) continue;   // (heading out through it)
    const t = ((w.x - lo.x) * -w.nx + (w.z - lo.z) * -w.nz) / den; if (t <= 0 || t >= wt) continue;
    const hx2 = lo.x + ld.x * t, hy = lo.y + ld.y * t, hz2 = lo.z + ld.z * t, along = Math.abs((hx2 - w.x) * w.nz - (hz2 - w.z) * w.nx);
    if (along <= w.half + 0.15 && hy >= w.y0 - 0.2 && hy <= w.y1 + 0.2) { win = w; wt = t; }
  }
  if (win) { const path = roomPath(I, p.x, p.z, win.stand.u, win.stand.v); if (path) { eye.goal = { path, face: azOf(I, -win.nx, -win.nz) }; eye.pitch = 0; walkKeys.clear(); } return; }
  const R = I.room; let tu = p.x, tv = p.z;   // (where the tap lands, or the room's edge that way)
  let St = null; for (let s = 0.1; s <= far; s += 0.1) { const u = p.x + hx / hl * s, v = p.z + hz / hl * s; if (u < R.x0 || u > R.x1 || v < R.z0 || v > R.z1) break; tu = u; tv = v; if ((St = inStair(I, u, v))) break; }
  if (St) { const pth = roomPath(I, p.x, p.z, (St.x0 + St.x1) / 2, (St.z0 + St.z1) / 2); if (pth) { eye.goal = { path: pth, face: eye.az, then: () => goStair(I, St) }; walkKeys.clear(); return; } }   // (v1313) tapped the stair: to it, and up (or down)
  for (const Lk of I.links || []) {   // (v1293) tapped through the way to the next room: there, and through it
    const ux = hx / hl; if (Math.abs(ux) < 1e-3 || ux * Lk.out <= 0) continue; const sL = (Lk.x - p.x) / ux, zL = p.z + hz / hl * sL;
    if (sL > 0 && far >= sL - 0.6 && Math.abs(zL - Lk.z) < Lk.w / 2) { const pth = roomPath(I, p.x, p.z, Lk.x - Lk.out * 0.7, Lk.z); if (pth) { eye.goal = { path: pth, face: azOf(I, Lk.out, 0), then: () => goThrough(I, Lk) }; walkKeys.clear(); return; } }
  }
  const path = roomPath(I, p.x, p.z, tu, tv);
  if (path) { eye.goal = { path, face: azOf(I, hx, hz) }; walkKeys.clear(); }
}
// (v1276, asked: "I can't even find the Rockland Public Library") the libraries you can walk into, for 🔍 Search and
// 📍 Walk to…: where to stand outside each one's door. Chosen, you're stood there facing it (or walked there).
const WING_DOOR = [-68.3267297, 44.2800533];   // (outside the wing's doors on Village Green Way)
const LIBRARIES = [
  { name: 'Camden Public Library', town: 'Camden', lon: -69.06478, lat: 44.21155 },
  { name: 'Northeast Harbor Library', town: 'Northeast Harbor', lon: -68.2912883, lat: 44.2941109 },
  { name: 'Somesville Library', town: 'Somesville', lon: -68.3338216, lat: 44.3623889 }, { name: 'Bass Harbor Memorial Library', town: 'Bernard', lon: -68.3562471, lat: 44.2419031 },   // (v1296: on its porch, off Main Street)
  { name: 'Rockland Public Library', town: 'Rockland', lon: -69.1120613, lat: 44.1053538 },
  { name: 'North Haven Library', town: 'North Haven', lon: -68.8735708, lat: 44.1277282 },
  { name: 'Southwest Harbor Public Library', town: 'Southwest Harbor', lon: -68.3261153, lat: 44.2801188 },
  { name: 'Southwest Harbor Public Library', label: 'the front desk', key: 'swh-wing', town: 'Southwest Harbor', lon: WING_DOOR[0], lat: WING_DOOR[1] },   // (v1293: in at the wing's glass doors)
  { name: 'British Museum', kind: 'Museum', town: 'London', lon: -0.1260516, lat: 51.5186477 },   // (v1336: its hall, the Great Court, Room 4; museumrooms3d.js)
];
// (v1291, asked: "a menu of buildings in a certain town, that you can get teleported inside") the buildings you can go
// into, by town (the nearest town first when you're at street level); chosen, you're straight inside, by its door
const HERE_IN = () => LIBRARIES.filter(L => L.lon > OVERVIEW[0] && L.lon < OVERVIEW[2] && L.lat > OVERVIEW[1] && L.lat < OVERVIEW[3]);   // (v1336: this region's only: London's menus listed Maine's)
function insideTowns() {
  const T = new Map(); for (const L of HERE_IN()) { if (!T.has(L.town)) T.set(L.town, []); T.get(L.town).push(L); }
  const d = L => eye ? Math.hypot(wx(L.lon) - wx(eye.lon), wz(L.lat) - wz(eye.lat)) : 0;
  return [...T].map(([town, Ls]) => ({ town, Ls, d: Math.min(...Ls.map(d)) })).sort((a, b) => eye ? a.d - b.d : a.town.localeCompare(b.town));
}
async function teleportInside(L) {
  await goLibrary(L); const I = findInterior(L); if (I && eye) goInside(I);
}
function findInterior(L) { return INTERIORS.find(e => L.key ? e.key === L.key : e.name === L.name && !e.key); }
const libLabel = L => L.label ? `${L.name}: ${L.label}` : L.name;
function openInsideMenu(btn) {
  let m = document.getElementById('insidemenu'); if (m) { m.remove(); return; }
  m = document.createElement('div'); m.id = 'insidemenu'; m.setAttribute('role', 'menu');
  for (const { town, Ls } of insideTowns()) {
    const h = document.createElement('div'); h.className = 'imtown'; h.textContent = town; m.appendChild(h);
    for (const L of Ls) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.textContent = libLabel(L);
      b.addEventListener('click', () => { m.remove(); teleportInside(L); }); m.appendChild(b); }
  }
  const r = btn.getBoundingClientRect(); m.style.left = `${Math.max(8, r.left)}px`; m.style.top = `${r.bottom + 6}px`;
  document.body.appendChild(m); m.querySelector('button')?.focus();
  const off = e => { if (!m.contains(e.target) && e.target !== btn) { m.remove(); document.removeEventListener('pointerdown', off, true); } };
  document.addEventListener('pointerdown', off, true);
  m.addEventListener('keydown', e => { if (e.key === 'Escape') { m.remove(); btn.focus(); } });
}
async function goLibrary(L) {
  if (!await window.__meDot?.groundAt(L.lon, L.lat, 'walk', true)) return;
  const I = findInterior(L); if (!I || !eye) return;
  const d = inWorld(I, I.door.x, 0, I.door.z), x = wx(eye.lon), z = wz(eye.lat);
  eye.az = (Math.atan2(d.x - x, -(d.z - z)) / DEG + 360) % 360; eye.pitch = 4; ground?.sync?.();
}
// ── (v1273, asked: "now let me go inside a book") the one book on the reading table you can open: Edna St. Vincent
// Millay's "Renascence" (1912; the text is Project Gutenberg's, public domain), begun, the story goes, looking out from
// Mount Battie over Camden, and its opening lines are on a plaque at the summit. Open, its pages turn; ✦ Step into the
// poem, and you're stood there on the summit as its first lines come: the three long mountains (Ragged, Bald, Megunticook,
// west to north), then turned the other way to the islands in the bay, then right round the horizon back to where you
// started. You can walk about up there; 📖 takes you back to the table.
const POEM = { file: 'data/renascence.json', lon: -69.06912, lat: 44.22262, mountains: 285, islands: 128 };   // (just south of the tower, on the summit ledge)
let poem = null, bookEl = null, bookAt = 0, poemTrip = null;
const PAPER = '#f4ecd6';
function bookPages() {   // the poem in pages of ~22 lines, a stanza's gap counted as a line; page 0 its title page
  const pages = [null]; let cur = [];
  for (const [i, st] of poem.stanzas.entries()) for (const [j, l] of st.entries()) {
    if (cur.length >= 22) { pages.push(cur); cur = []; }
    if (j === 0 && i && cur.length) cur.push('');
    cur.push(l);
  }
  if (cur.length) pages.push(cur); return pages;
}
async function openBook() {
  if (!poem) poem = await fetch(POEM.file).then(r => r.json()).catch(() => null);
  if (!poem || !eye?.inside) return;
  if (!bookEl) {
    bookEl = document.createElement('div'); bookEl.id = 'book';
    bookEl.innerHTML = `<style>
#book{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(20,14,10,.55);font-family:Georgia,'Times New Roman',serif}
#book .spread{display:flex;gap:0;background:#7a1a1e;padding:10px;border-radius:6px;box-shadow:0 12px 40px rgba(0,0,0,.6);max-width:94vw;max-height:88vh}
#book .pg{background:${PAPER};color:#2a2118;width:min(380px,44vw);height:min(600px,74vh);padding:26px 30px;box-sizing:border-box;overflow:hidden;font-size:clamp(12px,1.9vh,16px);line-height:1.45}
#book .pg.l{box-shadow:inset -14px 0 18px -14px rgba(60,40,20,.5)} #book .pg.r{box-shadow:inset 14px 0 18px -14px rgba(60,40,20,.5)}
#book .pg p{margin:0;white-space:pre} #book .pg .gap{height:.9em} #book .pg .n{text-align:center;font-size:.8em;color:#8a7a62;margin-top:10px}
#book .ttl{text-align:center;margin-top:30%} #book .ttl h2{font-weight:normal;letter-spacing:.18em;font-size:1.7em;margin:0 0 .6em} #book .ttl div{font-style:italic}
#book .ctl{position:absolute;bottom:4vh;left:0;right:0;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
#book button{font:inherit;font-size:15px;padding:8px 14px;border-radius:18px;border:1px solid #c9b48a;background:${PAPER};color:#2a2118;cursor:pointer}
#book button.go{background:#7a1a1e;color:#fbeed0;border-color:#7a1a1e}
@media (max-width:700px){#book .pg.r{display:none}#book .pg{width:86vw}}
</style><div class="spread"><div class="pg l"></div><div class="pg r"></div></div>
<div class="ctl"><button type="button" class="prev" title="Back a page (←)">‹ Page</button><button type="button" class="next" title="Turn the page (→)">Page ›</button><button type="button" class="go" title="Stand where the poem stands: the summit of Mount Battie">✦ Step into the poem</button><button type="button" class="shut" title="Close the book (Esc)">✕ Close</button></div>`;
    bookEl.querySelector('.prev').onclick = () => turnBook(-1); bookEl.querySelector('.next').onclick = () => turnBook(1);
    bookEl.querySelector('.go').onclick = () => stepIntoPoem(); bookEl.querySelector('.shut').onclick = () => closeBook();
    bookEl.addEventListener('pointerdown', e => e.stopPropagation()); bookEl.addEventListener('wheel', e => e.stopPropagation());
    document.body.appendChild(bookEl);
  }
  bookEl.hidden = false; walkKeys.clear(); drawBook();
}
const twoUp = () => innerWidth > 700;
function drawBook() {
  const P = bookPages(), n = twoUp() ? 2 : 1; bookAt = Math.max(0, Math.min(bookAt - bookAt % n, P.length - 1));
  const page = k => {
    const L = P[k]; if (k >= P.length) return '';
    if (!L) return `<div class="ttl"><h2>RENASCENCE</h2><div>${poem.author}</div><div style="margin-top:.4em">${poem.year}</div><div style="margin-top:3em;font-size:.75em;font-style:normal;color:#8a7a62">from <i>Renascence and Other Poems</i>; text from Project Gutenberg, public domain</div></div>`;
    return L.map(l => l ? `<p>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>` : '<div class="gap"></div>').join('') + `<div class="n">${k}</div>`;
  };
  bookEl.querySelector('.l').innerHTML = page(bookAt); bookEl.querySelector('.r').innerHTML = page(bookAt + 1);
  bookEl.querySelector('.prev').disabled = bookAt === 0; bookEl.querySelector('.next').disabled = bookAt + n >= P.length;
}
function turnBook(d) { if (!poem) return; const n = twoUp() ? 2 : 1; bookAt = Math.max(0, bookAt + d * n); drawBook(); }
function closeBook() { if (bookEl) bookEl.hidden = true; }
addEventListener('keydown', e => {
  if (!bookEl || bookEl.hidden) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') turnBook(1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') turnBook(-1); else if (e.key === 'Escape') closeBook(); else return;
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
function veil(on, ms = 900) {   // the page-coloured fade between the room and the summit
  let v = document.getElementById('veil');
  if (!v) { v = document.createElement('div'); v.id = 'veil'; v.style.cssText = `position:fixed;inset:0;z-index:59;background:${PAPER};opacity:0;pointer-events:none;transition:opacity ${ms}ms`; document.body.appendChild(v); }
  v.style.transitionDuration = ms + 'ms'; requestAnimationFrame(() => { v.style.opacity = on ? 1 : 0; });
  return new Promise(r => setTimeout(r, ms + 30));
}
function poemCaption(lines, hint) {   // the lines across the foot of the view, in the book's type
  let c = document.getElementById('poemcap');
  if (!c) {
    c = document.createElement('div'); c.id = 'poemcap';
    c.style.cssText = 'position:fixed;left:50%;bottom:12vh;transform:translateX(-50%);z-index:58;text-align:center;font-family:Georgia,serif;font-style:italic;font-size:clamp(17px,2.8vh,26px);color:#fff;text-shadow:0 1px 3px #000,0 0 14px rgba(0,0,0,.7);pointer-events:none;transition:opacity .8s;max-width:92vw;line-height:1.4';
    document.body.appendChild(c);
  }
  c.style.opacity = 0;
  return new Promise(r => setTimeout(() => { c.innerHTML = lines.map(l => `<div>${l}</div>`).join('') + (hint ? `<div style="font-style:normal;font-size:.62em;margin-top:.6em;opacity:.9">${hint}</div>` : ''); c.style.opacity = lines.length || hint ? 1 : 0; r(); }, 500));
}
function poemChips(on) {   // up there: back to the book, or the rest of the poem
  let k = document.getElementById('poemchips');
  if (!k && on) {
    k = document.createElement('div'); k.id = 'poemchips';
    k.style.cssText = 'position:fixed;left:50%;bottom:calc(12vh - 46px);transform:translateX(-50%);z-index:58;display:flex;gap:8px';
    k.innerHTML = `<button type="button" class="back" style="font:15px Georgia,serif;padding:7px 14px;border-radius:18px;border:1px solid #c9b48a;background:${PAPER};color:#2a2118;cursor:pointer">📖 Back to the book</button>`;
    k.querySelector('.back').onclick = () => backToBook();
    document.body.appendChild(k);
  }
  if (k) k.hidden = !on;
}
const poemWait = ms => new Promise(r => setTimeout(r, ms));
async function poemTurn(to, secs, trip) {   // turning on the spot, the way the poem turns (counter-clockwise), unless you take over
  const from = eye.az, d = -(((from - to) % 360) + 360) % 360, t0 = performance.now();
  for (;;) {
    await new Promise(r => requestAnimationFrame(r));
    if (poemTrip !== trip || !eye || walkKeys.size) return false;
    const k = Math.min(1, (performance.now() - t0) / (secs * 1000)), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    eye.az = (from + d * e + 360) % 360; if (k >= 1) return true;
  }
}
async function stepIntoPoem() {
  const I = eye?.inside, B = I?.book; if (!I || !ground) return;
  closeBook(); const trip = poemTrip = { I }; await veil(true);
  if (poemTrip !== trip || !eye) { veil(false); return; }
  I.inside.visible = false; for (const m of I.panes || []) m.visible = true; eye.inside = null; eye.goal = null;
  ground.endRoute?.(); ground.mode = 'walk'; ground.turnTo = null; ground.pending = null;
  eye.lon = POEM.lon; eye.lat = POEM.lat; eye.az = POEM.mountains; eye.pitch = 1; ground.sync?.(); signT = 0;
  for (let i = 0; i < 40 && !(heightAt(POEM.lon, POEM.lat) > 150); i++) await poemWait(200);   // (the summit's ground in, under you)
  await poemWait(600); await veil(false, 1400);
  const S = poem.stanzas[0], go = async (lines, ms) => { if (poemTrip !== trip) return false; await poemCaption(lines); await poemWait(ms); return poemTrip === trip; };
  if (!await go(S.slice(0, 2), 4200)) return;
  if (!await go(S.slice(2, 3), 300)) return;
  if (await poemTurn(POEM.islands, 7, trip)) {
    if (!await go(S.slice(2, 4), 4200)) return;
    if (!await go(S.slice(4, 6), 300)) return;
    if (await poemTurn(POEM.islands - 120, 6, trip)) {
      if (!await go(S.slice(6, 8), 300)) return;
      if (await poemTurn(POEM.mountains, 6, trip) && !await go(S.slice(8, 10), 4800)) return;
    }
  }
  if (poemTrip !== trip) return;
  await poemCaption([], 'Mount Battie, Camden · walk about up here, or go back to the book'); poemChips(true);
  setTimeout(() => { if (poemTrip === trip) poemCaption([]); }, 9000);
}
async function backToBook() {
  const T = poemTrip; if (!T || !ground || !eye) { endPoem(); return; }
  poemChips(false); poemCaption([]); await veil(true);
  const I = T.I, B = I.book; endPoem(); if (!eye || !ground) { veil(false); return; }
  goInside(I); const w = inWorld(I, B.stand.u, 0, B.stand.v); eye.lon = lonOf(w.x); eye.lat = latOf(w.z); eye.az = azOf(I, B.u - B.stand.u, B.v - B.stand.v); eye.pitch = -32;
  await poemWait(300); await veil(false); openBook();
}
function endPoem() { poemTrip = null; closeBook(); poemChips(false); const c = document.getElementById('poemcap'); if (c) c.style.opacity = 0; const v = document.getElementById('veil'); if (v) v.style.opacity = 0; }
// the way across the room from (u0, v0) to the free spot nearest (u1, v1): a breadth-first search over 25 cm squares,
// then cut short wherever there's a clear straight line → [{ u, v }, ...]
function roomPath(I, u0, v0, u1, v1) {
  const R = I.room, C = 0.25, nx = Math.ceil((R.x1 - R.x0) / C) + 1, nz = Math.ceil((R.z1 - R.z0) / C) + 1;
  const cu = i => R.x0 + i * C, cv = j => R.z0 + j * C, free = new Uint8Array(nx * nz);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) free[i * nz + j] = freeIn(I, cu(i), cv(j)) ? 1 : 0;
  const near = (u, v) => { let b = -1, bd = Infinity; for (let k = 0; k < free.length; k++) if (free[k]) { const d = (cu(k / nz | 0) - u) ** 2 + (cv(k % nz) - v) ** 2; if (d < bd) { bd = d; b = k; } } return b; };
  const s = near(u0, v0), t = near(u1, v1); if (s < 0 || t < 0) return null;
  const prev = new Int32Array(free.length).fill(-1); prev[s] = s; const Q = [s];
  for (let h = 0; h < Q.length && prev[t] < 0; h++) { const k = Q[h], i = k / nz | 0, j = k % nz;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const ii = i + a, jj = j + b, kk = ii * nz + jj;
      if (ii < 0 || jj < 0 || ii >= nx || jj >= nz || !free[kk] || prev[kk] >= 0) continue; if (a && b && !(free[ii * nz + j] && free[i * nz + jj])) continue; prev[kk] = k; Q.push(kk); } }
  if (prev[t] < 0) return null;
  const cells = []; for (let k = t; k !== s; k = prev[k]) cells.push({ u: cu(k / nz | 0), v: cv(k % nz) }); cells.reverse();
  const clear = (a, b) => { const L = Math.hypot(b.u - a.u, b.v - a.v); for (let d = 0; d <= L; d += 0.1) if (!freeIn(I, a.u + (b.u - a.u) * d / L, a.v + (b.v - a.v) * d / L)) return false; return true; };
  const out = []; let from = { u: u0, v: v0 };
  for (let k = 0; k < cells.length; k++) if (k === cells.length - 1 || !clear(from, cells[k + 1])) { out.push(cells[k]); from = cells[k]; }
  return out;
}
function walkInside(I, step) {
  const a = eye.az * DEG, x = wx(eye.lon), z = wz(eye.lat), p = inLocal(I, x, z), q = inLocal(I, x + Math.sin(a) * step, z - Math.cos(a) * step);
  const R = I.room, D = I.door;
  { const S = inStair(I, q.x, q.z); if (S && !inStair(I, p.x, p.z)) { goStair(I, S); return; } }
  if (!I.upper && (q.x - p.x) * D.out > 0 && (q.x - D.x) * D.out > -0.95 && Math.abs(q.z - D.z) < D.w / 2 + 0.3) { goOutside(); return; }   // (out through the door)
  for (const Lk of I.links || []) if ((q.x - p.x) * Lk.out > 0 && (q.x - Lk.x) * Lk.out > ((Lk.joined ??= joined(I, Lk)) ? 0.02 : -0.5) && Math.abs(q.z - Lk.z) < Lk.w / 2) { if (Lk.joined) { const w2 = inWorld(I, q.x, 0, q.z); eye.lon = lonOf(w2.x); eye.lat = latOf(w2.z); } goThrough(I, Lk); return; }   // (v1293: through to the next room)
  const free = (u, v) => freeIn(I, u, v);
  let u = q.x, v = q.z;
  if (!free(u, v)) { if (free(u, p.z)) v = p.z; else if (free(p.x, v)) u = p.x; else return; }
  const w = inWorld(I, u, 0, v); eye.lon = lonOf(w.x); eye.lat = latOf(w.z);
}
// (v1211) walking at street level: ↑ ahead, ↓ back, ← → turn, Shift to hurry; a wall stops you, or you slide along it
function stepWalk(dt) {
  if (!ground || !eye) return;
  if (eye.heli) return;   // (she flies herself: stepBird)
  if (eye.pod) { stepPod(dt); return; }
  if (ground.mode === 'fly' && !eye.inside) { stepFly(dt); return; }
  if (ground.turnTo != null) {   // (by drone: turning round the corner, 160° a second)
    const off = ((ground.turnTo - eye.az + 540) % 360) - 180, st = 160 * dt;
    if (Math.abs(off) <= st) { eye.az = ground.turnTo; ground.turnTo = null; } else eye.az = (eye.az + Math.sign(off) * st + 360) % 360;
  }
  const R = ground.route;
  if (R && eye.inside) goOutside();   // (v1270: a walk somewhere starts at the door)
  if (R) {   // (v1214) walking (or flying) the way to an address: along it at the speed you've set, looking 8 m ahead
    if (R.arrived) return;
    R.s = Math.min(R.len, R.s + GROUND_SPEEDS[ground.speed[ground.mode]] * (walkKeys.shiftHeld ? 2 : 1) * dt);
    const p = R.at(R.s), q = R.at(Math.min(R.len, R.s + 8));
    eye.lon = lonOf(p.x); eye.lat = latOf(p.z);
    if (Math.hypot(q.x - p.x, q.z - p.z) > 0.3) { const want = (Math.atan2(q.x - p.x, -(q.z - p.z)) / DEG + 360) % 360, off = ((want - eye.az + 540) % 360) - 180; eye.az = (eye.az + off * Math.min(1, dt * 4) + 360) % 360; }
    if (R.s >= R.len) R.arrived = true;
    if (R.arrived || performance.now() - (R.synced || 0) > 500) { R.synced = performance.now(); ground.sync?.(); }
    return;
  }
  if (eye.inside && eye.goal && !walkKeys.size) {   // (v1272) walking to where you tapped, then turning to face it
    const I = eye.inside, G = eye.goal, x = wx(eye.lon), z = wz(eye.lat), p = inLocal(I, x, z), N = G.path[0];
    while (G.path.length > 1 && Math.hypot(G.path[0].u - p.x, G.path[0].v - p.z) < 0.08) G.path.shift();
    const du = (N ? G.path[0].u : p.x) - p.x, dv = (N ? G.path[0].v : p.z) - p.z, dist = Math.hypot(du, dv);
    const want = dist > 0.08 ? azOf(I, du, dv) : G.face, off = ((want - eye.az + 540) % 360) - 180, st = 160 * dt;
    eye.az = Math.abs(off) <= st ? want : (eye.az + Math.sign(off) * st + 360) % 360;
    if (dist > 0.08) { if (Math.abs(off) < 50) { const k = Math.min(dist, GROUND_SPEEDS[ground.speed[ground.mode]] * dt) / dist, w = inWorld(I, p.x + du * k, 0, p.z + dv * k); eye.lon = lonOf(w.x); eye.lat = latOf(w.z); } }
    else if (Math.abs(off) <= st) { eye.goal = null; G.then?.(); }
    return;
  }
  if (eye.goal) eye.goal = null;   // (an arrow key takes over)
  if (!walkKeys.size) return;
  const run = walkKeys.has('Shift') || walkKeys.shiftHeld, turn = (walkKeys.has('ArrowRight') ? 1 : 0) - (walkKeys.has('ArrowLeft') ? 1 : 0), go = (walkKeys.has('ArrowUp') ? 1 : 0) - (walkKeys.has('ArrowDown') ? 1 : 0);
  if (turn) eye.az = (eye.az + turn * 75 * dt + 360) % 360;
  if (!go) return;
  if (eye.inside) { walkInside(eye.inside, GROUND_SPEEDS[ground.speed[ground.mode]] * (run ? 2 : 1) * go * dt); return; }
  let x = wx(eye.lon), z = wz(eye.lat);
  // walking roughly along a named street (within 25° of it), you're kept on it: turned gently onto its line, and drawn
  // back in off its edge, so a long walk follows the street instead of drifting into the buildings (v1211)
  const st = !turn && ground.turnTo == null && nearestStreet(x, z, 30, go > 0 ? eye.az : eye.az + 180);
  if (st) {
    const want = go > 0 ? st.az : st.az + 180, off = ((want - eye.az + 540) % 360) - 180;
    if (Math.abs(off) < 25) {
      eye.az = (eye.az + off * Math.min(1, dt * 3) + 360) % 360;
      const edge = st.d - (st.hw - 1.5); if (edge > 0) { const k = Math.min(1, dt * 2) * edge / st.d; x += (st.x - x) * k; z += (st.z - z) * k; }
    }
  }
  const sp = GROUND_SPEEDS[ground.speed[ground.mode]] * (run ? 2 : 1) * go * dt, a = eye.az * DEG, dx = Math.sin(a) * sp, dz = -Math.cos(a) * sp;
  const ok = (px, pz) => { const m = Math.hypot(px - x, pz - z) || 1; return !inBuilding(px + (px - x) / m * 1.5, pz + (pz - z) / m * 1.5); };   // (stopping 1.5 m short of a wall, not nose to it)
  let nx = x + dx, nz = z + dz;
  if (go > 0 && ground.mode === 'walk') for (const I of INTERIORS) {   // (v1270) up the steps and in at the door
    const D = I.door, p = inLocal(I, x, z), q = inLocal(I, nx, nz), out = (q.x - D.x) * D.out;
    if (out > -0.2 && out < (D.step ? D.step - 1 : 5.5) && Math.abs(q.z - D.z) < D.w / 2 + 0.8 && (q.x - p.x) * D.out < 0) { goInside(I); return; }
  }
  if (!ok(nx, nz)) { if (ok(x + dx, z)) nz = z; else if (ok(x, z + dz)) nx = x; else return; }
  if (parkBridges && ground.mode === 'walk') [nx, nz] = parkBridges.step(x, z, nx, nz);
  eye.lon = lonOf(nx); eye.lat = latOf(nz);
  const P = ground.pending;   // (a turn waiting for its corner: there, or just past it, onto the cross street at the corner itself)
  if (P && go > 0) {
    const hx = Math.sin(eye.az * DEG), hz = -Math.cos(eye.az * DEG), ahead = (P.j.x - nx) * hx + (P.j.z - nz) * hz;
    if (ahead < Math.max(2, Math.abs(sp) * 1.5)) { eye.lon = P.j.lon; eye.lat = P.j.lat; ground.turnTo = (eye.az + P.delta + 360) % 360; ground.pending = null; ground.sync?.(); }
  }
}
addEventListener('keydown', e => { walkKeys.shiftHeld = e.shiftKey; }, true); addEventListener('keyup', e => { walkKeys.shiftHeld = e.shiftKey; }, true);
// (v1338, asked: "drag the little man into a London Eye ferris wheel car and switch to a POV of looking out from that car")
// eye.pod { i, x, z }: aboard capsule i, standing at (x, z) of its floor; the arrows walk you about it, a drag looks round
const _bq = new THREE.Quaternion(), _be = new THREE.Euler();
function stepPod(dt) {
  const P = eye.pod, turn = (walkKeys.has('ArrowRight') ? 1 : 0) - (walkKeys.has('ArrowLeft') ? 1 : 0), go = (walkKeys.has('ArrowUp') ? 1 : 0) - (walkKeys.has('ArrowDown') ? 1 : 0);
  if (turn) eye.az = (eye.az + turn * 60 * dt + 360) % 360;
  if (!go) return;
  const a = (eye.az - eyeWheel.bearing) * DEG, d = go * 1.2 * dt, x = P.x + Math.sin(a) * d, z = P.z - Math.cos(a) * d;
  if (eyeWheel.free(x, z)) { P.x = x; P.z = z; } else if (eyeWheel.free(x, P.z)) P.x = x; else if (eyeWheel.free(P.x, z)) P.z = z;
}
// (v1379, asked: "while hovering, should be able to drop down, and land on the street") on the way down: from where the camera was (D.p, D.q) to a walker's eye,
// over the spot first, then down, slower the lower it is
const _dp = new THREE.Vector3(), _dq = new THREE.Quaternion();
// (2026-12-30, asked: "when you land a drone, you should show it going straight down") from outside, coming down with it to where you'll stand (L.sx, L.sz),
// your eyes on it all the way; down and its rotors stopping, you're on foot beside it
function landingCamera(L) {
  const F = bird.F, now = performance.now(); L.t0 ??= now; L.p ??= camera.position.clone(); L.y0 ??= F.y; L.fov ??= camera.fov;
  const ez = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, end = L.gy + 1.7, k = ez((L.y0 - F.y) / Math.max(0.5, L.y0 - L.end)), h = ez((now - L.t0) / 1000 / Math.max(2.6, L.over + 1.2)), u = L.p.y - L.y0;
  camera.position.set(L.p.x + (L.sx - L.p.x) * h, F.y + u + (end - L.end - u) * k, L.p.z + (L.sz - L.p.z) * h); camera.position.y = Math.max(camera.position.y, Math.max(0, heightAt(lonOf(camera.position.x), latOf(camera.position.z)) || 0) + 1.7); camera.lookAt(F.x, F.y, F.z);
  camera.fov = L.fov + (62 - L.fov) * k; camera.near = 0.3; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); eye.lon = lonOf(F.x); eye.lat = latOf(F.z); view.x = F.x; view.z = F.z; view.az = Math.atan2(F.x - camera.position.x, -(F.z - camera.position.z)); view.dist = 900;
  if (bird.landing?.down > 1.1 && h === 1) L.done();
}
function dropView() {
  if (ground?.parked) { const q = ground.parked; if (ground.mode !== 'walk' || !eye || eye.inside || eye.heli || Math.hypot(wx(eye.lon) - q.x, wz(eye.lat) - q.z) > 45) { ground.parked = null; ground.drone.scale.setScalar(1.4); ground.sync?.(); } else { ground.drone.visible = true; ground.drone.scale.setScalar(0.6); ground.drone.rotation.set(0, -q.az * DEG, 0); ground.drone.position.set(q.x, q.y + 0.12, q.z); } }
  const D = ground?.drop; if (!D) return; const now = performance.now(); D.t0 ??= now; const u = (now - D.t0) / 1000 / D.secs; if (u >= 1 || ground.mode !== 'walk' || !eye || eye.inside || eye.heli) { ground.drop = null; return; }
  const ez = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, k = ez(u / 0.45), h = ez((u - 0.2) / 0.8), foot = camera.position.y - 1.7; _dp.copy(camera.position); _dq.copy(camera.quaternion);
  const H = Math.exp(Math.log(Math.max(2, D.p.y - foot)) * (1 - h) + Math.log(1.7) * h); camera.position.set(D.p.x + (_dp.x - D.p.x) * k, foot + H, D.p.z + (_dp.z - D.p.z) * k); if (ground.parked) { ground.drone.position.y += (H - 1.7) * 0.94; if (u < 0.97) for (const r of ground.drone.rotors) r.rotation.y += 0.9; } camera.quaternion.copy(D.q).slerp(_dq, ez((u - 0.3) / 0.7));
  camera.fov = D.fov + (camera.fov - D.fov) * h; camera.near = clamp(H * 0.02, 0.3, 5); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
function eyeCamera() {
  if (eye.heli) {   // (v1345) beside the pilot, going with her as she banks; or outside, round her at the end of a line
    const F = bird.F, g = bird.group, p = (eye.pitch || 0) * DEG, a = eye.az * DEG; g.updateMatrixWorld(); if (ground?.landing) { landingCamera(ground.landing); return; } if (eye.heli.high) { highCamera(eye.heli.high); return; }
    if (eye.heli.seat && bird.tour && !bird.aboard) { bird.eye(camera.position); camera.quaternion.setFromEuler(_be.set(p, -a, 0, 'YXZ')); }   // (level, however it leans)
    else if (eye.heli.seat) { bird.eye(camera.position); camera.quaternion.copy((bird.pigeon ? bird.body : g).quaternion).multiply(_bq.setFromEuler(_be.set(p, -turnTo(F.az, eye.az) * DEG, 0, 'YXZ'))); }
    else { const c = Math.cos(p); let L = eye.heli.far; if (eye.heli.shot) for (let k = 0; k < 6 && inBuilding(F.x - Math.sin(a) * c * L, F.z + Math.cos(a) * c * L); k++) L *= 0.8; if (bird.reach) { const r = Math.min(L, bird.reach(eye.az)), n = bird.near0 ?? r; L = bird.near0 = r < n ? Math.max(r, n - 0.35) : Math.min(r, n + 0.03); } const H8 = bird.show ? 0 : bird.pigeon ? 0.24 : bird.truck ? 1.35 : bird.runner ? 1.08 : 0.8; camera.position.set(F.x - Math.sin(a) * c * L, F.y + H8 - Math.sin(p) * L, F.z + Math.cos(a) * c * L); camera.position.y = Math.max(camera.position.y, Math.max(0, heightAt(lonOf(camera.position.x), latOf(camera.position.z)) || 0) + (bird.pigeon ? 0.6 : bird.runner || bird.show ? 1 : 2)); camera.lookAt(F.x, F.y + H8, F.z);
      const sc = bird.scene; if (sc) {   // (at the café's door: from the street, then the doorway, then the girl painted beside it; dragging still turns you)
        const { p: P, q: Q, k } = sc, o = turnTo(F.view, eye.az), da = eye.heli.shot ? 0 : turnTo(sc.o ??= o, o) * DEG, dp = eye.heli.shot ? 0 : (eye.pitch - (sc.dp ??= eye.pitch)) * DEG, vx = Q[0] - P[0], vy = Q[1] - P[1], vz = Q[2] - P[2], h = Math.hypot(vx, vz) || 1, up = clamp(Math.atan2(vy, h) + dp, -1.3, 1.3), H = (Math.atan2(vx, -vz)) + da, mix = (a, b) => a + (b - a) * k, L2 = Math.hypot(h, vy);
        camera.position.set(mix(camera.position.x, P[0]), mix(camera.position.y, P[1]), mix(camera.position.z, P[2])); camera.lookAt(mix(F.x, P[0] + Math.sin(H) * Math.cos(up) * L2), mix(F.y + H8, P[1] + Math.sin(up) * L2), mix(F.z, P[2] - Math.cos(H) * Math.cos(up) * L2)); }
    }
    camera.fov = eye.fov ?? 62; camera.near = bird.show ? (eye.heli.seat ? 0.12 : clamp(eye.heli.far * 0.04, 0.25, 1.2)) : bird.tour ? (eye.heli.seat ? clamp(F.y * 0.02, 0.5, 6) : 1.5) : eye.heli.seat ? 0.12 : bird.pigeon ? 0.1 : bird.drone ? 0.3 : 1; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    eye.lon = lonOf(F.x); eye.lat = latOf(F.z); view.x = F.x; view.z = F.z; view.az = a; view.dist = clamp(F.y * 5, 900, 2600); if (bird.show) { view.x = bird.spot[0]; view.z = bird.spot[1]; view.dist = 900; } return;   // (the landing: where it's going, drawn in full by the time it's there)
  }
  if (eye.pod) {
    const p = eyeWheel.podAt(eye.pod.i, eye.pod.x, eyeWheel.EYE, eye.pod.z), a = eye.az * DEG; camera.position.copy(p); camera.rotation.set((eye.pitch || 0) * DEG, -a, 0, 'YXZ');
    camera.fov = eye.fov ?? 62; camera.near = 0.2; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    eye.lon = lonOf(p.x); eye.lat = latOf(p.z); view.x = p.x; view.z = p.z; view.az = a; view.dist = clamp(p.y * 12, 900, 1800); return;
  }
  if (ground?.mode === 'drone' && eye.inside) goOutside();   // (v1270: the drone's outdoors)
  if (ground?.mode === 'drone') {   // (v1213) by drone: behind her and over her, looking down the street ahead
    const x = wx(eye.lon), z = wz(eye.lat), g = Math.max(0, heightAt(eye.lon, eye.lat)), a = eye.az * DEG, H = ground.droneH, sx = Math.sin(a), sz = -Math.cos(a);
    camera.position.set(x - sx * H * 0.9, g + H, z - sz * H * 0.9);
    camera.lookAt(x + sx * H * 1.5, g, z + sz * H * 1.5);
    camera.fov = 60; camera.near = 0.5; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    ground.drone?.position.set(x, g + H * 0.55, z); ground.drone?.rotation.set(0, -a, 0); for (const r of ground.drone?.rotors || []) r.rotation.y += 0.9;
    view.x = x; view.z = z; view.az = a; view.dist = 900; return;
  }
  const x = wx(eye.lon), z = wz(eye.lat), a = eye.az * DEG, p = (eye.pitch ?? 0) * DEG;
  if (ground?.mode === 'fly' && !eye.inside) {   // (v1330) from the drone's own camera, leaning a little into her turns and her speed
    const V = ground.v || { go: 0, turn: 0 }, y = ground.flyY ??= Math.max(0, heightAt(eye.lon, eye.lat) || 0) + ground.flyH;
    camera.position.set(x, y, z); camera.rotation.set(p, -a, -V.turn * 0.12 * DEG, 'YXZ');
    camera.fov = eye.fov ?? 62; camera.near = y < 30 ? 0.3 : 1; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    view.x = x; view.z = z; view.az = a; view.dist = clamp(ground.flyH * 4, 900, 3000); return;
  }
  const y = (eye.inside ? inWorld(eye.inside, 0, eye.inside.floor, 0).y : Math.max(0, heightAt(eye.lon, eye.lat), parkBridges?.floorAt(x, z) ?? 0)) + (eye.h ?? 1.7);   // (v1270: inside, on its floor)
  camera.position.set(x, y, z);
  camera.lookAt(x + Math.sin(a) * Math.cos(p) * 10, y + Math.sin(p) * 10, z - Math.cos(a) * Math.cos(p) * 10);
  camera.fov = eye.fov ?? 62; camera.near = 0.3; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  view.x = x; view.z = z; view.az = a; view.dist = 900;   // (the tiles, the fine ground and the weather where the walker is)
}
function nestCamera() {   // after every vessel has moved: the eye aboard her, looking where you've turned it
  const v = nest.v, g = vGroup(v);
  if (!g.visible && !(v === own && own.r) && !(v.on && nest.mode === 'helm' && atConsole(v))) { leaveRide(); return; }   // (v1170: at an open boat's console her model's hidden, not gone)   // she's gone (out of service, out of season)
  // underground (v1149): in her tunnel, not the street over her (her Drone still over the street); the ride bar says so
  const ug = subway.update(v, nest.mode, nest, camera), ugKey = ug ? `${ug}|${nest.mode}|${subway.station || ''}` : '';
  if (ugKey !== (nest.ugKey || '')) {
    nest.ugKey = ugKey; document.body.classList.toggle('underground', ug === 'tunnel');
    const nm = document.getElementById('ridename');
    if (ug) nm.textContent = `${subway.station ? `At ${subway.station}` : 'In the tunnel'}: ${{ helm: 'in the cab of', side: 'beside', bow: 'ahead of', stern: 'behind' }[nest.mode] || 'with'} ${vTitle(v)}`;
    else ride(v, nest.mode);   // (her own title back)
  }
  if (ug && nest.mode !== 'helm') { view.x = v.x; view.z = v.z; view.dist = 900; view.az = (v.h + nest.yaw) * DEG; camera.updateMatrixWorld(); return; }
  const h = v.h * DEG, sh = Math.sin(h), ch = Math.cos(h);
  const toWorld = ([lx, ly, lz], out) => out.set(v.x + lx * ch - lz * sh, ly, v.z + lx * sh + lz * ch);   // her frame (bow toward −z) to the world
  if (CHASE[nest.mode] && isBus(v)) {
    const az = streetCam(v, clamp(-nest.pitch, 3, 85) * DEG);
    view.x = v.x; view.z = v.z; view.dist = 900; view.az = az;
    insidePlane(v, false);
  } else if (ORBITS(nest.mode)) {
    const L = vLen(v), C = CHASE[nest.mode], D = ((C ? clamp(L * C.d, 18, 700) : clamp(L * 3.2, 45, 900)) + (v.len && nest.mode !== 'side' && nest.mode !== 'drone' ? v.len / 2 : 0)) / nest.zoom, el = clamp(-nest.pitch, 3, 85) * DEG;   // (a train: off her end, not her middle)
    // a camera boat stays on the water (v1002, reported: Bow on the pilot boat at her pier put it among the houses):
    // where her Stern, Side or Bow spot is ashore, it goes round her to the nearest bearing afloat (clear of the
    // piers if it can be); ashore all round (a boat in a slip), it rises over the roofs and looks down on her
    const spot = yaw => { const a = (v.h + yaw) * DEG, r = Math.cos(el) * D; return [v.x - Math.sin(a) * r, v.z + Math.cos(a) * r]; };
    const wet = yaw => heightAt(lonOf(spot(yaw)[0]), latOf(spot(yaw)[1])) <= 0.3, open = yaw => wet(yaw) && !pierSegs(...spot(yaw), 12).length;
    let high = false;
    if (C && !isMover(v) && !wet(nest.yaw)) {   // (a plane's or a train's camera is a drone: anywhere)
      let k = 0;
      for (const ok of [open, wet]) { for (k = 15; k <= 180; k += 15) { if (ok(nest.yaw + k)) { nest.yaw += k; break; } if (ok(nest.yaw - k)) { nest.yaw -= k; break; } } if (k <= 180) break; }
      high = k > 180;
    }
    const az = (v.h + nest.yaw) * DEG;
    _nt.set(v.x, isMover(v) ? v.y + (v.kind === 'rail' ? 3 : 0) : Math.min(L * 0.12, 20) + 1.5, v.z);   // (a plane at her height)
    camera.position.set(_nt.x - Math.sin(az) * Math.cos(el) * D, _nt.y + Math.sin(el) * D, _nt.z + Math.cos(az) * Math.cos(el) * D);
    { const gy = heightAt(lonOf(camera.position.x), latOf(camera.position.z)), up = high || gy > 0.3 ? 28 : 4; if (camera.position.y < gy + up) camera.position.y = gy + up; }   // (never in the ground, nor among the houses)
    if (v.kind !== 'air') clearOfRoofs(_nt, D, el, az);   // (v1156: a boat's camera too, not only a train's: round her clear of the towers on the shore)
    camera.lookAt(_nt); if (!C) camera.rotateX(0.1);   // (low on the water, she's best in the middle)   // her a little below the middle, clear of the bar along the top
    camera.fov = 50;
    view.x = v.x; view.z = v.z; view.dist = Math.max(D * 1.5, 900, airReach(v)); view.az = az;
    insidePlane(v, false);
  } else {
    if (nest.mode === 'nest') { g.updateMatrixWorld(true); v.boat.nest.getWorldPosition(_nw); camera.position.copy(_nw); }
    else { if (nest.mode === 'helm' && inWheelhouse(v)) helmClear(v); camera.position.copy(toWorld(helmOf(v), _nw)); if (isMover(v)) camera.position.y += v.y; }
    camera.rotation.set(nest.pitch * DEG, -(v.h + nest.yaw) * DEG, 0, 'YXZ');
    camera.fov = (nest.mode === 'helm' && inWheelhouse(v) ? WH_FOV : 50) / nest.zoom;   // (v1172: a wheelhouse's wider: her foredeck in the windows)
    view.x = v.x; view.z = v.z; view.dist = Math.max(6000, airReach(v)); view.az = (v.h + nest.yaw) * DEG;
    insidePlane(v, true);   // what loads and what's labelled: round her, out toward the horizon
  }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
// ── The ride's chart (v937, requested: "for each boat that we zoom into, throw up an overview chart so we can put
// the boat in context with respect to its course and destination"): north up, fitted to her whole course (a
// ferry's line with its landings, a cruise ship's track in from the sea, your route with its stops), her place
// and heading on it, the run so far, and a line saying where she's bound, how far and when. A sailboat or lobster
// boat out for the day has no course: a few miles round her, her wake so far and the way she's heading.
// Land and water from the view's own elevation (below). Tap to shrink or enlarge (remembered).
const rcEl = document.getElementById('ridechart'), rcCtx = rcEl?.getContext('2d');
const RC_SMALL_KEY = 'audiochart-bay3d-ridechart-small';
try { document.body.classList.toggle('smallride', localStorage.getItem(RC_SMALL_KEY) === '1'); } catch (_) {}
rcEl?.addEventListener('pointerdown', e => e.stopPropagation());
rcEl?.addEventListener('click', e => {
  e.stopPropagation();
  const small = document.body.classList.toggle('smallride');
  try { localStorage.setItem(RC_SMALL_KEY, small ? '1' : '0'); } catch (_) {}
});
// The land, drawn for the chart's own frame at its own resolution (v939, requested: "make the coastline on the
// chart less blocky"): the elevation interpolated between its samples (the detail tiles where they're loaded,
// else the overview), so the shore is a smooth curve, not the overview's squares; redrawn when the frame moves,
// or when more detail has loaded.
function elevSmooth(lon, lat) {
  const bil = (d, c0, r0) => {
    const c = Math.max(0, Math.min(d.w - 1.001, c0)), r = Math.max(0, Math.min(d.h - 1.001, r0)), ci = Math.floor(c), ri = Math.floor(r), fc = c - ci, fr = r - ri, i = ri * d.w + ci;
    return (d.elev[i] * (1 - fc) + d.elev[i + 1] * fc) * (1 - fr) + (d.elev[i + d.w] * (1 - fc) + d.elev[i + d.w + 1] * fc) * fr;
  };
  for (const T of tiles) {
    if (T.state !== 'ready' || lon < T.w || lon >= T.e || lat < T.s || lat >= T.n) continue;
    const d = T.dem; return bil(d, (lon - d.west) / d.dx - 0.5, (d.north - lat) / d.dy - 0.5);
  }
  const c = (lon - ov.west) / ov.dx - 0.5, r = (ov.north - lat) / ov.dy - 0.5;
  return c >= 0 && r >= 0 && c < ov.w - 1 && r < ov.h - 1 ? bil(ov, c, r) : -3;
}
function rideLandFor(B, size, k) {
  const ready = tiles.filter(T => T.state === 'ready').length, key = `${B.cx},${B.cz},${B.half},${size}`, now = performance.now();
  if (rc.land && rc.land.key === key && (rc.land.ready === ready || now - rc.land.t < 8000)) return rc.land.cv;
  const R = Math.min(640, Math.round(size * Math.min(2, devicePixelRatio))), q = size / R;
  const cv = rc.land?.cv.width === R ? rc.land.cv : Object.assign(document.createElement('canvas'), { width: R, height: R });
  const c = cv.getContext('2d'), img = c.createImageData(R, R), d = img.data, land = new Uint8Array(R * R);
  for (let j = 0; j < R; j++) {
    const lat = latOf(B.cz + ((j + 0.5) * q - (size + 22) / 2) / k);
    for (let i = 0; i < R; i++) land[j * R + i] = elevSmooth(lonOf(B.cx + ((i + 0.5) * q - size / 2) / k), lat) > 0.3 ? 1 : 0;
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
    const n = j * R + i, o = n * 4, L = land[n];
    const edge = L && ((i > 0 && !land[n - 1]) || (i < R - 1 && !land[n + 1]) || (j > 0 && !land[n - R]) || (j < R - 1 && !land[n + R]));
    const [r, g, b] = edge ? [120, 104, 74] : L ? [236, 223, 190] : [200, 222, 234];
    d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  rc.land = { cv, key, ready, t: now };
  return cv;
}
const rc = { v: null, box: null, trail: [], lastT: 0, stops: null, land: null };
function rideCourse(v) {   // her course in world metres, and the places on it ({x, z, name, kind})
  if (v.kind === 'ferry') {
    return { pts: v.T.P, places: ferryStops(v).map(st => ({ x: st.x, z: st.z, name: st.name, f: st.f, kind: 'stop' })) };
  }
  if (v.kind === 'cruise') {
    const P = v.T.P, a = P[0], b = P[P.length - 1];
    return { pts: P, places: [{ x: a[0], z: a[1], name: v.call.arrive ? 'to sea' : v.call.where.replace(/^bound from (\w+).*/, '$1'), kind: 'end' }, { x: b[0], z: b[1], name: v.call.port, kind: 'stop' }] };
  }
  if (v === own && own.r) {
    const P = own.pts, places = [{ x: P[0][0], z: P[0][1], name: 'Start', kind: 'end' }, { x: P[P.length - 1][0], z: P[P.length - 1][1], name: (own.r.name || '').replace(/\s*\([^)]*\)\s*$/, '').split(/\s+(?:to|→|-)\s+/i).pop() || 'End', kind: 'stop' }];
    for (const c of own.nights) { const [x, z] = ownPosAt(c); places.push({ x, z, name: '', kind: 'night' }); }
    return { pts: P, places };
  }
  return null;
}
function rideLine(v) {   // where she's bound, how far, and when
  const nm = m => `${(m / NMm).toFixed(m < 10 * NMm ? 1 : 0)} nm`, clk = m => hhmm(((m % 1440) + 1440) % 1440), now = clockMin();
  if (v.kind === 'ferry' && v.st) {
    const st = v.st, stops = rc.stops || [];
    if (!st.moving) {
      const next = ferryDepartures(v.F, v.T).find(d => d.t >= now - 0.01);
      return `At ${st.at}` + (next ? ` · leaves ${clk(next.t)} for ${next.to}` : ' · done for the day');
    }
    const nx = stops.find(p => p.name === st.next), left = nx ? Math.abs(nx.f - st.f) : 0;
    return `Bound for ${st.next}${st.next !== st.bound ? `, then ${st.bound}` : ''} · ${nm(left)} · ${clk(now + left / (v.F.knots * NMm / 60))}`;
  }
  if (v.kind === 'cruise' && v.st) {
    const st = v.st, left = st.dir > 0 ? v.T.L - st.f : st.f;
    return st.moving ? `${cap(st.doing)} · ${nm(left)}` + (st.dir > 0 ? ` · ${clk(now + left / (v.V.knots * NMm / 60))}` : '') : cap(st.doing);
  }
  if (v === own && own.r) {
    const left = own.total - own.S;
    if (left < 1) return 'Arrived';
    return `${nm(left)} to go` + (boatClock ? ` · arriving about ${clk(now + passageMin(own.total) - passageMin(own.S))}` : ` · ${(left / (OWN_KN * NMm)).toFixed(1)} h at ${OWN_KN} kn`);
  }
  if (isMover(v)) return `${v.label} · heading ${String(Math.round(((v.h % 360) + 360) % 360)).padStart(3, '0')}°`;
  if (v.kind === 'ais') return `${v.label} · heading ${String(Math.round(((v.h % 360) + 360) % 360)).padStart(3, '0')}°${aisDest(v.A.dest) ? ' · bound for ' + aisDest(v.A.dest) : ''}`;
  return `${vDoing(v)} · heading ${String(Math.round(((v.h % 360) + 360) % 360)).padStart(3, '0')}°`;
}
function drawRideChart() {
  if (!rcEl) return;
  const show = nest.on && !!nest.v;
  rcEl.hidden = !show; if (!show) { rc.v = null; return; }
  const v = nest.v, now = performance.now();
  if (rc.v !== v) { rc.v = v; rc.trail = []; rc.box = null; const cs = rideCourse(v); rc.course = cs; rc.stops = cs?.places.filter(p => p.f != null) || null; }
  if (now - rc.lastT > 1500) { rc.lastT = now; rc.trail.push([v.x, v.z]); if (rc.trail.length > 400) rc.trail.shift(); }
  const cs = rc.course, M = 0.6 * NMm;
  if (cs && !rc.box) {   // the whole course, with room round it
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of cs.pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    rc.box = { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, half: Math.max(1.2 * NMm, (Math.max(x1 - x0, z1 - z0)) / 2 + M) };
  }
  if (!cs && (!rc.box || Math.hypot(v.x - rc.box.cx, v.z - rc.box.cz) > rc.box.half * 0.6)) rc.box = { cx: v.x, cz: v.z, half: 2.5 * NMm };   // round her, moving on as she sails out of it
  const dpr = Math.min(2, devicePixelRatio), size = rcEl.clientWidth;
  if (!size) return;
  if (rcEl.width !== Math.round(size * dpr)) rcEl.width = rcEl.height = Math.round(size * dpr);
  const c = rcCtx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const B = rc.box, k = (size - 22) / (2 * B.half), X = x => size / 2 + (x - B.cx) * k, Y = z => (size + 22) / 2 + (z - B.cz) * k;   // (below the line along the top)
  c.fillStyle = 'rgb(200,222,234)'; c.fillRect(0, 0, size, size);
  c.imageSmoothingEnabled = true; c.drawImage(rideLandFor(B, size, k), 0, 0, size, size);
  if (cs) {   // her course, dashed; for your route, the run so far solid
    c.lineWidth = 2; c.strokeStyle = '#a5741f'; c.setLineDash([5, 4]); c.beginPath();
    cs.pts.forEach(([x, z], i) => i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z))); c.stroke(); c.setLineDash([]);
    if (v === own) {
      c.lineWidth = 3; c.strokeStyle = '#7a4f0e'; c.beginPath(); c.moveTo(X(cs.pts[0][0]), Y(cs.pts[0][1]));
      for (let i = 1; i < own.cum.length && own.cum[i] < own.S; i++) c.lineTo(X(cs.pts[i][0]), Y(cs.pts[i][1]));
      c.lineTo(X(own.x), Y(own.z)); c.stroke();
    }
  }
  if (rc.trail.length > 1 && v !== own) {   // her wake on the chart, since you came aboard
    c.lineWidth = 2; c.strokeStyle = 'rgba(122,79,14,0.75)'; c.beginPath();
    rc.trail.forEach(([x, z], i) => i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z))); c.lineTo(X(v.x), Y(v.z)); c.stroke();
  }
  if (!cs) {   // no course: the way she's heading, a mile on
    const a = v.h * DEG; c.lineWidth = 1.5; c.strokeStyle = '#a5741f'; c.setLineDash([3, 4]); c.beginPath();
    c.moveTo(X(v.x), Y(v.z)); c.lineTo(X(v.x + Math.sin(a) * NMm), Y(v.z - Math.cos(a) * NMm)); c.stroke(); c.setLineDash([]);
  }
  // the places on her course, the next one in red
  const st = v.st, nextName = v.kind === 'ferry' && st ? (st.moving ? st.next : null) : null;
  c.font = '600 10.5px "Source Sans 3", system-ui, sans-serif'; c.textBaseline = 'middle';
  for (const p of cs?.places || []) {
    const x = X(p.x), y = Y(p.z), hot = p.name && (p.name === nextName || (v.kind !== 'ferry' && p.kind === 'stop'));
    c.fillStyle = p.kind === 'night' ? '#e0a843' : hot ? '#d0342c' : '#2fa35a'; c.strokeStyle = '#fbfcf8'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 4, y); c.lineTo(x, y + 5); c.lineTo(x - 4, y); c.closePath(); c.fill(); c.stroke();
    if (!p.name) continue;
    const left = x > size * 0.62; c.textAlign = left ? 'right' : 'left';
    c.lineWidth = 3; c.strokeStyle = 'rgba(251,252,248,0.9)'; c.strokeText(p.name, x + (left ? -7 : 7), y);
    c.fillStyle = '#1d2a30'; c.fillText(p.name, x + (left ? -7 : 7), y);
  }
  // the other traffic, small
  for (const o of [...traffic, ...live]) if (o !== v && o.on) { const x = X(o.x), y = Y(o.z); if (x > 0 && y > 0 && x < size && y < size) { c.fillStyle = '#22324a'; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); } }
  // what you're looking at, then her
  const cx = X(v.x), cy = Y(v.z);
  if (!ORBITS(nest.mode)) {
    const look = v.h + nest.yaw, hf = 2 * Math.atan(Math.tan(camera.fov * DEG / 2) * camera.aspect) / DEG, a0 = (look - hf / 2 - 90) * DEG, a1 = (look + hf / 2 - 90) * DEG;
    c.fillStyle = 'rgba(214,162,74,0.25)'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, size * 0.18, a0, a1); c.closePath(); c.fill();
  }
  c.save(); c.translate(cx, cy); c.rotate(v.h * DEG);
  c.fillStyle = '#1d2a30'; c.strokeStyle = '#fbfcf8'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(5, -2, 4, 7); c.lineTo(-4, 7); c.quadraticCurveTo(-5, -2, 0, -9); c.closePath(); c.fill(); c.stroke();
  c.restore();
  // where she's bound, along the top; north and the scale
  const line = rideLine(v);
  c.fillStyle = 'rgba(29,42,48,0.82)'; c.fillRect(0, 0, size, 20);
  c.fillStyle = '#f3efe4'; c.font = '600 11px "Source Sans 3", system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  let t = line; while (c.measureText(t).width > size - 12 && t.length > 4) t = t.slice(0, -2); if (t !== line) t = t.trimEnd() + '…';
  c.fillText(t, 6, 10.5);
  c.fillStyle = '#1d2a30'; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText('N', 13, 24);
  c.beginPath(); c.moveTo(13, 37); c.lineTo(9, 45); c.lineTo(17, 45); c.closePath(); c.fill();
  const nmBar = [0.25, 0.5, 1, 2, 5, 10].find(n => n * NMm * k > size * 0.18) || 10, bar = nmBar * NMm * k;
  c.fillRect(size - 10 - bar, size - 12, bar, 2.5);
  c.textAlign = 'right'; c.textBaseline = 'bottom'; c.font = '500 10px "JetBrains Mono", monospace'; c.fillText(`${nmBar} nm`, size - 10, size - 14);
  c.strokeStyle = 'rgba(20,35,42,0.35)'; c.lineWidth = 1; c.strokeRect(0.5, 0.5, size - 1, size - 1);
}

const REL = rel => {   // a bearing off the bow in a lookout's words
  const a = Math.abs(rel), side = rel > 0 ? 'starboard' : 'port';
  return a < 6 ? 'dead ahead' : a < 30 ? `fine on the ${side} bow` : a < 60 ? `on the ${side} bow` : a < 82 ? `broad on the ${side} bow` : a < 98 ? `abeam to ${side}` : a < 150 ? `abaft the ${side} beam` : a < 174 ? `on the ${side} quarter` : 'dead astern';
};
const KIND = { daysailer: 'a daysailer', pocket: 'a sloop', cruiser: 'a sloop', yacht: 'a yacht', cd25: 'a sloop', schooner: 'a schooner', lobster: 'a lobster boat', angelique: 'a ketch' };
function lookoutReport() {
  if (!nest.on) return;
  const b = nest.v, from = ORBITS(nest.mode) ? (() => { const [lx, ly, lz] = helmOf(b), h = b.h * DEG; return { x: b.x + lx * Math.cos(h) - lz * Math.sin(h), y: ly, z: b.z + lx * Math.sin(h) + lz * Math.cos(h) }; })() : camera.position;
  const eye = Math.max(1.5, from.y), ex = from.x, ez = from.z;   // (from the drone: as from her helm)
  const inSight = (x, z, hgt) => {   // over the horizon? behind land?
    const d = Math.hypot(x - ex, z - ez);
    if (d / NMm > 2.08 * (Math.sqrt(eye) + Math.sqrt(Math.max(1, hgt)))) return null;
    for (let k = 0.04; k < 0.97; k += 0.02) {
      const px = ex + (x - ex) * k, pz = ez + (z - ez) * k, y = eye + (hgt - eye) * k - (d * k) * (d * (1 - k)) / (2 * 6.4e6 / 0.87);
      if (heightAt(lonOf(px), latOf(pz)) > y + 2) return null;
    }
    return d;
  };
  const seen = [];
  const add = (name, x, z, hgt, rank) => { const d = inSight(x, z, hgt); if (d != null && d > 150) seen.push({ name, d, rel: ((Math.atan2(x - ex, -(z - ez)) / DEG - b.h + 540) % 360) - 180, rank }); };
  for (const l of litNavs) if (l.name && /Light/.test(l.name)) add(l.name, l.x, l.z, l.hgt || 15, 0);
  for (const t of townList) add(t.short, t.x, t.z, 15, 1);
  for (const p of places) if (p.elev) add(p.n, p.x, p.z, p.elev, 2);
  for (const o of fleet) if (o !== b && Math.hypot(o.x - ex, o.z - ez) < 6 * NMm) add(o === bowdoin ? 'the schooner Bowdoin' : KIND[o.boat.type] || 'a vessel', o.x, o.z, o.boat.L > 20 ? 25 : 8, 3);   // vessels within 6 nm
  for (const o of traffic) if (o !== b && o.on && Math.hypot(o.x - ex, o.z - ez) < 8 * NMm) add(o.kind === 'ferry' ? `the ${o.F.called || (o.F.kind === 'cbl' ? 'Casco Bay Lines ferry' : (o.F.says || 'ferry').toLowerCase())} ${titleCase(o.F.vessel || '')}`.trim() : `a ${o.V.name}`, o.x, o.z, o.kind === 'cruise' ? 50 : 12, 3);
  for (const o of live) if (o !== b && o.on && Math.hypot(o.x - ex, o.z - ez) < 8 * NMm) add(`the ${o.what.toLowerCase()} ${aisName(o.A)}`, o.x, o.z, o.L > 100 ? 40 : o.L > 25 ? 14 : 6, 3);
  if (b !== own && own.r && own.boat.group.visible) add('your boat', own.x, own.z, 8, 3);
  const pickN = (rank, n) => seen.filter(o => o.rank === rank).sort((p, q) => p.d - q.d).slice(0, n);
  const list = [...pickN(3, 3), ...pickN(0, 3), ...pickN(1, 3), ...pickN(2, 2)];
  const nm = d => d < 926 ? `${Math.round(d / 0.9144 / 10) * 10} yards` : `${(d / NMm).toFixed(1)} nm`;
  const lines = list.map(o => `${o.name.charAt(0).toUpperCase() + o.name.slice(1)}, ${REL(o.rel)}, ${nm(o.d)}`);
  const horizon = 2.08 * Math.sqrt(eye);
  const head = env.foggy ? 'Fog all round; nothing in sight.' : lines.length ? `From ${nest.mode === 'nest' ? `${vName(b)}'s crow's nest` : b === own ? 'your helm' : vLen(b) > 30 && !b.boat ? `the bridge of ${vTitle(b)}` : `${b.boat ? 'the ' + vName(b).toLowerCase() : vName(b)}'s helm`}, ${Math.round(eye / 0.3048)} feet up, horizon ${horizon.toFixed(1)} miles:` : 'Nothing in sight but water.';
  nestRep.innerHTML = '';
  const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '×'; x.title = 'Close'; x.addEventListener('click', () => { nestRep.textContent = ''; }); nestRep.appendChild(x);
  clearTimeout(lookoutReport.t); lookoutReport.t = setTimeout(() => { nestRep.textContent = ''; }, 45000);   // (off the view after a while)
  const h = document.createElement('div'); h.className = 'head'; h.textContent = head; nestRep.appendChild(h);
  if (!env.foggy) for (const t of lines) { const li = document.createElement('div'); li.textContent = t; nestRep.appendChild(li); }
  shrinkable(nestRep);
  try { window.parent?.__audioChartViews?.say?.((env.foggy ? head : lines.length ? 'Lookout reports: ' + lines.join('. ') : head) + '.'); } catch (_) {}
}
if (nestOK) {
document.getElementById('crowsnest').addEventListener('click', () => nest.on && nest.mode === 'nest' && nest.v === bowdoin ? leaveRide() : ride(bowdoin, 'nest'));
document.getElementById('nestdown').addEventListener('click', leaveRide);
for (const [id, m] of RIDE_BTNS) document.getElementById(id)?.addEventListener('click', () => ride(nest.v, m));
document.getElementById('nestreport').addEventListener('click', lookoutReport);
// Following a boat (v969, requested: "add them while following too"): a bar naming her, with Helm, Drone, Stern,
// Side and Bow to go aboard or round her from here, and ✕ to stop following. Your own boat too (v970, requested:
// "add Stern, Side and Bow for my own boat too").
const followHud = document.getElementById('followhud');
if (followHud) {
  shrinkable(followHud);
  for (const ev of ['pointerdown', 'wheel', 'touchstart']) followHud.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  for (const b of followHud.querySelectorAll('button[data-m]')) b.addEventListener('click', () => { if (follow) ride(follow, b.dataset.m); });
  document.getElementById('followstop').addEventListener('click', stopFollow);
  const fc = document.getElementById('followchart');
  fc.hidden = !chartHook(); fc.addEventListener('click', () => follow && showOnChart(follow));
  setInterval(() => {   // her nearest mark, its bearing from her and range (v1000)
    const el = document.getElementById('followfix'), v = !followHud.hidden && follow;
    setRoute('followroute', v || null);
    el.textContent = v ? (o => o ? `${o.m.n} bears ${fixBrg(o)}, ${fixRange(o.d)}` : '')(marksNear(v.x, v.z, 1)[0]) : '';
  }, 1000);
}
syncFollowHud = function sync() {   // every frame: cheap unless who's followed changes
  if (!followHud) return;
  const v = follow && !nest.on && vGroup(follow).visible ? follow : null;
  if (v === sync.v) return;
  sync.v = v; followHud.hidden = !v;
  if (v) followHud.querySelector('#followname').textContent = `Following ${vName(v)}${v === own ? ' (yours)' : v.kind === 'ferry' || v.kind === 'ais' || isMover(v) ? ' · ' + v.label : ''}`;
  if (v) relabel(followHud.querySelectorAll('button[data-m], #followchart'), isMover(v) ? v.kind : null);
  { const ib = document.getElementById('followinfo'); if (ib) ib.hidden = !hasCard(v); setRoute('followroute', v); }
  if (v && !isMover(v)) document.getElementById('followchart').hidden = !chartHook();
};
document.getElementById('bowdoinbtn').addEventListener('click', () => {
  if (!bowdoin) return;
  if (nest.on) leaveRide();
  markCurrent(null); foldPanel(true);
  if (aboveFog || env.foggy) applyConditions({ vis: 'clear' });
  follow = bowdoin; document.getElementById('sailboat').classList.add('on');
  flyTo({ x: bowdoin.x, z: bowdoin.z, dist: 160, tilt: 64 * DEG, az: (bowdoin.h + 35) * DEG }, 3000);
});
  // shown while there's a Bowdoin to go to: the fleet's, or yours when she's on the water here
  const syncNestBtns = () => { const has = !!bowdoin?.boat.group.visible; for (const id of ['crowsnest', 'bowdoinbtn']) document.getElementById(id).hidden = !has && !nest.on; };
  syncNestBtns(); setInterval(syncNestBtns, 1000);
}

function updateFleet(dt) {
  const up = env.W.heel > 0, heel = env.W.heel * DEG, cp = camera.position, show = !aboveFog;
  const FLEET_K = clamp(view.dist / 150, 1, 20);
  const realBowdoin = live.some(v => v.W?.model === 'bowdoin');   // (the real one's out there: she stands aside)
  for (const b of fleet) {
    b.boat.group.visible = show && !(b === bowdoin && realBowdoin);
    const go = up || b.boat.power, kn = b.boat.kn || BOAT_KN;   // a lobster boat works in a calm too
    if (b.want == null || b.left <= 0) pickLeg(b);
    const twa = Math.abs(((env.C.windFrom - b.want + 540) % 360) - 180);
    if (up && !b.boat.power && twa < 40) pickLeg(b);   // the wind shifted onto her bow: bear away onto a new leg
    if (go) {
      const turn = ((b.want - b.h + 540) % 360) - 180, step = 25 * dt * FLEET_K / 6;
      b.h = (b.h + clamp(turn, -step, step) + 360) % 360;
      const v = kn * NMm / 3600 * FLEET_K * dt, a = b.h * DEG;
      b.x += Math.sin(a) * v; b.z -= Math.cos(a) * v; b.left -= v;
    }
    const p = b.trim(env.C.windFrom, b.h, env.W.tws ?? 8, up ? kn : 0, dt * FLEET_K / 4);
    b.boat.trim(p, heel, up);
    b.boat.wake(0); b.going = go;   // (its wake is in the water: updateWakes)
    { const d = Math.hypot(b.x - cp.x, cp.y, b.z - cp.z); b.boat.group.scale.setScalar(nest.on && (b === nest.v || d < 1500) ? 1 : boatScale(b.boat, d)); }   // never smaller than 1.6×: the closest you can come is ~120 m (but life-size round you when you're aboard a vessel)
    b.boat.group.position.set(b.x, 0, b.z);
    b.boat.group.rotation.y = -b.h * DEG;
  }
}

// ── Ferries and cruise ships (v933, requested: "the occasional cruise ship traffic", and "whatever ferries or
// cruise ships we show are on realistic courses"). By the real clock: the Fox Islands ferries back and forth on
// their charted lines (data/ferries.json, from OpenStreetMap) through the day, and on a call day a cruise ship
// in from the sea to her anchorage for the day and out again in the evening, or a small one between ports,
// on tracks the router planned at her draft (data/cruise_ships.json). Not in Empty Bay: nothing afloat there.
// ?cruise=<call id>|all and ?clock=HH:MM are for testing.
const traffic = [], trafficLit = [];
const FORCE_CRUISE = params.get('cruise') || '';
// The scene's clock (v934, the user's idea: "put a clock on the screen, and turn it to the time the ferry or
// cruise ship will pass by"): the real time to begin with (or ?clock=HH:MM); the 🕗 panel sets it, runs it
// faster, and lists what's coming, each a jump to that moment and that vessel. Once you've set it, the light
// follows it too (the sun's height then: night, dawn, day or sunset), until you pick a Time in the weather panel.
const realMin = () => minOfDay();   // (the bay's time, not this device's: v1041)
const simClock = { base: (() => { const c = params.get('clock'); return c && /^\d\d?:\d\d$/.test(c) ? mins(c) : realMin(); })(), at: performance.now(), rate: 1, light: false };
// Linked to your boat (v936, requested: "link the two clocks"): while she sails a route (▶ Sail it, or a
// Virtual Journey) the clock is her time on passage from when she left, so you meet each ferry when you
// would; moving the clock yourself lets go of her.
let boatClock = null;   // () => minutes; set by your boat's code below
const clockMin = () => Math.max(0, Math.min(1439.9, boatClock ? boatClock() : simClock.base + (performance.now() - simClock.at) / 60000 * simClock.rate));
const sceneMs = () => bayMs(clockMin());   // the scene's moment, as an instant (the bay's day)
function setClock(min, rate = simClock.rate, byUser = true) {
  boatClock = null;
  Object.assign(simClock, { base: Math.max(0, Math.min(1439.9, min)), at: performance.now(), rate });
  if (byUser) { simClock.light = true; lightForClock(); }
  syncClock();
}
function lightForClock() {   // the weather panel's time of day, from where the sun is at the scene's time
  if (!simClock.light) return;
  const sp = sunPos(latOf(view.z), lonOf(view.x), new Date(sceneMs()));
  const time = sp.alt < -6 ? 'night' : sp.alt < 6 ? (sp.brg < 180 ? 'dawn' : 'sunset') : 'day';
  if (time !== env.C.time) applyConditions({ time });
}
const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
if (!EMPTY) Promise.all([getJSON('./data/ferries.json').catch(() => null), getJSON('./data/cruise_ships.json').catch(() => null), getJSON('./data/windjammers.json').catch(() => null)]).then(([fd, cd, wd]) => {
  // (live AIS: the ferries' and the windjammers' full names, and what they are)
  // (a ferry run to a timetable has several boats, each her own name and length: F.boats, v993)
  const boatsOf = F => F.boats ? F.boats.map((b, bi) => ({ ...F, ...b, bi })) : [F];
  setKnown(knownList(fd, wd));
  const here = P => P.some(([lo, la]) => inBay([lo, la]));   // (this bay's: v992)
  for (const F of (fd?.ferries || []).filter(F => here(ferryLine(F))).flatMap(boatsOf)) {
    const T = trackOf(ferryLine(F), wx, wz), group = (F.kind === 'launch' ? launchModel : (F.kind === 'cbl' || F.kind === 'ctc') ? cblModel : ferryModelSimple)(F, trafficLit); group.visible = false; scene.add(group);
    traffic.push({ kind: 'ferry', F, T, group, L: F.length_m || 46, x: T.P[0][0], z: T.P[0][1], on: false, label: '' });
  }
  for (const call of callsOn(cd, bayDay(), FORCE_CRUISE).filter(c => here(c.track))) {
    const V = cd.vessels[call.vessel], T = trackOf(call.track, wx, wz), group = cruiseShipModel(V, trafficLit); group.visible = false; scene.add(group);
    traffic.push({ kind: 'cruise', call, V, T, group, L: V.length_m, x: T.P[0][0], z: T.P[0][1], on: false, label: '' });
    console.log(`[bay3d] cruise ship today: ${call.id}`);
  }
  for (const v of traffic) if (v.kind === 'ferry' && v.F.slips) for (const end of ['from', 'to']) {
    const sp = v.F.slips[end]; if (!sp) continue;
    const group = ferrySlipModel(Math.min(12.2, v.L * 0.26), v.L); scene.add(group);
    const sl = { v, name: v.F[end], brg: sp.brg, x0: wx(sp.lon), z0: wz(sp.lat), x: wx(sp.lon), z: wz(sp.lat), group, fitN: -1 };
    slips.push(sl); placeSlip(sl);
  }
  centralPiers();
}).catch(err => console.warn('[bay3d] traffic', err)).finally(() => slipsReadyResolve());
if (EMPTY) slipsReadyResolve();
// ── The Maine State ferry slips (v943, on request: "The dock for this ferry looks unrealistic ... These large Maine
// State ferries have characteristic tall green gantries"): at each end of the car ferries' runs a slip
// (vessels.js ferrySlipModel: wing walls, the transfer bridge and its green lift gantry), its head and the bearing
// out of it from data/ferries.json (from OpenStreetMap). Where the drawn ground puts the head ashore, the slip moves
// out along its bearing to the water's edge, once the detailed ground there has loaded. A ferry waiting at a slip
// lies in it, her stern (the car ramp) at the bridge and her bow to the sea.
function placeSlip(sl) {
  sl.group.position.set(sl.x, 0, sl.z); sl.group.rotation.y = -sl.brg * DEG;
}
function fitSlips() {
  let moved = false;
  const ready = tiles.filter(T => T.state === 'ready').length;
  for (const sl of slips) {
    sl.group.visible = !aboveFog && !EMPTY;
    if (sl.fitN === ready) continue;
    const lon = lonOf(sl.x0), lat = latOf(sl.z0);
    if (!tiles.some(T => T.state === 'ready' && lon >= T.w && lon < T.e && lat >= T.s && lat < T.n)) continue;   // (the detail isn't here yet)
    sl.fitN = ready;
    const ux = Math.sin(sl.brg * DEG), uz = -Math.cos(sl.brg * DEG);
    let lastLand = -Infinity;
    for (let d = -30; d <= 45; d += 3) if (elevSmooth(lonOf(sl.x0 + ux * d), latOf(sl.z0 + uz * d)) > 0.3) lastLand = d;
    const d = lastLand >= 0 ? lastLand + 3 : 0;
    sl.x = sl.x0 + ux * d; sl.z = sl.z0 + uz * d; placeSlip(sl); moved = true;
  }
  if (moved) centralPiers();
}
// a point in a slip's own frame: lx across it (+ to starboard looking out to sea), t out along it from its head
function slipLocal(sl, X, Z) { const h = sl.brg * DEG, dx = X - sl.x, dz = Z - sl.z; return { lx: dx * Math.cos(h) + dz * Math.sin(h), t: dx * Math.sin(h) - dz * Math.cos(h) }; }
function slipWorld(sl, lx, t) { const h = sl.brg * DEG; return [sl.x + lx * Math.cos(h) + t * Math.sin(h), sl.z + lx * Math.sin(h) - t * Math.cos(h)]; }
function inSlip(sl, X, Z) { const { W, WL } = sl.group.userData.walls, p = slipLocal(sl, X, Z); return Math.abs(p.lx) < W / 2 + 6 && p.t > -26 && p.t < WL + 6; }
// Two slips side by side (Rockland's; v949, requested: "add piers for the Rockland ferry terminal"): a planked pier
// on piles fills the water between their inner fender piers, out to the shorter one's end, as at the real terminal.
let centralGroups = [];
function centralPiers() {
  for (const gp of centralGroups) { scene.remove(gp); gp.traverse(o => o.geometry?.dispose()); }
  centralGroups = [];
  const plankM = new THREE.MeshLambertMaterial({ color: 0x8a7a64 }), pileM = new THREE.MeshLambertMaterial({ color: 0x4b4136 });
  for (let i = 0; i < slips.length; i++) for (let j = i + 1; j < slips.length; j++) {
    const A = slips[i], B = slips[j]; if (Math.hypot(A.x - B.x, A.z - B.z) > 40) continue;
    const wa = A.group.userData.walls, wb = B.group.userData.walls, sa = slipLocal(A, B.x, B.z).lx > 0 ? 1 : -1, sb = slipLocal(B, A.x, A.z).lx > 0 ? 1 : -1;
    const wallX = (w, sx, t) => sx * (w.W / 2 + w.FL * Math.max(0, (t - w.WL * 0.7) / (w.WL * 0.3)) ** 2 + 1.4);
    const L = Math.min(wa.WL, wb.WL) * 0.95, pa = [], pb = [];
    for (let t = 0; t <= L + 0.01; t += L / 12) { pa.push(slipWorld(A, wallX(wa, sa, t), t)); pb.push(slipWorld(B, wallX(wb, sb, t), t)); }
    if (Math.hypot(pa[0][0] - pb[0][0], pa[0][1] - pb[0][1]) < 1.5) continue;   // (walls already touching)
    const poly = [...pa, ...pb.reverse()], sh = new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.translate(0, 4.05, 0);
    const gp = new THREE.Group(); gp.add(new THREE.Mesh(geo, plankM));
    const xs = poly.map(p => p[0]), zs = poly.map(p => p[1]), inside = (x, z) => { let c = false; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) { const [xi, zi] = poly[a], [xj, zj] = poly[b]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    const pg = []; for (let x = Math.min(...xs); x <= Math.max(...xs); x += 4) for (let z = Math.min(...zs); z <= Math.max(...zs); z += 4) if (inside(x, z)) { const c = new THREE.CylinderGeometry(0.28, 0.28, 6.5, 6); c.translate(x, 0.8, z); pg.push(c); }
    for (const c of pg) gp.add(new THREE.Mesh(c, pileM));
    scene.add(gp); centralGroups.push(gp);
  }
}
// The shore side of each terminal (v950, requested: "add piers for the other ferry terminals too"): where the town
// data has no terminal of its own (Rockland's has; Vinalhaven's has its office), the staging lot behind the slip,
// its lanes running down to her, and beside it the ticket office, both found on the drawn ground clear of the
// town's buildings, and the road from the transfer bridge up to the lot. Placed once the slip is fitted and the
// detail and the town there have loaded, and again when either changes.
function townBuildingsNear(x, z, r) {
  const out = [];
  for (const t of townList) if (t.data && Math.hypot(t.x - x, t.z - z) < 6000) for (const b of t.data.buildings) {
    const P = b.p.map(([lo, la]) => [wx(lo), wz(la)]), cx = P.reduce((a, p) => a + p[0], 0) / P.length, cz = P.reduce((a, p) => a + p[1], 0) / P.length;
    if (Math.hypot(cx - x, cz - z) < r) out.push({ x: cx, z: cz, r: Math.max(...P.map(p => Math.hypot(p[0] - cx, p[1] - cz))), n: b.n || '' });
  }
  return out;
}
function terminalFor(sl) {
  if (sl.term) { scene.remove(sl.term); disposeGroup(sl.term); for (const m of sl.termLit || []) trafficLit.splice(trafficLit.indexOf(m), 1); sl.term = null; }
  if (slips.some(o => o !== sl && o.term && Math.hypot(o.x - sl.x, o.z - sl.z) < 60)) return;   // (two slips side by side share one)
  const blds = townBuildingsNear(sl.x, sl.z, 400);
  if (blds.some(b => /ferry terminal/i.test(b.n) && Math.hypot(b.x - sl.x, b.z - sl.z) < 200)) return;   // the town has the whole terminal
  const office = !blds.some(b => /ferr/i.test(b.n) && Math.hypot(b.x - sl.x, b.z - sl.z) < 200);
  const el = (lx, t) => { const [X, Z] = slipWorld(sl, lx, t); return elevSmooth(lonOf(X), latOf(Z)); };
  // a rectangle w across by l along the slip's line, centred at (lx, t): its ground, or null where it isn't dry and level and clear
  const site = (lx, t, w, l) => {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const e = el(lx + (i / 4 - 0.5) * w, t + (j / 4 - 0.5) * l); if (!(e > 2)) return null; lo = Math.min(lo, e); hi = Math.max(hi, e); }
    if (hi - lo > 3.5) return null;
    for (const b of blds) { const p = slipLocal(sl, b.x, b.z); if (Math.abs(p.lx - lx) < w / 2 + b.r + 3 && Math.abs(p.t - t) < l / 2 + b.r + 3) return null; }
    return { lo, hi };
  };
  const LW = 24, LL = 40;
  let best = null;
  for (let t = -(26 + LL / 2 + 2); t >= -150; t -= 6) for (let lx = -64; lx <= 64; lx += 8) {
    const score = Math.hypot(lx * 1.5, t + 26); if (best && score >= best.score) continue;
    const s = site(lx, t, LW, LL); if (s) best = { lx, t, score, ...s };
  }
  if (!best) return;
  const g = new THREE.Group(), lit = [], ry = -sl.brg * DEG;
  const put = (obj, lx, t, y, rot = 0) => { const [X, Z] = slipWorld(sl, lx, t); obj.position.set(X, y, Z); obj.rotation.y = ry + rot; g.add(obj); };
  // (the lot's lanes run along the slip's line, its stop line at the end toward her)
  put(terminalLot(LW, LL, Math.round(Math.abs(sl.x0)) + 7, lit), best.lx, best.t, best.hi + 0.12, 0);
  if (office) for (const side of [1, -1]) {   // the office beside the lot, at its end toward the slip
    const lx = best.lx + side * (LW / 2 + 7), t = best.t + LL / 2 - 6, s = site(lx, t, 9, 16);
    if (s) { put(terminalHouse(lit), lx, t, s.hi, side * Math.PI / 2); break; }
  }
  // the road from the bridge's shore end up to the lot, on a causeway of fill with rip-rap sides where it crosses
  // the water or the low shore
  const a = [0, -27], b = [best.lx, best.t + LL / 2], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(2, Math.ceil(dl / 3));
  const ux = (b[0] - a[0]) / dl, ut = (b[1] - a[1]) / dl, top = [], sides = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, lx = a[0] + (b[0] - a[0]) * f, t = a[1] + (b[1] - a[1]) * f;
    const y = i === n ? best.hi + 0.13 : Math.max(el(lx, t) + 0.15, 3.6 + (best.hi + 0.13 - 3.6) * f ** 2), foot = Math.min(el(lx, t), y) - 0.5, spread = 3.6 + Math.max(0, y - foot) * 1.3;
    for (const s of [-1, 1]) {
      const [X, Z] = slipWorld(sl, lx - s * ut * 3.6, t + s * ux * 3.6); top.push(X, y, Z);
      const [X2, Z2] = slipWorld(sl, lx - s * ut * spread, t + s * ux * spread); sides.push(X, y, Z, X2, foot, Z2);
    }
  }
  const strip = (pos, stride, quads) => { const idx = []; for (let i = 0; i < n; i++) for (const [p, q] of quads) { const k = i * stride; idx.push(k + p, k + q, k + stride + p, k + q, k + stride + q, k + stride + p); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
  g.add(new THREE.Mesh(strip(top, 2, [[0, 1]]), new THREE.MeshLambertMaterial({ color: 0x55585b, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })));
  g.add(new THREE.Mesh(strip(sides, 4, [[0, 1], [2, 3]]), new THREE.MeshLambertMaterial({ color: 0x8e8a82, side: THREE.DoubleSide })));
  trafficLit.push(...lit); sl.termLit = lit; sl.term = g; scene.add(g);
}
function fitTerminals() {
  if (EMPTY) return;
  for (const sl of slips) {
    if (sl.term) sl.term.visible = !aboveFog;
    if (sl.fitN < 0) continue;
    const towns = townList.filter(t => t.data && Math.hypot(t.x - sl.x, t.z - sl.z) < 6000).length, key = sl.fitN + ':' + towns + ':' + sl.x.toFixed(1);
    if (sl.termKey !== key) { sl.termKey = key; terminalFor(sl); }
  }
}
setInterval(fitSlips, 2000);
setInterval(fitTerminals, 2500);
const slipFor = (v, name) => slips.find(sl => sl.v === v && sl.name === name);
// Alongside at the landings (v941, reported with a screenshot: the mail boat lay on top of the Northeast Harbor
// pier, where OpenStreetMap's ferry line begins). Where a town's piers are loaded (data/buildings), a ferry waiting
// at a landing lies alongside the pier or wharf edge nearest it, on whichever side is open water clear of the other
// piers, bow the way her line runs; leaving and coming in she eases between that berth and her line over 150 m.
// Where there are no piers in the data (or none near), she stays on her line as before.
function ferryStops(v) {
  if (v.stopsF) return v.stopsF;
  const T = v.T, at = (lon, lat) => { const x = wx(lon), z = wz(lat); let bi = 0, bd = Infinity; T.P.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; bi = i; } }); return T.c[bi]; };
  const list = [{ name: v.F.from, f: 0 }, ...(v.F.stops || []).filter(st => !st.summer || ferryLine(v.F) === v.F.summer_line).map(st => ({ name: st.name, f: at(st.lon, st.lat) })), { name: v.F.to, f: T.L }];
  return (v.stopsF = list.map(st => { const p = alongTrack(T, st.f); return { ...st, x: p.x, z: p.z, hdg: p.hdg }; }));
}
// New York's ferry docks (v1187, asked: "now draw the ferry docks in New York", after a live ferry at her landing lay
// with her bow up the bank): the piers and floating landings at its 66 ferry terminals that the building tiles don't
// already draw, and a landing float where a terminal has none (www/data/docks/, design/docks/build_nyc_docks.py).
// Drawn as the towns' piers are; each its own entry here, for the piers' searches (pierSegs, deckAt, findBerth).
const dockSets = [];
// The Staten Island Ferry's slips (v1189, asked: "draw the Staten Island ferry slips"): Whitehall's three side by side
// along the terminal's water face (its outline in OpenStreetMap, 95 m; the ferry route's end in the middle one, the
// boats coming in on 348°), St. George's four where OpenStreetMap's four approaches end, in the notches of the
// terminal's saw-tooth face, fanned as it is. Each its head (lon, lat) and the bearing out of it to sea. Their fender
// racks as the Maine slips' (vessels.js ferrySlipModel), for 95 by 21 m boats; no bridge or gantry out on the water,
// theirs being inside the terminal buildings. A Staten Island boat stopped near one lies in it.
const SI_SLIPS = [
  { name: 'Whitehall, slip 1', lon: -74.01260, lat: 40.70067, brg: 168 }, { name: 'Whitehall, slip 2', lon: -74.01303, lat: 40.70055, brg: 168 },
  { name: 'Whitehall, slip 3', lon: -74.01342, lat: 40.70056, brg: 168 },
  { name: 'St. George, slip 3', lon: -74.07272, lat: 40.64485, brg: 31 }, { name: 'St. George, slip 4', lon: -74.07212, lat: 40.64451, brg: 56 },
  { name: 'St. George, slip 5', lon: -74.07165, lat: 40.64370, brg: 78 }, { name: 'St. George, slip 6', lon: -74.07136, lat: 40.64309, brg: 84 },
].map(sl => ({ ...sl, x: wx(sl.lon), z: wz(sl.lat) }));
if (RID === 'new-york-harbor' && !EMPTY) for (const sl of SI_SLIPS) {
  sl.group = ferrySlipModel(21.3, 95, { bridge: false }); sl.group.position.set(sl.x, 0, sl.z); sl.group.rotation.y = -sl.brg * DEG; scene.add(sl.group);
  // (its racks among the piers, for the other boats to keep off: each wall a line along her length)
  const { W, WL } = sl.group.userData.walls, ux = Math.sin(sl.brg * DEG), uz = -Math.cos(sl.brg * DEG);
  for (const sx of [-1, 1]) { const ox = -uz * sx * (W / 2 + 0.5), oz = ux * sx * (W / 2 + 0.5), at = t => [lonOf(sl.x + ox + ux * t), latOf(sl.z + oz + uz * t)];
    dockSets.push({ name: sl.name, x: sl.x, z: sl.z, data: { piers: [{ p: [at(0), at(WL)], kind: 'breakwater', area: false, w: 1.5, d: 4.4 }] } }); }   // (a breakwater to the piers' searches: kept off, not berthed at)
}
const siSlipNear = (x, z, r) => SI_SLIPS.filter(sl => sl.group).reduce((b, sl) => { const d = Math.hypot(sl.x - x, sl.z - z); return d < r && (!b || d < b.d) ? { sl, d } : b; }, null)?.sl;
if (RID === 'new-york-harbor' && !EMPTY) getJSON('./data/docks/new-york-harbor.json').then(D => {
  D.piers = D.piers.filter(pr => !/St\.? George|Whitehall|Staten Island Ferry/i.test(pr.name || ''));   // (v1189: the slips' own racks there instead)
  for (const pr of D.piers) { const n = pr.p.length; dockSets.push({ name: pr.name, x: wx(pr.p.reduce((a, q) => a + q[0], 0) / n), z: wz(pr.p.reduce((a, q) => a + q[1], 0) / n), data: { piers: [pr] } }); }
  const g = buildTown({ name: 'Ferry docks', buildings: [], piers: D.piers }); scene.add(g);
  for (const v of live) v.berthKey = null;   // (the stopped ferries: berthed afresh)
}).catch(err => console.warn('[bay3d] ferry docks', err));
function pierSegs(x, z, r) {   // the pier and wharf edges within r metres: {ax, az, bx, bz, w, berth}
  const out = [];
  for (const t of townList.concat(dockSets)) {
    if (!t.data?.piers || Math.hypot(t.x - x, t.z - z) > 15000) continue;
    for (const pr of t.data.piers) {
      const P = pr.p.map(([lo, la]) => [wx(lo), wz(la)]), w = pr.area ? 0 : (pr.w || 3), berth = pr.kind !== 'breakwater';
      const n = pr.area ? P.length : P.length - 1;
      for (let i = 0; i < n; i++) {
        const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length];
        if (segDist(x, z, ax, az, bx, bz) < r) out.push({ ax, az, bx, bz, w, berth, fl: !!(pr.fl && !pr.area) });
      }
    }
  }
  return out;
}
// the top of the wharf or pier deck at a point, if there's one there (v1058: a helicopter landing on a wharf sets down
// on its planks, not under them; terrain3d.js draws them at deckY)
function deckAt(x, z) {
  let top = 0;
  for (const t of townList.concat(dockSets)) {
    if (!t.data?.piers || Math.hypot(t.x - x, t.z - z) > 15000) continue;
    for (const pr of t.data.piers) {
      if (pr.kind === 'breakwater') continue;
      const P = pr.p.map(([lo, la]) => [wx(lo), wz(la)]), deckY = Math.max(0.6, pr.d);
      let on = false;
      if (pr.area) for (let i = 0, j = P.length - 1; i < P.length; j = i++) { if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; }
      else for (let i = 0; i < P.length - 1 && !on; i++) on = segDist(x, z, ...P[i], ...P[i + 1]) < (pr.w || 3) / 2;
      if (on) top = Math.max(top, deckY);
    }
  }
  return top;
}
function segDist(x, z, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1);
  return Math.hypot(x - (ax + dx * t), z - (az + dz * t));
}
function findBerth(v, stop) {
  const L = vLen(v), B = Math.min(12.2, L * 0.28), obst = pierSegs(stop.x, stop.z, 100 + L), cands = obst.filter(g => g.berth && segDist(stop.x, stop.z, g.ax, g.az, g.bx, g.bz) < 80);
  if (!townList.concat(dockSets).some(t => t.data && Math.hypot(t.x - stop.x, t.z - stop.z) < 15000)) return undefined;   // no town data here yet: ask again later
  let best = null;
  for (const g of cands) {
    const len = Math.hypot(g.bx - g.ax, g.bz - g.az); if (len < 5) continue;
    const ux = (g.bx - g.ax) / len, uz = (g.bz - g.az) / len, tp = clamp(((stop.x - g.ax) * ux + (stop.z - g.az) * uz), 0, len);
    for (const side of [-1, 1]) for (const dt of [0, -L / 3, L / 3, -L * 0.7, L * 0.7]) {
      const t = clamp(tp + dt, Math.min(len / 2, L * 0.35), Math.max(len / 2, len - L * 0.35)), off = g.w / 2 + B / 2 + 1;
      const cx = g.ax + ux * t - uz * side * off, cz = g.az + uz * t + ux * side * off;
      let ok = true;
      for (let a = -0.5; a <= 0.5 && ok; a += 0.25) for (const b of [-0.5, 0, 0.5]) {   // her hull: open water, clear of every pier
        const px = cx + ux * a * L - uz * b * B, pz = cz + uz * a * L + ux * b * B;
        if (!isWater(px, pz) || obst.some(o => o !== g && segDist(px, pz, o.ax, o.az, o.bx, o.bz) < o.w / 2 + 0.8) || segDist(px, pz, g.ax, g.az, g.bx, g.bz) < g.w / 2 + 0.5) { ok = false; break; }
      }
      if (!ok) continue;
      const score = Math.hypot(cx - stop.x, cz - stop.z) + Math.abs(dt) * 0.2;
      if (!best || score < best.score) {
        const h = Math.atan2(ux, -uz) / DEG, d = ((stop.hdg - h + 540) % 360) - 180;   // bow the way her line runs there
        best = { x: cx, z: cz, h: Math.abs(d) <= 90 ? h : h + 180, score };
      }
    }
  }
  return best;
}
// (v1188, asked: "make the ferries dock bow-in") a ferry in at a dock bow first, as New York's do at their floating
// landings (and the Staten Island boats into their slips): square to a dock's face, her stem a metre off it, her hull
// out over open water clear of the other piers; the face and place nearest where she reported, and a bow the way her
// own heading has it if it can (her AIS heading, when she sends one, is the best word on which face she's at)
function findBowBerth(v, stop) {
  const L = vLen(v), B = Math.min(12.2, L * 0.28), obst = pierSegs(stop.x, stop.z, 100 + L), cands = obst.filter(g => g.berth && segDist(stop.x, stop.z, g.ax, g.az, g.bx, g.bz) < 80);
  let best = null;
  for (const g of cands) {
    const len = Math.hypot(g.bx - g.ax, g.bz - g.az); if (len < B) continue;   // (a face narrower than her bow: not one to come in to)
    const ux = (g.bx - g.ax) / len, uz = (g.bz - g.az) / len, tp = clamp((stop.x - g.ax) * ux + (stop.z - g.az) * uz, B / 2, len - B / 2);
    for (const side of [-1, 1]) for (const dt of [0, -len / 4, len / 4]) {
      const t = clamp(tp + dt, B / 2, len - B / 2), nx = -uz * side, nz = ux * side, off = g.w / 2 + 1;   // (n: out from the face)
      const sx = g.ax + ux * t + nx * off, sz = g.az + uz * t + nz * off, cx = sx + nx * L / 2, cz = sz + nz * L / 2;   // her stem, her middle
      let ok = true;
      for (let a = 0.1; a <= 1 && ok; a += 0.15) for (const b of [-0.5, 0, 0.5]) {   // her hull, from just abaft her stem to her stern
        const px = sx + nx * a * L - nz * b * B, pz = sz + nz * a * L + nx * b * B;
        if (!isWater(px, pz) || obst.some(o => segDist(px, pz, o.ax, o.az, o.bx, o.bz) < o.w / 2 + 0.6)) { ok = false; break; }
      }
      if (!ok) continue;
      const h = (Math.atan2(-nx, nz) / DEG + 360) % 360, dh = Math.abs(((stop.hdg - h + 540) % 360) - 180);
      const score = Math.hypot(cx - stop.x, cz - stop.z) + Math.abs(dt) * 0.2 + (stop.sure ? dh * 0.4 : 0);
      if (!best || score < best.score) best = { x: cx, z: cz, h, score };
    }
  }
  return best;
}
function berthOf(v, stop) {
  const sl = slipFor(v, stop.name);
  if (sl) { const ux = Math.sin(sl.brg * DEG), uz = -Math.cos(sl.brg * DEG), k = vLen(v) / 2 + 0.6; return { x: sl.x + ux * k, z: sl.z + uz * k, h: sl.brg }; }   // in her slip
  v.berths ||= {};
  const b = v.berths[stop.name], now = performance.now();
  if (b && (b.pose || now - b.t < 5000)) return b.pose;
  const pose = findBerth(v, stop) || null;   // (none yet: look again in a while, as the town and the detailed ground load)
  v.berths[stop.name] = { pose, t: now };
  return pose;
}
function berthPose(v, st) {
  const stops = ferryStops(v), near = f => stops.reduce((a, b) => Math.abs(b.f - f) < Math.abs(a.f - f) ? b : a);
  const ease = (bp, w) => {   // w 0 at the berth, 1 on her line
    const k = w * w * (3 - 2 * w), dh = ((v.h - bp.h + 540) % 360) - 180;
    v.x = bp.x + (v.x - bp.x) * k; v.z = bp.z + (v.z - bp.z) * k; v.h = bp.h + dh * k;
  };
  if (!st.moving) { const bp = berthOf(v, near(st.f)); if (bp) ease(bp, 0); return; }
  const R = 150, dFrom = Math.abs(st.f - st.f0), dTo = Math.abs(st.f1 - st.f);
  if (dFrom < R) { const bp = berthOf(v, near(st.f0)); if (bp) ease(bp, dFrom / R); }
  else if (dTo < R) { const bp = berthOf(v, near(st.f1)); if (bp) ease(bp, dTo / R); }
}
function updateTraffic() {
  const minute = clockMin(), cp = camera.position, lk = env.lightsK || 0;
  for (const m of trafficLit) m.emissiveIntensity = lk;
  let anyCruise = false;
  for (const v of traffic) {
    const st = liveOK ? null : v.kind === 'ferry' ? ferryState(v.F, v.T, minute) : cruiseState(v.call, v.V, v.T, minute);   // (live AIS: the real ones instead)
    v.on = !!st && !aboveFog; v.group.visible = v.on; v.st = st;
    if (!st) continue;
    const p = alongTrack(v.T, st.f), hdg = st.dir > 0 ? p.hdg : p.hdg + 180;
    v.x = p.x; v.z = p.z; v.h = hdg;
    if (v.kind === 'ferry') berthPose(v, st);   // alongside at a landing, not on the pier where her line begins (v941)
    v.group.position.set(v.x, 0, v.z); v.group.rotation.y = -v.h * DEG;
    for (const w of v.group.userData.wake) w.visible = false;   // (her wake is in the water: updateWakes)
    // drawn a little bigger from far off, as the sailboats are (less: she's big already)
    v.group.scale.setScalar(eye || (nest.on && nest.v === v) ? 1 : capTall(Math.max(1, Math.min(v.kind === 'cruise' ? 3 : 8, Math.hypot(p.x - cp.x, cp.y, p.z - cp.z) / 250 * Math.sqrt(8 / v.L) * 0.6)), tallOf(v.group)));
    v.label = v.kind === 'ferry' ? `${v.F.says || 'Ferry'} ${st.moving ? 'to ' + st.bound : 'at ' + st.at}` : `${v.V.name[0].toUpperCase() + v.V.name.slice(1)}, ${st.doing}`;
    if (v.kind === 'cruise' && v.on) anyCruise = true;
  }
  const btn = document.getElementById('cruisebtn'); if (btn) btn.hidden = !anyCruise;
}
document.getElementById('cruisebtn')?.addEventListener('click', () => {
  const v = traffic.find(o => o.kind === 'cruise' && o.on); if (!v) return;
  markCurrent(null); foldPanel(true);
  flyTo({ x: v.x, z: v.z, dist: Math.max(900, v.L * 4), tilt: 58 * DEG, az: ((v.h || 0) + 40) * DEG }, 3000);
  follow = v;
});

// What's coming today: the ferries' departures and the cruise ships' arrivals and departures, by the scene's clock
const cap = t => t[0].toUpperCase() + t.slice(1);
function trafficEvents() {
  const ev = [];
  for (const v of traffic) {
    if (v.kind === 'ferry') {
      for (const d of ferryDepartures(v.F, v.T)) ev.push({ t: d.t, v, text: `${v.F.says || 'Ferry'} leaves ${d.from} for ${d.to}` });
    } else {
      const c = v.call, nm = cap(v.V.name), run = v.T.L / (v.V.knots * 1852 / 60);
      if (c.arrive) ev.push({ t: mins(c.arrive) - run, v, text: `${nm} comes in from the sea, bound for ${c.port}` },
        { t: mins(c.arrive), v, text: `${nm} anchors ${c.where.replace(/^at anchor /, '')}` },
        { t: mins(c.depart), v, text: `${nm} weighs anchor and puts to sea` });
      else ev.push({ t: mins(c.leave), v, text: `${nm} ${c.where.replace(/^bound/, 'leaves')}`.replace(' to ', ' for ') });
    }
  }
  return ev.sort((a, b) => a.t - b.t);
}
const clockBtn = document.getElementById('clockbtn'), clockPanel = document.getElementById('clockpanel');
function syncClock() {
  if (!clockBtn) return;
  const m = clockMin();
  clockBtn.textContent = `🕗 ${hhmm(m)}${boatClock ? ' ⛵' : simClock.rate > 1 ? ` ×${simClock.rate}` : ''}`;
  if (clockPanel.hidden) return;
  clockPanel.querySelector('#clocktime').textContent = hhmm(m);
  clockPanel.querySelector('#clocklink').hidden = !boatClock;
  const sl = clockPanel.querySelector('#clockslider'); if (document.activeElement !== sl) sl.value = String(Math.round(m));
  for (const b of clockPanel.querySelectorAll('[data-rate]')) b.classList.toggle('on', !boatClock && Number(b.dataset.rate) === simClock.rate);
}
function fillComing() {
  const list = clockPanel.querySelector('#coming'), m = clockMin(), next = trafficEvents().filter(e => e.t >= m - 1).slice(0, 7);
  list.innerHTML = '';
  if (!next.length) { list.innerHTML = '<li class="none">Nothing more on the water today</li>'; return; }
  for (const e of next) {
    const li = document.createElement('li'), btn = document.createElement('button'); btn.type = 'button';
    btn.innerHTML = `<b>${hhmm(e.t)}</b> ${e.text}`;
    btn.addEventListener('click', () => {   // a couple of minutes before, at the vessel, following her
      if (!boatClock) setClock(e.t - 2);   // (with your boat's clock: where the vessel is now, the time kept)
      const t = boatClock ? clockMin() : e.t + 1;
      const st = e.v.kind === 'ferry' ? ferryState(e.v.F, e.v.T, t) : cruiseState(e.v.call, e.v.V, e.v.T, t);
      if (st) {
        const p = alongTrack(e.v.T, st.f), hdg = st.dir > 0 ? p.hdg : p.hdg + 180;
        markCurrent(null); foldPanel(true);
        flyTo({ x: p.x, z: p.z, dist: Math.max(700, e.v.L * 4), tilt: 58 * DEG, az: (hdg + 40) * DEG }, 2500);
        follow = e.v;
      }
      fillComing();
    });
    li.appendChild(btn); list.appendChild(li);
  }
}
if (clockBtn && !EMPTY) {
  clockBtn.hidden = false;
  clockBtn.addEventListener('click', () => {
    clockPanel.hidden = !clockPanel.hidden;
    if (!clockPanel.hidden) { clockPanel.openOut?.(); const wx = document.getElementById('wxpanel'); if (wx) wx.hidden = true; fillComing(); syncClock(); }
  });
  for (const ev of ['pointerdown', 'wheel', 'touchstart']) clockPanel.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  clockPanel.querySelector('#clockslider').addEventListener('input', e => { setClock(Number(e.target.value)); fillComing(); });
  clockPanel.querySelector('#clocknow').addEventListener('click', () => { setClock(realMin(), 1); fillComing(); });
  for (const b of clockPanel.querySelectorAll('[data-rate]')) b.addEventListener('click', () => setClock(clockMin(), Number(b.dataset.rate)));
  setInterval(() => { syncClock(); lightForClock(); if (!clockPanel.hidden && (simClock.rate > 1 || boatClock)) fillComing(); }, 1000);
}

// ── ⛴ Underway (v937, requested: "in the table of active ferries and craft, there would be a place to click to
// zoom to that boat"): what's on the water now: your boat, the ferries and cruise ships (by the scene's clock),
// Bowdoin, and the sailboats and lobster boats nearest where you're looking. Each: Helm, aboard at her helm;
// Drone, by drone over her; Follow, fly over and follow her in this view.
const uwBtn = document.getElementById('underwaybtn'), uwPanel = document.getElementById('underway');
// when she's due (v942, requested: "for ferries, please add a column for ETA"): a ferry under way, at her next
// landing; one alongside, when she leaves; a cruise ship bound in, at her anchorage or port; your boat with the
// clock linked to her, at the end of her route. {t: 'HH:MM', sub: what it's for}
function vEta(v) {
  const now = clockMin(), st = v.st;
  if (v.kind === 'ferry' && st) {
    if (!st.moving) { const nx = ferryDepartures(v.F, v.T).find(d => d.t >= now - 0.01); return nx ? { t: hhmm(nx.t), sub: 'leaves' } : null; }
    const nx = ferryStops(v).find(p => p.name === st.next), left = nx ? Math.abs(nx.f - st.f) : 0;
    return { t: hhmm(now + left / (v.F.knots * NMm / 60)), sub: st.next };
  }
  if (v.kind === 'cruise' && st?.moving && st.dir > 0) return { t: hhmm(now + (v.T.L - st.f) / (v.V.knots * NMm / 60)), sub: v.call.port };
  if (v.kind === 'rail' && v.run) return { t: (v.run.destDay || '') + v.run.hhmm(v.run.destT), sub: v.run.late == null ? `${v.run.dest}?` : v.run.dest };   // (? : the timetable's time, her lateness unknown)   // (v1117: due at the end of her run)
  if (v.kind === 'air' && airFrom) {   // (v1132, Leaving: where she's bound, if listed, and how far out she is)
    const o = originOf(v.a); if (!o) return null;
    return { t: o.to ? `→${o.to}` : '', sub: v.a.ground ? 'on the ground' : `${o.nm.toFixed(o.nm < 10 ? 1 : 0)} nm out`, how: o.how, from: o.code, ap: o.to };
  }
  if (v.kind === 'air') {   // (v1131: where she's bound, and roughly when, by the real clock: straight there at her speed)
    const d = destOf(v.a); if (!d) return null;
    if (v.a.ground && d.nm != null && d.nm < 5) return { t: 'landed', sub: d.code, how: d.how, ap: d.code };   // (on the ground there)
    if (v.a.ground || d.nm == null || !(v.a.gs > 60)) return { t: '', sub: d.code, how: d.how, ap: d.code };
    const at = new Date(Date.now() + d.nm / v.a.gs * 3600e3);
    return { t: `≈${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`, sub: d.code, how: d.how, ap: d.code };
  }
  if (v === own && own.r && boatClock && own.S < own.total) return { t: hhmm(Math.min(1439, now + passageMin(own.total) - passageMin(own.S))), sub: 'arrives' };
  return null;
}
// Its tabs (v1106, requested: "Maybe trains should be in the follow table, or they should have their own follow
// table"): ⛴ Water as before, 🚆 Trains and ✈ Air (with Live on, when there are any), nearest first, each row with
// her ways to go and see her (Cab or Cockpit, Drone, Follow, Behind or Chase, Side, Ahead). The tab's remembered.
const UW_TAB_KEY = 'audiochart-bay3d-underway-tab';
let uwTab = 'water'; try { uwTab = localStorage.getItem(UW_TAB_KEY) || 'water'; } catch (_) {}
// The ✈ Air tab's filter (v1131, requested: "a filter so I can track planes with a San Francisco destination"): All,
// or one airport the planes heard are bound for (the busiest few, flightroute.js destOf); while one's picked only
// her planes are listed (soonest in first) and drawn, besides any you follow or have the card of. For this visit only.
let airDest = '';
// and Leaving (v1132, requested: "a filter where I can monitor planes departing from SFO"): the planes from one airport,
// the latest off it first, then those on the ground there; picking one row's airport clears the other's
let airFrom = '';
// what an airport code stands for (v1133, requested: "an info link for the airport codes in the flight table"): a tap on
// a code in a row, or picking a chip, shows its name and town under the chips, with a link to read about it
let apInfo = '';
// (v1193, asked: "I can't find one. I will wait until you produce a table I can click like I do for trains") 🚌 Buses, a
// tab of their own: New York's 3,500 city buses had been in with the trains, nearest first, burying them. The 40
// nearest the view, or one route's (its chip: the routes of the buses round about, the most first), nearest first.
let busRoute = '';
// (v1198, asked: "In the bus table, it would be good to have a search filter") a box over the route chips: the buses whose
// route, destination or number has what's typed in it ("M104", "104", "SBS", "Harlem", "Broadway", "LaGuardia"), nearest
// first. Its own element, kept across the table's rebuilds (every 2.5 s), so typing in it isn't interrupted.
let busQuery = '', busSearchRow = null;
// (v1207, asked: "sorting options in the tables for trains, boats, etc, to sort by proximity, or alphabetically") each
// table's order: Nearest the view (as before), Near me (your blue dot, meDot below; offered only while you have one in
// the region), or A–Z by name. Which rows are listed is still the nearest (the 40 buses, the 25 planes, the 12 AIS);
// the choice orders them. Off is from the view; You (v1208) from the blue dot. Remembered.
const UW_SORT_KEY = 'audiochart-bay3d-underway-sort';
let uwSort = 'near'; try { uwSort = localStorage.getItem(UW_SORT_KEY) || 'near'; } catch (_) {}
function sortChips() {
  const el = uwPanel.querySelector('.uwsort'); if (!el) return;
  const me = !!window.__meDot?.fix, cur = uwSort === 'me' && !me ? 'near' : uwSort;
  el.innerHTML = '<span>Sort</span>';
  for (const [k, t, tip] of [['near', 'Nearest', 'Nearest the middle of the view first'], ['me', 'Near me', 'Nearest you (the blue dot) first'], ['az', 'A–Z', 'By name, A to Z']]) {
    if (k === 'me' && !me) continue;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.title = tip; b.classList.toggle('on', k === cur);
    b.addEventListener('click', () => { uwSort = k; try { localStorage.setItem(UW_SORT_KEY, k); } catch (_) {} fillUnderway(); }); el.appendChild(b);
  }
  return cur;
}
const escH = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const busKey = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function busMatches(v, q) {
  const r = v.route || '', hay = busKey(`${r} ${r.replace(/\+$/, ' SBS SELECT BUS SERVICE')} ${v.a?.dest || ''} ${v.title || ''} ${v.label || ''}`);
  return q.trim().split(/\s+/).every(w => hay.includes(busKey(w)));   // (each word typed, anywhere: "broadway harlem")
}
function busSearch() {
  if (busSearchRow) return busSearchRow;
  const row = document.createElement('div'); row.className = 'bussearch';
  row.innerHTML = '<input type="search" placeholder="Search: route, where bound, bus no." aria-label="Search the buses" autocomplete="off" spellcheck="false">';
  const inp = row.querySelector('input');
  inp.addEventListener('input', () => { busQuery = inp.value; fillUnderway(); });
  for (const ev of ['keydown', 'keyup', 'keypress']) inp.addEventListener(ev, e => { e.stopPropagation(); if (e.type === 'keydown' && e.key === 'Escape') { inp.value = busQuery = ''; fillUnderway(); } });   // (the view's own keys not taken from it)
  inp.addEventListener('pointerdown', e => e.stopPropagation());
  return (busSearchRow = row);
}
const isBus = v => !!(v.bus || v.mta);
const titleSign = t => t.toLowerCase().replace(/(^|[\s/-])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bVia\b/g, 'via');   // (WEST HARLEM 129 ST via BROADWAY → West Harlem 129 St via Broadway)
const apName = c => { const q = airportInfo(c); return q ? `${q.name}${q.city && !q.name.includes(q.city) ? `, ${q.city}` : ''}` : ''; };
function fillUnderway() {
  // (v1326, asked: "I don't see a place for planes in the ui, like alongside buses and trains": Air's tab stays when none are heard, and says why)
  const nBus = rail.busCount || 0, hasAir = air.count > 0 || !!air.on, hasRail = rail.count - nBus > 0, hasBus = nBus > 0;
  const tab = uwTab === 'air' && hasAir ? 'air' : uwTab === 'rail' && hasRail ? 'rail' : uwTab === 'bus' && hasBus ? 'bus' : 'water';
  const tabs = uwPanel.querySelector('.uwtabs');
  if (tabs) { tabs.hidden = !hasAir && !hasRail && !hasBus; for (const b of tabs.querySelectorAll('button')) { b.hidden = b.dataset.tab === 'air' ? !hasAir : b.dataset.tab === 'rail' ? !hasRail : b.dataset.tab === 'bus' ? !hasBus : false; b.classList.toggle('on', b.dataset.tab === tab); } }
  const bq = busQuery.trim(), sortBy = sortChips() || 'near', meFix = window.__meDot?.fix || null, fix = sortBy === 'me' ? meFix : null, ref = fix || view;
  const order = sortBy === 'az' ? 'A to Z' : fix ? 'nearest you first' : 'nearest first';
  uwPanel.querySelector('.sect').textContent = tab === 'air' ? 'In the air now' : tab === 'rail' ? 'Trains running now' : tab === 'bus' ? (bq ? `Buses matching “${bq}”${busRoute ? ` on the ${busRoute.replace(/\+$/, ' Select')}` : ''}, ${order}` : busRoute ? `The ${busRoute.replace(/\+$/, ' Select')} buses, ${order}` : 'Buses near you now') : 'On the water now';
  const list = uwPanel.querySelector('ul'); list.innerHTML = `<li class="hdr"><span class="n">${tab === 'air' ? 'Aircraft' : tab === 'rail' ? 'Train' : tab === 'bus' ? 'Bus' : 'Vessel'}</span><span class="eta">${tab === 'air' ? (airFrom ? 'To' : 'Bound') : 'ETA'}</span><span class="d" title="From the middle of the view">Off</span>${meFix ? '<span class="d me" title="From you: the blue dot">You</span>' : ''}<span class="go"></span></li>`;
  const nmFmt = d => d < 0.15 ? '' : `${d.toFixed(d < 10 ? 1 : 0)} nm`, away = v => nmFmt(Math.hypot(v.x - view.x, v.z - view.z) / NMm);
  const fromMe = v => { const d = Math.hypot(v.x - meFix.x, v.z - meFix.z) / NMm; return d < 0.05 ? 'here' : `${d.toFixed(d < 10 ? 1 : 0)} nm`; };   // (v1208, asked: "a column for distance from current location")
  const rows = [], d2 = b => Math.hypot(b.x - ref.x, b.z - ref.z);
  if (tab === 'rail') for (const v of rail.items().filter(v => !isBus(v)).sort((a, b) => d2(a) - d2(b))) rows.push({ v, what: v.label });
  const fl = uwPanel.querySelector('.uwfilter'); if (fl) fl.hidden = tab !== 'air' && tab !== 'bus';
  if (tab === 'bus') {
    const all = rail.items().filter(isBus).sort((a, b) => d2(a) - d2(b)), rt = v => v.route || (v.bus && !v.mta ? 'C&J' : '');
    const n = new Map(); for (const v of all.slice(0, 300)) { const r = rt(v); if (r) n.set(r, (n.get(r) || 0) + 1); }
    const codes = [...n].sort((a, b) => b[1] - a[1]).slice(0, 10).map(c => c[0]); if (busRoute && !codes.includes(busRoute)) codes.push(busRoute);
    if (fl) {
      const sr = busSearch(); for (const c of [...fl.children]) if (c !== sr) c.remove(); if (sr.parentNode !== fl) fl.prepend(sr);
      const line = document.createElement('div'); line.innerHTML = '<span>Route</span>';
      for (const c of ['', ...codes]) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = c ? c.replace(/\+$/, ' SBS') : 'Near';
        b.title = c ? `Only the ${c} buses (${all.filter(v => rt(v) === c).length} running), nearest first` : 'The 40 buses nearest the view';
        b.classList.toggle('on', c === busRoute); b.addEventListener('click', () => { busRoute = c; fillUnderway(); }); line.appendChild(b);
      }
      fl.appendChild(line);
    }
    for (const v of all.filter(v => (!busRoute || rt(v) === busRoute) && (!bq || busMatches(v, bq))).slice(0, 40)) rows.push({ v, what: v.a?.dest ? [`To ${titleSign(v.a.dest)}`, ...v.label.split(' · ').slice(1)].join(' · ') : v.label });
  }
  if (tab === 'air') {
    const items = air.items(), n = new Map(), m = new Map();
    for (const p of items) {   // (each looked up once, then from the cache)
      AC.routeLookup(p.a.flight); const d = destOf(p.a), o = originOf(p.a);
      if (d) n.set(d.code, (n.get(d.code) || 0) + 1); if (o) m.set(o.code, (m.get(o.code) || 0) + 1);
    }
    const top = (map, keep) => { const c = [...map].sort((a, b) => b[1] - a[1]).slice(0, 5).map(c => c[0]); if (keep && !c.includes(keep)) c.push(keep); return c; };
    if (fl) {
      fl.innerHTML = '';
      const chips = (label, codes, map, cur, set, what) => {
        const line = document.createElement('div'); line.innerHTML = `<span>${label}</span>`;
        for (const c of codes) {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = c ? `${c} ${map.get(c) || 0}` : 'All';
          b.title = c ? `Only the planes ${what} ${c}${apName(c) ? ` (${apName(c)})` : ''}, here and in the view` : 'Every plane heard';
          b.classList.toggle('on', c ? c === cur : !airDest && !airFrom);
          b.addEventListener('click', () => { airDest = ''; airFrom = ''; apInfo = ''; set(c); fillUnderway(); }); line.appendChild(b);
        }
        fl.appendChild(line);
      };
      chips('Bound for', ['', ...top(n, airDest)], n, airDest, c => { airDest = c; }, 'bound for');
      chips('Leaving', top(m, airFrom), m, airFrom, c => { airFrom = c; }, 'leaving');
      const ic = apInfo || airDest || airFrom, q = ic && airportInfo(ic);
      if (q) {   // (the airport's line: what the code stands for, and a link to read about it)
        const line = document.createElement('div'); line.className = 'apinfo';
        const t = document.createElement('span'); t.innerHTML = '<b></b> <i></i>'; t.querySelector('b').textContent = ic; t.querySelector('i').textContent = apName(ic); line.appendChild(t);
        if (navigator.onLine !== false) { const a = document.createElement('a'); a.href = `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(q.name)}`; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'About ↗'; a.title = `${q.name} on Wikipedia`; line.appendChild(a); }
        if (apInfo) { const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '×'; x.title = 'Put this away'; x.addEventListener('click', () => { apInfo = ''; fillUnderway(); }); line.appendChild(x); }
        fl.appendChild(line);
      }
    }
    const left = p => { const d = destOf(p.a); return d?.nm == null ? 1e9 : d.nm / Math.max(p.a.gs || 0, 60); };   // (hours to go: soonest in first)
    const out = p => originOf(p.a)?.nm ?? 1e9;   // (nm out: the latest off first)
    const pick = airDest ? items.filter(p => destOf(p.a)?.code === airDest).sort((a, b) => (a.a.ground - b.a.ground) || left(a) - left(b))
      : airFrom ? items.filter(p => originOf(p.a)?.code === airFrom).sort((a, b) => (a.a.ground - b.a.ground) || out(a) - out(b))
      : items.sort((a, b) => (a.a.ground - b.a.ground) || d2(a) - d2(b)).slice(0, 25);   // (in the air first, then on the ground)
    for (const v of pick) rows.push({ v, what: v.label });
  }
  if (tab === 'water' && own.r && own.boat.group.visible) rows.push({ v: own, what: own.vj ? 'On your Virtual Journey' : own.playing ? 'Under way on your route' : own.S >= own.total ? 'Arrived' : 'Ready on your route' });
  if (tab === 'water') for (const v of traffic) if (v.on) rows.push({ v, what: v.kind === 'cruise' ? v.label.replace(/^[^,]*, /, '') : v.label });
  if (tab === 'water') for (const v of live.filter(o => o.on).sort((a, b) => d2(a) - d2(b)).slice(0, 12)) rows.push({ v, what: `📡 ${v.label}` });
  if (tab === 'water' && bowdoin && bowdoin !== own && bowdoin.boat.group.visible) rows.push({ v: bowdoin, what: 'Schooner, out of Castine' });
  if (tab === 'water') for (const v of fleet.filter(b => b !== bowdoin && b.boat.group.visible).sort((a, b) => d2(a) - d2(b)).slice(0, 6)) rows.push({ v, what: vDoing(v) });
  {   // (v1207) the chosen order; your own boat stays at the top of the water's
    const nameOf = v => v === own ? '' : String(vName(v) || '').replace(/^[^\p{L}\p{N}]+/u, '');
    const by = sortBy === 'az' ? (a, b) => nameOf(a.v).localeCompare(nameOf(b.v), undefined, { numeric: true, sensitivity: 'base' }) || d2(a.v) - d2(b.v) : (a, b) => d2(a.v) - d2(b.v);
    rows.sort((a, b) => (b.v === own) - (a.v === own) || by(a, b));
  }
  if (!rows.length) { list.innerHTML = `<li class="none">${tab === 'air' ? (airDest ? `No plane bound for ${airDest} heard just now` : airFrom ? `No plane leaving ${airFrom} heard just now` : air.err ? `No planes just now: the free plane feed (adsb.lol) isn’t answering (${escH(air.err)}). They come back by themselves.` : 'No aircraft heard just now') : tab === 'rail' ? 'No trains running' : tab === 'bus' ? (bq ? `No bus matching “${escH(bq)}” running just now` : busRoute ? `No ${busRoute} bus running just now` : 'No buses running') : 'Nothing on the water in sight'}</li>`; return; }
  for (const r of rows) {
    const li = document.createElement('li'), v = r.v;
    if (nest.on && nest.v === v) li.className = 'aboard';
    li.innerHTML = '<span class="n"><b></b> <small></small></span><span class="eta"><b></b><small></small></span><span class="d"></span><span class="go"><button type="button" data-m="helm" title="Aboard her, at the helm">Helm</button><button type="button" data-m="drone" title="A drone over her, following her">Drone</button><button type="button" data-m="fly" title="Fly over her and follow her in this view">Follow</button><button type="button" data-m="stern" title="From a boat astern of her, low on the water">Stern</button><button type="button" data-m="side" title="From a boat abeam of her, to starboard">Side</button><button type="button" data-m="bow" title="From ahead, as she comes on">Bow</button></span>';
    li.querySelector('b').textContent = v === own ? `${OWN_NAME} (yours)` : vName(v);
    if (isMover(v)) relabel(li.querySelectorAll('.go button'), v.kind);
    if (v.kind === 'ais' || isMover(v)) { const ib = document.createElement('button'); ib.type = 'button'; ib.className = 'info'; ib.dataset.m = 'info'; ib.textContent = 'ⓘ'; ib.title = isMover(v) ? 'Her card: everything known of her' : 'Everything her AIS says'; li.querySelector('b').after(ib); }
    li.querySelector('small').textContent = r.what;
    li.querySelector('.d').textContent = away(v);
    if (meFix) { const m = document.createElement('span'); m.className = 'd me'; m.textContent = fromMe(v); li.querySelector('.d').after(m); }
    const eta = vEta(v);
    if (eta?.ap && airportInfo(eta.ap)) {   // (v1133: tap the code for what it stands for)
      const el = li.querySelector('.eta'); el.classList.add('ap'); el.setAttribute('role', 'button'); el.tabIndex = 0;
      const show = e => { e.stopPropagation(); apInfo = eta.ap; fillUnderway(); uwPanel.querySelector('.uwfilter')?.scrollIntoView?.({ block: 'nearest' }); };
      el.addEventListener('click', show); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(e); } });
    }
    if (eta) { li.querySelector('.eta b').textContent = eta.t; li.querySelector('.eta small').textContent = eta.sub; li.querySelector('.eta').title = eta.sub === 'leaves' ? `Leaves at ${eta.t}` : eta.from ? `Leaving ${eta.from}${eta.t ? `, bound for ${eta.t.slice(1)}` : ''} (${eta.how === 'listed' ? 'her listed route' : 'by her climb-out: her listing is out of date or missing'})${eta.ap && apName(eta.ap) ? `. ${eta.ap}: ${apName(eta.ap)}, tap for more` : ''}` : v.kind === 'air' ? eta.t === 'landed' ? `On the ground at ${eta.sub}` : `Bound for ${eta.sub}${eta.t ? `, ${eta.t.slice(1)} at the earliest` : ''}${eta.ap && apName(eta.ap) ? ` — ${apName(eta.ap)}` : ''} (${eta.how === 'listed' ? 'her listed route' : 'by her approach: her listing is out of date'})` : `Due at ${eta.sub} at ${eta.t}`; }
    for (const b of li.querySelectorAll('button')) b.addEventListener('click', () => {
      uwPanel.hidden = true; uwBtn.classList.remove('on');
      if (b.dataset.m === 'info') { showCard(v); return; }
      if (b.dataset.m !== 'fly') { ride(v, b.dataset.m); return; }
      keepOverview();
      if (nest.on) leaveRide();
      markCurrent(null); foldPanel(true);
      if (aboveFog || env.foggy) applyConditions({ vis: 'clear' });
      flyTo({ x: v.x, z: v.z, dist: followDist(v), tilt: 60 * DEG, az: ((v.h || 0) + 35) * DEG }, 2800);
      follow = v;
    });
    list.appendChild(li);
  }
}
if (uwBtn && uwPanel && !EMPTY && !REG.campus) {
  uwBtn.hidden = false;
  uwBtn.addEventListener('click', () => {
    uwPanel.hidden = !uwPanel.hidden; uwBtn.classList.toggle('on', !uwPanel.hidden);
    if (!uwPanel.hidden) { uwPanel.openOut?.(); for (const id of ['wxpanel', 'clockpanel']) { const el = document.getElementById(id); if (el) el.hidden = true; } fillUnderway(); }
  });
  clockBtn?.addEventListener('click', () => { uwPanel.hidden = true; uwBtn.classList.remove('on'); });
  for (const b of uwPanel.querySelectorAll('.uwtabs button')) b.addEventListener('click', () => { uwTab = b.dataset.tab; try { localStorage.setItem(UW_TAB_KEY, uwTab); } catch (_) {} fillUnderway(); });
  for (const ev of ['pointerdown', 'wheel', 'touchstart']) uwPanel.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  setInterval(() => { if (!uwPanel.hidden && !uwPanel.matches(':hover')) fillUnderway(); }, 2500);   // (not under the pointer: a click mid-rebuild would miss)
}

// ── 📡 Live AIS (v986, requested: "add AIS data, in real time, for boats and ships broadcasting a signal ...
// gracefully not work unless we are connected", for the armchair features first; ais.js, relay/ais/) ── With Live
// on, the vessels really in the bay now, from their AIS: each drawn as what she is (a tanker, a ferry, a schooner,
// a lobster boat), moved on between reports by her speed and course, named, in ⛴ Underway to ride or follow like
// any other, in the lookout's report and on the ride's chart. While they're coming in, the made-up ferries and
// cruise ships stand aside for the real ones. With no internet, or no relay, the button says so and nothing else
// changes. The choice is remembered.
const live = [];   // { kind: 'ais', mmsi, A (her last report), fix: {x, z, t}, group, boat?, trim?, L, x, z, h, on, what, label }
let liveOK = false, liveListen = 1e9, liveAsked = false;
const liveBtn = document.getElementById('livebtn'), LIVE_KEY = 'audiochart-bay3d-live';
// a boat whose AIS puts her ashore (v997, reported: "The Chebeague water taxi is showing up on land" — she was, by her
// own AIS, hauled out up on Chebeague with her set still on): high ground under her and all round her, so not a boat
// alongside a pier or at the water's edge, where the elevation data or her GPS can be a little out. Her name stays
// on the spot, marked ashore, but no hull among the trees.
const ashoreAt = (lon, lat) => heightAt(lon, lat) > 2 && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => heightAt(lon + dx * 0.0005, lat + dy * 0.00036) > 1);
function liveData(snap) {
  const now = Date.now(), seen = new Set();
  for (const A of snap.vessels || []) {
    if (A.lon < OVERVIEW[0] || A.lon > OVERVIEW[2] || A.lat < OVERVIEW[1] || A.lat > OVERVIEW[3]) continue;
    seen.add(A.mmsi);
    let v = live.find(o => o.mmsi === A.mmsi);
    const { K, W, S, cls } = identify(A);
    const hk = cls.harbor ? cls.harbor.what + (cls.harbor.L || '') : '';   // (v1320: which of a harbour's own boats, and how long: a launch becomes the police's when her type comes in)
    let was = null;   // (her card and following go over to her new self: v1000)
    // (v1177: a tug's rebuilt as her status brings or drops her barge)
    if (v && (v.model !== cls.model || v.hk !== hk || v.K !== K || v.W !== W || (v.model === 'tug' && (v.tow || '') !== towOf(A)))) { was = { card: cardV === v, follow: follow === v }; dropLive(v); v = null; }   // her static data came in: what she is changed
    if (!v) {
      const m = liveModel(A, cls, Number(A.mmsi) % 9973, K, W, trafficLit);
      v = { kind: 'ais', mmsi: A.mmsi, model: cls.model, hk, K, W, ...m, x: wx(A.lon), z: wz(A.lat), h: aisHead(A) ?? 0, on: false, label: '' };
      m.group.visible = false; scene.add(m.group); live.push(v);
      if (was?.card) { cardV = v; if (aisCard) aisCard.hidden = false; } if (was?.follow) follow = v;
    }
    v.A = A; v.what = cls.what;
    if (v.group.userData.crew) v.group.userData.crew.visible = (A.sog || 0) >= 1;   // (v1320: a lifeboat's crew aboard her under way, not at her berth)
    v.fix = { x: wx(A.lon), z: wz(A.lat), t: now - (A.age || 0) * 1000 };
    v.way = REG.river === true ? riverWay(v.fix, A) : null;   // (v1329)
    v.reach = v.way ? Infinity : reachOf(v.fix, A);   // (v1157: how far on her course she may be carried before land or a pier)
    const st = aisStatus(A.status), kn = A.sog || 0;
    v.ashore = ashoreAt(A.lon, A.lat);
    // (v1200, asked of a sightseeing boat showing 6.6 kn and standing still: "why doesn't it appear to be moving?") she's
    // carried on from her last report for five minutes at most; a report older than that (her AIS not heard: out of the
    // receivers' range, or switched off) is said so, her speed as it was then, and she's not drawn making way
    const quiet = (A.age || 0) > STALE_S && kn >= 0.5, sp = `${kn.toFixed(kn < 10 ? 1 : 0)} kn${A.cog != null ? ' on ' + magTxt(A.cog) : ''}`;
    v.label = `${cls.what}${v.ashore ? ', ashore (hauled out?)' : st && st !== 'under way' ? ', ' + st : ''}${quiet ? `, not heard for ${Math.round(A.age / 60)} min (then ${sp})` : kn >= 0.5 ? `, ${sp}` : ''}`;   // (her course too: v1008)
    // back from 🗺 Chart (v1000, ?vessel=<mmsi>): her card again, and following her
    if (params.get('vessel') === String(A.mmsi)) {   // (the page may still be starting up: again shortly, until it takes)
      params.delete('vessel');
      const back = () => { try { follow = v; showCard(v); } catch (_) { setTimeout(back, 300); } }; setTimeout(back, 0);
    }
  }
  for (const v of [...live]) if (!seen.has(v.mmsi)) dropLive(v);
  liveOK = live.length > 0;
}
window.__live = () => live.map(v => { const L = vLen(v), ux = Math.sin(v.h * DEG), uz = -Math.cos(v.h * DEG), dry = d => heightAt(lonOf(v.x + ux * d), latOf(v.z + uz * d)) > 0.3;
  return { mmsi: v.mmsi, name: v.A.name, lat: latOf(v.z), lon: lonOf(v.x), sog: v.A.sog, cog: v.A.cog, what: v.what, age: v.A.age, reach: v.reach, wet: heightAt(lonOf(v.x), latOf(v.z)) <= 0.3,
    L, bowDry: dry(L / 2), sternDry: dry(-L / 2), shove: v.shove || 0, ashore: !!v.ashore, berth: !!v.berth }; });   // (v1185: and her ends, for boats drawn with a bow on the beach)   // (for checking from a script that they move)
function dropLive(v) {
  if (nest.on && nest.v === v) leaveRide();
  if (follow === v) stopFollow();
  scene.remove(v.group); disposeGroup?.(v.group);
  live.splice(live.indexOf(v), 1);
}
// (v1157, reported: "this is not the first time I've seen a boat come in towards the dock and just plough right on
// through") between reports a vessel's carried on at her last speed and course, for up to five minutes; a ferry heard
// at 20 kn as she came in to her slip went on through it and into the town till her next report. Now no further than
// 15 m short of where her course first meets land or a pier (looked along it in 10 m steps, from where it's first
// clear of what's round her start: one leaving her slip between its piers still goes)
// (v1329: Thomas Doggett, 11 knots at Limehouse, carried straight on into Wapping's houses) on a river she's carried on
// round its bends: 12 m at a time on her course, turned the least that keeps 90 m of water ahead of her and 14 m to each
// side; where there's none, she waits there for her next report. → [[x, z, heading, metres on], …] or null (stopped)
function riverWay(fix, A) {
  const kn = A.sog || 0; if (kn < 1) return null;
  const far = kn * NMm / 3600 * STALE_S, wet = (x, z) => heightAt(lonOf(x), latOf(z)) <= 0.3; let x = fix.x, z = fix.z, h = A.cog ?? A.hdg ?? 0;
  if (!wet(x, z)) return null;
  const run = a => { const sx = Math.sin(a * DEG), sz = -Math.cos(a * DEG); let n = 0; for (let s = 12; s <= 90; s += 13) { const px = x + sx * s, pz = z + sz * s, w = Math.min(14, s); if (!wet(px, pz) || !wet(px - sz * w, pz + sx * w) || !wet(px + sz * w, pz - sx * w)) break; n++; } return n; };
  const W = [[x, z, h, 0]];
  for (let s = 12; s <= far; s += 12) {
    let best = null; for (const o of [0, 6, -6, 12, -12, 20, -20, 30, -30, 45, -45, 60, -60]) { const n = run(h + o), v = n * 10 - Math.abs(o) * 0.5; if (!best || v > best.v) best = { v, n, o }; if (o === 0 && n === 7) break; }
    if (!best.n) break;
    h += clamp(best.o, -9, 9); x += Math.sin(h * DEG) * 12; z -= Math.cos(h * DEG) * 12; if (!wet(x, z)) break; W.push([x, z, (h + 360) % 360, s]);
  }
  return W;
}
function reachOf(fix, A) {
  const kn = A.sog || 0; if (kn < 0.5) return Infinity;
  const cog = (A.cog ?? A.hdg ?? 0) * DEG, sx = Math.sin(cog), sz = -Math.cos(cog), far = kn * NMm / 3600 * 300;
  const segs = pierSegs(fix.x + sx * far / 2, fix.z + sz * far / 2, far / 2 + 10);   // (the piers along her course, once)
  const blocked = (x, z) => heightAt(lonOf(x), latOf(z)) > 0.3 || segs.some(q => segDist(x, z, q.ax, q.az, q.bx, q.bz) < 6);
  let clear = !blocked(fix.x, fix.z);
  for (let s = 10; s <= far; s += 10) {
    const b = blocked(fix.x + sx * s, fix.z + sz * s);
    if (!clear) { if (!b) clear = true; continue; }
    if (b) return Math.max(0, s - 15);
  }
  return Infinity;
}
// (v1185, reported with a screenshot: "It looks like the ferry in the snapshot is beached": NY Waterway's Sen Frank
// Lautenberg stopped at a Brooklyn landing, her bow up the bank) a vessel stopped where her report and her heading put
// one end of her on land and the other in the water (the landings' floats and the wharves' edges aren't in the
// elevation data; her antenna isn't at her middle): moved the least that has her afloat, along her length up to 40 m
// (a ferry in bow-first at a landing), else sideways up to 20 m (a ship whose bow's over the corner of her wharf).
// 16 of New York's 141 stopped vessels, 2026-11-20. Both ends ashore is left to ashoreAt; underway, to reachOf.
const FERRYISH = /ferry|passenger|sightseeing|excursion|water taxi/i;
function shoveOff(x, z, h, L) {
  const ux = Math.sin(h * DEG), uz = -Math.cos(h * DEG), dry = (px, pz) => heightAt(lonOf(px), latOf(pz)) > 0.3;
  const ends = (ox, oz) => [dry(x + ox + ux * (L / 2 + 3), z + oz + uz * (L / 2 + 3)), dry(x + ox - ux * (L / 2 + 3), z + oz - uz * (L / 2 + 3)), dry(x + ox, z + oz)];
  const [b, st] = ends(0, 0); if (b === st) return null;
  for (let d = 2; d <= 40; d += 2) for (const sg of b ? [-1] : [1]) { const ox = ux * d * sg, oz = uz * d * sg; if (!ends(ox, oz).some(Boolean)) return [ox, oz]; }
  for (let d = 2; d <= 20; d += 2) for (const sg of [1, -1]) { const ox = -uz * d * sg, oz = ux * d * sg; if (!ends(ox, oz).some(Boolean)) return [ox, oz]; }
  return null;
}
const STALE_S = 300;   // (how long a live vessel is carried on from her last report: updateLive)
function updateLive(dt) {
  if (!live.length) return;
  const now = Date.now(), cp = camera.position, up = env.W.heel > 0, heel = env.W.heel * DEG;
  for (const v of live) {
    const A = v.A, kn = A.sog || 0, cog = A.cog ?? A.hdg ?? v.h;
    // where she is now: her last report, moved on at her speed and course (for up to five minutes)
    const s = Math.min(v.reach ?? Infinity, kn * NMm / 3600 * clamp((now - v.fix.t) / 1000, 0, STALE_S)); v.stale = now - v.fix.t > STALE_S * 1000;
    let tx = v.fix.x + Math.sin(cog * DEG) * s, tz = v.fix.z - Math.cos(cog * DEG) * s, bend = null;
    if (v.way && s > 0) { const i = Math.min(v.way.length - 1, s / 12), a = v.way[Math.floor(i)], b = v.way[Math.min(v.way.length - 1, Math.floor(i) + 1)], f = i - Math.floor(i); tx = a[0] + (b[0] - a[0]) * f; tz = a[1] + (b[1] - a[1]) * f; bend = ((b[2] - v.way[0][2] + 540) % 360) - 180; }
    // (v1187) a ferry stopped at a dock: alongside it (findBerth, as the timetabled ferries at Maine's landings), her
    // bow the way she lay; looked for again with each report
    if (kn < 1 && dockSets.length && FERRYISH.test(`${v.what || ''} ${v.model || ''}`)) {
      if (v.berthKey !== v.fix.t) {   // (v1188: bow-in, as they do; alongside where there's no face to come in to)
        v.berthKey = v.fix.t;
        // (v1189) a Staten Island boat near one of her slips: in it, her end at its head (she's double-ended: whichever
        // end her heading has toward it)
        const sl = /staten island/i.test(v.what || '') && siSlipNear(v.fix.x, v.fix.z, 160);
        if (sl) { const L = vLen(v), ux = Math.sin(sl.brg * DEG), uz = -Math.cos(sl.brg * DEG), hIn = (sl.brg + 180) % 360, hOut = sl.brg, hd = v.A.hdg ?? v.h, off = a => Math.abs(((hd - a + 540) % 360) - 180);
          v.berth = { x: sl.x + ux * (L / 2 + 1), z: sl.z + uz * (L / 2 + 1), h: off(hIn) <= off(hOut) ? hIn : hOut }; }
        else { const st = { x: v.fix.x, z: v.fix.z, hdg: v.A.hdg ?? v.h, sure: v.A.hdg != null }, near = b => b && Math.hypot(b.x - v.fix.x, b.z - v.fix.z) < 70 + vLen(v) / 2 ? b : null;
          v.berth = near(findBowBerth(v, st)) || near(findBerth(v, st)); }
      }
    } else v.berth = null;
    if (v.berth) { tx = v.berth.x; tz = v.berth.z; v.shove = 0; }
    else if (kn < 1) {   // (v1185) stopped with an end ashore: off the bank (looked at again with each report, or as she swings 5°)
      const key = `${v.fix.t}|${Math.round(v.h / 5)}`;
      if (v.shoveKey !== key) { v.shoveKey = key; const o = shoveOff(v.fix.x, v.fix.z, v.h, vLen(v)); v.shoveV = o; v.shove = o ? Math.hypot(o[0], o[1]) : 0; }
      if (v.shoveV) { tx += v.shoveV[0]; tz += v.shoveV[1]; }
    } else v.shove = 0;
    const k = v.placed ? Math.min(1, dt * 1.5) : 1; v.placed = true;   // a new report eases her across, no jump
    v.x += (tx - v.x) * k; v.z += (tz - v.z) * k;
    const want = v.berth ? v.berth.h : bend != null && aisHead(A) != null ? (aisHead(A) + bend + 360) % 360 : aisHead(A);
    if (want != null) { const turn = ((want - v.h + 540) % 360) - 180; v.h = (v.h + clamp(turn, -20 * dt, 20 * dt) + 360) % 360; }
    v.on = liveFeed.on && !aboveFog; v.group.visible = v.on && !v.ashore && !(nest.on && nest.v === v && nest.mode === 'helm' && atConsole(v));   // (v1170: at an open boat's console, her model hidden: the camera had been inside her cabin)
    v.group.position.set(v.x, 0, v.z); v.group.rotation.y = -v.h * DEG;
    const d = Math.hypot(v.x - cp.x, cp.y, v.z - cp.z), aboard = nest.on && nest.v === v;
    if (v.boat) {
      if (v.trim) v.boat.trim(v.trim(env.C.windFrom, v.h, env.W.tws ?? 8, up ? kn : 0, dt), heel, up);
      v.boat.wake(0);
      v.group.scale.setScalar(aboard || (nest.on && d < 1500) ? 1 : boatScale(v.boat, d));
    } else {
      for (const w of v.group.userData.wake || []) w.visible = false;   // (her wake is in the water: updateWakes)
      v.group.scale.setScalar(aboard || eye ? 1 : capTall(Math.max(1, Math.min(v.L > 100 ? 3 : 8, d / 250 * Math.sqrt(8 / v.L) * 0.6)), tallOf(v.group)));
    }
  }
}
if (!EMPTY) setShips(await getJSON('./data/ships.json').catch(() => null));   // (before the feed: her colours from the first sight of her)
let liveGrace = null;
const liveFeed = makeAisFeed({
  bbox: OVERVIEW,   // (this bay's vessels only: v1019)
  relay: REG.armchair ? 'birdseye' : 'boats',   // (v1153: the armchair bays' ships from Ted's Birdseye's relay)
  onData: snap => { liveAsked = true; liveListen = snap.listening ?? 1e9; liveData(snap); },   // (how long the relay has been tuned in: v1010)
  onState: ({ state, note }) => {
    // (v1172) turned off: her ships gone now. Offline: kept two minutes first, through a relay's missed answer or a moment
    // without signal; one missed poll had dropped every ship in the bay, and with her the one you were riding
    const dropAll = () => { clearTimeout(liveGrace); liveGrace = null; for (const v of [...live]) dropLive(v); liveOK = false; };
    if (state === 'off') dropAll();
    else if (state === 'offline') liveGrace ??= setTimeout(dropAll, 120000);
    else { clearTimeout(liveGrace); liveGrace = null; }
    syncLiveBtn(state, note);
  },
});
// the aircraft overhead too (v1098, asked: "plot trains and airplanes on the scene"), from their ADS-B; on with Live
// Planes and trains are vessels too (v1104, requested: "look at planes and trains from different vantage points and
// angles, analogously to how it works for boats and ships"): a tap opens her card, with Follow and the ride views
// (Cockpit or Cab, Drone, Chase or Behind, Side, Ahead); her label shows while her card is open or she's followed.
const isMover = v => v?.kind === 'air' || v?.kind === 'rail';
const isLive = v => v?.kind === 'air' ? air.has(v) : v?.kind === 'rail' ? rail.has(v) : live.includes(v);
function moverFocus(p) { return !(nest.on && nest.v === p) && ((cardV === p && !!aisCard && !aisCard.hidden) || (follow === p && !nest.on)); }   // (riding with her, no label on her)
function moverGone(p) { if (nest.on && nest.v === p) leaveRide(); if (follow === p) stopFollow(); if (cardV === p) fillCard(); }
// where Follow puts you: over her quarter, high enough to see where she's bound (a plane: above her, not under her)
const followDist = v => v.kind === 'air' ? clamp((v.y + 700) / Math.cos(60 * DEG), 1500, 30000) : v.kind === 'rail' ? 1000 : clamp(vLen(v) * 8, 250, 2500);
// the ride and follow buttons, named for what she is
const MOVER_BTN = {
  air: { helm: ['Cockpit', 'In her cockpit, looking ahead (H)'], drone: ['Drone', 'A drone flying with her'], stern: ['Chase', 'From a plane just behind her'], side: ['Side', 'From a plane off her right wing'], bow: ['Ahead', 'From ahead of her, as she comes on'] },
  rail: { helm: ['Cab', "In her driver's cab, looking down the line (H)"], drone: ['Drone', 'A drone over her'], stern: ['Behind', 'From a drone just behind her'], side: ['Side', 'From a drone alongside her'], bow: ['Ahead', 'From ahead of her, as she comes on'] },
};
function relabel(btns, kind) {
  for (const b of btns) {
    const m = b.dataset.m;
    if (!m) { b.hidden = !!kind; continue; }   // (🗺 Chart: a ship's only)
    if (b.dataset.l0 == null) { b.dataset.l0 = b.textContent; b.dataset.t0 = b.title; }
    const L = MOVER_BTN[kind]?.[m];
    b.textContent = L ? L[0] : b.dataset.l0; b.title = L ? L[1] : b.dataset.t0;
  }
}
const rideBtns = () => RIDE_BTNS.map(([id, m]) => { const b = document.getElementById(id); if (b) b.dataset.m = m; return b; }).filter(Boolean);
// The aircraft (v1098), the trains (v1099), the tunnel she's in (v1149): the armchair layer's (v1153). Until it's
// loaded (a boater's Maine bay, before ✈🚆), stand-ins that have nothing to show.
const noMovers = () => ({ count: 0, hover: null, has: () => false, items: () => [], list: () => [], at: () => null,
  start() {}, stop() {}, update() {}, nearTrack: () => null, setTrackY() {}, setTracks() {}, setTrips() {} });
let air = noMovers(), rail = noMovers();
let subway = { active: false, station: '', off() {}, update: () => null, render() {}, ghost() {} };
window.__aircraft = () => air.list(camera, renderer.domElement.getBoundingClientRect());
window.__trains = () => rail.list(camera, renderer.domElement.getBoundingClientRect());
let acBuilt = false;
function buildArmchair() {
  if (!AC || acBuilt) return; acBuilt = true;
  const ck = document.getElementById('cockpit'); if (ck) cockpit = AC.makeCockpit(ck);
  air = AC.makeAircraft({ scene, bbox: OVERVIEW, wx, wz, onCount: () => syncLiveBtn(), focus: moverFocus, onDrop: moverGone, riding: p => nest.on && nest.v === p, shown: p => (!airDest && !airFrom) || p === follow || p === cardV || (airDest ? destOf(p.a)?.code === airDest : originOf(p.a)?.code === airFrom), groundAt: (lon, lat) => Math.max(0, heightAt(lon, lat) || 0) });
  // and the trains (v1099): Caltrain, SMART and ACE from 511.org; the MBTA's (v1138); Amtrak's (v1121)
  rail = AC.makeTrains({ scene, bbox: OVERVIEW, wx, wz, heightAt, feed: REG.railFeed === 'tube' ? AC.tubeFeed({ bbox: OVERVIEW }) : null, onCount: () => syncLiveBtn(), focus: moverFocus, riding: () => nest.on ? nest.v : null, onDrop: moverGone });
  // (v1183) and in New York, C&J's coaches from New Hampshire, to their timetable (buses3d.js): with the trains, as one
  // (v1186) and the city's buses, live from MTA Bus Time, all in one instanced mesh
  if (RID === 'new-york-harbor') rail = AC.withBuses(rail, AC.makeMtaBuses({ scene, wx, wz, heightAt, laneAt, bbox: OVERVIEW, roadDecks: () => bridges?.roadDecks, onCount: () => syncLiveBtn(), focus: moverFocus, riding: () => nest.on ? nest.v : null, onDrop: moverGone }), AC.makeBuses({ scene, wx, wz, heightAt, laneAt, clockMin, roadDecks: () => bridges?.roadDecks, onCount: () => syncLiveBtn(), focus: moverFocus, onDrop: moverGone,
    // (her road kept clear of trees, as the tracks are: the tiles already in, their trees placed again)
    onRoad: f => { roadNear = f; seatAll(); } }));
  if (REG.rail) LOAD.start('tracks');
  if (REG.rail) getJSON(`./data/rail/${REG.rail}.json`).then(d => {
    LOAD.done('tracks', null, `${d.lines.length.toLocaleString()} pieces`);
    rail.setTracks(d.lines, d.tunnel, d.metro); trackNear = rail.nearTrack;   // (v1138: and which are tunnels: the T underground)
    // (v1125, requested: "I'd like to show the tracks"): drawn, bridges and all; the trains ride on their heights
    if (!EMPTY) { tracks = AC.makeTracks({ scene, lines: d.lines, bridge: d.bridge, tunnel: d.tunnel, elev: d.elev, wx, wz, heightAt }); rail.setTrackY(tracks.yAt); if (bridges?.railDecks) tracks.setDecks(bridges.railDecks, bridges.roadDecks); }   // (v1155: New York's els, d.elev)
    seatAll();   // (tiles in before the tracks)
  }).catch(err => { LOAD.fail('tracks', null, 'failed'); console.warn('[bay3d] rail tracks', err); });
  // the freeways' traffic (v1128, requested: "put car traffic in each direction on the freeway"), at Caltrans's signs' speeds
  if (REG.roads && !EMPTY) LOAD.start('roads');
  if (REG.roads && !EMPTY) AC.makeTraffic({ scene, rid: REG.roads, wx, wz, heightAt, clockMin: () => clockMin(), eye: camera.position }).then(T => {
    LOAD.done('roads'); if (!T) return; freeway = T; updateCredit(); if (bridges?.roadDecks) T.setDecks(bridges.roadDecks); try { T.night(env.lightsK); } catch (_) {}
  }).catch(err => { LOAD.fail('roads', null, 'failed'); console.warn('[bay3d] traffic', err); });
  // (only the Bay's railroads need one: New York's and Boston's say themselves where each train's bound, and it was asked for and missed there)
  if (REG.railTrips) getJSON(`./data/rail/${REG.rail}-trips.json`).then(d => rail.setTrips(d)).catch(err => console.warn('[bay3d] rail timetables', err));   // (v1117: each train's origin, destination and ETA)   // (v1116: each train on her track)
  // the tunnel she's in, when riding a train underground (v1149): Cab, Ahead, Side and Behind look round her in it
  subway = AC.makeSubway({ scene, rail, platforms: REG.rail ? () => getJSON(`./data/rail/${REG.rail}-platforms.json`) : null });   // (v1152: the real platforms, fetched at the first station)
}
buildArmchair();
// ✈🚆 (v1153): in AudioChart's Maine bays the planes and trains are off until asked for, and their code isn't
// fetched till then; the choice is remembered. Where the armchair layer's loaded anyway they're always on with Live.
const ptBtn = WANT_AC ? null : document.getElementById('ptbtn'), PT_KEY = 'audiochart-bay3d-planes-trains';
let ptOn = WANT_AC; if (!WANT_AC) try { ptOn = localStorage.getItem(PT_KEY) === '1'; } catch (_) {}
function moversStart() {
  if (!ptOn) return;
  if (AC) { buildArmchair(); if (!NYCLIVE) air.start(); rail.start(); return; }   // (NYC Live: no planes)
  loadArmchair().then(() => { buildArmchair(); if (liveFeed.on && ptOn) { if (!NYCLIVE) air.start(); rail.start(); } syncLiveBtn(); })
    .catch(err => { acLoading = null; console.warn('[bay3d] planes and trains', err); });
}
function syncLiveBtn(state = liveBtn?.dataset.state || 'off', note = '') {
  // (v1324, asked: "I'm not seeing any boats on the Thames right now") the relay's been listening five minutes to a busy port
  // and heard no ship: the ship feed itself is silent. Said so, and the planes and trains not kept waiting for it
  const mute = liveFeed.on && REG.armchair && !live.length && liveListen >= 300 && state === 'listening' && liveAsked, others = air.count + rail.count > 0;
  if (LOAD.has('live')) {   // (v1169) the loading list's live row
    const what = `${live.length} ship${live.length === 1 ? '' : 's'}${air.count ? ` · ${air.count} planes` : ''}${rail.count - (rail.busCount || 0) ? ` · ${rail.count - (rail.busCount || 0)} trains` : ''}${rail.busCount ? ` · ${rail.busCount} buses` : ''}`;
    if (!liveFeed.on) LOAD.skip('live', null, 'Live is off'); else if (state === 'live' || mute || others) LOAD.done('live', null, what); else if (state === 'offline') LOAD.fail('live', null, 'offline'); else LOAD.start('live', null, live.length ? what : 'listening');
  }
  if (ptBtn) { ptBtn.hidden = !liveFeed.on; ptBtn.classList.toggle('on', ptOn); ptBtn.title = ptOn ? 'Planes and trains are shown with the ships. Tap to hide them.' : 'Show the aircraft and trains near the bay too, from their live feeds'; }
  if (!liveBtn) return;
  liveBtn.dataset.state = state;
  liveBtn.classList.toggle('on', liveFeed.on);
  const tuning = liveFeed.on && state !== 'offline' && !live.length && liveListen < 300;   // (the relay only just reconnected to the feed: vessels come in over a few minutes, v1010)
  liveBtn.textContent = !liveFeed.on ? '📡 Live' : tuning && !others ? '📡 Live · tuning in…' : state === 'live' || mute || (others && state !== 'offline') ? `📡 Live · ${live.length}${air.count ? ` · ✈ ${air.count}` : air.err ? ' · ✈ none' : ''}${rail.count - (rail.busCount || 0) ? ` · 🚆 ${rail.count - (rail.busCount || 0)}` : ''}${rail.busCount ? ` · 🚌 ${rail.busCount}` : ''}` : state === 'offline' ? '📡 Live · offline' : '📡 Live · …';
  liveBtn.title = !liveFeed.on ? 'Show the vessels in the bay right now, from their AIS (needs an internet connection)'
    : mute ? `No ships: the ship feed (Open Waters AIS) has none here just now. They come back by themselves when it does.${rail.count ? ` The ${air.count ? 'planes and ' : ''}trains are live.` : ''} Tap to turn Live off.`
    : tuning ? 'The live feed has only just started listening: vessels come in over the next few minutes, as each one reports. Tap to turn Live off.'
    : state === 'offline' ? `${note || 'Live AIS is unavailable'}. Tap to turn Live off.` : state === 'live' ? `${live.length} vessels broadcasting AIS${air.count ? `, ${air.count} aircraft ADS-B` : ''}${rail.count ? `, ${rail.count} trains` : ''} in the bay now. Tap to turn Live off.\n${REG.armchair ? OPENWATERS_CREDIT + '.' : AIS_CREDIT}${AC ? ` ${AC.ADSB_CREDIT}. ${REG.railFeed === 'tube' ? AC.TFL_CREDIT : AC.TRAIN_CREDIT}.` : ''}` : `${note || 'Listening for ships…'} Tap to turn Live off.`;
  if (liveFeed.on && air.err && !air.count) liveBtn.title += `\nNo planes: the plane feed (adsb.lol) isn't answering just now (${air.err}). They come back by themselves.`;   // (v1326)
}
if (liveBtn && !EMPTY && !REG.campus) {   // (the relay listens to both bays: relay/ais/core.mjs BOXES; each bay shows its own, by OVERVIEW)
  liveBtn.hidden = false;
  liveBtn.addEventListener('click', () => {
    if (liveFeed.on) { liveFeed.stop(); air.stop(); rail.stop(); } else { liveFeed.start(); moversStart(); if (!boatClock) setClock(realMin(), 1, false); }   // live is now: the clock to now
    try { localStorage.setItem(LIVE_KEY, liveFeed.on ? '1' : '0'); } catch (_) {}
    syncLiveBtn();
  });
  // (v1220, asked: "make Live on by default") Ted's Birdseye starts with Live on, unless this browser has turned it
  // off; AudioChart's own Bird's-eye (the boaters') still starts with it off, as before
  let was = TED || NYCLIVE; if (!NYCLIVE) try { const v = localStorage.getItem(LIVE_KEY); if (v != null) was = v === '1'; } catch (_) {}   // (NYC Live: always live)
  if (was || params.has('ais') || params.has('vessel')) { liveFeed.start(); moversStart(); }
  setInterval(() => { if (liveFeed.on && liveBtn.dataset.state === 'live') syncLiveBtn('live'); }, 5000);
  syncLiveBtn();
  ptBtn?.addEventListener('click', () => {
    ptOn = !ptOn; try { localStorage.setItem(PT_KEY, ptOn ? '1' : '0'); } catch (_) {}
    if (ptOn) moversStart(); else { air.stop(); rail.stop(); }
    syncLiveBtn();
  });
}

// ── NYC Live's bar (v1315; see NYCLIVE at the top): Find, Whole city, Subway map, and a line saying what's going on
if (NYCLIVE) {
  const bar = document.createElement('div'); bar.id = 'nycbar';
  bar.innerHTML = '<form class="nf"><input type="search" placeholder="Find a train or bus: A, 7, L, M15, B44, PATH…" autocomplete="off" autocapitalize="characters" enterkeyhint="search" aria-label="Find a train line or bus route"><button type="submit">🔍 Find</button></form>' +
    '<div class="nb"><button type="button" class="whole">🏙 Whole city</button><button type="button" class="map">🚇 Subway map</button></div><div class="nn" aria-live="polite">Drag to move · pinch or scroll to zoom · tap a train or bus</div>';
  document.body.appendChild(bar);
  for (const ev of ['pointerdown', 'wheel', 'touchstart', 'keydown']) bar.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  const note = t => { bar.querySelector('.nn').textContent = t; };
  const inp = bar.querySelector('input');
  // what she is, to match against what's typed: a subway line's letter or number, a bus route, a railroad's name
  const norm = t => String(t || '').toUpperCase().replace(/\s+/g, '').replace(/-SBS$|\+$/, '');
  const RR = { LIRR: 'LIRR', 'LONGISLAND': 'LIRR', 'METRONORTH': 'Metro-North', 'MNR': 'Metro-North', PATH: 'PATH', AMTRAK: 'Amtrak', SIR: 'Staten Island Railway', 'STATENISLAND': 'Staten Island Railway' };
  const matches = (p, q) => {
    if (p.bus) return norm(p.route ?? p.b?.route) === q;
    const r = p.a?.rail || '', m = /^(\w) train$/.exec(r);
    if (m) return m[1] === q || (q.length === 2 && q.endsWith('TRAIN') === false && q === m[1] + 'X');
    const rr = RR[q.replace(/[^A-Z]/g, '')]; return !!rr && r === rr;
  };
  let lastQ = '', list = [], at = 0;
  bar.querySelector('.nf').addEventListener('submit', e => {
    e.preventDefault(); inp.blur();
    const q = norm(inp.value).replace(/TRAIN$|BUS$/, ''); if (!q) { note('Type a subway line (A, 7, L…), a bus route (M15, B44…), or LIRR, Metro-North, PATH'); return; }
    if (q !== lastQ || !list.length) {   // (a new search: all of them, nearest the view first; Find again for the next)
      list = rail.items().filter(p => matches(p, q)).sort((a, b) => Math.hypot(a.x - view.x, a.z - view.z) - Math.hypot(b.x - view.x, b.z - view.z)); at = 0; lastQ = q;
    } else at = (at + 1) % list.length;
    const p = list[at];
    if (!p) { note(rail.count ? `No ${inp.value.trim()} running right now (or no such line or route)` : 'The live trains and buses are still coming in: try again in a moment'); list = []; return; }
    keepOverview(); if (nest.on) leaveRide(); markCurrent(null);
    flyTo({ x: p.x, z: p.z, dist: followDist(p), tilt: 60 * DEG, az: ((p.h || 0) + 35) * DEG }, 2800);
    follow = p; showCard(p);
    note(list.length > 1 ? `${list.length} running · following the ${at === 0 ? 'nearest' : `${at + 1}${['th', 'st', 'nd', 'rd'][(at + 1) % 10 > 3 || [11, 12, 13].includes((at + 1) % 100) ? 0 : (at + 1) % 10]}`} · Find again for the next` : 'Following the only one running');
  });
  bar.querySelector('.whole').addEventListener('click', () => { follow = null; if (nest.on) leaveRide(); if (aisCard) { aisCard.hidden = true; cardV = null; } goWhole(); note('Drag to move · pinch or scroll to zoom · tap a train or bus'); });
  bar.querySelector('.map').addEventListener('click', () => document.getElementById('ugbtn')?.click());
}

// 🔍 Search (v1155, asked in New York: "we need a search button to be able to jump to different areas"; search3d.js,
// loaded on its first use): the bay's towns, bridges, charted places and stations, and OpenStreetMap's search. Where the
// armchair layer is (Ted's Birdseye, SF, New York, Boston): a boater's Maine bays have their places list.
{
  const sb = document.getElementById('searchbtn');
  if (sb && WANT_AC && !EMPTY) {
    sb.hidden = false;
    const places = () => [
      ...HERE_IN().map(L => ({ name: libLabel(L), kind: `${L.kind || 'Library'}: go inside`, go: () => goLibrary(L) })),
      ...(REG.campus ? [] : townList).map(t => ({ name: t.name, kind: 'Neighbourhood', go: () => goTown(t) })),
      ...(REG.sights || []).map(([name, kind, lat, lon, dist, az]) => ({ name, kind, tags: /rock/.test(kind) ? 'rock rocks central park rocks' : REG.campus ? 'campus' : 'central park', go: () => { markCurrent(null); flyTo({ x: wx(lon), z: wz(lat), dist, tilt: 58 * DEG, az: az * DEG }, 3200); } })),
      ...(bridges?.places || []).map(b => ({ name: b.name, kind: 'Bridge', go: () => { markCurrent(null); flyTo(bridgeView(b), 3200); } })),
      ...placesGJ.features.filter(f => f.geometry?.type === 'Point' && f.properties?.name && inBay(f.geometry.coordinates)).map(f => ({ name: f.properties.name, kind: 'Place', lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] })),
    ];
    const go = r => {
      leaveRide(); stopFollow();
      if (r.go) { r.go(); return; }
      let dist = r.kind === 'Station' ? 500 : 1200;
      if (r.bb) { const [s0, n0, w0, e0] = r.bb.map(Number); dist = clamp(Math.hypot((e0 - w0) * 111320 * Math.cos(r.lat * DEG), (n0 - s0) * 111120) * 1.2, 350, 9000); }
      flyTo({ x: wx(r.lon), z: wz(r.lat), dist, tilt: 62 * DEG, az: view.az }, 3200);
    };
    const open = () => import('./search3d.js').then(m => m.openSearch({ button: sb, box: OVERVIEW, places, go, platformsUrl: REG.rail ? `./data/rail/${REG.rail}-platforms.json` : null }))
      .catch(err => console.warn('[bay3d] search', err));
    sb.addEventListener('click', open);
    addEventListener('keydown', e => { if (e.key === '/' && e.target === document.body && !e.metaKey && !e.ctrlKey) { e.preventDefault(); open(); } });
  }
}

// 🗺 Map (v1217, asked: "I'd like to be able to switch to map view, where I see the city in two dimensions, with labelled
// streets"; map2d.js, loaded on its first use): OpenStreetMap's street map over the scene, centred where the view looks
// (at street level, where you stand) at about its scale. ◀ 3D here flies the view to the map's middle (up from the
// street, off a ride, first); ✕ or Esc leaves everything as it was. (v1226) 🚶 Walk here / 🚁 Drone here: down to the
// street at the red cross (meDot's groundAt).
const UG_REGIONS = ['new-york-harbor', 'boston-harbor', 'sf-bay'];   // (v1227: ⛏ Underground's, map2d.js UG; Boston's added; v1228 San Francisco's)
{
  const mb = document.getElementById('mapbtn');
  if (mb && WANT_AC && !EMPTY) {
    mb.hidden = false;
    const open = (under) => {
      const lon = eye ? eye.lon : lonOf(view.x), lat = eye ? eye.lat : latOf(view.z);
      const zoom = eye ? 18 : Math.log2(156543 * Math.cos(lat * DEG) * innerWidth / Math.max(150, view.dist));
      const f = window.__meDot?.fix, me = f ? { lon: f.lon, lat: f.lat } : null;
      fly?.pause();
      import('./map2d.js').then(m => m.openMap({ lon, lat, zoom, me, underground: UG_REGIONS.includes(RID) && RID, under, movers: () => rail.items().map(p => ({ lon: lonOf(p.x), lat: latOf(p.z), bus: !!p.bus, rail: p.a?.rail, line: p.a?.line, title: p.title, label: p.label, under: !!(p.under || p.tunnel), known: !!(p.bus || p.underKnown) })), back: ({ lon, lat, zoom }) => {
        if (ground) window.__meDot?.up(); leaveRide(); stopFollow(); markCurrent(null);
        const dist = clamp(156543 * Math.cos(lat * DEG) * innerWidth / 2 ** zoom, 250, 60000);
        flyTo({ x: wx(lon), z: wz(lat), dist, tilt: view.tilt, az: view.az }, 2200);
      }, ground: ({ lon, lat, mode }) => window.__meDot?.groundAt(lon, lat, mode) })).catch(err => console.warn('[bay3d] map', err));
    };
    mb.addEventListener('click', () => { mb.blur(); open(false); });
    // (v1224, asked: "add an underground button at the top level") ⛏ Underground, New York's: the Map, opened underground
    const ub = document.getElementById('ugbtn'), ugOk = UG_REGIONS.includes(RID);
    if (ub && ugOk) { ub.hidden = false; ub.addEventListener('click', () => { ub.blur(); open(true); }); }
    addEventListener('keydown', e => {
      if (e.target !== document.body || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'm' || e.key === 'M') { e.preventDefault(); open(false); }
      else if (ugOk && (e.key === 'u' || e.key === 'U')) { e.preventDefault(); open(true); }
    });
  }
}

// Lines out to her marks (v1000): from the vessel whose card is open, else the one you're following, to the
// marks her card or the follow bar names, each labelled with its bearing from her and range.
const fixLines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)),
  new THREE.LineBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.9, depthTest: false }));
fixLines.renderOrder = 10; fixLines.frustumCulled = false; fixLines.visible = false; scene.add(fixLines);
let fixFor = null, fixList = [], fixAt = 0;
function updateFixLines() {
  const v = aisCard && !aisCard.hidden && cardV && live.includes(cardV) ? cardV : follow && !nest.on && follow !== own && !isMover(follow) && vGroup(follow).visible ? follow : null;
  if (!v) { fixLines.visible = false; fixFor = null; fixList = []; return; }
  if (v !== fixFor || t - fixAt > 2) { fixFor = v; fixAt = t; fixList = marksNear(v.x, v.z, v === cardV ? 3 : 1); }
  const P = fixLines.geometry.attributes.position, y = 3;
  fixList.forEach((o, i) => { P.setXYZ(i * 2, v.x, y, v.z); P.setXYZ(i * 2 + 1, o.m.x, y, o.m.z); });
  P.needsUpdate = true; fixLines.geometry.setDrawRange(0, fixList.length * 2); fixLines.visible = fixList.length > 0;
}

// Her course and speed (v1008, requested: "for a given vessel, if they are reporting a speed and direction, can we
// show that on the various views when we are looking at the boat?"): from the vessel whose card is open, or the one
// you're following or riding with, a line on the water along her course over the ground to where she'll be in so
// many minutes at her speed (as a chart plotter's vector), a tick at each minute (each five, past a dozen), an
// arrowhead, and at its tip her speed, course and the minutes it runs. The minutes suit how far off you are: 1, 3,
// 6, 12, 30 or 60, the line long enough to see. Only for a vessel that's moving (0.5 kn and over) and sends a course.
const vecLines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 2 * 40), 3)),
  new THREE.LineBasicMaterial({ color: 0x7fe0a6, transparent: true, opacity: 0.95, depthTest: false }));
vecLines.renderOrder = 10; vecLines.frustumCulled = false; vecLines.visible = false; scene.add(vecLines);
let vecTip = null;   // { text, x, z } for her label at the line's end
function updateVector() {
  const v = aisCard && !aisCard.hidden && cardV && live.includes(cardV) ? cardV : nest.on && nest.v?.kind === 'ais' ? nest.v : follow?.kind === 'ais' && live.includes(follow) ? follow : null;
  const A = v?.A, kn = A?.sog || 0, cog = A?.cog ?? null;
  if (!v || !v.on || v.ashore || v.stale || kn < 0.5 || cog == null) { vecLines.visible = false; vecTip = null; return; }
  const cp = camera.position, far = Math.hypot(v.x - cp.x, cp.y, v.z - cp.z), mps = kn * NMm / 3600;
  const min = [1, 3, 6, 12, 30, 60].find(m => mps * 60 * m >= far * 0.3) || 60, len = mps * 60 * min;
  const ux = Math.sin(cog * DEG), uz = -Math.cos(cog * DEG), y = 1.5, P = vecLines.geometry.attributes.position;
  let i = 0; const seg = (x0, z0, x1, z1) => { P.setXYZ(i++, x0, y, z0); P.setXYZ(i++, x1, y, z1); };
  const ex = v.x + ux * len, ez = v.z + uz * len, tk = Math.max(len * 0.02, far * 0.006);
  seg(v.x, v.z, ex, ez);
  const every = min > 12 ? 5 : 1;
  for (let m = every; m < min; m += every) { const px = v.x + ux * mps * 60 * m, pz = v.z + uz * mps * 60 * m; seg(px - uz * tk, pz + ux * tk, px + uz * tk, pz - ux * tk); }
  const ah = tk * 2.5;   // the arrowhead
  for (const sx of [-1, 1]) seg(ex, ez, ex - ux * ah + sx * -uz * ah * 0.6, ez - uz * ah + sx * ux * ah * 0.6);
  P.needsUpdate = true; vecLines.geometry.setDrawRange(0, i); vecLines.visible = true;
  vecTip = { text: `${kn.toFixed(kn < 10 ? 1 : 0)} kn · ${magTxt(cog)} · ${min} min`, x: ex, z: ez };
}

// ── A live vessel's AIS card (v988, requested: "if I click on a vessel you can bring up a table that shows you
// all the data AIS has on it") ── Tap her in the view (or ⓘ by her name in ⛴ Underway): her name, MMSI, flag,
// call sign and IMO number, what she is and her size and draft, her status, speed, course, heading and rate of
// turn, where she's bound and when, where she is, how long since she was heard, and how far off she is; with a
// link to look her up online, and the buttons to follow or ride with her. Only what she sends: a small Class B
// boat has a few lines. Kept up to date while it's open.
const aisCard = document.getElementById('aisinfo');
let cardV = null;
if (aisCard) {
  shrinkable(aisCard);
  for (const ev of ['pointerdown', 'wheel', 'touchstart']) aisCard.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  document.getElementById('aisclose').addEventListener('click', () => { aisCard.hidden = true; cardV = null; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !aisCard.hidden && !nest.on) { aisCard.hidden = true; cardV = null; } });
  const go = aisCard.querySelector('.go');
  for (const [m, label, title] of [['fly', 'Follow', 'Fly over her and follow her'], ['helm', 'Helm', 'Aboard her, at the helm'], ['drone', 'Drone', 'A drone over her'], ['stern', 'Stern', 'From a boat astern of her'], ['side', 'Side', 'From a boat abeam of her'], ['bow', 'Bow', 'From ahead, as she comes on']]) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.title = title; b.dataset.m = m === 'fly' ? '' : m;
    b.addEventListener('click', () => {
      const v = cardV; if (!v || !isLive(v)) return;
      if (m !== 'fly') { ride(v, m); return; }
      keepOverview();
      if (nest.on) leaveRide();
      markCurrent(null); foldPanel(true);
      flyTo({ x: v.x, z: v.z, dist: followDist(v), tilt: 60 * DEG, az: ((v.h || 0) + 35) * DEG }, 2800);
      follow = v;
    });
    go.appendChild(b);
  }
  if (chartHook()) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = '🗺 Chart'; b.title = 'Show her on the chart';
    b.addEventListener('click', () => cardV && live.includes(cardV) && showOnChart(cardV));
    go.appendChild(b);
  }
  setInterval(fillCard, 2000);
}
function showCard(v) {
  if (!aisCard) return;
  cardV = v; aisCard.hidden = false; aisCard.openOut?.();
  uwPanel.hidden = true; uwBtn.classList.remove('on');
  for (const id of ['wxpanel', 'clockpanel']) { const el = document.getElementById(id); if (el) el.hidden = true; }
  fillCard();
}
const ftm = m => `${Math.round(m * 3.281)} ft (${m < 20 ? m.toFixed(1).replace(/\.0$/, '') : Math.round(m)} m)`;
const deg3 = d => String(Math.round(((d % 360) + 360) % 360) % 360).padStart(3, '0');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fillCard() {
  if (!aisCard || aisCard.hidden || !cardV) return;
  if (cardV === buoyF) { fillBuoyCard(); return; }
  if (cardV === gauge) { fillGaugeCard(); return; }
  if (isMover(cardV)) { fillMoverCard(); return; }
  relabel(aisCard.querySelectorAll('.go button'), null);
  aisCard.querySelector('.go').hidden = false;
  const v = cardV, A = v.A, gone = !live.includes(v);
  document.getElementById('aisname').textContent = `📡 ${aisName(A)}${gone ? ' (no longer heard)' : ''}`;
  const rows = [], row = (k, val, html = false) => { if (val !== '' && val != null) rows.push([k, val, html]); };
  row('MMSI', A.mmsi); row('Flag', aisFlag(A.mmsi)); row('Call sign', aisCallsign(A.callsign)); row('IMO', aisImo(A.imo));
  row('Type', `${v.what}${A.type ? ` (AIS ${A.type})` : ''}`);
  row('Size', A.L ? `${ftm(A.L)}${A.B ? ` × ${ftm(A.B)}` : ''}` : '');
  row('Draft', A.draught ? ftm(A.draught) : '');
  row('Status', aisStatus(A.status) ? cap(aisStatus(A.status)) : '');
  row('Speed', A.sog != null ? `${A.sog.toFixed(1)} kn${(A.age || 0) > STALE_S ? `, ${Math.round(A.age / 60)} min ago (not heard since)` : ''}` : '');   // (v1200)
  row('Course', A.cog != null ? `${deg3(A.cog)}° true` : '');
  row('Heading', A.hdg != null ? `${deg3(A.hdg)}° true` : '');
  row('Turning', aisRot(A.rot));
  row('Bound for', aisDest(A.dest) || A.dest);
  if (A.eta) { const [md, hm] = A.eta.split(' '), [mo, dd] = md.split('-').map(Number); row('ETA', `${MON[mo - 1]} ${dd}${hm ? `, ${hm} UTC` : ''}`); }
  row('Position', `${aisPos(A.lat, A.lon)}${A.acc === true ? ' (±10 m)' : ''}${v.ashore ? ' — ashore: hauled out, or her AIS is wrong' : ''}`);
  { const fx = marksNear(v.x, v.z); if (fx.length) row('Bearings', fx.map(o => fixText(o).replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`)).join('<br>'), true); }
  row('Last heard', aisAgo((Date.now() - v.fix.t) / 1000));
  const mine = own.r && own.boat.group.visible, fx = mine ? own.x : view.x, fz = mine ? own.z : view.z, d = Math.hypot(v.x - fx, v.z - fz);
  if (d > 30) row(mine ? 'From your boat' : 'From the view', `${(d / NMm).toFixed(d < 10 * NMm ? 1 : 0)} nm, ${deg3(Math.atan2(v.x - fx, -(v.z - fz)) / DEG)}° true`);
  if (A.src) row('Source', `Her own AIS, through Open Waters AIS${A.src === 'aishub' ? ' and AISHub' : ''}`);
  if (navigator.onLine !== false) row('More', `<a href="${aisLookup(A.mmsi)}" target="_blank" rel="noopener">Look her up on VesselFinder ↗</a>`, true);
  const tb = aisCard.querySelector('table'); tb.innerHTML = '';
  for (const [k, val, html] of rows) { const tr = tb.insertRow(), th = document.createElement('th'), td = tr.insertCell(); th.textContent = k; tr.prepend(th); if (html) td.innerHTML = val; else td.textContent = val; }
  for (const b of aisCard.querySelectorAll('.go button')) b.disabled = gone;
}
// a plane's or a train's card (v1104): what's known of her, and the same ways to go and see her as a ship's
function fillMoverCard() {
  const v = cardV, a = v.a, gone = !isLive(v), air_ = v.kind === 'air';
  relabel(aisCard.querySelectorAll('.go button'), v.kind);
  aisCard.querySelector('.go').hidden = false;
  document.getElementById('aisname').textContent = `${air_ ? '✈' : v.bus ? '🚌' : '🚆'} ${v.title}${gone ? (v.bus ? ' (off the road)' : ' (no longer heard)') : ''}`;
  const rows = [], row = (k, val, html = false) => { if (val !== '' && val != null) rows.push([k, val, html]); };
  let rl = null;   // (her route's lookup, for the From/To rows and the Source)
  if (air_) {
    row('Flight', a.flight);
    // From and To (v1130): adsbdb's listing for her callsign, greyed where what she's doing contradicts it (flightroute.js)
    rl = navigator.onLine !== false && AC ? AC.routeLookup(a.flight) : null;
    if (rl && rl.route === undefined) { row('Route', 'Looking it up…'); if (!rl.waiting) { rl.waiting = true; rl.p.then(() => { if (cardV === v && !aisCard.hidden) fillMoverCard(); }); } }
    else if (rl?.route) {
      const j = AC.judgeRoute(rl.route, a), esc = t => String(t ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
      const pl = q => `<span${j.ok ? '' : ' class="stale"'} title="${esc(q.name)}">${esc(q.city)} (${esc(q.code)})</span>`;
      row('From', pl(rl.route.from), true); row('To', pl(rl.route.to), true);
      if (!j.ok) row('', `<span class="stale">Listed route, likely out of date: ${esc(j.why)}</span>`, true);
    }
    { const d = destOf(a), go = toGo(d, a); if (d && !(rl?.route && AC.judgeRoute(rl.route, a).ok)) row('Looks headed for', d.city ? `${d.city} (${d.code})` : d.code); row('To go', go.replace(/ to go$/, '')); }   // (v1327)
    row('Registration', a.reg); row('Aircraft', a.type);
    row('Altitude', a.ground ? 'On the ground' : `${(Math.round(v.y * 3.281 / 50) * 50).toLocaleString('en-US')} ft`);
    row('Speed', a.gs != null ? `${Math.round(a.gs)} kn (${Math.round(a.gs * 1.151)} mph)` : '');
    row('Track', a.trk != null ? `${deg3(a.trk)}° true` : '');
    if (!a.ground && a.vr != null && Math.abs(a.vr) >= 100) row(a.vr < 0 ? 'Descending' : 'Climbing', `${Math.abs(Math.round(a.vr / 50) * 50).toLocaleString('en-US')} ft a minute`);
    row('Squawk', a.squawk);
  } else if (v.mta) {   // (v1186) a city bus, live from MTA Bus Time
    row('Route', v.a.next); row('Bus', v.b?.id);
    row('Speed', v.vKnown ? (v.v >= 1 ? `About ${Math.round(v.v * 2.237)} mph (between her last two reports)` : 'Stopped') : 'Not yet known: it takes two reports');
    row('Heading', `${deg3(v.h)}° true`);
    row('Where', 'Her own GPS, every 30 s or so; drawn running from her last report to her newest, about half a minute behind');
  } else if (v.bus) {   // (v1183) a C&J coach, on her timetable
    const tr = v.trip, south = tr.dir === 'S';
    row('Coach line', 'C&J (ridecj.com), non-stop');
    row('From', south ? 'Dover, Portsmouth, Seabrook NH' : 'Port Authority Bus Terminal, Gate 36');
    row('Bound for', south ? 'Port Authority Bus Terminal, Gate 36' : 'Seabrook, Portsmouth, Dover NH');
    row(south ? 'Due' : 'Leaves', `${hhmm(south ? tr.end : tr.start)} (C&J's timetable)`);
    row('Her road', 'Inferred: I-95, the Cross Bronx, the George Washington Bridge, New Jersey and the Lincoln Tunnel. C&J doesn\'t publish it');
    row('Where', 'Placed by her timetable and an average pace, not a live report');
    row('Speed', v.v >= 1 ? `About ${Math.round(v.v * 2.237)} mph (a guess)` : 'Stopped');
  } else {
    const R = v.run;
    if (a.est) {   // (v1322) the Tube: TfL's times and words, no position
      row('Line', /^Elizabeth/.test(a.rail) ? a.rail : /^(Windrush|Mildmay|Lioness|Weaver|Suffragette|Liberty)/.test(a.rail) ? `London Overground, ${a.rail}` : `London Underground, ${a.rail}`); row('Train', a.trip && `${a.trip} (TfL's number for her)`); row('Bound for', v.dest);
      if (a.atStop) row('At', a.at); if (a.next) row('Next stop', `${a.next}${a.nextExp ? `, ${hhmm(minOfDay(a.nextExp))}` : ''}`);
      if (R?.destT != null) row('ETA', `${R.hhmm(R.destT)}${R.dest ? ` at ${R.dest}` : ''}`);
      row('Where', 'Worked out from TfL\'s arrival times, which give no exact position');
      row('Speed', a.atStop || v.v < 1 ? 'Stopped' : `About ${Math.round(v.v * 2.237)} mph (an estimate)`);
    } else {
    row('Railroad', a.rail === 'Amtrak' && a.line ? `Amtrak, ${a.line}` : a.rail === 'Commuter Rail' ? `MBTA Commuter Rail${a.line ? ', ' + a.line : ''}` : /Line$|Trolley$/.test(a.rail) ? `MBTA, ${a.rail}${a.line ? ' (' + a.line + ')' : ''}` : a.rail); row('Train', R?.num || (/^\d{1,4}$/.test(a.trip) ? a.trip : ''));
    if (R) {   // (v1117: her run, from the timetable; ETAs with how late she's running)
      row('From', R.fromT == null ? R.from : `${R.from} (timetabled ${R.hhmm(R.fromT)})`);
      row('Bound for', R.dest);
      if (R.next !== R.dest) row('Next stop', `${R.next}, due ${R.hhmm(R.nextT)}`);
      row('ETA', `${R.destDay || ''}${R.hhmm(R.destT)} at ${R.dest}${R.destT - R.sched >= 1 ? ` (timetable ${R.hhmm(R.sched)})` : ''}`);
      row('Running', R.late == null ? 'Can\'t tell: she\'s far off the timetable, which may be out of date' : R.late >= 2 ? `About ${Math.round(R.late)} min late${R.live ? '' : ' (from where she is)'}` : 'On time');
    } else { row('From', v.from); row('Bound for', v.dest); }
    row('Speed', !v.vKnown ? 'Not yet known: it takes two reports, a minute and a half apart' : v.v >= 1 ? `About ${Math.round(v.v * 2.237)} mph (from her last two reports)` : 'Stopped');
    }
    row('Heading', `${deg3(v.h)}° true`);
  }
  row('Position', aisPos(latOf(v.z), lonOf(v.x)));
  if (!v.bus || v.mta) row(air_ ? 'Last heard' : 'Last report', aisAgo((Date.now() - (v.a?.told || v.fix.t)) / 1000));
  const d = Math.hypot(v.x - view.x, v.z - view.z);
  if (d > 30) row('From the view', `${(d / NMm).toFixed(d < 10 * NMm ? 1 : 0)} nm, ${deg3(Math.atan2(v.x - view.x, -(v.z - view.z)) / DEG)}° true`);
  if (air_ && navigator.onLine !== false) row('More', `<a href="https://globe.adsb.lol/?icao=${encodeURIComponent(a.hex)}" target="_blank" rel="noopener">See her on adsb.lol ↗</a>`, true);
  // (v1140: the MBTA's and Amtrak's come from their own feeds, not 511's)
  const rr = v.a?.rail || '', mbta = /^(Commuter Rail|Red Line|Orange Line|Blue Line|Green Line|Mattapan)/.test(rr);
  row('Source', air_ ? `Her own ADS-B, through adsb.lol${rl?.route ? '; route listed by adsbdb.com' : ''}` : v.a?.est ? "TfL's live arrival times (every 30 s): Powered by TfL Open Data" : v.mta ? 'MTA Bus Time (bustime.mta.info)' : v.bus ? "C&J's timetable (effective October 14, 2025); her road from OpenStreetMap" : mbta ? "The MBTA's live data (every 20 s)" : / train$|^Staten Island Railway$/.test(rr) ? "The MTA's live data (every 30 s): her place between stations worked out from when she's due" : rr === 'LIRR' ? "The MTA's live data for the LIRR (every 30 s)" : rr === 'Metro-North' ? "The MTA's live data for Metro-North (every 30 s)" : rr === 'PATH' ? "The Port Authority's next trains (every 30 s): her place worked out from when she's due" : rr === 'Amtrak' ? 'Amtrak, through Amtraker (every 2 min or so)' : 'The railroad, through 511.org (every 90 s or more)');
  const tb = aisCard.querySelector('table'); tb.innerHTML = '';
  const skip = NYCLIVE ? new Set(['Heading', 'Position', 'Source', 'Where', 'Track']) : null;   // (NYC Live: what a rider wants, not how it's known)
  for (const [k, val, html] of rows) { if (skip && (skip.has(k) || /^Not yet known/.test(val))) continue; const tr = tb.insertRow(), th = document.createElement('th'), td = tr.insertCell(); th.textContent = k; tr.prepend(th); if (html) td.innerHTML = val; else td.textContent = val; }
  for (const b of aisCard.querySelectorAll('.go button')) b.disabled = gone;
}
// the tap: the live vessel nearest it on the screen, within a finger's width of her or her name
const _tp = new THREE.Vector3();
function birdNear(cx, cy) {   // (on the screen: where, if that's on her)
  if (!bird?.F.shown || ground) return null; const r = renderer.domElement.getBoundingClientRect(); let best = null, bd = 1e9;
  for (const b of birds) {   // (the nearest to the finger, of those it's on)
    if (!b.F.shown) continue;
    const p = b.group.position, d = camera.position.distanceTo(p), R = 7 * b.group.scale.x / d * r.height / 2 / Math.tan(camera.fov * DEG / 2); _tp.copy(p).project(camera); if (_tp.z > 1) continue;
    const x = r.left + (_tp.x + 1) / 2 * r.width, y = r.top + (1 - _tp.y) / 2 * r.height, o = Math.hypot(x - cx, y - cy); if (o < Math.max(20, R) && o < bd) { bd = o; best = { x, y, b }; }
  }
  return best;
}
function tapAt(cx, cy) {
  { const n = birdNear(cx, cy); if (n) { rideBird(n.b, false); return; } }   // (v1345) a Birdseye helicopter: alongside her
  if (window.__meTap?.(cx, cy)) return;   // (v1210) the blue pillar: down to street level there
  if (picking && pickAt) { pickAt(cx, cy); return; }
  { const rc = renderer.domElement.getBoundingClientRect(), p = air.at(cx, cy, camera, rc, 26); if (p) { toggleCard(p); return; }   // (a tap on an aircraft: her card, v1104; her label until the next, v1101)
    const tr = rail.at(cx, cy, camera, rc, 26); if (tr) { toggleCard(tr); return; } }   // (and on a train)
  if (!aisCard) return;
  const r = renderer.domElement.getBoundingClientRect(), scr = (x, y, z) => { _tp.set(x, y, z).project(camera); return _tp.z < 1 ? [r.left + (_tp.x + 1) / 2 * r.width, r.top + (1 - _tp.y) / 2 * r.height] : null; };
  if (buoyF) { const a = scr(buoyF.x, 0, buoyF.z), b = scr(buoyF.x, 6 * buoyF.g.scale.x, buoyF.z); if (a && b && Math.hypot(cx - a[0], cy - (a[1] + b[1]) / 2) < 26 + Math.abs(a[1] - b[1]) / 2) { toggleCard(buoyF); return; } }
  if (gauge) { const a = scr(gauge.x, gauge.g.position.y, gauge.z), b = scr(gauge.x, gauge.g.position.y + 7 * gauge.g.scale.x, gauge.z); if (a && b && Math.hypot(cx - a[0], cy - (a[1] + b[1]) / 2) < 26 + Math.abs(a[1] - b[1]) / 2) { toggleCard(gauge); return; } }
  const best = liveAt(cx, cy);
  if (best) toggleCard(best); else if (!aisCard.hidden && !nest.on) { aisCard.hidden = true; cardV = null; }   // (a tap on open water puts her card away)
}
// a click on a boat opens her card; a second click on her puts it away (requested 2026-10-27)
function toggleCard(v) { if (!aisCard.hidden && cardV === v) { aisCard.hidden = true; cardV = null; } else showCard(v); }
// the live vessel under a point on the screen (client px), within a finger's width of her: for a tap, and (v1035)
// for the pointer hovering, which shows her name
function liveAt(cx, cy, reach = 26) {
  if (!live.length) return null;
  const r = renderer.domElement.getBoundingClientRect(), scr = (x, y, z) => { _tp.set(x, y, z).project(camera); return _tp.z < 1 ? [r.left + (_tp.x + 1) / 2 * r.width, r.top + (1 - _tp.y) / 2 * r.height] : null; };
  let best = null, bd = reach;
  for (const v of live) {
    if (!v.on || (nest.on && nest.v === v)) continue;
    const top = (v.L > 100 ? 45 : v.L > 25 ? 14 : 8) * v.group.scale.x, a = scr(v.x, 0, v.z), b = scr(v.x, top, v.z); if (!a || !b) continue;
    b[1] -= v === hoverV ? 22 : 0;   // (her name, just above her, while it shows)
    const dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((cx - a[0]) * dx + (cy - a[1]) * dy) / ((dx * dx + dy * dy) || 1), 0, 1);
    const d = Math.hypot(cx - a[0] - dx * k, cy - a[1] - dy * k);
    if (d < bd) { bd = d; best = v; }
  }
  return best;
}
// Names on hover (v1035, requested: "not having their names show at first but only when you hover. And leaving out
// the little satellite dish icons"): a live vessel's name shows only while the pointer is over her or her dot. A
// touch screen has no hover: a tap opens her card, as before.
let hoverV = null;
window.__hover = () => hoverV?.A?.name ?? null;   // (for checking from a script)
// (one listener for the whole page: over a dot, her; over the 3D view, whoever's under the pointer; over a panel or
// a button, nobody, so her name goes when the pointer leaves her for one)
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || e.buttons) return;
  hoverV = e.target._v && live.includes(e.target._v) ? e.target._v : sceneEl.contains(e.target) ? liveAt(e.clientX, e.clientY, 18) : null;
  const inScene = sceneEl.contains(e.target), rc = renderer.domElement.getBoundingClientRect();
  air.hover = inScene ? air.at(e.clientX, e.clientY, camera, rc, 18) : null;   // (an aircraft's label too: v1101)
  rail.hover = inScene ? rail.at(e.clientX, e.clientY, camera, rc, 18) : null;   // (and a train's: v1102)
});
document.addEventListener('pointerleave', () => { hoverV = null; air.hover = null; rail.hover = null; });

// ── Buoy F (v1013, requested; buoyf.js): the University of Maine's data buoy in West Penobscot Bay, its current
// as arrows on the water (at the surface, and the strongest below, when it differs), a label, and its readings on
// the card when tapped. Offline it shows the last reading, with its age, up to 12 hours; then only the buoy. ──
const buoyF = PENOBSCOT && !EMPTY ? (() => {
  const g = new THREE.Group(), x = wx(BUOY_F.lon), z = wz(BUOY_F.lat), yel = new THREE.MeshStandardMaterial({ color: 0xf0c020, roughness: 0.55 });
  const part = (geo, y, m = yel) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); return o; };
  part(new THREE.CylinderGeometry(1.5, 1.3, 0.9, 20), 0.25);   // the discus hull
  part(new THREE.CylinderGeometry(0.55, 0.7, 0.5, 12), 0.95);
  for (const a of [0, 2.1, 4.2]) { const leg = part(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 5), 2.6); leg.position.set(Math.cos(a) * 0.5, 2.6, Math.sin(a) * 0.5); leg.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); }
  const panel = part(new THREE.BoxGeometry(0.9, 0.6, 0.06), 2.2, new THREE.MeshStandardMaterial({ color: 0x1b2a44, roughness: 0.3, metalness: 0.4 })); panel.rotation.x = -0.5;
  part(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 5), 4.6);   // the anemometer mast and its light
  part(new THREE.SphereGeometry(0.13, 8, 6), 5.1, new THREE.MeshBasicMaterial({ color: 0xfff2a0 }));
  g.position.set(x, 0, z); scene.add(g);
  const arrows = [0x5fd3ff, 0xa9b8ff].map(c => { const l = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(24 * 3), 3)), new THREE.LineBasicMaterial({ color: c, depthTest: false, transparent: true })); l.renderOrder = 5; l.frustumCulled = false; l.visible = false; scene.add(l); return l; });
  return { kind: 'buoy', x, z, g, arrows, R: null, tips: [] };
})() : null;
const buoyFeed = buoyF ? makeBuoyF({ onData: R => { buoyF.R = R; } }) : null;
buoyFeed?.start();
const knTxt = kn => `${kn.toFixed(kn < 10 ? 1 : 0)} kn`;
const agoMin = t => Math.round((Date.now() - t) / 60e3);
function updateBuoyF() {
  if (!buoyF) return;
  buoyF.g.scale.setScalar(capTall(clamp(view.dist / 400, 1, 80), 6));
  const R = buoyFeed.reading, top = topCurrent(R), deep = strongest(R), L = view.dist * 0.15;
  buoyF.tips = [];
  const draw = (line, c, y) => {
    if (!c || c.kn < 0.15) { line.visible = false; return; }
    const len = L * Math.min(c.kn, 3), ux = Math.sin(c.to * DEG), uz = -Math.cos(c.to * DEG), P = line.geometry.attributes.position, ah = len * 0.18;
    let i = 0; const seg = (x0, z0, x1, z1) => { P.setXYZ(i++, buoyF.x + x0, y, buoyF.z + z0); P.setXYZ(i++, buoyF.x + x1, y, buoyF.z + z1); };
    seg(0, 0, ux * len, uz * len);
    for (const sx of [-1, 1]) seg(ux * len, uz * len, ux * (len - ah) - sx * uz * ah * 0.6, uz * (len - ah) + sx * ux * ah * 0.6);
    P.needsUpdate = true; line.geometry.setDrawRange(0, i); line.visible = true;
    buoyF.tips.push({ x: buoyF.x + ux * len, z: buoyF.z + uz * len });
  };
  draw(buoyF.arrows[0], top, 1.2);
  // the strongest below, when it's a different current: half again as strong, or setting another way
  const differs = deep && top && deep.depth > 5 && (deep.kn > top.kn * 1.5 + 0.1 || Math.abs(((deep.to - top.to + 540) % 360) - 180) > 45);
  draw(buoyF.arrows[1], differs ? deep : null, 0.8);
  buoyF.differs = differs;
}
// her label: the current she feels, and the stronger one below if it differs; how old, if it's not the latest
function buoyLabel() {
  const R = buoyFeed?.reading; if (!R) return BUOY_F.name;
  const top = topCurrent(R), deep = strongest(R), age = agoMin(buoyTime(R)), w = c => tideWord(c.kn, c.to);
  let t = `${BUOY_F.name}`;
  if (top) t += top.kn < 0.15 ? ' · slack' : ` · ${w(top) ? w(top) + ' ' : ''}${knTxt(top.kn)} ${magTxt(top.to)}`;
  if (buoyF.differs) t += ` · ${w(deep) ? w(deep) + ' ' : ''}${knTxt(deep.kn)} ${magTxt(deep.to)} at ${Math.round(deep.depth * 3.281)} ft`;
  if (age > 90) t += ` · ${age < 120 ? age + ' min' : Math.round(age / 60) + ' h'} ago`;
  return t;
}
const cF = c => `${(c * 9 / 5 + 32).toFixed(1)} °F (${c.toFixed(1)} °C)`;
function fillBuoyCard() {
  const R = buoyFeed.reading;
  document.getElementById('aisname').textContent = `🟡 ${BUOY_F.name}, West Penobscot Bay`;
  aisCard.querySelector('.go').hidden = true;
  const rows = [], row = (k, val, html = false) => { if (val !== '' && val != null) rows.push([k, val, html]); };
  const at = bayTime;
  if (!R) row('Readings', buoyFeed.failed ? 'None: can\'t reach the buoy\'s server (out of range?), and none kept from the last 12 hours' : 'Asking the buoy…');
  else {
    const top = topCurrent(R), w = c => tideWord(c.kn, c.to), cur = c => `${c.kn < 0.15 ? 'Slack, ' : w(c) ? cap(w(c)) + ', ' : ''}${knTxt(c.kn)} setting ${deg3(c.to)}° true (${magTxt(c.to)})`;
    if (top) row('Current', `${cur(top)} at ${Math.round(top.depth * 3.281)} ft`);
    if (R.profile) {   // the profile, about every 30 ft, and its strongest
      const P = R.profile.P, pick = P.filter((p, i) => i === 0 || i === P.length - 1 || Math.round(p.depth) % 20 === 10), deep = strongest(R);
      if (!pick.includes(deep)) { pick.push(deep); pick.sort((a, b) => a.depth - b.depth); }
      row('Below', pick.map(p => `${String(Math.round(p.depth * 3.281)).padStart(3)} ft  ${knTxt(p.kn).padStart(6)}  ${deg3(p.to)}°T${p === deep ? '  max' : ''}`).join('<br>').replace(/ /g, '&nbsp;'), true);
      row('Measured', `${at(R.profile.t)}, by the buoy's current profiler, ${Math.round(P[0].depth * 3.281)}–${Math.round(P[P.length - 1].depth * 3.281)} ft down`);
    }
    if (R.water) {
      const W = R.water, a = W[0], b = W[W.length - 1];
      row('Water', `${cF(a.c)} at ${Math.round(a.depth * 3.281)} ft${b !== a ? `; ${cF(b.c)} at ${Math.round(b.depth * 3.281)} ft` : ''}`);
      const S = W.filter(x => x.psu != null); if (S.length) row('Salinity', `${S[0].psu.toFixed(1)} at ${Math.round(S[0].depth * 3.281)} ft${S.length > 1 ? `; ${S[S.length - 1].psu.toFixed(1)} at ${Math.round(S[S.length - 1].depth * 3.281)} ft` : ''} (PSU)`);
    }
    if (R.met) {
      const m = R.met;
      row('Wind', `${compass16(m.from)} ${knTxt(m.kn)}${m.gust != null ? `, gusts ${knTxt(m.gust)}` : ''}`);
      if (m.air != null) row('Air', cF(m.air));
      if (m.mb != null) row('Pressure', `${m.mb.toFixed(1)} mb`);
      if (m.vis != null) row('Visibility', m.vis >= 2900 ? 'over 1.5 nm' : `${(m.vis / 1852).toFixed(1)} nm`);
    }
    if (R.waves) row('Waves', `${(R.waves.hs * 3.281).toFixed(1)} ft${R.waves.per ? `, ${Math.round(R.waves.per)} s` : ''}${R.waves.from != null ? `, from ${compass16(R.waves.from)}` : ''}`);
    const age = (Date.now() - buoyTime(R)) / 1000;
    row('Latest', `${at(buoyTime(R))} (${aisAgo(age)})${buoyFeed.failed ? ' — the last one kept: can\'t reach the buoy\'s server' : age > 5400 ? ' — no newer one yet' : ''}`);
  }
  row('Position', aisPos(BUOY_F.lat, BUOY_F.lon));
  { const mine = own.r && own.boat.group.visible, fx = mine ? own.x : view.x, fz = mine ? own.z : view.z, d = Math.hypot(buoyF.x - fx, buoyF.z - fz);
    if (d > 30) row(mine ? 'From your boat' : 'From the view', `${(d / NMm).toFixed(d < 10 * NMm ? 1 : 0)} nm, ${deg3(Math.atan2(buoyF.x - fx, -(buoyF.z - fz)) / DEG)}° true`); }
  row('Source', `${BUOY_F.credit}, buoy F01 (NDBC ${BUOY_F.ndbc})`);
  if (!buoyFeed.failed) row('More', `<a href="${BUOY_F.page}" target="_blank" rel="noopener">All her readings, on NERACOOS ↗</a>`, true);
  const tb = aisCard.querySelector('table'); tb.innerHTML = '';
  for (const [k, val, html] of rows) { const tr = tb.insertRow(), th = document.createElement('th'), td = tr.insertCell(); th.textContent = k; tr.prepend(th); if (html) td.innerHTML = val; else td.textContent = val; }
}

// ── The tide gauge (v1014, requested: "now do the measured vs predicted tide"; tidegauge.js): NOAA's live gauge for
// the bay (Bar Harbor, or Portland), a striped tide staff on its pier, its label the height now and how far the water
// runs above or below the tables (the surge), and the last day and the next half on the card. Offline the kept
// predictions still give the tide; the last measurement shows with its age, up to 12 hours. ──
const GAUGE = GAUGES[RID];
const gauge = GAUGE && !EMPTY ? (() => {
  const g = new THREE.Group(), x = wx(GAUGE.lon), z = wz(GAUGE.lat);
  const red = new THREE.MeshStandardMaterial({ color: 0xc8322a, roughness: 0.6 }), white = new THREE.MeshStandardMaterial({ color: 0xf2f0e8, roughness: 0.6 });
  for (let i = 0; i < 7; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1, 0.12), i % 2 ? white : red); o.position.y = i + 0.5; g.add(o); }   // the staff, a foot of it to a band
  const hut = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 1.2), white); hut.position.set(0.9, 0.5, 0); g.add(hut);   // the gauge's housing
  g.position.set(x, 0, z); scene.add(g);
  return { kind: 'gauge', x, z, g };
})() : null;
const tide = gauge ? makeTideGauge(GAUGE, { onData: () => {} }) : null;
tide?.start();
const ft1 = v => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)} ft`;
function updateGauge() {
  if (!gauge) return;
  gauge.g.scale.setScalar(capTall(clamp(view.dist / 400, 1, 80), 7));
  gauge.g.position.y = Math.max(heightAt(GAUGE.lon, GAUGE.lat), 0);
}
// "above"/"below predicted", or "as predicted" within a couple of inches
const surgeTxt = s => Math.abs(s) < 0.2 ? 'as predicted' : `${Math.abs(s).toFixed(1)} ft ${s > 0 ? 'above' : 'below'} predicted`;
function gaugeLabel() {
  const S = tide.state, now = Date.now(), m = tide.surge, p = predAt(S, now), tr = trendAt(S, now);
  let t = `${GAUGE.name} tide`;
  const h = m && now - m.t < 30 * 60e3 ? m.ft : p != null ? p + (m?.surge ?? 0) : null;   // (the measured height, else predicted plus the last surge)
  if (h != null) t += ` · ${ft1(h)}${tr == null ? '' : Math.abs(tr) < 0.3 ? ', turning' : tr > 0 ? ' rising' : ' falling'}`;
  if (m) t += ` · ${surgeTxt(m.surge)}${now - m.t > 90 * 60e3 ? ` (${Math.round((now - m.t) / 3600e3)} h ago)` : ''}`;
  return t;
}
function fillGaugeCard() {
  const S = tide.state, now = Date.now(), m = tide.surge, p = predAt(S, now), tr = trendAt(S, now);
  document.getElementById('aisname').textContent = `🌊 ${GAUGE.name} tide gauge`;
  aisCard.querySelector('.go').hidden = true;
  const rows = [], row = (k, val, html = false) => { if (val !== '' && val != null) rows.push([k, val, html]); };
  const at = bayTime;
  if (m) row('Measured', `${ft1(m.ft)} at ${at(m.t)}${now - m.t > 30 * 60e3 ? ` (${aisAgo((now - m.t) / 1000)})${tide.failed ? ' — the last one kept: can\'t reach NOAA' : ''}` : ''}`);
  else row('Measured', tide.failed ? 'None: can\'t reach NOAA (out of range?), and none kept from the last 12 hours' : 'Asking the gauge…');
  if (m && predAt(S, m.t) != null) row('Predicted then', ft1(predAt(S, m.t)));
  if (m) row('Surge', `${m.surge >= 0 ? '+' : '−'}${Math.abs(m.surge).toFixed(1)} ft: the water's ${surgeTxt(m.surge)}${Math.abs(m.surge) >= 1 ? ` — wind or a storm is ${m.surge > 0 ? 'piling it up' : 'holding it off'}` : ''}`);
  if (p != null) row('Now', `${ft1(p + (m?.surge ?? 0))}${m ? Math.abs(m.surge) >= 0.2 ? ` (predicted ${ft1(p)}, ${m.surge > 0 ? '+' : '−'}${Math.abs(m.surge).toFixed(1)} surge)` : '' : ' predicted'}${tr == null ? '' : Math.abs(tr) < 0.3 ? ', turning' : `, ${tr > 0 ? 'rising' : 'falling'} ${Math.abs(tr).toFixed(1)} ft an hour`}`);
  for (const n of nextTurns(S, now)) row(n.high ? 'High' : 'Low', `${ft1(n.ft)} at ${at(n.t)}${m && Math.abs(m.surge) >= 0.3 ? `; with the surge, about ${ft1(n.ft + m.surge)}` : ''}`);
  if (p != null) row('Charted depths', `add about ${ft1(p + (m?.surge ?? 0))} near ${GAUGE.name} now (they're from mean lower low water)`);
  if (!S.pred.length) row('Predictions', tide.failed ? 'None kept yet: they come with the first visit online' : 'Asking NOAA…');
  row('Position', aisPos(GAUGE.lat, GAUGE.lon));
  { const mine = own.r && own.boat.group.visible, fx = mine ? own.x : view.x, fz = mine ? own.z : view.z, d = Math.hypot(gauge.x - fx, gauge.z - fz);
    if (d > 30) row(mine ? 'From your boat' : 'From the view', `${(d / NMm).toFixed(d < 10 * NMm ? 1 : 0)} nm, ${deg3(Math.atan2(gauge.x - fx, -(gauge.z - fz)) / DEG)}° true`); }
  row('Source', `NOAA tide gauge ${GAUGE.id}, every 6 minutes; heights above mean lower low water`);
  if (!tide.failed) row('More', `<a href="${gaugePage(GAUGE)}" target="_blank" rel="noopener">The gauge on NOAA Tides &amp; Currents ↗</a>`, true);
  const tb = aisCard.querySelector('table'); tb.innerHTML = '';
  const svg = tideChart(S, now);
  if (svg) { const td = tb.insertRow().insertCell(); td.colSpan = 2; td.className = 'chart'; td.innerHTML = svg + '<div class="key"><b class="p"></b>predicted <b class="m"></b>measured</div>'; }
  for (const [k, val, html] of rows) { const tr = tb.insertRow(), th = document.createElement('th'), td = tr.insertCell(); th.textContent = k; tr.prepend(th); if (html) td.innerHTML = val; else td.textContent = val; }
}

// ── The forecast currents (v1015, requested: "now do the NECOFS current arrows"; currents.js): NECOFS's surface
// current over the bay, an arrow for each point (about 1.2 nm apart; every 2nd or 4th from further up), its length
// and colour by its speed, at the scene's clock, so they turn with the tide as the clock runs. 🌀 Currents turns
// them off and on (remembered). Offline they go on from the kept forecast until it runs out. ──
const CUR_KEY = 'audiochart-bay3d-currents', curBtn = document.getElementById('curbtn');
let curOn = true; try { curOn = localStorage.getItem(CUR_KEY) !== '0'; } catch (_) {}
const curLine = EMPTY ? null : (() => {
  const l = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ vertexColors: true }));
  l.frustumCulled = false; l.visible = false; l.renderOrder = 4; scene.add(l); return l;
})();
let curF = null, curUV = null, curL = null, curAt = -1, curKey = '';
const curFeed = curLine ? makeCurrents(RID, { onData: F => {
  curF = F; curAt = -1;
  const n = Math.max(F.n, F.fine?.n ?? 0) * 6; curLine.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); curLine.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  for (const L of [F, F.fine]) if (L) {   // each layer's points in the world (the Gulf of Maine model's, and Casco's finer one)
    L.x = new Float32Array(L.n); L.z = new Float32Array(L.n);
    for (let k = 0; k < L.n; k++) { L.x[k] = wx(L.pts[k * 4 + 2]); L.z[k] = wz(L.pts[k * 4 + 3]); }
  }
  if (curBtn) curBtn.hidden = false; syncCurBtn();
} }) : null;
const dayTime = bayDayTime;
function syncCurBtn() {
  if (!curBtn || !curF) return;
  curBtn.classList.toggle('on', curOn); curBtn.setAttribute('aria-pressed', String(curOn));
  const t = sceneMs();
  curBtn.title = `The forecast surface currents, as arrows that follow the clock: ${t > curF.t1 ? `none for this time — the forecast ran to ${dayTime(curF.t1)}` : `forecast to ${dayTime(curF.t1)}`}. Pale under ½ kn, cyan to 1½, yellow to 2½, orange beyond. NECOFS (UMass Dartmouth FVCOM), made ${dayTime(Date.parse(curF.made))}${curF.fine ? `; its finer Casco Bay model ${dayTime(curF.fine.t0)} to ${dayTime(curF.fine.t1)}, the Gulf of Maine model's otherwise` : ''}.`;
}
curBtn?.addEventListener('click', () => { curOn = !curOn; try { localStorage.setItem(CUR_KEY, curOn ? '1' : '0'); } catch (_) {} curKey = ''; syncCurBtn(); });
// pale blue, cyan, yellow, orange by knots
const curCol = kn => kn < 0.5 ? [0.62, 0.74, 0.95] : kn < 1.5 ? [0.37, 0.83, 1] : kn < 2.5 ? [1, 0.88, 0.4] : [1, 0.6, 0.24];
function updateCurrents() {
  if (!curLine) return;
  const t = sceneMs();
  if (!curOn || !curF) { curLine.visible = false; curUV = null; return; }
  if (Math.abs(t - curAt) > 30e3) { const A = layerAt(curF, t); curUV = A?.uv ?? null; curL = A?.L ?? null; curAt = t; curKey = ''; }
  if (!curUV) { curLine.visible = false; return; }
  const F = curL, K = 2 ** clamp(Math.ceil(Math.log2(view.dist / 25 / (F.step * 111e3))), 0, 3), L = K * F.step * 111e3, y = Math.max(1.5, view.dist * 0.0012);
  const key = `${curAt}|${K}|${Math.round(y)}`; if (key === curKey) return; curKey = key;
  const P = curLine.geometry.attributes.position, C = curLine.geometry.attributes.color; let i = 0;
  const put = (x, z, c) => { P.setXYZ(i, x, y, z); C.setXYZ(i++, c[0], c[1], c[2]); };
  for (let k = 0; k < F.n; k++) {
    if (!F.wet[k] || F.pts[k * 4] % K || F.pts[k * 4 + 1] % K) continue;
    const u = curUV[k * 2], v = curUV[k * 2 + 1], kn = Math.hypot(u, v); if (kn < 0.1) continue;
    const len = L * 0.45 * Math.min(kn, 2.5), ux = u / kn, uz = -v / kn, x = F.x[k] - ux * len / 2, z = F.z[k] - uz * len / 2, ex = x + ux * len, ez = z + uz * len, ah = Math.min(len * 0.3, L * 0.15), c = curCol(kn);
    put(x, z, c); put(ex, ez, c);
    for (const sx of [-1, 1]) { put(ex, ez, c); put(ex - ux * ah - sx * uz * ah * 0.5, ez - uz * ah + sx * ux * ah * 0.5, c); }
  }
  P.needsUpdate = true; C.needsUpdate = true; curLine.geometry.setDrawRange(0, i); curLine.visible = true;
}
// ── 🌧 Radar (v1212, asked: "Can we add the ability to superimpose the current weather on our region?", then "yes, build
// the radar overlay"): the national radar mosaic now (NEXRAD base reflectivity, IEM's composite, Iowa State Mesonet,
// a new picture every 5 minutes), cut to the region's box in plain degrees (EPSG:4326, as wx/wz are), laid over the
// ground and the buildings, see-through: blue drizzle, green light, yellow moderate, red heavy. Shown from up over the region, not at
// street level, aboard or riding; fetched only while on (remembered, off at first). Offline: says so, shows nothing. ──
const RADAR_KEY = 'audiochart-bay3d-radar', radarBtn = document.getElementById('radarbtn');
let radarOn = false; try { radarOn = localStorage.getItem(RADAR_KEY) === '1'; } catch (_) {}
const radar = EMPTY ? null : (() => {
  const [w, s, e, n] = OVERVIEW, W = 1024, H = Math.max(64, Math.round(W * (n - s) / ((e - w) * Math.cos((s + n) / 2 * DEG))));
  const geo = new THREE.PlaneGeometry(wx(e) - wx(w), wz(s) - wz(n)).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6, depthTest: false, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat); mesh.position.set((wx(w) + wx(e)) / 2, 3, (wz(n) + wz(s)) / 2); mesh.renderOrder = 6; mesh.visible = false; mesh.frustumCulled = false; scene.add(mesh);
  const R = { mesh, valid: null, state: 'idle', timer: null };
  R.load = () => {
    if (!radarOn) return;
    clearTimeout(R.timer); R.timer = setTimeout(R.load, 5 * 60e3);   // (the next picture)
    if (document.hidden) return;
    const slot = Math.floor(Date.now() / 300e3);   // (one URL per 5 minutes: the browser's cache, then the new one)
    const url = `https://mesonet.agron.iastate.edu/cgi-bin/wms/nexrad/n0q.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=nexrad-n0q-900913&STYLES=&SRS=EPSG:4326&BBOX=${w},${s},${e},${n}&WIDTH=${W}&HEIGHT=${H}&FORMAT=image/png&TRANSPARENT=true&t=${slot}`;
    R.state = R.state === 'ok' ? 'ok' : 'loading'; syncRadarBtn();
    new THREE.TextureLoader().setCrossOrigin('anonymous').load(url, tex => {
      tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      mat.map?.dispose(); mat.map = tex; mat.needsUpdate = true; R.state = 'ok'; syncRadarBtn();
    }, undefined, () => { R.state = 'fail'; syncRadarBtn(); });
    fetch(`https://mesonet.agron.iastate.edu/data/gis/images/4326/USCOMP/n0q_0.json?t=${slot}`).then(r => r.json()).then(j => { R.valid = Date.parse(j.meta.valid) || null; syncRadarBtn(); }).catch(() => {});
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && radarOn) R.load(); });
  return R;
})();
function syncRadarBtn() {
  if (!radarBtn || !radar) return;
  radarBtn.hidden = false; radarBtn.classList.toggle('on', radarOn); radarBtn.setAttribute('aria-pressed', String(radarOn));
  const at = radar.valid ? dayTime(radar.valid) : '';
  radarBtn.textContent = radarOn && radar.state === 'ok' && at ? `🌧 Radar ${at}` : radarOn && radar.state === 'fail' ? '🌧 Radar · offline' : '🌧 Radar';
  radarBtn.title = radar.state === 'fail' && radarOn ? 'The weather radar: no picture (it needs an internet connection)' :
    `The weather radar over the region now: where it's raining or snowing (blue drizzle, green light, yellow moderate, red heavy), a new picture every 5 minutes${at ? `; this one ${at}` : ''}. NEXRAD mosaic, Iowa State Mesonet. Seen from up over the region.`;
}
radarBtn?.addEventListener('click', () => { radarOn = !radarOn; try { localStorage.setItem(RADAR_KEY, radarOn ? '1' : '0'); } catch (_) {} if (radarOn) radar?.load(); else clearTimeout(radar?.timer); syncRadarBtn(); });
syncRadarBtn(); if (radarOn) radar?.load();
function updateRadar() {
  if (!radar) return;
  radar.mesh.visible = radarOn && radar.state === 'ok' && !!radar.mesh.material.map && !ground && !nest.on && !eye && camera.position.y > 250;
  if (radar.mesh.visible) radar.mesh.material.opacity = 0.3 + 0.3 * clamp((camera.position.y - 1500) / 8000, 0, 1);   // (fainter close in, over the buildings)
}
window.__radar = () => radar && { on: radarOn, state: radar.state, valid: radar.valid, shown: radar.mesh.visible };   // (testing)
// ── ☁ Clouds (v1213, asked: "now add the satellite cloud layer too"): GOES-East's visible picture (NASA GIBS, a new one
// every 10 minutes, about 40 behind), cut to the region's box in degrees as the radar is: its bright cloud drawn as a
// deck 2,200 m up, white where thick, grey where dark, and nothing where the ground shows through. Seen from up over
// the region (fading in above 2,600 m). A daylight picture: at night it's black, and the button says so. ──
const CLOUDS_KEY = 'audiochart-bay3d-clouds', cloudBtn = document.getElementById('cloudbtn');
let cloudsOn = false; try { cloudsOn = localStorage.getItem(CLOUDS_KEY) === '1'; } catch (_) {}
const CLOUD_Y = 2200;
const satClouds = EMPTY ? null : (() => {
  const [w, s, e, n] = OVERVIEW, W = 1024, H = Math.max(64, Math.round(W * (n - s) / ((e - w) * Math.cos((s + n) / 2 * DEG))));
  const geo = new THREE.PlaneGeometry(wx(e) - wx(w), wz(s) - wz(n)).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const mesh = new THREE.Mesh(geo, mat); mesh.position.set((wx(w) + wx(e)) / 2, CLOUD_Y, (wz(n) + wz(s)) / 2); mesh.renderOrder = 7; mesh.visible = false; mesh.frustumCulled = false; scene.add(mesh);
  const C = { mesh, valid: null, state: 'idle', timer: null };
  const LAYER = 'GOES-East_ABI_Band2_Red_Visible_1km';
  C.load = () => {
    if (!cloudsOn) return;
    clearTimeout(C.timer); C.timer = setTimeout(C.load, 10 * 60e3);
    if (document.hidden) return;
    const slot = Math.floor(Date.now() / 600e3);
    if (C.state !== 'ok') { C.state = 'loading'; syncCloudBtn(); }
    // (the picture's time: GIBS says it in a header on any tile of the layer's newest)
    fetch(`https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/${LAYER}/default/default/1km/0/0/0.png?t=${slot}`).then(r => { C.valid = Date.parse(r.headers.get('layer-time-actual') || '') || C.valid; syncCloudBtn(); }).catch(() => {});
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d');
      cx.drawImage(img, 0, 0); const D = cx.getImageData(0, 0, cv.width, cv.height), px = D.data; let sum = 0;
      const cw = cv.width, ch = cv.height, edge = (i) => { const x = (i / 4) % cw, y = Math.floor(i / 4 / cw), u = Math.min(x, cw - 1 - x) / (cw * 0.1), v = Math.min(y, ch - 1 - y) / (ch * 0.1); return clamp(Math.min(u, v), 0, 1); };
      for (let i = 0; i < px.length; i += 4) {   // (brightness to cloud: the ground's 0.1-0.3 shows through, cloud from 0.35, thick by 0.7; faded out at the box's edges)
        const l = px[i] / 255; sum += l;
        const a = clamp((l - 0.33) / 0.37, 0, 1), k = a * a * (3 - 2 * a) * edge(i), c = Math.round(170 + 85 * clamp(l * 1.2, 0, 1));
        px[i] = px[i + 1] = px[i + 2] = c; px[i + 3] = Math.round(k * 235);
      }
      cx.putImageData(D, 0, 0);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      mat.map?.dispose(); mat.map = tex; mat.needsUpdate = true;
      C.state = sum / (px.length / 4) < 0.04 ? 'night' : 'ok'; syncCloudBtn();
    };
    img.onerror = () => { C.state = 'fail'; syncCloudBtn(); };
    img.src = `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=${LAYER}&STYLES=&CRS=EPSG:4326&BBOX=${s},${w},${n},${e}&WIDTH=${W}&HEIGHT=${H}&FORMAT=image/png&t=${slot}`;
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && cloudsOn) C.load(); });
  return C;
})();
function syncCloudBtn() {
  if (!cloudBtn || !satClouds) return;
  cloudBtn.hidden = false; cloudBtn.classList.toggle('on', cloudsOn); cloudBtn.setAttribute('aria-pressed', String(cloudsOn));
  const at = satClouds.valid ? dayTime(satClouds.valid) : '', st = satClouds.state;
  cloudBtn.textContent = !cloudsOn ? '☁ Clouds' : st === 'fail' ? '☁ Clouds · offline' : st === 'night' ? '☁ Clouds · night' : st === 'ok' && at ? `☁ Clouds ${at}` : '☁ Clouds';
  cloudBtn.title = cloudsOn && st === 'fail' ? 'The satellite clouds: no picture (it needs an internet connection)' : cloudsOn && st === 'night' ? 'The satellite clouds: the newest picture is a night one, and this is a daylight picture: nothing to see until morning' :
    `The clouds over the region now, from the GOES-East weather satellite's daylight picture (NASA GIBS), a new one every 10 minutes${at ? `; this one ${at}` : ''}. Drawn as a cloud deck, seen from up over the region.`;
}
cloudBtn?.addEventListener('click', () => { cloudsOn = !cloudsOn; try { localStorage.setItem(CLOUDS_KEY, cloudsOn ? '1' : '0'); } catch (_) {} if (cloudsOn) satClouds?.load(); else clearTimeout(satClouds?.timer); syncCloudBtn(); });
syncCloudBtn(); if (cloudsOn) satClouds?.load();
function updateClouds() {
  if (!satClouds) return;
  const y = camera.position.y, on = cloudsOn && satClouds.state === 'ok' && !!satClouds.mesh.material.map && !ground && !nest.on && !eye && y > CLOUD_Y + 400;
  satClouds.mesh.visible = on; if (on) satClouds.mesh.material.opacity = clamp((y - CLOUD_Y - 400) / 3400, 0, 1) * 0.9;
}
window.__clouds = () => satClouds && { on: cloudsOn, state: satClouds.state, valid: satClouds.valid, shown: satClouds.mesh.visible };   // (testing)
// close in, the arrow nearest the middle of the view, in words (flood and ebb in Penobscot only: tideWord's axis is its)
function curNear() {
  if (!curLine?.visible || !curUV || view.dist > 15000) return null;
  let best = -1, bd = Math.max(view.dist * 0.6, 2500);
  const F = curL;
  for (let k = 0; k < F.n; k++) {   // (a point on the water, by its model and by ours)
    if (!F.wet[k]) continue;
    const d = Math.hypot(F.x[k] - view.x, F.z[k] - view.z); if (d < bd && isWater(F.x[k], F.z[k])) { bd = d; best = k; } }
  if (best < 0) return null;
  const u = curUV[best * 2], v = curUV[best * 2 + 1], kn = Math.hypot(u, v), to = (Math.atan2(u, v) / DEG + 360) % 360;
  return { x: F.x[best], z: F.z[best], text: `Forecast current · ${kn < 0.1 ? 'slack' : `${PENOBSCOT && tideWord(kn, to) ? tideWord(kn, to) + ' ' : ''}${knTxt(kn)} ${magTxt(to)}`} · ${clockTxt()}` };
}
const clockTxt = () => { const m = clockMin(); return `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`; };
setInterval(syncCurBtn, 60e3);
curFeed?.start();   // (after the above: a kept forecast comes back at once)

// ── Matinicus Rock (v1016, requested: "now do the Matinicus Rock wind and waves"; obs.js): the wind measured on
// the Rock, and the seas at Buoy E offshore, as a label on the Rock; the same readings are in the Weather panel. ──
const ROCK = PENOBSCOT && !EMPTY ? OBS['penobscot-bay'] : null, rockObs = ROCK ? makeObs(ROCK, {}) : null;
rockObs?.start();
const rockXZ = ROCK ? { x: wx(ROCK.wind.lon), z: wz(ROCK.wind.lat) } : null;
function rockLabel() {
  const O = rockObs.reading; let t = ROCK.wind.name;
  if (O?.wind) t += ` · ${windWords(O.wind)}`;
  if (O?.waves) t += ` · ${wavesWords(O.waves).replace('seas', 'seas offshore')}`;
  const age = O ? (Date.now() - Math.max(Date.parse(O.wind?.t || 0), Date.parse(O.waves?.t || 0))) / 3600e3 : 0;
  return age > 2 ? `${t} (${Math.round(age)} h ago)` : t;
}

// ── Moored boats, by the season (v944, requested: "add the moored boats with seasons"; moorings3d.js) ──
const moorings = EMPTY ? null : makeMoorings({
  scene, wx, wz, lonOf, latOf,
  water: (x, z) => elevSmooth(lonOf(x), latOf(z)) <= 0.3,
  detailAt: (x, z) => { const lon = lonOf(x), lat = latOf(z); return tiles.some(T => T.state === 'ready' && lon >= T.w && lon < T.e && lat >= T.s && lat < T.n); },
  clear: (x, z) => {   // clear of the ferry lines and slips, and of the piers
    for (const v of traffic) if (v.kind === 'ferry') { const P = v.T.P; for (let i = 1; i < P.length; i++) if (segDist(x, z, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]) < 60) return false; }
    if (slips.some(sl => Math.hypot(x - sl.x, z - sl.z) < 90)) return false;
    return !pierSegs(x, z, 14).length;
  },
  windFrom: () => env.C.windFrom ?? 200,
  hidden: () => !!aboveFog,
  floats: (x, z, r) => pierSegs(x, z, r).filter(s => s.fl),   // (v1249: boats tied up along them)
});
setInterval(() => moorings?.update(view), 2000);

// ── Seals (v888, requested; wildlife3d.js), round where you're looking. No seagulls (v1329, asked: "those seagulls are
// annoying. Please get rid of them") ──
const wildlife = makeWildlife({ scene, gulls: 0 });
globalThis.__landmarkIn = () => { treesDirty = true; };   // (v1332: a landmark's clearings, once it's in)
getJSON(`./data/regions/${RID}/hazards.geojson`).then(fc => wildlife.setLedges(ledgesFrom(fc, wx, wz))).catch(() => {});

// ── Route waypoints (v873, requested: as in the helm view) ──
// Pick a saved route or a sample under "Route waypoints" (opened from the chart, the route the
// chart is showing comes preselected): a marker on a pole at each waypoint (green; amber ☾ for an
// overnight stop, red ⚓ at the end), drawn bigger with distance, the route as a line on the water,
// "WP n" labels, and the view flies to fit it. The choice is remembered.
const WPR_KEY = 'audiochart-bay3d-route';
const wpSel = document.getElementById('wproute');
const routeChoices = [];
if (!ARMCHAIR) {
  let saved = []; try { saved = JSON.parse(localStorage.getItem('audiochart-user-routes') || '[]'); } catch (_) {}
  // opened mid-edit (v879): the route being edited, with its unsaved changes, comes first
  if (params.get('route') === 'editing') {
    try { const e = JSON.parse(localStorage.getItem('audiochart-bay3d-editing') || 'null'); if (e?.points?.length) routeChoices.push({ id: 'editing', name: `${e.name} (editing)`, points: e.points }); } catch (_) {}
  }
  saved.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).forEach(r => routeChoices.push({ id: r.id || r.name, name: r.name, points: r.points }));
  const samples = await getJSON(`./data/regions/${RID}/curated_routes.json`).catch(() => []);
  for (const r of samples) if (!routeChoices.some(c => c.name === r.name)) routeChoices.push({ id: 'sample:' + r.id, name: r.name + ' (sample)', points: r.points });
  for (const c of routeChoices) { const o = document.createElement('option'); o.value = c.id; o.textContent = c.name; wpSel.appendChild(o); }
}
const wpGroup = new THREE.Group(); scene.add(wpGroup);
let wps = [], routeFlew = false, followOwnAtStart = false;
function showRoute(id, fly) {
  for (const o of [...wpGroup.children]) { wpGroup.remove(o); o.traverse(m => { m.geometry?.dispose(); }); }
  wps = [];
  const r = routeChoices.find(c => c.id === id);
  wpSel.value = r ? id : '';
  if (id !== 'editing') try { localStorage.setItem(WPR_KEY, r ? id : ''); } catch (_) {}
  if (!r) { setOwnRoute(null); return; }
  const pts = r.points.map(p => Array.isArray(p) ? { lon: p[0], lat: p[1] } : p);
  pts.forEach((p, i) => {
    const last = i === pts.length - 1, night = !!p.overnight, col = last ? 0xd0342c : night ? 0xe0a843 : 0x2fa35a;
    const g = new THREE.Group(); g.position.set(wx(p.lon), 0, wz(p.lat));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 6), new THREE.MeshLambertMaterial({ color: 0xf2f2ee })); pole.position.y = 1.6; g.add(pole);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), new THREE.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 0.35 })); gem.position.y = 3.6; gem.scale.y = 1.4; g.add(gem);
    wpGroup.add(g);
    wps.push({ g, label: `WP ${i + 1}` + (night ? ' ☾' : last ? ' ⚓' : '') });
  });
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(wx(p.lon), 1.5, wz(p.lat)))), new THREE.LineBasicMaterial({ color: 0xe0a843 }));
  wpGroup.add(line);
  setOwnRoute(r, pts);
  if (fly) {
    const xs = pts.map(p => wx(p.lon)), zs = pts.map(p => wz(p.lat));
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    markCurrent(null);
    flyTo({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, dist: clamp(Math.max(x1 - x0, z1 - z0) * 1.5, 2500, 90000), tilt: 45 * DEG, az: 0 }, 2800);
  }
}
// Search on the chart (v960, reported: "search doesn't seem to work in birdseye mode"): it moved the
// chart hidden underneath; now the view flies to the place too, and a blue pin marks it (SP001 …)
const pinGroup = new THREE.Group(); scene.add(pinGroup);
const pins = [];
function dropPin(lat, lon, label) {
  const g = new THREE.Group(); g.position.set(wx(lon), 0, wz(lat));
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 6), new THREE.MeshLambertMaterial({ color: 0xf2f2ee })); pole.position.y = 1.6; g.add(pole);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), new THREE.MeshLambertMaterial({ color: 0x2f7fd0, emissive: 0x2f7fd0, emissiveIntensity: 0.35 })); gem.position.y = 3.6; gem.scale.y = 1.4; g.add(gem);
  pinGroup.add(g); pins.push({ g, label });
  stopFollow(); markCurrent(null);
  flyTo({ x: g.position.x, z: g.position.z, dist: 2500, tilt: Math.max(view.tilt, 35 * DEG), az: view.az }, 2800);
}
function clearPins() { for (const p of pins.splice(0)) { pinGroup.remove(p.g); p.g.traverse(m => m.geometry?.dispose()); } }
function updateWaypoints() {
  const cp = camera.position;
  for (const p of pins) p.g.scale.setScalar(clamp(Math.hypot(p.g.position.x - cp.x, cp.y, p.g.position.z - cp.z) / 150, 1, 80));
  pinGroup.visible = !aboveFog;
  for (const p of wps) p.g.scale.setScalar(clamp(Math.hypot(p.g.position.x - cp.x, cp.y, p.g.position.z - cp.z) / 150, 1, 80));
  wpGroup.visible = !aboveFog;
}
// ── Your boat underway (v874, requested): a sloop sailing the chosen route, trimmed to the wind
// like the fleet. ▶ Sail it plays it at a pace (your boat's speed from AudioChart's settings,
// times 1–200) with the view following her; drag to look elsewhere. While a Virtual Journey of
// the same route runs in AudioChart, she follows the journey instead (it broadcasts progress).
const OWN_KN = (() => { let v = NaN; try { v = parseFloat(localStorage.getItem('audiochart-last-speed')); } catch (_) {} return v > 0 && v < 40 ? v : 5; })();
const PACE_KEY = 'audiochart-bay3d-pace';
// your boat: the Cape Dory 25D, or Angelique if that's your choice in the helm view (v905, same key)
const own = { boat: OWN_TYPE === 'angelique' ? makeAngelique() : OWN_TYPE === 'bowdoin' ? makeBowdoin() : makeSailboat(OWN_TYPE, 4), trim: makeTrimmer(), r: null, pts: [], cum: [0], nights: [], total: 0, S: 0, playing: false, vj: null, x: 0, z: 0, h: 0 };
if (OWN_TYPE === 'bowdoin') bowdoin = own;   // her crow's nest is yours (v919)
own.boat.group.visible = false; scene.add(own.boat.group);
const sailRow = document.getElementById('sailrow'), sailBtn = document.getElementById('sailit'), paceSel = document.getElementById('sailpace'), sailNote = document.getElementById('sailnote');
for (const k of [1, 5, 20, 60, 200]) { const o = document.createElement('option'); o.value = k; o.textContent = k === 1 ? `${OWN_KN} kn real time` : `${OWN_KN} kn × ${k}`; paceSel.appendChild(o); }
try { paceSel.value = localStorage.getItem(PACE_KEY) || '60'; } catch (_) { paceSel.value = '60'; }
if (!paceSel.value) paceSel.value = '60';
paceSel.addEventListener('change', () => { try { localStorage.setItem(PACE_KEY, paceSel.value); } catch (_) {} });
// her time on passage (minutes) at s along the route; each day after an overnight stop starts again at the hour
// she first left (v936)
const passageMin = s => (s - (own.nights.filter(c => s >= c - 1).pop() ?? 0)) / (OWN_KN * NMm) * 60;
function linkClock() {
  if (boatClock || !clockBtn || EMPTY) return;
  const depart = clockMin() - passageMin(own.S);
  simClock.light = true;
  boatClock = () => depart + passageMin(own.S);
  syncClock();
}
function setOwnRoute(r, pts) {
  if (boatClock) setClock(clockMin(), 1, false);   // a new route: the clock lets go of her, at the time it was
  own.r = r; own.playing = false; own.S = 0; sailBtn.textContent = '▶ Sail it';
  sailRow.hidden = !r || EMPTY; sailNote.hidden = !r || EMPTY; followBtn.hidden = !r || EMPTY; own.boat.group.visible = !!r && !EMPTY;
  if (!r) return;
  own.pts = pts.map(p => [wx(p.lon), wz(p.lat)]);
  own.cum = [0]; for (let i = 1; i < own.pts.length; i++) own.cum.push(own.cum[i - 1] + Math.hypot(own.pts[i][0] - own.pts[i - 1][0], own.pts[i][1] - own.pts[i - 1][1]));
  own.total = own.cum[own.cum.length - 1];
  own.nights = pts.map((p, i) => p.overnight && i < pts.length - 1 ? own.cum[i] : null).filter(v => v != null);   // where each day ends (v876)
  placeOwn(0);
}
function ownPosAt(s) {
  s = clamp(s, 0, own.total);
  let i = 1; while (i < own.cum.length - 1 && own.cum[i] < s) i++;
  const t = (s - own.cum[i - 1]) / ((own.cum[i] - own.cum[i - 1]) || 1), a = own.pts[i - 1], b = own.pts[i];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function placeOwn(dt) {
  const [x, z] = ownPosAt(own.S), s2 = Math.min(own.S, own.total - 300);
  const a = ownPosAt(s2 - 60), b = ownPosAt(s2 + 300), want = (Math.atan2(b[0] - a[0], -(b[1] - a[1])) / DEG + 360) % 360;
  own.h = dt ? (own.h + clamp((((want - own.h) + 540) % 360) - 180, -90 * dt, 90 * dt) + 360) % 360 : want;
  own.x = x; own.z = z;
}
sailBtn.addEventListener('click', () => {
  if (!own.r || own.vj) return;
  if (own.S >= own.total) own.S = 0;
  own.playing = !own.playing; sailBtn.textContent = own.playing ? '❚❚ Pause' : '▶ Sail it';
  if (own.playing) {
    if (env.W.heel === 0) applyConditions({ wind: 'breezy' });   // she can't sail in a calm
    linkClock();
    markCurrent(null); follow = own; document.getElementById('sailboat').classList.remove('on');
    // high enough to see her among the islands and coastline around her (v876; was 450 m)
    if (view.dist < 1500 || view.dist > 20000) flyTo({ x: own.x, z: own.z, dist: 6000, tilt: 50 * DEG, az: 0 }, 2500);
  }
});
// ⌖ Follow (v876): keep your boat centred, at whatever height and heading you've set; panning or
// dragging lets go, this picks her up again.
const followBtn = document.getElementById('followown');
function followOwn() {
  markCurrent(null); follow = own;
  if (view.dist > 20000) flyTo({ x: own.x, z: own.z, dist: 6000, tilt: 50 * DEG, az: view.az }, 2200);
}
followBtn.addEventListener('click', () => {
  if (!own.r) return;
  if (follow === own) { stopFollow(); return; }
  followOwn();
});
// Inside the chart (embed; v876, then v880 on request: "minimize the change in interface"), this
// view has no controls of its own: the chart's compass rose, zoom and pan drive it, and your boat
// is the chart's boat (own.ext, set by AudioChart through __bay3d.setBoat), so the chart's own
// Play (a Virtual Journey, or Animate) sails her and its ⊙ follows her. The panel stays hidden.
function updateOwn(dt) {
  const pace = Number(paceSel.value) || 60;
  let up, kn = OWN_KN;
  if (own.ext) {   // the chart's boat
    const e = own.ext;
    own.x = e.x; own.z = e.z;
    own.h = dt ? (own.h + clamp((((e.h - own.h) + 540) % 360) - 180, -90 * dt, 90 * dt) + 360) % 360 : e.h;
    up = env.W.heel > 0 && e.moving; kn = e.kn > 0 ? e.kn : OWN_KN;
  } else {
    if (!own.r) return;
    if (own.vj) own.S = own.vj.frac * own.total;
    else if (own.playing) {
      own.S += OWN_KN * NMm / 3600 * pace * dt;
      if (own.S >= own.total) { own.S = own.total; own.playing = false; sailBtn.textContent = '▶ Sail it'; }
    }
    placeOwn(own.playing || own.vj ? dt : 0);
    up = env.W.heel > 0 && own.S < own.total;
  }
  const p = own.trim(env.C.windFrom, own.h, env.W.tws ?? 8, up ? kn : 0, dt * Math.min(pace, 8));
  own.boat.trim(p, env.W.heel * DEG, up);
  own.boat.wake(0);   // (her wake is in the water: updateWakes)
  own.wakeOn = own.ext ? !!own.ext.moving : !!(own.playing || own.vj) && own.S < own.total; own.wakeKn = kn;
  const cp = camera.position;
  { const d = Math.hypot(own.x - cp.x, cp.y, own.z - cp.z); own.boat.group.scale.setScalar(nest.on && (nest.v === own || d < 1500) ? 1 : boatScale(own.boat, d)); }
  own.boat.group.position.set(own.x, 0, own.z); own.boat.group.rotation.y = -own.h * DEG;
  own.boat.group.visible = !aboveFog && !EMPTY;
  followBtn.classList.toggle('on', follow === own);
  const day = own.nights.length ? `Day ${1 + own.nights.filter(c => own.S >= c - 1).length} of ${own.nights.length + 1} · ` : '';
  if (!own.ext && lblTick % 6 === 0) sailNote.textContent = (own.vj ? 'Following your Virtual Journey · ' : '') + day + `${(own.S / NMm).toFixed(1)} / ${(own.total / NMm).toFixed(1)} nm` + (up ? ` · ${p.name}` : env.W.heel === 0 ? ' · calm' : ' · arrived');
}
// an overnight stop on a Virtual Journey (v887): sunset, night, dawn and day again over its few seconds
let night = null, nightSeen = 0;
function updateNight() {
  if (!night) return;
  const u = (Date.now() - night.start) / night.dur;
  if (u >= 1) { night = null; env.blendHour = null; applyConditions({ time: 'day' }); return; }
  const L = cycleLook(night.from, u); env.blendT = L.T; env.blendHour = L.hour; applyConditions({ time: L.time }); env.blendT = null;   // (blendHour stays set: the moon follows the cycle, not the night clock)
}
try {   // a Virtual Journey of this route running in AudioChart
  const ch = new BroadcastChannel('audiochart-vj');
  ch.onmessage = e => {
    const m = e.data || {};
    if ('rate' in m) env.setMoonRate(m.rate);   // the journey's time rate drives the moon (v916)
    if (m.cycle && m.cycle.start !== nightSeen) { nightSeen = m.cycle.start; night = { ...m.cycle, from: env.C.time }; }   // an overnight stop (v887)
    if (own.ext) return;   // inside the chart, the chart's boat already is the journey
    if (!own.r || (m.routeId !== own.r.id && 'sample:' + m.routeId !== own.r.id && m.routeId !== own.r.name)) return;
    if (m.running && !own.vj && env.W.heel === 0) applyConditions({ wind: 'breezy' });   // a journey's begun: she can't sail in a calm
    own.vj = m.running ? { frac: clamp(m.frac, 0, 1) } : null;
    if (own.vj) { own.S = own.vj.frac * own.total; linkClock(); }
    if (!m.running && m.frac >= 0.999) own.S = own.total;
    sailBtn.disabled = !!own.vj;
    if (own.vj && !follow && !drag) follow = own;
  };
  ch.postMessage({ hello: true });
} catch (_) {}

wpSel.addEventListener('change', () => { showRoute(wpSel.value, true); foldPanel(true); });
{
  let start = params.get('route') || ''; try { if (!start) start = localStorage.getItem(WPR_KEY) || ''; } catch (_) {}
  if (start && !routeChoices.some(c => c.id === start)) start = routeChoices.find(c => c.id === 'sample:' + start)?.id || '';
  routeFlew = !!start && !!params.get('route') && !params.get('lat');
  showRoute(start, routeFlew);
  // from the helm view's Bird's-eye button (v875): your boat where she was, still sailing if she was
  if (own.r && params.get('at')) {
    own.S = clamp(Number(params.get('at')) || 0, 0, 1) * own.total; placeOwn(0); followOwnAtStart = true;
    if ([...paceSel.options].some(o => o.value === params.get('pace'))) paceSel.value = params.get('pace');
    if (params.get('play') === '1') { own.playing = true; sailBtn.textContent = '❚❚ Pause'; linkClock(); }
  }
}

// double-click your boat (v896, requested): AudioChart's boat menu (Free sail, Autoroute, …)
{
  let hook = null; try { if (window.parent !== window) hook = window.parent.__audioChartViews; } catch (_) {}
  if (hook?.boatMenu) {
    const pv = new THREE.Vector3();
    // on the page, not the canvas: a press captures the pointer to the scene's container, so the
    // dblclick and pointerup land there (v898); controls are left alone
    const onScene = e => !e.target.closest?.('button, input, select, textarea, a, label, .panel, #wxpanel');
    addEventListener('pointerdown', () => hook.hideBoatMenu());
    const tryMenu = (x, y) => {
      if (!own.boat.group.visible) return false;
      const r = renderer.domElement.getBoundingClientRect();
      pv.set(own.x, 6 * own.boat.group.scale.x, own.z).project(camera);
      const sx = r.left + (pv.x + 1) / 2 * r.width, sy = r.top + (1 - pv.y) / 2 * r.height;
      if (!(pv.z < 1 && Math.hypot(x - sx, y - sy) < 45)) return false;
      hook.boatMenu(window, x, y); return true;
    };
    addEventListener('dblclick', e => { if (onScene(e) && tryMenu(e.clientX, e.clientY)) e.stopImmediatePropagation(); });
    // a phone's double-tap (v897): two quick touch taps close together; browsers don't reliably
    // turn those into dblclick (iOS never does here), the same reason the chart detects its own
    let downX = 0, downY = 0, lastUp = 0, lastX = 0, lastY = 0;
    addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; });
    addEventListener('pointerup', e => {
      if (e.pointerType !== 'touch' || !onScene(e)) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) { lastUp = 0; return; }   // a drag, not a tap
      const now = Date.now();
      if (now - lastUp < 400 && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 30) { lastUp = 0; tryMenu(e.clientX, e.clientY); }
      else { lastUp = now; lastX = e.clientX; lastY = e.clientY; }
    });
  }
}

// "⛵ Free sail" (v894): start Free Sailing from here, at the chart's boat and heading, without going
// back to the chart for the boat's menu; shown only inside AudioChart, while nothing is sailing
{
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'tofree'; b.className = 'wxbtn'; b.hidden = true;
  b.textContent = '⛵ Free sail'; b.title = 'Sail from your boat on a course and speed you set (Free Sailing)';
  document.getElementById('tohelm').before(b);
  const fs = () => { try { return window.parent !== window ? window.parent.__audioChartFreeSail : null; } catch (_) { return null; } };
  const sync = () => { const f = fs(); b.hidden = !(f && document.body.classList.contains('embed') && !f.active() && !f.busy()); };
  sync(); setInterval(sync, 1000);
  b.addEventListener('click', () => { fs()?.start(); sync(); });
}

// to another 3D view: inside AudioChart the chart loads it behind this one and fades it in (v899)
const goView = url => { try { if (window.parent !== window && window.parent.__audioChartViews?.go?.(window, url)) return; } catch (_) {} location.href = url; };
// "◀ 3D helm": back to the helm view of this route, from where your boat is now (v875). Opened from
// the chart, the same button is "🚁 Drone" (v882, requested: Drone from Bird's-eye and back): the
// helm view's Drone, at your boat's place on the route shown; its Bird's-eye button comes back here.
{
  const b = document.getElementById('tohelm'), fromHelm = params.get('from') === 'helm';
  if (!fromHelm) { b.textContent = '🚁 Drone'; b.title = 'The 3D view from just above your boat, on this route'; }
  // the helm view sails a route, so this needs one (a saved route or a sample, not an unsaved edit)
  // with no route (Free Sailing, v891) it opens the helm view's free mode at the chart's boat
  const freeBoat = () => !own.r && own.ext;
  // the same View choices as the helm view's row (v895, requested: pass between all the views):
  // Chart (inside AudioChart), Helm, 20 ft, 60 ft, Drone, and this one, Bird's-eye. The old single
  // button stays as the click target the others go through.
  b.hidden = true;
  const views = document.createElement('span'); views.id = 'views'; views.setAttribute('role', 'group'); views.setAttribute('aria-label', 'View');
  b.before(views);
  let hook = null; try { if (window.parent !== window) hook = window.parent.__audioChartViews; } catch (_) {}
  const mk = (label, title, fn) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'wxbtn'; x.textContent = label; x.title = title; x.addEventListener('click', fn); views.appendChild(x); return x; };
  if (hook && !ARMCHAIR) mk('🗺 Chart', 'Back to the chart', () => hook.chart());
  let goEye = 100;
  const helmBtns = [['Helm', 'Deck level, at the tiller', 6.5], ['20 ft', 'From 20 ft up', 20], ['60 ft', 'From 60 ft up', 60], ['🚁 Drone', 'From just above and astern of your boat', 100]]
    .map(([l, t, ft]) => { const x = mk(l, t, () => { goEye = ft; b.click(); }); x.dataset.eye = ft; return x; });
  const here = mk("Bird's-eye", 'This view: the whole bay from the air', () => {}); here.classList.add('on'); here.setAttribute('aria-current', 'true');
  const sync = () => {
    const can = fromHelm || (document.body.classList.contains('embed') && ((own.r && own.r.id !== 'editing') || freeBoat()));
    for (const x of helmBtns) x.hidden = !can;
    views.hidden = !hook && !can;
  };
  sync(); setInterval(sync, 1000);
  // how far along the route your boat is: the route's own progress, or the chart's boat projected onto it
  const along = () => {
    if (!own.ext) return own.S;
    let best = Infinity, S = 0;
    for (let i = 1; i < own.pts.length; i++) {
      const [ax, az] = own.pts[i - 1], [bx, bz] = own.pts[i], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const t = clamp(((own.x - ax) * dx + (own.z - az) * dz) / L2, 0, 1), d = Math.hypot(ax + dx * t - own.x, az + dz * t - own.z);
      if (d < best) { best = d; S = own.cum[i - 1] + t * (own.cum[i] - own.cum[i - 1]); }
    }
    return S;
  };
  b.addEventListener('click', () => {
    const q = new URLSearchParams(), id = own.r?.id || params.get('route') || '';
    if (freeBoat() || (!own.r && params.get('free'))) {
      const bx = own.ext ? own.x : view.x, bz = own.ext ? own.z : view.z;   // the chart's boat, else where you're looking
      q.set('free', '1'); q.set('lat', latOf(bz).toFixed(5)); q.set('lon', lonOf(bx).toFixed(5));
      q.set('hdg', String(Math.round(own.ext?.h ?? own.h ?? 0))); q.set('kn', String(own.ext?.kn ?? 0)); q.set('eye', String(goEye));
      if (params.get('embed')) q.set('embed', '1');
      try { if (window.frameElement?.closest('#bay3d-wrap')) q.set('inchart', '1'); } catch (_) {}
      goView('./helm3d.html?' + q); return;
    }
    if (id.startsWith('sample:')) q.set('sample', id.slice(7));
    else if (routeChoices.some(c => c.id === id)) q.set('route', id);
    else q.set('sample', id);
    if (own.r) q.set('start', (along() / NMm).toFixed(3));
    q.set('pace', paceSel.value); if (own.playing) q.set('play', '1');
    q.set('eye', String(goEye));   // the View button pressed (Drone for the old single button)
    if (params.get('embed')) q.set('embed', '1');
    // inside the chart (#bay3d-wrap) the chart's toolbar sits over the top-left, so the helm view's
    // View row moves down a little there
    try { if (window.frameElement?.closest('#bay3d-wrap')) q.set('inchart', '1'); } catch (_) {}
    goView('./helm3d.html?' + q);
  });
}

// ── Labels: towns (click to fly there) from up high; place names and buoy numbers lower down ──
const labelsEl = document.getElementById('labels'), pool = [];
const lakes = (REG.lakes || []).map(l => ({ ...l, x: wx(l.lon), z: wz(l.lat), y: Math.max(0, heightAt(l.lon, l.lat)) + 6, click: null }));   // (v1087: named on the map, a tap flies there; its click set with the panel's list)
let myMarks = [];   // (My places' labels, 📍 and the name you gave it, and one being placed: v1071, below)
const places = placesGJ.features.filter(f => f.geometry?.type === 'Point' && inBay(f.geometry.coordinates) && ['LNDARE', 'LNDRGN', 'BUAARE'].includes(f.properties.objtype))
  .map(f => ({ n: f.properties.name, x: wx(f.geometry.coordinates[0]), z: wz(f.geometry.coordinates[1]), lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }))
  .filter(p => p.n && !/^(Pier [A-Z]|Pylon\b)/.test(p.n));   // (not a bridge's piers, charted as land: v1020)
// The lakes as water (v1097, reported: "It was really hard to see Echo Lake"): the photo's dark water read as forest
// from the air. USGS's elevation has each lake flat at one height (Echo Lake 25.35 m), so the cells at that height,
// filled out from the lake's point, are its shape; a surface 0.3 m over them in the sea's own water material (the
// sea's reflection, ripples and sun; no second reflection pass), hidden while the sea draws its reflection.
const lakeWater = [];
if (!EMPTY) {
  const mirror = water.onBeforeRender;
  water.onBeforeRender = (...a) => { for (const m of lakeWater) m.visible = false; mirror(...a); for (const m of lakeWater) m.visible = true; };
  for (const l of lakes) readDem(l.lon - 0.04, l.lat - 0.06, l.lon + 0.04, l.lat + 0.06, 0).then(g => {
    const i0 = Math.floor((g.north - l.lat) / g.dy) * g.w + Math.floor((l.lon - g.west) / g.dx), e0 = g.elev[i0];
    if (!(e0 > 0.4)) return;
    const in_ = new Uint8Array(g.w * g.h), st = [i0]; in_[i0] = 1;
    while (st.length) {
      const i = st.pop(), c = i % g.w, r = (i - c) / g.w;
      for (const k of [c > 0 ? i - 1 : -1, c < g.w - 1 ? i + 1 : -1, r > 0 ? i - g.w : -1, r < g.h - 1 ? i + g.w : -1])
        if (k >= 0 && !in_[k] && Math.abs(g.elev[k] - e0) < 0.02) { in_[k] = 1; st.push(k); }
    }
    // two cells on under the rising shore, so the ground cuts the water's edge (smooth) rather than the cells (steps)
    for (let pass = 0; pass < 2; pass++) {
      const add = [];
      for (let i = 0; i < in_.length; i++) {
        if (in_[i] || !(g.elev[i] >= e0 - 0.5)) continue;
        const c = i % g.w;
        if ((c > 0 && in_[i - 1]) || (c < g.w - 1 && in_[i + 1]) || in_[i - g.w] || in_[i + g.w]) add.push(i);
      }
      for (const i of add) in_[i] = 1;
    }
    const pos = [], y = e0 + 0.3;
    for (let r = 0; r < g.h; r++) for (let c = 0; c < g.w; c++) {
      if (!in_[r * g.w + c]) continue;
      let c2 = c; while (c2 + 1 < g.w && in_[r * g.w + c2 + 1]) c2++;   // (a row's run of lake, one strip)
      const x0 = wx(g.west + c * g.dx), x1 = wx(g.west + (c2 + 1) * g.dx), z0 = wz(g.north - r * g.dy), z1 = wz(g.north - (r + 1) * g.dy);
      pos.push(x0, y, z0, x0, y, z1, x1, y, z0, x1, y, z0, x0, y, z1, x1, y, z1);
      c = c2;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const m = new THREE.Mesh(geo, water.material); m.name = l.name; lakeWater.push(m); scene.add(m);
  }).catch(err => console.warn('[bay3d] lake', l.name, err));
}
for (const l of (landGJ.landmarks || []).filter(l => inBay([l.lon, l.lat]))) places.push({ n: l.name, x: wx(l.lon), z: wz(l.lat), lon: l.lon, lat: l.lat, elev: l.elev_m });   // summits
for (const p of places) p.y = Math.max(4, p.elev ?? heightAt(p.lon, p.lat));
for (const t of townList) t.y = Math.max(10, heightAt(t.lon, t.lat)) + 20;
let lblTick = 0, cand = [];
// dragging a label (v1072, requested: "make the places I label draggable"): a label with a drag (My places) follows
// the pointer once it's moved 5 px, its element out of the pool meanwhile (so no other name takes it over); a press
// that doesn't move is still a click
function dragLabel(el, e) {
  const d = el._drag; if (!d || e.button > 0) return;
  e.stopPropagation();
  const x0 = e.clientX, y0 = e.clientY; let on = false;
  try { el.setPointerCapture(e.pointerId); } catch (_) {}
  const mv = ev => {
    if (!on) {
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return;
      on = true; const i = pool.indexOf(el); if (i >= 0) pool.splice(i, 1);
      el.classList.add('dragging'); d.start(el);
    }
    d.move(ev.clientX, ev.clientY);
  };
  const up = () => {
    el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
    if (!on) return;
    el.classList.remove('dragging'); pool.push(el); el._noClick = true; setTimeout(() => { el._noClick = false; }, 0);   // (no fly-there for the click that ends a drag)
    d.end();
  };
  el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
const v3 = new THREE.Vector3();
function updateLabels() {
  if (lblTick++ % 6 === 0) {
    cand = [];
    for (const t of townList) {
      const d = Math.hypot(t.x - view.x, t.z - view.z);
      if ((view.dist > 2500 || d > 3500) && d < Math.max(view.dist * 2.5, 4000)) cand.push({ text: t.short, x: t.x, y: t.y, z: t.z, cls: 'town', pri: t.near ? 0.5 : 0, town: t });   // (a `near` district's name gives way to the helicopters')
    }
    for (const m of myMarks) {   // My places (v1071): from farther off than the chart's names, and a tap flies there
      const d = Math.hypot(m.x - view.x, m.z - view.z);
      if (d < Math.max(view.dist * 3, 6000) || m.el) cand.push({ text: m.text, x: m.x, y: m.y, z: m.z, cls: 'wpt tap', pri: 0.2 + d / 1e6, click: m.click, drag: m.drag, el: m.el, rename: m.rename });
    }
    if (view.dist < 2500) for (const t of townList) for (const l of t.lmLbl || []) {   // a town's landmarks: the library, the amphitheatre, the falls (v1260)
      const d = Math.hypot(l.x - view.x, l.z - view.z);
      const Lb = LIBRARIES.find(L => L.name === l.text && !L.key);   // (v1301, asked: double-click a library's name on the map to go in)
      if (d < 1500) cand.push({ text: l.text, x: l.x, y: l.y, z: l.z, cls: Lb ? 'tap' : '', pri: 0.55 + d / 1e5, dbl: Lb ? (l.go ||= () => teleportInside(Lb)) : null });   // (one function per name, kept: the two clicks are counted on it)
    }
    for (const l of lakes) {   // lakes and ponds (v1087)
      const d = Math.hypot(l.x - view.x, l.z - view.z);
      if (d < Math.max(view.dist * 2.5, 6000)) cand.push({ text: l.name, x: l.x, y: l.y, z: l.z, cls: 'lake tap', pri: 0.3 + d / 1e6, click: l.click });
    }
    if (!eye && view.dist < 40000) for (const b of birds) if (b.F.shown && Math.hypot(b.F.x - view.x, b.F.z - view.z) < Math.max(view.dist * 2.5, 4000)) cand.push({ text: b.label, x: b.F.x, y: b.F.y + (b.pigeon ? 0.35 : b.drone ? 0.7 : 3) * b.group.scale.x, z: b.F.z, cls: 'wpt tap', pri: 0.05, click: () => rideBird(b, false) });
    for (const l of [...(moored?.labels || []), ...(eyeWheel?.labels || []), ...(landmarks?.labels || []), ...(parkBridges?.labels || [])]) {   // the moored ships' names, close in (v1321), and the London Eye's (v1331)
      const d = Math.hypot(l.x - view.x, l.z - view.z);
      if (d < 3000 && view.dist < l.far) cand.push({ text: l.text, x: l.x, y: l.y, z: l.z, cls: '', pri: 0.46 + d / 1e6 });
    }
    for (const l of bridges?.labels || []) {   // bridge names (v1020)
      const d = Math.hypot(l.x - view.x, l.z - view.z);
      if (d < Math.max(view.dist * 2, 5000)) cand.push({ text: l.text, x: l.x, y: l.y, z: l.z, cls: '', pri: 0.45 + d / 1e6 });
    }
    if (view.dist < 30000) {
      const R = view.dist * 1.3;
      const near = places.map(p => ({ p, d: Math.hypot(p.x - view.x, p.z - view.z) })).filter(o => o.d < R && !o.p.elev).sort((a, b) => a.d - b.d).slice(0, 60);
      for (const { p, d } of near) cand.push({ text: p.n, x: p.x, y: p.y + 6, z: p.z, cls: '', pri: 1 + d / R });
      for (const p of places) {   // summits: from farther off, ahead of nearer names
        if (!p.elev) continue;
        const d = Math.hypot(p.x - view.x, p.z - view.z), RS = Math.max(R, 9000);
        if (d < RS) cand.push({ text: p.n, x: p.x, y: p.y + 6, z: p.z, cls: '', pri: 0.5 + d / RS });
      }
    }
    if (view.dist < 3000) {
      for (const sset of buoySets) for (const b of sset.list) {
        const d = Math.hypot(b.x - view.x, b.z - view.z);
        if (b.num && d < 2200) cand.push({ text: `"${b.num}"`, x: b.x, y: 6, z: b.z, cls: 'buoy', pri: 3 + d / 2200 });
      }
    }
    for (const v of traffic) {   // ferries and cruise ships
      if (!v.on || view.dist > 40000 || (nest.on && nest.v === v)) continue;
      const d = Math.hypot(v.x - view.x, v.z - view.z);
      if (d < Math.max(view.dist * 2, 4000)) cand.push({ text: v.label, x: v.x, y: (v.kind === 'cruise' ? 55 : 14) * v.group.scale.x, z: v.z, cls: 'wpt', pri: (v.kind === 'cruise' ? 0.6 : 0.9) + d / 1e6 });
    }
    for (const v of live) {   // live AIS vessels (v986): only the one the pointer is over (v1035)
      if (v !== hoverV || !v.on || (nest.on && nest.v === v)) continue;
      const d = Math.hypot(v.x - view.x, v.z - view.z);
      cand.push({ text: `${aisName(v.A)}${v.ashore ? ' · ashore' : ''}`, x: v.x, y: v.ashore ? Math.max(0, heightAt(v.A.lon, v.A.lat)) + 8 : (v.L > 100 ? 45 : v.L > 25 ? 14 : 8) * v.group.scale.x, z: v.z, cls: 'wpt', pri: -1 });   // (first: the names it overlaps give way)
    }
    if (bowdoin && nest.v !== bowdoin && view.dist < 30000) { const d = Math.hypot(bowdoin.x - view.x, bowdoin.z - view.z); if (d < Math.max(view.dist * 2, 3000)) cand.push({ text: 'Bowdoin', x: bowdoin.x, y: 24 * bowdoin.boat.group.scale.x, z: bowdoin.z, cls: 'wpt', pri: 0.7 }); }
    // (v907: no "⛵ You" label over your boat any more — requested: "get rid of the box that follows the boat")
    if (view.dist < 40000) for (const p of [...wps, ...pins]) {   // route waypoints and search pins
      const d = Math.hypot(p.g.position.x - view.x, p.g.position.z - view.z);
      if (d < Math.max(view.dist * 2, 3000)) cand.push({ text: p.label, x: p.g.position.x, y: 4.6 * p.g.scale.x, z: p.g.position.z, cls: 'wpt', pri: 0.8 + d / Math.max(view.dist * 2, 3000) });
    }
    if (buoyF && view.dist < 90000) { const d = Math.hypot(buoyF.x - view.x, buoyF.z - view.z); if (d < Math.max(view.dist * 2, 4000)) cand.push({ text: buoyLabel(), x: buoyF.x, y: 6 * buoyF.g.scale.x, z: buoyF.z, cls: 'wpt tap', pri: 0.75 + d / 1e6, click: () => showCard(buoyF) }); }   // Buoy F (v1013)
    if (gauge && view.dist < 90000) { const d = Math.hypot(gauge.x - view.x, gauge.z - view.z); if (d < Math.max(view.dist * 2, 4000)) cand.push({ text: gaugeLabel(), x: gauge.x, y: gauge.g.position.y + 7 * gauge.g.scale.x, z: gauge.z, cls: 'wpt tap', pri: 0.75 + d / 1e6, click: () => showCard(gauge) }); }   // the tide gauge (v1014)
    if (rockXZ && view.dist < 90000) { const d = Math.hypot(rockXZ.x - view.x, rockXZ.z - view.z); if (d < Math.max(view.dist * 2, 4000)) cand.push({ text: rockLabel(), x: rockXZ.x, y: Math.max(heightAt(ROCK.wind.lon, ROCK.wind.lat), 0) + Math.max(15, view.dist * 0.01), z: rockXZ.z, cls: 'wpt', pri: 0.76 + d / 1e6 }); }   // Matinicus Rock (v1016)
    { const c = curNear(); if (c) cand.push({ text: c.text, x: c.x, y: Math.max(2, view.dist * 0.0012) + 2, z: c.z, cls: 'wpt', pri: 0.85 }); }   // the forecast current here (v1015)
    if (vecTip) cand.push({ text: vecTip.text, x: vecTip.x, y: 4, z: vecTip.z, cls: 'wpt', pri: 0.4 });   // her vector's tip (v1008)
    for (const o of fixList) cand.push({ text: `${o.m.n} · ${fixBrg(o)}, ${fixRange(o.d)}`, x: o.m.x, y: Math.max(6, heightAt(o.m.lon, o.m.lat) + 6), z: o.m.z, cls: 'wpt', pri: 0.5 });   // her marks (v1000)
    if (aboveFog) { const top = FOG_TOP[env.C.vis]; cand = cand.filter(c => c.cls === 'town' || c.y - 6 > top); }   // names under the fog bank don't show
    cand.sort((a, b) => a.pri - b.pri);
  }
  const W = sceneEl.clientWidth, H = sceneEl.clientHeight, placed = [];
  let n = 0;
  for (const c of cand) {
    if (n >= (view.dist > 15000 ? 16 : 34) && !c.el) continue;   // (v1166: fewer names from far off)
    if (view.dist > 12000 && c.cls === '' && c.pri >= 1 && !c.el) continue;   // (and from far off, the bay's own small names left out: its towns, bridges and waters stay)
    const p = v3.set(c.x, c.y, c.z).project(camera);
    if (p.z > 1 || Math.abs(p.x) > 1.02 || p.y > 0.98 || p.y < -1) continue;
    const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H, w = c.text.length * (c.cls === 'town' ? 8.5 : 7) + 8;
    if (c.el) { c.el.textContent = c.text; c.el.style.left = x + 'px'; c.el.style.top = y + 'px'; c.el.hidden = false; placed.push([x, y, w]); continue; }   // (the one being dragged: its own element)
    if (placed.some(r => Math.abs(r[0] - x) < (r[2] + w) / 2 + 6 && Math.abs(r[1] - y) < (c.cls === 'town' ? 24 : 18))) continue;   // (v1166: a little more room round each, a town's backdrop taller)
    placed.push([x, y, w]);
    let el = pool[n];
    if (!el) {
      el = document.createElement('div'); labelsEl.appendChild(el); pool[n] = el;
      el.addEventListener('click', () => {
        if (el._noClick) return;
        if (el._dbl) { const t = performance.now(); if (t - (el._lastC || 0) < 450) { el._lastC = 0; el._dbl(); } else el._lastC = t; return; }   // (two clicks or taps: a library's name, in you go, v1301)
        if (el._rename) { const go = el._click; clearTimeout(el._clickT); el._clickT = setTimeout(() => go?.(), 280); return; }   // (a moment, in case it's a double-click)
        el._town ? goTown(el._town) : el._click?.();
      });
      el.addEventListener('dblclick', e => { if (!el._rename) return; clearTimeout(el._clickT); e.preventDefault(); el._rename(); });   // (My places: rename it, v1076)
      el.addEventListener('pointerdown', e => dragLabel(el, e));
    }
    el.className = 'lbl ' + c.cls + (c.drag ? ' drag' : ''); el.textContent = c.text; el.style.left = x + 'px'; el.style.top = y + 'px'; el.hidden = false; el._town = c.town || null; el._click = c.click || null; el._drag = c.drag || null; el._rename = c.rename || null; if (el._dbl !== (c.dbl || null)) el._lastC = 0; el._dbl = c.dbl || null;
    n++;
  }
  for (let i = n; i < pool.length; i++) pool[i].hidden = true;
}

// ── Where the live vessels are (v1006, requested: "it's hard to tell from birdseye view when zoomed out which
// vessels are being tracked. Maybe we should flash them, or flash them on command?") ── Zoomed out, where a ship is
// a speck and her name may be crowded off, each live vessel has a small green ring (brass for the one followed),
// tap it for her card. ✨ Find, or F, flashes them all for a few seconds, from any height, and so does the first
// sight of the feed's vessels.
const marksEl = document.getElementById('livemarks'), markPool = [], findBtn = document.getElementById('findbtn');
let flashUntil = 0, flashedOnce = false;
const RING_NEAR = 2500;   // metres from the eye
// (v1034, requested: "try it without the green and blue circles, but still seeing the boats at all zoom levels"):
// each live vessel a dot at every height, no rings; true brings the rings back for zoomed-out views
const LIVE_RINGS = false;
// (v1166) the flash Live gives of itself when it first comes on marks the ships only (it's to show where they are);
// ✨ Find, F, rings the planes and trains too: 600 red rings were over New York's opening shot
let flashMovers = false;
function flashLive(ms = 6000, movers = true) { flashUntil = performance.now() + ms; flashMovers = movers; }
// ── You are here (v1206, asked: "place a blinking cursor or dot, at my current location, when I am in a region"):
// the browser's own fix, a blinking blue dot over the ground where you stand, drawn only while you're inside this
// region's box; a tap on it flies the view there. Nothing shown (and nothing said) without a fix or outside the box.
const meDot = (() => {
  // (v1210, asked: "The blue dot that shows my location should be a vertical pillar, in 3d view. When you click on it, your
  // perspective should be brought down to ground level") a blinking blue pillar standing where you are, its height kept
  // in proportion to the view so it shows from far off, a faint copy of it seen through the buildings in front; a tap on
  // it puts you at street level on the spot, looking the way the view was: drag to look round, ◀ Back up (or Esc)
  let fix = null;
  const inRegion = (lon, lat) => lon >= OVERVIEW[0] && lon <= OVERVIEW[2] && lat >= OVERVIEW[1] && lat <= OVERVIEW[3];
  const set = (lon, lat, accuracy) => { fix = inRegion(lon, lat) ? { lon, lat, x: wx(lon), z: wz(lat), accuracy } : null; };
  if (!EMPTY && navigator.geolocation) navigator.geolocation.watchPosition(
    pos => set(pos.coords.longitude, pos.coords.latitude, pos.coords.accuracy), () => { fix = null; }, { enableHighAccuracy: true, maximumAge: 15000 });
  const geo = new THREE.CylinderGeometry(1, 1, 1, 20, 1, false); geo.translate(0, 0.5, 0);
  const solid = new THREE.MeshBasicMaterial({ color: 0x3d9bff, transparent: true, opacity: 0.9, depthWrite: false });
  const ghost = new THREE.MeshBasicMaterial({ color: 0x6fb3ff, transparent: true, opacity: 0.3, depthTest: false, depthWrite: false });
  const pillar = new THREE.Group(), body = new THREE.Mesh(geo, solid), thru = new THREE.Mesh(geo, ghost);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false }));
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2b8cff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
  thru.renderOrder = 998; body.renderOrder = 999; cap.renderOrder = 999; ring.renderOrder = 999;
  pillar.add(body, thru, cap, ring); pillar.visible = false; pillar.frustumCulled = false; scene.add(pillar);
  const A = new THREE.Vector3(), B = new THREE.Vector3();
  let H = 0, R = 0, base = 0;
  function goGround(at = fix) {   // (at: where to stand, { lon, lat, x, z }; your own fix unless 🗺 Map's Walk/Drone here)
    if (!at || ground) return;
    if (nest.on) leaveRide(); if (follow) stopFollow(); fly?.pause(); anim = null;
    ground = { prev: { x: view.x, z: view.z, dist: view.dist, az: view.az, tilt: view.tilt }, drag: null, mode: 'walk', speed: { walk: 0, drone: 3, fly: 2 }, droneH: 30, flyH: 30, flyY: null, v: null, inRegion, turnTo: null, pending: null, route: null, endRoute, drone: droneMesh, sync: syncGbar };
    const az0 = ((view.az / DEG) % 360 + 360) % 360, st = nearestStreet(at.x, at.z, at.exact ? 8 : 400, az0);   // (v1211: down on the nearest named street; v1261: dropped, just where you put it)
    eye = st ? { lon: lonOf(st.x), lat: latOf(st.z), az: st.az, pitch: 4, h: 1.7, fov: 62 } : { lon: at.lon, lat: at.lat, az: az0, pitch: 4, h: 1.7, fov: 62 };
    ground.street = st?.n || null;
    document.getElementById('labels').style.visibility = 'hidden'; document.body.classList.add('atground');
    gbar.hidden = false; syncGbar();
  }
  function upAgain() {
    if (!ground) return;
    eyeWheel?.board(null); if (birdOn()) { bird.hover(false); bird.look = bird.farTo = bird.far0 = null; bird.seat(false); document.body.classList.remove('heliseat'); birdTour = null; birdSay?.stop?.(); highWay(null); } endRoute(); endPoem(); for (const I of INTERIORS) { I.inside.visible = false; for (const m of I.panes || []) m.visible = true; } const prev = ground.prev; ground = null; eye = null; gbar.hidden = true; rideFold(false); walkKeys.clear(); droneMesh.visible = false;
    document.getElementById('labels').style.visibility = ''; document.body.classList.remove('atground');
    camera.fov = 50; camera.near = 1; camera.updateProjectionMatrix();
    Object.assign(view, prev); clampView(); placeCamera();
  }
  const gbar = document.createElement('div'); gbar.id = 'groundbar'; gbar.hidden = true;
  gbar.innerHTML = '<b id="groundtxt">At street level</b><button type="button" class="hhold" hidden></button><span class="gmode"><button type="button" data-m="walk" title="On foot, at eye height">🚶 Walk</button><button type="button" data-m="drone" title="A drone over the street, the camera behind it">🚁 Drone</button><button type="button" data-m="fly" title="Fly a drone yourself, anywhere, over land or water, at any height">🕹 Fly</button></span><span class="gfly" hidden><button type="button" data-k="ArrowLeft" title="Turn left (←)">↶</button><button type="button" data-k="ArrowUp" title="Fly ahead (↑)">⬆</button><button type="button" data-k="ArrowDown" title="Back (↓)">⬇</button><button type="button" data-k="ArrowRight" title="Turn right (→)">↷</button><button type="button" data-k="Up" title="Higher (W)">▲ Up</button><button type="button" data-k="Down" title="Lower (S)">▼ Down</button><em id="gheight"></em></span>'
    + '<span class="gspd"><button type="button" data-d="-1" title="Slower (-)">−</button><em id="gspeed"></em><button type="button" data-d="1" title="Faster (+)">+</button></span><span id="ghelp"></span><button type="button" class="hup" hidden title="Straight up again, and on along its way">🛸 Take off</button><button type="button" class="hlook" hidden title="Turn her nose to it"></button><button type="button" class="hnext" hidden></button><button type="button" class="hview" hidden></button><button type="button" class="hshot" hidden></button><button type="button" class="hhigh" hidden></button><button type="button" class="hland" hidden title="Drop down and stand on the street">🚶 Land here</button><button type="button" class="hsave" hidden title="Save a picture of this view">📸 Save picture</button><button type="button" class="htalk" hidden></button><button type="button" class="htours" hidden title="Helicopter tours">🚁 Tours</button><button type="button" class="river" hidden></button><button type="button" class="flyout" hidden title="Out over the river by drone, from this capsule">🚁 Fly out</button><button type="button" class="door" hidden title="Walk in at its front door (or walk up its steps to it)"></button><button type="button" class="inside" title="Go straight inside a building you can walk into, by town (nearest first)">🏛 Inside…</button><button type="button" class="walkto" title="Type an address or a place, and walk there along the sidewalks">📍 Walk to…</button><button type="button" class="stop" hidden>■ Stop</button><button type="button" class="back">◀ Back up</button><button type="button" class="gfold"></button>';
  const foldGbar = on => { gbar.classList.toggle('small', on); const b = gbar.querySelector('.gfold'); b.textContent = on ? '▾' : '▴ Hide'; b.title = on ? 'Show the controls' : 'Fold these controls out of the way'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-expanded', String(!on)); try { localStorage.setItem('audiochart-bay3d-gbarsmall', on ? '1' : '0'); } catch (_) {} };   // (v1377)
  let gbarSmall = false; try { gbarSmall = localStorage.getItem('audiochart-bay3d-gbarsmall') === '1'; } catch (_) {} foldGbar(gbarSmall);
  gbar.querySelector('.gfold').addEventListener('click', e => { e.currentTarget.blur(); foldGbar(!gbar.classList.contains('small')); }); gbar.querySelector('#groundtxt').addEventListener('click', () => { if (gbar.classList.contains('small')) foldGbar(false); });
  gbar.querySelector('.back').addEventListener('click', upAgain);
  for (const b of gbar.querySelectorAll('.gmode button')) b.addEventListener('click', () => { if (!ground) return; if (b.dataset.m === 'walk' && ground.mode === 'fly' && !eye.inside) { const x = wx(eye.lon), z = wz(eye.lat); if (heightAt(eye.lon, eye.lat) <= 0.4 || inBuilding(x, z)) { if (nearestStreet(x, z, 400) || openGround(x, z)) { b.blur(); comeDown(x, z, true); return; } } else ground.drop = dropFrom(); } else if (b.dataset.m === 'walk' && ground.mode === 'drone') ground.drop = dropFrom(); const flew = ground.mode !== 'walk'; ground.mode = b.dataset.m; ground.turnTo = null; ground.pending = null; ground.out = ground.river = null; walkKeys.clear(); if (b.dataset.m === 'walk') { if (heightAt(eye.lon, eye.lat) <= 0.4 || inBuilding(wx(eye.lon), wz(eye.lat))) { ground.mode = 'fly'; say(heightAt(eye.lon, eye.lat) <= 0.4 ? 'That\'s water: fly over land to walk' : 'That\'s a roof: fly over the street to walk', innerWidth / 2 + 120, 120); } else { eye.pitch = 4; if (flew && ground.drop) parkDrone(); } } if (b.dataset.m === 'fly') { if (eye.inside) goOutside(); ground.flyY = null; ground.v = null; } syncGbar(); b.blur(); });
  for (const b of gbar.querySelectorAll('.gfly button')) {   // (held)
    const off = () => walkKeys.delete(b.dataset.k);
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); walkKeys.add(b.dataset.k); if (b.dataset.k === 'ArrowDown') walkKeys.tap = true; }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, off); b.addEventListener('contextmenu', e => e.preventDefault());
  }
  for (const b of gbar.querySelectorAll('.gspd button')) b.addEventListener('click', () => { setGroundSpeed(+b.dataset.d); b.blur(); });
  gbar.querySelector('.walkto').addEventListener('click', e => { e.currentTarget.blur(); openWalkTo(); });
  gbar.querySelector('.hhold').addEventListener('click', e => { e.currentTarget.blur(); hoverBird(); }); gbar.querySelector('.hlook').addEventListener('click', e => { e.currentTarget.blur(); lookBird(); });
  gbar.querySelector('.hnext').addEventListener('click', e => { e.currentTarget.blur(); if (birdOn() && bird.patrol?.jump) { bird.patrol.jump(); eye.az = bird.F.az; syncGbar(); } });
  gbar.querySelector('.hland').addEventListener('click', e => { e.currentTarget.blur(); if (birdOn()) { if (bird.land) landDrone(); else if (bird.show) walkBeside(); else comeDown(bird.F.x, bird.F.z); }; }); gbar.querySelector('.hhigh').addEventListener('click', e => { e.currentTarget.blur(); if (birdOn()) seatBird(false, false, !eye.heli.high); }); gbar.querySelector('.hshot').addEventListener('click', e => { e.currentTarget.blur(); if (birdOn()) seatBird(false, !eye.heli.shot); }); gbar.querySelector('.hsave').addEventListener('click', e => { e.currentTarget.blur(); takePhoto(); });
  gbar.querySelector('.hview').addEventListener('click', e => { e.currentTarget.blur(); if (birdOn()) seatBird(!eye.heli.seat); });
  gbar.querySelector('.htalk').addEventListener('click', e => { e.currentTarget.blur(); birdTalk = !birdTalk; try { localStorage.setItem('audiochart-bay3d-birdtalk', birdTalk ? '1' : '0'); } catch (_) {} if (!birdTalk) birdSay?.stop?.(); syncGbar(); });
  gbar.querySelector('.hup').addEventListener('click', e => { e.currentTarget.blur(); const b = downBird(); if (b) rideBird(b, false); });
  gbar.querySelector('.htours').addEventListener('click', e => openTours(e.currentTarget));
  gbar.querySelector('.river').addEventListener('click', e => { e.currentTarget.blur(); if (!ground) return; if (ground.river) { ground.river = null; ground.v = null; syncGbar(); } else followRiver(); });
  gbar.querySelector('.flyout').addEventListener('click', e => { e.currentTarget.blur(); if (eye?.pod) flyFromPod(eye.pod.i, eye.az, eye.pitch); });
  gbar.querySelector('.inside').addEventListener('click', e => openInsideMenu(e.currentTarget));
  gbar.querySelector('.door').addEventListener('click', e => { const b = e.currentTarget; b.blur(); if (eye?.pod) stepOff(); else if (eye?.inside) goOutside(); else if (b.door) goInside(b.door); });
  gbar.querySelector('.stop').addEventListener('click', e => { e.currentTarget.blur(); endRoute(); });
  // ── 📍 Walk to… (v1214, asked: "I should be able to put in address and 'walk there on the sidewalk'"): 🔍 Search's box
  // (search3d.js: the stations, the chart's places, OpenStreetMap's addresses), then the way there along the streets
  // (streetroute.js: the streets of every area between here and there, as a graph), moved over to the right-hand
  // sidewalk, and you're taken along it at the speed you've set, walking or by drone: a blue line on the pavement ahead,
  // the street signs as ever, and the distance left in the bar. An arrow key, ■ Stop or Esc gives you back the controls.
  let routeMod = null, routeG = null, routeKey = '', routeLine = null, walkNote = '';
  function openWalkTo() {
    import('./search3d.js').then(m => m.openSearch({ button: gbar.querySelector('.walkto'), box: OVERVIEW, places: () => [...HERE_IN().map(L => ({ ...L, name: libLabel(L), kind: `${L.kind || 'Library'}: its door` })), ...placesGJ.features.filter(f => f.geometry?.type === 'Point' && f.properties?.name && inBay(f.geometry.coordinates)).map(f => ({ name: f.properties.name, kind: 'Place', lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }))],
      go: r => walkTo(r), platformsUrl: REG.rail ? `./data/rail/${REG.rail}-platforms.json` : null })).catch(err => console.warn('[bay3d] walk to', err));
  }
  async function walkTo(r) {
    if (!ground || !eye || r.lon == null) return;
    endRoute(); walkNote = `Finding the way to ${r.name}…`; syncGbar();
    try {
      routeMod ??= await import('./streetroute.js');
      const sx = wx(eye.lon), sz = wz(eye.lat), tx = wx(r.lon), tz = wz(r.lat), M = 0.006;
      const w = Math.min(eye.lon, r.lon) - M, e = Math.max(eye.lon, r.lon) + M, s = Math.min(eye.lat, r.lat) - M, n = Math.max(eye.lat, r.lat) + M;
      const areas = townList.filter(t => t.bbox[2] > w && t.bbox[0] < e && t.bbox[3] > s && t.bbox[1] < n);
      const key = areas.map(t => t.file).sort().join('|');
      if (key !== routeKey || !routeG) {
        const datas = await Promise.all(areas.map(t => t.streetRaw ? t.streetRaw : getJSON(`./data/streets/${t.file}`).then(d => (t.streetRaw = d)).catch(() => null)));
        routeG = routeMod.buildGraph(datas.flatMap(d => d?.ways || []), wx, wz); routeKey = key;
      }
      if (!ground) return;
      const found = routeMod.route(routeG, sx, sz, tx, tz);
      if (!found) { walkNote = `No way there along the streets on this map (${r.name})`; syncGbar(); return; }
      const pts = routeMod.sidewalk(found.pts, inBuilding), cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
      const at = d => { let i = 1; while (i < pts.length - 1 && cum[i] < d) i++; const a = pts[i - 1], b = pts[i], u = cum[i] > cum[i - 1] ? (d - cum[i - 1]) / (cum[i] - cum[i - 1]) : 0; return { x: a.x + (b.x - a.x) * clamp(u, 0, 1), z: a.z + (b.z - a.z) * clamp(u, 0, 1) }; };
      walkKeys.clear(); ground.turnTo = null; ground.pending = null;
      ground.route = { pts, cum, len: cum[cum.length - 1], s: 0, at, name: r.name, arrived: false };
      routeLine = ribbon(pts); scene.add(routeLine);
      walkNote = ''; syncGbar();
    } catch (err) { console.warn('[bay3d] walk to', err); walkNote = 'Walking directions failed'; syncGbar(); }
  }
  // the way, as a blue band 1.2 m wide just over the pavement
  function ribbon(pts) {
    const pos = [], idx = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, rx = -dz / L * 0.6, rz = dx / L * 0.6;
      const y = Math.max(0, heightAt(lonOf(p.x), latOf(p.z)) || 0) + 0.9;   // (over the sidewalk, 0.45 up on its kerb, and the close-up ground's own heights)
      pos.push(p.x - rx, y, p.z - rz, p.x + rx, y, p.z + rz);
      if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x3d9bff, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    m.renderOrder = 3; m.frustumCulled = false; return m;
  }
  function endRoute() {
    if (routeLine) { scene.remove(routeLine); routeLine.geometry.dispose(); routeLine.material.dispose(); routeLine = null; }
    if (ground) { ground.route = null; } walkNote = ''; syncGbar();
  }
  const farTxt = m => m < 300 ? `${Math.round(m * 3.281 / 10) * 10} ft` : `${(m / 1609.34).toFixed(m < 16000 ? 1 : 0)} mi`;
  function syncGbar() {
    if (!ground) return;
    for (const c of ['.hhold', '.hlook', '.hview', '.htalk', '.htours', '.hland', '.hnext']) gbar.querySelector(c).hidden = !birdOn(); for (const c of ['.hshot', '.hhigh', '.hsave']) gbar.querySelector(c).hidden = !(birdOn() && bird.pigeon);
    if (birdOn()) {   // (v1345)
      const F = bird.F, nb = nextUp(F), S = eye.heli.seat, q = c => gbar.querySelector(c); for (const c of ['.gmode', '.walkto', '.inside', '.stop', '.flyout', '.river', '.door']) q(c).hidden = true; q('.gfly').hidden = !!bird.pigeon || !!bird.truck || !!bird.runner; q('.hup').hidden = true; droneMesh.visible = false;   // (the pigeon picks its own height; the truck has none)
      q('#groundtxt').textContent = birdTour ? birdTour.name : bird.drone ? bird.name : bird.T ? `${bird.col} helicopter` : 'Birdseye helicopter'; q('#gheight').textContent = `${Math.round((F.y - bird.base) * 3.281 / 5) * 5} ft up`; q('#gspeed').textContent = bird.pigeon && F.wait ? 'Perched' : bird.runner ? (F.wait ? 'Waiting to cross' : F.v < 0.3 ? 'Resting' : `${mph(F.v)} mph`) : bird.truck ? (F.v < 0.3 ? 'Stopped' : `${mph(F.v)} mph`) : F.hold || F.wait ? 'Hovering' : `${mph(F.pace ?? HSPD[F.speed])} mph`;
      const L = F.hold && nextLook(); q('.hhold').textContent = F.hold ? '▶ Play' : '⏸ Pause'; q('.hhold').classList.toggle('held', !!F.hold); q('.hhold').title = F.hold ? 'Carry on along the way (space bar)' : 'Stop here and look round (space bar)'; q('.hlook').hidden = !L; if (L) q('.hlook').textContent = `👁 Look at ${L.name.replace('H M S', 'HMS')}`;
      q('.hview').textContent = S ? '👁 From outside' : bird.pigeon ? '👁 Its eyes' : bird.drone ? '📷 Its camera' : '💺 Passenger seat'; q('.hview').title = bird.drone ? (S ? 'Follow just behind it' : 'See what it sees') : S ? 'Fly alongside her' : 'Sit beside the pilot'; q('.htalk').hidden = !birdTour; q('.htalk').textContent = birdTalk ? '🔊' : '🔇'; q('.htalk').title = birdTalk ? 'Stop naming the sights aloud' : 'Name the sights aloud';
      q('.hland').textContent = bird.truck ? '🚶 Get out here' : bird.runner ? '🚶 Walk from here' : bird.drone && !bird.pigeon ? '🛬 Land here' : '🚶 Land here'; if (bird.runner) q('.hview').textContent = S ? '🏃 Behind him' : '👁 His eyes'; if (bird.truck) { if (!S) { q('.hview').textContent = '💺 At the wheel'; q('.hview').title = 'From the driver\'s seat'; } }
      for (const b of gbar.querySelectorAll('.gfly [data-k^=Arrow]')) b.hidden = !!bird.drone;   // (it steers itself)
      if (bird.pigeon) { q('.hhigh').textContent = eye.heli.high ? '🐦 Behind it' : '🗺 From above'; q('.hhigh').title = eye.heli.high ? 'Fly just behind it' : 'Its whole way from high up'; q('.hshot').textContent = eye.heli.shot ? '🐦 Behind it' : '🚁 Drone shot'; q('.hshot').title = eye.heli.shot ? 'Fly just behind it' : 'See it from a drone going slowly round it'; } if (bird.pigeon && S) q('.hview').hidden = false;
      if (ground.landing) { for (const c of ['.hhold', '.hlook', '.hview', '.hland', '.hnext', '.gfly', '.htours']) q(c).hidden = true; rideFold(true); q('#gspeed').textContent = bird.landing?.down ? 'Landed' : 'Landing'; q('#ghelp').textContent = bird.landing?.down ? 'Down' : 'Coming straight down'; return; }
      if (bird.show) { for (const c of ['.hlook', '.gfly']) q(c).hidden = true; rideFold(true); q('.hland').hidden = !bird.out; q('.hland').textContent = '🚶 Walk with him'; q('#gspeed').textContent = F.hold ? 'Paused' : bird.doing || `${Math.round(bird.height * 3.281 / 5) * 5} ft up`; q('.hview').textContent = S ? '👁 From outside' : bird.out ? '👁 His eyes' : '💺 His seat'; q('.hview').title = S ? 'Watch from outside' : 'See what he sees'; const p = bird.patrol.next(); q('.hnext').hidden = false; q('.hnext').textContent = p.i ? `⏭ ${p.name}` : '↺ From the start'; q('.hnext').title = p.i ? 'On to the next part' : 'See it all again'; q('#ghelp').textContent = `${bird.sight ? `${bird.sight.text} · ` : ''}drag to look round · − and + speed`; return; }
      rideFold(!!bird.drone); { const p = bird.patrol?.jump && (bird.patrol.next() || (F.dir > 0 ? bird.C.sights[0] : bird.C.sights.at(-1))); q('.hnext').hidden = !p; if (p) { q('.hnext').textContent = `⏭ ${p.name}`; q('.hnext').title = 'On to the next place it checks, without the way between'; } }
      if (bird.drone) { q('.hlook').hidden = true; q('#ghelp').textContent = eye.heli.high ? `${bird.sight ? `${bird.sight.text.split(':')[0]} · ` : ''}${matchMedia('(pointer: coarse)').matches ? 'tap' : 'click'} a street to land there · drag to turn and tilt${matchMedia('(pointer: coarse)').matches ? '' : ' · scroll to close in'}` : bird.pigeon && bird.sight ? bird.sight.text : `${bird.sight ? `${bird.sight.text} · ` : ''}drag to look round · − and + speed${bird.pigeon || bird.truck || bird.runner ? '' : ' · W higher'}`; return; }
      q('#ghelp').textContent = F.hold ? `${bird.looked?.length ? `${inPrint(bird.looked.at(-1).name).replace(/^the /, 'The ')} · ` : ''}drag to look round · W and S height · ↑↓ edge along · ←→ ${bird.C.open ? 'left and right' : 'nearer a bank'}` : bird.sight ? bird.sight.text : bird.done && bird.done > performance.now() - 8000 ? 'The end of the tour: she carries on ' + (bird.C.land ? 'over the city' : bird.C.open ? 'along the shore' : 'along the river') : `${nb ? `Next: ${nb[2]} · ` : ''}drag to look round · W and S height · ←→ ${bird.C.open ? 'left and right' : 'nearer a bank'}${birdTour ? '' : ' · ↓ turn about'}`; return;
    }
    for (const b of gbar.querySelectorAll('.gfly [data-k^=Arrow]')) b.hidden = false; gbar.querySelector('.hup').hidden = !downBird();
    const m = ground.mode, ms = (m === 'fly' ? FLY_SPEEDS : GROUND_SPEEDS)[ground.speed[m]];
    gbar.querySelector('.gfly').hidden = m !== 'fly'; gbar.querySelector('#gheight').textContent = `${Math.round(ground.flyH * 3.281)} ft up`; gbar.querySelector('.walkto').hidden = gbar.querySelector('.inside').hidden = m === 'fly'; if (m === 'fly') gbar.querySelector('#groundtxt').textContent = 'Flying'; else if (/^(Flying|Along the )/.test(gbar.querySelector('#groundtxt').textContent)) gbar.querySelector('#groundtxt').textContent = 'At street level';
    const pod = eye?.pod; gbar.querySelector('.gmode').hidden = !!pod; gbar.querySelector('.flyout').hidden = !pod; const rb = gbar.querySelector('.river'), Rv = ground.river; rb.hidden = !!pod || m !== 'fly' || !course || course.open || (!Rv && !ground.out && courseNear(wx(eye.lon), wz(eye.lat)).d > 1500); if (!rb.hidden) { const rn = (!Rv && course.reaches && reachAt(courseNear(wx(eye.lon), wz(eye.lat)).s)) || course.name; rb.textContent = Rv ? '■ Fly free' : `🌊 Follow the ${rn}`; rb.title = Rv ? 'Leave the river and steer her yourself' : `She flies along the ${rn} by herself, over its bridges; you look round`; }
    if (pod) {   // (v1338)
      const k = eyeWheel.rate; for (const c of ['.gfly', '.walkto', '.inside', '.stop']) gbar.querySelector(c).hidden = true; droneMesh.visible = false;
      gbar.querySelector('#gspeed').textContent = k === 1 ? 'Real speed' : `${k}× real speed`; gbar.querySelector('#ghelp').textContent = `Once round in ${k < 31 ? `${30 / k} min` : `${1800 / k} s`} · drag to look round · ↑↓ walk about · ←→ turn · scroll to zoom`; return;
    }
    const R = ground.route;
    gbar.querySelector('.stop').hidden = !R; gbar.querySelector('.stop').textContent = R?.arrived ? '✓ Done' : '■ Stop';
    for (const b of gbar.querySelectorAll('.gmode button')) b.classList.toggle('on', b.dataset.m === m);
    gbar.querySelector('#gspeed').textContent = `${mph(ms)} mph`;
    const P = ground.pending;
    if (walkNote || R) { gbar.querySelector('#ghelp').textContent = walkNote || (R.arrived ? `You've arrived: ${R.name}` : `${m === 'drone' ? 'Flying' : 'Walking'} to ${R.name} · ${farTxt(R.len - R.s)} to go · an arrow key takes over`); droneMesh.visible = m === 'drone' || !!ground.parked; return; }
    if (eye?.inside) { gbar.querySelector('#ghelp').textContent = (eye.inside.book ? 'Tap the floor or a window to walk there · tap the glowing book to open it · ' : 'Tap the floor or a window to walk there · ') + '↑↓ walk · ←→ turn · drag to look round · out by the door'; droneMesh.visible = false; return; }
    if (Rv) { const nb = nextBridge(Rv); gbar.querySelector('#groundtxt').textContent = `Along the ${course.name}`; gbar.querySelector('#ghelp').textContent = `${nb ? `Next: ${nb[2]} · ` : ''}drag to look round · − and + speed · W and S height · ←→ nearer a bank · ↓ turn about`; droneMesh.visible = false; return; }
    if (m === 'fly') { gbar.querySelector('#ghelp').textContent = '↑↓ ahead, back · ←→ turn · W S height · Shift faster · drag to look round and down'; droneMesh.visible = false; return; }
    gbar.querySelector('#ghelp').textContent = m === 'drone' ? (P ? `Turning ${P.delta < 0 ? 'left' : 'right'}${P.name ? ` at ${P.name}` : ' at the corner'} · ↑ to get there` : '↑ fly ahead · ← → turn at the corner · ↓ turn round · drag: height') : '↑↓ walk · ←→ turn · Shift faster · drag to look round';
    droneMesh.visible = m === 'drone' || !!ground.parked;
  }
  // the drone (v1213): a small grey quadcopter, her four rotors spinning, in front of and below the camera
  const droneMesh = (() => {
    const g = new THREE.Group(), dark = new THREE.MeshLambertMaterial({ color: 0x2b3036 }), lite = new THREE.MeshBasicMaterial({ color: 0xcfd6dc, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 1.2), dark));
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0x46b4ff })); eyeL.position.set(0, 0, -0.62); g.add(eyeL);
    g.rotors = [];
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.5), dark); arm.position.set(x * 0.5, 0, z * 0.5); arm.rotation.y = Math.atan2(x, z); g.add(arm);
      const r = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16).rotateX(-Math.PI / 2), lite); r.position.set(x * 1.0, 0.18, z * 1.0); g.add(r); g.rotors.push(r);
    }
    g.scale.setScalar(1.4); g.visible = false; scene.add(g); return g;
  })();
  for (const ev of ['pointerdown', 'wheel', 'touchstart']) gbar.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  document.body.appendChild(gbar);
  addEventListener('keydown', e => { if (e.key === 'Escape' && ground && !(e.target instanceof HTMLInputElement)) { if (ground.route) ground.endRoute(); else if (ground.river) { ground.river = null; ground.v = null; syncGbar(); } else upAgain(); e.preventDefault(); } });
  // a tap within reach of the pillar as drawn, top to bottom, on the screen
  window.__meTap = (cx, cy) => {
    if (!fix || ground || !pillar.visible) return false;
    const r = renderer.domElement.getBoundingClientRect();
    A.set(fix.x, base, fix.z).project(camera); B.set(fix.x, base + H, fix.z).project(camera);
    if (A.z > 1 && B.z > 1) return false;
    const ax = r.left + (A.x + 1) / 2 * r.width, ay = r.top + (1 - A.y) / 2 * r.height, bx = r.left + (B.x + 1) / 2 * r.width, by = r.top + (1 - B.y) / 2 * r.height;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, u = clamp(((cx - ax) * dx + (cy - ay) * dy) / L2, 0, 1);
    if (Math.hypot(cx - (ax + dx * u), cy - (ay + dy * u)) > 18) return false;
    goGround(); return true;
  };
  // (v1226, asked: "add Walk here from the Map and also drone here") down to the street anywhere in the region, not only
  // where you stand: the view is put there first so the area's buildings and streets load, then (once its streets are in,
  // or after 12 s) you're stood on the nearest named street, on foot or by drone. false: outside this region.
  async function groundAt(lon, lat, mode = 'walk', exact = false) {
    if (!inRegion(lon, lat)) return false;
    if (ground) upAgain();
    if (nest.on) leaveRide(); if (follow) stopFollow(); fly?.pause(); anim = null;
    const x = wx(lon), z = wz(lat), az = view.az;
    Object.assign(view, { x, z, dist: exact ? Math.min(view.dist, 900) : 900 }); clampView(); placeCamera();
    const near = () => exact ? tiles.some(T => T.state === 'ready' && lon >= T.w && lon < T.e && lat >= T.s && lat < T.n) && !townList.some(t => t.state === 'loading' && Math.hypot(t.x - x, t.z - z) < 3000) : nearestStreet(x, z, 400);
    for (let i = 0; i < 48 && !near() && (exact || townList.some(t => Math.hypot(t.x - x, t.z - z) < 5000)); i++) await new Promise(r => setTimeout(r, 250));
    if (ground) return false;   // (something else stood you down meanwhile)
    view.az = az;   // (looking on the way the view was)
    goGround({ lon, lat, x, z, exact });
    if (ground) { ground.mode = mode; if (mode === 'walk') eye.pitch = 4; if (mode === 'fly') { ground.flyH = Math.max(30, roofAt(x, z) - Math.max(0, heightAt(lon, lat) || 0) + 10); eye.pitch = -8; eye.az = ((az / DEG) % 360 + 360) % 360; if (isWater(x, z) && courseNear(x, z).d < 250) followRiver(); } syncGbar(); }
    return !!ground;
  }
  // ── aboard the London Eye (v1338) ── the capsule under a point of the screen, if the wheel's near enough to pick one
  // down from wherever you're hovering (a pigeon's or helicopter's side, high over the city, your own drone) to the nearest named street to (x, z), on foot
  const dropFrom = () => { const g = Math.max(0, heightAt(lonOf(camera.position.x), latOf(camera.position.z)) || 0); return { p: camera.position.clone(), q: camera.quaternion.clone(), fov: camera.fov, secs: clamp(0.9 + 0.42 * Math.log(Math.max(2, camera.position.y - g) / 1.7), 1.2, 3.8) }; };
  const openGround = (x, z) => { for (let R = 0; R <= 240; R += 8) for (let i = 0, n = Math.max(1, Math.round(R / 2)); i < n; i++) { const a = i / n * 2 * Math.PI, X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R; if (heightAt(lonOf(X), latOf(Z)) > 0.8 && ![[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].some(([u, v]) => inBuilding(X + u, Z + v))) return { x: X, z: Z, az: eye.az, n: null }; } return null; };   // (Boston: no streets drawn, so the nearest open ground)
  // the patrol's drone: straight down from where it is, seen from beside it (landingCamera); only where that's a roof or the water, level to the nearest
  // street first. Then you're on foot by it, and it waits there till you take off again or walk away
  const downBird = () => ground && !birdOn() && birds.find(b => b.landing && !b.landing.up && b.landing.down);
  function landDrone() {
    const b = bird, F = b.F, st = nearestStreet(F.x, F.z, 400, eye.az), open = heightAt(lonOf(F.x), latOf(F.z)) > 0.8 && ![[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([u, v]) => inBuilding(F.x + u, F.z + v)), at = open && (!b.tour || (st && st.d < st.hw)) ? { x: F.x, z: F.z } : st || openGround(F.x, F.z);
    if (!at) { say('No street or open ground near enough to land on here', innerWidth / 2 + 120, 150); return; }
    const onRoad = st && Math.hypot(st.x - at.x, st.z - at.z) < st.hw + 2, y = onRoad ? roadY(at.x, at.z) : Math.max(0, heightAt(lonOf(at.x), latOf(at.z)) || 0) + 0.03; let s = null;
    for (const d of [4.4, 3.4, 2.6]) for (let i = 0; i < 24 && !s; i++) { const a = eye.az + 180 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 15 - 30, x = at.x + Math.sin(a * DEG) * d, z = at.z - Math.cos(a * DEG) * d, g = heightAt(lonOf(x), latOf(z)); if (g > 0.4 && Math.abs(g - y) < 1.5 && ![[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].some(([u, v]) => inBuilding(x + u, z + v))) s = { x, z, g }; }
    s ??= { x: at.x, z: at.z + 3, g: y }; if (eye.heli.seat) seatBird(false); const c = Math.cos(eye.pitch * DEG) * eye.heli.far, a = eye.az * DEG; b.hover(false); bird.look = null; birdSay?.stop?.(); b.land(at.x, at.z, y);
    ground.landing = { sx: s.x, sz: s.z, gy: s.g, end: y + 0.36, over: b.landing.over, p: new THREE.Vector3(F.x - Math.sin(a) * c, Math.max(F.y + 0.8 - Math.sin(eye.pitch * DEG) * eye.heli.far, y + 1.7), F.z + Math.cos(a) * c), done() {
      upAgain(); goGround({ x: s.x, z: s.z, lon: lonOf(s.x), lat: latOf(s.z), exact: true }); if (!ground) return; eye.lon = lonOf(s.x); eye.lat = latOf(s.z); eye.az = (Math.atan2(F.x - s.x, -(F.z - s.z)) / DEG + 360) % 360; eye.pitch = Math.atan2(y + 0.36 - s.g - 1.7, Math.hypot(F.x - s.x, F.z - s.z)) / DEG; ground.street = onRoad ? st.n : null; signT = 0; syncGbar(); } };
    syncGbar();
  }
  // your own drone, down as you go back on foot: a few steps ahead of where you'll stand, coming down as you do
  function parkDrone() { const a = eye.az * DEG; for (const [d, o] of [[4.6, 0.25], [3.6, -0.3], [3, 0.7], [3, -0.7]]) { const x = wx(eye.lon) + Math.sin(a + o) * d, z = wz(eye.lat) - Math.cos(a + o) * d; if (heightAt(lonOf(x), latOf(z)) > 0.4 && !inBuilding(x, z)) { ground.parked = { x, z, y: roadY(x, z), az: eye.az }; if (ground.drop) ground.drop.secs = clamp(ground.drop.secs * 1.5, 2.4, 5.5); return; } } }
  function walkBeside() {   // on foot, a few steps from the man who's just landed, facing him
    const F = bird.F; let s = null; for (let i = 0; i < 16 && !s; i++) { const a = (eye.az + 180 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 22) * DEG, x = F.x + Math.sin(a) * 3.2, z = F.z - Math.cos(a) * 3.2; if (!inBuilding(x, z)) s = { x, z }; } if (!s) return;
    upAgain(); goGround({ ...s, lon: lonOf(s.x), lat: latOf(s.z), exact: true }); if (!ground) return; eye.lon = lonOf(s.x); eye.lat = latOf(s.z); eye.az = (Math.atan2(F.x - s.x, -(F.z - s.z)) / DEG + 360) % 360; eye.pitch = -4; ground.street = null; signT = 0; syncGbar();
  }
  function comeDown(x, z, own = false) {
    const st = ground && eye && (nearestStreet(x, z, 400, eye.heli?.high ? 0 : eye.az) || openGround(x, z)); if (!st) { say('No street or open ground near enough to land on here', innerWidth / 2 + 120, 150); return false; }
    const drop = dropFrom(); upAgain(); goGround({ x: st.x, z: st.z, lon: lonOf(st.x), lat: latOf(st.z), exact: true }); if (!ground) return false;
    eye.lon = lonOf(st.x); eye.lat = latOf(st.z); eye.az = st.az; ground.street = st.n; ground.drop = drop; if (own) parkDrone(); signT = 0; syncGbar(); return true;
  }
  function boardBird(seat, b = bird) {   // (v1345) with a Birdseye helicopter: beside the pilot, or alongside her
    if (!b) return false; if (nest.on) leaveRide(); if (follow) stopFollow(); fly?.pause(); if (ground) upAgain(); setBird(b); b.rise?.(); b.range(b.C.lo, b.C.hi); const F = b.F;
    goGround({ x: F.x, z: F.z, lon: lonOf(F.x), lat: latOf(F.z), exact: true }); if (!ground) return false;
    ground.mode = 'fly'; ground.v = null; walkKeys.clear(); birdTour = null; bird.done = 0; eye = { lon: lonOf(F.x), lat: latOf(F.z), az: F.az, pitch: 0, h: 1.7, fov: 62, heli: { seat, far: b.far || 30 } }; seatBird(seat); signT = 0; syncGbar(); return true;
  }
  function podNear(cx, cy) {
    if (!eyeWheel?.built || !eyeWheel.group.visible) return null;
    const r = renderer.domElement.getBoundingClientRect(), k = r.height / 2 / Math.tan(camera.fov * DEG / 2); let best = null;
    for (let i = 0; i < 32; i++) {
      A.copy(eyeWheel.podAt(i)); const far = A.distanceTo(camera.position), px = 4 / far * k; A.project(camera); if (A.z > 1 || px < 2.5) continue;
      const x = r.left + (A.x + 1) / 2 * r.width, y = r.top + (1 - A.y) / 2 * r.height, d = Math.hypot(x - cx, y - cy);
      if (d < clamp(px * 1.3, 14, 200) && d / px < (best?.d ?? Infinity)) best = { i, x, y, d: d / px, far };
    }
    return best;
  }
  function ridePod(i) {
    if (ground) upAgain(); const p = eyeWheel.podAt(i).clone(), at = { x: p.x, z: p.z, lon: lonOf(p.x), lat: latOf(p.z), exact: true };
    goGround(at); if (!ground) return false;
    ground.mode = 'walk'; eyeWheel.board(i);
    eye.pod = { i, x: -2.6, z: 0 }; eye.az = Math.sin(eyeWheel.turn + i * Math.PI / 16) < -0.35 ? 256 : 232; eye.pitch = -5; eye.fov = 66;   // (at the river end, facing Westminster; on the wheel's north side turned a little off its rim)
    signT = 0; syncGbar(); return true;
  }
  // (v1341, asked: "a drone next to the little man in the menu so we can adopt the drone POV and fly out of the ferris wheel")
  // by drone from capsule i: out at its river end and 24 m clear, on the way you were looking (over the river, if that was
  // back through the wheel), then hers to fly. From 🚁 Fly out aboard, or the drone dropped on a capsule.
  function flyFromPod(i, az = null, pitch = -8) {
    const out = (270 + eyeWheel.bearing) % 360, a = eyeWheel.podAt(i, -4.8, 0.6, 0).clone(), b = eyeWheel.podAt(i, -29, 0.6, 0).clone();
    if (!ground) goGround({ x: a.x, z: a.z, lon: lonOf(a.x), lat: latOf(a.z), exact: true }); if (!ground) return false;
    eyeWheel.board(null); walkKeys.clear(); const off = az == null ? 0 : ((az - out + 540) % 360) - 180;
    eye = { lon: lonOf(a.x), lat: latOf(a.z), az: Math.abs(off) < 80 ? (out + off + 360) % 360 : out, pitch: clamp(pitch, -30, 15), h: 1.7, fov: 62 };
    Object.assign(ground, { mode: 'fly', v: null, turnTo: null, pending: null, flyY: a.y, flyH: a.y, out: { x: a.x, y: a.y, z: a.z, dx: b.x - a.x, dz: b.z - a.z, t: 0, river: true } });
    signT = 0; syncGbar(); return true;
  }
  function stepOff() {   // onto the bank behind the wheel, looking back up at it
    if (!eye?.pod) return; const b = eyeWheel.bearing * DEG, g = eyeWheel.group.position; let to = null;
    for (let d = 20; d < 160 && !to; d += 3) { const x = g.x + Math.cos(b) * d, z = g.z + Math.sin(b) * d; if (heightAt(lonOf(x), latOf(z)) > 0.4 && !inBuilding(x, z)) to = { x, z }; }
    if (!to) { upAgain(); return; }
    eyeWheel.board(null); walkKeys.clear(); eye = { lon: lonOf(to.x), lat: latOf(to.z), az: (270 + eyeWheel.bearing) % 360, pitch: 30, h: 1.7, fov: 62 }; ground.mode = 'walk'; signT = 0; syncGbar();
  }
  // ── 🧍 Drop a walker (v1261, asked: "like on google maps there should be a way to drop the figure of a person on land
  // somewhere, to get that perspective"): a brass figure waits over the little locator map; drag it onto the view and let
  // go over land, and you're stood just there at eye height, looking the way the view was (a street only if you dropped
  // it on one), with street level's controls as ever: drag to look round, the arrow keys to walk, ◀ Back up. Over the
  // water it turns red and won't stand. A click on it, not a drag, says what it's for.
  const peg = document.createElement('div'); peg.id = 'pegman'; peg.title = REG.eye ? 'Drag me onto the land to stand there and look around, into a capsule of the London Eye to ride it, or onto the Birdseye helicopter for the passenger seat' : 'Drag me onto the land to stand there and look around';
  peg.innerHTML = '<svg viewBox="0 0 24 40" width="22" height="36"><circle cx="12" cy="6" r="5"/><path d="M5 14 Q12 10 19 14 L18 26 L15 26 L14.5 38 L9.5 38 L9 26 L6 26 Z"/></svg>';
  const pst = document.createElement('style');
  pst.textContent = `#pegman { position: fixed; z-index: 31; width: 40px; height: 48px; display: flex; align-items: center; justify-content: center; border-radius: 8px;
      background: rgba(11,22,38,0.78); box-shadow: 0 2px 8px rgba(0,0,0,0.45); cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
    #pegman[hidden] { display: none; }
    #pegman svg, #pegfly svg { fill: #e0b04a; stroke: #3a2a08; stroke-width: 1.2; }
    #pegman:hover svg { fill: #f2c55e; }
    #pegfly { position: fixed; z-index: 40; pointer-events: none; transform: translate(-50%, -100%); display: flex; flex-direction: column; align-items: center; }
    #pegfly i { width: 18px; height: 6px; border-radius: 50%; background: rgba(0,0,0,0.45); margin-top: -2px; }
    #pegfly.wet svg { fill: #d9534f; } #pegfly.wet i { background: rgba(217,83,79,0.5); }
    #pegfly.pod svg { fill: #63d08a; } #pegfly.pod i { visibility: hidden; }
    #pegfly b { position: absolute; top: 100%; margin-top: 6px; white-space: nowrap; font: 600 12px system-ui, sans-serif; color: #fff; background: rgba(11,22,38,0.85); padding: 3px 8px; border-radius: 5px; }
    #pegfly b:empty { display: none; }
    #pegnote { position: fixed; z-index: 41; font: 600 12px system-ui, sans-serif; color: #fff; background: rgba(11,22,38,0.9); padding: 6px 10px; border-radius: 6px; max-width: 230px; pointer-events: none; }`;
  // (v1330) and beside the walker, the drone: dropped anywhere, the river too, and flown (stepFly)
  const dpeg = document.createElement('div'); dpeg.id = 'dronepeg'; dpeg.className = 'peg'; dpeg.title = 'Drag me anywhere, over land or water, to fly around';
  dpeg.innerHTML = '<svg viewBox="0 0 40 30" width="34" height="26"><path d="M9 8 L17 13 M31 8 L23 13 M9 24 L17 18 M31 24 L23 18" fill="none" stroke-width="2.6"/><rect x="14" y="11" width="12" height="9" rx="3"/><ellipse cx="8" cy="7" rx="7" ry="2.4"/><ellipse cx="32" cy="7" rx="7" ry="2.4"/><ellipse cx="8" cy="23" rx="7" ry="2.4"/><ellipse cx="32" cy="23" rx="7" ry="2.4"/><circle cx="20" cy="17" r="1.8" style="fill:#46b4ff"/></svg>';
  pst.textContent = pst.textContent.replaceAll('#pegman', ':is(#pegman, #dronepeg)') + '#dronepeg path { stroke: #e0b04a; } #groundbar .gfly { display: inline-flex; gap: 3px; align-items: center; } #groundbar .gfly[hidden] { display: none; } #groundbar .gfly button { touch-action: none; user-select: none; -webkit-user-select: none; min-width: 34px; min-height: 30px; background: rgba(255,255,255,0.12); color: var(--ink); font-weight: 500; padding: 3px 8px; } #groundbar #gheight { font-style: normal; min-width: 62px; text-align: center; }';
  document.head.appendChild(pst); document.body.append(peg, dpeg);
  const place = () => {
    let hide = !!ground || EMPTY; try { hide ||= !!nest.on; } catch (_) {}
    peg.hidden = hide; dpeg.hidden = hide || NYCLIVE; if (hide) return;
    const om = document.getElementById('ovmap'), r = om && !om.hidden ? om.getBoundingClientRect() : null;
    if (r && r.width) { peg.style.left = (r.right - 40) + 'px'; peg.style.top = (r.top - 56) + 'px'; }
    else { peg.style.left = (innerWidth - 52) + 'px'; peg.style.top = (innerHeight - 220) + 'px'; }
    dpeg.style.left = (parseFloat(peg.style.left) - 46) + 'px'; dpeg.style.top = peg.style.top;
  };
  setInterval(place, 400); place();
  // where a screen point meets the land: marched along the line of sight against heightAt, then narrowed by halving
  const landAt = (cx, cy) => {
    const r = renderer.domElement.getBoundingClientRect();
    if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null;
    ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction, at = k => [o.x + d.x * k, o.y + d.y * k, o.z + d.z * k], surf = (x, z) => Math.max(0, heightAt(lonOf(x), latOf(z)));
    for (let prev = 0, k = 2, i = 0; i < 700 && k < 250000; i++) {
      const [x, y, z] = at(k);
      if (y <= surf(x, z)) {
        let lo = prev, hi = k;
        for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2, [mx, my, mz] = at(m); if (my <= surf(mx, mz)) hi = m; else lo = m; }
        const [hx, , hz] = at(hi), lon = lonOf(hx), lat = latOf(hz);
        return { lon, lat, land: heightAt(lon, lat) > 0.4 && !inBuilding(hx, hz) && inRegion(lon, lat), roof: inBuilding(hx, hz) };
      }
      if (y < -50) return null;
      prev = k; k += Math.max(2, k * 0.012);
    }
    return null;
  };
  let note = null, noteT = 0;
  const say = (text, x, y) => { note?.remove(); note = document.createElement('div'); note.id = 'pegnote'; note.textContent = text; document.body.appendChild(note);
    note.style.left = Math.max(8, x - 240) + 'px'; note.style.top = y + 'px'; clearTimeout(noteT); noteT = setTimeout(() => { note?.remove(); note = null; }, 3500); };
  const peg0 = peg;
  for (const [peg, air] of [[peg0, false], [dpeg, true]]) peg.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    const x0 = e.clientX, y0 = e.clientY; let fly = null, hit = null, queued = false, lx = x0, ly = y0;
    peg.setPointerCapture?.(e.pointerId);
    const look = () => { queued = false; if (!fly) return;
      const hb = air ? null : birdNear(lx, ly); if (hb) { fly.classList.add('pod'); fly.classList.remove('wet'); fly.style.left = hb.x + 'px'; fly.style.top = (hb.y + 12) + 'px'; fly.querySelector('b').textContent = 'Let go to take the passenger seat'; queued = true; requestAnimationFrame(look); return; }   // (v1345)
      const pod = podNear(lx, ly); fly.classList.toggle('pod', !!pod);   // (v1338: over a capsule of the London Eye, he's in it)
      fly.style.left = (pod ? pod.x : lx) + 'px'; fly.style.top = (pod ? pod.y + (air ? 8 : 12) : ly) + 'px';
      if (pod) { fly.classList.remove('wet'); fly.querySelector('b').textContent = air ? 'Let go to fly out from this capsule' : 'Let go to ride in this capsule'; queued = true; requestAnimationFrame(look); return; }   // (v1339: kept on it as the wheel turns)
      hit = landAt(lx, ly);
      fly.classList.toggle('wet', air ? !!hit && !inRegion(hit.lon, hit.lat) : !!hit && !hit.land); fly.querySelector('b').textContent = air ? (hit ? 'Fly from here' : '') : !hit ? '' : hit.land ? '' : hit.roof ? 'On a roof: drop it in the street' : 'In the water: drop it on land'; };
    const mv = ev => {
      lx = ev.clientX; ly = ev.clientY;
      if (!fly && Math.hypot(lx - x0, ly - y0) > 6) { fly = document.createElement('div'); fly.id = 'pegfly'; fly.innerHTML = peg.innerHTML.replace('width="22" height="36"', 'width="26" height="42"') + '<i></i><b></b>'; document.body.appendChild(fly); peg.style.opacity = '0.35'; }
      if (fly) { if (!fly.classList.contains('pod')) { fly.style.left = lx + 'px'; fly.style.top = ly + 'px'; } if (!queued) { queued = true; requestAnimationFrame(look); } }
    };
    const up = ev => {
      peg.removeEventListener('pointermove', mv); peg.removeEventListener('pointerup', up); peg.removeEventListener('pointercancel', up); peg.style.opacity = '';
      if (!fly) { const r = peg.getBoundingClientRect(); say(air ? 'Drag me anywhere, the river too, and let go: then fly' : 'Drag me onto the land, where you\'d like to stand and look around', r.left, r.top - 52); return; }
      fly.remove(); fly = null;
      if (ev.type === 'pointercancel') return;
      { const n = !air && birdNear(ev.clientX, ev.clientY); if (n) { rideBird(n.b, true); return; } }
      const pod = podNear(ev.clientX, ev.clientY); if (pod) { if (air) flyFromPod(pod.i); else ridePod(pod.i); return; }
      const h = landAt(ev.clientX, ev.clientY);
      if (!h) return;
      if (air) { groundAt(h.lon, h.lat, 'fly', true).then(ok => { if (!ok) say('That\'s off this map: drop me nearer', ev.clientX, ev.clientY + 12); }); return; }
      if (!h.land) { say(h.roof ? 'That\'s a roof: drop me in the street beside it' : 'That\'s water: drop me on land', ev.clientX, ev.clientY + 12); return; }
      groundAt(h.lon, h.lat, 'walk', true);
    };
    peg.addEventListener('pointermove', mv); peg.addEventListener('pointerup', up); peg.addEventListener('pointercancel', up);
  });
  window.__meDot = { boardBird, comeDown, podNear, ridePod, flyFromPod, stepOff, get eye() { return eye; }, groundAt, landAt, get fix() { return fix; }, set: (lon, lat) => set(lon, lat, 10), ground: () => { goGround(); return !!ground; }, up: upAgain, get atGround() { return !!ground; }, get state() { return ground; }, walkTo: r => walkTo(r), inB: (x, z) => inBuilding(x, z), get where() { return eye && ground ? { x: wx(eye.lon), z: wz(eye.lat), az: eye.az, inWall: inBuilding(wx(eye.lon), wz(eye.lat)) } : null; } };   // (testing)
  return function update() {
    if (!fix || ground || (nest.on && nest.mode === 'helm') || subway.active) { pillar.visible = false; return; }
    base = Math.max(0, heightAt(fix.lon, fix.lat) || 0);
    const far = camera.position.distanceTo(A.set(fix.x, base, fix.z));
    H = clamp(far * 0.16, 18, 2500); R = clamp(far * 0.0075, 1.2, 120);
    const t = performance.now() / 1000, on = 0.5 + 0.5 * Math.cos(t * Math.PI * 2 / 1.2);   // (a blink every 1.2 s)
    pillar.position.set(fix.x, base, fix.z); pillar.visible = true;
    body.scale.set(R, H, R); thru.scale.set(R, H, R);
    cap.position.y = H; cap.scale.setScalar(R * 2.2);
    solid.opacity = 0.55 + 0.45 * on; ghost.opacity = 0.25 + 0.3 * on; cap.material.opacity = 0.5 + 0.5 * on;
    const k = (t % 1.6) / 1.6; ring.position.y = 0.6; ring.scale.setScalar(R * (3 + 9 * k)); ring.material.opacity = 0.85 * (1 - k);
  };
})();
function updateLiveMarks() {
  const flash = performance.now() < flashUntil, far = !nest.on && view.dist > 4000,
    farV = far || (!nest.on && !eye && view.dist > 2000);   // (vessels' dots from closer in: v1353, now they aren't drawn big there)
  marksEl.classList.toggle('flash', flash);
  // the chart's zoom level for this view (app.js _bay3dZoomOf): 14 or closer, dots instead of rings (v1027); with
  // LIVE_RINGS off (v1034), dots at every height
  marksEl.classList.toggle('dots', !LIVE_RINGS || Math.log2(40075016 * Math.cos(latOf(view.z) * DEG) * sceneEl.clientWidth / 256 / (view.dist / 0.8)) >= 13.5);
  if (findBtn) findBtn.hidden = !liveFeed.on || !(live.length || air.count || rail.count);
  if (live.length && !flashedOnce) { flashedOnce = true; flashLive(6000, false); } else if (!liveFeed.on) flashedOnce = false;   // (again each time Live comes on)
  const W = sceneEl.clientWidth, H = sceneEl.clientHeight;
  let n = 0;
  // (v1353) your own boat and the timetable's ferries too, now that they're near life size on a tilted map
  const plain = farV ? [...traffic, own].filter(v => v.kind ? v.on : v.boat.group.visible) : [];
  if (farV || flash) for (const v of plain.length ? [...live, ...plain] : live) {
    const ais = v.kind === 'ais';
    if ((v !== own && !v.on) || (nest.on && nest.v === v)) continue;
    v3.set(v.x, ais && v.ashore ? Math.max(0, heightAt(v.A.lon, v.A.lat)) : 2, v.z);
    // close enough to see her plainly: just the boat, no ring, even on ✨ Find (v1024, requested: "When we zoom in
    // past a certain level we should just see the boat, and not the blue circle")
    if (v3.distanceTo(camera.position) < RING_NEAR) continue;
    const p = v3.project(camera);
    if (p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1) continue;
    let el = markPool[n];
    if (!el) { el = document.createElement('i'); marksEl.appendChild(el); markPool[n] = el; el.addEventListener('click', () => el._v && isLive(el._v) && toggleCard(el._v)); }
    // underway, a flashing blue ring (v1021; a brighter green from v1013): making 0.5 kn or more, and not
    // reporting herself at anchor or moored
    const uw = ais ? !v.ashore && (v.A.sog ?? 0) >= 0.5 && v.A.status !== 1 && v.A.status !== 5 : v === own ? !!own.wakeOn : !!v.st?.moving;
    el._v = v; el.className = (follow === v || v === own ? 'fol' : '') + (uw ? ' uw' : ''); el.style.background = '';   // (no train's colour left on it)
    el.style.left = (p.x + 1) / 2 * W + 'px'; el.style.top = (1 - p.y) / 2 * H + 'px'; el.hidden = false;
    n++;
  }
  // ✨ Find flashes the planes and trains too (v1104, requested: "highlight and draw the user's attention to planes
  // and trains"): white for an aircraft, red for a train, each where she is, at her height. Zoomed out, each train
  // has her red dot all the time, as the ships have theirs (v1105, reported: "It's hard to see trains")
  // (v1165, of the opening screen: 655 red dots over New York, its names under them) zoomed out, a train above
  // ground is her bar in her line's colour (trains3d.js), no dot; one underground, out of sight, a small dot in her
  // line's colour; ✨ Find still marks every one in red, and the one followed keeps hers
  const flashM = flash && flashMovers;
  if (flashM || far) for (const m of [...(flashM ? air.items() : []), ...rail.items()]) {
    if (nest.on && nest.v === m) continue;
    const quiet = !flashM && m.kind === 'rail' && follow !== m;
    if (quiet && !m.under) continue;
    v3.set(m.x, m.y + (m.kind === 'rail' ? 3 : 0), m.z);
    if (v3.distanceTo(camera.position) < RING_NEAR) continue;
    const p = v3.project(camera);
    if (p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1) continue;
    let el = markPool[n];
    if (!el) { el = document.createElement('i'); marksEl.appendChild(el); markPool[n] = el; el.addEventListener('click', () => el._v && isLive(el._v) && toggleCard(el._v)); }
    el._v = m; el.className = m.kind + (follow === m ? ' fol' : '') + (quiet ? ' ug' : ''); el.style.background = quiet ? (m.markCol || '') : '';
    el.style.left = (p.x + 1) / 2 * W + 'px'; el.style.top = (1 - p.y) / 2 * H + 'px'; el.hidden = false;
    n++;
  }
  for (let i = n; i < markPool.length; i++) markPool[i].hidden = true;
}
findBtn?.addEventListener('click', () => flashLive());

// ◀ All boats (v1022, requested: "after I click on a blue ring, and then do follow, I would like a way of snapping
// back to the original birdseye view, so I can quickly pick the next boat I want to follow") ── Follow (from her
// card or from Underway) remembers the view you chose her from; ◀ All boats, or B, flies back to it and flashes the
// live rings. Following one boat after another keeps the first view, so it's always back to where you started.
let overview = null;
const backBtn = document.getElementById('overviewbtn');
function keepOverview() { if (!overview) overview = { ...(nest.on && nest.prev ? nest.prev : view) }; if (backBtn) backBtn.hidden = false; }
function backToOverview() {
  if (!overview) return;
  if (nest.on) leaveRide();
  stopFollow(); flyTo(overview, 2200); overview = null; if (backBtn) backBtn.hidden = true;
  if (aisCard) { aisCard.hidden = true; cardV = null; }   // (her card would cover the boats you're choosing from)
  if (live.length) flashLive();
}
backBtn?.addEventListener('click', backToOverview);
addEventListener('keydown', e => { if (e.target === document.body && (e.key === 'b' || e.key === 'B') && !e.metaKey && !e.ctrlKey && overview) { backToOverview(); e.preventDefault(); } });
addEventListener('keydown', e => { if (e.target === document.body && (e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && live.length) { flashLive(); e.preventDefault(); } });

// ── Readout: height and heading ──
const altEl = document.getElementById('alt'), needle = document.getElementById('needle');
function updateReadout() {
  const ft = camera.position.y / 0.3048;
  altEl.textContent = ft > 9000 ? `${(camera.position.y / 1852).toFixed(1)} nm up` : `${ft < 200 ? Math.round(ft) : Math.round(ft / 50) * 50} ft up`;   // (aboard: to the foot)
  needle.setAttribute('transform', `rotate(${-view.az / DEG})`);
  updateRose();
}

// ── The compass rose (v1209), upper left under the places panel: the boat chart's (app.js _CompassRose), turned by the
// camera's own heading, so it reads true following or riding a bus as well as in the overview ──
const roseEl = document.getElementById('rose'), roseDir = new THREE.Vector3(), roseUp = new THREE.Vector3();
let roseAz = null;
if (roseEl) {
  const pt = (r, d) => { const a = (d - 90) * DEG; return [(Math.cos(a) * r).toFixed(2), (Math.sin(a) * r).toFixed(2)]; };
  let ticks = '', nums = '';
  for (let d = 0; d < 360; d += 5) { const big = d % 10 === 0, [x1, y1] = pt(big ? 61 : 64, d), [x2, y2] = pt(68, d); ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${big ? '#f0c46a' : '#9a7a3a'}" stroke-width="${big ? 1.2 : 0.7}"/>`; }
  for (let d = 30; d < 360; d += 30) if (d % 90) { const [x, y] = pt(55, d); nums += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" fill="#cbbf9f" font-family="ui-monospace, Menlo, monospace" font-size="7.5">${d}</text>`; }
  const L = (t, x, y, c, sz, w) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" fill="${c}" font-family="Georgia, serif" font-size="${sz}" font-weight="${w}">${t}</text>`;
  roseEl.innerHTML = `<svg viewBox="-70 -70 140 140"><circle r="68" fill="rgba(20,32,40,0.82)" stroke="#e0a843" stroke-width="1.5"/><g id="rosecard">${ticks}${nums}
    <polygon points="0,0 -7,-14 0,-40 7,-14" fill="#d9534f"/><polygon points="0,0 -7,14 0,40 7,14" fill="#efe6cf"/><polygon points="0,0 14,-7 40,0 14,7" fill="#efe6cf"/><polygon points="0,0 -14,-7 -40,0 -14,7" fill="#efe6cf"/>
    <polygon points="0,0 -3,-8 17,-17 8,-3" fill="#9a7a3a"/><polygon points="0,0 8,3 17,17 3,8" fill="#9a7a3a"/><polygon points="0,0 3,8 -17,17 -8,3" fill="#9a7a3a"/><polygon points="0,0 -8,-3 -17,-17 -3,-8" fill="#9a7a3a"/>
    ${L('N', 0, -47, '#d9534f', 12, 700)}${L('S', 0, 50, '#efe6cf', 11, 600)}${L('E', 50, 0, '#efe6cf', 11, 600)}${L('W', -50, 0, '#efe6cf', 11, 600)}<circle r="5" fill="#e0a843" stroke="#1b2328" stroke-width="2"/></g></svg>`;
  const card = roseEl.querySelector('#rosecard'), panelEl = document.getElementById('panel');
  const place = () => { const r = panelEl && getComputedStyle(panelEl).display !== 'none' ? panelEl.getBoundingClientRect() : null; roseEl.style.top = (r && r.height ? r.bottom + 10 : 12) + 'px'; };
  if (panelEl && typeof ResizeObserver !== 'undefined') new ResizeObserver(place).observe(panelEl);
  addEventListener('resize', place); place(); setInterval(place, 1000);   // (the panel hidden while flying: the rose moves up)
  roseEl._turn = az => card.setAttribute('transform', `rotate(${(-az).toFixed(1)})`);
  // tap: north up; drag round: turn the view, the card following the finger (as the chart's rose does, v883)
  let turn = null;
  const angOf = (e, c) => Math.atan2(e.clientY - c.y, e.clientX - c.x) / DEG;
  roseEl.addEventListener('pointerdown', e => { const r = roseEl.getBoundingClientRect(), c = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; turn = { c, a0: angOf(e, c), az0: view.az, moved: false }; roseEl.setPointerCapture(e.pointerId); e.stopPropagation(); e.preventDefault(); });
  roseEl.addEventListener('pointermove', e => { if (!turn) return; const d = ((angOf(e, turn.c) - turn.a0 + 540) % 360) - 180; if (Math.abs(d) > 3) turn.moved = true; if (turn.moved && !nest.on) { anim = null; view.az = turn.az0 - d * DEG; } });
  roseEl.addEventListener('pointerup', () => { if (turn && !turn.moved && !nest.on) flyTo({ x: view.x, z: view.z, dist: view.dist, az: 0, tilt: view.tilt }, 900); turn = null; });
  roseEl.addEventListener('pointercancel', () => { turn = null; });
}
function updateRose() {
  if (!roseEl?._turn) return;
  camera.getWorldDirection(roseDir);
  if (Math.hypot(roseDir.x, roseDir.z) < 0.15) { roseUp.set(0, 1, 0).applyQuaternion(camera.quaternion); roseDir.copy(roseUp); }   // (looking straight down: the top of the frame)
  const az = ((Math.atan2(roseDir.x, -roseDir.z) / DEG) + 360) % 360;
  if (roseAz === null || Math.abs(((az - roseAz + 540) % 360) - 180) > 0.2) { roseAz = az; roseEl._turn(az); }
}
window.__rose = () => roseAz;   // (testing)

function resize() {
  const w = sceneEl.clientWidth, h = sceneEl.clientHeight;
  setCrisp(); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(sceneEl); resize();

// ── Start: a town, a point from the chart, or the whole bay ──
{
  // (v1259, asked: "My boat is sitting in Camden Harbor. I would like to be able to take out my binoculars and look
  // around") the chart's boat menu, 🔭 Look around: straight on to the helm view at the boat, binoculars up
  if (params.get('look') && params.get('llat') && params.get('llon')) {
    const q = new URLSearchParams({ free: '1', lat: params.get('llat'), lon: params.get('llon'), hdg: params.get('hdg') || '0', kn: '0', binoc: '1' });
    if (params.get('embed')) q.set('embed', '1');
    try { if (window.frameElement?.closest('#bay3d-wrap')) q.set('inchart', '1'); } catch (_) {}
    goView('./helm3d.html?' + q);
  }
  const town = townList.find(t => t.id === params.get('town'));
  const lat = Number(params.get('lat')), lon = Number(params.get('lon')), dist = Number(params.get('dist'));
  if (town) { Object.assign(view, { x: wx(WHOLE.lon), z: wz(WHOLE.lat) }); clampView(); placeCamera(); goTown(town); }
  else if (lat && lon) {   // az/tilt: coming back to a view left earlier (AudioChart's Back to 3D)
    const az = Number(params.get('az')) || 0, tilt = Number(params.get('tilt')) || 45;
    Object.assign(view, { x: wx(lon), z: wz(lat), dist: dist || 20000, tilt: tilt * DEG, az: az * DEG }); markCurrent(null);
  }
  else if (!routeFlew && REG.hero && WANT_AC && !params.has('vessel') && !params.has('ais')) {
    // (v1165, asked of the opening screen: "What can we do to make it more attractive?") an armchair bay opens on its
    // best view (regions3d.js hero), low and oblique, turning slowly round it till you first drag, scroll or press a key
    const H = REG.hero; Object.assign(view, { x: wx(H.lon), z: wz(H.lat), dist: H.dist, tilt: H.tilt * DEG, az: H.az * DEG }); markCurrent(null);
    heroDrift = true; const help = document.getElementById('help'), stop = () => { heroDrift = false; help?.classList.add('faded'); };
    setTimeout(() => help?.classList.add('faded'), 8000);   // (the help line, there to start with, gone after 8 s or once you begin)
    let pref = null; try { pref = localStorage.getItem(FOLD_KEY); } catch (_) {}
    if (pref !== '0') { panel.classList.add('folded'); toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = PLACES + ' ▾'; toggle.title = 'Show the towns, harbors and bridges'; }   // (the towns' list folded away, unless you've opened it before)
    sceneEl.addEventListener('pointerdown', stop, { once: true }); sceneEl.addEventListener('wheel', stop, { once: true, passive: true }); addEventListener('keydown', stop, { once: true });
  }
  else if (!routeFlew) markCurrent('whole');
}
if (followOwnAtStart) follow = own;   // after the start view, which clears any follow
clampView(); placeCamera();

const clock = new THREE.Clock();
// ── Flyover (v1046; flyover.js): tick places in the list, ▶ Fly, and the camera flies over them in turn, the
// nearest first, swooping down on the way to the ships and ferries near the route (Stop for ships). The Flight plan
// (v1071, requested: "the ability to specify the order of stops and pass overs that the helicopter does") lists the
// ticked stops in the order she'll fly them: the shortest round unless you've moved one (▲▼), and at a spot on land,
// Land or fly Over. My places (v1071, requested: "the ability to label points on the map, and have them added to the
// menu"): ＋ Label a spot, a tap anywhere and a name; labelled on the map, listed, and a stop like any other ──
{
  const row = document.getElementById('flyrow'), go = document.getElementById('flygo'), shipsCk = document.getElementById('flyships'), talkCk = document.getElementById('flytalk');
  const KEY = `audiochart-bay3d-fly-${RID}`;
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) {}
  // where she takes off and lands (v1049): the bay's heliport (regions3d.js) unless you've picked a spot; she lands
  // back where she started unless you've picked another, or "stay up"
  const spotOf = (name, lon, lat) => ({ name, lon, lat, x: wx(lon), z: wz(lat), y: () => Math.max(0, heightAt(lon, lat), deckAt(wx(lon), wz(lat))) });   // (y: the detailed ground, or a wharf's deck, may load while she's on it)
  const HP = REG.heliport, home = HP && { ...spotOf(HP.name, HP.lon, HP.lat), short: HP.short };
  const bases = [home, ...(REG.bases || []).map(b => ({ ...spotOf(b.name, b.lon, b.lat), short: b.short }))].filter(Boolean);   // (v1058: Bar Harbor's airport too; v1062: Southwest Harbor's Coast Guard station)
  const fromSaved = o => o?.lon != null ? bases.find(b => b.name === o.name) || spotOf(o.name, o.lon, o.lat) : null;
  let fromSpot = fromSaved(saved.from) || home, toSpot = saved.to === 'none' ? 'none' : fromSaved(saved.to) || 'start';
  const landAt = () => toSpot === 'start' ? fromSpot : toSpot === 'none' ? null : toSpot;
  const keep = p => p && { name: p.name, lon: p.lon, lat: p.lat };
  let myLandings = Array.isArray(saved.landings) ? saved.landings.filter(l => l?.lon != null) : [];   // (the landing spots you've added: v1056)
  // the Flight plan's order (custom: you've moved a stop; else the shortest round) and Land / Over at each spot on land
  let planOrder = Array.isArray(saved.order) ? saved.order : [], planCustom = !!saved.custom;
  const planMode = saved.modes && typeof saved.modes === 'object' ? saved.modes : {};
  const boxes = [...townsUl.querySelectorAll('input[type=checkbox]')];
  for (const c of boxes) c.checked = !!saved.ticked?.includes(c.dataset.id);
  // the stops: a town's view needs its buildings (waterfront); a bridge's is worked out from its line
  const placeView = new Map(townList.map(t => [t.id, { name: t.name, at: { x: t.x, z: t.z }, view: async () => townView(await waterfront(t)) }]));   // (at: roughly where, for the order)
  if (saved.ships === false) shipsCk.checked = false;
  if (saved.talk === false) talkCk.checked = false;
  const ticked = () => boxes.filter(c => c.checked).map(c => c.dataset.id);
  const sync = () => {
    const n = ticked().length;
    go.disabled = !n; go.textContent = n ? `▶ Fly over ${n === 1 ? 'it' : `these ${n}`}` : '✈ Tick places to fly over';
    const have = new Set(boxes.map(c => c.dataset.id)), later = (saved.ticked || []).filter(id => !have.has(id));   // (the bridges' ticks, before they've loaded)
    drawPlan();
    try { localStorage.setItem(KEY, JSON.stringify({ ticked: [...later, ...ticked()], ships: shipsCk.checked, talk: talkCk.checked, from: fromSpot === home ? null : keep(fromSpot), to: typeof toSpot === 'string' ? toSpot : keep(toSpot), landings: myLandings, order: planOrder, custom: planCustom, modes: planMode })); } catch (_) {}
  };
  // the Flight plan: the ticked stops, in your order (any newly ticked at the end) or the shortest round from the take-off
  const planEl = document.getElementById('flyplan'), planOl = planEl.querySelector('ol'), shortBtn = document.getElementById('planshort');
  const canLand = id => !!placeView.get(id)?.spot;   // (the landing spots, and My places on land)
  const modeOf = id => canLand(id) ? planMode[id] || (id.startsWith('land:') ? 'land' : 'pass') : 'pass';
  const planIds = () => {
    const ids = ticked().filter(id => placeView.get(id)?.at);
    if (planCustom) { const kept = planOrder.filter(id => ids.includes(id)); return [...kept, ...ids.filter(id => !kept.includes(id))]; }
    const from = fromSpot ? { x: fromSpot.x, z: fromSpot.z } : { x: view.x, z: view.z };
    return orderStops(ids.map(id => ({ id, ...placeView.get(id).at })), from).map(o => o.id);
  };
  const mini = (text, title, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.title = title; b.addEventListener('click', fn); return b; };
  function drawPlan() {
    const ids = planIds(); planOrder = ids;
    planEl.hidden = !ids.length; shortBtn.hidden = !planCustom || ids.length < 2;
    planOl.textContent = '';
    ids.forEach((id, i) => {
      const P = placeView.get(id), li = document.createElement('li'), row = document.createElement('div'), nm = document.createElement('span');
      row.className = 'row'; nm.className = 'pn'; nm.textContent = P.name; row.append(nm);
      if (canLand(id)) {
        const land = modeOf(id) === 'land';
        const m = mini(land ? '🛬 Land' : '✈ Over', land ? 'She lands here and looks round; tap to fly over instead' : 'She flies over; tap to land here instead', () => { planMode[id] = land ? 'pass' : 'land'; sync(); });
        m.className = 'mode' + (land ? ' land' : ''); row.append(m);
      }
      if (ids.length > 1) {
        const up = mini('▲', 'Earlier', () => move(i, -1)), dn = mini('▼', 'Later', () => move(i, 1));
        up.disabled = i === 0; dn.disabled = i === ids.length - 1; row.append(up, dn);
      }
      li.append(row); planOl.appendChild(li);
    });
  }
  const move = (i, d) => { const ids = planIds(); [ids[i], ids[i + d]] = [ids[i + d], ids[i]]; planOrder = ids; planCustom = true; sync(); };
  shortBtn.addEventListener('click', () => { planCustom = false; sync(); });
  for (const c of [...boxes, shipsCk, talkCk]) c.addEventListener('change', sync);
  const showRow = () => { row.hidden = !boxes.length || EMPTY || !document.getElementById('flybar'); };
  showRow(); sync();
  // the Bridges list (v1047), once they're loaded: a click flies there, a tick makes it a stop
  const bridgeUl = document.getElementById('bridges');
  onBridges = B => {
    if (!bridgeUl || bridgeUl.childElementCount || !B.places?.length) return;
    for (const p of B.places) {
      const id = 'bridge:' + p.name, li = document.createElement('li'), b = document.createElement('button'), ck = document.createElement('input');
      b.type = 'button'; b.textContent = p.name.replace(/ Bridge$/, ''); b.title = p.name; b.dataset.id = id;
      b.addEventListener('click', () => { markCurrent(id); foldPanel(true); flyTo(bridgeView(p), 3200); });
      ck.type = 'checkbox'; ck.dataset.id = id; ck.setAttribute('aria-label', `Fly over ${p.name}`); ck.title = 'Fly over it (▶ Fly, below)';
      ck.checked = !!saved.ticked?.includes(id); ck.addEventListener('change', sync);
      li.append(ck, b); bridgeUl.appendChild(li); boxes.push(ck);
      placeView.set(id, { name: p.name, at: { x: p.x, z: p.z }, view: async () => bridgeView(p) });
    }
    document.getElementById('bridgesect').hidden = false; showRow(); sync();
    // the bridges tour (v1065, requested: "I think we should offer a bridges tour"): the big ones (those drawn as
    // themselves, with their towers, cables, arches or trusses), else all of them, ticked alone and flown
    const tourBtn = document.getElementById('bridgetour'), big = B.places.filter(p => p.big), list = big.length >= 2 ? big : B.places;
    if (tourBtn && list.length >= 2 && !EMPTY) {
      tourBtn.textContent = `✈ Bridges tour (${list.length})`; tourBtn.hidden = false;
      tourBtn.addEventListener('click', () => {
        const ids = new Set(list.map(p => 'bridge:' + p.name));
        for (const c of boxes) c.checked = ids.has(c.dataset.id);
        planCustom = false; sync(); go.click();   // (the shortest round, whatever order you'd made)
      });
    }
  };
  if (bridges) onBridges(bridges);
  // Landing spots (v1056): the bay's own (regions3d.js) and the ones you add (＋, then a tap on land); a tick makes
  // her come down there on the way, sit a few seconds and lift off again; a click flies you to look at it
  // a name edited in place (v1071; v1076 for the landing spots you've added too, requested: "We need to be able to edit
  // place names we've added"): the button becomes a text box; Enter (or away) keeps it, Esc doesn't
  const editInPlace = (btn, value, save, emptyOk = false) => {
    const inp = document.createElement('input'); inp.type = 'text'; inp.value = value; inp.maxLength = 60; inp.setAttribute('aria-label', 'Its name');
    let done = false;
    const finish = keepIt => { if (done) return; done = true; const v = inp.value.trim(); save(keepIt && (v || emptyOk) ? v : null); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') finish(true); else if (e.key === 'Escape') { e.stopPropagation(); finish(false); } });
    inp.addEventListener('blur', () => finish(true));
    btn.replaceWith(inp); inp.focus(); inp.select(); inp.scrollIntoView({ block: 'nearest' });
  };
  // a place of yours as spoken, with the town it's in or by (v1077, requested: "instead of just saying a named location,
  // like Ned and Mary's place, say Ned and Mary's place in Bass Harbor"): the nearest town within 5 km, unless the name
  // already has it. Only on the same land as the town (v1078: "Crow island, and every island, is a place unto itself.
  // It's not 'in Islesford'"): the chart's land polygons (land.geojson), the town's being the one most of its box is
  // on; a place on the water, only with a town within 2 km
  let landPolys = null;
  getJSON(`./data/regions/${RID}/land.geojson`).then(fc => {
    landPolys = (fc.features || []).filter(f => f.geometry?.type === 'Polygon').map(f => {
      const R = f.geometry.coordinates; let w = 180, s = 90, e = -180, n = -90;
      for (const [x, y] of R[0]) { if (x < w) w = x; if (x > e) e = x; if (y < s) s = y; if (y > n) n = y; }
      return { R, b: [w, s, e, n] };
    });
    // the chart cuts big islands into pieces at its cells' edges (Mount Desert is several): pieces that share a corner
    // are one landmass (v1081)
    const root = P => { while (P.up !== P) P = P.up = P.up.up; return P; }, corner = new Map();
    for (const P of landPolys) P.up = P;
    for (const P of landPolys) for (const ring of P.R) for (const [x, y] of ring) {
      const k = `${Math.round(x * 5000)},${Math.round(y * 5000)}`, Q = corner.get(k);
      if (!Q) corner.set(k, P); else { const a = root(P), b = root(Q); if (a !== b) a.up = b; }
    }
    for (const P of landPolys) P.mass = root(P);
    try { drawMine(); } catch (_) {}   // (My places' towns, now they can be worked out)
  }).catch(() => { landPolys = []; });
  const inRing = (x, y, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const landmassAt = (lon, lat) => landPolys?.find(P => lon >= P.b[0] && lon <= P.b[2] && lat >= P.b[1] && lat <= P.b[3] && inRing(lon, lat, P.R[0]) && !P.R.slice(1).some(h => inRing(lon, lat, h)))?.mass || null;
  const townLand = t => {   // (worked out once a town)
    if (t.land !== undefined || !landPolys) return t.land;
    const [w, s, e, n] = t.bbox, count = new Map();
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const P = landmassAt(w + (e - w) * (i + 0.5) / 9, s + (n - s) * (j + 0.5) / 9); if (P) count.set(P, (count.get(P) || 0) + 1); }
    return t.land = [...count].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  };
  // the villages too (v1078, requested: "ted and julias' place is in Bernard … Lucy's place is also in Bernard"): the
  // chart's built-up areas (BUAARE: Bernard, Manset, West Tremont…) beside the towns in the list; the nearest on the
  // same land wins (a village within 3 km, a town within 5)
  let villages = null;
  const inTown = ([lon, lat]) => townList.some(t => lon >= t.bbox[0] && lon <= t.bbox[2] && lat >= t.bbox[1] && lat <= t.bbox[3]);   // (Manset is Southwest Harbor's: v1081)
  const villageList = () => villages || (villages = placesGJ.features.filter(f => f.properties?.objtype === 'BUAARE' && f.properties.name && f.geometry?.type === 'Point' && inBay(f.geometry.coordinates) && !inTown(f.geometry.coordinates))
    .map(f => { const [lon, lat] = f.geometry.coordinates; return { name: f.properties.name, x: wx(lon), z: wz(lat), lon, lat }; }));
  // (v1081: "Ned and Mary's place is in Bass Harbor. Cartwright's place is in Southwest Harbor"; "Crow Island is its
  // own place"): a name that's a place itself (an island, a ledge, a point…) has no town; a village wins over a town in
  // the list only when it's less than half as far; and the town you set for a place (My places: its "in …") is the one)
  const SELF_PLACE = /\b(island|isle|islet|islands|ledges?|rocks?|point|head|neck|cove|harbou?r|mountain|hill|bar|reach|thorofare|lake|pond)\b/i;
  const townFor = at => {
    if (!landPolys) return null;
    const mine = landmassAt(lonOf(at.x), latOf(at.z)), ok = c => c.d <= c.max && (mine ? c.land() === mine : c.d <= 1200);   // (an island of its own, or out on the water)
    const town = townList.map(t => ({ name: t.short.replace(/ (village|waterfront)$/i, ''), d: Math.hypot(t.x - at.x, t.z - at.z), max: 5000, land: () => townLand(t) })).filter(ok).sort((a, b) => a.d - b.d)[0];
    const vill = villageList().map(v => ({ name: v.name, d: Math.hypot(v.x - at.x, v.z - at.z), max: 3000, land: () => v.land !== undefined ? v.land : (v.land = landmassAt(v.lon, v.lat)) })).filter(ok).sort((a, b) => a.d - b.d)[0];
    return (vill && (!town || vill.d < town.d * 0.5) ? vill : town)?.name || null;
  };
  // a name with a village's own in it, the village within 3 km (Manset too, though it's in Southwest Harbor's box), is in
  // that village (v1096, reported: "manset house is in manset")
  const namesVillage = (name, at) => placesGJ.features.some(f => f.properties?.objtype === 'BUAARE' && f.properties.name && f.geometry?.type === 'Point'
    && new RegExp(`\\b${f.properties.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(name) && Math.hypot(wx(f.geometry.coordinates[0]) - at.x, wz(f.geometry.coordinates[1]) - at.z) < 3000);
  const withTown = (name, at, set) => {
    if (set !== undefined) return set ? `${name} in ${set}` : name;   // (yours: as you set it; '' for none)
    if (SELF_PLACE.test(name)) return name;
    if (namesVillage(name, at)) return name;   // ("Manset House" is in Manset, not Southwest Harbor: v1096)
    const tn = townFor(at);
    return !tn || name.toLowerCase().includes(tn.toLowerCase()) ? name : `${name} in ${tn}`;
  };
  const landUl = document.getElementById('landings'), landAdd = document.getElementById('landadd');
  const landId = l => `land:${l.lon.toFixed(5)},${l.lat.toFixed(5)}`;
  let landDrawn = false;
  const drawLandings = () => {
    const was = new Set(landDrawn ? ticked() : saved.ticked || []); landDrawn = true;
    for (const c of landUl.querySelectorAll('input')) boxes.splice(boxes.indexOf(c), 1);
    landUl.textContent = '';
    for (const l of [...(REG.landings || []), ...myLandings]) {
      const id = landId(l), spot = spotOf(l.name, l.lon, l.lat), mine = myLandings.includes(l);
      const li = document.createElement('li'), b = document.createElement('button'), ck = document.createElement('input');
      b.type = 'button'; b.textContent = l.name; b.title = `Fly to ${l.name}`; b.dataset.id = id;
      b.addEventListener('click', () => { markCurrent(id); foldPanel(true); flyTo({ x: spot.x, z: spot.z, dist: 450, tilt: 55 * DEG, az: view.az }, 3200); });
      ck.type = 'checkbox'; ck.dataset.id = id; ck.setAttribute('aria-label', `Land at ${l.name} on the way`); ck.title = 'Land here on the way (▶ Fly, below)';
      ck.checked = was.has(id) || !!l.justAdded; delete l.justAdded; ck.addEventListener('change', sync);
      li.append(ck, b);
      if (mine) {
        const ed = document.createElement('button'); ed.type = 'button'; ed.className = 'rm'; ed.textContent = '✎'; ed.title = `Rename ${l.name}`;
        ed.addEventListener('click', () => editInPlace(b, l.name, v => {
          if (v) { const was = ck.checked; l.name = v; l.justAdded = was; }   // (keeps its tick: same spot, same id)
          drawLandings(); sync();
        }));
        const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'rm'; rm.textContent = '✕'; rm.title = `Forget ${l.name}`;
        rm.addEventListener('click', () => { myLandings = myLandings.filter(m => m !== l); drawLandings(); sync(); });
        li.append(ed, rm);
      }
      landUl.appendChild(li); boxes.push(ck);
      placeView.set(id, { name: l.name, at: { x: spot.x, z: spot.z }, spot, say: l.say, about: l.about, mine });
    }
  };
  if (!EMPTY) { document.getElementById('landsect').hidden = false; landAdd.hidden = false; drawLandings(); showRow(); sync(); }
  // lakes and ponds (v1087): fly to one, or tick it to fly over it on the way
  if (lakes.length && !EMPTY) {
    const lakeUl = document.getElementById('lakes'), was = new Set(saved.ticked || []);
    for (const l of lakes) {
      const id = `lake:${l.name}`, li = document.createElement('li'), b = document.createElement('button'), ck = document.createElement('input');
      l.click = () => { markCurrent(id); foldPanel(true); flyTo({ x: l.x, z: l.z, dist: 1000, tilt: 60 * DEG, az: view.az }, 3200); };
      b.type = 'button'; b.textContent = l.name; b.title = `Fly to ${l.name}`; b.dataset.id = id; b.addEventListener('click', l.click);
      ck.type = 'checkbox'; ck.dataset.id = id; ck.setAttribute('aria-label', `Fly over ${l.name} on the way`); ck.title = 'Fly over it on the way (▶ Fly, below)';
      ck.checked = was.has(id); ck.addEventListener('change', sync);
      li.append(ck, b); lakeUl.appendChild(li); boxes.push(ck);
      placeView.set(id, { name: l.name, at: { x: l.x, z: l.z }, spot: null, low: true });
    }
    document.getElementById('lakesect').hidden = false; lblTick = 0; showRow(); sync();
  }
  // (v1276, asked: "I can't even find the Rockland Public Library") the libraries you can walk into: one tap and you're at
  // its front door, at street level, facing it
  if (!EMPTY) {
    const [w0, s0, e0, n0] = OVERVIEW, libUl = document.getElementById('libs'), inBox = L => L.lon > w0 && L.lon < e0 && L.lat > s0 && L.lat < n0, here = LIBRARIES.filter(inBox);
    for (const { town, Ls } of insideTowns()) {   // (v1291) by town, and straight inside
      const mine = Ls.filter(inBox); if (!mine.length) continue;
      const hl = document.createElement('li'); hl.className = 'libtown'; hl.textContent = town; libUl.appendChild(hl);
      for (const L of mine) {
        const li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.textContent = libLabel(L); b.title = `Go inside ${libLabel(L)}`;
        b.addEventListener('click', () => { foldPanel(true); teleportInside(L); }); li.append(b); libUl.appendChild(li);
      }
    }
    if (here.length) document.getElementById('libsect').hidden = false;
  }
  landAdd.addEventListener('click', () => startPick('touch'));
  // My places (v1071): kept for each bay; a tick makes it a stop (on land, she can land there: the Flight plan)
  const mineUl = document.getElementById('mine'), mineAdd = document.getElementById('mineadd'), MINE_KEY = `audiochart-bay3d-myplaces-${RID}`;
  let myPlaces = []; try { myPlaces = JSON.parse(localStorage.getItem(MINE_KEY) || '[]').filter(p => p?.name && p.lon != null); } catch (_) {}
  let pending = null;   // (one being placed: tapped, its name not yet given)
  const mineId = p => p.id || (p.id = `mine:${p.lon.toFixed(5)},${p.lat.toFixed(5)}`);   // (where it was first put: it keeps its tick and Land/Over when dragged, v1072)
  const onLand = (lon, lat) => heightAt(lon, lat) > 0.5 || !!deckAt(wx(lon), wz(lat));
  const saveMine = () => { try { localStorage.setItem(MINE_KEY, JSON.stringify(myPlaces.map(p => ({ id: mineId(p), name: p.name, lon: p.lon, lat: p.lat, ...(p.town !== undefined ? { town: p.town } : {}), ...(p.note ? { note: p.note } : {}) })))); } catch (_) {} };
  const flyToMine = p => { markCurrent(mineId(p)); foldPanel(true); flyTo({ x: wx(p.lon), z: wz(p.lat), dist: 700, tilt: 60 * DEG, az: view.az }, 3200); };
  // the ground under a screen point (the ray walked down to the land's height there)
  const groundUnder = (cx, cy) => {
    let p = groundAt(cx, cy); if (!p) return null;
    for (let i = 0; i < 3; i++) { const v = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -Math.max(0, heightAt(lonOf(p[0]), latOf(p[1])))), new THREE.Vector3()); if (!v) break; p = [v.x, v.z]; }
    return p;
  };
  // its label on the map: a tap flies there, a drag moves it (kept, and its stop with it, when let go)
  const renameMine = p => { foldPanel(false); mineUl.querySelector(`button.ed[data-id="${CSS.escape(mineId(p))}"]`)?.click(); };   // (a double-click on its label)
  const markOf = (p, click) => ({ text: '📍 ' + p.name, town: p.town, x: wx(p.lon), z: wz(p.lat), y: Math.max(0, heightAt(p.lon, p.lat)) + 6, click, el: p._el || null, rename: click && (() => renameMine(p)),
    drag: click && { start: el => { p._el = el; }, move: (cx, cy) => { const g = groundUnder(cx, cy); if (g) { p.lon = lonOf(g[0]); p.lat = latOf(g[1]); refreshMarks(); } }, end: () => { p._el = null; saveMine(); drawMine(); sync(); } } });
  const refreshMarks = () => { myMarks = [...myPlaces.map(p => markOf(p, () => flyToMine(p))), ...(pending ? [markOf({ ...pending, name: pending.name || 'here' })] : [])]; lblTick = 0; };
  let mineDrawn = false;
  const drawMine = () => {
    const was = new Set(mineDrawn ? ticked() : saved.ticked || []); mineDrawn = true;
    for (const c of mineUl.querySelectorAll('input[type=checkbox]')) boxes.splice(boxes.indexOf(c), 1);
    mineUl.textContent = '';
    for (const p of myPlaces) {
      const id = mineId(p), li = document.createElement('li'), b = document.createElement('button'), ck = document.createElement('input');
      b.type = 'button'; b.textContent = p.name; b.title = `Fly to ${p.name}`; b.dataset.id = id;
      b.addEventListener('click', () => flyToMine(p));
      ck.type = 'checkbox'; ck.dataset.id = id; ck.setAttribute('aria-label', `Fly to ${p.name} on the way`); ck.title = 'A stop on the way (▶ Fly, below)';
      ck.checked = was.has(id) || !!p.justAdded; delete p.justAdded; ck.addEventListener('change', sync);
      const ed = document.createElement('button'); ed.type = 'button'; ed.className = 'rm ed'; ed.dataset.id = id; ed.textContent = '✎'; ed.title = `Rename ${p.name}`;
      ed.addEventListener('click', () => editInPlace(b, p.name, v => { if (v) { p.name = v; saveMine(); } drawMine(); sync(); }));
      const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'rm'; rm.textContent = '✕'; rm.title = `Forget ${p.name}`;
      rm.addEventListener('click', () => { myPlaces = myPlaces.filter(m => m !== p); delete planMode[id]; saveMine(); drawMine(); sync(); });
      // its town as spoken ("in Bass Harbor"): a click to set it yourself, or clear it for none (v1081)
      const at = { x: wx(p.lon), z: wz(p.lat) }, auto = SELF_PLACE.test(p.name) ? null : townFor(at);
      const tw = document.createElement('button'); tw.type = 'button'; tw.className = 'rm town';
      tw.textContent = p.town !== undefined ? (p.town ? `in ${p.town}` : 'no town') : auto ? `in ${auto}` : '+ town';
      tw.title = `Said as "${withTown(p.name, at, p.town)}": click to set its town (clear it for none)`;
      tw.addEventListener('click', () => editInPlace(tw, p.town ?? auto ?? '', v => { if (v !== null) { p.town = v; saveMine(); } else if (p.town === undefined) { /* (Esc: as it was) */ } drawMine(); sync(); }, true));
      // a note of yours about it, said first on the way there (v1084, requested: "Mention how Julia Child used to summer at
      // Lucy's place"): 📝, typed in place; empty for none
      const nt = document.createElement('button'); nt.type = 'button'; nt.className = 'rm note' + (p.note ? ' has' : ''); nt.textContent = '📝';
      nt.title = p.note ? `Said on the way: "${p.note}" (click to change)` : 'Write a note, said on the way there';
      nt.addEventListener('click', () => editInPlace(nt, p.note || '', v => { if (v !== null) { p.note = v || undefined; saveMine(); } drawMine(); sync(); }, true));
      li.append(ck, b, tw, nt, ed, rm); mineUl.appendChild(li); boxes.push(ck);
      placeView.set(id, { name: p.name, at: { x: wx(p.lon), z: wz(p.lat) }, spot: onLand(p.lon, p.lat) ? spotOf(p.name, p.lon, p.lat) : null, mine: true, town: p.town, about: p.note });
    }
    refreshMarks();
  };
  if (!EMPTY) { document.getElementById('minesect').hidden = false; mineAdd.hidden = false; drawMine(); showRow(); sync(); }
  mineAdd.addEventListener('click', () => startPick('label'));
  // while she flies, the screen is cleared of everything but the bar (and the app's own controls round Bird's-eye)
  const setFlying = on => {
    document.body.classList.toggle('flying', on);
    if (params.get('embed')) try { parent.document.getElementById('app')?.classList.toggle('flyover-on', on); } catch (_) {}
  };
  fly = makeFlyover({ view, bar: document.getElementById('flybar'), camera, scene, brgTxt: magTxt, groundY: (x, z) => Math.max(0, heightAt(lonOf(x), latOf(z))), onEnd: () => { setFlying(false); if (rec) setTimeout(() => { if (!fly?.on()) stopRec(); }, 3000); },   // (a few seconds of her on the pad)
    voice: Voice,
    // what she passes, named on the way (v1076): the towns and harbors, the big bridges, the high summits (seen from
    // farther off), and My places
    landmarks: () => [
      ...townList.map(t => ({ name: t.name, x: t.x, z: t.z, r: 3500 })),
      ...(bridges?.places || []).filter(p => p.big).map(p => ({ name: p.name, x: p.x, z: p.z, r: 2500 })),
      ...places.filter(p => p.elev > 150).map(p => ({ name: p.n, x: p.x, z: p.z, r: 6000 })),
      ...lakes.map(l => ({ name: l.name, x: l.x, z: l.z, r: 2500 })),
      ...myMarks.filter(m => m.click).map(m => ({ name: withTown(m.text.replace(/^📍 /, ''), m, m.town), x: m.x, z: m.z, r: 2000 })),
    ] });
  addEventListener('pagehide', () => setFlying(false));   // (this view swapped for another mid-flight)
  // ── Recording a flight (v1080, requested: "there should be a button for saving a recording of a helicopter tour"):
  // ⏺ in the flight's bar (or Record it, ticked before ▶ Fly) records this tab, the labels and captions with the view,
  // after the browser's ask to share it; where a tab can't be recorded (a phone), the 3D view alone. It stops a few
  // seconds after she lands (or at ● again) and the video goes to Downloads. ──
  const recBtn = document.querySelector('#flybar .fly-rec'), recCk = document.getElementById('flyrec');
  let rec = null;
  const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const recType = () => ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported?.(t)) || '';
  const showRec = () => {
    if (!recBtn) return;
    recBtn.classList.toggle('on', !!rec); recBtn.textContent = rec ? `● ${mmss((performance.now() - rec.t0) / 1000)}` : '⏺';
    recBtn.title = rec ? 'Stop recording and save the video' : 'Record this flight as a video (saved to Downloads when it ends)';
  };
  const saveRec = (chunks, type) => {
    if (!chunks.length) return;
    const blob = new Blob(chunks, { type }), ext = /mp4/.test(type) ? 'mp4' : 'webm', d = new Date(), two = n => String(n).padStart(2, '0');
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `${TED ? "Ted's Birdseye" : "Bird's-eye"} flight, ${REG.short}, ${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}.${two(d.getMinutes())}.${ext}`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  async function startRec() {
    if (rec) return true;
    let stream = null;
    try {
      if (navigator.mediaDevices?.getDisplayMedia) stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include', surfaceSwitching: 'exclude' });
    } catch (err) { if (err?.name === 'NotAllowedError' || err?.name === 'AbortError') return false; }   // (you said no: she flies unrecorded)
    if (!stream) { try { stream = renderer.domElement.captureStream(30); } catch (_) { return false; } }
    // the sound: the narrator's own voice (v1083), straight from the page's audio; the system voice can't be recorded
    let voiceTrack = null; try { voiceTrack = Voice.stream().getAudioTracks()[0]; } catch (_) {}   // (silent until she speaks: the voice may still be on its way)
    const both = new MediaStream([...stream.getVideoTracks(), ...(voiceTrack ? [voiceTrack] : [])]);
    const type = recType(); let mr;
    const stopVideo = () => stream.getTracks().forEach(t => t.stop());   // (not the voice's track: it's kept for next time)
    try { mr = new MediaRecorder(both, type ? { mimeType: type, videoBitsPerSecond: 5e6 } : undefined); } catch (_) { stopVideo(); return false; }
    const chunks = [];
    mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    mr.onstop = () => { stopVideo(); saveRec(chunks, mr.mimeType || type); };
    stream.getVideoTracks()[0]?.addEventListener('ended', () => stopRec());   // (sharing stopped from the browser's own bar)
    mr.start(1000);
    rec = { mr, t0: performance.now(), timer: setInterval(showRec, 500) }; showRec();
    return true;
  }
  function stopRec() { if (!rec) return; clearInterval(rec.timer); const r = rec; rec = null; try { if (r.mr.state !== 'inactive') r.mr.stop(); } catch (_) {} showRec(); }
  recBtn?.addEventListener('click', () => rec ? stopRec() : startRec());
  window.__bay3dRec = { start: startRec, stop: stopRec, on: () => !!rec };   // (for testing)
  // the take-off and landing rows, and picking a spot: Change, then a tap on the map (on land)
  const fromEl = document.getElementById('flyfrom'), toEl = document.getElementById('flyto'), pickBar = document.getElementById('flypick');
  const showSpots = () => {
    fromEl.textContent = fromSpot ? `From ${fromSpot.name}` : 'No take-off spot'; fromEl.title = fromEl.textContent;
    toEl.textContent = toSpot === 'none' ? 'Stays up at the end' : toSpot === 'start' ? 'Lands back where she started' : `Lands at ${toSpot.name}`; toEl.title = toEl.textContent;
    fly.setSpots(fromSpot, landAt()); sync();
  };
  const pickBtn = (b, label, fn) => { b.hidden = !label; b.textContent = label || ''; b.onclick = () => { fn(); stopPick(); }; };
  const nameIn = pickBar.querySelector('.pick-name');
  function stopPick() { picking = null; pickBar.hidden = true; nameIn.hidden = true; if (pending) { pending = null; refreshMarks(); } }
  // a label's name, once its spot is tapped (another tap moves it); Enter or Save keeps it
  const saveLabel = () => {
    const name = nameIn.value.trim(); if (!pending) return;
    if (!name) { nameIn.focus(); return; }
    myPlaces.push({ name, lon: pending.lon, lat: pending.lat, justAdded: true }); saveMine(); pending = null;
    stopPick(); drawMine(); sync(); foldPanel(false);
  };
  nameIn.addEventListener('keydown', e => { if (e.key === 'Enter') saveLabel(); });
  nameIn.addEventListener('input', () => { if (pending) { pending.name = nameIn.value.trim(); refreshMarks(); } });
  function startPick(which) {
    picking = which; foldPanel(true);
    pickBar.querySelector('.fly-text').textContent = which === 'from' ? 'Tap the map where she should take off' : which === 'touch' ? 'Tap the map where she should land on the way' : which === 'label' ? 'Tap the map where the label goes (land or water)' : 'Tap the map where she should land';
    nameIn.hidden = true;
    const [a, b] = [pickBar.querySelector('.pick-a'), pickBar.querySelector('.pick-b')];
    if (which === 'from') {   // (the bay's airports, but the one she's at now)
      const other = bases.filter(s => s !== fromSpot);
      [a, b].forEach((btn, i) => pickBtn(btn, other[i] ? `Use ${other[i].short || other[i].name.replace(/^the /, '')}` : '', () => { fromSpot = other[i]; showSpots(); }));
    }
    else if (which === 'touch' || which === 'label') { pickBtn(a, '', null); pickBtn(b, '', null); }
    else { pickBtn(a, toSpot !== 'start' ? 'Back to the start' : '', () => { toSpot = 'start'; showSpots(); }); pickBtn(b, toSpot !== 'none' ? 'Stay up' : '', () => { toSpot = 'none'; showSpots(); }); }
    pickBar.hidden = false;
  }
  pickBar.querySelector('.pick-x').addEventListener('click', stopPick);
  addEventListener('keydown', e => { if (e.key === 'Escape' && picking) stopPick(); });
  document.getElementById('flyfrompick').addEventListener('click', () => startPick('from'));
  document.getElementById('flytopick').addEventListener('click', () => startPick('to'));
  // a tap while picking: the ground there (the ray walked down to the land's height), on land, named for the
  // nearest town (or the heliport, if it's there)
  pickAt = (cx, cy) => {
    const p = groundUnder(cx, cy); if (!p) return;
    const lon = lonOf(p[0]), lat = latOf(p[1]);
    if (picking === 'label') {   // My places: here, land or water; now its name
      pending = { lon, lat, name: nameIn.value.trim() }; refreshMarks();
      pickBar.querySelector('.fly-text').textContent = 'Its name? (tap again to move it)';
      const [a, b] = [pickBar.querySelector('.pick-a'), pickBar.querySelector('.pick-b')];
      a.hidden = false; a.textContent = 'Save'; a.onclick = saveLabel; b.hidden = true;
      if (nameIn.hidden) { nameIn.value = ''; nameIn.hidden = false; }
      nameIn.focus(); return;
    }
    if (heightAt(lon, lat) <= 0.5 && !deckAt(p[0], p[1])) { pickBar.querySelector('.fly-text').textContent = 'That’s water: tap a spot on land'; return; }
    let name;
    const base = bases.find(b => Math.hypot(p[0] - b.x, p[1] - b.z) < 400);
    if (base) name = base.name;
    else {   // the nearest charted place name within 3 km, else the nearest town within 10
      const pl = places.map(q => ({ n: q.n, d: Math.hypot(p[0] - q.x, p[1] - q.z) })).sort((a, b) => a.d - b.d)[0];
      const tn = townList.map(t => ({ n: t.short, d: Math.hypot(p[0] - wx((t.bbox[0] + t.bbox[2]) / 2), p[1] - wz((t.bbox[1] + t.bbox[3]) / 2)) })).sort((a, b) => a.d - b.d)[0];
      const near = pl && pl.d < 3000 ? pl : tn && tn.d < 10000 ? tn : null;
      name = near ? `a spot near ${near.n}` : 'a spot you picked';
    }
    if (picking === 'touch') {   // a new landing spot, ticked
      let n = name, k = 2; while ([...(REG.landings || []), ...myLandings].some(l => l.name === n)) n = `${name} (${k++})`;
      myLandings.push({ name: n, lon, lat, justAdded: true }); drawLandings(); stopPick(); sync(); return;
    }
    const spot = bases.find(b => b.name === name) || spotOf(name, lon, lat);
    if (picking === 'from') fromSpot = spot; else toSpot = spot;
    stopPick(); showSpots();
  };
  showSpots();
  const azTo = (a, b) => Math.atan2(b.x - a.x, -(b.z - a.z));
  // what's said about a place on the way there (v1082, requested: "On the way to a place, say as much as you have time
  // to say about that place. Keep it interesting, talking about history, geographical features"): the app's History,
  // Island Info, Geology and Paintings entries (data/documents.geojson) within 3 km of it, the nearer and the more
  // historical first, whole sentences, as many as fit the time; none said twice in a flight
  let docs = null;
  const sentencesOf = b => b.replace(/https?:\/\/\S+/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#*_]/g, '').replace(/\s+/g, ' ').trim().split(/(?<!\b(?:[A-Z]|Mr|Mrs|Ms|Dr|St|Mt|Capt|Gen|Lt|Col|Rev|Jr|Sr|No|vs)\.)(?<=[.!?])\s+(?=["“‘(A-Z0-9])/);   // (not after U.S., Mt.…: v1084)
  const loadDocs = () => docs || (docs = getJSON('./data/documents.geojson').then(fc => (fc.features || [])
    .filter(f => ['history', 'island-info', 'geology', 'paintings'].includes(f.properties?.category) && f.geometry?.type === 'Point' && f.properties.body && inBay(f.geometry.coordinates))
    .map(f => { const [lon, lat] = f.geometry.coordinates, title = (f.properties.title || '').trim(), look = f.properties.look; return { x: wx(lon), z: wz(lat), cat: f.properties.category, look, topic: look && title.replace(/,[^,]*$/, ''), sentences: [...(title ? [/[.!?]$/.test(title) ? title : title + '.'] : []), ...sentencesOf(f.properties.body)] }; })).catch(() => []));   // (its title first, so you know what it's about: v1084)
  const CAT_M = { history: 0, 'island-info': 400, geology: 800, paintings: 1000 };   // (how much nearer the others must be to come first)
  // (lead: the place's own words first, v1084: a landing spot's about, or the note you've written for a place of yours)
  // (an entry with a "look" names the spot to look at: its title's topic, then "Look to the right toward the Seawall
  // picnic area", the side from side(x, z), v1096, requested: "you should say 'Look to right towards the Sea Wall Picnic area'")
  const aboutPlace = (D, at, used, lead) => (sec, side) => {
    const near = D.map(d => ({ d, dist: Math.hypot(d.x - at.x, d.z - at.z) })).filter(o => o.dist < 3000 && !used.has(o.d)).sort((a, b) => a.dist + CAT_M[a.d.cat] - b.dist - CAT_M[b.d.cat]);
    let words = Math.floor(sec * 2.6); const out = [];
    if (lead) for (const t of sentencesOf(lead)) { const w = t.split(' ').length; if (w > words && out.length) break; out.push(t); words -= w; }   // (its first sentence whatever the time)
    for (const { d } of near) {
      const take = [];
      const sd = d.look && side?.(d.x, d.z);
      for (const t of sd ? [`${d.topic}.`, `Look ${sd === 'ahead' ? 'ahead' : `to the ${sd}`} toward ${d.look}.`, ...d.sentences.slice(1)] : d.sentences) { const w = t.split(' ').length; if (w > words) break; take.push(t); words -= w; }
      if (take.length) { used.add(d); out.push(...take); }
      if (words < 12) break;
    }
    return out.join(' ');
  };
  // a vessel as a stop: the camera keeps up with her, and a live one's card opens while we're there
  const shipStop = (v, prev) => {
    const az = azTo(prev, v), dist = clamp(vLen(v) * 7, 260, 900);
    const kind = v.kind === 'ais' ? (v.what || 'vessel').toLowerCase() : v.kind === 'ferry' ? 'ferry' : 'cruise ship';
    return {
      name: `${vName(v)} (${kind})`, x: v.x, z: v.z, hold: 6, ship: true,
      say: v.kind === 'ais' ? `${vName(v)}${v.what ? `, ${v.what.toLowerCase()}` : ''}` : v.kind === 'ferry' ? `${vName(v)}, ${v.label.toLowerCase()}` : v.label,
      target: () => (v.on && (live.includes(v) || traffic.includes(v))) ? { x: v.x, z: v.z, dist, tilt: 64 * DEG, az } : null,
      onArrive: () => { if (v.kind === 'ais') showCard(v); },
      onLeave: () => { if (cardV === v && aisCard) { aisCard.hidden = true; cardV = null; } },
    };
  };
  // the biggest ship within reach of a leg (a mile, or more on a long one), one a leg, and one for every two places
  // (the places are the tour; four ships at most)
  const withShips = (stops, from) => {
    const cands = [...live.filter(v => v.on && !v.ashore), ...traffic.filter(v => v.on)].filter(v => vLen(v) >= 15), used = new Set(), out = [];
    const most = Math.min(4, Math.max(1, Math.ceil(stops.length / 2)));
    const score = v => vLen(v) * ((v.kind === 'ais' ? v.A.sog > 0.5 : v.st?.moving ?? true) ? 2 : 1);   // (one under way before one tied up)
    let prev = from;
    for (const S of stops) {
      const reach = Math.max(1800, Math.hypot(S.x - prev.x, S.z - prev.z) * 0.12);
      const v = used.size < most && cands.filter(v => !used.has(v)).map(v => ({ v, ...offLeg(v, prev, S) })).filter(o => o.d < reach && o.u > 0.1 && o.u < 0.9).sort((a, b) => score(b.v) - score(a.v))[0]?.v;
      if (v) { used.add(v); out.push(shipStop(v, prev)); }
      out.push(S); prev = S;
    }
    return out;
  };
  go.addEventListener('click', async () => {
    const ids = planIds(); if (!ids.length) return;   // (in the Flight plan's order: v1071)
    if (talkCk.checked) Voice.unlock();   // (the click lets the page's sound start)
    if (recCk?.checked) await startRec();   // (first, while the click still counts: the browser asks to share the tab)
    // the narrator's voice (v1083): ready, or got ready (the first time, ~90 MB, the bar counting); recording waits for
    // it (its sound is what's recorded), else she sets off in a couple of seconds with the system voice meanwhile
    if (talkCk.checked && !Voice.state().failed && !Voice.ready()) {
      const was = go.textContent, shown = p => { go.textContent = `Getting the narrator's voice ready… ${Math.round(p * 100)}%`; };
      go.disabled = true; shown(0);
      const got = Voice.load(shown);
      await (recCk?.checked ? got : Promise.race([got, new Promise(r => setTimeout(r, 2500))]));
      go.textContent = was;
    }
    go.disabled = true; go.textContent = 'Getting ready…';
    const from = fromSpot ? { x: fromSpot.x, z: fromSpot.z } : { x: view.x, z: view.z };
    const D = talkCk.checked ? await loadDocs() : [], used = new Set();
    const stops = []; let prev = from;
    for (const id of ids) {
      const P = placeView.get(id);
      const sayName = P.mine ? withTown(P.name, P.at, P.town) : undefined;   // (yours: "Ned and Mary's place in Bass Harbor", v1077)
      const about = D.length || P.about ? aboutPlace(D, P.at, used, P.about) : null;
      if (modeOf(id) === 'land') { stops.push({ name: P.say || `Landing at ${P.name}`, say: P.say || `Landing at ${sayName || P.name}`, sayName, about, touch: true, spot: P.spot, x: P.spot.x, z: P.spot.z }); prev = P.spot; continue; }
      // (a spot flown over: looked at the way she comes in; a lake lower, ~650 ft up, v1096, reported: "It was really hard
      // to see Echo Lake. You'll have to fly lower down")
      const tv = P.view ? await P.view() : { x: P.at.x, z: P.at.z, dist: P.low ? 450 : 700, tilt: (P.low ? 64 : 60) * DEG, az: azTo(prev, P.at) };
      stops.push({ name: P.name, sayName, about, x: tv.x, z: tv.z, hold: 5, target: () => tv }); prev = tv;
    }
    let order = stops;
    if (shipsCk.checked) order = withShips(order, from);
    if (nest.on) leaveRide();
    markCurrent(null); anim = null; foldPanel(true);
    setFlying(true); fly.start(order, { talk: talkCk.checked });
    sync();
  });
}
// ── The overview map (v1062; overview2d.js), lower right: a tap there flies you to it (pausing a flyover) ──
try {
  const cb = campusP && (await campusP).box;
  makeOverview({ el: document.getElementById('ovmap'), rid: RID, campus: cb && { url: `./data/landmarks/${REG.campus}-campus.png`, box: cb }, box: cb ? [cb[0] - 0.001, cb[1] - 0.001, cb[2] + 0.001, cb[3] + 0.001] : REG.bay, view, wx, wz, lonOf, latOf, heliAt: () => fly?.heliAt() || (birdOn() ? bird.F : null),
    onPick: (x, z) => { fly?.pause(); anim = null; flyTo({ x, z, dist: view.dist, tilt: view.tilt, az: view.az }, 1800); } });
} catch (err) { console.warn('[bay3d] overview map', err); }
pondsP?.then(P => { if (!P) return;
  parkWater = P[0].makeParkWater({ scene, J: P[1], wx, wz, ground: drawnGround, sky, ripples: water.material.uniforms.normalSampler.value, light: () => dl, shade: SHADE, canopy: () => parkTrees?.U, hide: [water] }); try { updateCredit(); } catch (_) {}
  // (the sea's own mirror goes easy while a pond's is drawn: from in the park it's a sliver at the horizon)
  const sea = water.onBeforeRender; water.onBeforeRender = (...a) => { if (!parkWater.mirroring || pondFrame % 6 === 0 || camera.position.y > 400) sea(...a); };
}).catch(err => console.warn('[bay3d] park water', err));
let t = 0, lastCheck = -1, fpsN = 0, fpsT = performance.now(); window.__fps = 0;
// Going easy when idle (v1050, requested: "make it go easy when idle"): with no touch, mouse or key for 4 s, and
// nothing flying, following or riding, the scene is drawn 12 times a second instead of 60; the ships and cars
// still move, just in smaller steps. Any input brings back the full rate at once.
let lastInput = performance.now();
const woke = () => { lastInput = performance.now(); };
for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) addEventListener(ev, woke, { passive: true, capture: true });
const IDLE_MS = 4000, IDLE_STEP = 1000 / 12;
const busy = () => !!(eye?.goal || ground?.out || ground?.river || eye?.heli || (eye?.pod && eyeWheel.rate > 1) || drag || anim || follow || nest.on || fly?.on() || picking || walkKeys.size || ground?.turnTo != null || !!(ground?.v && (ground.v.go || ground.v.up || ground.v.turn)) || (ground?.route && !ground.route.arrived)) || performance.now() - lastInput < IDLE_MS;
const nextFrame = () => busy() ? requestAnimationFrame(frame) : setTimeout(() => requestAnimationFrame(frame), IDLE_STEP - 16);
function frame(now) {
  if (++fpsN === 60) { window.__fps = Math.round(60000 / (performance.now() - fpsT)); fpsN = 0; fpsT = performance.now(); }
  const dt = Math.min(0.1, clock.getDelta()); t += dt;
  stepAnim(now ?? performance.now());
  fly?.step(performance.now(), dt);
  if (heroDrift && (anim || follow || nest.on || document.body.classList.contains('flying'))) heroDrift = false;   // (a flight, a follow, a ride: the shot's over)
  if (heroDrift) { heroT += dt; view.az = REG.hero.az * DEG + 18 * DEG * Math.sin(heroT * 0.055); }   // (v1165: the opening shot swaying slowly, 18° each way, about two minutes a sway: it keeps its picture)
  // (v1215) at street level the camera is the walker's or the drone's from the start of the frame: placeCamera put it 900 m
  // off (eyeCamera's view.dist, for the tiles), so the buses, trains and planes thought you far and swelled to be seen
  if (!nest.on) { if (eye) { eyeCamera(); dropView(); } else { clampView(); placeCamera(); } }
  fly?.place(dt);   // the tour's helicopter, in front of the camera (v1048)
  if (t - lastCheck > 0.4) { lastCheck = t; syncTip(); updateTiles(); updatePatches(); parkRocks?.update(ground && eye ? { x: wx(eye.lon), z: wz(eye.lat), dist: view.dist, foot: true } : view); updateDetail(); updateTowns(); updateMarks(); updateHazards(); tracks?.update(view.x, view.z, view.dist); freeway?.near(view.x, view.z, view.dist); }
  // the wrecks blink (v932, requested): a bright orange glow, on for 0.6 s in every 1.2 s
  if (hazards.meshes.wreck) hazards.meshes.wreck.m.material.emissive.setHex(t % 1.2 < 0.6 ? 0xff6a1a : 0x000000);
  if (!drag && !anim) updateTrees(); else if (t - (TREES.lastMove || 0) > 0.25) { TREES.lastMove = t; updateTrees(); }
  if (EMPTY) stepWater(dt);
  water.position.set(view.x, EMPTY ? (waterLevel < 0 ? waterLevel * EXAG : waterLevel) : 0, view.z);
  if (EMPTY) { water.visible = waterLevel > WATER_MIN; env.foam.visible = false; }   // (the weather turns the whitecaps on in a breeze)
  sky.position.copy(camera.position);
  updateNight();
  updateWeather(dt, t); if (snow) updateSnow();
  updateFleet(dt);
  updateTraffic();
  bridges?.update(dt);   // the cars on them (v1043)
  moored?.update(camera.position);   // (v1321)
  eyeWheel?.update(camera.position);   // (v1331)
  banks?.update(camera.position); landmarks?.update(camera.position);   // (v1333)
  freeway?.update(dt);   // and on the freeways (v1145)
  updateLive(dt); air.update(dt, camera); rail.update(dt, camera); for (const ap of airports) ap.update(t);
  updateWaypoints();
  updateOwn(dt);
  updateWakes(dt);
  stepBird(dt);   // (v1345)
  if (nest.on) nestCamera();   // after every vessel has moved, yours too
  if (eye) { stepWalk(dt); eyeCamera(); dropView(); }   // (v1205) a walker's eye, over all
  if (nest.on || !rcEl?.hidden) drawRideChart();
  wildlife.update(dt, t, view, camera.position, { hidden: !!aboveFog || EMPTY || (nest.on && isMover(nest.v)) || (!!follow && isMover(follow)),   // (v1148, asked: "We don't need seagulls over non-boat things": none round a train or plane you're riding or following)
    night: env.C.time === 'night', boat: (own.ext || own.r) ? own : null, scale: d => clamp(d / 35, 3, 8), nearWater });
  syncFollowHud(); updateFixLines(); updateVector(); updateBuoyF(); updateGauge(); updateCurrents(); updateRadar(); updateClouds();
  if (follow && !anim && !nest.on) { const k = Math.min(1, dt * 4); view.x += (follow.x - view.x) * k; view.z += (follow.z - view.z) * k; }
  if (parkWater) { pondFrame++; parkWater.update(camera, dt, { wind: clamp(0.35 + env.W.speed * 0.6, 0.4, 1.4), show: view.dist < DETAIL_BELOW * 2 && !subway.active }); if (!subway.active) parkWater.before(renderer, scene, camera); }   // (v1344)
  stepCrisp(busy());
  if (subway.active) subway.render(renderer, camera); else renderer.render(scene, camera);
  if (wantPhoto) photoNow();
  { const gv = nest.on ? (nest.mode === 'drone' ? nest.v : null) : follow;   // (v1150) her ghost, from the Drone or following her, while she's underground
    if (gv?.kind === 'rail' && gv.under && !subway.active) subway.ghost(renderer, camera, gv); }
  if (arriving.length || landed.length) arrive(RID === 'london' && dt > 0.05 ? 3 : 1);   // (London: more at once if frames are slow)
  updateLabels(); updateLiveMarks(); meDot(); updateStreetSigns(performance.now()); updateReadout();
  nextFrame();
}
// Weather panel: in the readout box, top right; the forecast is for where you're looking
// choosing a time of day yourself (a Time button, N, Forecast now) takes the light back from the clock until you
// move the clock again (v975: after a clock change, lightForClock undid the choice within a second)
wxPanel = weatherPanel({ host: document.getElementById('scale'), panelParent: document.body, where: () => [lonOf(view.x), latOf(view.z)], pick: c => { if ('time' in c) simClock.light = false; applyConditions(c); } });
applyConditions(startConditions(params)); snowRow();
statusEl.hidden = true;
warm(scene).then(() => requestAnimationFrame(frame));
window.__bay3d = { get photoBusy() { return DET.busy; }, get photoOn() { return DET.on.value && DET.key; }, get snow() { return snow; }, setSnow, get drawn() { return { ...renderer.info.render, programs: renderer.info.programs.length, near: snow?.trees?.near.count, far: snow?.trees?.far.count }; },   // for AudioChart (returning to the chart where you were) and for testing
  get parkWater() { return parkWater; }, get parkBridges() { return parkBridges; }, drawnGround,
  // Clear Screen on the chart (v953): drop the route's waypoints and line, as the chart drops its routes
  clearRoute: () => { showRoute('', false); clearPins(); },
  dropPin,
  subway,   // (v1152, for testing: the station's layout)
  region: RID,
  // the bay a boat at (lon, lat) is in (v1089): this one while she's in it, else another the switch offers whose bay
  // holds her (a Virtual Journey sailing out of Penobscot into Casco Bay & Midcoast), else this one
  bayFor: (lon, lat) => {
    const inB = (b, lo, la) => lo >= b[0] && lo <= b[2] && la >= b[1] && la <= b[3];
    if (inB(BAY, lon, lat)) return RID;
    return regions3dOffered(RID).find(id => id !== RID && REGIONS3D[id].bay && inB(REGIONS3D[id].bay, lon, lat)) || RID;
  },
  // (v1170, for testing helm views) ride the first vessel whose kind, model or what matches re (moving and off the bank first)
  cpaLimits: o => Object.assign(CPA, o),   // (testing: wider limits, to see a warning on a quiet evening)
  cpa: () => cpaList.map(c => ({ n: vName(c.o), d: Math.round(c.d), t: Math.round(c.t), r: Math.round(c.r), brg: Math.round(c.brg), level: c.level })),   // (v1192, for testing the close-approach warnings)
  rideTest: (re, mode = 'helm') => { if (/^bowdoin$/i.test(re)) { ride(bowdoin, mode); return 'bowdoin'; } const r = new RegExp(re, 'i'), all = [...traffic, ...live].filter(v => (v.kind === "ais" ? vGroup(v).visible : !!v.st) && r.test(`${v.kind} ${v.model || ''} ${v.what || ''} ${v.A?.name || v.F?.name || ''}`));
    all.sort((a, b) => ((b.A?.sog ?? 5) > 1.5) - ((a.A?.sog ?? 5) > 1.5) || (b.reach ?? 999) - (a.reach ?? 999)); const v = all[0]; if (!v) return null; ride(v, mode); return `${v.kind} ${v.model || ''} ${v.A?.name || v.F?.name || ''}`; },
  nestInfo: () => { const v = nest.v; if (!v) return null; const g = vGroup(v), b = new THREE.Box3().setFromObject(g); return { mode: nest.mode, pitch: nest.pitch, helm: g.userData.helm, L: vLen(v), vis: g.visible, scale: g.scale.x, box: [b.min.y, b.max.y, b.min.z, b.max.z].map(n => +n.toFixed(1)), cam: camera.position.y.toFixed(1), bow: document.querySelector('#cockpit .whbow') ? 1 : 0 }; },
  heightAt: (lon, lat) => heightAt(lon, lat),   // (the land's height: design/sf/build_city_course.py, v1355)
  waterAt: (lon, lat) => isWater(wx(lon), wz(lat)),   // (for testing the chart's water, v1020)
  getView: () => ({ lat: latOf(view.z), lon: lonOf(view.x), dist: view.dist, az: view.az / DEG, tilt: view.tilt / DEG, following: follow === own }),
  // where your boat is on screen, [x, y] in this page's pixels, or null (for testing and the demo video)
  boatOnScreen: () => {
    if (!own.boat.group.visible) return null;
    const v = new THREE.Vector3(own.x, 6 * own.boat.group.scale.x, own.z).project(camera), r = renderer.domElement.getBoundingClientRect();
    return v.z < 1 ? [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height] : null;
  },
  // the chart's pan buttons and zoom slider, while this is open over it (v876): pan by a quarter of
  // the view's distance, relative to the screen (+dy = ahead in the picture); setDist keeps following
  pan: (dx, dy) => {
    stopFollow(); anim = null;
    const k = view.dist * 0.25 * Math.sin(Math.max(view.tilt, 0.3)) + view.dist * 0.1, fx = Math.sin(view.az), fz = -Math.cos(view.az);
    view.x += (Math.cos(view.az) * dx + fx * dy) * k; view.z += (Math.sin(view.az) * dx + fz * dy) * k; clampView();
  },
  // the chart's boat (v880): {lat, lon, h, kn, moving, routeId}, ~10 times a second; null hides her.
  // When she starts moving the view picks her up; the route she's on gets its waypoints.
  setBoat: b => {
    if (!b) { own.ext = null; own.boat.group.visible = !!own.r; return; }
    const first = !own.ext, h = Number.isFinite(b.h) ? b.h : own.ext?.h ?? own.h;
    own.ext = { x: wx(b.lon), z: wz(b.lat), h, kn: b.kn, moving: !!b.moving };
    if (first) own.h = h;
    if (b.routeId) {
      const c = routeChoices.find(c => c.id === b.routeId || c.id === 'sample:' + b.routeId || c.name === b.routeId);
      if (c && wpSel.value !== c.id) showRoute(c.id, false);
    }
    if (b.moving && !own.extMoving) followOwn();
    own.extMoving = !!b.moving;
  },
  followBoat: () => followOwn(),
  setDist: m => { if (anim) anim.to.dist = m; else view.dist = m; clampView(); },
  setAz: d => { anim = null; view.az = ((d % 360) + 360) % 360 * DEG; clampView(); placeCamera(); },   // the chart's compass rose, dragged round (v883)
  setTilt: d => { if (anim) anim = null; view.tilt = d * DEG; clampView(); placeCamera(); },   // the chart's tilt slider (v884)
  northUp: () => flyTo({ x: view.x, z: view.z, dist: view.dist, az: 0, tilt: view.tilt }, 900),
  setView: v => { anim = null; heroDrift = false; Object.assign(view, { x: wx(v.lon), z: wz(v.lat), dist: v.dist ?? view.dist, az: (v.az ?? view.az / DEG) * DEG, tilt: (v.tilt ?? view.tilt / DEG) * DEG }); clampView(); placeCamera(); },
  goTown: id => { const tw = townList.find(x => x.id === id); if (tw) goTown(tw); return !!tw; },
  air, rail,   // (the live aircraft and trains: for the live-tour recording, v1103)
  // (v1201, for the bus video, design/pending/bus-video) ride a train or bus by her id ('mta:9752'), in a ride mode; leave
  rideMover: (id, mode = 'helm') => { const v = rail.items().find(p => p.id === id); if (!v) return null; ride(v, mode); return id; },
  leaveRide: () => { if (nest.on) leaveRide(); if (follow) stopFollow(); },
  standInside: (lx, lz, lookX, lookZ, k = 0, pitch = 0) => {   // (v1272, for tests) at street level: stand in a room (INTERIORS[k]) at (lx, lz) in its frame, looking (lookX, lookZ)
    const I = typeof k === 'string' ? INTERIORS.find(e => e.key === k) || INTERIORS.find(e => e.name === k) : INTERIORS[k]; if (!I || !ground || !eye) return false; goInside(I);
    const w = inWorld(I, lx, 0, lz); eye.lon = lonOf(w.x); eye.lat = latOf(w.z); eye.az = azOf(I, lookX, lookZ); eye.pitch = pitch; return true; },
  pathTest: (k, u0, v0, u1, v1) => { const I = INTERIORS.find(e => e.key === k) || INTERIORS.find(e => e.name === k && !e.key); const P = I && roomPath(I, u0, v0, u1, v1); return P ? P.map(q => [+q.u.toFixed(2), +q.v.toFixed(2)]) : null; },   // (v1309, for tests: a way across a room, or null)
  freeTest: (k, u, v) => { const I = INTERIORS.find(e => e.key === k) || INTERIORS.find(e => e.name === k && !e.key); return I ? freeIn(I, u, v) : null; },   // (v1309, for tests)
  goInsideLib: name => teleportInside(LIBRARIES.find(L => L.name === name && !L.key)),   // (v1309, for tests: the Go inside menu's way in)
  eyeLocal: () => eye?.inside ? { ...inLocal(eye.inside, wx(eye.lon), wz(eye.lat)), key: eye.inside.key || eye.inside.name } : null,   // (v1293, for tests)
  interiorInfo: k => { const I = INTERIORS.find(e => e.key === k) || INTERIORS.find(e => e.name === k); return I ? { door: I.door, links: I.links, room: I.room, name: I.name, label: I.label, blocks: I.blocks } : null; },   // (v1293, for tests)
  standAt: (lon, lat, az, pitch = 0) => { if (!ground || !eye) return false; eye.lon = lon; eye.lat = lat; eye.az = az; eye.pitch = pitch; return true; },   // (v1289, for tests: the walker, outdoors, at a spot facing a bearing)
  groundY: (lon, lat) => heightAt(lon, lat),   // (v1275, for tests: the ground's height there)
  bookSpot: (k = 0) => { const I = INTERIORS[k], B = I?.book; if (!B) return null; const v = B.mesh.getWorldPosition(new THREE.Vector3()).project(camera), r = renderer.domElement.getBoundingClientRect(); return { u: B.u, v: B.v, stand: B.stand, sx: r.left + (v.x + 1) / 2 * r.width, sy: r.top + (1 - v.y) / 2 * r.height }; },   // (v1273, for tests)
  walkEye: e => { eye = e || null; document.getElementById('labels').style.visibility = eye ? 'hidden' : ''; if (!eye) { camera.fov = 50; camera.updateProjectionMatrix(); placeCamera(); } },   // (no place names floating over the street)   // (v1205) see eyeCamera
  // (v1205, for the Brooklyn-to-the-Met tour video) the live ships, in short, and ride one by her MMSI
  liveShips: () => live.filter(v => v.A).map(v => ({ mmsi: v.mmsi, name: v.A.name || '', what: v.what || v.model || '', L: v.L, lat: latOf(v.z), lon: lonOf(v.x), sog: v.A.sog, cog: v.A.cog, age: v.A.age, on: !!v.on })),
  rideShip: (mmsi, mode = 'helm') => { const v = live.find(v => String(v.mmsi) === String(mmsi)); if (!v) return null; ride(v, mode); return String(v.mmsi); },
  tracks: () => tracks,   // (for testing, v1125)
  freeway: () => freeway,   // (v1145)
  trackY: (lon, lat) => tracks ? tracks.yAt(wx(lon), wz(lat), 30) : null,
  subwayLayout: () => { const L = subway.layout; return L && { name: L.name, s0: Math.round(L.s0), s1: Math.round(L.s1), her: Math.round(L.her), real: L.real }; },   // (the tunnel's station, ahead or at her: for testing, v1161)   // (the drawn track's rail top near there, m: for testing, v1155)
  buses: () => rail.buses?.items() || [], busTimes: () => rail.buses?.durations(),   // (v1183, for testing)
  trainCard: id => { const v = rail.items().find(p => p.id === id); if (v) showCard(v); return !!v; },   // (for testing, v1120)
  goWhole, towns: townList, tiles, scene, env, traffic, clockMin, setClock, camera, applyConditions, fleet, own, bowdoin, nest, setNest, ride, leaveRide, lookoutReport, findBerth, pierSegs, ferryStops, moorings, isWaterXZ: (x, z) => isWater(x, z), isWater: (lat, lon) => isWater(wx(lon), wz(lat)), boatAt: i => ({ lat: latOf(fleet[i].z), lon: lonOf(fleet[i].x), h: fleet[i].h }), renderer, trees: () => ({ near: TREES.near.count, far: TREES.far.count, K: TREES.K }),
};
}
main().catch(err => { console.error(err); fail('Could not start the 3D view: ' + err.message); });

// Clear view (v911): the chart's "⛶ Clear" button hides this view's own buttons too; follow its class
try {
  const app = window.parent !== window && window.parent.document.getElementById('app');
  if (app) { const sync = () => document.body.classList.toggle('clear-view', app.classList.contains('clear-view')); sync(); new MutationObserver(sync).observe(app, { attributes: true, attributeFilter: ['class'] }); }
} catch (_) {}
