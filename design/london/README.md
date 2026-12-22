# London in Bird's-eye (v1314)

Outside the United States, so no USGS 3DEP, NAIP or lidar. Run from a scratch folder (`ldn/`):

1. **Ground**: Ordnance Survey Terrain 50, ASCII grid (https://api.os.uk/downloads/v1/products/Terrain50/downloads, OGL).
   Unzip the SP SU TL TM TQ TR squares' .asc into `asc/`, `gdalbuildvrt -a_srs EPSG:27700 os50/os50.vrt asc/*.asc`.
2. **Water**: Overpass (natural=water, waterway=riverbank, water=river/dock, landuse=reservoir in bbox 51.2,-0.85,51.8,0.65,
   `-A "AudioChart-build/1.0" -H "Accept: */*"` or overpass-api.de answers 406), `ogr2ogr -f GeoJSON water.geojson water.osm multipolygons`.
3. `python3 build_dem.py` (from that folder): 0.75" cells, water -3, land ≥ 0.8 m, overviews where a coarse cell is water
   only if ≥ 35% of it is; copy `out/USGS_13_*.tif` to `www/data/dem/london/`. regions3d.js `dem`, `demShift: 1`.
4. **Buildings**: Overpass `way["building"];relation["building"]["type"="multipolygon"]; out geom tags;` in strips
   (the whole 51.472..51.523, -0.19..0.013 box at once gets a 502), then
   `python3 build_osm_buildings.py b1.json b2.json ...` and `python3 ../buildings/tower_palette.py 35 ../../www/data/buildings/ldn-*.json`.
5. **Photos**: EOX Sentinel-2 cloudless 2024 WMS (CORS open), regions3d.js `photoWms`; credit line in `credit`.

Not yet: courtyards (OSM inner rings are filled), bridges, landmarks, Tube (TfL key needed), AIS box in the birdseye relay.
