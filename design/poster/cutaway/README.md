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

The 16 x 9 landscape (`bay-cutaway-16x9.pdf` / `.jpg`, 4800 x 2700): the 24 x 18's view with the frame lowered a
little (`work/bay-Q-16x9.txt`, `shift=0`), rendered `TILES=3 TW=1600 TH=900` with `w=1600&aspect=1.77778`; its labels'
points with `&lu=-250&lr=-650` (`bay-cutaway-labels-16x9.json`). `compose_bay_cutaway_16x9.py` keeps the 24 x 18's
text sizes (a unit 2/3 mm): the close-ups in the sky, the title and notes on a base at the foot.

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
