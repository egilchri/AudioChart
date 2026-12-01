# "Under New York" poster (24 x 36 in, 1:9000)

Christmas 2026 gift poster from the Bird's-eye ⛏ Underground view, redrawn as vectors for print.

- `under-new-york-24x36.pdf`: vector, 24 x 36 in; send this to the printer
- `under-new-york-24x36.jpg`: 7200 x 10800 px (300 dpi), for printers that take only JPEG
- `render_under_new_york.py`: `python3 render_under_new_york.py <repo> osm.json > poster.svg`

osm.json is an Overpass fetch (out geom tags) of highway (motorway..residential, links, pedestrian),
leisure park/garden/playground, landuse grass/cemetery and natural=water in bbox 40.683,-74.050,40.776,-73.941.
SVG to PDF: headless Chrome --print-to-pdf with @page size 24in 36in. PDF to JPEG: sips -Z 10800
(Chrome's own screenshot leaves big SVGs half-drawn).

## Landscape version (36 x 24 in, 1:7800, north up)

Framed like the app's ⛏ Underground map (screenshot 2026-11-30): centre -74.0010, 40.7150; Jersey City to the
Navy Yard, Greenwich Village to Brooklyn Heights. Grey street-map base, OSM place names.
`render_under_new_york_landscape.py` → `under-new-york-36x24.pdf` / `.jpg` (10800 x 7200 px).

## Landscape version (36 x 24 in, 1:7800, north up)

Framed like the app's ⛏ Underground map (screenshot 2026-11-30): centre -74.0010, 40.7150; Jersey City to the
Navy Yard, Greenwich Village to Brooklyn Heights. Grey street-map base, OSM place names.
`render_under_new_york_landscape.py` → `under-new-york-36x24.pdf` / `.jpg` (10800 x 7200 px).
Trains: `node snapshot_trains.mjs trains.json` (local server on :8811, headless Chrome on :9611) captures the live
⛏ Underground markers; pass it as the third argument. The poster uses `trains-2026-11-30T1915Z.json` (2:15 pm EST).

Test print: `test-print-11x17.pdf` is an actual-size 17 x 11 in crop (Lower Manhattan) of the landscape poster, made by
printing `test-print-11x17.html` (needs poster2.svg from the landscape script beside it) with headless Chrome.

## Postcard (6 x 4 in, 1:46,800)

The landscape poster's whole area redrawn for postcard size (bold strands, fewer labels, same 2:15 pm trains).
`render_under_new_york_postcard.py <repo> osm.json trains.json front.svg back.svg`, then print both SVGs as pages of
6.25 x 4.25 in (1/8 in bleed). `under-new-york-postcard.pdf`: page 1 front, page 2 back (legend, address, stamp box),
for postcard printers. `under-new-york-postcard-4x6.jpg`: the front trimmed to 1800 x 1200 (300 dpi), for 4x6 photo prints.

## Under Boston (36 x 24 in, 1:8500, north up)

`under-boston-36x24.pdf` / `.jpg` (10800 x 7200 px): the T's tunnels from Harvard to East Boston and the Seaport, the
Silver Line's Transitway, the road tunnels (quieter than New York's), 28 underground stations, and the T's trains at
8:03 pm EST, Monday 30 November 2026 (`trains-boston-2026-12-01T0103Z.json`: `node snapshot_trains.mjs <out> boston-harbor 42.3565 -71.077`).
Land and water from OpenStreetMap (`build_water.py`, coastline + water areas; the NOAA chart land only knows the harbor):
`boston-water.geojson`. Streets/parks: an Overpass fetch as for New York, bbox 42.320,-71.140,42.395,-71.015.
`python3 render_under_boston.py <repo> osm.json boston-water.geojson trains-boston-….json > boston.svg`, then print it at 36 x 24 in.
