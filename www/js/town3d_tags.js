// Town tags on the chart (v1258, asked, with the chart on screen and Camden named on it: "It should be much easier to
// explore the UI"). Getting from the chart to a town in 3D was Map Type → 3D Bird's-eye → Towns ▾ (often folded away, or
// the whole panel shrunk) → the town. Now every town drawn in 3D (data/buildings/index.json) wears a small "3D" tag on the
// chart beside its name, once zoomed in far enough to read it; one click and Bird's-eye opens on that town's waterfront.
//
// Standalone: app.js loads Leaflet lazily, so this catches the chart's map as it's made (an init hook, set the moment
// Leaflet assigns window.L), and opens Bird's-eye the way the How-do-I finder does, through Map Type, then asks the
// Bird's-eye page to fly to the town (its __bay3d.goTown).

const MIN_ZOOM = 10;   // (below it the bay's 30-odd tags would crowd the chart)
let chart = null, layer = null, towns = null;

function hook(L) {
  if (!L?.Map?.addInitHook || L.__town3dHooked) return;
  L.__town3dHooked = true;
  L.Map.addInitHook(function () { if (this.getContainer()?.id === 'leaflet-map') { chart = this; setTimeout(start, 0); } });
}
// Leaflet ends with window.L = …: catch that assignment (a plain property again afterwards, for anything that looks)
if (window.L) hook(window.L);
else {
  let val;
  try {
    Object.defineProperty(window, 'L', { configurable: true, enumerable: true, get: () => val,
      set: v => { val = v; hook(v); } });
  } catch (_) {}
}

const short = n => n.split(/, | and /)[0];

async function start() {
  if (layer || !chart) return;
  try { towns = (await (await fetch('./data/buildings/index.json')).json()).filter(t => Array.isArray(t.bbox)); } catch (_) { return; }
  const L = window.L;
  layer = L.layerGroup();
  for (const t of towns) {
    const [w, s, e, n] = t.bbox, lon = t.focus ? t.focus[0] : (w + e) / 2, lat = t.focus ? t.focus[1] : (s + n) / 2;
    t.at = [lat, lon]; t.id = t.file.replace(/\.json$/, '');
    const icon = L.divIcon({ className: 'town3d-tag', html: `<div class="t3"><span>3D</span>${short(t.name)}</div>`, iconSize: null });
    const m = L.marker(t.at, { icon, keyboard: true, title: `Look around ${short(t.name)} in 3D`, riseOnHover: true, zIndexOffset: 500 });
    m.on('click', ev => { L.DomEvent.stop(ev); go(t); });
    layer.addLayer(m);
  }
  const sync = () => { const on = chart.getZoom() >= MIN_ZOOM; if (on && !chart.hasLayer(layer)) layer.addTo(chart); else if (!on && chart.hasLayer(layer)) chart.removeLayer(layer); };
  chart.on('zoomend', sync); sync();
  if (!document.getElementById('town3d-css')) {
    const st = document.createElement('style'); st.id = 'town3d-css';
    st.textContent = `.town3d-tag { width: 0 !important; height: 0 !important; background: none; border: 0; }
      .town3d-tag .t3 { position: absolute; left: 0; top: 0; white-space: nowrap; transform: translate(-50%, 10px);
        font: 600 11px/1 system-ui, sans-serif; color: #f3e6c4; background: rgba(29, 26, 20, 0.88); border: 1px solid #b8913f;
        border-radius: 11px; padding: 3px 8px 3px 3px; box-shadow: 0 1px 3px rgba(0,0,0,0.35); cursor: pointer; }
      .town3d-tag .t3 span { display: inline-block; background: #e0a93b; color: #1d1a14; border-radius: 8px; padding: 2px 5px; margin-right: 5px; font-size: 10px; }
      .town3d-tag:hover .t3, .town3d-tag:focus .t3 { background: rgba(60, 50, 30, 0.95); }
      .town3d-tag:focus { outline: none; }`;
    document.head.appendChild(st);
  }
}

// Bird's-eye at that town: centre the chart there (Bird's-eye opens where the chart is, and picks its bay from that),
// switch Map Type, and once the page is up, fly it to the town's waterfront
async function go(t) {
  const sel = document.getElementById('map-layer-select'); if (!sel || !chart) return;
  chart.setView(t.at, Math.max(chart.getZoom(), 14), { animate: false });
  const frame = () => document.querySelector('#bay3d-wrap iframe');
  let old = null; try { old = frame()?.contentWindow?.__bay3d || null; } catch (_) {}
  sel.value = 'bay3d'; sel.dispatchEvent(new Event('change', { bubbles: true }));
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    await new Promise(r => setTimeout(r, 250));
    let api = null; try { api = frame()?.contentWindow?.__bay3d || null; } catch (_) {}
    if (api && (api !== old || Date.now() - t0 > 4000)) { if (api.goTown?.(t.id)) return; }   // (the same page, if it wasn't reloaded: after 4 s)
  }
}

// for the How-do-I finder: bring the tags into view
window.__town3d = { go: id => { const t = towns?.find(x => x.id === id); if (t) go(t); return !!t; },
  reveal: () => { if (chart && chart.getZoom() < MIN_ZOOM + 1) chart.setZoom(MIN_ZOOM + 1); }, map: () => chart };   // (map: testing)
