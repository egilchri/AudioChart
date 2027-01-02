# Town buildings for the 3D helm view

`www/data/buildings/<town>.json` is built offline per town and listed in
`www/data/buildings/index.json` (file + bbox); `helm3d.js` loads every town
whose bbox is near the route. Built so far (Casco Bay, v996: Portland, South Portland, Peaks, Little and Great Diamond, Long, Cliff and Chebeague; v999: South Freeport and Bustins Island; from the ME_SouthCoastal_1_2020 survey and Microsoft quadkey 030233120, Portland with `MAXH=70`): Carvers Harbor (v833), North Haven village
and the Fox Islands Thorofare (v835), Camden (v836), Rockland and Rockport (v839),
Stonington, Islesford, Great Cranberry and Northeast Harbor (v840), Southwest Harbor and the
WoodenBoat School in Brooklin (v841), Bar Harbor and Castine (v842), Belfast and Searsport (v843), and the ferry terminals at Lincolnville Beach, Grindle Point (Islesboro), Bass Harbor and Swan's Island (v950, with Microsoft footprints; Bass Harbor and Swan's from ME_MidCoast_1_2021; the MDI towns use
the ME_MidCoast_1_2021 lidar survey, via `EPT=`).

Along SMART's line (v1118, `40 sf 9`): Larkspur, San Rafael, Terra Linda, Hamilton and Novato from `USGS_LPC_CA_NoCal_Wildfires_B5b_QL1_2018`; Petaluma, Cotati and Rohnert Park, Santa Rosa, the Sonoma County Airport station and Windsor from `CA_NorthernCA_1_B22`. Their NAIP photos fell back to The National Map's USGS imagery (build_town.py); EPT and its hierarchy are fetched with retries (S3 resets and 502s were common).

Along Caltrain's line (v1120, `40 sf 9`): Burlingame, San Mateo, San Carlos and Belmont, Redwood City from `CA_CaliforniaGaps_3_B23`; Palo Alto and Menlo Park, California Avenue, Mountain View, Sunnyvale and San Jose from `CA_SantaClaraCounty_2020`.

Sources:

- **Footprints:** OpenStreetMap (ODbL). Credit is shown in the scene.
  Overpass query: `way["building"]` plus `way["man_made"~"pier|breakwater"]`
  in the bbox, `out geom tags`. Send a User-Agent, or overpass-api.de returns 406.
- **Gap fill (optional):** Microsoft's ML building footprints (ODbL), one quadkey file per
  area: look the zoom-9 quadkey up in `global-buildings/dataset-links.csv`, then pass
  `MS=<file.csv.gz>`. A Microsoft footprint is used only where no OSM building covers its
  centre or sits within 8 m. Camden: OSM had 541 buildings and Microsoft filled in 1,851.
  The scene credit then adds Microsoft.
  A Microsoft footprint with no ground-class lidar within 8 m is dropped: it is on the water
  (a moored boat or float the model took for a building).
- **Heights:** the USGS 3DEP lidar point cloud. The Entwine EPT is on AWS:
  `usgs-lidar-public/<project>/ept.json`. Carvers Harbor uses
  ME_MidCoast_2_2021, found with hobuinc/usgs-lidar's
  `boundaries/resources.geojson`. EPT coordinates are web mercator (EPSG:3857),
  and Z is NAVD88, the same datum as the 3DEP DEM the terrain uses.
- **Roof colours:** the USDA NAIP image of the bbox from
  imagery.nationalmap.gov `exportImage` (4000 px).

Buildings whose centre is outside the town's bbox are skipped, since they belong to the neighbouring town's file.
Rockland's breakwater and its light are skipped by name (SKIP), because helm3d.js models them by hand.
An airport (v1111, SFO, survey `CA_CaliforniaGaps_3_B23`): `FLAT_OVER=900 PALETTE_BIG=airport` keeps footprints over 900 m² flat-roofed, in the airport palette (white, light grey, blue-grey glass), with curtain walls (`cw`: big panes on tall floors, terrain3d.js). The airport's ground (runways, taxiways, lights, jet bridges, tower) is a separate layer: `design/airports/build_airport.py` → `www/data/airports/<id>.json`, drawn by `www/js/airport3d.js`.
A named building whose OSM outline or roof the lidar contradicts can be replaced by hand-fitted blocks in `overrides.json` (keyed by its OSM name); build_buildings.py emits those instead. So far: Southwest Harbor's Coast Guard station (v1092).
An area spanning two quadkeys gets its Microsoft files concatenated (`cat a.gz b.gz > ms.csv.gz`).

