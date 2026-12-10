# "Over and Under the San Francisco Bay" cutaway poster (36 x 24 in)

A San Francisco Bay cutaway, all to one scale through one camera: a BART train in the Transbay Tube, a container ship
bound for Oakland over it, Foss's ship-assist tug *Rachael Allen* at the ship's quarter, the Bay Bridge's west spans,
the city behind, and a 777 coming down the bay for SFO. Two close-up circles: the train's leading cars and the tug.

- `bay-cutaway-36x24.pdf`: for the printer; `bay-cutaway-36x24.jpg`: 10800 x 7200 px (300 dpi)
- `bay-cutaway.html`: the three.js scene (Bird's-eye's terrain3d buildings, ships3d container ship, airliner3d jet,
  NOAA NCEI topobathy, NAIP photos), plus `westspan.js` (the bridge, detailed) and `fosstug.js` (the tug, from her
  published figures and Baird Maritime's photos; `tug-test.html` shows her alone). `?inset=1` / `?inset=tug` are the
  close-ups.
- `tube_line.json`: the tube's line and depths, from `build_tube_line.py` (runs `render_tube.py`'s profile on
  `tube_profile.json`).

## Rebuilding

Serve the repo root on :8795 and run headless Chrome with `--remote-debugging-port=9567`, then:

    Q="s=1900&pan=200&d=280&yaw=39&shift=0.06&fov=56&ch=1.2&shipu=-40&shipv=150&shiphdg=74&tu=25&tugu=-118&tugv=14&tughdg=74"
    TILES=6 TW=1800 node shoot_cutaway.mjs out/t.png "$Q"                  # 36 tiles → join to bay-cutaway-render.jpg
    TILES=2 TW=1600 TH=1600 node shoot_cutaway.mjs in/i.png "$Q&inset=1&aspect=1&w=1600&iu=6&ix=-13&id=13&ifov=50"
    TILES=2 TW=1600 TH=1600 node shoot_cutaway.mjs tin/i.png "$Q&inset=tug&aspect=1&w=1600&id=50&ix=17&iz=0&iy=2.0&ih=1.0&ifov=37"

Write `window.labelPts()` from the loaded page to `bay-cutaway-labels.json`, then
`python3 compose_bay_cutaway.py bay-cutaway-labels.json > bay-cutaway-page.html` and print that page with headless
Chrome `--print-to-pdf` (it sets `@page 36in 24in`); `sips -s format jpeg -Z 10800` for the JPEG.

The 24 x 18 version (December 2026) is swung north to take in Salesforce Tower and the Ferry Building: its query is
`work/bay-Q.txt` (`yaw=61&fov=74`, swung further to take in the Transamerica Pyramid, shaped in `hdtown.js`; the
ship and tug moved along to stay in frame; the earlier `yaw=53&fov=63` view kept as `bay-cutaway-24x18-before-pyramid` and
`work/bay-Q-before-pyramid.txt`; `uw=1900` stops the cut at the Embarcadero's
seawall with an end face there, `bot=3000` deepens the section). Its buildings are `hdtown.js`'s (glass over 50 m, no
water tanks, the glass calm at this distance; `SF_FACED` in the page from photographs; Salesforce Tower, 181 Fremont and
the Ferry Building shaped in `hdtown.js`). `?hd=0` draws the old ones. The 36 x 24 and 24 x 16 are still the earlier view.

