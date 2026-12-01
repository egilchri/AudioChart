// 🗺 Map (v1217, asked: "I'd like to be able to switch to map view, where I see the city in two dimensions, with labelled
// streets", then "use the OpenStreetMap map"): the city flat, OpenStreetMap's own street map (its standard tiles, every
// street, park and station named) in Leaflet (www/js/lib/leaflet.js, as the boaters' chart uses), over the whole scene.
// Opened centred where the 3D view looks (at street level, where you stand), at about its scale; your blue dot on it.
// ◀ 3D here takes the 3D view to where the map's been moved; ✕ or Esc just closes it. Loaded by bay3d.js on its first use.
// (v1226, asked: "add Walk here from the Map and also drone here") 🚶 Walk here / 🚁 Drone here put you down on the
// nearest named street to the red cross, on foot or by drone (bay3d.js groundAt), anywhere in the region.
// Needs the internet (the tiles), as the rest of the armchair layer does.
//
// (v1218, asked: "add the live buses and trains to the map") With Live on: the trains as dots in their lines' colours
// (hollow underground), the buses small and MTA blue, those in view drawn again every 2 s; tap one for its name and
// where it's going. The bar counts them.
//
// (v1228, asked: "Let's do the same sort of thing for San Francisco region, and BART") San Francisco's: BART's tunnels
// (the Transbay Tube, Market Street, Mission Street, Oakland, Berkeley) in her lines' colours, Muni Metro's under them in
// its lines'; BART's live trains in their lines' colours. (Muni's aren't live: 511's key has no room for them.)
// (v1227, asked: "produce an underground mode for Boston, just like the one for New York City") Boston's too: the T's
// tunnels in the MBTA's colours (the Silver Line's Transitway in silver), the Big Dig's and the other road tunnels in tan.
// (v1223, asked about an underground subway map, then "build something for Bird's-eye") ⛏ Underground (New York;
// U key): the city above greyed and darkened, and under it what OSM has as tunnels, each where it really runs: the
// subway's in its lines' colours (design/rail/build_underground.py matched them to the GTFS shapes), PATH's, the
// railroads' in grey, the road tunnels in tan (www/data/buses/nyc-road-tunnels.json), and the 315 underground
// stations. The trains and buses under the ground are shown, solid. Tap a tunnel or a station for its name.
// (v1225, asked: "show the elevated trains too in underground view, but distinguish them by adding a soft gleam of
// sunlight on them") the trains out in the open (the els, the cuts and embankments) too, each with a warm halo and a
// highlight on her upper left, as if the sun's on her; the buses up there are left out.
// (asked: "the underlying city is not quite clear enough" in the subway view) the city above is brighter and keeps a
// little of its colour, inverted back: the water dark blue, the parks dark green, the land grey, the names easier to read.

let L = null, box = null, map = null, me = null, ctx = null, movers = null, timer = 0, renderer = null, tiles = null;
let under = false, ug = null, ugData = null, ugLoading = {}, noteUntil = 0;   // (noteUntil: the bar's title says something else till then)

// the subway's own line colours (MTA), and the other railways'
const LINE = { '1': '#EE352E', '2': '#EE352E', '3': '#EE352E', '4': '#00933C', '5': '#00933C', '6': '#00933C', '7': '#B933AD',
  A: '#0039A6', C: '#0039A6', E: '#0039A6', B: '#FF6319', D: '#FF6319', F: '#FF6319', M: '#FF6319', G: '#6CBE45', J: '#996633', Z: '#996633',
  L: '#A7A9AC', N: '#FCCC0A', Q: '#FCCC0A', R: '#FCCC0A', W: '#FCCC0A', S: '#808183' };
const RAIL = { 'Staten Island Railway': '#0039A6', LIRR: '#0F61A9', 'Metro-North': '#C4122F', PATH: '#004D6F', Amtrak: '#1B5FAA',
  'Red Line': '#DA291C', 'Mattapan Trolley': '#DA291C', 'Orange Line': '#ED8B00', 'Blue Line': '#003DA5', 'Green Line': '#00843D', 'Commuter Rail': '#80276C', Caltrain: '#E31837', SMART: '#11AB75', ACE: '#5B2A86' };   // (v1227: the MBTA's; v1228: the Bay's railroads)
