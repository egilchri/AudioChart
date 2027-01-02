// The bays the 3D views can show (v992, requested: "a real clear way to switch back and forth between Casco and
// Penobscot" for armchair cruising). Each: its chart region's id (data/regions/<id>/), the world frame's origin
// (terrain3d.js), the overview's reach (past the bay, so its horizon is land), the box the camera's target stays in,
// and the whole-bay view. Penobscot's are the numbers Bird's-eye always had.
export const REGIONS3D = {
  'penobscot-bay': {
    name: 'Penobscot Bay', short: 'Penobscot',
    origin: [-68.87, 44.12],
    heliport: { name: 'Knox County Regional Airport', short: 'Knox County airport', lon: -69.0992, lat: 44.0603 },   // (where the Flyover's helicopter takes off: v1049)
    // other places she can start from, offered when you change the take-off spot (v1057, requested: "Add the Bar Harbor
    // airport as a place to start a Penobscot journey"): its apron, south of the runways' crossing, on the NAIP photo
    // (v1062, requested: "add the Coast Guard station as a takeoff possibility": the same wharf apron as its landing spot)
    bases: [{ name: 'Bar Harbor Airport', lon: -68.3624, lat: 44.4464 },
      { name: 'Southwest Harbor Coast Guard Station', short: 'SW Harbor Coast Guard', lon: -68.3126, lat: 44.2750 }],
    // places the Flyover's helicopter can land on the way (v1056, requested: "Crow Island in the Cranberry Isles, or
    // the open soccer field on Islesford"; spots checked on the NAIP photo): tick them in Landing spots
    landings: [
      { name: 'Crow Island', say: 'Landing on Crow Island', lon: -68.2384, lat: 44.2441 },   // (its grassy top; OSM's islet, off Little Cranberry's south shore)
      { name: 'Islesford soccer field', say: 'Landing on the Islesford soccer field', lon: -68.2380, lat: 44.2608 },   // (the mown field beside the town dock)
      // (v1058, requested: "Add the Coast Guard Station in Southwest Harbor as a place to land"): the open apron on its
      // wharf, Clark Point (OSM: Southwest Harbor Coast Guard Station Wharf)
      { name: 'Southwest Harbor Coast Guard Station', say: 'Landing at the Coast Guard station in Southwest Harbor', lon: -68.3126, lat: 44.2750,
        // said on the way there (v1084, requested: "On the flight to the coast guard station, say when it was set up there"):
        // history.uscg.mil (Southwest Harbor, Maine), the Southwest Harbor Public Library's archive, the Mount Desert Islander
        about: 'Clark Point has been a federal waterfront since 1937, when the U.S. Lighthouse Service set up its buoy depot here; two years later the Lighthouse Service was folded into the Coast Guard. The station itself goes back to a Life-Saving Station on Little Cranberry Island, set up by an Act of Congress in 1878. In the mid-1940s that station was moved here and joined to the Southwest Harbor station. Since 2005 the base has been a Sector Field Office of Coast Guard Sector Northern New England, home to its search and rescue crews and the patrol boat Bridle, some sixty to eighty people in all.' },
    ],
    // lakes and ponds (v1087, requested: "add Echo Lake and Long Pond to the map, so that I can add them to places"):
    // named on the map and listed under Lakes and ponds, to fly to or tick to fly over (OpenStreetMap's, Mount Desert)
    lakes: [
      { name: 'Echo Lake', lon: -68.3368, lat: 44.3270 },
      { name: 'Long Pond', lon: -68.3615, lat: 44.3276 },
    ],
    overview: [-69.45, 43.75, -67.95, 44.75],
    bay: [-69.25, 43.85, -68.1, 44.55],
    whole: { lon: -68.7, lat: 44.17, dist: 60000 },
    tz: 'America/New_York',   // (v1041: the scene's clock and the times shown are the bay's; regiontime.js)
  },
  'casco-bay': {
    name: 'Casco Bay & Midcoast', short: 'Casco',
    origin: [-70.05, 43.72],
    heliport: { name: 'the Portland Jetport', lon: -70.3093, lat: 43.6462 },   // (where the Flyover's helicopter takes off: v1049)
    // (v1088: east to Port Clyde with the chart region, for Rockland to Portland: Boothbay, Pemaquid, Muscongus Bay)
    overview: [-70.55, 43.42, -69.1, 44.12],
    bay: [-70.32, 43.55, -69.25, 44.05],
    whole: { lon: -70.06, lat: 43.71, dist: 40000 },
    tz: 'America/New_York',
  },
  // A trial run (v1019, requested: "do the quick test run for San Francisco Bay"): terrain, aerial photos and Live
  // AIS only, so far; no chart data (place names, marks) or buildings yet. Offered like Casco: ?region=sf-bay, or
  // the switch on an unlocked device.
  'sf-bay': {
    name: 'San Francisco Bay', city: 'San Francisco', short: 'SF Bay',
    origin: [-122.35, 37.8],
    heliport: { name: 'San Francisco International', lon: -122.3752, lat: 37.6261 },
    airports: ['sfo'], rail: 'sf-bay', railTrips: true, roads: 'sf-bay',   // (v1128: her freeways, for their traffic: www/data/roads/)
      // (v1116: her railway tracks, for the live trains: www/data/rail/)
   // (v1111: her runways, taxiways, lights, jet bridges, tower: www/data/airports/, airport3d.js)   // (where the Flyover's helicopter takes off: v1049; v1050: on the north ramp, by the big hangar, not the runways)
    // (v1118: north up the SMART line to Windsor, for her trains and the towns along her; the overview's photo in pieces,
    // bay3d.js. Sacramento was asked for, then dropped: a corridor up the river saved little, the rectangle's two eastern
    // photo pieces being needed for it anyway)
    // (v1120: and south down Caltrain's line to San Jose Diridon and Tamien, reported over a train in Palo Alto)
    overview: [-122.95, 37.22, -121.8, 38.7],
    bay: [-122.9, 37.28, -121.85, 38.62],
    belowSea: true,   // (Suisun Marsh's and the reclaimed baylands' ground below sea level: terrain3d.js readDem)
    whole: { lon: -122.33, lat: 37.78, dist: 55000 },
    hero: { lon: -122.393, lat: 37.791, dist: 4300, az: 248, tilt: 74 },   // (v1165: the opening shot: downtown's towers and the Bay Bridge from over the bay)
    course: true,   // (v1347: the Birdseye helicopter's, over the water: www/data/rivers/, tours3d.js)
    patrol: true,   // (v1369: the Quality Patrol's round: design/patrol/sf-bay.json, patrol3d.js)
    streets: true,   // (v1364: www/data/streets/sf-*.json, design/sf/build_sf_streets.py)
    landmarks: 'sf',   // (v1343: the Ferry Building, the Transamerica Pyramid, Coit Tower, Salesforce Tower: sflandmarks3d.js)
    chartWater: [-122.62, 37.42, -122.0, 38.17],   // (v1020: the chart's land tells water from land here; bay3d.js)
    trees: 'broadleaf',   // (v1032: a city's street and park trees, not Maine's spruce; bay3d.js)
    tz: 'America/Los_Angeles',
    armchair: true,   // (v1044: no chart in AudioChart; Bird's-eye leaves out what leads to one: bay3d.js)
  },
  // Portsmouth Harbor and the Piscataqua River (v1028, requested: "Let's bring piscataqua online, similar to how we
  // brought up San Francisco Bay"): Portsmouth, Kittery and New Castle, up the river to Great Bay, the Isles of
  // Shoals offshore. Its chart data is the region build of v399.
  'piscataqua': {
    name: 'Portsmouth', short: 'Portsmouth',   // (was Piscataqua on screen before; its id stays piscataqua, so old links and saved places work)
    origin: [-70.74, 43.07],
    heliport: { name: 'Portsmouth International at Pease', lon: -70.8233, lat: 43.0779 },   // (where the Flyover's helicopter takes off: v1049)
    overview: [-71.0, 42.85, -70.45, 43.25],
    bay: [-70.92, 42.94, -70.55, 43.18],
    whole: { lon: -70.73, lat: 43.06, dist: 30000 },
    trees: 'broadleaf',   // (a city's street and garden trees, not spruce)
    pigeons: ['', '-downtown', '-direct'],   // (its three pigeons: data/pigeon/, pigeon3d.js)
    drone: [-70.7540, 43.0773],   // (the Quality Patrol's drone, and by where its newest places start: data/drone/, drone3d.js)
    highTour: { name: 'High over Portsmouth', about: 'Round the whole city from high up, then down to Market Square, the Memorial Bridge, Prescott Park and Strawbery Banke · 9 min' },   // (the drone's: data/drone/piscataqua-high.json)
    drive: { name: 'Over the Memorial Bridge', about: 'In the Quality Patrol\'s truck: from Kittery over the river to Market Square, out Middle Street to Lincoln Avenue, and round again · 12 min', at: [-70.7475, 43.0862] },   // (its truck: data/drive/, patroltruck3d.js)
    jog: { name: 'A jog round downtown', about: 'With the Quality Patrol\'s jogger, on the sidewalks: Market Square, Daniel Street, Prescott Park, Strawbery Banke, the South End and back up Pleasant Street · 12 min', at: [-70.7540, 43.0755] },   // (data/jog/, patroljogger3d.js)
    airSigns: true,   // (street signs flying low over the town, not only walking)
    landmarks: 'portsmouth',   // (North Church, St John's: portsmouthlandmarks3d.js)
    parkTrees: 'lincoln-avenue',   // (round Lincoln Avenue, grown branch by branch as Central Park's are: design/buildings/street_trees.py)
    snow: true,   // (Snow in the Weather panel: snow3d.js)
    treesAt: 'portsmouth',   // (each where the lidar has it: www/data/trees/, design/buildings/lidar_trees.py)
    chartWater: [-70.97, 42.88, -70.39, 43.22],   // (Great Bay's flats and the back channels, as SF's)
    tz: 'America/New_York',
  },
  // Phillips Exeter Academy, in Exeter, New Hampshire (v1396): a Bird's-eye of its own. At first its campus and nothing round it; then, asked
  // ("the transition to campus is too abrupt"), in its town: the streets, houses, downtown and rivers about it (design/buildings/exeter_town.py)
  'exeter': {
    name: 'Phillips Exeter Academy', short: 'Exeter campus',
    origin: [-70.948, 42.978],
    heliport: { name: 'the playing fields', lon: -70.9410, lat: 42.9785 },   // (where the Flyover's helicopter takes off)
    overview: [-71.2, 42.82, -70.7, 43.14],
    bay: [-70.97, 42.955, -70.92, 43.0],
    whole: { lon: -70.9475, lat: 42.9785, dist: 1700 },
    hero: { lon: -70.9507, lat: 42.9797, dist: 330, az: 325, tilt: 60 },   // (the opening shot: the library, the lawn and the Academy Building)
    campus: 'exeter',   // (its halls and grounds: exetercampus3d.js, exetergrounds3d.js; www/data/landmarks/)
    trees: 'broadleaf',
    parkTrees: 'exeter-campus',   // (the trees among the halls, grown branch by branch: design/buildings/campus_trees.py)
    photoKept: './data/photos/exeter',   // (its ground's aerial photos, kept with the site)
    parkWater: 'exeter',   // (the Exeter River, over the tide: www/data/parkwater/)
    treesAt: 'exeter',   // (each where the lidar has it: www/data/trees/)
    snow: true,
    landing: { at: [-70.950556, 42.980973], name: 'Landing in the quad', about: 'By helicopter from way up high, down between Phillips and Langdell Halls; then a walk round the quad' },   // (landing3d.js, data/landing/exeter.json)
    drone: [-70.9503, 42.9797],   // (the Quality Patrol's drone, round the halls and out to the stadium: data/drone/exeter.json)
    sights: [['Academy Building', 'Hall', 42.98005, -70.95095, 110, 340], ['Class of 1945 Library', 'Louis Kahn, 1971', 42.97885, -70.94945, 100, 130], ['Phillips Church', 'Church', 42.97915, -70.9515, 90, 265], ['Elm Street Dining Hall', 'Louis Kahn, 1971', 42.97875, -70.94885, 100, 215], ['Phelps Science Center', 'Hall', 42.98005, -70.9522, 110, 245], ['Thompson Field House and Love Gymnasium', 'Athletics', 42.9758, -70.9478, 260, 235], ['The stadium', 'Athletics', 42.9755, -70.9405, 300, 300]],
    tz: 'America/New_York',
    armchair: true,
  },
  // New York Harbor (v1032, requested: "Manhattan and Brooklyn, etc"): the Lower and Upper Bay, the Hudson to the
  // George Washington Bridge, the East and Harlem Rivers, the Kills, Jamaica Bay. Chart data from the region build.
  'new-york-harbor': {
    patrol: true,   // (v1369: the Quality Patrol's round: design/patrol/new-york-harbor.json)
    name: 'New York Harbor', city: 'New York', short: 'New York',
    origin: [-74.0, 40.69],
    heliport: { name: 'the Downtown Manhattan Heliport', lon: -74.0089, lat: 40.7011 },   // (where the Flyover's helicopter takes off: v1049)
    overview: [-74.35, 40.4, -73.6, 41.0],
    bay: [-74.28, 40.47, -73.68, 40.93],
    whole: { lon: -74.02, lat: 40.66, dist: 40000 },
    dryPits: 60000,   // (blue blotches among Hoboken's and Jersey City's streets, filled land that reads at sea level: as Boston's)
    dryBanks: true,   // (v1372: the low banks under its buildings and streets, which read as water: www/data/dry/, design/nyc/dry_banks.py)
    chartWater: [-74.3, 40.45, -73.65, 40.95],   // (the Meadowlands and Jamaica Bay's marshes, as SF's flats)
    trees: 'broadleaf',
    tz: 'America/New_York',
    hero: { lon: -74.017, lat: 40.706, dist: 4200, az: 42, tilt: 75 },   // (v1165: the opening shot: Lower Manhattan's towers from over the Upper Bay, Liberty before them)
    streets: true,   // (v1193: its streets in asphalt, sidewalks and markings, round the building areas: www/data/streets/, design/streets; streets3d.js)
    cliffs: true,   // (v1191: the Palisades, from OSM's natural=cliff: www/data/cliffs/, design/cliffs; bay3d.js)
    // (sights 🔍 Search flies to, close: [name, kind, lat, lon, distance m, looking °]; "how do I find the rocks?")
    sights: [['Umpire Rock (Rat Rock)', 'Central Park rock', 40.76917, -73.97775, 130, 330], ['The Hernshead', 'Central Park rock', 40.77753, -73.97279, 130, 300], ['Summit Rock', 'Central Park rock', 40.78314, -73.97004, 160, 330],
      ['Vista Rock (Belvedere Castle)', 'Central Park rock', 40.77941, -73.96907, 170, 180], ['Overlook Rock', 'Central Park rock', 40.76627, -73.97311, 120, 330], ['Crime Busters Rock', 'Central Park rock', 40.76783, -73.97561, 120, 330],
      ["Children's Rock", 'Central Park rock', 40.76994, -73.96962, 120, 300], ['Great Hill', 'Central Park rock', 40.79694, -73.95889, 220, 330], ['Worthless Boulder', 'Central Park rock', 40.79831, -73.95476, 110, 330],
      ['The Reservoir (Jacqueline Kennedy Onassis)', 'Central Park', 40.7835, -73.9625, 420, 15], ['Harlem Meer', 'Central Park', 40.7965, -73.9520, 260, 200],
      ['North Woods', 'Central Park', 40.7984, -73.9556, 300, 200], ['The Mall and Literary Walk', 'Central Park', 40.7717, -73.9719, 260, 20], ['The Ramble', 'Central Park', 40.7776, -73.9697, 350, 330], ['Bow Bridge', 'Central Park', 40.77576, -73.97177, 120, 60], ['The Lake', 'Central Park', 40.7763, -73.9721, 500, 330]],
    parkTrees: 'central-park',   // (its trees, each where the lidar has it: www/data/trees/; parktrees3d.js)
    parkWater: 'central-park',   // (its lakes and ponds: www/data/parkwater/, design/parks/build_waters.py; parkwater3d.js)
    noTrees: [[[-74.04723, 40.69105], [-74.04592, 40.69105], [-74.04529, 40.69085], [-74.04525, 40.69046], [-74.04592, 40.69032], [-74.04607, 40.69013], [-74.04592, 40.68984], [-74.04612, 40.68936], [-74.04718, 40.69039]], [[-74.04573, 40.69026], [-74.04522, 40.6905], [-74.04459, 40.6898], [-74.0451, 40.68949]], [[-74.04539, 40.68955], [-74.04466, 40.6899], [-74.0435, 40.68966], [-74.04348, 40.68925], [-74.04365, 40.6887], [-74.04438, 40.6885], [-74.04551, 40.68903]],
      [[-74.04033, 40.69902], [-74.0404, 40.69945], [-74.0398, 40.69973], [-74.03873, 40.69892], [-74.0392, 40.69857], [-74.03967, 40.69847], [-74.04007, 40.69872]], [[-74.03883, 40.69951], [-74.0386, 40.69963], [-74.03827, 40.69961], [-74.03773, 40.69933], [-74.0381, 40.69902], [-74.03823, 40.69837], [-74.039, 40.69842], [-74.0385, 40.69905], [-74.0388, 40.6992]], [[-74.04297, 40.699], [-74.04127, 40.70034], [-74.04073, 40.70024], [-74.03993, 40.70089], [-74.03867, 40.70001], [-74.03927, 40.69953], [-74.03967, 40.70029], [-74.04033, 40.69994], [-74.04093, 40.69988], [-74.0418, 40.69928], [-74.0427, 40.69882]], [[-74.0412, 40.69958], [-74.041, 40.69968], [-74.03913, 40.69827], [-74.03933, 40.69814]], [[-74.04247, 40.69822], [-74.04207, 40.69852], [-74.04147, 40.69796], [-74.04067, 40.69791], [-74.0402, 40.69781], [-74.03993, 40.69771], [-74.041, 40.697], [-74.04117, 40.69708], [-74.04187, 40.69763]]],   // (open ground, off the State's aerial photographs, v1359: Liberty Island's circle, mall, and fort with its lawn; Ellis Island's forecourt, round lawn and point, paved lots, slipside walk and south lawn)
    cityWalls: true,   // (its brownstones, walk-ups, shopfronts and roofs: nycwalls3d.js, design/nyc/house_walls.py)
    cityGround: true,   // (the blurred photo between its buildings drawn as paving and grass near by: terrain3d.js cityShader)
    landmarks: 'nyc',   // (the Intrepid and the towers the helicopter tours pass: nyclandmarks3d.js)
    river: 'tour',   // (the East River, for the Birdseye helicopter and the drone: www/data/rivers/, tours3d.js; its ships steer as they always have)
    parkBridges: true,   // (v1346: Bow Bridge, parkbridges3d.js)
    parkRocks: 'central-park',   // (Central Park's outcrops, from lidar and photos: www/data/rocks/, design/parks; parkrocks3d.js)
    rail: 'new-york-harbor',   // (v1154: the subway, PATH, the LIRR, Metro-North and NJ Transit's tracks, tunnels marked; the MTA's live trains)
    armchair: true,   // (v1044: no chart in AudioChart; Bird's-eye leaves out what leads to one: bay3d.js)
  },
  // Boston Harbor (v1138, requested: "a new region for Boston ... airport, trains, maybe the 'T', and of course ships"):
  // the Inner Harbor, the Charles and Mystic mouths, the Harbor Islands, Quincy and Hingham Bays to Hull, Winthrop,
  // Nahant and Lynn; Logan in the middle of it. Chart data from the region build (23 ENC cells, boston_only).
  'boston-harbor': {
    patrol: true,   // (v1369: the Quality Patrol's round: design/patrol/boston-harbor.json)
    name: 'Boston Harbor', city: 'Boston', short: 'Boston',
    origin: [-71.0, 42.34],
    heliport: { name: 'Boston Logan International', lon: -71.0181, lat: 42.3730 },   // (the north cargo ramp)
    airports: ['bos'], rail: 'boston-harbor', roads: 'boston-harbor',   // (v1146: her freeways' traffic: www/data/roads/)
      // (the railways and the T's lines, tunnels marked: www/data/rail/; her runways, taxiways, jet bridges and tower: www/data/airports/bos.json, design/airports)
    overview: [-71.25, 42.17, -70.72, 42.52],
    bay: [-71.25, 42.17, -70.72, 42.52],   // (v1140, reported over a Haverhill Line train at Wakefield: the detail ground everywhere the trains are shown, not just round the harbor)
    whole: { lon: -71.0, lat: 42.34, dist: 32000 },
    hero: { lon: -71.054, lat: 42.356, dist: 3600, az: 300, tilt: 74 },   // (v1165: the opening shot: downtown from over the harbor)
    belowSea: true, dryPits: 40000,   // (the Pike's trench and the filled Back Bay and South End read at or under sea level: land, not water; bay3d.js)
    chartWater: [-71.12, 42.2, -70.75, 42.48],   // (the chart's land tells the flats from the land: bay3d.js)
    landmarks: 'boston',   // (the State House, the Custom House Tower, the USS Constitution: bostonlandmarks3d.js)
    course: true,   // (v1367: two Birdseye helicopters, up the harbor and up the Charles: www/data/rivers/, tours3d.js)
    clear: [[-71.0973, 42.3466, 105], [-71.063576, 42.357894, 28]],   // (no trees on the State House's front lawn, nor on the outfield at Fenway Park: the photo's grass read as woods; bay3d.js)
    trees: 'broadleaf',
    tz: 'America/New_York',
    armchair: true,
  },
  // London and the Thames (v1314, requested: "do to London what we already did in Ted's Birdseye to New York and San
  // Francisco ... start with the buildings and Thames"): the river from Kew down past Greenwich and the Barrier to Erith.
  // Outside the United States, so neither 3DEP nor NAIP: its ground is Ordnance Survey's Terrain 50 with OpenStreetMap's
  // water burnt in (www/data/dem/london/, design/london/build_dem.py), its photos Sentinel-2 cloudless (EOX)
  'london': {
    patrol: true,   // (v1369: the Quality Patrol's round: design/patrol/london.json)
    name: 'London and the Thames', city: 'London', short: 'London',
    origin: [-0.1, 51.5],
    heliport: { name: 'the London Heliport at Battersea', lon: -0.1797, lat: 51.4700 },
    overview: [-0.85, 51.2, 0.65, 51.8],
    bay: [-0.5, 51.36, 0.28, 51.62],
    whole: { lon: -0.1, lat: 51.5, dist: 30000 },
    hero: { lon: -0.105, lat: 51.502, dist: 3800, az: 60, tilt: 74 },   // (from over the river by Westminster, looking down it to the City)
    dem: ['n52w001', 'n52w000'], demShift: 1,   // (its files 0.75" a cell against 3DEP's 1/3": one level nearer full size)
    photoWms: { url: 'https://tiles.maps.eox.at/wms', layer: 's2cloudless-2024', src: 's2', lift: 1, kept: './data/photos/london' },
    credit: 'Elevation © Crown copyright, Ordnance Survey (Terrain 50, OGL) · Photos Sentinel-2 cloudless 2024 by EOX (contains modified Copernicus Sentinel data) · Water © OpenStreetMap contributors · Street trees Greater London Authority (OGL) · Powered by TfL Open Data (contains OS data © Crown copyright and database rights)',
    streets: true,   // (v1318: OpenStreetMap's, STYLE=uk)
    rail: 'london', railFeed: 'tube',   // (v1322: the Tube's tracks, and its trains from TfL: tube3d.js)
    paved: true,   // (v1357: her ground between the buildings, terrain3d.js cityShader; her banks, londonbanks3d.js)
    river: true,   // (v1329: her boats carried on round its bends)
    moored: 'london',   // (v1321: www/data/moored/, mooredships3d.js)
    eye: true,   // (v1331: the London Eye, londoneye3d.js)
    landmarks: true,   // (v1333: the Tower, Tower Bridge and London Bridge, londonlandmarks3d.js)
    trees: 'broadleaf',
    tz: 'Europe/London',
    armchair: true,
  },
};
export const REGION3D_KEY = 'audiochart-bay3d-region';
const inBox = (b, lon, lat) => lon >= b[0] && lon <= b[2] && lat >= b[1] && lat <= b[3];
// The bay this page shows: ?region=<id>; else the bay holding ?lat/?lon (the chart's view when the app opens
// Bird's-eye there); else, in Bird's-eye itself, the one you last switched to; else Penobscot.
export function region3dId() {
  const q = new URLSearchParams(location.search), r = q.get('region');
  if (q.get('app') === 'nyc') return 'new-york-harbor';   // (v1315 NYC Live: New York only)
  if (REGIONS3D[r]) return r;
  const lat = Number(q.get('lat')), lon = Number(q.get('lon'));
  if (q.get('lat') && q.get('lon') && Number.isFinite(lat) && Number.isFinite(lon)) {
    const hit = Object.keys(REGIONS3D).find(id => inBox(REGIONS3D[id].overview, lon, lat));
    if (hit) return hit;
  }
  if (/bay3d\.html$/.test(location.pathname)) { try { const s = localStorage.getItem(REGION3D_KEY); if (REGIONS3D[s]) return s; } catch (_) {} }
  return 'penobscot-bay';
}
// which bays the switch offers: Penobscot and Casco (public since v1091, with the app's region); the others only once
// the app is unlocked for this device (?dev=1, app.js CRUISE_PROFILES), or while you're in one
const PUBLIC3D = ['penobscot-bay', 'casco-bay'];
export function regions3dOffered(current) {
  let dev = false; try { dev = localStorage.getItem('audiochart-dev-unlocked') === '1'; } catch (_) {}
  return Object.keys(REGIONS3D).filter(id => PUBLIC3D.includes(id) || dev || id === current);
}