Under the tube (24 x 18): the bay's deposits as the USGS describes them (Young Bay Mud, the Old Bay Clay, the Alameda
Formation's sands and clays) on the Franciscan Complex, drawn as the mélange it is under the city (blocks of
greywacke, greenstone, chert, serpentinite and blueschist in a sheared shale matrix, not layered), its top an eroded
surface; the layers' thicknesses and the rock's depth approximate (`ybm`, `obc`, `rk0`, `rkd`). `PANEL=1` squares the
section off over a solid base for the title and notes. `NOLABELS=1` / `NOCIRCLES=1` compose without the labels or the
close-ups (`bay-cutaway-24x18-nolabels`, `-picture`: these two from the earlier render, before the rock was drawn;
the picture's tighter view in `work/bay-Q-picture.txt`).

The 9 x 16 portrait (`bay-cutaway-9x16.pdf` / `.jpg`, 2700 x 4800): the same waterline view centred on the city
(`work/bay-Q-9x16.txt`: `yaw=72&fov=54&shift=0`, the ship, tug and train moved into the narrower frame), rendered
`TILES=2 TW=1350 TH=2400` with `w=1350&aspect=0.5625`; its labels' points with `&lu=-180&lr=-550`
(`bay-cutaway-labels-9x16.json`). `compose_bay_cutaway_9x16.py` lays out the title and the two close-ups (the 24 x 18's
insets) in the sky, the labels over the section and the notes on a base at the foot.

The 16 x 9 landscape (`bay-cutaway-16x9.pdf` / `.jpg`, 4800 x 2700): the 24 x 18's view with the frame lowered a
little (`work/bay-Q-16x9.txt`, `shift=0`), rendered `TILES=3 TW=1600 TH=900` with `w=1600&aspect=1.77778`; its labels'
points with `&lu=-250&lr=-650` (`bay-cutaway-labels-16x9.json`). `compose_bay_cutaway_16x9.py` keeps the 24 x 18's
text sizes (a unit 2/3 mm): the close-ups in the sky, the title and notes on a base at the foot.

The 12 x 6.75 (`bay-cutaway-12x6.75.pdf` / `.jpg`, 3600 x 2025): the 16 x 9 at 3/4 size,
`SIZE=12x6.75 python3 compose_bay_cutaway_16x9.py bay-cutaway-labels-16x9.json > bay-cutaway-page-12x6.75.html`, then
`--print-to-pdf` and `sips -s format jpeg -Z 3600`. The description, notes and credits are 1.2 x larger in the page's
units (0.9 of the 16 x 9's printed size); the description is rewrapped to two lines, and the credits move under it at left.

The 8 x 4.5 (`bay-cutaway-8x4.5.pdf` / `.jpg`, 2400 x 1350), for a matted 8 x 10 frame that fits a UPS Express
Envelope: `python3 compose_bay_cutaway_8x4.5.py bay-cutaway-labels-16x9.json > bay-cutaway-page-8x4.5.html`, then
`--print-to-pdf` and `sips -s format jpeg -Z 2400`. The 16 x 9's picture at half size; labels 1.2-1.25 x (about 7 / 6 pt
printed), the jet's, Salesforce's and the layers' labels moved, a shorter description and notes, a one-line credit (~5 pt).
`MAT=1` writes `bay-cutaway-page-8x4.5-on-10x8.html` -> `bay-cutaway-8x4.5-on-10x8.pdf` / `.jpg` (3000 x 2400): the same
print centred on a 10 x 8 in sheet with a printed off-white mat (1 in at the sides, 1.75 in top and bottom), so it goes
straight into any stock 8 x 10 frame (store mats are cut for 5 x 7).

## Data fixes made here only

Two errors in `www/data/buildings/sf-downtown.json` (they show in the app too), patched in the poster's page:
Pier 26's shed has a 41.6 m roof on 12 m walls, and a wharf under the bridge has a 58.9 m deck (the lidar's height
was the bridge's).

# "Over and Under Park Street" cutaway poster (36 x 24 in)

Park Street station, Boston: the ground cut away along the Red Line (Park Street Under, 1912) with the Green Line's
level (the Tremont Street subway, 1897) crossing above, one camera on Boston Common at eye height; Park Street Church,
the State House, the 1897 headhouses behind. Three close-ups: Park Street Under's island, a headhouse, the Green Line's
platforms. The levels' depths and widths are drawn approximate (no published figures found).

- `park-cutaway-36x24.pdf` / `.jpg` (10800 x 7200): the poster; `park-cutaway-render.jpg`, `park-cutaway-inset-*.jpg`,
  `park-cutaway-labels.json`: its parts
- `park-cutaway.html?region=boston-harbor`: the scene (`?inset=green|red|head` the close-ups); `hdtown.js` draws the
  buildings, with Park Street Church's steeple and the State House's front and dome by hand

Rebuilding (Chrome on :9567, the repo root served on :8795):

    Q=$(cat work/park-Q.txt)
    TILES=6 TW=1800 PAGE='park-cutaway.html?region=boston-harbor' node shoot_cutaway.mjs out/t.png "w=1800&$Q"   # join the 36 tiles → park-cutaway-render.jpg
    for k in green red head; do TILES=2 TW=800 TH=800 PAGE='park-cutaway.html?region=boston-harbor' node shoot_cutaway.mjs in/$k.png "w=1600&aspect=1&$Q&inset=$k"; done
    python3 compose_park_cutaway.py park-cutaway-render.jpg park-cutaway-labels.json park-cutaway-inset > park-cutaway-page.html

then print the page with headless Chrome `--print-to-pdf` and `sips -s format jpeg -Z 10800` for the JPEG.

# "Over and Under the East River" cutaway poster (36 x 24 in)

The East River cut away along the Cranberry Street Tunnel (the A and C, 1933), 350–450 m south of the Brooklyn
Bridge: an A train of eight R46 cars in its southern tube, an NYC Ferry boat over it, the bridge behind (brooklynbridge.js,
with its caissons), Lower Manhattan and DUMBO. Three close-ups: the bridge's Manhattan tower on its caisson, the ferry,
the train's leading car. The tunnel's depth and tubes' size are drawn approximate (no published figures found);
tall buildings missing from Bird's-eye's data are added from OpenStreetMap (build_extra_towers.py → nyc-extra-towers.json).

- `nyc-cutaway-36x24.pdf` / `.jpg` (10800 x 7200); `nyc-cutaway-render.jpg`, `nyc-cutaway-inset-*.jpg`, `nyc-cutaway-labels.json`

Rebuilding: Q=$(cat work/nyc-Q.txt); render with `PAGE='nyc-cutaway.html?region=new-york-harbor'` as for Park Street
(close-ups: `inset=1&iu=3&ix=14&id=9&ih=0.8&ifov=48`, `inset=ferry&id=45&ix=12&ih=1.0&ifov=40`,
`inset=tower&id=170&ix=-80&ih=3&ifov=50`), then `python3 compose_nyc_cutaway.py nyc-cutaway-render.jpg nyc-cutaway-labels.json nyc-cutaway-inset`.

# 24 x 16 in versions (all the posters)

- The cutaways: `SIZE=24x16 python3 compose_<bay|nyc|park>_cutaway.py ...` writes the page at 24 x 16 in, its small
  text (notes, credits, label and caption sub-lines) 30% larger and the notes reflowed; print as above
  (`<k>-cutaway-24x16.pdf/.jpg`, 7200 x 4800).
- Under New York (`../under-new-york-24x16.pdf`, `../under-new-york-16x24.pdf`): the 36 x 24 PDF scaled by 2/3 with
  pypdf, and over it its small-text panels drawn again 1.3 times and opaque, with the scale's figure for the smaller
  print (1 : 11,700; 1 : 13,500): `PANELS=1.3 PRINTSCALE=1.5 python3 ../render_under_new_york[_landscape].py <repo>
  empty-osm.json [trains.json]` → SVG → PDF (headless Chrome) → `merge_page` onto the scaled page.
- 24 x 18 in (true, not cropped): each scene rendered taller (`aspect=1.33333`, 4 x 4 tiles of 1800 x 1350 → 7200 x 5400:
  `<k>-cutaway-render-24x18.jpg`, its labels `<k>-cutaway-labels-24x18.json`), then `SIZE=24x18 HV=<1 + 2 x shift>
  [IMG=...] python3 compose_<k>_cutaway.py ...`: the hand-placed labels and circles move down by DY, the scene's shift
  in the taller frame (HV 1.12 for the Bay and the East River, 1.04 for Park Street) → `<k>-cutaway-24x18.pdf/.jpg`.

# "Over and Under the Piscataqua" cutaway poster (24 x 18 in)

Portsmouth NH's waterfront from just off Badger's Island's west end, looking south on a June evening: the river cut
away across its channel (42-59 ft deep along the cut in view, NOAA NCEI topobathy), Memorial Bridge (2013) on the left,
downtown with North Church's steeple, three of Moran's tugs at their Ceres Street pier. Close-ups: the bridge side on
(its piers to the bed) and the tugs over and under the water.

- `portsmouth-cutaway.html` (the scene; its query in `work/pm-Q.txt`, the close-ups' in `work/pm-insets.txt`),
  `memorialbridge.js` (the lift bridge: three 300 ft gusset-less Warren spans on the 1923 piers, two lift towers;
  the towers' 62 m height drawn from its 150 ft clearance), `morantug.js` (Moran's livery from photographs: olive-green
  hull, red deckhouses, black stack with the white M), `compose_pm_cutaway.py` (`SIZE=24x18 HV=1.08`; a 75° lens, the lift tower at the left edge).
- Rendered as the others' 24 x 18 (`PAGE='portsmouth-cutaway.html?region=piscataqua'`, 4 x 4 tiles of 1800 x 1350).
- Made here only: the waterfront buildings' walls carried down the bank to the water (`b.foot` in hdtown.js); the
  banks' and the water's edge's aerial photo eased to grass and stone; the water's reflectance capped (it mirrored the
  evening sky in a white band along the far shore).
- From the user's photographs off Badger's Island (2026-12-05, 16 shots from the bridge to Ceres Street): the waterline
  dark timber pile wharves (a pile and cap timber at each wharf cell's edge, `?wharfpix=0` for the old granite quay),
  dark boulder riprap below St John's; the bluff's ground dark brush, not grass; One Harbour Place (OSM's 'parking',
  the L beside the bridge) drawn as photographed (arch-headed two-storey bays with green spandrels, a top floor of
  round-arched windows, the white penthouse); the mansard condo row on the wharf east of it, missing from OSM, its
  footprint traced off an aerial and shifted onto OSM's frame (white stone arcade, three brick floors, seven white
  arched dormer gables). `?pix=0` leaves both buildings to the stock town.
- The 16 x 9 landscape (`pm-cutaway-16x9.pdf` / `.jpg`, 4800 x 2700): the 24 x 18's view with the lens unshifted
  (`work/pm-Q-16x9.txt`, `shift=0`), rendered `TILES=3 TW=1600 TH=900` with `w=1600&aspect=1.77778`; its labels' points
  `pm-cutaway-labels-16x9.json` (North Church's dot moved onto the steeple). `compose_pm_cutaway_16x9.py`, laid out as
  the Bay's 16 x 9: the close-ups in the sky (the tugs' straight over them), the title and notes on a base at the foot.
- Postcards (`postcards/<k>-postcard-6x4.jpg`, 6 x 4 in landscape at 300 dpi, 1800 x 1200, no labels or close-ups):
  each scene's 24 x 18 render cut to 3 : 2 from the top down (the sky kept, the rock trimmed); San Francisco's cut 90%
  wide as well (`crop=6480:4320:300:0`), from the bridge's tower to the Pyramid, its rock otherwise a third of the card.
  Portsmouth's card shows one tug, not the poster's three: re-rendered with `work/pm-Q.txt` plus
  `w=1800&aspect=1.333333&tugs=EUGENIA%20MORAN` (4 x 4 tiles of 1800 x 1350, cut 7200 x 4800 from the top, scaled to 1800 x 1200).
  `postcards/pm-postcard-6x4-upriver.jpg`: from ~130 m off the Ceres Street pier, upriver (west) of the first card's
  camera, looking south-east, lift towers to tug (`work/pm-Q-upriver.txt`, rendered direct at 3 : 2, `w=1800&aspect=1.5`,
  4 x 4 tiles of 1800 x 1200). `?lift=40` raises the lift span to its 150 ft clearance (no cars on it while it is up);
  `?tug2=NAME` adds a tug under way `t2off` m upstream of the span, bow on to it.
  `postcards/pm-postcard-6x4-ship.jpg`: a morning view from downstream of Memorial Bridge, looking upriver
  (`work/pm-Q-ship.txt`): a bulk carrier (`?ship=NAME`, ships3d.js `bulkModel`, a model, not a particular ship, 180 m;
  `shiphdg` 300, up the river for the salt pile at the Market Street terminal; `shipoff` m on from the lift span's
  middle) coming up through the raised span, two of Moran's tugs pushing on her starboard side (`?asst=NAME,NAME`,
  `asside`, `asang`, `asbow`, `asstern`: where along her and at what angle), the pier empty (`?tugs=none`).
  `postcards/pm-postcard-6x4-birdseye.jpg`: the same scene from 220 m up over the river below the bridge, looking
  south-west down into downtown (`work/pm-Q-birdseye.txt`: `ch=220&pitch=27&mirror=0`); the salt pile shows top right,
  the way she's heading. The cut is out of frame in this one. The assisting tugs sit against her hull where it
  narrows towards her ends. The bulk carrier's free-fall lifeboat (ships3d.js, every merchant ship) is now an enclosed
  boat, bow down over the stern; it was an orange box tilted the wrong way.
- State Street (`portsmouth-cutaway.html`, `?statest=0` for the stock town): the ~35 buildings fronting it from
  Memorial Bridge to Middle Street taken out of the stock town and drawn as the street's Federal rows (photographs:
  Wikimedia Commons, 'State St, Portsmouth, NH, 2012' (9)-(11), 'US 1 nb approaching NH 1B, April 2025'): brick (a few
  small houses painted clapboard), six-over-six windows with granite lintels and sills, shutters on some, shopfronts
  between granite piers east of Pleasant Street; a slate gable over the front range (ridge along the street), white
  gabled dormers on the street's slope, brick stacks at the ends and party walls; deep buildings' rear parts flat.
  The Custom House (1857-60) in granite: rusticated ground storey, pedimented windows, cornice, hipped roof, four
  stacks. Footprints and heights from the town data; the street's line from OpenStreetMap (embedded). Which buildings
  are brick or clapboard, shuttered or not, is the street's character by a seed, not each building's own: no
  photograph of most of them. Kept stock: TD Bank, M&T Bank, Temple Israel, the Daily Times building.