// ⛏ Underground's regions (v1227: Boston as well as New York): their tunnels and stations (design/rail/build_underground.py),
// their road tunnels (design/buses/build_road_tunnels.py), a tunnel's colour by the first of its lines, and their names
const MBTA = { Red: '#DA291C', M: '#DA291C', Orange: '#ED8B00', Blue: '#003DA5', B: '#00843D', C: '#00843D', D: '#00843D', E: '#00843D' };
const nycNames = r => r === 'PATH' ? 'PATH' : r === 'SIR' ? 'Staten Island Railway' : r.split(' ').length > 1 ? `${r.split(' ').join(', ')} trains` : `${r} train`;
function sfNames(r) {   // (v1228) 'BART Yellow, Red · Muni J K L M N'
  const t = r.split(' '), b = t.filter(x => BART[x]), m = t.filter(x => MUNI[x]);
  return [b.length ? `BART ${b.join(', ')}` : '', m.length ? `Muni ${m.join(' ')}` : ''].filter(Boolean).join(' · ');
}
function bosNames(r) {
  const t = r.split(' '), out = [], g = t.filter(x => 'BCDE'.includes(x)), sl = t.filter(x => x.startsWith('SL'));
  for (const x of t) if (x === 'Red' || x === 'Orange' || x === 'Blue') out.push(`${x} Line`); else if (x === 'M') out.push('Mattapan Trolley');
  if (g.length) out.push(g.length === 4 ? 'Green Line' : `Green Line ${g.join(', ')}`);
  if (sl.length) out.push(`Silver Line ${sl.join(', ')}`);
  return out.join(' · ');
}
const UG = {
  'new-york-harbor': { rail: 'rail/nyc-underground.json', road: 'buses/nyc-road-tunnels.json', names: nycNames, other: 'LIRR, Amtrak, Metro-North or NJ Transit, or a yard track',
    colour: r0 => r0 === 'PATH' ? '#3d8fc4' : r0 === 'SIR' ? RAIL['Staten Island Railway'] : LINE[r0] },
  'boston-harbor': { rail: 'rail/boston-underground.json', road: 'buses/boston-road-tunnels.json', names: bosNames, other: 'Commuter rail, Amtrak, or a yard track',
    colour: r0 => r0.startsWith('SL') ? '#9aa3ab' : MBTA[r0] },
  'sf-bay': { rail: 'rail/sf-underground.json', road: 'buses/sf-road-tunnels.json', names: sfNames, other: 'Caltrain, Amtrak, or a yard track',
    colour: r0 => BART[r0] || MUNI[r0], upper: r0 => !!MUNI[r0],
    // (v1229, asked: "draw the tunnel lines thinner when zoomed in. Try it on San Francisco first": BART's tracks are
    // ~5 m apart, 2.6 px at zoom 16, 5.3 at 17, 10.6 at 18; a line narrower than that leaves the gap between the pair)
    width: z => z >= 18 ? 4 : z >= 17 ? 2.5 : z >= 16 ? 1.6 : z >= 14 ? 3 : z >= 12 ? 2.5 : 1.6 },
};
const BUS = '#2A5DB0';
const BART = { Yellow: '#FFE600', Orange: '#FF9933', Green: '#339933', Red: '#ED1C24', Blue: '#0099CC', Grey: '#B0BEC7' };   // (v1228)
const MUNI = { J: '#A96614', K: '#437C93', L: '#942D83', M: '#008547', N: '#005B95', T: '#BF2B45' };
function colourOf(rail, line) { if (rail === 'BART') return BART[line] || '#0099CC'; const m = /^(\w) train$/.exec(rail || ''); return m ? LINE[m[1]] || '#555' : RAIL[rail] || '#555'; }
const esc = t => String(t ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!document.querySelector('link[href$="leaflet.css"]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = './css/leaflet.css'; document.head.appendChild(l);
  }
  return new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = './js/lib/leaflet.js';
    s.onload = () => res(window.L); s.onerror = () => rej(new Error('leaflet.js did not load')); document.head.appendChild(s);
  });
}

