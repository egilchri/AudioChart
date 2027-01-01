/**
 * AudioChart — "How do I…?" finder (v1236). Asked 2026-12-07: "If I forget how to achieve something with
 * the UI, like plot a course, or turn on radar…" (the Claude-backed version was dropped: no API costs).
 *
 * A fixed catalogue of what the app can do, searched in plain words, offline. Each answer says where the
 * control lives; Show me flashes it (opening its menu or panel first when it's tucked away); Do it presses
 * it. Bird's-eye's own controls live in its iframe (same origin) and are reached there.
 * Opened by the ❓ How do I… button, or by typing "how do I …" / "where is …" / "?" in the command box.
 */

const $ = (sel, doc = document) => doc.querySelector(sel);
const birdsEyeDoc = () => { try { return $('#bay3d-wrap iframe')?.contentDocument || null; } catch (_) { return null; } };
const inBirdsEye = () => !!$('#app')?.classList.contains('bay3d-on');
const editing = () => !!$('#app')?.classList.contains('edit-mode');
const docFor = (step) => step.frame ? birdsEyeDoc() : document;

function visible(el) {
  if (!el || el.hidden) return false;
  const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
  const cs = el.ownerDocument.defaultView.getComputedStyle(el);
  return cs.display !== 'none' && cs.visibility !== 'hidden';
}

// steps: the way there, outermost first. The last step is the control itself; earlier ones open what
// it lives in (a menu, a panel). frame:true = inside Bird's-eye. option = a Map Type choice.
const BE = 'Bird’s-eye';
const mapType = (value, label) => ({ steps: [{ sel: '#map-layer-select', option: value }], where: `Map Type (top left) → ${label}` });
const beBtn = (id, label) => ({ birdsEye: true, steps: [{ sel: '#' + id, frame: true }], where: `${BE}’s button bar → ${label}` });
const objects = (id, label) => ({ steps: [{ sel: '#nf-panel-title', open: () => !visible($('#nf-body')) }, { sel: '#' + id }], where: `Objects (top right) → tick or untick ${label}` });
const menu = (btn, item, label, menuLabel) => ({ steps: [{ sel: '#' + btn, open: () => !visible($('#' + item)) }, { sel: '#' + item }], where: `${menuLabel} (top bar) → ${label}` });
// (v1239) while a route is open for editing: Node Ops (bottom left; tap its title to fold/unfold) and the bar along the bottom
const nodeOp = (id, label) => ({ editing: true, steps: [{ sel: '#etp-title', open: () => !!$('#edit-tools-panel')?.classList.contains('collapsed') }, { sel: '#' + id }], where: `Node Ops (bottom left, while editing a route) → ${label}` });
const editBar = (id, label) => ({ editing: true, steps: [{ sel: '#' + id }], where: `the editing bar along the bottom → ${label}` });
const typed = (text, example) => ({ steps: [{ sel: '#cmd-open-btn' }], where: `the command box (the / key, or the speech-bubble button): say or type “${example}”`, fill: text });