- Prescott Park and Strawbery Banke (`?banke=0` for the stock town): from OpenStreetMap (`work/pm-banke.json`, made by
  `work/build_banke.py` from an Overpass dump, query in its header): lawns, the Trial Gardens' 42 beds, the community
  garden, paths by surface (brick, pavers, asphalt; the museum's lanes gravel), fences, walls, hedges, four fountains,
  the Point of Graves burying ground's slate stones (placed in rows by a seed), painted on one canvas laid over the
  terrain; the park's made-up shade trees taken off (its mapped trees kept). The formal garden after the user's aerial
  photograph (2026-12-06): a column of beds down its middle, long beds at the sides, a round bed at the landward end
  (the bed sizes are the photograph's proportions, not measured). The museum's 47 buildings as clapboard colonial
  houses: Goodwin Mansion, Aldrich House, Shapley town house, Pitt Tavern and Sherburne House as photographed (Commons,
  HABS); the rest in the palette of the user's photographs (barn red, mustard, white, grey-blue) by a seed. The Sheafe
  Warehouse from the user's photograph: weathered cedar shingle, grey trim, a gable roof (its jettied end not drawn).
- Winter (`?winter=1`; `work/pm-Q-birdseye-winter.txt`, `postcards/pm-postcard-6x4-birdseye-winter.jpg`): snow on
  every surface facing up above the water's level (in the shared shader patch, and the ground's own), the streets
  ploughed; the broadleaf trees bare, about one in six an evergreen; the skating rink on the museum's green (Labrie
  Family Skate, from the user's photograph) with its boards, lamp posts and 26 skaters (their places made up).
  The closer card, `postcards/pm-postcard-6x4-banke-winter.jpg` (`work/pm-Q-banke-winter.txt`): the bird's-eye
  camera 80 m nearer and 55 m lower, turned 15° east, so Strawbery Banke and the rink fill the top and the ship, its
  stern tug and the raised bridge the foreground (the bow tug is behind the far tower).
- The South End and round about (`?southend=0` for none; `work/pm-southend.json`, made by `work/build_southend.py`
  from an Overpass dump, query in its header): the 756 buildings OpenStreetMap maps there and the stock town lacks
  (mostly small houses, ells, barns, garages; drawn by hdtown.js, heights by their size, colours by a seed), the
  streets pm-streets.json lacks (none over the water), the 259 mapped trees and about 3,500 yard trees on a 13 m grid
  clear of houses and streets (their places by a seed); in winter South Mill Pond iced and snowed over, and the snow
  carried down to the tide flats (the water's material marked noSnow).
- Water (`?water=2&wnorm=0.3`, an experiment, not used: tried on the closer winter card 2026-12-06, the user kept the original water): short wind
  ripples (0.7 to 6 m) on a 40 m tile, sampled at three scales and turns so it doesn't repeat visibly; roughness 0.1,
  the sky's reflection (brighter toward the distance) and the sun's glints; shadows on it; prop wash behind the tugs
  and the current's trails off the bridge's piers, an ebb, seaward (their shapes made up). Found doing it: the water
  plane had no UVs, so the old ripple map (water=1, the default, kept as it was) never showed.
- Print files with bleed (`postcards/print/`, for Staples etc.): 1875 x 1275 px at 300 dpi = 6.25 x 4.25 in, 1/8 in
  of extra scene each side that the cutter trims away; JPEG and PDF. Re-rendered, not stretched: same camera, `fov`
  (degrees across) widened by 1875/1800, 66 -> 68.154 (`work/pm-Q-banke-winter-bleed.txt`), `w=1875&aspect=1.470588`,
  TW=1875 TH=1275. Cropping 37 px off each side gives the card.
- Holiday card (`postcards/pm-postcard-6x4-banke-winter-holidays.jpg`, print `print/...-holidays-bleed.jpg/.pdf`):
  the Banke winter card with "Happy Holidays from Portsmouth, NH" (Snell Roundhand) in the river and a handwritten
  credit by the lower tug, drawn by `work/holiday_text.py` (Pillow) onto both renders; PDF by `sips -s format pdf`.
- 5 x 7 top-fold holiday card (`postcards/print/card-5x7/`, for Staples): the same camera re-rendered 7.25 x 5.25 in
  with bleed (`work/pm-Q-banke-winter-5x7-bleed.txt`, fov 67.85 = 66 widened by 2175/2100, `w=2175&aspect=1.380952`,
  TW=2175 TH=1575 -> `pm-card-5x7-front-render-bleed.jpg`); the greeting scaled 7/6 about the centre, 40 px lower.
  Back panel `pm-card-5x7-back.html` (screenshot `--force-device-scale-factor=3.125 --window-size=696,504`).
  `holiday_text.py <back.png>` makes `pm-card-5x7-outside-sheet` (7.25 x 10.25 in: back turned 180 degrees above the
  fold, front below, no bleed at the fold) and a blank `inside-sheet`; panels also separately. PDFs by sips.
- San Francisco twin (`card-5x7/sf-card-5x7-*`, ordered as Staples flat cards like Portsmouth's): the 24 x 18
  poster render cut 6480 x 4692 from (300, 150) and scaled to 2175 x 1575, greeting in the sky ("California" spelt
  out: Snell's script C in "CA" read as a 6), credit on the rock; `work/holiday_card_sf.py`, back `sf-card-5x7-back.html`.
- Postcard back (`postcards/print/pm-postcard-back.html` -> `.pdf`, `.jpg`): same 6.25 x 4.25 in with bleed; caption,
  credits, stamp box, address lines; everything 1/4 in inside the trim (`?guides=1` shows trim and safe lines). Made
  with headless Chrome: `--print-to-pdf` for the PDF, `--screenshot --force-device-scale-factor=3.125
  --window-size=600,408` for the 1875 x 1275 JPEG (then sips to 300 dpi).
  Note: three.js keys its shader cache on `customProgramCacheKey`; the patch sets it, or snowed and unsnowed
  materials share one program.