Steps (Python venv with `laspy[lazrs] numpy pillow`). Each script reads the town from the environment:
`BBOX=west,south,east,north`, `TOWN="display name"`, and `EPT=<lidar project>`
(the default is ME_MidCoast_2_2021). Fetch the NAIP image at a size with the bbox's aspect ratio.
Then add the town to index.json (an optional `"focus": [lon, lat]` tells the bird's-eye view,
bay3d.html, where to aim when flying to the town; without it, it aims at the densest cluster of buildings):

    python ept_hier.py ept.json nodes.json             # EPT nodes touching the bbox, point counts per depth
    python ept_fetch.py nodes.json pts.npy 9           # points to depth 9 (~0.7 pts/m²), clipped to the bbox
    python build_buildings.py osm.json pts.npy naip.jpg ../../www/data/buildings/<town>.json

How each building is built:

- **Ground:** the 30th percentile of ground-class points within 8 m outside the footprint.
- **Eave and ridge:** the 12th and 92nd percentiles of non-ground points inside it. The ridge is capped at a 50° pitch, which stops overhanging trees inflating it.
- **Missing data:** buildings with fewer than 4 points get a default size.
- **Roof shape:** footprints that fill more than 85% of their minimum rectangle get a gable roof along the long side. The rest get a flat roof.
- **Wall colours:** chosen from a weighted Maine palette, by OSM id.
- **Piers:** the deck height is the 60th percentile of points within 2 m of the pier's line.

San Francisco's hills and western shore (v1353, `sf 7`, survey `CA_SanFrancisco_1_B23`, so dense that depth 7 is enough: depth 9 would fetch hundreds of millions of points): Nob Hill and Russian Hill, Pacific Heights and Cow Hollow, the Presidio and Crissy Field, Sea Cliff to the Outer Richmond (`MAXH` 70 for all, which cuts a few Nob Hill hotels short). Run `design/sf/tag_landmarks.py` and then `design/sf/tag_shore.py` after any San Francisco rebuild.

Portsmouth (rebuilt 2026-12-27, survey `NH_Coastal_1_2019`, `MAXH` 40): `portsmouth` again, OpenStreetMap having 2,933 buildings where it had 1,647, and `portsmouth-south-end` beside it (South End, New Castle Avenue, Little Harbor). Then `cap_trees.py`, for garages measured to the treetops over them (`KEEP="-70.7625,43.0735,-70.752,43.0815"` for downtown), docks over 7 m set to 1.6 m, and 22 navy yard buildings taken out of `new-castle`, `kittery` having them too. Streets: `STYLE=village DOWNTOWN="-70.765,43.0725,-70.752,43.0815;-70.7585,43.069,-70.7465,43.0765" python3 build_streets.py portsmouth portsmouth-south-end`.