export const CATALOGUE = [
  { t: 'Hide or show the buoys, lights and beacons', k: 'buoys buoy navaids lights beacons marks clutter clear objects', ...objects('nf-navaids', 'Navaids') },
  { t: 'Hide or show the hazards (the yellow triangles)', k: 'hazards rocks ledges shoals triangles warnings danger', ...objects('nf-hazard', 'Hazards') },
  { t: 'Show or hide depths', k: 'depths depth contours deep shallow', ...objects('nf-depth', 'Depths') },
  { t: 'Show or hide soundings', k: 'soundings sounding depth numbers', ...objects('nf-soundings', 'Soundings') },
  { t: 'Show or hide the tidal currents on the chart', k: 'currents current tide tidal flow arrows', ...objects('nf-currents', 'Currents') },
  { t: 'Show or hide your own labels', k: 'labels custom geolabels names my places', ...objects('nf-waypoints', 'Custom GeoLabels') },
  { t: 'Plot a course (AutoRoute)', k: 'plot course route autoroute plan navigate take me go sail destination directions path', ...typed('route to ', 'route to Camden') },
  { t: 'Route from one place to another', k: 'route from between two places plot course plan', ...typed('route from ', 'route from Rockland to Castine') },
  { t: 'Show my saved routes', k: 'routes saved route list open show my routes picker', steps: [{ sel: '#route-picker-btn' }], where: 'Routes (second row of the top bar)' },
  { t: 'Edit a saved route (add, move or delete its waypoints)', k: 'edit change modify fix route waypoints nodes open editor', steps: [{ sel: '#route-picker-btn' }], where: 'Routes (second row of the top bar) → ✎ Edit beside the route; or click the route’s line on the chart' },
  // (v1239) route editing: Node Ops + the editing bar
  { t: 'Node Ops: the route-editing buttons', k: 'node ops nodes operations editing tools buttons panel what', editing: true, steps: [{ sel: '#edit-tools-panel' }], noDo: true,
    where: 'bottom left while editing a route: ＋ add at the end · ⇓ insert between two · ✕ delete the selected one · 🛏 overnight stop · ▶ preview · ✂ simplify · ⛰ sail it in 3D · ↻ re-route. To move a waypoint, drag its numbered circle.' },
  { t: 'Add a waypoint to the end of the route', k: 'add append extend new node waypoint point end longer route plus', ...nodeOp('etp-add-node', '＋') },
  { t: 'Insert a waypoint between two others', k: 'insert add between middle new node waypoint point route', ...nodeOp('etp-insert-node', '⇓ (then click the leg)') },
  { t: 'Delete a waypoint from the route', k: 'delete remove node waypoint point route drop', ...nodeOp('etp-delete', '✕ (select the waypoint first)') },
  { t: 'Move a waypoint', k: 'move drag shift node waypoint point route', editing: true, steps: [{ sel: '#edit-tools-panel' }], noDo: true, where: 'while editing a route, drag the waypoint’s numbered circle on the chart' },
  { t: 'Mark an overnight stop', k: 'overnight stop night anchor sleep day legs multi bed', ...nodeOp('etp-overnight', '🛏') },
  { t: 'Preview the route as a moving boat', k: 'preview animate play boat watch route sail', ...nodeOp('etp-animate', '▶') },
  { t: 'Simplify the route (fewer waypoints)', k: 'simplify fewer less waypoints nodes straighten tidy clean route', ...nodeOp('etp-simplify', '✂') },
  { t: 'Sail this route in 3D (Virtual Journey)', k: 'virtual journey 3d sail tiller helm route vj', ...nodeOp('etp-vj3d', '⛰') },
  { t: 'Re-route around land and hazards', k: 'reroute re route resolve fix avoid land hazards route', ...nodeOp('reroute-btn', '↻') },
  { t: 'Check the route for hazards', k: 'hazards check route rocks danger safe show', ...editBar('edit-hazards-btn', 'Show hazards') },
  { t: 'Route distance, bearings and legs', k: 'info distance bearing legs length miles details route show', ...editBar('edit-info-btn', 'Show info') },
  { t: 'Copy or mail the route’s waypoints', k: 'copy mail email share waypoints list clipboard route send', ...editBar('edit-copy-wpts-btn', '📋 Copy waypoints, or ✉ Mail waypoints') },
  { t: 'Undo my last change to the route', k: 'undo back mistake route change', ...editBar('edit-undo-btn', '↶ Undo (shows after a change)') },
  { t: 'Throw away my changes to the route', k: 'revert discard undo all changes restore original route', ...editBar('edit-revert-btn', '↩ Revert') },
  { t: 'Delete the whole route', k: 'delete remove whole route trash', ...editBar('delete-route-btn', '🗑 Delete route'), noDo: true },
  { t: 'Save the route and stop editing', k: 'save done finish ok stop editing route keep', ...editBar('edit-ok-btn', '✓ OK') },
  { t: 'Stop editing without saving', k: 'cancel exit quit stop editing without saving route', ...editBar('edit-cancel-btn', '✕ Cancel') },
  { t: 'Show my recorded tracks', k: 'tracks track recorded history trail', steps: [{ sel: '#track-picker-btn' }], where: 'Tracks (second row of the top bar)' },
  { t: 'Try a ready-made sample route', k: 'samples sample example routes ready made demo', steps: [{ sel: '#sample-routes-btn' }], where: 'Samples (second row of the top bar)' },
  { t: 'Manage my waypoints', k: 'waypoints waypoint markers marks saved points', steps: [{ sel: '#waypoints-panel-btn' }], where: 'Waypoints (second row of the top bar)' },
  { t: 'Find a place on the chart', k: 'search find place town harbor island lat long coordinates locate', steps: [{ sel: '#search-btn' }], where: 'Search (top bar)' },
  { t: 'Import a route or markers from a GPX file', k: 'import gpx file load open routes markers', ...menu('import-menu-btn', 'map-ctx-import-routes', 'Routes (GPX)', 'Import') },
  { t: 'Download chart data for using offline', k: 'download offline region data no internet save cache', ...menu('location-menu-btn', 'location-menu-region', 'Download Region', 'Location') },
  { t: 'Pretend to be somewhere else (test position)', k: 'spoof fake test position location pretend move boat gps', ...menu('location-menu-btn', 'location-menu-spoof', 'Spoof Location', 'Location') },
  { t: 'Clear the screen of routes and results', k: 'clear screen reset clutter hide routes tidy clean', ...menu('screen-menu-btn', 'screen-menu-clear', 'Clear Screen', 'Screen') },
  { t: 'Keep the screen awake', k: 'awake screen sleep wake lock dim', ...menu('screen-menu-btn', 'wake-lock-btn', 'Awake', 'Screen') },
  { t: 'Wipe the downloaded chart data and start fresh', k: 'reset offline data wipe stale wrong names delete cache', ...menu('location-menu-btn', 'location-menu-reset-data', 'Reset Offline Data', 'Location'), noDo: true },
  { t: 'Underway mode: hide everything but the essentials', k: 'underway sailing minimal hide toolbar declutter essentials switch', steps: [{ sel: '#underway-btn' }], where: 'the Underway switch (top right)', act: () => $('#underway-checkbox')?.click() },
  { t: 'Open the tutorial and demo videos', k: 'tutorial help videos learn demo manual guide', steps: [{ sel: '#tutorial-btn' }], where: 'Tutorial (second row of the top bar)' },
  { t: 'Change the map type', k: 'map type chart satellite geology towns history paintings layer change view', steps: [{ sel: '#map-layer-select' }], where: 'Map Type (top left)', act: () => { const s = $('#map-layer-select'); s?.focus(); try { s?.showPicker(); } catch (_) {} } },
  { t: 'Look around from the boat with binoculars', k: 'binoculars look around view from boat 3d helm scenery see harbor shore', steps: [{ sel: '.boat-marker' }], where: 'click the boat on the chart → 🔭 Look around', act: () => document.querySelector('.boat-marker')?.click() },
  { t: 'The boat’s menu (autoroute, drop pin, tracking, free sail, anchor watch)', k: 'boat menu click boat options anchor watch free sail tracking drop pin sketch', steps: [{ sel: '.boat-marker' }], where: 'click the boat on the chart' },
  { t: 'Bring the boat here (move the boat to a spot)', k: 'bring boat here move put position set boat location teleport marker pin drop', steps: [{ sel: '#cmd-open-btn' }], fill: 'bring boat to ', where: 'right-click the chart (long-press on a phone) → Set marker here, then the pin’s popup → Bring boat here; or say “bring boat to Camden”' },
  { t: 'Drop a marker (pin) on the chart', k: 'marker pin drop set mark point here right click long press', steps: [{ sel: '#leaflet-map' }], where: 'right-click the chart (long-press on a phone) → Set marker here', noDo: true },
  { t: 'Look around a town in 3D (Camden, Rockland, Castine…)', k: 'town 3d look around explore visit camden rockland rockport castine belfast searsport stonington vinalhaven north haven bar harbor northeast southwest harbor islesboro lincolnville brooklin portland tag', steps: [{ sel: '.town3d-tag' }], where: 'on the chart, zoomed in: click a town’s 3D tag, beside its name', act: () => window.__town3d?.reveal() },
  { t: 'Stand somewhere on land and look around (drop a walker)', k: 'person figure walker pegman drop stand street view ground level eye height look around walk on land shore park', birdsEye: true, steps: [{ sel: '#pegman', frame: true }], where: `${BE}: drag the brass walker (over the little map, bottom right) onto the land, and let go` },
  { t: 'Ride the Quality Patrol drone along Lincoln Avenue, Portsmouth', k: 'drone quality patrol ride portsmouth lincoln avenue tour camera houses street', ...beBtn('toursbtn', '🚁 Tours (in Portsmouth, Ted\'s Birdseye)') },
  { t: 'Watch the helicopter land in the quad on the Exeter campus', k: 'helicopter landing demo show quad phillips langdell hall exeter academy campus man maine cap walk passenger seat', ...beBtn('toursbtn', '🚁 Tours (in Exeter campus, Ted\'s Birdseye)') },
  { t: 'Ride the Quality Patrol drone round the Exeter campus', k: 'drone quality patrol ride phillips exeter academy campus tour library halls church stadium', ...beBtn('toursbtn', '🚁 Tours (in Exeter campus, Ted\'s Birdseye)') },
  { t: 'Fly a drone yourself, over land or water, at any height', k: 'drone fly flying quadcopter helicopter pilot river thames harbor water height altitude up down low high drag drop icon', birdsEye: true, steps: [{ sel: '#dronepeg', frame: true }], where: `${BE}: drag the brass drone (beside the walker, over the little map, bottom right) anywhere, the water too, and let go. ↑↓ fly, ←→ turn, W and S up and down, drag to look round` },
  { t: 'Go inside a library: Camden, Northeast Harbor, Rockland, North Haven, Southwest Harbor, Somesville or Bass Harbor in Bernard (walk into a building)', k: 'double click double-tap name label library libraries bernard bass harbor memorial somesville teleport menu town buildings front desk circulation wing corridor stacks children young adults kids find where list search inside indoors enter go in walk into building door books shelves reading room camden public library northeast harbor rockland carnegie north haven island trusses southwest harbor cypress hip roof 1895 interior window look out view fireplace bay', birdsEye: true, steps: [{ sel: '#pegman', frame: true }], where: `${BE}: open the panel's "Go inside a building" list (by town), or at street level tap 🏛 Inside… (the nearest town first), and pick one: you're straight inside, by its door. Or double-click (or double-tap) a library's name on the map to go straight in. Or 🔍 Search a library's name to stand at its front door, then 🚪 Go in. Or drop the walker by one and walk up its steps. Camden, Northeast Harbor, Rockland (its 1903 rooms: the fireplace room, the hall and its desk, the stacks, the apse) North Haven (its 1939 reading room open to the roof, from the library's photographs and yours) and Southwest Harbor (its 1895 reading room under the cypress-boarded hip roof, the fireplace, from the library's photographs; walk out through the way in its west wall to the 2001 wing's front desk, or pick "Southwest Harbor Public Library: the front desk", or walk in at the wing's glass doors on Village Green Way). Inside, tap the floor to walk there, or a window to stand at it looking out; 🚪 Go out to leave`, noDo: true },
  { t: `Switch to ${BE} (the 3D view)`, k: 'birds eye birdseye 3d three aerial view fly', ...mapType('bay3d', BE) },
  { t: 'Back to the chart', k: 'chart back nautical normal 2d flat map', ...mapType('chart', 'Chart') },
  { t: 'Satellite photos', k: 'satellite photo aerial imagery', ...mapType('satellite', 'Satellite') },
  // Bird’s-eye’s own button bar (inside its frame)
  { t: 'Turn the weather radar on or off', k: 'radar weather rain snow precipitation storm', ...beBtn('radarbtn', '🌧 Radar') },
  { t: 'Show the clouds', k: 'clouds cloud satellite weather sky', ...beBtn('cloudbtn', '☁ Clouds') },
  { t: 'Show the surface currents in 3D', k: 'currents current arrows flow forecast necofs', ...beBtn('curbtn', '🌀 Currents') },
  { t: 'Show the boats on the water right now (live AIS)', k: 'live ais ships boats vessels ferries traffic now real', ...beBtn('livebtn', '📡 Live') },
  { t: 'Show the aircraft and trains too', k: 'aircraft planes airplanes trains rail flights', ...beBtn('ptbtn', '✈🚆') },
  { t: 'See where a plane is headed', k: 'plane flight info destination origin where going headed from to route aircraft', ...beBtn('underwaybtn', '⛴ Underway') },
  { t: 'Flash the live vessels so I can see them', k: 'find flash where vessels boats highlight', ...beBtn('findbtn', '✨ Find') },
  { t: `Search for a place in ${BE}`, k: 'search fly to place address street station', ...beBtn('searchbtn', '🔍 Search') },
  { t: 'Fly to a town or harbor', k: 'places fly town harbor bridge tour visit', ...beBtn('placesbtn', '✈ Places') },
  { t: 'Set the time on the water, or run it faster', k: 'clock time speed faster fast forward x10 x60 now tide', ...beBtn('clockbtn', '🕗 the clock') },
  { t: 'Look out at the horizon (level the view)', k: 'level horizon tilt tip flat look out', ...beBtn('tipbtn', '⤒ Level') },
  { t: 'See what’s moving now', k: 'underway moving boats ferries what list', ...beBtn('underwaybtn', '⛴ Underway') },
  { t: 'Weather: forecast, fog, wind', k: 'weather forecast fog wind visibility', birdsEye: true, steps: [{ sel: '.wxbtn', frame: true }], where: `${BE}’s button bar → ☀ Weather ▾` },
  { t: 'Follow the schooner Bowdoin', k: 'bowdoin schooner follow ship', ...beBtn('bowdoinbtn', '⚓ Bowdoin') },
  { t: 'Go up the crow’s nest', k: 'crows nest lookout mast up high', ...beBtn('crowsnest', '🔭 Crow’s nest') },
  // (v1237) the 3D camera: in the chart's own Bird's-eye it's the left rail's sliders (the pad shows in other Bird's-eye windows)
  { t: `Tilt the ${BE} camera`, k: 'tilt angle horizon look down overhead camera view pitch', birdsEye: true, steps: [{ sel: '#tilt-slider' }], where: 'the TILT slider on the left (in other Bird’s-eye windows: the pad on the right, ⤒ ⤓)', noDo: true },
  { t: `Raise or lower the ${BE} camera`, k: 'height higher lower altitude camera up down zoom closer farther', birdsEye: true, steps: [{ sel: '#zoom-slider' }], where: 'the zoom slider on the left (in other Bird’s-eye windows: the pad on the right, ▲ ▼)', noDo: true },
  { t: 'Switch region (Penobscot, Casco, Portsmouth, SF Bay, New York…)', k: 'region switch casco penobscot sf san francisco new york boston london portsmouth piscataqua kittery new hampshire exeter campus academy towns', ...beBtn('towns-toggle', 'Towns ▾ (top left panel)') },
];

