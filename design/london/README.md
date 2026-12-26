# London in Bird's-eye (v1314)

Outside the United States, so no USGS 3DEP, NAIP or lidar. Run from a scratch folder (`ldn/`):

1. **Ground**: Ordnance Survey Terrain 50, ASCII grid (https://api.os.uk/downloads/v1/products/Terrain50/downloads, OGL).
   Unzip the SP SU TL TM TQ TR squares' .asc into `asc/`, `gdalbuildvrt -a_srs EPSG:27700 os50/os50.vrt asc/*.asc`.
2. **Water**: Overpass (natural=water, waterway=riverbank, water=river/dock, landuse=reservoir in bbox 51.2,-0.85,51.8,0.65,
   `-A "AudioChart-build/1.0" -H "Accept: */*"` or overpass-api.de answers 406), `ogr2ogr -f GeoJSON water.geojson water.osm multipolygons`.
3. `python3 build_dem.py` (from that folder): 0.75" cells, water -3, land ≥ 0.8 m, overviews where a coarse cell is water
   only if ≥ 35% of it is; copy `out/USGS_13_*.tif` to `www/data/dem/london/`. regions3d.js `dem`, `demShift: 1`.
4. **Buildings**: Overpass, box 51.455,-0.26,51.523,0.08: `way["building"]; out geom tags;` in strips (all at once gets a
   502); `way["building:part"]; out geom tags;` (parts.json); and the multipolygon relations of both with `out geom;`
   (rel.json: `out geom tags` leaves out the members' inner/outer roles, so the courtyards were filled until v1318). Then
   `python3 build_osm_buildings.py b1.json ... parts.json rel.json`. Walls: terrain3d.js wallMat, house 8 (masonry) and 9 (glass).
   Streets: `STYLE=uk python3 ../streets/build_streets.py ldn-westminster ...`. Bridges: `python3 build_bridges.py water.geojson br.json`.
   Then the **moored ships** (v1321): `python3 build_moored.py b1.json ... b7.json rel.json` writes www/data/moored/london.json and takes the ships out of the tiles.
   **Landmarks** (v1332): `python3 fill_pools.py` after build_dem.py, `python3 tag_landmarks.py` after build_osm_buildings.py (it rewrites the tiles).
   **More districts** (v1357): `ONLY=ldn-kew,ldn-wandsworth python3 build_osm_buildings.py ...` writes just those tiles, then their streets.
   **The city helicopter's course** (v1361): `python3 build_city_course.py`; `fill_pools.py` fills Trafalgar Square's fountains too.
   **Embankments** (v1357): `python3 build_embankment.py river.geojson`.
   **Streets and house fronts** (v1366): `python3 fit_streets.py`, last of all, no download: fits the roads between the buildings, says which wall is
   on a street (`w`), where cars park, which roads are a park's. It can be run again (it keeps the first widths in `w0`).
   **Trees, crossings, bus lanes, shops** (v1366): `python3 street_things.py trees.csv cross.json shops.json bus.json`, after fit_streets.py each time; sources at its top.
   Then the **London Eye** (v1331): `python3 build_eye.py` takes its parts out of the Westminster tile (www/js/londoneye3d.js draws it).
   Then the **Tower, Tower Bridge and London Bridge** (v1333): `python3 build_landmarks.py` (www/js/londonlandmarks3d.js draws them).
5. **Photos**: EOX Sentinel-2 cloudless 2024 WMS (CORS open), regions3d.js `photoWms`; credit line in `credit`.

Not yet: the Tube (TfL's feed answers without a key; `api.tfl.gov.uk/Mode/tube/Arrivals?count=-1`); the birdseye relay's AIS box is committed, not deployed.