Portsmouth's houses, trees, streets and Memorial Bridge, in this order (after `build_town.py` and `cap_trees.py`, with the lidar points they cached, `pts.npy`):

    WALK=1 STYLE=village DOWNTOWN="-70.765,43.0725,-70.752,43.0815;-70.7585,43.069,-70.7465,43.0765" python3 design/streets/build_streets.py portsmouth portsmouth-south-end
    KEEP="-70.7625,43.0735,-70.752,43.0815" python design/buildings/fit_houses.py portsmouth <pts.npy>      (once only on a fresh build: it splits off porches and ells)
    python design/buildings/fit_houses.py portsmouth-south-end <pts.npy>
    python design/buildings/downtown_brick.py <pts.npy>      (after fit_houses: downtown's brick, its flat roofs' heights, North Church and St John's left to portsmouthlandmarks3d.js)
    python3 design/bridges/memorial_bridge.py
    python design/buildings/lidar_trees.py portsmouth portsmouth=<pts.npy> portsmouth-south-end=<pts.npy>
    python3 design/drone/build_drone.py piscataqua      (the patrol drone's round; fails if a tree or roof is in its way)

Houses OpenStreetMap lacks (South Street, the South End; after `downtown_brick.py`, before `lidar_trees.py`): `BOX=... python find_houses.py <tile> <pts.npy> found.json`, then
`build_buildings.py found.json ...` and `fit_houses.py` on a scratch copy of `design/buildings` and `www/data`, then `python3 add_found.py <tile> <the scratch copy's tile.json>`, then
`python3 design/streets/fit_width.py " -70.7605,43.0640,-70.7480,43.0765" portsmouth portsmouth-south-end` (lanes narrowed to their houses). Boxes done: -70.7605,43.0640,-70.7520,43.0745 and, in the
South End's tile, -70.7520,43.0640,-70.7480,43.0745. Then the trees, and the pigeon (`design/pigeon/`).

Lincoln Avenue, last of all (after `downtown_brick.py`, `lidar_trees.py` and the drone's round): `python street_houses.py <pts.npy>` (its houses and those of Union, Middle, Miller, Merrimack and Broad Streets, and downtown's blocks and shopfronts, from
`street_houses.json`) and `python street_trees.py <naip.jpg>` (its trees). Run both again if the tile is rebuilt.

Kittery's Foreside (v1393; lidar NH_Coastal_1_2019, box -70.7535,43.0800,-70.7415,43.0890), in this order on a fresh `kittery.json`: `TOWN=kittery python street_houses.py <pts.npy>` (from `kittery_houses.json`), `python3 design/buildings/kittery_split.py`,
`python fit_houses.py kittery <pts.npy>` (after them: it splits porches off the houses it fits, and skips the ones drawn one by one), `ADD=1 python lidar_trees.py portsmouth "kittery=<pts.npy>@-70.752,43.0800,-70.7416,43.0890"`, then `street_houses.py` once more
if a tree stands in a building (it drops them).

### Exeter: the Phillips Exeter Academy campus (v1396)

`python build_town.py exeter "Phillips Exeter Academy, Exeter" -70.958,42.9725,-70.9375,42.985 <NH Coastal 1 2019 ept>` (its photo must be asked for with `adjustAspectRatio=false`, or it comes back stretched), `exeter.py`
(walks, lawns, courts: `www/data/landmarks/exeter.json`), then, on the tile: `exeter_tile.py before`, `KEEP="-70.9497,42.9806,-70.9440,42.9826" cap_trees.py exeter <pts.npy>`, `KEEP="-70.9486,42.9811,-70.9440,42.9826" fit_houses.py exeter <pts.npy>`,
`exeter_tile.py after <osm.json>`, `exeter_houses.py <pts.npy>` (the clapboard houses, wing by wing; again after any `exeter.py`), `lidar_trees.py exeter exeter=<pts.npy>`, `exeter_campus.py <the OSM relation 16473964, full.json>` (all of it cut to the Academy's own grounds, and the mask of them for the ground), `campus_trees.py <naip.jpg>`.
The halls are drawn by hand, from their outlines' and the lidar's sizes, in `www/js/exetercampus3d.js`; the grounds are `www/js/exetergrounds3d.js`. It's a region of its own (`exeter` in `www/js/regions3d.js`, its `campus` key).

Since v1399 it stands in its town, so `exeter_campus.py` only makes the mask the small map shows the grounds with (`CUT=1` cuts everything to the campus, as v1396 did). The rest of the town is `exeter_town.py` (the tile `exeter-town`: outlines from OpenStreetMap, heights by kind and size, not measured; and the rivers, `www/data/parkwater/exeter.json`), its streets `OSMFILE=<osm.json> STYLE=village WALK=1 NOT_IN=exeter python3 design/streets/build_streets.py exeter-town`.