// ── Search ─────────────────────────────────────────────────────────────────
const STOP = new Set('how do i can to the a an on off my me is are where wheres what whats turn show get make find want see please there of for it in up out this that hide go'.split(' '));
const SYN = { buoy: 'buoys', course: 'route', plot: 'route', rain: 'radar', snow: 'radar', storm: 'radar', boats: 'vessels', ships: 'vessels',
  planes: 'aircraft', airplanes: 'aircraft', '3d': 'birdseye', bird: 'birdseye', birds: 'birdseye', gpx: 'import', offline: 'download', rocks: 'hazards' };
const words = (s) => (s || '').toLowerCase().replace(/[‘’']/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const index = CATALOGUE.map(e => new Set(words(e.t + ' ' + e.k)));

/** Best matches for `query`: [{entry, score}] with score in 0..1 (share of the query's words matched). */
export function search(query, limit = 5) {
  const q = words(query).filter(w => !STOP.has(w)).map(w => SYN[w] || w);
  if (!q.length) return [];
  return CATALOGUE.map((entry, i) => {
    let hit = 0;
    for (const w of q) {
      if (index[i].has(w)) { hit += 1; continue; }
      let best = 0;
      for (const v of index[i]) {
        if (w.length >= 3 && (v.startsWith(w) || w.startsWith(v) && v.length >= 4)) best = Math.max(best, 0.8);
        else if (w.length >= 5 && lev(w, v) <= 1) best = Math.max(best, 0.7);
      }
      hit += best;
    }
    // a little for being reachable where the user is now
    const here = (!entry.birdsEye || inBirdsEye()) && (!entry.editing || editing());
    return { entry, score: hit / q.length + (here ? 0.01 : 0) + (entry.editing && editing() ? 0.05 : 0) };
  }).filter(r => r.score >= 0.5).sort((a, b) => b.score - a.score).slice(0, limit);
}

/** True when the text is plainly a how-to question for the finder. */
export const isHowQuestion = (text) => /^\s*(?:\?|how\s+(?:do|can|would)\s+i\b|how\s+to\b|where(?:'s|\s+is|\s+are|\s+do\s+i)\b|help\s+me\b|i\s+forgot\s+how\b)/i.test(text);

// ── Show me / Do it ────────────────────────────────────────────────────────
const FLASH_CSS = `.howdoi-flash { outline: 3px solid #ffd34d !important; outline-offset: 3px !important; border-radius: 6px;
  animation: howdoi-pulse 0.7s ease-in-out 4 !important; position: relative; z-index: 2147483000 !important; }
@keyframes howdoi-pulse { 50% { outline-color: rgba(255, 211, 77, 0.15); box-shadow: 0 0 0 8px rgba(255, 211, 77, 0.35); } }
@media (prefers-reduced-motion: reduce) { .howdoi-flash { animation: none !important; } }`;
function flash(el) {
  const doc = el.ownerDocument;
  if (!doc.getElementById('howdoi-flash-css')) { const st = doc.createElement('style'); st.id = 'howdoi-flash-css'; st.textContent = FLASH_CSS; doc.head.appendChild(st); }
  // a checkbox is tiny: flash its label row
  const target = el.matches('input[type="checkbox"]') ? (el.closest('label') || el) : el;
  target.classList.remove('howdoi-flash'); void target.offsetWidth; target.classList.add('howdoi-flash');
  setTimeout(() => target.classList.remove('howdoi-flash'), 3000);
}

/** Opens whatever the control lives in, then returns {el} for the control, or {msg} saying why it can't. */
async function reach(entry) {
  if (entry.birdsEye && !inBirdsEye()) return { msg: `That’s in ${BE}. Switch to it first: Map Type → ${BE}.`, el: $('#map-layer-select') };
  if (entry.editing && !editing()) return { msg: 'That’s while editing a route. Open one first: Routes → ✎ Edit, or click its line on the chart.', el: $('#route-picker-btn') };
  for (let i = 0; i < entry.steps.length; i++) {
    const s = entry.steps[i], last = i === entry.steps.length - 1;
    const el = docFor(s) && $(s.sel, docFor(s));
    if (!el) return { msg: 'That control isn’t available in this view or region.' };
    if (last) return visible(el) ? { el } : { msg: 'That control isn’t showing right now (it may not apply in this view or region).' };
    if (s.open && s.open()) { el.click(); await new Promise(r => setTimeout(r, 150)); }
  }
}

async function showMe(entry) {
  const r = await reach(entry);
  if (r.el) { r.el.scrollIntoView?.({ block: 'nearest' }); flash(r.el); }
  return r.msg || '';
}

async function doIt(entry) {
  if (entry.fill) {
    $('#cmd-open-btn')?.click();
    await new Promise(r => setTimeout(r, 120));
    const box = $('#text-input'); if (box) { box.value = entry.fill; box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
    return 'Finish the sentence with where you’re going, then press Enter.';
  }
  if (entry.birdsEye && !inBirdsEye()) return `That’s in ${BE}. Switch to it first: Map Type → ${BE}.`;
  if (entry.editing && !editing()) return 'That’s while editing a route. Open one first: Routes → ✎ Edit, or click its line on the chart.';
  const last = entry.steps[entry.steps.length - 1];
  if (last.option) {
    const s = $(last.sel); if (!s) return 'Map Type isn’t showing.';
    s.value = last.option; s.dispatchEvent(new Event('change', { bubbles: true }));
    return '';
  }
  const r = await reach(entry);
  if (!r.el) return r.msg;
  if (entry.act) entry.act(); else r.el.click();
  flash(r.el);
  return '';
}

// ── The card ───────────────────────────────────────────────────────────────
let card = null;
function build() {
  card = document.createElement('div');
  card.id = 'howdoi-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'How do I');
  card.innerHTML = `<div class="hd-title">❓ How do I… <button type="button" class="hd-close" aria-label="Close" title="Close">✕</button></div>
    <input type="text" class="hd-q" placeholder="e.g. turn on radar, hide buoys, plot a course" aria-label="What do you want to do?">
    <div class="hd-note" aria-live="polite"></div><ol class="hd-list"></ol>`;
  document.getElementById('app')?.appendChild(card) || document.body.appendChild(card);
  card.querySelector('.hd-close').addEventListener('click', close);
  const q = card.querySelector('.hd-q');
  q.addEventListener('input', () => render(q.value));
  q.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); if (e.key === 'Enter') card.querySelector('.hd-show')?.click(); e.stopPropagation(); });
}
function render(query) {
  const list = card.querySelector('.hd-list'), note = card.querySelector('.hd-note');
  note.textContent = '';
  list.innerHTML = '';
  const found = query.trim() ? search(query).map(r => r.entry) : (editing() ? CATALOGUE.filter(e => e.editing) : CATALOGUE.filter(e => !e.editing && (!e.birdsEye || inBirdsEye()))).slice(0, 8);
  if (!found.length) { note.textContent = 'Nothing like that yet. Try other words, e.g. “radar”, “buoys”, “route”.'; return; }
  for (const e of found) {
    const li = document.createElement('li');
    li.innerHTML = `<div class="hd-t"></div><div class="hd-w"></div><div class="hd-b"><button type="button" class="hd-show">Show me</button>${e.noDo ? '' : '<button type="button" class="hd-do">Do it</button>'}</div>`;
    li.querySelector('.hd-t').textContent = e.t;
    li.querySelector('.hd-w').textContent = (e.birdsEye && !inBirdsEye() ? `In ${BE}: ` : '') + e.where;
    li.querySelector('.hd-show').addEventListener('click', async () => { note.textContent = await showMe(e); });
    li.querySelector('.hd-do')?.addEventListener('click', async () => { note.textContent = await doIt(e); });
    list.appendChild(li);
  }
}
export function open(query = '') {
  if (!card) build();
  const q = card.querySelector('.hd-q');
  q.value = query.replace(/^\s*\?\s*/, '');
  card.hidden = false;
  render(q.value);
  q.focus();
}
export function close() { if (card) card.hidden = true; }