function build() {
  const st = document.createElement('style');
  st.textContent = `
    #map2d { position: fixed; inset: 0; z-index: 60; background: #e8e4da; }
    #map2d .m2map { position: absolute; inset: 0; }
    #map2d .m2bar { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); z-index: 1000; display: flex; gap: 8px; align-items: center;
      background: rgba(20, 28, 36, 0.86); color: #fff; padding: 6px 8px; border-radius: 10px; font: 600 14px system-ui, sans-serif; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
    #map2d .m2bar button { font: inherit; padding: 6px 12px; border-radius: 8px; border: 0; background: #e2b04a; color: #1b1b1b; cursor: pointer; }
    #map2d .m2bar button.x { background: #3a4652; color: #fff; }
    #map2d .m2cross { position: absolute; left: 50%; top: 50%; width: 22px; height: 22px; margin: -11px 0 0 -11px; z-index: 900; pointer-events: none; opacity: 0.7;
      background: linear-gradient(#c33, #c33) center / 2px 100% no-repeat, linear-gradient(#c33, #c33) center / 100% 2px no-repeat; }
    #map2d .m2bar button.ug { background: #3a4652; color: #fff; }
    #map2d .m2bar button.ug.on { background: #e2b04a; color: #1b1b1b; }
    #map2d.under { background: #15181c; }
    #map2d.under .leaflet-tile-pane { filter: invert(0.92) hue-rotate(180deg) saturate(0.35) brightness(0.88) contrast(1.05); }   /* (the city clearer: water dark blue, parks green) */
    #map2d.under .m2cross { opacity: 0.9; }
    #map2d .sun { border-radius: 50%; border: 1.5px solid #fff6d8; box-sizing: border-box; cursor: pointer;
      box-shadow: 0 0 9px 4px rgba(255, 214, 120, 0.6), 0 0 3px 1px rgba(255, 240, 200, 0.85); }
    #map2d .m2bar > * { white-space: nowrap; }
    #map2d .m2bar { flex-wrap: wrap; justify-content: center; width: max-content; max-width: calc(100vw - 20px); box-sizing: border-box; }
    @media (max-width: 760px) { #map2d .leaflet-top.leaflet-left { top: 130px; } }   /* (the bar wraps there: the zoom buttons below it) */`;
  document.head.appendChild(st);
  box = document.createElement('div'); box.id = 'map2d'; box.hidden = true;
  box.innerHTML = '<div class="m2map"></div><div class="m2cross" title="Where ◀ 3D here takes you"></div><div class="m2bar"><button type="button" class="here" title="The 3D view, over the middle of the map (the red cross)">◀ 3D here</button><button type="button" class="gw" data-m="walk" hidden title="Down on the street at the red cross, on foot (arrow keys to walk)">🚶 Walk here</button><button type="button" class="gw" data-m="drone" hidden title="Down at the red cross, a drone over the street (arrow keys to fly)">🚁 Drone here</button><span class="m2title">Map</span><button type="button" class="ug" hidden title="The tunnels under the city: subway, railroads and roads, and the trains in them now (U)">⛏ Underground</button><button type="button" class="x" title="Back to the 3D view as it was (Esc)">✕</button></div>';
  document.body.appendChild(box);
  // (the scene's own keys and drags stay out of it while it's open)
  for (const ev of ['pointerdown', 'wheel', 'touchstart', 'keydown']) box.addEventListener(ev, e => e.stopPropagation());
  box.querySelector('.here').addEventListener('click', () => { const c = map.getCenter(); close(); ctx.back?.({ lon: c.lng, lat: c.lat, zoom: map.getZoom() }); });
  for (const b of box.querySelectorAll('.gw')) b.addEventListener('click', async () => {   // (v1226) down to the street at the cross
    const c = map.getCenter(), t = box.querySelector('.m2title');
    noteUntil = Date.now() + 30000; t.textContent = b.dataset.m === 'drone' ? '🚁 Going down…' : '🚶 Going down to the street…';
    const ok = await ctx.ground?.({ lon: c.lng, lat: c.lat, mode: b.dataset.m });
    noteUntil = ok ? 0 : Date.now() + 4000;
    if (ok) close(); else t.textContent = 'Not in this region’s 3D: move the cross back in';
  });
  box.querySelector('.x').addEventListener('click', () => close());
  box.querySelector('.ug').addEventListener('click', () => setUnder(!under));
  addEventListener('keydown', e => {
    if (!box || box.hidden) return;
    if (e.key === 'Escape') { close(); e.preventDefault(); e.stopImmediatePropagation(); }
    else if ((e.key === 'u' || e.key === 'U') && !e.metaKey && !e.ctrlKey && ctx?.underground) { setUnder(!under); e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  map = L.map(box.querySelector('.m2map'), { zoomControl: true, attributionControl: true, maxZoom: 19, minZoom: 3 });
  tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
  L.control.scale({ imperial: true, metric: false }).addTo(map);
  renderer = L.canvas({ padding: 0.2 });
  movers = L.featureGroup().addTo(map);   // (a feature group: its dots' clicks come up to it, a layer group's don't)
  movers.on('click', e => { const o = e.layer.options; L.popup({ offset: [0, -4] }).setLatLng(e.latlng).setContent(`<b>${esc(o.t)}</b>${o.l && o.l !== o.t ? `<br>${esc(o.l)}` : ''}`).openOn(map); });
  map.on('moveend zoomend', drawMovers);
  // (the tunnels under the movers: their own pane, below the markers')
  map.createPane('ug').style.zIndex = 390;
  ug = L.featureGroup().addTo(map);
  ug.on('click', e => { const o = e.layer.options; if (o.t) L.popup({ offset: [0, -2] }).setLatLng(e.latlng).setContent(`<b>${esc(o.t)}</b>${o.l ? `<br>${esc(o.l)}` : ''}`).openOn(map); });
  map.on('zoomend', () => { if (under) drawUnder(); });
}

// ⛏ Underground: its data (once), then the tunnels and stations drawn
function loadUnder() {
  const id = ctx?.underground, U = UG[id]; if (!U) return Promise.resolve();
  return (ugLoading[id] ||= Promise.all([U.rail, U.road].map(u => fetch(`./data/${u}`).then(r => r.ok ? r.json() : null).catch(() => null)))
    .then(([rail, road]) => ({ id, rail, road }))).then(d => { ugData = d; });
}
function setUnder(on) {
  under = !!on && !!ctx?.underground; try { localStorage.setItem('audiochart-map2d-under', under ? '1' : '0'); } catch (_) {}
  box.classList.toggle('under', under); box.querySelector('.ug').classList.toggle('on', under);
  if (!under) { ug.clearLayers(); drawMovers(); return; }
  loadUnder().then(() => { if (under) { drawUnder(); drawMovers(); } });
  drawMovers();
}
function drawUnder() {
  ug.clearLayers(); if (!ugData || ugData.id !== ctx?.underground) return;
  const U = UG[ugData.id], lineNames = U.names;
  // (a tunnel's line: the region's own widths by zoom where it has them (v1229: thinner close in, so a pair of tracks
  // 5 m apart draws as two), else these; the road tunnels always these)
  const z = map.getZoom(), w0 = z >= 16 ? 5 : z >= 14 ? 3.5 : z >= 12 ? 2.5 : 1.6, w = U.width?.(z) ?? w0, opt = { renderer, pane: 'ug', interactive: true };
  for (const t of ugData.road?.ways || []) {
    const ll = t.p.map(([lo, la]) => [la, lo]);
    L.polyline(ll, { ...opt, color: '#3b2a12', weight: w0 + 4, opacity: 0.9, interactive: false }).addTo(ug);
    L.polyline(ll, { ...opt, color: '#d9a55b', weight: w0 + 1.5, opacity: 0.95, t: t.n || 'Road tunnel', l: 'Road tunnel' }).addTo(ug);
  }
  // (the railroads' first, the subway's over them)
  // (the railroads' first, then the lines; a region's `upper` lines last and thinner: Muni's over BART's on Market Street)
  const up = t => t.r && U.upper?.(t.r.split(' ')[0]) ? 2 : t.r ? 1 : 0;
  const tr = [...(ugData.rail?.tracks || [])].sort((a, b) => up(a) - up(b));
  for (const t of tr) {
    const r0 = t.r.split(' ')[0], col = !t.r ? '#8a8f96' : U.colour(r0) || '#808183';
    L.polyline(t.p.map(([lo, la]) => [la, lo]), { ...opt, color: col, weight: up(t) === 2 ? Math.max(U.width ? 1 : 1.2, w * 0.55) : t.r ? w : Math.max(1.2, w - 1), opacity: t.r ? 0.95 : 0.75,
      t: t.r ? `${lineNames(t.r)}, in the tunnel` : 'Railroad tunnel', l: t.r ? '' : U.other }).addTo(ug);
  }
  if (z >= 13) for (const [lo, la, n, r] of ugData.rail?.stations || [])
    L.circleMarker([la, lo], { ...opt, radius: z >= 16 ? 6 : z >= 14 ? 4.5 : 3, color: '#111', weight: 1.5, fillColor: '#fff', fillOpacity: 1, t: n, l: r ? `${lineNames(r)} · underground station` : 'Underground station' }).addTo(ug);
}

// the buses and trains in view (and a little round it), drawn again
function drawMovers() {
  if (!map || !box || box.hidden) return;
  movers.clearLayers();
  const all = (ctx?.movers?.() || []).filter(v => !under || v.under || (!v.bus && v.known)), b = map.getBounds().pad(0.15), z = map.getZoom();
  let nb = 0, nt = 0, ns = 0;
  for (const v of all) if (v.bus && b.contains([v.lat, v.lon])) { nb++; L.circleMarker([v.lat, v.lon], { renderer, radius: z >= 15 ? 5 : z >= 13 ? 3.5 : 2.5, weight: 1, color: '#fff', fillColor: BUS, fillOpacity: 0.95, t: v.title, l: v.label }).addTo(movers); }
  for (const v of all) if (!v.bus && b.contains([v.lat, v.lon])) {   // (the trains over the buses)
    const col = colourOf(v.rail, v.line);
    if (under && !v.under) {   // (in the sun: a warm glow, and the light on her upper left)
      ns++; const d = z >= 14 ? 14 : 10;
      L.marker([v.lat, v.lon], { icon: L.divIcon({ className: '', iconSize: [d, d], html: `<div class="sun" style="width:${d}px;height:${d}px;background:radial-gradient(circle at 32% 28%, rgba(255,250,225,0.95) 0, rgba(255,236,170,0.5) 22%, transparent 48%), ${col}"></div>` }),
        keyboard: false, t: v.title, l: `${v.label || ''}${v.label ? ' · ' : ''}above ground` }).addTo(movers);
      continue;
    }
    nt++;
    const hollow = v.under && !under;   // (underground, they're all under: solid)
    L.circleMarker([v.lat, v.lon], { renderer, radius: z >= 14 ? 7 : 5, weight: hollow ? 2.5 : 1.5, color: hollow ? col : '#fff', fillColor: col, fillOpacity: hollow ? 0.25 : 1, t: v.title, l: v.label }).addTo(movers);
  }
  const live = !!(ctx?.movers?.() || []).length;
  if (Date.now() >= noteUntil) box.querySelector('.m2title').textContent = under ? (live ? `Underground · 🚆 ${nt}${nb ? ` · 🚌 ${nb}` : ''} in tunnels · ☀ ${ns} outside` : 'Underground · Live is off: no trains') : live ? `Map · 🚆 ${nt}${nb ? ` · 🚌 ${nb}` : ''} in view` : 'Map · Live is off: no buses or trains';
}

function close() { if (box) box.hidden = true; clearInterval(timer); timer = 0; ctx?.closed?.(); }

export const isOpen = () => !!box && !box.hidden;
window.__map2d = () => map;   // (testing)

// c: { lon, lat, zoom, me: { lon, lat } | null, movers: () => [{ lon, lat, bus, rail, title, label, under }], back({ lon, lat, zoom }), closed(),
//      underground: the region's id where ⛏ Underground has its data (UG: New York, Boston), under: open in it }
export async function openMap(c) {
  ctx = c; L = await loadLeaflet();
  if (!box) build();
  box.hidden = false;
  map.invalidateSize();
  map.setView([c.lat, c.lon], Math.max(3, Math.min(19, Math.round(c.zoom))), { animate: false });
  if (me) { me.remove(); me = null; }
  if (c.me) me = L.circleMarker([c.me.lat, c.me.lon], { radius: 8, color: '#fff', weight: 3, fillColor: '#2f7df6', fillOpacity: 1 }).bindTooltip('You').addTo(map);
  me?.bringToFront();
  box.querySelector('.ug').hidden = !c.underground;
  for (const b of box.querySelectorAll('.gw')) b.hidden = !c.ground;
  let was = false; try { was = localStorage.getItem('audiochart-map2d-under') === '1'; } catch (_) {}
  setUnder(c.underground && (c.under ?? was));
  drawMovers(); clearInterval(timer); timer = setInterval(drawMovers, 2000);
}
