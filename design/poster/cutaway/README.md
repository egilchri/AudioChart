# "Over and Under the Bay" cutaway poster (36 x 24 in)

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

## Data fixes made here only

Two errors in `www/data/buildings/sf-downtown.json` (they show in the app too), patched in the poster's page:
Pier 26's shed has a 41.6 m roof on 12 m walls, and a wharf under the bridge has a 58.9 m deck (the lidar's height
was the bridge's).
