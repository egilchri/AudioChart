# Changelog

## v1401 — The Exeter campus stands in its town (Ted's Birdseye only)

- Told: "we're going to have to add more context, ie the surrounding town of Exeter NH, because the transition to campus is too abrupt, and it is a distraction". The plain green round the campus is gone. Now the campus is in the middle of Exeter: its real ground from the air out to the horizon; about 2,500 buildings, Water Street's brick blocks among them; the streets; 10,000 trees round the campus and downtown, and the woods past them; the Exeter River, and the tidal Squamscott below String Bridge. Within half a mile or so of the campus the houses are as tall as the 2019 height survey has them; farther out their outlines are OpenStreetMap's and their heights are judged by kind and size, not measured. (`design/buildings/exeter_town.py`, `data/buildings/exeter-town.json`, `data/parkwater/exeter.json`.)
- Its aerial photos (USDA NAIP, three of them) are kept with the site: the photo service can take most of a minute, and till it answers the ground would be plain green again. (`design/buildings/exeter_photos.py`, `data/photos/exeter/`.)
- Mended: the close-up ground photo never came while the helicopter flew in or after it landed; and where the photo service sends something that isn't a picture, the other photo service is asked.

## v1400 — The jogger runs round things, and looks like a man (Ted's Birdseye only)

- Told: "the man runs through walls and objects like fire hydrants". His way was kept off plain building outlines and no more. Now everything that's drawn is measured along it (`design/jog/obstacles.mjs`) and he's taken round it (`keep_clear.py`): 25 collisions before, none now, in 1,695 m, and nothing nearer than 39 cm. His shoes are on the pavement where a banked road is drawn higher (`footing.mjs`), he waits only at streets he crosses, and the eye that follows him draws in rather than go through a house.
- Harbour Place and State Street go under the Memorial Bridge's ramps again: the ramps' sides had been drawn across the road (`memorial_bridge.py`).
- Told: "He looks awful, and fake". He was balls and cylinders. He's sculpted now, as one body bent by his bones: a lined face, hands with fingers, muscles, a creased jersey, shorts and running shoes (`design/jog/sculpt_man.mjs`, `www/data/people/`; loaded only when he's near). The visitor at Exeter is made the same way.

## v1398 — The Maine cap fits (Ted's Birdseye only)

- Told: "the hat doesn't sit correctly on the quality patrol jogger's head". It was a tall, flat-topped cap, level on top of his head. Now it's rounder and lower, down over the back of his head to just above the ears, and its bill curves into the crown. The visitor at Exeter wears the same one (`www/js/patroljogger3d.js`).

## v1397 — A landing in the quad, and a Quality Patrol round, on the Exeter campus (Ted's Birdseye only)

- Asked: "a demo where we fly in, in a helicopter, from way up high and land in the quad between Phillips Hall and Langdell. Stick the landing", and have a man in a cap with the Maine logo get out and walk around. "Landing in the quad", first in 🚁 Tours on the Exeter campus (or `?region=exeter&show=landing`): from 4,000 feet over the stadium and the library, over the roofs, a pause, and straight down onto the grass in a minute and a quarter; the door opens, he climbs down with a hand on his cap, waves to the pilot and goes round the quad's paths, stopping to look up at the halls. It's filmed as it goes; drag to look for yourself, or ride in his seat and see what he sees. ⏭ goes on to the next part, and 🚶 puts you on foot beside him. (`landing3d.js`, `data/landing/exeter.json`; the helicopter has real windows, the Birdseye helicopter's cabin inside, and a door that opens; the man has the Portsmouth jogger's head and cap, in a checked shirt.)
- The quad's lawn is whole: bare ground showed where its paths cross and beside Wheelwright Hall.
- Asked: "Start the Quality Patrol round of the campus". The Quality Patrol drone flies twelve places in about six minutes: the Academy Building, Phillips Church, Tan Lane, the quadrangle, the Class of 1945 Library, Elm Street Dining Hall, the south dormitories, the Goel Center, Thompson Field House, the running track, the ball fields and the stadium; then back the same way. It's in 🚁 Tours, by its camera or from behind it, with ⏭ for the next place. Its camera turns to each hall as it goes by; drag, and it's yours till the next place. (`design/drone/exeter.json`, `build_drone.py`'s new `look`; `data/drone/exeter.json`.)
- What its first round found, mended: the trees round the fields and the stadium were rough shapes close to, and are now grown branch by branch as those among the halls are (2,461 in all, `campus_trees.py`); bare ground showed through the lawn by the Goel Center, and every lawn now follows the ground more closely.

## v1396 — The Phillips Exeter Academy campus, a Bird's-eye of its own (Ted's Birdseye only)

- Asked: the campus of Phillips Exeter Academy, in Exeter, New Hampshire, "in as much detail as you've done for downtown Portsmouth"; and that it be "a totally different thing ... just the campus itself, not the surrounding area". "Exeter campus" in the row of places at the top left, beside Portsmouth, New York and London (`?region=exeter`). Everything in it is cut to the Academy's own grounds, as OpenStreetMap has them, and the streets between their parts; past them the ground is plain green. Its list is of places on campus; no ships, planes or trains.
- Its 31 halls drawn one by one: the Academy Building with its clock and bell tower, Louis Kahn's Class of 1945 Library and dining hall, Phillips Church, the dormitories and classroom halls of the quads, the science, art, music and theater buildings, the gymnasium under its steel trusses and the field house. Their outlines are OpenStreetMap's, their heights and roofs the USGS's 2019 height survey's; windows, doors and colors are by eye from public pictures, none of them kept (`www/js/exetercampus3d.js`).
- The Academy's clapboard houses, each wing with its own measured roof; the walks, steps, lawns, fences and benches; the tennis courts, track, diamonds, stadium and playing fields with their lines (`www/js/exetergrounds3d.js`).
- Some 2,500 trees where the survey has them; those among the halls are grown branch by branch, as Central Park's are. By day and night, and in the Snow.
- Portsmouth is as it was.

## v1395 — The jogger's Maine cap (Ted's Birdseye only)

- Asked: "give the jogger a cap with the Maine logo on the front". A navy cap; on its front, on a buff patch, the pine tree and blue star of Maine's first flag (1901), with MAINE under them (`www/js/patroljogger3d.js`).

## v1394 — Pause and Play, drones that land straight down, and a jogger (Ted's Birdseye only)

- Asked: "can we have a jogger with a Quality Patrol jersey ... of about 73 years of age, but in reasonable, but not amazing, shape". Tours, "A jog round downtown": he runs a mile-long loop on Portsmouth's sidewalks at a little over 5 mph, by Market Square, Daniel Street, Prescott Park, Strawbery Banke, the South End and Pleasant Street. From just behind him or as he sees it; he waits at the curb for a car, and paused, he stands and gets his breath back (`www/js/patroljogger3d.js`, `design/jog/`).
- Asked: pause and play buttons on the patrol's vehicles. One ⏸ Pause / ▶ Play button, in the same place on the truck, the drones, the pigeons, the jogger and the helicopters; still there with the bar folded; the space bar does the same. The pigeons can be paused in the air now, too.
- Asked: "when you land a drone, you should show it going straight down". Land here on the Quality Patrol's drone, and on the high tour: seen from outside, straight down to the street under it, its rotors stopping, and you're on foot beside it (over a roof or water it goes level to the nearest street first). It waits there: Take off goes straight up again. Your own drone comes down beside you when you go from Fly or Drone to Walk.

## v1393 — Kittery's Foreside, house by house (Ted's Birdseye only)

- The Maine end of "Over the Memorial Bridge" was plain blocks and few trees. Now 73 of its houses and nine of its shop blocks (Wallingford Square's among them) are drawn one by one from photographs of them, along Walker, Newmarch and Government Streets, Hunter Avenue and Badger's Island: their colours, porches, bays, doors, dormers and shop signs (`www/data/landmarks/kittery-houses.json`). The other houses there have their real roofs, porches and ells. The two churches' steeples aren't drawn yet.
- Some 3,600 trees where the USGS's height survey has them, and the utility poles and wires on Walker and Government Streets.
- The national aerial photo's shadows are blue, and made navy ground round the houses close up: a plain dark now, in Portsmouth and Kittery.
- `design/buildings/`: `street_houses.py` draws other towns' houses (`TOWN=kittery`, `kittery_houses.json`), `lidar_trees.py` can add one place's trees and keep the rest (`ADD=1`), `kittery_split.py`.

## v1392 — Over the Memorial Bridge in the Quality Patrol's truck (Ted's Birdseye only)

- Asked: an approach to Portsmouth from the Kittery side of the Memorial Bridge, and "a road-based Quality Patrol vehicle ... something rugged and outdoorsy looking. Maybe jeep-like." Tours, "Over the Memorial Bridge": a boxy green four-by-four with a cream top and a kayak on its rack, from Kittery's Foreside over Badger's Island and the bridge to Market Square, out Middle Street to Lincoln Avenue, and back round; about 12 minutes. At the wheel or from behind it; stop, skip to the next place, or get out and walk. It keeps to the right, goes only the way the one-way streets do, and has other cars for company.
- The Memorial Bridge drawn from photographs of it: its trusses with the bracing overhead, the four-legged lift towers with their counterweights and sheaves, the operator's cabin, the railings, and the memorial panel with its eagle at Portsmouth's end. The Badger's Island bridge is a road bridge now, and both have two lanes with a double yellow line, in place of a highway's three.
- Kittery's streets, sidewalks, signs and lights (`www/data/streets/kittery.json`, 328 roads from OpenStreetMap). Close up, Kittery's Foreside uses the national photo, not Maine's 2021 one with its purple shadows.
- `design/drive/` (the way and its builder); `design/streets/build_streets.py` splits an area too big for one request. Not in the app: `design/pending/kittery-drive`, which films the drive.

## v1391 — True colors on Portsmouth's waterfront (Ted's Birdseye only)

- Close up, the ground between the buildings by the river could turn bright blue-green: Maine's 2021 aerial photo, which takes in the edge of downtown, has that cast in its shadows. The national photo is used there now.
- "High over Portsmouth": the sharp ground photo is of the place the drone's camera is on, not of what's under the drone, so each place has one and keeps it.
- Not in the app: `design/pending/portsmouth-tour`, the narrated video of that tour (plan.mjs, record.mjs, build.py); two respellings in the free voice's lexicon (Piscataqua, Prescott).

## v1390 — High over Portsmouth, by drone (Ted's Birdseye only)

- Asked: "a tour with the drone much higher up, to get more overall perspective of the city ... then dip down into specific areas of interest". Tours, "High over Portsmouth": round the whole city from about 1,100 feet, then down for a slow look at Market Square, the Memorial Bridge, Prescott Park and Strawbery Banke, and back up; about 9 minutes. Its camera keeps itself on each place; drag to look elsewhere, and it eases back after a few seconds. ⏭ skips to the next place.
- `design/drone/piscataqua-high.json` and `build_high.py`: the way, checked to clear every roof, the steeples and the bridge's towers. It's the same drone: its street round is out of the sky while you're on the tour.
- Tour narration (not in the app): `design/pending/bus-video/eleven.py` drafts with the free voice, shows what a paid voice would cost and spends nothing without `--spend`, and keeps every clip so a line is paid for once.

## v1389 — The Quality Patrol drone goes down State Street (Ted's Birdseye only)

- The Quality Patrol drone's round in Portsmouth takes in State Street, from the bridge end to Middle Street, with South Church and the Rockingham, then comes back along Court Street to Strawbery Banke. "Newest places", under Tours, now joins it on State Street. There and back is about 43 minutes at its usual pace.
- Asked: "I don't see a quality patrol drone." Tours lists it from the start, even from the wide view of the whole bay (it used to turn up only once the ground close up had loaded, or after two minutes); pick it and you are taken there.
- `design/drone/build_drone.py`: a leg can end with points of its own (`then`).

## v1388 — State Street as it is now (Ted's Birdseye only)

- State Street from Middle Street to the Memorial Bridge: 39 buildings in their own colors, roofs, doors and shopfronts, in place of plain stand-ins. South Church has its granite columns, red doors, belfry and iron fence; the old Custom House its stone courses and arched windows; also the Rockingham, the brick double houses with paired arched doors, Temple Israel, the navy-blue corner at Chapel Street.
- Signs for Kane Insurance, Redhead, Small Talk, Red Rover Creamery, Fezziwig's, the antique shop, The Rosa, Sushi & Bar and the two banks. Where a sign couldn't be read, the shop has no name.
- Brick sidewalks and black lantern posts; wooden poles and wires down the south side. The old Daily Times building is gone, as it is there.
- 84 trees standing inside buildings, all over Portsmouth, taken out: their branches came through the walls (`street_houses.py`).
- `street_houses.json`: `pit` (pitched roofs on blocks), `ch`, `crs`, `crest`, `dmr`, `sit`, `gone`, `lines`. Colors and small parts are by eye from pictures, none kept; roof heights are the lidar's.

## v1387 — Congress Street as it is now (Ted's Birdseye only)

- Congress Street has its brick sidewalks and black lantern posts, always lit (Daniel Street has the posts too; `build_streets.py`: `LOOK`), in place of city street lamps and concrete. Its last stretch, to Middle Street, is two lanes, not three.
- The copper-green arch over Chestnut Street; Kearsarge House with its rounded corners and the Music Hall's ticketing hub; the lemon-yellow shops with the big flower painted on their side; the grey concrete block whose piers stand up past its roof; the blue-grey building at the corner.
- About a dozen hanging signs: UBS, Cannoli, Cheese Louise, Noa, the Music Hall, Kearsarge House, Marathon Sports, Celtic Crossing, Flatbread, the school, the goat, Bennett's. Some have only a picture on them where the words couldn't be read; the arch's size is a guess.
- `street_houses.json`: `round`, `cs`, `fin`, `mural`, `arch`, and more than one `hg`. Looks are by eye from pictures, none kept.

## v1386 — Snow on Portsmouth, the streets plowed (Ted's Birdseye only)

- Asked: "could you also add Snow to the weather widget, where I can pick an amount of snow? I think I'd like to see the streets, after plowing. And of course integrate with day and
  night views." ☀ Weather has a Snow row in Portsmouth: None, Dusting, 6 in, 1 ft, 2 ft (also `?snow=dusting|6|12|24`). The storm is over: wet streets with a little left on them, banks along the
  curbs by the amount, open at corners, crosswalks and driveways (where the driveways are is made up), sidewalks shoveled to a path, bare trees, dusted evergreens, open water. Strawbery Banke's and Prescott Park's flowers and fountains are put away. New `snow3d.js`.
- It goes with every Time, Sky and Visibility: buildings' blue shadows by day; at night the street lamps' and windows' light on it. It gives no light of its own.
- Other places have no Snow row (regions3d.js: `snow`). With None nothing of it is loaded or drawn. AudioChart's helm view and its Weather panel are as they were.

## v1385 — The Quality Patrol drone's longer round in Portsmouth (Ted's Birdseye only)

- The Quality Patrol's drone now flies one round past every part of Portsmouth improved so far: Lincoln Avenue, Middle Street, Congress and Daniel Streets, then Strawbery Banke, Prescott Park, Point of Graves and the South Ward Meetinghouse, and back. It says what is new at each.
- In Tours, "Newest places" joins it at Strawbery Banke, and while you ride, a button takes it straight on to the next place.

## v1384 — Strawbery Banke and Prescott Park (Ted's Birdseye only)

- Strawbery Banke's houses are drawn one by one: 37 buildings in their own colours, with their doors, small-paned windows, dormers and big brick chimneys, among them the Pitt Tavern, the Sherburne, Wheelwright, Chase, Oracle and Goodwin houses, Stoodley's Tavern and the Players' Ring. A few looks are a best guess where no clear picture was found.
- The museum's lanes are gravel instead of asphalt, with the Goodwin garden's rounds, its greenhouse and the vegetable garden in its white fence.
- Prescott Park has its brick walks, benches and lamps, the formal garden's three fountains, the trial gardens' flower beds, the Sheafe Warehouse out over the river, and the old stones of Point of Graves.
- The South Ward Meetinghouse has its porch, clock and belfry. Marcy Street, missing until now, is there, with Mechanic and Gardner Streets.

## v1383 — The old Academy, Brick Market, and the tall block at Fleet Street (Ted's Birdseye only)

- Three buildings downtown, until now plain or roughly guessed. The Portsmouth Academy (1809; Discover Portsmouth): its toothed cornice, pediment, two pillared doors and tall chimneys, the
  glass-fronted link beside it, the Benedict House, the red telephone box. Brick Market (2023), which the 2019 height data doesn't have: its glass tower at Penhallow Street, timber piers, bowed
  copper bands and eaves, leaf-shaped solar roof; sizes from the drawings its architects filed with the city. New `portsmouthown3d.js`; `street_houses.json`: `own`, `ax`, `tall`, `lift`.
- The tall brick block at Congress and Fleet Streets has its seven levels, a wall of glass over its shop, and its lower back part (`parts`; looks `mz`, `pb`, `ark`, `ln`, `bl`).
- Two trees that stood where Brick Market is now are taken out (`lidar_trees.py`: `GONE`). Looks are by eye from pictures, none kept.
- The new wing on the Lincoln Avenue house of v1382 has a flat roof, not a low hipped one (`cape()`).

## v1382 — A Lincoln Avenue house as it is today (Ted's Birdseye only)

- One house on Lincoln Avenue is drawn by itself, all the way round, from pictures taken this month (reference only, none kept): its long front with the roof running down over a lower room,
  the garage set back beside it, and a new wing behind that the 2019 height data and the map don't have. Building work going on there is shown finished. `portsmouthhouses3d.js`: `cape()`;
  `street_houses.json`: `own`, `add` (an outline newer than the map, so trees and walkers know of it). Two front-yard trees that are gone since 2019 are taken out (`street_trees.py`: `GONE`).

## v1381 — What's in the shop windows (Ted's Birdseye only)

- Asked: "keep improving the shops along the way." Each window has what that kind of shop has (OpenStreetMap says which kind): dressed stands and rails of clothes, books to the ceiling,
  jars of sweets, stacks of games, rows of glasses, necklaces, a counter of pastries, tables laid by the window. The things themselves are made up. `shopfronts3d.js`: `room()`, `k`.
- The Franklin Block, a plain box until now: three tall storeys of brick with arched windows, a stone way in, and its shops under blue awnings. The stone arch beside Kilwins (`gw`).
- Four blocks of Congress Street stood up to 1.9 m too low against their own sidewalk, their shop windows sunk in it; they're raised to it, measured from the lidar (`up`).
- Put right from photographs: the green awning and the tiled letters are The Friendly Toast's; Jane Gee's stripes; FatFace's grey front. Awnings can be striped, shallow, lettered on the slope.
  New names: DaBox, Lithermans, Danforth, Village Silversmith, A Pleasant Shoppe, The Spice & Tea Exchange, Ten Thousand Villages.

## v1380 — The Vonsolln run ends at the café's front door, and the shops have fronts of their own (Ted's Birdseye only)

- Asked: "in the Vonsolln Run, stop at the front door to that cafe, and even show the drawing at the entrance of the little girl." The pigeon that goes straight there comes down on
  a blue table outside; you see the whole front, then the doorway, then the girl painted on the boards beside it. ✋ Stay here keeps you there; drag to look round. Kaffee Vonsolln's
  front is drawn by itself (`shopfronts3d.js`): black brick, the blue and gold board, the shield, the lettering on the glass, the flag, the tables. The girl is our own drawing, after the painted one.
- Asked: "iterate on the quality of items along the way, especially the shops." Every shop on Daniel Street, Market Square and Congress Street has a doorway set back from the street and lit windows
  you see into, and about thirty have their names (from OpenStreetMap, some checked against photographs), on boards, awnings and hanging signs. What's on the shelves is made up.
  The names are painted on one sheet, so they cost one drawing. `design/buildings/street_houses.json`: `name`, `at` (on the awning), `hg` (hanging), `br` (brick piers), `k`.

## v1379 — Drop down and land on the street (Ted's Birdseye only)

- Asked: "While hovering, should be able to drop down, and land on the street." From above, a click or tap on a street glides you down to stand on it, ready to walk.
  🚶 Land here does the same from beside a pigeon, the patrol's drone or a helicopter, to the nearest street (in Boston, which has none drawn, the nearest open ground). Flying your own drone, 🚶 Walk over a roof or the water
  used to refuse; it lands you on the nearest street.

## v1378 — A pigeon that goes straight there, and its whole way seen from above (Ted's Birdseye only)

- Asked for: a pigeon that flies the direct way, not a patrol's roundabout one. "Pigeon to Daniel Street": from Lincoln Avenue by Broad, Merrimack, Miller, Middle
  and Congress Streets, a mile in about three minutes, down on a ledge over the café, and back the same way. Chosen from Tours, it starts from the beginning.
  `design/pigeon/route-direct.json`, `way.py -direct`, `build_pigeon.mjs -direct`.
- Asked for: "a perspective from much higher where we can get an overall sense of the pigeon's route". 🗺 From above, for each of the three: the whole of its way drawn
  along the streets, their names beside it, and the pigeon on it, ringed and much larger than life. Drag to turn and tilt; scroll to close in on it.

## v1377 — The controls at street level take less room, and fold away (Ted's Birdseye only)

- Reported with a snapshot: "Window at top with all the controls takes up too much room. Should also be able to be collapsed out of the way." The bar was held to
  half the window, so it stacked in three rows over the clock. Now it's as wide as it needs: one row of buttons and one line of words, under the view buttons
  and beside the list of places. ▴ Hide folds it down to its name; ▾, or the name, opens it; it stays as you left it. The pigeon's ▲ Up and ▼ Down did nothing, so they're gone.

## v1376 — A drone shot of the pigeon (Ted's Birdseye only)

- Asked: "Can we add an option to take a drone shot of the pigeon?" 🚁 Drone shot, beside Its eyes and Behind it: a camera 2.3 m off, keeping up with it and going
  slowly round; drag to put it where you like. 📸 Save picture saves the view without the buttons, its data credit in the corner.

## v1375 — Portsmouth: Daniel, Congress, Middle and Union Streets as they look, and a second pigeon (Ted's Birdseye only)

- 45 downtown buildings (Daniel Street, Market Square, Congress Street, some on Middle Street) with their brick, cornices, mansards, bays, awnings and
  shopfronts, and 187 houses (Lincoln Avenue's 63 before, now Union Street and Middle, Miller, Merrimack and Broad), each from public photographs, its
  heights from the lidar. Described in `design/buildings/street_houses.json`, fitted by `street_houses.py`, drawn by `portsmouthhouses3d.js` (`block`,
  `shopfront`, gambrel roofs). Still guesses: six or so buildings with no photograph found, and the backs and sides of most.
- 21 houses drawn twice (once from OpenStreetMap, once found in the lidar) now stand once. The trees fitted round the new walls.
- A second Quality Patrol pigeon, downtown: Daniel, Congress and Middle Streets and back by Parrott Avenue (`design/pigeon/route-downtown.json`, `report-downtown.md`).

## v1374 — Portsmouth: the houses missing from South Street and the South End (Ted's Birdseye only)

- Asked: "Yes, start", on what the Quality Patrol pigeon found on its first round: hardly a house on South Street. OpenStreetMap has no outlines there,
  nor for most of the old South End, so none were drawn.
- 456 outlines (houses, wings, porches, sheds) from the lidar alone (`design/buildings/find_houses.py`, `add_found.py`): smooth planes at roof height, told from
  trees; then measured as the others were. Looks are guesses still. Each is marked `ld: 1`. About 1,600 more are missing in the rest of the city.
- 44 small streets there narrowed to run between their houses (`design/streets/fit_width.py`): Gates, Pray and Salter Streets were drawn 11 m wide.
- The trees found again, some having been those roofs; the pigeon's way and count worked out again.
- The pigeon is in 🚁 Tours as soon as the page is up: it waited for close-up ground, up to two minutes from the opening view.

## v1373 — Portsmouth: the Quality Patrol pigeon (Ted's Birdseye only)

- Asked for by name, tried on one street, kept: "Yes, keep it". Its job as asked: "fly around Portsmouth streets, and check the level of detail,
  so they can report back", without stopping much.
- A town pigeon at its true size, in an orange-chequered vest with the compass logo on its back (`www/js/pigeon3d.js`, drawn in code). In 🚁 Tours:
  "Its eyes" or "Behind it". `?pigeon=0` leaves it out.
- It flies 4.6 km of streets, low down the middle, in about ten minutes, and comes down on one chimney a round. Street by street it says how many
  buildings have their real look and how many are still plain guesses; on its chimney, the whole count.
- Its way and its count come from `design/pigeon/` (corners in `route.json`, then `way.py` and `build_pigeon.mjs`; the count is in `report.md`).
- Found on its first round: hardly a house is drawn along South Street or the streets off it, though the photo shows their drives.
- Chimneys on Lincoln Avenue have a mortar cap and a clay flue.

## v1372 — New York: Brooklyn, Long Island City and the New Jersey side, "mowing the lawn" (Ted's Birdseye only)

- Asked: "Start all of it. New York flies all 3,463 stops". What Manhattan got in v1366, for the other twelve districts: six in
  Brooklyn, Long Island City, Jersey City (two), Hoboken, Weehawken to West New York, and Fort Lee; 183,704 buildings in all.
- Walls drawn for the street each one faces, brownstone rows with stoops, frame houses with porches, shopfronts on the shopping streets, roofs with
  hatches, bulkheads and water tanks; paved sidewalks, crosswalks, markings, parked cars and street trees.
- Every street with houses was flown over and looked at: 4,370 stops, and faults were mended by kind. Among them:
  - Fort Lee's centre, by the George Washington Bridge, had been cut out when its tile was first made: 471 buildings back, with The Modern's two towers.
  - Ground came through the roads on slopes and beside the expressways: roads lie on the ground's own triangles now, wide ones in strips.
  - Streets ran on past the last house, with cars parked on bare land: they stop where the houses do.
  - Along Newtown Creek, the East River and the Hudson some houses, streets and parked cars stood in water: the ground under them is land
    (`www/data/dry/`, `design/nyc/dry_banks.py`).
- Mended, in every city whose far-off photo comes in pieces: on a first visit the sea showed through the ground beside the seam between two pieces
  (in New York down through Fort Lee, Midtown and downtown Brooklyn) till the close-up photo came.
- Districts left behind let go of their data, as London's do.
- The Quality Patrol calls at Boerum Hill, Brooklyn; a round is 14 and a half minutes. Riverside Church and the West Village are held back.
- By eye or guessed, not from records: which houses are frame, brick or brownstone, the porches, which streets have shops, the parked cars.
  Gaps: the land past these districts is bare; the small bridges over Newtown Creek and the Gowanus are missing.

## v1371 — Portsmouth, New Hampshire: a closer look, and a small patrol drone (Bird's-eye only)

- The region called Piscataqua is now Portsmouth on screen. Its id is unchanged, so old links and saved places still work.
- 1,286 more buildings downtown and round it, and the South End's 213, with their streets, sidewalks and crossings
  (OpenStreetMap). The west and south of the city are still to come.
- Houses fitted to the 2019 lidar (USGS, NH Coastal): eaves, ridges, hips, open porches and ells (`design/buildings/fit_houses.py`), and
  41,103 trees, each where the lidar has one (`design/buildings/lidar_trees.py`).
- Memorial Bridge drawn whole, at its measured heights: three truss spans, two lift towers, the ramps to Dutton and Scott Avenues
  (`design/bridges/memorial_bridge.py`).
- Market Square: North Church and St John's Church modelled (`www/js/portsmouthlandmarks3d.js`) from photographs on Wikimedia Commons
  (Tony Hisgett, Captain-tucker, Doug Kerr; none is included here) and the lidar. North Church's clock keeps the view's time.
- Downtown in brick, with the Custom House and South Church in granite; its flat roofs' heights measured again.
- A Quality Patrol drone (Ted's Birdseye only): small and white, with an orange and white chequered band. It flies up and down Lincoln Avenue,
  40 ft up; ride its camera or just behind, from 🚁 Tours. Its round is data (`design/drone/piscataqua.json`, `build_drone.py`), checked
  against the crowns, roofs and lamps near it.
- Lincoln Avenue, house by house: 63 of its houses drawn as they look (`www/js/portsmouthhouses3d.js`), with their own colours, doors,
  sash windows, bays, porches, dormers, turrets and mansards, read by eye off the City of Portsmouth assessor's photographs (none is
  included here; `design/buildings/street_houses.json`), at their measured size and height (`street_houses.py`). Hedges, fences, utility
  poles and wires. A dozen or so on its corners, and a few missing from the map, are still plain blocks or not there.
- The 4,559 trees round it are grown branch by branch, as Central Park's are (`design/buildings/street_trees.py`), over grass.
- Street signs in Portsmouth flying low over the town and from the drone, not only walking.
- The close-up aerial photo, wherever it comes from USDA NAIP, now waits up to 90 seconds for that service, which lately takes 30 to 45; it
  was given up on at 25, for a much coarser one. The rest of the page doesn't wait for it.
- Refused: Maine's 2021 aerial photo where it runs out over downtown Portsmouth (it left a blank white sheet).
- Kittery and York, black across the river while the NAIP photo service is sending Maine blank, are filled in from the USGS's other imagery
  (Portsmouth only).
- Approximate, not surveyed: on Lincoln Avenue, the small parts' sizes, the planting, and where the poles stand; elsewhere, house colours; which downtown buildings are brick (judged by place and height); windows, doors and
  shopfronts; the small parts of the two churches, read off photographs; the top of North Church's spire, from its published 175 ft; the
  kinds of trees. The lidar is from 2019, so newer buildings and additions are missing.

## v1369 — The Quality Patrol, over San Francisco, New York, Boston and London (Ted's Birdseye only)

- Asked: "Let's have special helicopters, labelled 'Quality Patrol', who's job is to survey improved scenes."
- One more helicopter in the air in each city: white, with an orange and white chequered band and an orange tail with her name on it,
  floodlit at night. She flies round and round five to seven places improved lately, circling each to the left for 25 to 65 seconds, or stopping
  to hover, facing it, where one side is best. A round is 7 to 14 minutes.
- Join her by a tap or from 🚁 Tours, aboard or outside. Your head turns to the place she's at, till you drag; the bar, and the
  voice, say what it is, what was improved and in which version. ↑ moves her on; Hover works as ever.
- Places are one line each in `design/patrol/<region>.json`; `design/patrol/build_patrol.py` works out her way, 30 m clear of the roofs,
  landmarks and bridges near it; `patrol: true` in `regions3d.js`; `design/patrol/check.mjs` flies it, measures it and takes pictures.
  A region without a list has no patrol. Run the builder again after a region's building tiles are rebuilt.

## v1368 — London: its own houses, streets and roofs, "mowing the lawn" (Ted's Birdseye only)

- Asked: "Have New York and London mow the lawn too." Every named street in the seventeen districts was flown, 1,856 stops, and what
  looked wrong was put right by kind.
- The terraces were flat-topped blocks in one yellow brick. Now each building knows which of its walls is on a street, a yard or its
  neighbour (`design/london/fit_streets.py`), and gets front doors, bays, shopfronts, slate and tiled roofs, mansards with dormers and
  chimney stacks on the party walls (`www/js/ldnhouses3d.js`). Stucco in Belgravia, Pimlico, Kensington and Notting Hill where
  OpenStreetMap gives no colour.
- The streets are fitted between their buildings, with paved footways, kerbs, double yellow lines, give-way lines and small front
  gardens (`www/js/ldnstreets3d.js`). Park roads have no pavement or parked cars.
- 76,914 street trees from the boroughs' own lists (Greater London Authority), by kind and height, each at its place or moved out to the
  kerb; the lists have almost none for Camden, Islington and Hackney. From OpenStreetMap, 801 zebra crossings with their beacons, 2,906
  signal crossings, bus lanes on the side they run, and shopfronts where shops are mapped (`design/london/street_things.py`).
- By eye, not surveyed: which house has which door, bay or roof, the garden walls, the red of the bus lanes, a shopfront between
  mapped shops on a main road, and the parked cars, which don't move.
- Trafalgar Square's North Terrace reaches the National Gallery instead of bare ground. Nelson's Column has its steps, bronze reliefs
  and capital, and is floodlit at night with the lions. Cannon Street Railway Bridge has its plate girders and fluted columns.
- 1,225 stretches of road in Kew and Wandsworth, past the last houses we have, are no longer drawn; those edges wait for their buildings.
- Lighter to draw (10.9 million triangles over the city, was 15.6): colours and normals in a byte each, streets left out of the river's
  mirror, districts let go of sooner once behind. Pieces of a district left behind no longer hold up the next one's houses.

## v1367 — Boston: two helicopters, up the harbor and up the Charles (Ted's Birdseye only)

- 🚁 Tours in Boston: "Up Boston Harbor" (from off Castle Island by Logan, the waterfront and Old North Church, in close by the USS Constitution, to the Tobin Bridge) and "The Charles to Fenway Park" (over the Zakim, up the basin over the Longfellow, by Beacon Hill, the Hancock and MIT, then close past Fenway Park and over the Fens). About four minutes each, from the passenger seat or from outside, the sights named and spoken.
- A red and a blue helicopter fly them all the time: join either on her way.
- Their courses: `design/boston/build_courses.py` → `www/data/rivers/boston-harbor.json`, `boston-charles.json`. Over the Charles's course she keeps 35 m over the roofs and bridge towers near her. Run it again after the building tiles are rebuilt.
- Names spelled out for the voice (U S S, M I T, T D, H M S) are written normally on screen, in every city.

## v1366 — Manhattan: its own houses, streets and roofs, "mowing the lawn" (Ted's Birdseye only)

- Asked: "Have New York and London mow the lawn too". The drone flown over 1,670 stops, up one street and back on the next, from the
  Battery to Inwood; what looked wrong put right by kind, and flown again.
- Each of 45,403 buildings knows which of its walls is on a street, a street of shops, a yard or against its neighbour (`w` in
  `www/data/buildings/nyc-*.json`, from `design/nyc/house_walls.py`): brownstones with stoops, walk-ups with fire escapes, cornices,
  shopfronts, blank walls where the next house touches, plain office blocks in masonry. Roofs have water tanks, stair sheds and
  skylights (`www/js/nycwalls3d.js`). At night the shops, the walk-ups, the sloping glass and the Metropolitan Museum are lit.
- The sidewalks are paved out to the building fronts (measured: `design/nyc/fit_streets.py`); parked cars, some of them yellow cabs;
  red bus lanes (`www/js/nycstreets3d.js`). Beside Central Park the ground was a black smear of old photograph: paving and grass now.
- Invented: the parked cars, which never move; which buildings have a stoop, a fire escape, a shop or a tank, from their size, height
  and street. The bus lanes and shopping streets were chosen by name from memory, not from the city's lists.
- 779 riverside buildings that stood in two districts' files, drawn one through the other, are in one (`design/nyc/one_copy.py`).
  664 pieces of road belonging to Fort Lee, the Bronx and other neighbours are out of Manhattan's files.
- Lighter: shapes are let go once the graphics card has them, pieces go to it one a frame, nearest first, and a district's streets are
  laid when you come near (bay3d.js slim, arrive, showStreets).
- The Manhattan helicopter flies at about 50 frames a second on the Mac it was tried on, 25 before: street lights, hydrants and meters
  are drawn only near by, the streets aren't drawn in the harbor's reflection, and that's renewed every other frame.

## v1365 — New York: Midtown's towers in their real shapes, and the Metropolitan Museum's roofs (Ted's Birdseye only)

- 624 buildings in Midtown, till now one plain block to each outline, are built from the pieces OpenStreetMap's mappers drew them
  in, over 6,000 of them: One Vanderbilt's crown, the Bank of America Tower's slopes and spire, the Solow Building's curve,
  Rockefeller Center's slabs, the Deutsche Bank Center's twin towers (`design/nyc/tower_parts.py`, run after `tower_walls.py`).
- Buildings that were missing altogether: the New York Times, 550 Madison, 111 West 57th, the Plaza and others. St Peter's Church
  is no longer 280 m tall.
- 53 West 53, the Spiral and 520 Park Avenue, which nobody has mapped in pieces, are shaped by eye (`design/nyc/midtown_shaped.json`).
- The Metropolitan Museum behind its front was one flat slab. Its wings, courts and glass roofs, the Lehman pyramid, the Sackler
  Wing and the Roof Garden are traced off the State's aerial photograph; the wings' heights are by eye (`www/js/met3d.js`).
- The Manhattan helicopter's least heights worked out again over the new tops.

## v1364 — San Francisco: its own houses, streets, trees and roofs, "mowing the lawn" (Ted's Birdseye only)

- Asked: "systematically fly a drone up the middle of one street, and back on the street parallel to it, and work your way across the
  entire grid. As you go, note improvements you can make to make the city that much more realistic."
- The streets were a blurred photograph. Now they're OpenStreetMap's, with kerbs, sidewalks, crosswalks, lane lines, street lights and
  hydrants, each roadway fitted between its buildings (`design/sf/build_sf_streets.py`, `www/data/streets/sf-*.json`). Van Ness has its
  red bus lanes.
- 52,178 street trees from the city's own list, each where it stands, by kind and size, and cars parked along the kerbs, which are ours
  and don't move (`www/js/sfstreets3d.js`).
- The houses were drawn as Maine's, in clapboard with cottage windows and shingled roofs. Now each of 48,615 buildings knows which of
  its walls is on a street, on a yard or against its neighbour (`w` in `www/data/buildings/sf-*.json`, from `design/sf/house_walls.py`):
  garages, entrances, bay windows and a cornice on the street, plain windows behind, a blank wall where the next house touches.
  Glass towers are glass. Row houses and office blocks lose pitched roofs they never had.
- Flat roofs have their tar strips, stains, skylights, vents and stair sheds (`terrain3d.js`: wallMat's vHouse 20 and up, sfWall, sfRoofMat).

## v1363 — Boston: the Hancock, Old North Church, the Longfellow Bridge and Fenway Park (Ted's Birdseye only)

- Four more plain blocks modelled from photographs and measurements (`www/js/bostonlandmarks2.js`).
- The Hancock: mirror glass that takes the sky's colour above and the city's below, notched down its ends, its masts on the roof.
  It had been drawn too broad, the low building beside it raised to the tower's own height.
- Old North: the brick church, its tower, and the white steeple stage by stage to the weathervane.
- The Longfellow: eleven steel arches, their piers, the four stone towers, two roadways with cars and the Red Line between them at
  her true height (she was six flat strips 4.5 m up). `www/js/longfellow.js` has her line and heights.
- Fenway Park: the field, the seats, the Green Monster, the roofs, boards and light towers, heights off the USGS's lidar.
- The Custom House's four clocks have hands, and tell the bay's time.
- `design/boston/look.html` shows one landmark alone, for checking without loading the city.

## v1362 — Boston: the State House, the Custom House Tower and the USS Constitution (Ted's Birdseye only)

- Boston's landmarks, till now plain blocks, the Constitution among them as an apartment house (`www/js/bostonlandmarks3d.js`).
- The State House: Bulfinch's brick front with its columns and gilt dome, the white wings, the yellow-brick annex behind.
- The Custom House Tower: the old Greek temple at its foot, the loggia, the four clocks, the copper balcony and the pyramid.
- The Constitution at her pier, her yards crossed and no sails set, on her own outline and heading.
- Outlines are OpenStreetMap's, heights published, off the lidar or scaled from photographs; the file's head says which. Run
  `design/boston/tag_landmarks.py` after rebuilding Boston's buildings.

## v1361 — London: a fourth helicopter, over the city from Kensington Gardens to the Tower (Ted's Birdseye only)

- A green helicopter flies it to and fro, nearly six miles each way: Kensington Palace, the Serpentine, Wellington Arch, Buckingham
  Palace, Trafalgar Square, the British Museum, St Paul's and the Tower of London. She keeps about 380 ft above the ground, and at
  least 35 m over any roof within reach. Click her, or take "Over the city to the Tower" from 🚁 Tours. The course over land is San Francisco's (v1355);
  its line is `design/london/build_city_course.py`.
- What she passes close by and was plain: the Albert Memorial, Wellington Arch with its horses, and Trafalgar Square, a patch of
  grass till now, with its paving, fountains, lions and Nelson (`londondocks3d.js`). The Royal Albert Hall is brick, not cream.

## v1360 — New York: a fourth helicopter, up the middle of Manhattan and over Central Park (Ted's Birdseye only)

- The green one, "Up Manhattan to Central Park": the Brooklyn Bridge, City Hall, SoHo, Washington Square, the Flatiron, past the Empire
  State Building 220 m off, Bryant Park, Fifth Avenue by Rockefeller Center, and the park from end to end, 7 miles. Her course is over
  the land, as San Francisco's is (v1355), never less than 35 m over the tops near her: `design/nyc/build_manhattan_course.py`.

## v1359 — Three helicopters over New York, and one goes round the Statue of Liberty (Ted's Birdseye only)

- Asked, of London and New York: "Maybe more helicopters, which would lead to more improvements?" New York has three in the air, as
  San Francisco does (v1354): red up the East River, blue up the Hudson and yellow round the harbor. Click one, or 🚁 Tours, to go along.
- New tour, "Round the Statue of Liberty": from off the Battery past Governors Island, straight at Liberty's face, close by her and
  behind, round Ellis Island, by the old Jersey Central terminal and back to the foot of Manhattan. Its course is its own (`courses`, v1355),
  over the water, 229 m from her at the nearest: `design/nyc/build_harbor_course.py`.
- The Statue of Liberty was a plain block 37 m tall. She's herself now, 93 m to the torch, on her pedestal and Fort Wood's star, facing
  as the State's aerial photograph has her, floodlit at night (`liberty3d.js`; her folds and features are by eye), and her
  island's mall and lawn are open ground, not woods.
- Riverside Church, on the Hudson tour, was one block raised nearly to its tower's top, nave and all. It has its 119.5 m tower and a
  low gabled nave now (`riverside3d.js`; the nave's height and the stonework are by eye).
- Ellis Island's main hall has its great windows and four copper-capped towers, and the hospital's roofs are terracotta, not black;
  its lawns, forecourt and paved lots are clear of trees.

## v1358 — Boston: 4,700 buildings more, Fenway among them, and none drawn twice (Ted's Birdseye only)

- Asked for as "Repairs first", from a look round Boston as it was.
- 3,200 buildings had been missing from Boston's districts, Trinity Church, the Copley library, One Dalton and Logan's Terminals B
  and E among them. Any whose outline OpenStreetMap keeps in pieces was left out: `design/buildings/build_town.py` asked for its map
  without them. Fixed there; `design/buildings/add_missing.py` adds them to a city already built, from the lidar round them alone.
- A new district, Fenway and Longwood, 1,479 buildings. Fenway Park has stands, in plain brick, and no longer a wood on its outfield
  (`clear` in `www/js/regions3d.js`: a region's places with no trees).
- 361 buildings and 58 piers were in two districts' files, or twice in one, and drawn twice: downtown's speckled towers.
- A courtyard, or a tower standing up through a bigger building, no longer counts toward that building's roof height.
- Not yet: the landmarks are plain blocks still (the State House, the Custom House Tower, the Constitution), and courtyards are roofed over.

## v1357 — London: three helicopters, the embankments, and Docklands' landmarks (Ted's Birdseye only)

- Asked: "Maybe more helicopters, which would lead to more improvements?" Three are in the air over the Thames at once: the red from
  Westminster to Tower Bridge, the blue from Tower Bridge to Greenwich, the yellow from Battersea up to Kew. Click one to ride.
- The riverbanks were satellite smears in steps of twenty metres. An embankment now stands on the river's own outline
  (OpenStreetMap's): a granite wall, parapet and paved walk from Putney down, lamps from Westminster to the Tower, a grassy
  bank and towpath above Putney (`londonbanks3d.js`, `design/london/build_embankment.py`).
- The ground between the buildings, brown and black smears from a ten-metre satellite photo, is drawn close to as paving or grass,
  whichever the photo's colour says (`cityShader` in `terrain3d.js`; London only).
- Two bare stretches on the way to Kew have their 19,000 buildings and their streets: Putney to Wandsworth, and Chiswick to Kew
  (`ldn-wandsworth`, `ldn-kew`; `ONLY=` in `build_osm_buildings.py` writes a new tile without disturbing the tagged ones).
- Named on the tours but plain blocks till now: the O2 and the Thames Barrier (`londondocks3d.js`). Tate Modern's
  chimney has lost its windows.

## v1355 — San Francisco: a fourth helicopter, over the city from the Bay Bridge to Ocean Beach (Ted's Birdseye only)

- Asked: "Now I want a new helicopter from the Bay bridge area straight back over the city to that beach on the west side."
- A green helicopter flies it to and fro, 7.5 miles each way: over downtown, past City Hall and Alamo Square, along the Panhandle
  and Golden Gate Park. Click her, or take "Over the city to Ocean Beach" from 🚁 Tours. She keeps about 390 ft above the ground,
  higher over the towers, so the hills pass under her; all the helicopters' bars now show height above the ground.
- Four sights she passes, till now a flat photo: City Hall with its dome, the de Young Museum and its turning copper tower, the
  Academy of Sciences under its garden, and the Dutch Windmill (`www/js/sfcity3d.js`: OpenStreetMap's outlines, published heights).
- And the houses under her, which had been a photo laid flat: 28,198 of them in 11 districts, from western SoMa and Civic Center to
  the Haight, and the Richmond and the Sunset either side of the park. They're from the city's own building map, each at its
  measured height (2010), roofs in the aerial photo's colours (`design/sf/build_city_houses.py`). Each district is in memory only
  while you're near it (`near` in `www/data/buildings/index.json`).
- For the next city: a tour can have a course of its own over land (`courses` in `www/js/tours3d.js`, `design/sf/build_city_course.py`).

## v1354 — San Francisco: three helicopters in the air, and you choose which to ride (Ted's Birdseye only)

- Asked: "Can we have 2 or 3 helicopters simultaneously, so we can visually choose which one to hitch a ride on?" A red, a blue and
  a yellow one now fly at once over San Francisco, each to and fro on her own tour, her colour and tour on her label.
- Click one, or her label, to fly alongside her; drop the little man on her to sit beside the pilot. You join her tour where she
  is, its sights named from there. ↓ turns her about. 🚁 Tours lists the ones in the air too.
- Where two meet, one climbs over the other. London and New York keep their one helicopter for now ("If we like that in one city, we
  should propagate it"): a `fleet` line in `www/js/tours3d.js` gives a city its own.

## v1353 — San Francisco's tours: the ballpark, the Palace, Sutro Tower, truer bridges, and houses on the hills (Ted's Birdseye only)

- Asked: "work on improving the detail and quality of what we see as we fly along these tours."
- Four more districts of buildings, 10,800 of them, where the tours had passed bare hillsides: Nob Hill and Russian Hill, Pacific
  Heights and Cow Hollow, the Presidio and Crissy Field, and Sea Cliff, Lands End and the Outer Richmond.
- The Golden Gate's towers with their stepped legs, fluted struts, crossed braces and the south tower's fender, and a brighter
  orange all along; the Bay Bridge's with their crosses, in a paler grey. Both have cables with some thickness.
- Oracle Park (its photo had lain flat on the ground), the Palace of Fine Arts with its colonnades, Sutro Tower on its hill, the
  Cliff House, and Alcatraz's lighthouse and water tower. Their outlines are OpenStreetMap's; their parts simplified, by hand.
- Downtown's towers in glass, stone and granite; they had been yellow, green and pink like the Victorians. Seven low buildings that
  had taken the height of the tower next door are low again, the Transit Center among them.
- The tours name Oracle Park, the Palace of Fine Arts and the Cliff House as she comes to them.
- Reported, from the helicopter and then from the tilted map: masts hundreds of metres tall over the Marin hills. The live boats were
  drawn bigger the farther off they were, up to 79 times. From the helicopter, a drone, the street or the London Eye every vessel is
  now life size, in every city. On the map nothing is enlarged past about 20 m of height as seen (boats, ships, buoys, lights,
  tide gauge); only toward straight down do they still grow, where height doesn't show. The dots mark vessels from closer in, and
  your own boat and the timetable's ferries have one too.
- New: `www/js/sfshore3d.js`, `design/sf/tag_shore.py`, `www/data/buildings/sf-{nob-hill,pacific-heights,presidio,lands-end}.json`.

## v1352 — New York's skyline, and the landmarks its helicopter tours pass (Ted's Birdseye only)

- Asked: "work on improving the detail and quality of what we see as we fly along these tours."
- The Intrepid is a ship now, not a block: her hull, island and flight deck with two dozen aircraft where the State's aerial
  photograph has them, the shuttle's pavilion, Concorde on the pier and the submarine Growler alongside.
- The Empire State Building, the Chrysler Building with its steel crown and One World Trade Center have their own shapes and heights,
  lit at night. The United Nations was one slab 150 m tall over the whole campus: it's the Secretariat, the low conference building
  and the General Assembly with its sagging roof. (The towers' steps are by eye.)
- New York's and New Jersey's towers of 27 m and up: walls by their year and use from the city's records, glass curtain wall or
  masonry, and the setbacks of 1916-61. The wall is a likely one for the year, not a record of the real one; Jersey's, and towers
  the city's file hasn't got, are a mix. (London's walls, v1318 and v1350.)
- Up the Hudson names the Empire State Building a mile sooner, where she's ahead across Chelsea and not off to the side.
- `www/js/nyclandmarks3d.js`, `www/data/landmarks/new-york.json`; `design/nyc/tag_landmarks.py`, then `design/nyc/tower_walls.py`, after
  a rebuild of the building tiles.

## v1350 — A crisper picture, and the helicopter hovers (Ted's Birdseye only)

- Reported, of London from the helicopter: "It's not very crisp, and it's like I'm looking through a screen door." Two causes:
- The scene was never drawn at more than 1.25 dots a CSS pixel (since v844): half what a Retina screen has with the page zoomed to
  125%, each dot stretched over four. Now it's the screen's own, up to 2.5 and 8 million dots in all, in every city. Where that
  makes the picture jerk it halves the dots, and halves them again; if that doesn't help, back it goes. Phones and tablets as before.
- London's windows were painted all black or not at all in each dot, however far off, so a distant wall was a black mesh. Each now
  takes its true share of the dot, so far walls smooth into their own brick, stone or glass (`stripe()` in `terrain3d.js`).

And the Birdseye helicopter hovers:

- Asked: "When I get to the London Eye, I want to be able to pause and look at it." ✋ Hover, or the space bar, stops her where she is
  in a few seconds; ▶ Fly on, or the space bar again, and she carries on, her tour too. − from her slowest speed stops her as well.
- Hovering, 👁 Look at the London Eye turns her nose to it, from the passenger seat or outside; again, and it's the next nearest
  sight. ↑ ↓ edge her along, ← → nearer a bank, W and S change her height, and dragging looks round, as ever.
- In every scene she flies in: London, San Francisco and New York.

And London's bridges, as you fly the river tours:

- They were flat slabs on plain posts. From Kew to London Bridge each now has its own form: stone arches or iron ones, piers,
  parapets, towers, chains and cables, and its own paint (Westminster green, Lambeth red, Albert's towers and stays), with the
  Hungerford footbridges and the Millennium Bridge (`londonbridges3d.js`, loaded for London only; Tower Bridge was done in v1333).

## v1349 — A helicopter tour up the Hudson (Ted's Birdseye only)

- Asked: "Build the Hudson". 🚁 Tours in New York has "Up the Hudson": from the Battery past Lower Manhattan, Hoboken, Hudson Yards
  and the Intrepid, along Riverside Park and under the Palisades, over the George Washington Bridge. Seven or eight minutes,
  fourteen sights named on screen and aloud.
- One course takes in both rivers now, joined off the Battery, so left to herself she flies from above the George Washington
  Bridge round the foot of Manhattan to Hell Gate, and back. Her panel, and the drone's "Follow the ...", say which river.
- One World Trade Center is now called the new tower, opened in 2014, so nobody takes it for the one lost in 2001.
- `design/nyc/build_course.py` (was `build_east_river.py`); `reaches` in the course file (instead of `where`), and a sight can say
  where on the course it's named (`tours3d.js`).

## v1348 — A helicopter tour of New York's East River bridges (Ted's Birdseye only)

- Asked: "Build East River", from five tours proposed for New York. The Birdseye helicopter now flies there by herself, and
  🚁 Tours has "East River Bridges": from off the Battery under the towers of Lower Manhattan, over the Brooklyn, Manhattan,
  Williamsburg and Queensboro Bridges, up the west side of Roosevelt Island, over the Triborough and Hell Gate. Six minutes,
  from the passenger seat or from outside, eighteen sights named on screen and aloud.
- Her course is the middle of the water between the chart's two shores, and high enough to clear every bridge's towers.
- The drone can follow the East River too.
- Fixed, in every city: a tour begun in the first minute after the page opened named none of its sights until the minute was up.
- New: `design/nyc/build_east_river.py`, `www/data/rivers/new-york-harbor.json`. A course can say what she calls it (`where`).

## v1347 — Helicopter tours of San Francisco (Ted's Birdseye only)

- Asked: "Start San Francisco" (the Birdseye helicopter's tours: v1345). She flies San Francisco's shore all the time now: Mission
  Bay, over the Bay Bridge, the Embarcadero, round Alcatraz, over the Golden Gate, Lands End and Ocean Beach, and back.
- 🚁 Tours has four: Ferry Building to the Golden Gate, the waterfront, Crissy Field to Ocean Beach, and the whole shore. From the
  passenger seat or from outside, sixteen sights named as she comes to them.
- She crosses each bridge at the middle of a span, at least 14 m over its cables, and ← → take her no more than 180 m off her line,
  well clear of the towers. Her panel's "Next" names the next sight, and how far off it is.
- Oracle Park, the Palace of Fine Arts, the Cliff House and Sutro Tower aren't drawn yet, so she doesn't name them.
- The drone's "Follow the Thames" stays a river's: San Francisco's course (`course: true`) is the helicopter's alone.
- New: `design/sf/build_course.py`, `www/data/rivers/sf-bay.json`.

## v1346 — Bow Bridge over Central Park's Lake, and New York loads without freezing (Ted's Birdseye only)

- Asked: "Bow Bridge first". There had been open water where it crosses. Its line and width are OpenStreetMap's; the rise of its
  deck, and its height over the water, lidar's; its parts from the Central Park Conservancy's photographs: the low cream-painted
  iron arch, rings within rings along the railing, scrollwork in the corners, battered brownstone piers, eight planted urns.
- Its boards are grey pine, laid lengthwise: a guess from the Gothic Bridge's, which had the same kind of decking replaced.
- On foot you can walk across it: up and over its hump, kept between the railings. It shows in the Lake's mirror.
- The banks at its ends stood 2 m too low in the 10 m survey: now at lidar's height, so the path meets the boards.
- Fixed: a black line along the park's shores; half the banks' faces were lit as if from below (since v1344).
- 🔍 Search finds Bow Bridge.
- New: `www/js/parkbridges3d.js`; `banks` in `www/data/parkwater/central-park.json` (`design/parks/build_waters.py`).

And New York comes in without freezing the page:

- New York froze for seconds at a time as she loaded: her districts, streets, tracks, trees and ground were each built in one
  go. They're now built a few milliseconds at a time between frames, the nearest first, and a district is shown a piece at a
  time. The same buildings, streets and ground, to the last corner. (Trees guessed from the photos may stand a few metres
  from where they did.)
- Finding the water from the chart, reading the photos and the trees' masks are done off the page's own thread. Shaders are
  made ready before a thing is first drawn, and the park's rocks and trees are no longer all redone at every change round them.
- New York and Boston no longer ask for a train timetable that never existed. Only San Francisco Bay's railroads have one.
- New: `www/js/slice.js` (long jobs in short turns), `www/js/groundwork.js` (the worker), and `design/tools/longtasks/`, which
  measures the freezes and checks what's built against another copy of the site.

## v1345 — The Birdseye helicopter flies the Thames, with a seat for you, and a menu of tours (Ted's Birdseye only)

- Asked: "Add a helicopter I can see flying along the river. And of course, the ability to sit in the passenger seat of that
  helicopter". "We can call it the Birdseye helicopter": the red one of the Penobscot Bay flyovers, logo and all. In London she
  flies the Thames all the time, Kew to the Thames Barrier and back, over every bridge, banking round the bends.
- Tap her, or her name, to fly alongside: drag to look round her, scroll to come nearer. 💺 Passenger seat, or the little man
  dropped on her, sits you beside the pilot: the river ahead, a window at your feet, and instruments that show what she's doing.
  Her cabin is a design of our own, not a real type's.
- − and + set her speed, W and S her height, ← → bring her nearer a bank, ↓ turns her about.
- Asked: "For each scene (London, SF, Boston, New York, etc) we can design a menu of tours". 🚁 Tours, along the top. London has
  four: Westminster to Tower Bridge, Battersea to the Thames Barrier, Tower Bridge to Greenwich, Battersea up to Kew, each from
  the seat or from outside, the sights named as she comes to them, aloud too unless you mute them (🔊). The other scenes' menus
  have their bridges tour, for now: a new one is an entry in `www/js/tours3d.js` and a course for her to fly.
- New: `www/js/birdheli3d.js`, `www/js/tours3d.js`.

## v1344 — Central Park's Lake is water, and so are its other ponds (Ted's Birdseye only)

- Asked: "start on the Lake". It had been the ground photo's flat brown. The Lake, the Reservoir, Harlem Meer, the Pond, Turtle Pond,
  Conservatory Water, the Pool and Azalea Pond now have their real shores and islands (OpenStreetMap) at their real levels (lidar).
- The water is murky olive, as photographs have it, and mirrors the trees, sky and buildings, smeared by ripples and puffs of wind.
  The pond nearest you gets a true mirror image; the others mirror the sky and the treetops.
- On the banks, 1,582 shrubs and clumps of sedge, each where the city's lidar has it, as high, and its own green.
- The mirror leaves out what's over 1.5 km off, and the sea's own mirror rests meanwhile: no slower than before.
- 🔍 Search now finds the Reservoir and Harlem Meer too.
- New: `www/js/parkwater3d.js`, `www/data/parkwater/`, `design/parks/build_waters.py`.

## v1343 — San Francisco's skyline: the Ferry Building, the Pyramid, Coit Tower, Salesforce Tower (Ted's Birdseye only)

- Asked: "let's look at ways to spruce up San Francisco". All four had been plain blocks with a street's windows, and the Ferry
  Building a slab as tall as its clock from end to end. Each now stands on its own footprint at its published height, its parts
  measured from photographs.
- The Ferry Building: its long arcade, the pavilion's three great arches, the skylight down its roof, PORT OF SAN FRANCISCO to be
  read from the bay, and the clock tower stage by stage. Its four clocks tell the bay's time.
- The Transamerica Pyramid: 48 floors of quartz panels on slanting legs, its two wings from the 29th floor, the aluminium spire.
- Coit Tower: fluted concrete, its two tiers of arches, the topmost open to the sky. Salesforce Tower: rounded, drawing in to its crown.
- By night: lit windows, the clock tower and Coit Tower floodlit, Salesforce Tower's crown alight.
- Two pier decks were at the height of what stands over them: the one round the Ferry Building at its roof's (17.6 m), one by the
  Bay Bridge at 58.9 m. Both are at 3.1 m now.
- New: `www/js/sflandmarks3d.js`, `design/sf/tag_landmarks.py` (run after `design/buildings/build_buildings.py`); look page
  `design/pending/sf-look/landmarks.html`. Only for a bay with `landmarks: 'sf'` in regions3d.js.

## v1342 — Central Park's trees made again, to look real (Ted's Birdseye only)

- Reported: "The trees in Central Park are super fake looking". They were: one bright green, clumps of painted cards on bare
  poles, and no shade. Where they stand, how high and how wide is as it was (lidar).
- Each tree has its own green now, from its crown in the USDA's summer photo. Pale olive crowns are drawn as London planes (a guess
  from the colour, not a survey).
- Near ones are grown: a trunk whose limbs fork toward the light, with sprays of maple, pin oak, elm or fir leaves on the twigs.
  Farther off, a picture of that same tree from the side you see it, with its depth and slopes, so crowns run into one another.
- The sun is traced through the canopy: trees shade each other and the ground, and leaves glow against the light.
- The ground under them is summer's: the sharp close-up photo is from before the leaves came out, so its bare earth is
  turned to grass where the summer photo is green.

## v1341 — Fly out of the London Eye by drone (Ted's Birdseye only)

- Asked: "have a drone next to the little man in the menu so we can adopt the drone POV and fly out of the ferris wheel". In a
  capsule, 🚁 Fly out takes you out of its river end and clear of the wheel, looking the way you were; then the drone's yours.
- The drone beside the little man can be dropped on a capsule too, and flies out from there.
- Asked: "a helicopter to fly along the river. Or a drone. The point is, it should be easy to stay on the river". The drone now
  flies the Thames by herself, Kew to Erith: round its bends, up over its 25 bridges and down again. You choose the speed, the
  height, where to look and which bank to keep to; ↓ turns her about, ■ Fly free gives you the controls. She takes the river up as
  she leaves the wheel, or when dropped on the Thames; 🌊 Follow the Thames puts her back on it.
- New: `www/data/rivers/london.json` (OpenStreetMap's line), `design/london/build_river.py`.

## v1339 — The London Eye visibly turns (Ted's Birdseye only)

- Asked: "can we have the ferris wheel actually turning?". It was, at the real wheel's pace, half an hour round, which looks like
  standing still. It now goes round in two minutes, 15 times the real speed, seen from outside and from a capsule.
- Riding, − and + still choose: real speed, 5, 15 or 60 times. The wheel keeps the speed you chose after you step off.
- Dragged onto a capsule, the little man stays on it as the wheel turns.

## v1338 — Ride the London Eye (Ted's Birdseye only)

- Asked: "drag the little man into a London Eye ferris wheel car and switch to a POV of looking out from that car". Drag him
  over the wheel: he turns green on the nearest capsule; let go and you're aboard it, looking out over the river to Westminster.
- Drag to look round, ↑↓ to walk about the capsule, scroll to zoom. The bar says how high you are and whether you're going up
  or down. It turns as it does, half an hour round; + hurries it to 5, 15 or 60 times that. 🚪 Step off, or ◀ Back up.
- The capsule's inside is from photographs: its two white arches and solid ceiling, the ribbed glass ends, rails, slatted
  oval bench, the doors at the east end. Its small fittings' sizes are by eye; no other passengers aboard yours.

## v1337 — Central Park's trees, each where it stands (Ted's Birdseye only)

- Asked: "start on the trees, and how do I find the rocks?". The round-ball trees were guesses, some of them in the Lake. Now
  14,443 trees measured from New York City's lidar: where each stands, how high, how wide. None in water, on a road or a path.
- Trunks, limbs and clumps of leaves in six shapes (round, elm, plane, conifer, blossom, pin oak). About 280 have their kind from
  the city's tree survey or OpenStreetMap, the Mall's are its elms, 67 read as evergreen in the leaf-off photo; every
  other kind is a guess from size, not surveyed.
- 🔍 Search knows the park's rocks: "rock", "rocks" or "central park" lists them; also the Ramble, the Mall, the Lake, the North Woods.
- The park's close-up ground photo (early spring's): its navy shadows and brown grass brought nearer to summer.
- New: `www/js/parktrees3d.js`, `www/data/trees/`, `design/parks/fetch_canopy.py`, `design/parks/build_trees.py`. Only for a bay
  with `parkTrees` in regions3d.js.

## v1336 — Inside the British Museum: the hall, the Great Court and Room 4 (Ted's Birdseye only)

- Asked: "Museum galleries". In at the great door (🏛 Inside… or 🚪 Go in, at street level): the entrance hall under its painted
  ceiling; the Great Court, its glass roof bar by bar, the Reading Room's drum and the stairs round it, the four porticoes; and
  through the west one to Room 4, Egyptian sculpture: the Rosetta Stone, Ramesses II, Amenhotep III, Sekhmet, the false door of
  Ptahshepses, coffins, columns, reliefs, to the Assyrian gates at its south end. Each main piece has its label.
- Walls from OpenStreetMap's outlines and Baedeker's 1915 plan; looks from photographs on Wikimedia Commons (reference only, none
  is shipped). By eye: where most pieces stand, plinths, heights over 5 m; the hall's walls are the great staircase's scheme. The
  hieroglyphs, demotic and reliefs are drawn to look like carving, not copied sign for sign. No visitors; the stairs aren't climbed.
- Statues are shaped as solids and meshed when you first go in, one at a time (`www/js/sculpt3d.js`); rooms `www/js/museumrooms3d.js`.
- 🏛 Inside… and the searches list only the region you're in (London's listed Maine's libraries).

## v1335 — Central Park's rock formations, from lidar and photographs (Ted's Birdseye only)

- Asked: "Let's drill down on Central park and make it super realistic. Let's start with the rock formations". The 10 m ground
  had smoothed them all into lawn. Now 44,000 m² of the park's bedrock, Umpire Rock to the North Woods: outlines from
  OpenStreetMap, shapes from USGS's 1 m lidar, cracks and colour from New York State's 15 cm leaf-off photos.
- Manhattan schist: thin steep layers running southwest to northeast (measured from the photos), joints, rust, pale veins, lichen,
  moss, mica close to. The low ledges finer than the lidar's metre are the renderer's, not surveyed.
- Walkers stand on the rock; no trees grow out of bare rock.
- The park's ground close up uses the State's photo too: early spring's, so brown under the trees.
- New: `www/js/parkrocks3d.js`, `www/data/rocks/`, `design/parks/build_rocks.py`; test drivers in `design/pending/central-park/`.
  Only for a bay with `parkRocks` in regions3d.js.

## v1334 — The British Museum, from photographs (Ted's Birdseye only)

- Asked: "And after that, the British Museum?". Smirke's south front with its 44 Ionic columns, each where OpenStreetMap has it;
  the pediment's figures; the porch, great door and steps; the residences; the forecourt's lawns, lamps, railings and gates; the
  Great Court's glass roof round the Reading Room's green dome; the King Edward VII front on Montague Place.
- New: www/js/britishmuseum3d.js; www/js/masonry3d.js, the classical stonework taken out of buckingham3d.js for both to use.
  tag_landmarks.py marks the Museum's footprints. Its galleries and exhibits come next.

## v1333 — The Tower of London, Tower Bridge and London Bridge as themselves (Ted's Birdseye only)

- Asked: "more iconic sites like London Bridge and the Tower of London".
- The Tower: rubble stone, battlements, loops and mullioned windows on its own outlines, Traitors' Gate, and the White Tower
  with its buttresses, round-headed windows and four lead cupolas under gilt vanes. Before, plain blocks with a street's windows.
- Tower Bridge: gothic towers with turrets and gables, lattice walkways, blue and white chains in two crescents a side, arched
  bascules, granite piers, gatehouses. London Bridge: three flat spans on two granite piers with their obelisks, for a deck on posts.
- By night: warm floodlight, the chains white, London Bridge red beneath.
- New: `www/js/londonlandmarks3d.js`, `www/data/landmarks/tower-of-london.json`, `design/london/build_landmarks.py` (run after
  `build_osm_buildings.py` and `build_bridges.py`); look page `design/pending/thames-look/landmarks.html`. Only for a bay with
  `landmarks` in regions3d.js.

## v1332 — Buckingham Palace and the Victoria Memorial, from photographs (Ted's Birdseye only)

- Asked: "Can you start on sharpening up buckingham palace?". It was plain blocks. Now modelled over its OpenStreetMap footprints
  (buckingham3d.js), its fronts measured from photographs: the 1913 east front's bays, pilasters, pediments and balcony, the
  courtyard and its porch, the garden front and its bow, the railings, gates and lamps, the Memorial and its gilded Victory.
- design/london/tag_landmarks.py marks a landmark's footprints in the building tiles; run it after build_osm_buildings.py.
- The Memorial's pools were sea in the ground data (fill_pools.py), and the far landscape stood through the ground at the edge
  between two tiles (sinkOverview): both drew a sandy slope over its steps.

## v1331 — The London Eye as itself (Ted's Birdseye only)

- Asked: "that big ferris wheel along the Thames ... much more realistic". It had been a ring of stepped slabs from the map's
  building parts. Now: the braced three-chord rim, 64 spoke cables and 16 rotation cables, the hub and spindle, the two leaning
  legs and backstays, the yellow drive platforms, the boarding deck, and 32 glass capsules with people in them.
- It turns as it does, clockwise seen from across the river, once in 30 minutes, the capsules staying level. Pink at night.
- New: `www/js/londoneye3d.js`, `design/london/build_eye.py` (run after `build_moored.py`: takes the map's 426 parts out of the
  Westminster tile); look page `design/pending/thames-look/eye.html`. Loaded only for a bay with `eye` in regions3d.js.

## v1330 — A drone to drag onto the map and fly (Ted's Birdseye only)

- Asked: "Let's setup a drone icon next to little man icon that we can drag onto the map, and fly around, like over the river at
  various heights". Dropped anywhere, water and roofs too; ↑↓ fly, ←→ turn, W and S (or the ▲ ▼ buttons, held) up and down, 2 to
  600 m, drag to look round and straight down, 11 to 270 mph. Kept clear of the roofs. 🕹 Fly is on the street-level bar too.

## v1329 — See out from the helm on the Thames; boats round the river's bends; no seagulls (Ted's Birdseye only)

- Reported: "I can't see anything out. From the helm". A Thames Clipper's wheel is inside her cabin, and her own walls and dark
  glass were all round the eye. The eye's now just ahead of whatever of her own model stands in front of it.
- A boat on the Thames is carried on round its bends between reports, not straight ahead into the houses.
- Asked: "those seagulls are annoying. Please get rid of them". Gone from Bird's-eye, every city.

## v1328 — London's aerial photos load at once (Ted's Birdseye only)

- Reported: "It seems to be stuck on loading aerial photos in the British London view". The photos came from a free service in
  Austria, asked for 4,000 pixels where its mosaic holds 800, several seconds each. London's 87 are kept with the site now
  (design/london/fetch_photos.py, 12.6 MB, EOX Sentinel-2 cloudless 2024, CC BY-NC-SA 4.0): in after 2.5 s, not 8 or more.

## v1327 — Where a plane's headed (Ted's Birdseye only; the relay needs deploying)

- **Riding with a plane, or following her, says where she's headed**, asked: "There should be a way to get info about the
  plane I'm following", "Like where it's headed, etc.": from and to, and how far and about how long to go. **ⓘ Info** beside
  the views opens her card: airline route, aircraft, registration, altitude, speed. Trains, buses and live ships have it too.
- A listed route is checked against a plane just taken off or about to land: UAL2348, climbing out of Boston, was listed
  Houston to New York. When it does not fit, the panel says where she is headed is not known.
- The ⛴ Underway list's tabs say **Ships** and **Planes**, not Water and Air, as asked.
- **Ships are back in London, New York, Boston and San Francisco**, asked: "Nobody is showing ships. Perhaps you should see if
  the problem is on your side". AISStream had gone silent and shuts down for good on 31 December 2026. They come from Open
  Waters AIS now, asked by the page itself: free, no key, no relay. Maine and Casco keep the relay, which has Open Waters too.
- The relay's planes have an object of their own: v1326's was deployed, and the old one went on answering.

## v1326 — Planes on a daily allowance (Ted's Birdseye only; the relay needs deploying)

- **The planes had gone from every city**: adsb.lol, the free plane feed, now allows 500 asks a day, and the relay used them
  up in under an hour. It now asks every 30 seconds at first, then spreads what's left over the rest of the day. In between,
  each plane flies on along her course; one landing stops soon after she'd be down, one taxiing after 20 seconds.
- **Only for cities someone is looking at**, asked: "Can it be made sensitive to whether someone is currently viewing a city":
  a page in a hidden tab stops asking, and asks at once when it's looked at again. Time nobody's looking is saved for later.
- **✈ Air keeps its place beside Trains and Buses** in the ⛴ Underway list, asked: "I don't see a place for planes in the ui,
  like alongside buses and trains". It was hidden whenever no plane was heard. Empty, it says why, as does the Live button.

## v1325 — Loading messages by the place's name (Ted's Birdseye only)

- **"Downloading the bay…" is gone**, asked: "change the message ... to something more appropriate. Do this for all cities".
  It says "Loading London…", New York, Boston or San Francisco; the bays go by their own names ("Loading Penobscot Bay…").
  The page no longer says Penobscot Bay for a moment before a city opens.

## v1324 — London's Elizabeth line and Overground (Ted's Birdseye only)

- **The Elizabeth line and the Overground's six lines, live**, asked: "yes, add the Elizabeth line and Overground". About 140
  trains at midday with the Tube's 390, from the same TfL open data (no key, no relay, no cost). TfL gives times for these
  and no words about where they are, so their places are rougher; each card says it's worked out. Trains TfL lists at their
  first station long before they leave aren't shown till five minutes before.
- **Their trains from photographs**: the Class 345 (Elizabeth line, nine cars, white with a blue and violet skirt and a black
  mask), the orange-nosed Class 710 and the yellow-ended Class 378. Which class runs which Overground line is its usual one.
- **Their tracks and platforms** from OpenStreetMap: the lines' own tracks, not every railway in London.
- In a tunnel only the trains that share it are seen: at Liverpool Street the lines above were drawn beside her.
- **A silent ship feed is said to be**, asked: "I'm not seeing any boats on the Thames right now": AISStream was sending
  nothing, for any bay. The Live button's note says so, and the loading list no longer waits for a ship that isn't coming.

## v1323 — London's Tube, checked against a real midday (Ted's Birdseye only)

- **Checked with the real thing**, asked: "check the Tube against the real daytime trains": v1322 was made overnight, its
  busy day made up. At midday on a Wednesday the app places about 390 real trains, all on their tracks.
- **One train drawn as two**: the Circle, District, Hammersmith & City and Metropolitan share numbers, and TfL lists one train
  under two of them. She's drawn once now, under the line that says where she's bound.
- **Trains jumping about**: TfL's answer mixes station lists made up to a minute apart, and an answer can be older than the
  one before it. The newest word on each train counts, each station's newest list is kept, and she runs on from its age.
  Over six recorded minutes, big jumps and slides backward are about halved. Against what TfL said afterwards, a train is
  typically 60 m off, as before; one in five was over 660 m off, now over 360 m.
- **The Metropolitan's outer trains** (toward Uxbridge, Watford, Chesham and Amersham), which TfL gives no number, are in.
- **Two missing stops**: Bond Street on the westbound Central line, where trains bound for it vanished, and Blackfriars.
- Trains standing at one station, most often a line's end, each have a track of their own where there's one free. "Last
  report" on a Tube train's card is the age of TfL's word on her, not of our asking.

## v1322 — London's live Tube trains (Ted's Birdseye only)

- **The Underground, live**, asked: "start on the live Tube trains". All 11 lines, from TfL's open data, asked every 30
  seconds straight from the page (no key, no relay). TfL gives no positions: each train is put on her line from the time
  she's due at her next stop and TfL's words about where she is ("Between Park Royal and Alperton"). Her card says so.
- **Her cars from photographs**: the full-height S stock (Circle, District, Hammersmith & City, Metropolitan) and the round
  deep-level trains, with each kind's own face. On the Piccadilly, the 1973 trains, not the new ones.
- **Her tracks** from OpenStreetMap, tunnels and all; ride her in the cab, or stand on the platform: white tile, her line's
  colour, the roundel with the station's name. The stations are general, not each one's own tile and shape.
- **Faster everywhere with many trains**: a train too far off, or in a tunnel, is taken out of the scene. With 463 made-up
  trains (a full day's), London went from about 2 frames a second to over 60; New York is quicker too.
- Left out: trains TfL gives no number, and those in sidings. The DLR, Overground and Elizabeth line aren't in yet.
- For developers: `tubefeed.js` (where each is), `tube3d.js` (her cars), `design/rail/build_london_tube.py` (the lines'
  paths); `test/test_tube.js` puts 7,424 trains on paper back on their lines: under 1% astray, mostly where a branch can't
  be told without TfL's words.

## v1321 — London's moored ships and houseboats (Ted's Birdseye only)

- The ships that lie along the Thames have their own shapes, from photographs, in place of plain dark hulls: HMS Belfast in her blue and grey camouflage, HMS Wellington, the Cutty Sark over her glass canopy, the Golden Hinde, the paddle steamer Tattershall Castle, the Sunborn and Good Hotel, Lightship 95, the SS Robin on her pontoon, Tamesis Dock and St Peter's Barge. Their names show close in.
- The other 145 or so (houseboats, barges, narrowboats, tugs) are drawn by type at their mapped place, length and beam. OpenStreetMap doesn't say what they look like, so their type, colours and fittings are stand-ins, not portraits.
- Small docks the coarse ground had filled in (St Mary Overie Dock, Tobacco Dock's basin) are water again under the ships in them.
- New: `www/js/mooredships3d.js`, `www/data/moored/london.json`, `design/london/build_moored.py` (run after `build_osm_buildings.py`); look page `design/pending/thames-look/moored.html`. Loaded only for a bay with `moored` in regions3d.js.

## v1320 — London's own boats (Ted's Birdseye only)

- The boats on the Thames drawn as themselves, from photographs (new thamesboats3d.js, `londonKind`): Uber Boat's Thames Clippers and the double-ended Orbit Clipper, the RNLI's E class lifeboats (their crew aboard only under way), the Woolwich Ferries, the police launches, the Port of London Authority's, the Fire Brigade's Tanner and Errington, City Cruises' and other sightseeing boats. Told apart by name, AIS type and size; many send no type. An RNLI lifeboat had been drawn as a Maine lobster boat.
- Other small craft there are plain Thames launches, and the VB and Svitzer boats are tugs, whether or not their type has come in.
- A boat is redrawn when her type or length arrives and makes her something else.
- London's floating piers, whose height OpenStreetMap doesn't give, are one storey instead of a guessed three (34 of them).
- The look page for them: design/pending/thames-look/look.html.

## v1319 — No cars on London's railway bridges (Ted's Birdseye only)

- Hungerford and Grosvenor bridges carry trains, but had road traffic and an asphalt roadway (v1318).

## v1318 — London looks like London (Ted's Birdseye only)

- Landmarks in their real shapes, from OpenStreetMap's 12,562 building parts: the Shard's leaning glass faces, Big Ben and the Palace of Westminster, St Paul's dome, Westminster Abbey, the Tower and Tower Bridge, the London Eye. Before, any outline tagged building:part=no was skipped, the Shard and Big Ben among them. Courtyards are open.
- London's own walls (terrain3d.js, tiles named "…, London"): stock brick and stone with sash windows, some with a stuccoed ground floor; glass curtain walls on the towers; parapets, rooftop plant, chimneys. The rest of the app's buildings are drawn as before.
- Its streets, in asphalt with pavements and white centre lines (streets3d.js style 'uk').
- Bridges rebuilt: Hammersmith is back, 27 in all, each at its real width with an asphalt roadway; traffic keeps left at 20 mph.
- The satellite photos brightened (they came out nearly black).
- NYC Live: in a train's cab only its name and one Leave button (on a phone the panels piled up); the subway map loses Walk here and Drone here.
- Heights: about 60% of the buildings still have no height or storey count in OpenStreetMap, and are guessed by kind.

## v1317 — London's buildings west to Hammersmith and east to the Royal Docks; Thames boats ready in the relay (Ted's Birdseye only)

- Five more areas (Hammersmith and Shepherd's Bush; Fulham, Putney and Barnes; Canning Town, Silvertown and the Royal Docks; the Greenwich Peninsula and Charlton; New Cross, Brockley and Lewisham): 157,535 buildings in all.
- relay/ais/core.mjs LONDON_BOX (the tidal Thames, Teddington to Gravesend) added to the armchair relay's AIS boxes. Not live until the birdseye relay is redeployed (`npx wrangler deploy --env birdseye`).

## v1316 — London's Thames bridges; NYC Live's short link (Ted's Birdseye only)

- 24 bridges across the Thames from Kew to Tower Bridge from OpenStreetMap (design/london/build_bridges.py: no US charts here, so decks at a typical 9–10 m, arch piers along them, duplicates on one crossing merged); Tower Bridge with its two Gothic towers and the chains of its side spans; Westminster green, Lambeth red.
- NYC Live: egilchri.github.io/AudioChart/nyc/ opens it; it says "Loading New York…" and leaves out the loading checklist.

## v1315 — NYC Live: a dead-simple 3D view of New York's trains and buses (Ted's Birdseye only)

- `bay3d.html?app=nyc`: New York's 3D Bird's-eye with live trains and buses on from the start and everything else hidden (panel, bays, toolbar, weather, clock, camera pad, planes, walker). One bar: 🔍 Find (a subway line, a bus route, LIRR / Metro-North / PATH / Amtrak; flies to the nearest and follows; Find again for the next), 🏙 Whole city, 🚇 Subway map. A train's or bus's card shows only where it's bound and when last heard, with Follow and Cab.

## v1314 — London and the Thames in Bird's-eye (Ted's Birdseye only)

- New region `?region=london` (dev-unlocked, like SF/NYC/Boston). Ground from Ordnance Survey Terrain 50 with the Thames, docks and reservoirs burnt in from OpenStreetMap (www/data/dem/london, built in 3DEP's file shape so terrain3d.js reads it as it reads 3DEP: regions3d.js `dem`, `demShift`).
- Photos: EOX Sentinel-2 cloudless 2024 (regions3d.js `photoWms`); the region's own credit line.
- 79,945 buildings from Kensington to Greenwich in ten tiles (ldn-*.json) from OpenStreetMap footprints, heights and storeys; London stock brick, red brick, stone and stucco; slate on houses and terraces; towers over 35 m in glass and grey. design/london/.

## v1313 (2026-12-22)
- Northeast Harbor: upstairs, walkable. Walk onto the foot of the stair (or tap it) and you're at its head; walk back onto the head to come down (bay3d.js goStair, INTERIORS `stairs`; the floor above is its own entry, key `neh-up`, `upper`). From the user's photographs 38-43 and their directions ("2nd floor, back"; "go up the stairs and it's on your right"; partway down the hall, its windows on the side away from the front door): the landing (tall window, bookcase), the hall past the opening (its railing; the teen floor's counter and stools), and the Garden Room: oak door with its paper sign, drop ceiling with slot lights, curtained windows along the back wall, three windows at the far end with a pine table before them, a plant on a stand, bookcases, a long pine table, the teal wingback, a side table with lamp and poinsettia, the trophy cabinet, the Louisa Vaughan Conrad plaque, a filing cabinet. The opening up from the stacks narrowed east to make room for the hall. Plan sketch for the user to mark: design/buildings/neh_plan.

## v1312 (2026-12-22)
- Rockland: no hallway (the user). The children's room now opens straight off the main hall through a wide opening in its south wall, as the 2011 photograph taken in that room shows it (the desk, the glass roof and the granite wall seen through the opening). Its French doors are in its east wall, onto a small fenced garden between it and the old building; a window in the hall's south wall looks onto the garden too. The elevator stays on the west wall, right of the front doors; the north wall has its two windows back.

## v1311 — Rockland: the elevator, the hallway and the children's room where the user remembers them
- The user marked our picture: the elevator is on the main hall's west wall, to the right of the front doors as you face them, and further right a hallway leads off.
  - The elevator moved there from the granite wall.
  - The hallway runs north out of the hall's north-west corner (the window there gave way to it). The children's room is at its end. The user wasn't sure of that room's purpose.
- The children's room is built from the 2011 blog's photograph taken inside it: a tiled drop ceiling with recessed light panels, cream walls, glass French doors with a transom onto the fenced children's garden (an iron railing of circles), shelves round the walls, a round table and oak chairs, a book cart, a tall plant, a framed poster.
- The old guess at a children's room on the hall's south side is gone, along with the alphabet rug no photograph showed. The display rack moved to the south wall.
- Walkable: the main hall's entry has an area() covering the hall, hallway and room. Tested both by the path search and by walking with the arrow keys.
- design/tools/annotate.html: a page for the user to mark up our pictures (pins with notes, circles, arrows, drawing), saving the marked picture and a notes file to Downloads.

## v1310 — Northeast Harbor's long hall; room to move about inside
- Northeast Harbor (the user; their photographs 45-48): the long hall south from the lobby, to your left as you face the front desk, through a new opening in the lobby's end wall. It has white walls over oak wainscot, square-patterned carpet and strip lights hung on rods.
  - West wall: the Joy Road Society's green donor board, a deacon's bench, a gilt-framed painting, the restrooms.
  - East wall: a slanted display case, coat hooks, the program room's oak door stood open on its bright rug, and the painted map of Mount Desert Island near the end. The island is traced from the chart's own coastline (MDI_OUTLINE).
  - An alcove at the end: an oak cabinet, plants, a little framed map, the exit sign.
  - It's part of the main room's walkable area: you can walk from the fireplace to the end of the hall.
- Moving about inside is easier (the user: "it's too hard to move around inside"):
  - Every library: the clearance kept round furniture drops from 0.4 m to 0.28 m (bay3d.js BODY).
  - Rockland: the east desk is smaller, with a way past on either side. The main-hall desk stands a little further from the granite wall, and the computer tables moved north, so you can walk round behind it to the arch. Tested both ways through the arch.
  - Northeast Harbor's reading room: the potted plant moved into the corner, and the long table's block is the table itself, so there's a way from the fireplace to the stacks.
- Test hooks: __bay3d.pathTest, freeTest, goInsideLib.

## v1309 — Rockland's two desks from photographs; where each library starts you
- Rockland, from the 2011 Library Space Traveler blog tour and the City of Rockland's library gallery (refs kept locally in design/buildings/work/rockland_desk_refs, not committed):
  - The east desk in the vaulted hall is one horseshoe of raised cherry panels in two tiers under a pale green counter, with a tall unit of open shelves across its back (binders on them) and the staff opening at its north-west corner. It replaces the split ring.
  - The main hall's desk is an oval of horizontal mahogany planks under a granite counter, books stood along its front, a brass plate and book drop, a straight back counter facing the arch. It now stands 3 m in front of the granite wall, not by the west doors, on a disc of pale stone with a dark band, green carpet round it.
  - The main hall is shortened from 19 m to 7.5 m (west doors at x −13). The west doors are glass now: you see out to the parking lot. A half-round window over them.
  - On the granite wall: a cherry-cased doorway north of the arch, an elevator south of it (the user). South of the desk, through a wide opening by the granite wall, the children's room (the user; the blog's photo taken from it): picture-book shelves, the alphabet rug, a round table and small chairs, an armchair.
- Go inside now starts you where the user asked (new optional `start` on a room, building record `in.start` or set in landmarks3d.js): North Haven in the big room, Bass Harbor in the 1922 fireplace room, Northeast Harbor in the reading room facing its fireplace, Camden at the east window over the harbour.
- Northeast Harbor: the two figures at the front desk are gone (the user: they looked like dolls).

## v1308 — Rockland Public Library rebuilt from the blueprint
- Built from the main-floor blueprint drawn with the user (design/buildings/rockland_blueprint) and their photographs of 2026-12-19.
- The "waterfall" is gone. It was a pit in NOAA's lidar ground in the garden court north of the library, down to 3 m below sea level. The ground shader drew it as water with boulders round its rim. terrain3d.js now fills listed pits (PITS) in the 3 m ground as it's read.
- The fireplace room is about 9 m deep, its full 11 m width. It has a tall middle bay with its half-round windows high up, lower side aisles with their own ceilings and pendants, and a second long table. The vaulted hall and the front door moved 2.3 m south. The front door, the hall, the west arch, the atrium's desk and its doors are now on one line.
- The east desk is a ring in the hall, in line with the iron gateways, split north and south by the way between them (photograph 12). Inside it are monitors and the librarian's chair.
- The stacks have a long barrel vault down the middle and lower aisles each side. A gilt eagle with flags is over the apse arch (photograph 12).
- New: the 2001 main hall, walked into through the old building's arched back door or from the plaza by its own glass doors. It has the granite back wall with the fanlight door and the "Love your Library" banner, a glazed roof against the granite, and terrazzo with dark bands. The big ring desk has a granite counter; the librarian stands inside it. There are windows on the courts, bookcases, and tables (interior3d.js buildRocklandAtrium).
- Not known, so walled off: what's in the 2001 wing's north and south arms.

## v1307 — Northeast Harbor Library: the desk's two, sculpted
- The user asked for the user and Inspector Clouseau to look "a couple of orders of magnitude more lifelike", sculpted rather than photo-based. A new module, portrait3d.js, builds them.
- Each head is a fine mesh shaped into a face: eye sockets, brow, cheekbones, a nose with its bridge, tip and wings, lips, a chin, and for the user jowls, heavy lids and the folds of age. The skin is coloured by vertex.
- Faces have eyes with whites, irises, pupils and a glint, upper and lower lids, ears, and eyebrows and hair made of thousands of tapered clumps.
- Hands have jointed fingers and a thumb, lying on the counter. Clothes have woven textures: a knit sweater with ribbed neck and cuffs over a navy print shirt for the user; a gabardine double-breasted trench with lapels, epaulets, a white shirt and a dark tie for Clouseau, plus a snap-brim felt trilby and a pencil moustache.
- A warm light from the soffit falls on their faces.
- Cato is gone from the rafters (the user's request).

## v1306 — Northeast Harbor Library: real people at the front desk
- The two figures behind the counter (the user: "two disembodied heads") are now the stations' rounded people (platform3d.js personParts). They have necks, shoulders, elbows, a face with eyes, a nose and ears, and their hands rest on the counter.
- One is made to look like the user, from the user's own photo: short grey-white hair, tousled and fuller on top; heavy black rectangular glasses on a black cord; clean-shaven; an oatmeal crewneck sweater over a dark navy collared shirt.
- The other is Inspector Clouseau, as the user asked: a belted tan trench coat, a dark trilby, a thin moustache, dark hair, a white collar.
- personParts gained options, all off by default, so the subway and train platforms don't change: chosen colours, plain (no coat, hood, scarf, hat or bag), glasses (round or rectangular), a glasses cord, a shirt collar under a sweater, tousled hair, a trench coat, a trilby, a moustache, and a hands-on-the-counter pose.
- The desk's screen moved to between the two of them, so it no longer hides a face.
- Cato, Clouseau's manservant, is hidden in the rafters (the user's request): he hangs by his hands from the coffered ceiling's cross beam over the reading room, dressed all in black, ready to drop.
- personParts now lives in its own module, people3d.js, so the boaters' Bird's-eye can use it without loading the stations' layer (test_birdseye_static). It also gained a hanging pose and a trouser-colour option.

## v1305 — Northeast Harbor Library: the front desk is a standing counter
- The user says it's a standing desk: the staff stand behind the counter, and the public walks up to the other side. The counter top is raised from 0.74 m to 1.04 m, and the two staff now stand behind it (their chairs are gone). Everything on the counter rides up with it.

## v1304 — Northeast Harbor Library: the front desk, rebuilt from photographs
- Three photos of the desk turned up in the library's own newsletters (Fall 2013, Winter 2014, Summer 2019). Copies are in design/buildings/neh_desk_refs/.
- The desk is sit-down height: oak in front, a speckled brown laminate top with an oak nosing, still bowed toward the front door. The two staff now sit in navy office chairs.
- On the desk: a screen, a laptop with a green sticker, the bell, the Fine Free Conscience Jar, a date stamp, the phone, a cup of pens, the Upcoming Programs binder and a peace lily.
- Behind it: oak wainscot with a cap rail, and the two dark plaques with gold letters (Orton P. Jackson, Jr.; Robert R. Pyle). There's an oak-cased door, standing open, into a small office, a woollen picture of a ship, and two book carts (oak and grey steel).
- Over the desk: a lowered soffit with can lights, and the clock on its front. The old notice board and the pendant light over the desk are gone.
- Not in the photos, so guessed: the office's inside, and which end of the wall the door is at.

## v1303 — Somesville Library: the front end as the user's photo 8 shows it
- The satellite view confirms the model's orientation: Main Street is to the northwest, the Mill Pond to the southwest and the dam to the southeast. So photo 8 looks down the main room to the front.
- No children's room in the front corner (that was a guess; photo 8 shows the end open). Its walls and furnishings are gone.
- The front wall now has two pairs of windows, inside and out, with the wall clock between them and low white shelves under them. The front desk stands in the east corner (white, grey top, printer, screen, the librarian), with an air conditioner high on the wall. The pale blue wing chair is by the side cases.
- No window shades, as in the photos.

## v1302 — Somesville Library inside, first pass from the user's photographs
- Fixed the user's "craziness": the front doorway was an empty hole inside, showing the dark ground through it. It now has a shut white door with nine lights and a brass knob.
- From the user's photos 1–17: the walls and ceiling are white-painted level boards, not cream vertical beadboard. The fir floor is a deeper, calmer red-brown. A globe sits on the corner case and books stand along the tops, replacing the trophies. Overhead are a pale round medallion with the three-globe schoolhouse light, and track lights. The meeting room's carpet is charcoal.

## v1301 — Double-click a library's name to go in; Northeast Harbor's front desk against its wall
- Bird's-eye: double-click (or double-tap) a library's name on the map to go straight inside it (bay3d.js landmark labels; how_do_i.js updated).
- Northeast Harbor Library (the user: "the front desk is in front of a wall"): a cream wall now stands behind the long front desk, up to the floor above, with a clock and a notice board. The two staff are between the desk and the wall. The opening up to the teen floor is shorter, and the dark writing table moved clear of the wall.

## v1300 — Northeast Harbor reading room: the seating faces the fire
- Corrected from the user's pictures 24 and 25 (v1299 had it backwards): the leather sectional, its return, the armchair and the caramel loveseat now all face the fireplace, with the low brochure table between the couch and the hearth.
- From picture 44: the stair's oak handrail now sweeps round at the top onto the landing.

## v1299 — Northeast Harbor Library, outside, and the reading room's seating
- **Outside, from the user's photographs:** the walls are in lighter, evenly silvered shingles with fine courses (new terrain3d shingle type b.sh 3). Over the porch is a bowed bay of five white-cased windows under its own curved roof; it replaces the square bay of four. Windows are now drawn outside where the photos and the rooms put them: tall ones round the reading room's round end, twin windows with transoms along the one-storey front range, and the upper storey's windows. White friezes and corner boards were added.
- **The reading room's seating, fixed (the user: the couch and chairs don't face the fireplace):** the dark leather sectional now forms its own group round a coffee table, its back to the hearth and open toward the round end, with the armchair across from it. The caramel loveseat stands before the magazines. Only the brochure table is at the fire. The fig moved to the north window.
- **The stacks, as the user describes them:** walking in the front door, you see the long front desk straight ahead, bowed a little toward you, with two people behind it. The stair to the teen floor now starts along the wall behind the fireplace and climbs west; before, it ran up the north wall.

## v1298 — Northeast Harbor Library, inside, from the user's own photographs
- Rebuilt from the user's 49 photographs (2026-12-19). They settle where the window bay is: the Rosengarten Reading Room is the round east end itself, not a room beside it.
- **The Rosengarten Reading Room:** sage walls and a coffered pine ceiling, with a three-bowl light in the middle. On the back wall is the fireplace: a black surround, a pine chimney breast up to the beams, and the painted bird's-eye map of the island over the carved mantel. To its right, the magazine shelves turn the corner under Carroll Tyson's birds. To its left are the glazed doorway with its transom, the newspaper stand and the tall clock in the corner. Round the curve are tall sash windows over a window seat of old books, with a Tyson plate between each two; the north side has its shades half down. Also there: the cognac leather sectional, end tables with blue-and-white jar lamps, the low table before the fire, the long oak table and chairs, the rockers by the mosaic table, the fig and the little Christmas tree.
- **The stacks:** oak cases, white posts on oak bases, the chess table by the windows, the curved front desk and the yellow chairs. The stair goes up to the teen floor, whose railing runs round an opening under the YOUNG ADULT banner.
- New buildNEH (interior3d.js); the Tyson painters moved to module scope. The room floor was raised 0.2 m (the lidar ground came through it). The library's other lidar blocks are hidden while you're inside (b.wb), since its upper roof block showed through the opening.

## v1297 — Bass Harbor Memorial Library, Bernard, outside and in
- Built from the library's 2009 National Register nomination and Traveler Tina's 2023 photographs.
- **Outside:** the 1922 block in red brick with a hip roof of weathered shingles, a white boxed cornice and the chimney on the north wall. On Bernard Road is the portico: an open gable on Doric columns set on low brick walls. Under it is the door in its stucco surround, with the painted name over it and the fanlight and keystone above. Either side is a three-part window. Hydrangeas grow in granite-curbed beds, and the flagpole stands off the north-east corner. The 1991 addition is behind. The white children's wing, with the round window in its gable, is to the south, joined by an entry with a glass door, the book return beside it and a walk up to it.
- **The 1922 reading room:** walls and a barrel vault in walnut-dark boards, with shelves on every wall. The brick fireplace sits between two twelve-light windows, its mantel their sill, with a sea painting over it. There's the red oriental carpet; by the fire, the settee, a red armchair and two tan tub chairs; and the revolving case. To the south are the oak desks with Windsor chairs. Eight bowl lights hang from the vault. Inside the front door is the board-lined vestibule with its French door.
- **The addition's front room:** cream walls, a pine ceiling, pine shelves, the card catalogue under the casements, the black loveseat and the television.
- **The children's wing:** the gable ceiling and the round window's coloured glass, the band of windows high on the south, rolling double-sided shelves, the braided rug, the floor chair, the bean bag and the star.
- Bernard's buildings were added (OSM and the 2021 lidar). The library is hand-fitted (overrides.json); the children's wing isn't in OSM yet. It's in the Go inside menu and Search.
- New plain-brick wall type (b.bp) in terrain3d for a landmark that draws its own windows. Fix: Somesville's ridge sign posts were back.

## v1296 — Somesville Library, outside and in
- Built from Traveler Tina's 2023 photographs and the Somesville Library Association's. The 1896 library sits by the Millpond off Main Street.
- **Outside:** white clapboard under a dark hip roof, with a LIBRARY board on the ridge. At the front are the door under its own small LIBRARY sign, two windows, and a porch and ramp behind white rails. Down the west side are the windows over scalloped shingles and the meeting room's side door with its steps. A granite underpinning shows where the ground falls to the Millpond.
- **The main room:** cream beadboard walls and ceiling, a fir floor with grey runners, and white bookcases with the trophies along their tops. A picture hangs over the way through. There's a freestanding case, a slanted rack of new books, the round white table, and yellow shades.
- **The meeting room (Millpond end):** blue carpet, pine shelves in the corner by the side door, two leather recliners, the long study table and chairs, a globe on a desk, the dictionary on its stand, and windows on the water.
- **The children's room (front corner):** pale yellow walls, blue trim, low blue shelves of toys under the windows, the wing chair in its sailboat print with the alphabet caterpillar, little painted chairs, the round green rug, and white cubbies of picture books face out.
- Somesville's buildings were added (OSM and the 2021 lidar). The library is hand-fitted (overrides.json), since the lidar's heights there are the trees over it and its ground ring took in the pond. It's in the Go inside menu and Search.
- Fix: the windows in Southwest Harbor's young adults' corner now respond to a tap.

## v1295 — Southwest Harbor library: the children's room, and open doorways
- The children's room, where the corridor meets the wing (in the wing's cross gable), from the 2016 photo spheres. It has a dropped tile ceiling with round lights, cherry bookcases with blue backs (two low ranges back to back in the middle), a yellow "Juvenile Audio Books" sign, and a high blue table with stools. To the south is the young adults' corner, with beanbags and a round table under three windows.
- The rooms now open onto one another: reading room → corridor → children's room → front desk hall. The painted views in the doorways are gone. All the building's rooms show while you're in any of them, so you can see from the reading room down the corridor to the wing's glass doors. Walking through a doorway is now a single step instead of a fade. The reading room's west wall is cut open, and the hall's east wall has a real opening.
- The hall's floor is raised to the reading room's level. The flat-roofed block south of the cross gable, where the young adults' corner reaches, is drawn as the library's own (`wb`).

## v1294 — Southwest Harbor library: the corridor and its stacks
- The corridor between the 1895 reading room and the 2001 wing is now a room of its own instead of a jump. It's built from the 2016 photo spheres: cream walls, a pale mint ceiling with vents, frosted half-round lamps with brass bands, framed old photographs of the village, and maroon posts where it leaves the reading room.
- Off either side, through gable-headed openings, are the stacks: cherry ranges stood across the corridor, an aisle behind each opening and a cross aisle at the back, under white ceilings with round lights.
- Walk west out of the reading room into the corridor, and west again into the front desk hall; the same way back. 🚪 Go out from the corridor uses the reading room's front door.
- The shingled block the corridor sits in is drawn as the library's own (`wb`), so it's out of the way while you're inside. When two rooms share a block, it stays hidden in either one.

## v1293 — Southwest Harbor library: the wing's front desk, inside
- The 2001 wing's ground floor, from the photo-sphere tour (2016, Google Maps) that walks from the reading room down the corridor to the front: the hall from the glass entrance doors back to the corridor; the front desk behind white columns on square plinths (a white beadboard counter, cherry top, RETURN BOOKS HERE, the staff desk, the copier, the cherry cabinet with the coffee things); the stair up behind it under a long stained-glass band of fish and sea creatures, NON FICTION UPSTAIRS; the long window seat with red-flowered cushions under white blinds and a red valance, cherry bookcases either end, a painting of chairs on red; public computers and a harbour painting at the east end; a blue oval table; a dropped tile ceiling with round lights; EXIT signs.
- Three ways in: walk in at the wing's glass doors on Village Green Way; walk out through the way in the reading room's west wall (or tap it), and you're at the hall's east end (and back the same way); or pick "Southwest Harbor Public Library: the front desk" in Go inside / 🏛 Inside….
- The wing's two lidar blocks are drawn as the library's own (`wb`), so they're out of the way while you're in the hall.
- The table by the reading room's glass case moved a little south and lost its end chair, to keep the way through clear.

## v1292 — Southwest Harbor library's reading room from the 2016 photo spheres
- From two 360° photographs taken in the room (2016, on Google Maps): the skylight at the peak with a ceiling fan under it and a wire-and-string sculpture hung below; a brass four-bowl light either side of it (was one in the middle); the model carrack with red crosses on its sails hung high by the door; the tall magazine wall north of the way through to the wing, a tall bookcase south of it; schooner models on the north bookcases; the big dictionary on its stand by the door; the door's glazed sidelight and the EXIT sign over it; the lights over the cornice brighter.
- Where the spheres and the library's 2023 photographs differ (the sofa, the brick, the picture over the fire, the things north of the door), the 2023 ones are kept.

## v1291 — Go inside a building, by town
- The Bird's-eye panel's "Go inside a building" list (was "Libraries you can go inside") is grouped by town, and a tap puts you straight inside, by the door, instead of outside it.
- At street level, 🏛 Inside… opens the same list with the nearest town first: one tap and you're inside that building, from anywhere.

## v1290 — Southwest Harbor library's wing: its west side, the entrance, from Street View
- The wing's west side, facing Village Green Way, as Street View shows it (2018): upstairs, two pairs of windows; a low pair under the white band; the entrance with double doors and sidelights on a granite base between two pairs of white columns, "SOUTHWEST HARBOR PUBLIC LIBRARY" on the band over it; over that a cross gable with an arched three-part window; north of the entrance a porch set in under the upper floor behind a white rail.
- Fixed: v1289's porch at the south-west corner was these entrance columns misread; it's gone. The generic texture windows are off this wing (`nwa`).
- Fixed: the little free library's glass (v1288) was opaque; it's see-through now.

## v1289 — Southwest Harbor library's wing: its arched window and porch
- The 2001 wing's south gable end over the parking lot, as Street View shows it: white trim up the gambrel and at the corners; at the second floor an arched many-paned window between two narrow ones; a white band at the first floor with a bay of three tall windows between white posts under it; the brick chimney near this end of the ridge.
- Round the corner on the west side, the porch: a deck on white columns with a rail, steps, a low roof back to the wall, and its door.
- The wing's walls a shade darker, nearer the photographs' grey, so the white trim shows. Its ends no longer carry the generic texture windows (`nwe`).
- For tests: `__bay3d.standAt(lon, lat, bearing)` puts the street-level walker anywhere.

## v1288 — Southwest Harbor library's outside from current photographs
- Asked whether the outside had had a real effort: only the 1895 building had, from 1890s photographs. Now checked against the Google Maps photographs (2019-24) and Street View from Main Street and Village Green Way (2018, 2023).
- The 2001 wing: Shingle Style, light grey cedar shingles all over with white-cased windows, and gambrel roofs. The town buildings can now have gambrel roofs (`gb`) and shingled walls with their own windows (`sh: 2`).
- The 1895 building: silver-grey shingles, a light grey roof, the pediment's shingles no longer hidden, white risers under grey treads.
- Its grounds: the granite walk, the two tall carved stone figures right of the steps, the little free library by the walk, and a low fieldstone wall under white-flowering ground cover.

## v1287 — Northeast Harbor's periodical reading room from the user's photograph
- Pale mint walls; boxed pine beams with crowns; flush round ceiling lights in place of pendants; the ceiling raised to the photographed height.
- Sloping pine magazine shelves either side of the chimney breast, with Carroll Tyson's bird plates above in walnut frames, in the photograph's order: the snowy owl, the hawk on its snag, the great blue heron. Each is painted on a canvas from the plate's bird, pose and setting.
- The chimneypiece: vertical pine boards, the big bird's-eye painting of Mount Desert Island, a carved panel of Chaucer's pilgrims and a black goose on the mantel, a slate surround around a herringbone firebox with gas logs, andirons and a fender; a dark coffee table of newspapers in front.

## v1286 — Northeast Harbor Library, recognizable outside and cozier in
- Outside, from the 2021 lidar and the photographs: light grey cedar-shingle masses with grey hip roofs (two storeys, peaks ~12 m), a one-storey front range, and the reading room's half-round bay under a low roof at the east end. Replaces OSM's single flat slab.
- The entrance as photographed: a gabled porch with a broad white arch, red double doors with sidelights, granite steps with black rails, lamp posts, a brick walk, the library's sign, and the four-window hip-roofed bay over the porch.
- Inside in two rooms: a lobby by the porch (chartreuse armchairs and a grey sofa round a low table, lamps, a painted shore screen, ship pictures) and, through a pine-cased opening, a smaller reading room: the bird prints round the bay, the leather sofa, the pine chimneypiece and fire, pine ceiling beams, warm lamplight, pendant lights, a magazine rack.

## v1285: the Renascence book taken out of the Camden library

- Asked: "take the Renascence book out of Camden". The Reading Room no longer has the glowing book, so there is no step-into-the-poem sequence. Its How-do-I entry is removed too. The reader code in bay3d.js is left in place, unused.

## v1284: Northeast Harbor library's reading room from photographs

- Asked: "search for Northeast Harbor reading room photos". The source is travelertina.blog, "The Libraries of Mount Desert Island" (2023): photos of the reading room, the fireplace, the lobby and the Maine Studies room. The room had been built (v1274) from written descriptions only.
- **The curved window wall:** separate sash windows cased in honey pine (it was one band of glass), with bird prints in black frames two high between them and low pine shelves under them.
- **The seating:** a brown leather sectional with its back to the windows, leather armchairs facing each other, a dark coffee table, ginger-jar lamps, striped and green pillows, and two big potted plants.
- **The fireplace:** a pine chimneypiece boxed up to the ceiling, a black surround with a glass-fronted fire, a carved frieze under the shelf, two decoys on it, and a painted map of Mount Desert Island over the mantel. It was a brick breast.
- **Room finishes:** sage walls, beige carpet (it was oak boards), honey-pine bookcases and tables.

## v1283: Rockland library from its Google Maps photographs; Northeast Harbor and North Haven checked

- Viewed in the user's Chrome: Rockland's 39 Google Maps photographs (2023–25). The fireplace room already matched the user's photographs, and those details are kept.
- **Walls:** blue throughout; the hall and the stacks had been cream. The photographs that showed cream are older, from before the rooms were repainted.
- **The hall's barrel vault:** white, with **a coffered arch across each end**. Each arch has two rows of square coffers with a rosette in each.
- **A full-length portrait** in a gilt frame hangs on the reading room's side of the hall wall, west of the iron gateway (its sitter is not identified).
- **The stacks' carpet** is slate blue (it was green).
- **Northeast Harbor:** its Google Maps photographs show only the art gallery, not the reading room, so nothing changed.
- **North Haven:** it has no Google Maps photographs, so nothing changed.

## v1282: Camden library's Reading Room from its Google Maps photographs and the library's own floor map

- Asked: "do the same with Google Maps photos for the other libraries". Viewed in the user's Chrome: 181 Google Maps photographs (2018–2026), including the library's "3rd Floor Reading Room" map on its stand.
- **The ceiling is a barrel vault** (not flat), lit from along the cornice. **Two brass chandeliers** hang from it. The vault was kept under the outside cornice, so the walls are a little lower than before.
- **The harbour (south) end:** a round-arched window between two tall ones, over the window seat, with ship models on the cases either side.
- **The north end:** a white fireplace with black slips, a clock on the shelf and a ship painting over it, with a window either side (the end walls had three windows each).
- **The Main Street doorway** is in a white pavilion: pilasters and a pediment. **Across from it is the stair alcove** behind two columns, with the elevator.
- **The bookcases are white and low,** with ship paintings over them.
- **The furniture, where the map puts it:**
  - two armchair groups on red oriental rugs;
  - round tables with Windsor chairs (Newspapers, Biography);
  - the long computer table (Special Collections);
  - the L-shaped reference desk by the alcove.
  - These replace the two long tables with green lamps, which were a guess. The Renascence book now lies on the round table by the Main Street windows.

## v1281: Southwest Harbor library from its Google Maps photographs (a 360° panorama of the reading room)

- Asked: "Can you view the photos at this url?" (the library's Google Maps photographs). Viewed in the user's Chrome:
  - **a 2016 360° panorama of the reading room** (Wayne Sturm), which shows all four walls;
  - **a 2022 photograph of the front** (Joy Liu);
  - a photograph of the pair of windows over the low cases (Wendy Powers, about 2018).
- **The porch is closed in, not open on columns.** It has white boarded walls with a window in each side, and a glazed white door in its front between two tall narrow windows. Round columns stand at its front corners. There is a small deck before the door, then the steps. The "PUBLIC LIBRARY" sign is white with dark letters (it was drawn yellow).
- **The walls:** the cypress is beaded boards stood on end up to the window heads (~2.15 m), and level boards above, with a moulding between.
- **The north wall has a pair of high windows**, east of its middle. The windows north of the porch in the east wall are set higher and shorter, as the 2022 photograph shows.
- **A brass light hangs from the peak**, with four milk-glass bowls and one under them.
- **The west wall, south to north:**
  - a bookcase;
  - the "Endowing The Future Of The Library" board (a gold field, a great carved leaf down its middle, the donors' oval plaques), drawn larger;
  - a bookcase;
  - the wide opening (1.6 m) to the newer rooms;
  - the shelves.
- The panorama's furniture (a floral Mission sofa, two long tables) is from 2016. The 2023 and 2025 photographs win where they differ, so the black sofa stays.

## v1280: The Southwest Harbor reading room's fireplace wall, from more photographs

- Asked: "please scour the internet for photos of the interior of the Southwest Harbor library". Found and used:
  - **Traveler Tina, "The Libraries of Mount Desert Island" (December 2023):** a photograph straight at the reading room's fireplace wall, and others of the stacks, the children's room, the stained glass and a schooner model over the biographies;
  - **the library's history page:** a 1940s photograph ("Book Week") of the same wall;
  - its 2015 and 2022 annual reports and the Bar Harbor Story's 130th-anniversary article (no more of the reading room).
- **They settle v1279's open question.** The 2023 photograph, the 1940s one and the 2025 program photograph agree. The front door is at the south end of the east (Main Street) wall. The chimney breast is in the middle of the south wall, with a pair of high windows east of it and one west.
- **The fireplace wall, rebuilt to the 2023 photograph's proportions:**
  - painted brick, wide below and curving in to a stack that runs up into the boarded ceiling;
  - an arched fireplace, an oak shelf with a panelled band over it and the clock in the middle;
  - the framed schooner (as in 2025) on the brick, and the wall cooling unit;
  - the high windows over low oak cases (1.2 m), and a glass case under the west window.
- **The room's furniture:** a black sofa facing the fire, the Mission rockers behind it, a table with slat-back chairs by the glass case, and the grey book return inside the front door. The bronze bust and the hooked rug of roosters (it is a rug, not a painting) are now over the cases north of the door, as the 2025 photograph shows. The grey armchair is gone.
- Still read off by eye: sizes, the north and west walls' layout, and the furniture's places.
- Blocked to plain downloads, so not seen: the library's digital archive (swhplibrary.net / swhpl.digitalarchive.us: "Interior Views", 1941 and 1990 photographs), Maine Memory Network, Yelp and Tripadvisor.

## v1279: Walk into the Southwest Harbor Public Library

- Asked: "go on with Southwest Harbor Library", the last of the four libraries. Built from photographs, not guessed:
  - the library's own site (swhplibrary.org: its history page, the 1898 photograph, the 2020 snow picture of the front);
  - its annual reports for 2023, 2024 and 2025 (photographs of programs held in the reading room, and the 1896 photograph);
  - the 2021 lidar (ME_MidCoast_1_2021) for the building's shape.
- **Finding it.** OSM drew the whole library as one 9 m flat slab. The lidar shows its parts, now drawn separately:
  - the 1895 hip-roofed room at the Main Street end (eaves ~4 m, peak ~7.85 m, a short ridge), with its chimney rising through the south slope;
  - a lower gabled link west of it (eaves 4.2, ridge 6.0);
  - the 2001 wing's gables (eaves 6.7, ridge 9.8) with a flat entry block.
  These sit in the lidar's frame, turned 8.455° north of east. The pieces are in overrides.json; the link and wing draw no made-up chimneys (`nch`).
- **Outside, from the 1896 and 2020 photographs.** Weathered cedar shingles (a new wall type, `sh`) with white trim and corner boards, under a dark hip roof. A brick chimney rises on the south. The white gabled portico stands south of centre on round columns, with "PUBLIC LIBRARY" on its pediment, a glazed white door with sidelights, and wooden steps with white rails. The pair of six-over-six windows is to its right.
- **The reading room**, "the area under the cypress-paneled hip roof" (the library's history):
  - walls of narrow cypress boards laid level, and the boarded hip ceiling rising to its peak;
  - a cornice round the walls, lit from on top;
  - in the south wall, a brick chimney breast with an arched fireplace, a panelled oak mantel and the clock on it, and a hooked rug of a schooner hung on the brick;
  - low oak bookcases, a bronze bust and a painting of roosters over them;
  - maroon shades in the windows;
  - Mission rockers and a grey armchair by the fire, and a long oak table with captain's chairs;
  - in the west wall, the way through to the newer rooms (white stacks beyond), with the tall carved board of ovals beside it.
- Still read off by eye: sizes, and where the furniture stands. Where the windows and doors are comes from the outside photographs and the lidar. One program photograph seems to show a doorway and a pair of windows in a different order beside the chimney, so the north and west walls are the least certain.

## v1278: Walk into the North Haven Library

- Asked: "go on with North Haven Library". Its interior is built from photographs, not guessed:
  - the library's own photos (northhavenlibrary.org, home and gallery pages);
  - the user's photo of the reading room's west end (July 2026).
- **Finding it.** The building is OSM's unnamed outline at 33 Main Street, on the corner of Mullins Lane: 19.5 × 10.3 m, gabled, with lidar heights. It is now named, labelled, in the "Libraries you can go inside" list and in Search. The front faces south onto Main Street.
- **Outside, from the library's photo of its front.** White clapboard (a new plain wall type, `cb`, with no made-up windows and no chimneys). The real 9-over-12 sash windows are in place, including the triple window with its fixed middle sash. The entrance is a small pilastered porch with a glazed door, sidelights and a transom, granite steps and black rails. The west gable has a half-round window.
- **The reading room.**
  - It is open to the roof, with sage-green queen-post trusses (posts, a straining beam, a king post, diagonals), white walls, white built-in bookcases all round and a pine floor.
  - Milk-glass cone pendants hang on long rods.
  - The west end has glazed double doors to the lawn under a plaster arch, the half-round window high in the gable, and a ship model on each run of cases.
  - The furniture:
    - a blue oriental rug with a round dark table and two slat-back chairs;
    - the tan wing chair, Windsor chairs and a slanted magazine rack;
    - the black tufted Chesterfield under the triple window, a tall standing desk;
    - a slant-top desk with the big dictionary open on it, and a book cart.
- **The east end.** A cross wall of bookcases has a doorway into the small room by the front door. That room has a flat ceiling, shelves round its one window, and the library's plaque, with its words as written on it (1939, Cora A. Spaulding's bequest).
- **The data.** `design/buildings/build_buildings.py` can now match an override to an OSM way that has no name, by place (`match_at`). The library's record is in overrides.json.
- Still read off the photographs by eye: sizes and positions; the east room's layout and the plaque's place; the north wall's windows (only one seen).

## v1277: The Rockland library's fireplace room and hall, from the user's own photographs

- Asked: the chairs in the fireplace room "are placed in strange ways. Several should be oriented towards the fireplace"; "make the painting over the fireplace be an image of what is actually there"; "you overdid the iron work. Seems like a jail"; "there is an information desk when you first walk in the door". The user sent two photographs, one of the fireplace room today and one from the information desk looking back across the hall.
  - **The fireplace room now matches the user's photograph.** The walls are pale blue with white trim, and a half-round window sits over each tall window. A white chimney breast rises over the mahogany chimneypiece, whose fluted pilasters have Ionic capitals. Its furniture:
    - two flowered armchairs either side of the hearth, a low table between them, and an oxblood leather sofa facing the fire;
    - grey armchairs before the windows, with floor lamps;
    - the long table with Mission chairs;
    - a wooden settee with a striped cushion, and a side table;
    - a pale runner rug before the hearth.
  - **The painting over the fire** is now the one that hangs there: a bay at sunset, a dark headland, schooners, and spruce on the near shore.
  - **The busts** are Lincoln (left) and Longfellow (right).
  - **The ironwork** is now just an iron gateway (posts and an arch of scrollwork) in each opening. The full-width grilles and their stone dado are gone.
  - **The hall** now has walls to either side, each with one wide opening into its room. It has a barrel vault, a red marble wainscot, a stone floor, portraits in gilt frames, a ship print, a framed document and a clock.
  - **The information desk** is a U of banded mahogany with a green counter, just inside the front door. You see the librarian's side as you come in. It has a hutch of binders, a computer and a chair.
  - **The west arch** has a fanlight and shows the 2001 wing beyond. You can't walk into the wing.
  - **Outside**, the north gable shows the two half-round windows.
- Still read off the photographs by eye: exact sizes and positions. The stacks and the apse are unchanged from v1276, and their wall colour is still the older cream.

## v1276: The Rockland library's real rooms, and finding the libraries

- Asked: "I can't even find the Rockland Public Library". The libraries you can go into are now easy to find:
  - The Bird's-eye panel has a "Libraries you can go inside" list (Camden, Northeast Harbor, Rockland). Pick one and you're stood at its front door at street level, facing it; then 🚪 Go in.
  - 🔍 Search and 📍 Walk to… know their names.
  - Each library has a floating name label, which sits over the reading room.
- Asked: "I find it unacceptable that you have to guess about the interior of the library. It's very beautiful". The 1903 rooms are now drawn from the City of Rockland's own photographs of the library (rocklandmaine.gov Photo Gallery, album 4). v1275's single room of guessed furniture is gone. The rooms are:
  - **The entrance hall.** Inside the door, the mahogany vestibule with its glass doors and sidelights stands under a great half-round fanlight. There's a dark wainscot, a curved mahogany desk and a ship in a gilt frame.
  - **The iron screens.** Ornate cast-iron screens with arched gateways and urn finials, on a dado of red stone, divide the hall from the rooms either side.
  - **The fireplace reading room, to the north.** Its features:
    - an oak floor
    - a carved mahogany chimneypiece: an iron fireplace, a mantel on brackets, and fluted pilasters framing a landscape in the overmantel
    - a half-round window above all that, and a tall dark-cased window either side
    - plaster busts on the corner bookcases
    - four green leather club chairs round a low table on an oriental rug
    - red armchairs by the windows, a long oak table with spindle-back chairs, a brown leather settee and a fern
    - white glass bowl pendants
  - **The stacks, to the south.** Oak ranges stand either side of a middle aisle on a green patterned carpet, with step stools. They run down to the apse's arch, which has a gilt cartouche at its crown.
- What's still read off the photographs by eye: the sizes and places, the paintings' subjects and the busts' sitters.
- The outside now matches the city's photograph of the front:
  - The big half-round fanlight sits over the "PUBLIC LIBRARY" lintel. Before, a small arched window overlapped the lettering.
  - The walls are rough granite ashlar (a new wall finish, `gr`), and the eaves are at the right height.
  - There's a slate gable roof with a half-cone over the apse, and a granite chimney at each end.
  - Its windows from outside stand where the rooms have them. They are hidden while you're inside, so they don't block the view out.
- Code:
  - interior3d.js: Rockland's own block of furniture. Its windows are cased in mahogany. halfRound() draws a fanlight.
  - landmarks3d.js: the Carnegie front's fanlight, the roof, the chimneys and the outside windows.
  - terrain3d.js: house type 3 (granite).
  - bay3d.js: the LIBRARIES list and goLibrary(). Landmark labels sit at `in.at`.

## v1275: Walk into the Rockland Public Library

- Next of the four libraries asked for. The Rockland Public Library (1903, Clough & Wardner of Boston, a Carnegie library) now has its front from the National Register nomination (1979). It faces east across its lawn to Union Street: a gabled granite projection holding the recessed double door, a pair of Doric columns in the recess, tall narrow windows either side, "PUBLIC LIBRARY" on the lintel, an arched window with a keystone in the gable, acroteria, and steps up to the main floor over its full basement. The 1903 block's south end is drawn as the nomination's seven-faced apse (OpenStreetMap had it square), and the walls and roof are granite and slate. 🚪 Go in, or walk up the steps.
- Inside, the 1903 block is one room. Windows are where the nomination puts them: three north of the entrance, five south of it, and two bays in the north end. The apse has a 6/6 window in each of its seven faces, with pilasters between. Under one of the two end chimneys the nomination mentions is a fireplace in the north wall. There's a delivery desk facing the door, four reading tables, a round table in the apse, and globe lights.
- No source describing the interior was found (the library's own site wasn't reachable), so the furniture, the floor and the colours are guesses. The 2000–01 wing to the west (Wikipedia: H-shaped, joined by a wide hyphen) isn't entered.
- interior3d.js: style 'rockland'; a bay can have `n` faces, a window of `win` width in each with a pilaster between, and its own `sill`/`head`. landmarks3d buildLibroom: `front: 'carnegie'`. build_buildings.py: an override can carry `near: [lon, lat]`, so one keyed by a common name ("Public Library") only replaces the building of that name near there.

## v1274: Walk into the Northeast Harbor Library

- Asked: "let's go do Rockland Library and after that, North Haven Library, and after that, Southwest Harbor Library, then Northeast Harbor Library. Actually, do Northeast Harbor first." At street level by the Northeast Harbor Library on Joy Road there's now a front door with a little gabled porch and a granite step. 🚪 Go in, or walk up to it, and you're in its reading room. Tap to walk about, as at Camden.
- What's sourced: the building is the 2007 one, on the site of the 1951 Cape Cod-style house (Hops and Skips' guide to the MDI libraries). From a 2016 visit (libraryvisitsproject.blogspot.com): a curved window wall that "embraces a couch and easy chairs", reference shelves under its windows, five computers round "a hexagonal table in the center of the space", and a room with a fireplace and newspapers hung on sticks. From the Bangor Daily News (2024): twenty paintings of birds of Mount Desert Island by Carroll Tyson in the reading room. The rounded east end of the building's OpenStreetMap footprint is the curved window wall: it's drawn as a glazed half-round bay you can walk into and look out of.
- Guessed: where the front door is (on the Joy Road side), the room's size and layout, putting the fireplace room and the computers in the same room, the oak floor, the colours, and the birds in the paintings, which are drawn here and are not Tyson's.
- How: the building's outside is still the town's own drawing of it (OpenStreetMap outline, lidar heights), but its meshes are now kept apart (terrain3d.js, `userData.ownBody`) so they can be hidden while you're inside and the windows look out on the village. interior3d.js takes a `style` ('camden' or 'neh') and a `bay` (a glazed half-round bay out of one wall, walkable). The record's room spec is in `overrides.json` so a buildings rebuild keeps it.

## v1273: Go inside a book: Millay's "Renascence" on Mount Battie

- Asked: "now let me go inside a book". On the first reading table in the Camden library's Reading Room lies one book you can open, marked with a soft glow: Edna St. Vincent Millay's *Renascence* (1912). Tap it and you walk to the chair beside it, and the book opens on screen: a title page and the whole poem, 214 lines, in pages (‹ Page ›, or the arrow keys; Esc closes). The text is Project Gutenberg's eBook #109, *Renascence and Other Poems*, which is public domain. It is in www/data/renascence.json.
- ✦ Step into the poem: the page fades and you're standing on Mount Battie's summit by the tower, where the poem's opening view is (a plaque there carries its first lines). The lines come up one couplet at a time. You face the three long mountains (Ragged and Bald to the west, then the wood), turn the other way to the islands in the bay, and turn right round the horizon to where you started. Arrow keys or a drag take over at any time. After that you can walk about up there; 📖 Back to the book puts you back at the table with the book open where you left it.
- The summit's ledge is clear of trees for 45 m round the tower, as it is in life, so the view out isn't through a wood.

## v1272: Walk around the Reading Room and look out its windows

- Asked: "I want to be able to move around the main reading room, and also look out the windows". The windows were solid panels; now they are openings in the wall, with a deep plaster reveal, the sash's muntins and almost-clear glass. While you're inside, the outside glass and frames are hidden so you see Camden through them: Main Street and the church steeple one way, Mount Battie, the amphitheatre and the harbour side the others. Three windows that the harbour-side wing is built against are bookcases inside instead of looking into its brick.
- Tap or click inside to walk there. A path is found round the tables and chairs. Tap a window and you walk to stand before it, looking straight out. Arrow keys still work and take over from a tap. You can get closer to the furniture than before.
- Tests: `__bay3d.standInside(x, z, lookX, lookZ)` stands you in the room (its own frame) for screenshots.

## v1271: The Camden library's Reading Room as it is today

- Asked: "Can't we do today's version of the library?" The room behind the Main Street door is now the library's Reading Room as it is today: the 1928 building is the library's third floor, and most of the books are in the 1996 Centennial Wing below it. From the library's own page: "tables and window seats for quiet reading, and computers for research and reference ... periodicals and newspapers". From Yankee's 2013 piece (via PenBay Pilot): comfortable armchairs, soaring ceilings, the harbour windows, and new carpet and paint. So the room now has carpet instead of oak boards, a cushioned seat in every window, two computer tables, display racks of magazines on the end wall, a newspaper rack, and two pairs of armchairs. The circulation desk is gone.
- Not from a source (guesses): where each thing stands, the colours, the wall bookcases, the green lamps and the hanging globes. The bar now says "In Camden Public Library: the Reading Room". The door is painted and panelled inside.

## v1270: Walk into the Camden Public Library

- Asked: "What if we walked up to a library, like the Camden library, and went inside? We could see books on the wall, or on tables." At street level by the library, 🚪 Go in (or walk up its Main Street steps to the door) takes you into its main-floor reading room. Inside: oak bookcases holding thousands of books between the tall windows, two long reading tables with green-shaded lamps, chairs and open books, the circulation desk by the door, and globe lights. Walk with the arrow keys (you're kept off the walls and furniture). Leave through the door you came in by, or with 🚪 Go out. The room is a furnished reading room in the building's style, not a survey of today's layout.
- New www/js/interior3d.js builds the room inside a landmark's walls. landmarks3d.js INTERIORS lists the rooms you can enter, and bay3d.js handles the door, the floor height and walking inside. Added to How do I….

## v1269: Village bridges drawn level across the river

- Reported from a screenshot of Rockport: Pascal Avenue ran down into the Goose River gorge and stopped at the bank. The streets build had left out every bridge. Now a village's short road bridges (150 m at most) are kept, marked `b`, and streets3d.js lays each one level from bank to bank, with a concrete fascia, underside and a parapet each side. 13 bridges in Rockport, Camden, Belfast, Bar Harbor and Lincolnville Beach. design/streets/build_streets.py keeps them in a full build; `ADD_BRIDGES=1` adds them to a town's file as already built.

## v1268: Roads for Lincolnville Beach and Islesford

- Village-style streets from OpenStreetMap (Atlantic Highway at the Beach; Islesford's 23 island roads), with no sidewalks.

## v1267: Roads for Northeast Harbor

- Village-style streets from OpenStreetMap, with sidewalks on the Main Street and Sea Street block and where OpenStreetMap tags them. Manset's roads have been drawn since v1264, as part of Southwest Harbor.

## v1266: Roads for Rockport and North Haven

- Village-style streets from OpenStreetMap. Rockport has sidewalks at the village centre (Main, Central, Pascal). North Haven village has none, as on the ground.

## v1265: Roads for Stonington, Castine and Searsport

- Village-style streets from OpenStreetMap, with sidewalks along each town's Main Street business blocks.

## v1264: Roads for Rockland, Belfast, Bar Harbor, Southwest Harbor and Bass Harbor

- Village-style streets from OpenStreetMap in five more towns, with sidewalks on each downtown's streets. Lanes, places, courts and wharf roads stay bare.
- v1263's recovered hipped roofs now go only on house-sized footprints (up to 1,200 m²) that nearly fill their rectangle. In Rockland, the rectangle drawn around big irregular blocks had roofed over the buildings next to them.

## v1263: Camden's roads drawn sharp; the roofs it had lost; street level close up

- **Roads, crisp and clear.** Camden's 237 streets are now drawn from OpenStreetMap in a village style: asphalt with a double yellow on the through roads, side streets with no centre line, and sidewalks only where OSM tags them or downtown (Main, Elm, Chestnut, Atlantic). No meters or litter bins. Trees are kept off the roadway. Bird's-eye loads only streets3d.js for a town marked `"roads": 1` in buildings/index.json, never the armchair layer. design/streets/build_streets.py gained `OSMAPI=1` (fetches from the OSM API; Overpass refuses us) and `STYLE=village DOWNTOWN=w,s,e,n`.
- **"What's wrong with this building?"** In Maine towns, buildings the footprint classifier marked flat had lost their roofs, although the lidar measured a top well above the eaves. That was 566 of Camden's 744 "flat" buildings; the Whitehall Inn stood 5.7 m high under a 21 m top. They now get a hipped roof over the footprint's smallest rectangle, rising to the measured top, with taller walls where the pitch would pass about 42°. The cities' flat roofs are unchanged.
- **Street level:** the close-up photo (Maine's 15 cm photos where available) now covers the ground around you and ahead, instead of the coarse overview. The walk bar's help text no longer wraps to one word per line.

## 2026-12-12 — Maine's 15 cm photos at the helm too (v1262)

- Asked: "use the Maine photos in the helm view too".
- The close-up photo layer moved from bay3d.js into terrain3d.js (DETAIL, detailPhoto, showDetail), shared by both views.
- helm3d.js updateDetail: along the bearing you're looking (not the line of sight: the boat's pitching moved that every moment), the first land; a box of Maine's coastal orthophotos there (NAIP outside their flights), 350–1500 m across, smaller the farther you're zoomed in (the binoculars get the full 15 cm), laid over the ground's tiles and the 3 m shore patches. Fetched once the view has settled, kept while the spot stays well inside it. Credited "Close-up photos: Maine GeoLibrary".
- finePhoto waits 40 s for the state's service before falling back (one request took 19.5 s).
- Render: design/pending/camden/r14i_a.png.

## 2026-12-12 — Drop a walker anywhere on land; Maine's 15 cm photos close up (v1261)

- Asked: "like on google maps there should be a way to drop the figure of a person on land somewhere, to get that perspective", then "now do the drop-a-person figure".
- 🧍 A brass walker waits over Bird's-eye's little locator map (bay3d.js, in meDot). Drag it onto the view: over land it stands you just there at eye height, looking the way the view was (on a street only if you dropped it on one), in street level's usual mode (drag to look round, arrows to walk, ◀ Back up). Over water or a roof it turns red and says so; a click without a drag says what it's for. groundAt(…, exact) waits for the spot's ground and buildings first. How do I…: "Stand somewhere on land and look around".
- A landmark that is no building (the falls' pond, the amphitheatre's lawn) no longer counts as a wall or a roof (roofGrid, footIndex): the walker can stand on the amphitheatre's lawn.
- Asked of the ground close up in Camden: "look how blurry this is". The close-up photo under the view (under 1 km) now comes from Maine's own coastal orthophotos where they fly (terrain3d.js finePhoto: Penobscot Bay 2024, Acadia 2025, Midcoast 2023, Casco Bay 2022, South Coast 2021; 12.5–15 cm a pixel, against NAIP's 60 cm), up to 3200 px over the box; a box the flight doesn't fully cover (the service paints it black) falls back to NAIP. Credited "Maine GeoLibrary".
- The amphitheatre: treads lifted 0.3 m (the ground rose through them between levels), the lawn one even green (a starburst before).
- Renders: design/pending/camden/r13*.png.

## 2026-12-12 — Camden round 9: the library, the amphitheatre, and their names (v1260)

- Asked: "In camden where's the library? The ampitheater?", then "yes, do the library and amphitheater".
- Camden Public Library (landmarks3d.js buildLibrary): red brick, white cornice and trim, tall sash windows, a slate hip roof and the white cupola with its green copper dome and weathervane; the Main Street door with pilasters, pediment and granite steps; the lower wing to the harbour side. Shape and heights from the USGS lidar (a 12 × 20.5 m block turned 5° west of north, ridge 12 m, cupola ~16 m); OSM's footprint sat a couple of metres off it.
- Camden Amphitheatre (buildAmphitheatre): seven turf terraces edged in granite in a horseshoe round the level lawn, open to the south-east, and the granite flight down to Atlantic Avenue. Measured in the lidar: the lawn at 10.75 m, ~22 m across, terraces ~2.6 m deep and ~0.5 m apart; they die down into the bank at the tips, and a turf bank behind the last buries the edge in the coarser ground.
- Trees keep out of landmarks' clearings (CLEARINGS in landmarks3d.js; bay3d.js and helm3d.js): the aerial photo's canopy had put spruce on the lawn.
- Names: a town's landmarks marked `lbl` are labelled close in, in Bird's-eye (within 1.5 km, view under 2.5 km) and at the helm (within 1.5 km): the library, the amphitheatre, Megunticook Falls.
- Renders: design/pending/camden/r12*.png.

## 2026-12-12 — One click on the boat: her menu, and 🔭 Look around (v1259)

- Asked: "I should be able to get to clicking on the marker where the boat is", then "My boat is sitting in Camden Harbor. I would like to be able to take out my binoculars and look around".
- A click on the boat now opens her menu (it was a double-click nobody found; a click only hid the circle round her, which is now the menu's last item, Hide/Show the circle). marker_icons.js _boatClick → app.js window.__boatMenu.
- New first item, 🔭 Look around: the chart centres on the boat, Bird's-eye opens there and goes straight on (bay3d.js look=1) to the helm view at the boat with the binoculars up and level (helm3d.js binoc=1). Back to the chart with Chart in its View row, as ever.
- How do I…: "Look around from the boat with binoculars", "The boat's menu".

## 2026-12-12 — Town tags on the chart: one click to a town in 3D (v1258)

- Asked, with the chart on screen: "It should be much easier to explore the UI" (getting to Camden in 3D was Map Type → 3D Bird's-eye → Towns ▾, often folded away or the panel shrunk → Camden).
- Every town drawn in 3D (data/buildings/index.json) now wears a small "3D" tag on the chart beside its name, from zoom 10 in. Click it: the chart centres there, Bird's-eye opens (in that town's bay) and flies to its waterfront. www/js/town3d_tags.js, standalone: it catches the chart's Leaflet map with an init hook as Leaflet loads, and opens Bird's-eye through Map Type as the How-do-I finder does, then calls the page's __bay3d.goTown.
- How do I…: "Look around a town in 3D (Camden, Rockland, Castine…)"; and, asked "what happened to the bring boat here feature?" (it moved into a pin's popup, findable nowhere), "Bring the boat here" and "Drop a marker (pin) on the chart".

## 2026-12-12 — Real spruce, scrub and broken banks; Megunticook Falls (v1257)

- Asked, with a helm screenshot through the binoculars: "Trees and embankment look fake". The trees were six-sided lathed cones, all alike, set at their 10 m cell's height, so on a bank the bottom tier hung out over the slope as a point. The bank was v1252's "bare ledge" rule: every steep slope under ~6 m one smooth granite grey.
- Spruce (helm and Bird's-eye): a trunk at the foot, then seven tiers of ragged, drooping points narrowing to a leader, lit tips and dark undersides, flat-faceted; each leaning a little. In the helm view each sits on the ground under its own trunk (bilinear, sunk a little more on a slope), on the 10 m ground and on the 3 m shore patches. The full tree within 300 m of the route, a plain cone past it.
- Banks: ledge only in outcrops, with its sheeting and cracks and pale lichen; between them earth and grass with the photo's own colour through it. Steep ground has a bump (lumps catch the light), and close up all land above the tides gets fine mottling, faded out with distance so it can't shimmer.
- Scrub (helm view): mounds of bayberry, rose and alder on land within three cells of the water, within 350 m of the route.
- Camden round 8: Megunticook Falls. The river leaves its mill pond behind the Main Street blocks over a granite weir and runs down two ledge cascades round a wooded islet into the head of the harbour (lines traced from the NAIP photo, heights from the lidar: pond 7.4 m, down to the tide). Animated foam that streams downhill, whiter where it's steeper, wet rock breaking through. landmarks3d.js "falls", camden.json.
- Speed: helm at the live v1256's frame rate (fewer triangles than before: 12.1 M against 13.1 M near Curtis Island); Bird's-eye 60 fps. Renders: design/pending/camden/r9*.png.

## 2026-12-11 — Camden round 7: downtown in brick, as rebuilt after the 1892 fire (v1256)

- "keep going on camden hyper realism". Downtown Camden burned in November 1892 and was rebuilt in 1893 in brick and stone (Wikipedia: Camden, Maine; Camden Great Fire Historic District, from the Opera House north nearly to Atlantic Avenue, both sides of Main Street; Camden Opera House Block: "a rectangular brick three-story structure"). It had been drawn as white clapboard houses.
- The 31 larger buildings of that district (camden.json "bk":1, picked by where they stand: within 34 m of Main Street from Elm Street to just short of Atlantic Avenue, or in the Elm–Washington–Mechanic block) are brick: brown-red courses varying block to block, stone lintels and sills, a shopfront of big panes under a painted signboard on the ground floor, and a dark cornice on the flat roofs. The Opera House has its three floors ("fl":3), the theatre floor tall. Not every one of them is surely brick (the district's own page says "most"), and the roofs keep the lidar's shapes. Before/after: design/pending/camden/r8_*.png. Still 60 fps.

## 2026-12-11 — Camden round 6: a sharp photo where you're looking (v1255)

- "keep going on camden hyper realism". A tile's photo is 4000 px over ~5.5 km (about 1.4 m a pixel, blocky with JPEG), so from the drone the ground was a blur: Mount Battie's summit, the streets round the steeple. Now, under 1 km, the view's centre gets its own photo at NAIP's best (0.6 m) over a box two or three times the view's distance across, laid over every tile's ground in its shader and faded out at the box's edges; fetched again once the view settles somewhere new, one at a time. All of Bird's-eye, not only Camden (not Empty Bay). On Battie's summit the parked cars, the road and the scrub now show. Before/after: design/pending/camden/r7_*.png. Still 60 fps.

## 2026-12-11 — The Camden video, re-taken with the new shore (v1254)

- Asked: "remake the Camden video with the new rocks". Sailors page tab 16 re-recorded at v1253: Curtis Island with its real 3 m outline, granite boulders in stretches and the mid-tide weed band. Same shots and narration (still true to the footage). The recorder now also waits for the 3 m shore pieces at each shot.

## 2026-12-11 — Camden round 5: the real shore shape in Bird's-eye (v1253)

- "keep going on camden hyper realism". NOAA's 3 m topobathy shore, which the helm view has had since v1245, now in Bird's-eye too: under the drone (view centre within 1.2 km, camera under 1.5 km), each shore piece of a tile gets the finer ground, its own rocks, and the trees re-seated on it. Islands get their real outlines instead of the 10 m ground's 7 m staircase steps and ramp-sided edges. Not in Empty Bay or the city bays.
- Shore rocks come in stretches (a 45 m noise field): boulder piles here, bare ledge there, not an even necklace round every island; both views. Before/after: design/pending/camden/r6_*.png. Still 60 fps over Camden Harbor.

## 2026-12-11 — Real granite shores (v1252)

- Asked: "the rocks on curtis island looked really fake". Found why: the shore shader read each rock's own local height, not its height in the world, so every rock was painted as wet rockweed (all dark brown), and the weed band ran 1.15 m up every shore, a brown skirt round every island.
- Rocks are now jointed granite blocks (a rounded cube split along a few flat joints, three shapes), in clusters along the waterline, sat into the slope, some breaking the surface just offshore, with ledge blocks sunk into steep low shores, dipping downhill. Grey to pink, with lichen and grain on the dry tops.
- The shore bands are mid-tide now: olive-gold rockweed up to about half a metre, barnacles, the black lichen zone, then bare granite; steep low ground is granite ledge instead of the photo's shore pixels smeared down the slope. The helm's 3 m shore patches get more rocks too (all towns, both views). Before/after: design/pending/camden/r5_*.png. Still 60 fps over Camden.

## 2026-12-11 — The Camden tour on the sailors page (v1251)

- Asked: "add the video to the sailors page". Tab 16, "Camden, Maine": the 57-second narrated tour of Camden Harbor in Bird's-eye on a July day (Curtis Island Light, the moorings, the town floats lined with boats, the Chestnut Street steeple). www/sailors/assets/camden-tour.mp4 is re-encoded to ~11 MB like the other tours, with a poster from the floats shot. Made with design/pending/camden-video/ (record.mjs, build.py).

## 2026-12-11 — Camden, round 4: chimneys, shutters and granite foundations, in every town (v1250)

- The town builder (terrain3d.js buildTown), so every town's houses gain:
  - **Brick chimneys** astride the ridge of a house-sized gable roof (under 260 m² and 9 m to the eaves): one, or two on a house over 13 m long. Now and then one is painted white.
  - **Dark shutters** beside the windows on about half the houses: black-green, black or deep blue, picked per house so it's all of a house or none. A mask texture beside WALL_TEX, applied in the wall shader through a new per-vertex `house` attribute.
  - **A band of grey granite** at the foot of every wall.
- Renders: design/pending/camden/r4_*.png.

## 2026-12-11 — Camden, round 3: boats tied up at the floats (v1249)

- In summer the town floats are lined with boats, and ours were bare. moorings3d.js now gives each float in a harbor (towns' piers flagged `fl`, v1244/v1247) a berth every 11 m down both sides, with the boat lying alongside, bow either way. Berths fill by the season as the moorings do (about nine in ten at the summer peak); an empty berth is bare float, not a mooring ball. Both views pass their floats in (helm3d.js helmPiers, bay3d.js pierSegs).
- Renders: design/pending/camden/r3_*.png.

## 2026-12-11 — Camden, round 2: its landmarks, measured in the lidar (v1248)

- Three of Camden's landmarks are modelled by hand in www/js/landmarks3d.js, each measured in USGS's lidar (ME MidCoast 2021) and placed by OpenStreetMap. Both views get them through camden.json's `lm` flags.
  - **Chestnut Street Baptist Church steeple:** the lidar shows it as the only true spire downtown. It's a square tower ~6.5 m to 18 m, a stage to 24 m, a louvred belfry to 27 m, and a white spire to a 40 m tip with a weathervane. The church below keeps its body (terrain3d.js `keepBody`) as a gable-front meeting house, one tall window per bay.
  - **Curtis Island Light:** a white round tower ~3.6 m across, its black gallery and lantern ~9 m up. The keeper's house is drawn from its own footprint. The chart light's plain white tower steps aside in both views (helm3d.js seatLights, bay3d.js updateMarks; far off in Bird's-eye it still marks the light), and the helm view's light flashes from the lantern.
  - **Mount Battie's tower** (the 1921 war memorial): round and of fieldstone, ~5.3 m across, ~8 m to its crenellated parapet.
- Renders: design/pending/camden/r2_*.png.

## 2026-12-11 — Camden, round 1: a harbor full of boats, and its floats (v1247)

- Asked: make one harbor "hyper-realistic"; Camden chosen. Round 1, the harbor's water:
  - The helm view now has Bird's-eye's moored boats by the season (moorings3d.js, v944), so you no longer sail into an empty harbor. They're laid out once a harbor's near ground is in, clear of every town's piers and floats and 30 m clear of the route, so your own boat never sails through one.
  - A page's `?date=YYYY-MM-DD` sets the moorings' season in either view. In December, Camden is rightly mostly mooring balls and lobster boats; `?date=2026-07-20` fills it with summer yachts, for the coming tour video.
  - Camden's floats: OpenStreetMap tags none of its 86 piers as floating. New design/buildings/infer_floats.py marks a line pier as a float when its lidar deck is under 1.5 m NAVD88 (floats elsewhere read -2..1 m, fixed wharves 2..6 m), or when it's out in the water touching no land, even through other piers (the town floats moored in the inner harbor; their deck height was the build's 3.0 default). 53 floats in camden.json: rows of town floats on the water where there were stilted pier stubs standing in the harbor.
  - Renders: design/pending/camden/.

## 2026-12-11 — The rocky shore in Bird's-eye (v1246)

- Asked: "do the Bird's-eye shoreline next". Bird's-eye's close-up ground (the fine tiles, from the drone or lower) now has the helm view's shore (v1243): rockweed, barnacled granite, gravel pocket beaches and ledge between the tides, in the ground's own shader on top of the photo grading, and granite boulders strung along the waterline (terrain3d.js shoreRocks, 60% of shore edges), shown and dropped with the fine ground. terrain3d.js shoreShader now adds to a material's own shader hook instead of replacing it. Not in Empty Bay (the seabed) or the city bays (SF, New York, Boston: low ground there is filled land and streets). At 400 m over the Thorofare it holds 60 fps, the same as before.

## 2026-12-11 — The shore's real shape, from NOAA's 3 m ground (v1245)

- Asked, the Fox Islands Thorofare's third round: "do the NOAA 3 m shore shape next". USGS's 10 m ground reads everything under 0.4 m as water, so every shore was one step from land into the sea. www/js/helm3d.js shore patches: each near tile is cut into 12 x 10 patches (~480 x 500 m); those with shoreline within 600 m of the route are fetched from NOAA NCEI's topobathy (CUDEM, ~3.3 m; land and seabed as one surface, the ground between the tides included) once the boat is within 1.5 km, two at a time, cached for offline. Each is laid over its tile in the same photo; the 10 m ground under it is sunk, a skirt hides any seam, the tile's trees in it are re-seated on the finer ground (taken out where it's shore), and its rocks re-strung along the true waterline (terrain3d.js shoreRocks takes the grid's own waterline and a density). Ledges now run out under the water and gravel slopes in, where there was a single step.
- Cost near the Thorofare: 23 patches, ~3.5% more triangles, ~60 more draw calls.

## 2026-12-10 — Floats and gangways (v1244)

- Asked, next round of the Fox Islands Thorofare's shore: "do the floats and gangways next". The floats OpenStreetMap marks (man_made=pier + floating=yes: North Haven Casino's guest floats, the Town Dock, J.O. Brown's, the Vinalhaven Public Pier and others) used to be drawn as fixed wharves on pilings at the lidar's deck height.
  - www/js/terrain3d.js `addFloats` (from buildTown, so the helm view and Bird's-eye both): a float rides the tide, so it's drawn at the water: weathered plank deck 0.35 m up on dark flotation, no pilings. Where it meets a fixed pier, its first metres are an aluminium gangway with handrails down from the pier's deck (no steeper than about 1 in 3); where it stops short of one (within 14 m), the gangway spans the gap; with no pier near, no gangway (its way ashore isn't in the data). Every piece is a box in one instanced mesh per material (Kittery alone has 160 floats).
  - design/buildings/tag_floats.py marks a built town's floats ("fl": 1) from OSM without rebuilding it; build_buildings.py keeps the tag from now on. Run over the Maine/New Hampshire towns: 663 floats in 18 towns, the files changed by the tags only. Overpass kept failing for Bar Harbor, Searsport, Lincolnville Beach, Little Diamond, Long Island, Cliff Island and South Freeport: rerun the script on those.

## 2026-12-10 — The shore between the tides (v1243)

- Asked: "recursively add more detail to the shoreline of the Fox Islands Thorofare". In the helm view the land ran its aerial photo straight into the water at the 10 m grid's single step. Now, everywhere in the helm view (the Thorofare first):
  - www/js/terrain3d.js `shoreShader`: the lowest ground over the water is painted as a Maine shore at half tide: olive rockweed to about 1.2 m, then granite whitened with barnacles to about 2.3 m, the edges wandering; pocket beaches of grey-tan gravel here and there; steep low banks above the tide shown as bare granite ledge instead of the photo's smear.
  - `shoreRocks`: granite boulders and tilted ledge slabs strung along the waterline within 600 m of the route, carrying the same tide bands (detailed within 350 m, plainer beyond); about 24,000 near the Thorofare, about 4% more triangles.
- design/pending/thorofare-shore: before/after renders and the headless driver (multi.mjs: one load, several zoomed looks).

## 2026-12-10 — AudioChart really opens on the Chart (v1242)

- Reported: "The chart maptype is not yet the default, in v1241". v1240 changed the default map type, but since v918 startup opened Bird's-eye over it. www/js/app.js: startup no longer opens Bird's-eye. A Satellite still saved from the old default is reset to Chart once, on this update. Any map type picked after that is remembered as before.

## 2026-12-10 — Sea Nymph drawn from her photo (v1241)

- Asked: use the latest photo (Sea Nymph at her mooring, off the starboard quarter, sunset) to make her renderings more realistic. www/js/sailboat3d.js (Bird's-eye) and www/js/helm3d.js (helm view):
  - a thin red cove stripe under the teak toe rail;
  - the boot-top a brighter royal blue, riding a little above the water so her red antifouling shows under it (the antifouling's red is now confirmed);
  - her name and hailing port in black;
  - a light blue sail cover, fuller, with its collar up the mast (was navy);
  - the jib rolled on its furler (light blue sun strip) when she isn't sailing (Bird's-eye);
  - the two solar panels standing up off the pushpit, facing aft (were flat);
  - a swim ladder folded up at the pushpit and a flagstaff on the starboard quarter (Bird's-eye).
- design/pending/cd25-look: new `photo` view (the photo's angle); before/after renders in v1241/. The helm view wasn't rendered to check: no local server this session.

## 2026-12-10 — Chart is the default map type (v1240)

- Asked: make the default map type Chart. www/js/app.js: a first visit (no saved map type) now opens on Chart instead of Satellite; a map type already chosen on that device is still remembered.

## 2026-12-09 — "How do I…" knows Node Ops and the route-editing bar (v1239)

- Asked (screenshot: editing a route, "add to a route" typed, answers all AutoRoute/Routes): "It should have told me about Node Ops".
- www/js/how_do_i.js: 19 new entries: an overview of Node Ops, each of its buttons (＋ add at end, ⇓ insert, ✕ delete, 🛏 overnight, ▶ preview, ✂ simplify, ⛰ 3D, ↻ re-route), moving a waypoint (drag), the editing bar (Show hazards, Show info, Copy/Mail waypoints, Undo, Revert, Delete route, OK, Cancel), and "Edit a saved route" (Routes → ✎ Edit). While a route is being edited these rank first and fill the empty-query list; Show me unfolds Node Ops if it's folded. Outside editing they say to open a route first and flash Routes.
- Checked headless with a route open on the chart: "add to a route" → Add a waypoint (＋) first, Show me flashes ＋; "node ops" → the overview; "save" → OK.

## 2026-12-09 — "How do I…" kept on screen while editing a route (v1238)

- Asked (screenshot of a route being edited, Node Ops open, only Map Type at the top): "There should be a 'How do I' … for this screen". Edit mode hides every toolbar button but Map Type (v879); www/css/app.css now keeps ❓ How do I… beside it. Checked headless: Map Type at 170 px, How do I at 308 px, both 132×34, and pressing it opens the finder.

## 2026-12-07 — Bird's-eye camera pad: height and tilt; quick tooltips on the pads (v1237)

- Asked (screenshot of the helm's Drone pad): "In a window like this I'd like to be able to control tilt, and height of birdseye camera".
- www/js/bay3d.js: a pad on the right edge, middle: HEIGHT ▲▼ (go higher / come down at the same angle, as the Drone pad's Rise / Sink), TILT ⤒⤓ (toward the horizon / straight down, the Level / Overhead symbols; holding ⤒ past the usual limit goes on to level, as Level does), Overhead. Hold to keep going. Shown in every Bird's-eye window except the chart's own map type, whose left rail already has Tilt and zoom sliders: so from the helm view's Bird's-eye button, a Virtual Journey, standalone, and Ted's Birdseye. Hidden while riding a vessel (its own views).
- www/js/how_do_i.js: finder entries for tilting and raising the Bird's-eye camera.
- Asked next, of the Drone pad: "there should be tooltips for every item". Each button had a title, but the browser's own tooltip is slow, often stays on the first button's text as the pointer slides along the row (it showed "Circle her to starboard" over −), is lost while a held button has the pointer, and never shows on touch. www/js/padtips.js (new): a quick tip drawn over the button the pointer is on (or held, on touch; or focused), the title kept as aria-label. Used by the helm's Drone pad (helm3d.js) and Bird's-eye's new camera pad. Checked headless sliding across each pad: Drone 9/9, Bird's-eye 5/5 show their own tip.
- Checked headless: ▲ 1 s 700→1671 m, ▼ back; ⤓ ~28°/s steady; Overhead; ⤒ held to the horizon switches the Level button to "⤓ Overhead"; pad in standalone and Ted's, none in the chart's Bird's-eye; no page errors.

## 2026-12-07 — "How do I…?" finder (v1236)

- Asked: "If I forget how to achieve something with the UI, like plot a course, or turn on radar…", then "start with the How do I finder. Forget hooking up claude." Offline; no API.
- www/js/how_do_i.js (new): 40 things the app does (Objects boxes, Map Type, Routes/Tracks/Samples/Waypoints, Search, Import, Download Region, Clear Screen, Underway, AutoRoute, and Bird's-eye's Radar/Clouds/Currents/Live/aircraft/Clock/Level/Weather/Places/Bowdoin/region…), searched by plain words with synonyms (rain→radar, plot/course→route, planes→aircraft). Each answer says where the control is; Show me flashes it, opening its menu or panel first; Do it presses it (inside the Bird's-eye frame for its controls). AutoRoute's Do it fills the command box with "route to ". Reset Offline Data is Show-me only.
- Opened by a new ❓ How do I… button (toolbar, after Tutorial), or from the command box / voice: "how do I …", "where is …", "?". A plain word with no button on screen but a sure match ("radar" on the chart) opens it too. "where is Camden" still goes where it went before.
- Checked headless: the searches above rank the right answer first; Do it unticked Navaids, switched to Bird's-eye, turned the radar on there; from the chart, radar says to switch to Bird's-eye first; the voice path opens it; no page errors.
- design/talk-to-claude/DESIGN.md marked not pursued.

## 2026-12-07 — The Underway switch can be dragged anywhere, and shows over Bird's-eye (v1235)

- Asked: "make the Underway switch moveable too".
- www/js/app.js: new _makeDraggableRemembered (drag + place kept in localStorage, pulled back on-screen); used by Objects (v1234) and now #underway-btn (key audiochart-underway-pos). A drag never flips the switch: _makeDraggable swallows the click that ends a real drag.
- Found testing it: over Bird's-eye the switch was drawn under the 3D view (1950 vs 1980), so it was hidden and couldn't be clicked; it joins the bay3d-on 1990 list in www/css/app.css. And a mouse drag stalled once the pointer crossed the Bird's-eye iframe (the iframe took the mousemoves); iframes now ignore the pointer while a panel is being dragged (body.panel-dragging), for every draggable panel.
- Checked headless over Bird's-eye: dragged 500×400 px, stayed off; reloaded, same spot; click on, click off.

## 2026-12-07 — Installed desktop app: Objects tab no longer under the Underway switch (v1234)

- Found in the user's screenshot after v1233: moving #underway-btn below the title bar put it over the shrunk Objects tab (the buoy/hazard filter).
- www/css/app.css: with Window Controls Overlay on, #navaid-filter-panel moves down the same amount (title bar + 42px shrunk, + 78px open). Checked headless with the title bar simulated: Underway 43–67px, Objects tab 75–95px.
- Asked: "We need to make that moveable". It already dragged by its title (once it could be reached), but only for the session. www/js/app.js: a dragged Objects panel now keeps its place across reloads (localStorage audiochart-objects-panel-pos), pulled back on-screen if the window is smaller. Checked headless: dragged, reloaded, same spot, the drag didn't toggle it open.

## 2026-12-07 — Installed desktop app: top tile row no longer hidden under the title bar (v1233)

- Asked: "Some UI items are crowded off the top of the window" (screenshot: the Map Type / Search / Location / Screen / Import row cut off under the app's own title bar).
- www/css/app.css: with Window Controls Overlay on, the page runs under the title-bar strip, but #map-overlay-status (and #underway-btn) sat only 10px from the top. Both now sit at env(titlebar-area-height) + 10px.

## 2026-12-05 — Helm view: Sea Nymph's cabin to the 25D's sail plan (v1232)

- Asked: "yes, fix the helm view cabin too; sail cover navy" (the cover was already navy in both views).
- www/js/helm3d.js: the cabin trunk now runs from 27% to 69% of her length (it ended at the old cockpit bulkhead, 1.1 m further forward), the mast moved aft to 42% (J 3.1 m), the cockpit is the short one aft of the trunk; the three ports at 34, 47 and 61%; handrails and companionway hatch moved with it. Below: the bridge-deck bulkhead at the new trunk end, longer settees, the galley and chart table aft by the ladder, the table on the mast's compression post; the sea mask carried aft under the longer cabin. Hull breadth/sheer now read from either half (HB/SH) so the trunk can cross the halves' join.

## 2026-12-05 — Sea Nymph drawn as a Cape Dory 25D (v1231)

- Asked: "recursively improve the appearance of this boat, to make her look more like a Cape Dory 25D", with a photo of a 25D and the factory sail plan. Iterated against renders from a new harness, design/pending/cd25-look/ (look.html + shoot.sh + sheet.sh; profile is orthographic at the drawing's scale).
- www/js/sailboat3d.js (her Bird's-eye model, type cd25 only; the fleet is unchanged): a long keel to 3 ft 6 in and the rudder hung on its raked sternpost under the counter, the tiller up from the cockpit (it was a transom-hung rudder: the 25D's is keel-mounted, "the tiller sprouting out of the cockpit sole"); freeboards, overhangs, trunk, mast and cockpit measured off the sail plan; a cabin trunk with a raked front, three bronze oval ports a side, teak eyebrow and handrails, companionway and forward hatches; a recessed cockpit with seats and coamings; a navy sail cover when the sails are down; her name on the transom; white topsides with only the blue stripe at the waterline (the cove stripe removed).
- www/js/helm3d.js (the helm view's model): the same long keel, keel-hung rudder and tiller; three ports a side; no cove stripe. Its trunk is still shorter than the sail plan's (the cabin interior is built to it).

## 2026-12-01 — Bird's-eye: no more sea over the land after a download hiccup (v1230)

- Asked: "Why is SF inundated with water in the Marina District?" (a screenshot: the Marina, Presidio, Richmond and Sunset under water). The ground there had come up as sea level.
- www/js/terrain3d.js: a USGS elevation file that failed to open was kept failed for the whole visit and read as "no file, so open ocean": every ground tile after one network hiccup was sea, and was cached so (all of San Francisco is in one 1° file). Now a failed open is forgotten and tried three times; a file counts as missing (ocean) only on S3's 403/404; a grid with a file that wouldn't open is marked partial and never cached. The grids cached before (key dem/) are cleared, so the flooded ones go.
- www/js/bay3d.js: a ground tile whose elevation is partial fails, and a failed tile is tried again after 20 s (it had stayed failed for good).

## 2026-11-30 — Underground: San Francisco's tracks in pairs close in (v1229)

- Asked: "In San Francisco, I am not seeing parallel rail lines like there are on the NYC subway", then "draw the tunnel lines thinner when zoomed in. Try it on San Francisco first". The tracks were there (BART's ~5 m apart, Muni's 3.5 m, every one with a partner), but a line 5 px wide covers a 5 m gap until zoom 18.
- www/js/map2d.js: a region's own tunnel widths by zoom (UG width), San Francisco's 1.6 px at zoom 16, 2.5 at 17, 4 at 18 (3 at 14–15, where a pair can't split anyway); road tunnels as before. New York and Boston unchanged for now.
- Checked in headless Chrome: Market Street at zooms 15–18 (BART's pair, Muni's between, the Central Subway's two tracks) and Oakland's Broadway subway at 17.

## 2026-11-30 — BART live, and ⛏ Underground in San Francisco (v1228)

- Asked: "Let's do the same sort of thing for San Francisco region, and BART". Chosen: BART live; Muni Metro's tunnels shown but not its trains (its live data is only through 511, whose key has no room left).
- BART publishes no positions, only GTFS-realtime trip updates. relay/ais/core.mjs trimBart (feed BA, no key, every 30 s) puts each train between the stop before her next and it, by how soon she's due; www/data/rail/bart.json (design/rail/build_bart.py from BART's static GTFS: 46 patterns, their stops' places and run times, 5,127 trips). 52 trains on all five lines in a live test.
- www/data/rail/sf-bay.json rebuilt with BART's and Muni's tracks (subway, light_rail; build_rail.py --metro: `metro` and `light` lists). trains3d.js lays a BART train only on metro track and a railroad's only on the others (Millbrae, Richmond, the Coliseum). BART's cars: mbta3d.js (Fleet of the Future, ten cars), labels "BART Yellow".
- www/data/rail/sf-underground.json (build_underground.py sf): the Tube, Market and Mission Streets, Oakland, Berkeley in BART's colours; Muni's Market Street, Twin Peaks, Sunset and Central Subway tunnels in its lines' (OSM's light rail is Muni's, stacked over BART's), 22 underground stations. sf-road-tunnels.json. map2d.js: Muni drawn thinner over BART, BART's trains in their lines' colours.
- Checked in headless Chrome with a local relay: 55 BART trains (22 underground), Market Street close in (BART's pairs, Muni between them), the whole Bay, Oakland; BART on its own tracks in 3D at West Oakland; New York's underground data unchanged, Boston's as shipped.

## 2026-11-30 — ⛏ Underground in Boston (v1227)

- Asked: "track all the subway lines of the MBTA, in the Boston region, just like we track all the subway lines in the New York City region. Then ... produce an underground mode for Boston". Every T line was already tracked live (since v1138: Red, Orange, Blue, the Green Line's B, C, D and E, Mattapan, and the commuter rail); the Silver Line, which the MBTA files as a bus, isn't.
- www/data/rail/boston-underground.json (design/rail/build_underground.py boston MBTA_GTFS.zip): OSM's 330 tunnel tracks in Boston, 274 matched to the MBTA's GTFS shapes (one line to a track: the Orange and Green are stacked at Haymarket, not shared), the Silver Line's Transitway from the busways, and 37 underground stations (more tunnel than open track within 100 m, so Wonderland or Reservoir by an underpass aren't). New York's output is unchanged byte for byte.
- www/data/buses/boston-road-tunnels.json (design/buses/build_road_tunnels.py boston): the Big Dig's and Boston's other road tunnels; bus-only tunnels kept apart as busways.
- www/js/map2d.js: ⛏ Underground per region (UG): Boston's tunnels in the MBTA's colours (Silver Line silver), its stations named by line ("Red Line · Green Line"), the T's live trains in their colours on the Map (also off Underground); the bus count left out where there are no buses. bay3d.js/.html: ⛏ Underground (button and U) in Boston too.
- Checked in headless Chrome with Live on: downtown, Back Bay and the whole of Boston (47 trains in the tunnels, 56 in the open), and New York unchanged; no page errors.

## 2026-11-30 — 🚶 Walk here and 🚁 Drone here from the Map (v1226)

- Asked how to reach the drone and walking views, then: "add Walk here from the Map and also drone here". Street level used to need your own location inside the region (tap the blue pillar).
- www/js/map2d.js: 🚶 Walk here and 🚁 Drone here next to ◀ 3D here. They put you on the nearest named street to the red cross, on foot or by drone, anywhere in the region; outside it the Map stays open and says so. The bar now wraps on narrow screens (the zoom buttons move below it).
- www/js/bay3d.js: meDot's groundAt(lon, lat, mode): the view is moved there first so the area's buildings and streets load, then (once its streets are in, or after 12 s) down to the street.
- Checked in headless Chrome (design/pending/bus-look/walk-here.mjs): both land "On Park Row" by City Hall with the right mode, Boston's cross from New York is refused with the Map left open, the bar fits one line at 1280 px and wraps at 412 px; no page errors.

## 2026-11-30 — Underground: trains in the sun, and a clearer city (v1225)

- Asked: "show the elevated trains too in underground view, but distinguish them by adding a soft gleam of sunlight on them". In ⛏ Underground the trains out in the open (els, cuts, embankments) are shown too, each with a warm halo and a highlight on her upper left; the bar counts them (☀ N outside). Buses above ground stay hidden. trains3d.js marks a train `underKnown` once the tunnels are loaded, so none is called "outside" before then.
- Asked: "the underlying city is not quite clear enough" in the subway view. The street map under the tunnels is brighter and keeps a little colour (inverted, hue turned back): water dark blue, parks dark green, land grey, names easier to read. Chosen from four versions compared side by side (design/pending/bus-look/ug-base.mjs).
- Checked in headless Chrome: the new base in the app with the cache off; the sun trains in a live capture (☀ 85 outside, 261 under, 2:15 pm).

## 2026-11-30 — ⛏ Underground in the top bar (v1224)

- Asked: "add an underground button at the top level" (in v1223 it was only inside the 🗺 Map).
- www/bay3d.html + bay3d.js: a ⛏ Underground button next to 🗺 Map, New York only, and the U key. Both open the Map already in its Underground view. 🗺 Map (M) now always opens on the street map; the ⛏ toggle inside the Map still switches between the two.
- Checked in headless Chrome: the button is shown in New York and hidden in San Francisco. ⛏ and U open the Map underground, and 🗺 opens it on the street map.

## 2026-11-30 — ⛏ Underground on the Map (v1223)

- Asked whether there's such a thing as an underground subway map, then: "build something for Bird's-eye".
- The 🗺 Map in New York has a ⛏ Underground button (or the U key; it's remembered). The street map is greyed and darkened, and on it are OSM's tunnels where they really run:
  - the subway's in its lines' colours, PATH's in light blue, the railroads' (Penn Station, Grand Central, the East and North River tunnels) in grey, and the road tunnels in tan;
  - the underground stations as white dots, from zoom 13 in;
  - only the trains and buses now under the ground, drawn solid; the bar counts them.
  Tapping a tunnel or a station gives its name and lines.
- design/rail/build_underground.py → www/data/rail/nyc-underground.json (280 KB) is built from data already in the app: the OSM tracks' tunnel flags (rail/new-york-harbor.json), and the subway and PATH GTFS shapes, which name the lines along each tunnel. 1,868 of the 2,872 tunnel tracks are matched to a line; the rest are railroad or yard tracks. A subway station is underground when a tunnel passes within 40 m: 315 of them, plus PATH's. Road tunnels come from v1221's nyc-road-tunnels.json.
- www/js/map2d.js (setUnder, drawUnder); bay3d.js passes `underground` in New York only.
- Checked live in headless Chrome (design/pending/bus-look/underground.mjs): Midtown showed 144 trains and 4 buses in tunnels, Lower Manhattan 64 and 1, and the whole city 447 and 22.

## 2026-11-29 — No reflection of a tunnel bus's ghost (v1222)

- Asked: "fix the ghost reflection in the water". The blue ghost of a bus under the river (v1221) was mirrored in the water.
- www/js/buses3d.js: the ghost is on a render layer of its own (3). The water's mirror camera (lib/three/Water.js) sees only layer 0, and the scene's camera is given layer 3 each frame while a ghost is shown.
- Checked with design/pending/bus-look/tunnel.mjs: under the river the ghost has no reflection, and it still shows at the Battery Pl portal.

## 2026-11-29 — Buses in road tunnels go underground (v1221)

- Reported from two screenshots: SIM1C express 2616 "driving through buildings" at Battery Pl, then on the water off Governors Island. She was in the Hugh L. Carey Tunnel. The streets data leaves tunnels out, so the bus was drawn on the ground at her GPS position: first in the garage over the portal, then on the river. This was also the "rogue bus" (SIM5 near Battery Park City) left open in v1218.
- design/buses/build_road_tunnels.py → www/data/buses/nyc-road-tunnels.json: OSM's road tunnels in the New York overview, 370 ways (Hugh Carey, Holland, Lincoln, Queens–Midtown, the Battery Park Underpass, FDR and park transverse tunnels, and others).
- www/js/buses3d.js (makeMtaBuses): a bus within 25 m of a tunnel, and nearer it than any street going her way, or on the water within 150 m of one, is in the tunnel. She isn't drawn on the ground; her label reads "In the Hugh L. Carey Tunnel · …"; on the Map she is hollow, as underground trains are. The bus you're riding or following is drawn as a see-through blue ghost, like a train in a tunnel. bay3d.js passes `riding`.
- Checked in headless Chrome with faked reports (design/pending/bus-look/tunnel.mjs): a SIM1C at the Battery Pl portal and one under the river showed only the ghost; an M15 on Water St stayed on her street.

## 2026-11-28 — Ted's Birdseye starts with Live on (v1220)

- Asked: "make Live on by default" (opening https://egilchri.github.io/birdseye/ had shown Live off).
- www/js/bay3d.js: opened as Ted's Birdseye (`?app=birdseye`, which /birdseye/ always adds), Live starts on unless this browser has turned it off (the remembered `audiochart-bay3d-live` = '0' still wins). AudioChart's own Bird's-eye, the boaters', still starts with it off.
- Checked in headless Chrome on a fresh profile: Ted's Birdseye in New York came up live (143 vessels, 111 aircraft, 2,741 trains); AudioChart's Bird's-eye stayed off.
- The relay's rate limit and the account's $5 spend limits (v1219) cover the extra asks.

## 2026-11-28 — Security fixes before sharing Ted's Birdseye publicly (v1219)

- Asked: a security audit "to make sure it is safe to post to a public forum ... on X", then "make the two fixes and ship v1219".
- **/birdseye/ no longer frames another site** (design/birdseye/site/index.html): `?ac=` (the test-server switch) is now taken only for localhost / 127.0.0.1 / [::1]. Before, `?ac=https://any-site/` showed that site's page full-window under egilchri.github.io/birdseye/. Copied to github.com/egilchri/birdseye.
- **Vessel names are text, not markup, in the close-quarters warning** (www/js/bay3d.js `showCpa`, new `escHtml`). The name is whatever a boat broadcasts over AIS. The warning is now rewritten only when its text changes (`dataset.h`), not by comparing with the browser's re-serialized `innerHTML`.
- The rest of the audit found nothing to fix: no secrets in the repo or its history (the Google Picker key is public by design and restricted to the site), relay keys only in Cloudflare secrets, every other live-feed text set as text or escaped.
- **The relay's outage** (2026-11-28: `/vessels`, `/trains` and `/mtabus` answered Cloudflare error 1101, `/aircraft` was fine): the account had used up the free plan's 100,000 Durable Object rows written a day. Most were the trains object saving every railroad's whole list to storage on every refresh (the MTA's, LIRR, Metro-North and PATH every 30 s, the MBTA every 20). Now (relay/ais/worker.mjs `trains`) only 511's railroads (Caltrain, SMART, ACE) are kept in storage, since their key allows 60 asks an hour; the others are kept in memory only, as `/mtabus` already was. Deployed to birdseye-relay. (Service came back at once when the account moved to Workers Paid, with $5 spend limits on Workers and Durable Objects.)
- **A rate limit on the relay** (relay/ais/worker.mjs, wrangler.toml `[[ratelimits]]` RATE, the birdseye env's own): at most 120 asks a minute from one internet address (Cloudflare's count is approximate: a burst was cut off after about 150). A viewer with Live on asks about 22 a minute; this stops a script from using up the spend limit and pausing Live for everyone. The answer is 429 with "Busy just now: back in a moment"; the pages keep their last positions.
- **Aircraft from one shared cache** (worker.mjs `aircraft`, now in the trains' Durable Object): the old 5 s edge cache did nothing on workers.dev (the Cache API doesn't work there), so every viewer's ask went on to adsb.lol, and a test burst got the relay refused (429) for a few minutes. Now each box's answer is kept 5 s in the object's memory (never in storage), and asks for the same box share one fetch. A kept answer up to 60 s old is shown at once while a fresh one is fetched behind it, with an 8 s cap on adsb.lol. Checked live: 30 asks at once all answered, from one upstream fetch.

## 2026-11-27 — Bird's-eye: the live buses and trains on 🗺 Map (v1218)

- Asked: "yes, add the live buses and trains to the map".
- **On the map, with Live on** (www/js/map2d.js `drawMovers`; bay3d.js passes `movers`, from `rail.items()`):
  - Trains are dots in their line's own colour: the subway's MTA colours (1/2/3 red, 4/5/6 green, 7 purple, A/C/E blue, B/D/F/M orange, G lime, J/Z brown, L grey, N/Q/R/W yellow, S grey), plus Staten Island Railway, LIRR, Metro-North, PATH and Amtrak. Hollow when underground.
  - Buses are small MTA-blue dots, a little bigger close in.
  - Only those in view (plus a margin) are drawn, again every 2 s and on every pan or zoom, on one canvas.
  - Tap one for its name and status ("S train · In the tunnel · due in a minute or so, bound for Grand Central-42 St").
  - The bar counts them ("Map · 🚆 18 · 🚌 14 in view"), or says "Live is off: no buses or trains".
- Checked in headless Chrome:
  - Midtown (zoom 17): 18 trains and 14 buses in view, in the right places (F/M at 42nd St–Bryant Park, 4/5/6 and the shuttle at Grand Central, LIRR at Grand Central Madison, buses on 5th and Madison). Tapping a dot opened its card, which stayed open through the redraws.
  - Zoom 12: 568 trains and 1,847 buses, the lines readable by colour. No page errors.

## 2026-11-27 — Bird's-eye: 🗺 Map, the city flat with every street named (v1217)

- Asked: "I'd like to be able to switch to map view, where I see the city in two dimensions, with labelled streets", then "use the OpenStreetMap map".
- **🗺 Map** (button beside 🔍 Search, or the M key; new www/js/map2d.js, loaded on its first use; www/js/bay3d.js wiring; www/bay3d.html button):
  - OpenStreetMap's standard street map (its tiles, in the Leaflet already in www/js/lib/leaflet.js) over the whole scene: every street, park, station and building named, with a scale in feet.
  - Opens centred where the 3D view looks, at about its scale (from `view.dist` and the screen's width). At street level, it opens at zoom 18 where you stand.
  - Your blue location dot is on it. A red cross marks the middle.
  - **◀ 3D here** flies the 3D view to the map's middle at the map's scale, coming up from street level or off a ride first. **✕** or Esc closes it and leaves everything as it was.
  - Needs the internet for the tiles, like the rest of the armchair layer.
- Checked in headless Chrome over Midtown:
  - The map opened at zoom 17 on 6th Av & W 44th St with the dot there.
  - After panning, ◀ 3D here put the view exactly on the map's centre (40.74462, −73.98300), at 1,158 m against 1,200 m before.
  - At street level the map opened at zoom 18 at your feet. Esc closed it and you were still at street level. No page errors.
- Test hook: `__map2d()` (the Leaflet map).

## 2026-11-27 — Bird's-eye: the street camera never inside the bus you're riding (v1216)

- Reported (snapshot): riding SIM5 express bus 1614 from Behind near Battery Park City, only two tyres showed, no bus.
- Cause: the street camera (`streetCam`) could come within 3.5 m of the bus's centre (walls close round her, or scrolling in close: 22 m ÷ zoom). A bus reaches 6.1 m from her centre, so the camera was inside her, and only the tyres were drawn.
- Fix (www/js/bay3d.js `streetCam`): the camera stays out past her end or side (half her length one way, half her width the other) plus 2 m. Where the walls leave no room, it goes out there anyway, 6 m up over the roof, looking down on her.
- Checked in headless Chrome on a live M15 at the Battery: at zoom 6 (which wants 3.7 m) the camera held 8.1 m from her centre and 6 m up, with the whole bus in view. At zoom 1 it is unchanged, at 21.8 m.
- Not reproduced: the same report's bus driving on the pavement along a building. Riding 1614 later, it kept to State St and Water St.

## 2026-11-27 — Bird's-eye: buses no longer fat seen from the drone (v1215)

- Reported: "busses on 5th avenue look fat" (by drone over 5th Av at E 41st St).
- Cause: at street level, each frame first put the camera at the overview (`placeCamera`, with `view.dist` 900 m set for the tiles), and the walker's or drone's camera only at the end. The buses, trains and planes measured their distance from that overview camera (in a test, 250 m up while the drone was 51 m up). The buses then got their far-off size boost, which widens them fully but lengthens them only 0.4×, so they looked about 3× too wide.
- Fix (www/js/bay3d.js, the frame loop): at street level the walker's or drone's camera is placed at the start of the frame too.
- Checked in headless Chrome over 5th Av with live MTA buses: the camera at bus-update time was 251 m up without the fix and 51 m with it. Every bus within 300 m is at real size.

## 2026-11-26 — Bird's-eye: 📍 Walk to… an address, along the sidewalk; underground stations no longer stand in the street (v1214)

- Asked: "I should be able to put in address and 'walk there on the sidewalk'".
- **📍 Walk to…** in the street-level bar (www/js/bay3d.js `openWalkTo`, `walkTo`, `ribbon`, `endRoute`; `stepWalk`; new www/js/streetroute.js):
  - Opens 🔍 Search's box (stations, the chart's places, OpenStreetMap addresses). Pick one and the way there is worked out along the streets.
  - The streets (`buildGraph`): every area's street file between here and there, plus a margin, joined into one graph. Junctions are OSM's shared points, and a loose end is tied to the nearest point within 15 m, because neighbouring files share only a few points. Motorways are left out.
  - The way (`route`): A* from the nearest street point to you to the one nearest the address.
  - The sidewalk (`sidewalk`): the way is cut into 3 m steps and moved to the right-hand sidewalk (half the roadway plus 2.6 m), mitred at corners. A step that lands in a building is drawn back toward the roadway until it's clear.
  - You're taken along it at the speed you've set, walking or by drone, looking 8 m ahead. A blue band shows the way on the pavement. The bar says "Walking to 100 West 18th Street · 1.1 mi to go", then "You've arrived" with ✓ Done.
  - An arrow key, ■ Stop or Esc gives you back the controls. A second Esc goes back up.
- **Street signs:** the East and West halves of one street are one street. At 5th Av on W 44th St the sign says "5th Av", and a corner of E 44th and W 44th says "44th St".
- **Search:** an OpenStreetMap address had no name of its own and showed as "100 · House", once per entrance. It now shows as "100 West 18th Street · Address", once (www/js/search3d.js).
- **Underground stations removed from the buildings:** OpenStreetMap maps some subway stations' whole concourses as buildings, and they were built as blocks across the street. Removed: 34th St–Herald Square, 59th St–Columbus Circle, Delancey St–Essex St, Chambers St–WTC (nyc-*.json), Metropolitan Av–Lorimer St (bk-williamsburg.json), and Powell St, Montgomery St, Embarcadero and both Union Square/Market Street footprints under Market St (sf-downtown.json). design/buildings/build_buildings.py now skips `layer<0`, `location=underground` and subway-station footprints.
- Checked in headless Chrome from 6th Av & W 44th St:
  - To the Empire State Building: 1,105 m down 6th Av and along W 34th St. It arrived, and the eye was never inside a building (164 samples). Before the station fix, 17 samples were inside the Herald Square "building".
  - Through the real UI, typing "100 West 18th Street": 2,097 m across two areas' street files, no wall hits, arrived. An arrow key handed back the controls.
- Test hooks: `__meDot.walkTo(r)`, `__meDot.inB(x, z)`.

## 2026-11-26 — Bird's-eye: drone at street level; ☁ Clouds from the satellite; the region panel shrinks (v1213)

- Asked: "now add the satellite cloud layer too. But also, for the click pillar feature. Once you're down there, I'd like to be able to drive around in drone view. Arrows should control forward, turn left, turn right, turn 180. Also, there should be a speed control. We should see street signs as we drive the drone", and "I should be able to shrink the window that selects regions, out of the way".
- **🚁 Drone at street level** (www/js/bay3d.js `droneTurn`, `stepWalk`, `eyeCamera`, `syncGbar`; the street-level bar):
  - A 🚶 Walk | 🚁 Drone switch. By drone, the camera follows a small quadcopter (its rotors spinning) from behind and above, looking down the street ahead. It starts 30 m up; drag down to climb or up to come down (10–220 m).
  - ↑ flies ahead. ↓ turns round (180°) where you are.
  - ← and → turn at the next corner ahead on your street, the way a driver means it. The bar says "Turning right at 7th Av · ↑ to get there", and at the corner the drone is put on the crossing and swings onto the cross street. With no corner ahead, it turns there and then.
  - The street-following from walking keeps the drone in the middle of the street; buildings stop it.
  - Street signs as when walking, out to 380 m by drone (220 m on foot); the bar names the street.
- **Speed control:** − / + in the bar (or the - and + keys): 4, 8, 16, 30 or 60 mph. Walking starts at 4 mph, the drone at 30; Shift doubles it. (Walking's old fixed Shift-to-hurry speed is replaced by this.)
- Checked in headless Chrome over Midtown: 80 m along W 44th St in 6 s at 30 mph. → pressed mid-block waited for 7th Av, 163 m on, then turned onto 7th Av heading uptown, with W 45th–50th St signs ahead. ↓ turned the drone round; + went from 30 to 60 mph.
- **☁ Clouds** (`satClouds`, `syncCloudBtn`, `updateClouds`; `#cloudbtn`):
  - Shows GOES-East's visible-light picture (NASA GIBS WMS, the newest, about 40 minutes old, a new one every 10 minutes), cut to the region's box in degrees like the radar.
  - Each pixel's brightness becomes cloud: ground (below about 0.33) shows through, and cloud is thick by 0.7, white where bright and grey where dark. It fades out at the box's edges.
  - Drawn as a deck 2,200 m up, fading in as you rise above 2,600 m. Hidden at street level and when riding.
  - The button shows the picture's time ("☁ Clouds Thu 10:40 AM"), from GIBS's `layer-time-actual` header on a tile.
  - The picture is daylight-only: at night it's black, and the button says "☁ Clouds · night". Off at first; remembered. Offline: "☁ Clouds · offline".
  - Test hook: `__clouds()`.
- **The region panel shrinks** (`miniPanel`, `#panelmin`): a small − in the panel's corner shrinks it to the region's name in one line. + (or a tap on the name) brings it back. Remembered. The compass rose moves up under it.
- Test hook: `__meDot.state`.

## 2026-11-26 — Bird's-eye: 🌧 Radar, the weather radar over the region (v1212)

- Asked: "Can we add the ability to superimpose the current weather on our region? How much would that cost in resources?", then "yes, build the radar overlay".
- **🌧 Radar** (www/js/bay3d.js `radar`, `syncRadarBtn`, `updateRadar`; button `#radarbtn` in www/bay3d.html):
  - Shows the national radar mosaic (NEXRAD base reflectivity, Iowa State Mesonet's composite, a new picture every 5 minutes) as a see-through layer over the ground and buildings: blue drizzle, green light, yellow moderate, red heavy.
  - The picture is one WMS image cut to the region's overview box in plain degrees (EPSG:4326), so it lines up with the scene's lon/lat mapping exactly.
  - The button shows the picture's time ("🌧 Radar Thu 10:50 AM"), read from IEM's n0q_0.json.
  - The layer is 60% opaque high up and fades to 30% close in, so the buildings still read. It's hidden at street level, aboard and riding, and below 250 m.
  - Images are fetched only while the radar is on: one ~100–300 KB image every 5 minutes, paused while the tab is hidden. Off at first; the setting is remembered. Offline the button reads "🌧 Radar · offline" and nothing is drawn.
  - Both IEM sources send `Access-Control-Allow-Origin: *`, so no relay is needed.
  - Test hook: `__radar()`.
- Checked in headless Chrome over New York during real rain (the yellow cells west of Jersey City and the lighter patch over Manhattan match IEM's own image); the picture refreshed from 10:45 to 10:50 between runs.

## 2026-11-26 — Bird's-eye: walking at street level, on the nearest named street; the street signs' CSS restored (v1211)

- Asked: "At street level, let me walk forward with the arrow keys. Also, street and any exposed crossings should be labelled as we walk around", and "Clicking on the column should bring you down to street level, but to the nearest actual named street".
- **Down on the nearest named street** (www/js/bay3d.js `nearestStreet`, `goGround`):
  - Tapping the pillar puts you on the nearest point of a named street within 400 m of your location.
  - You face along that street, in whichever direction is nearer the way the view was facing.
  - With no street data there (outside the New York areas with streets), you land on the spot itself, as before.
  - Checked with a location 21 m inside a Midtown block: you land on W 44th St.
- **Walking** (`stepWalk`, `walkKeys`):
  - ↑ walks ahead, ↓ walks back, ← → turn, and Shift hurries (1.6 m/s, or 7 m/s with Shift).
  - A building stops you 1.5 m from its wall, or you slide along the wall.
  - Walking within 25° of a named street's line turns you gently onto it and draws you back from its edge, so a long walk follows the street. Without this, an 11° error carried a 50 m walk into a gap between buildings.
  - Checked: starting 15° off W 44th St, the walker turned onto the street and ran 61 m along it; facing the buildings, the walker stopped at the building line.
- **Signs while walking** (`walkSigns`, `#groundtxt`): the bar names the street you're on ("On W 44th St"). Every corner within 220 m that you can see (no building between, by the footprints) gets a green sign at the height of a real street sign: the cross street, or "W 47th St & Broadway" off your own street.
- **Fix:** the street signs' CSS (`#streetsigns`) was deleted by mistake in v1210, when the dot's CSS was replaced by the pillar's. Since then the bus and train signs were drawn as unstyled text under the top-left panel. Restored.
- Test hook: `__meDot.where`.

## 2026-11-26 — Bird's-eye: street signs for trains; your location as a pillar, tap it for street level (v1210)

- Asked: "Show the street signs when following trains too", and "The blue dot that shows my location should be a vertical pillar, in 3d view. When you click on it, your perspective should be brought down to ground level".
- **Street signs for trains** (www/js/bay3d.js `signBus`, `crossingsAhead`): following or riding any train, not just a bus.
  - A subway's own sign reads "Under …", for the street it runs beneath (e.g. the D "Under W 53rd St", an R "Under 7th Av"). The signs show when following a train from above; the tunnel cab view still hides them.
  - A train not on a street (an embankment, a cut, a line slanting across the blocks) gets signs for the named streets a straight line ahead of it crosses, nearest first.
  - Checked in headless Chrome in Midtown: an R toward Forest Hills under 7th Av, W 56th–58th St and Central Park South ahead; an R toward Bay Ridge, W 53rd–50th St ahead.
- **Your location as a pillar** (`meDot`, replacing v1206's HTML dot):
  - A blinking blue 3D pillar with a white cap and a spreading ring at its foot.
  - Its size scales with distance from the camera, so it shows from miles up.
  - A faint copy draws through any buildings in front.
  - It is hidden in a helm view and underground.
- **Tap the pillar: street level** (`goGround`, `upAgain`; `#groundbar`):
  - The camera goes to 1.7 m at your spot, facing the way the view was.
  - Drag to look round; scroll to zoom the lens.
  - "◀ Back up" or Esc returns to the view you left. Riding, following and a flyover are ended or paused.
  - The tap is matched against the pillar as drawn on screen, top to bottom (18 px either side).
  - Test hooks: `__meDot.ground()`, `__meDot.up()`, `__meDot.atGround`.
  - Checked in headless Chrome with a real mouse click on the pillar (Times Square): street level on 7th Av, drag turned the view, Back up restored it.

## 2026-11-24 — Bird's-eye: street signs round a followed bus; a compass rose (v1209)

- Asked: "It should label the streets and cross streets as I follow a bus", and "put a compass rose in the upper left hand corner of the image, like for boats".
- **Street signs** (www/js/bay3d.js `junctionsOf`, `streetOf`, `updateStreetSigns`; CSS `#streetsigns`): while following or riding a bus, green-and-white signs like New York's are drawn on the view:
  - The street the bus is on, over the bus. This is the nearest named street run in the street data that lines up with the bus's heading.
  - The cross streets at the next four corners ahead, each sign at its corner.
  - Corners come from the street data (www/data/streets/, OpenStreetMap): points that two or more named ways share. Each town keeps `t.junctions` and its lane segments now carry their street's name.
  - Names are shortened as on the signs: "West 54th Street" becomes "W 54th St".
  - Signs only appear where a town's streets have loaded (the New York areas with streets), and not while the bus is underground.
  - Test hook: `__streetSigns()`.
- **Compass rose** (`#rose`): the boat chart's brass rose (app.js `_CompassRose`) in the upper left, under the places panel (or at the top when the panel is hidden). It turns with the camera's actual heading, so it reads true when following, riding or at street level. Tap for north up; drag round to turn the view. It is hidden inside AudioChart, which has its own. Test hook: `__rose()`.
- Checked in headless Chrome: following the SIM3 up 6th Av, the signs read "6th Av" over the bus and W 53rd–W 56th St at the corners ahead, moving on to W 54th–W 57th St as it went.

## 2026-11-24 — Bird's-eye: a "You" column in the Underway tables (v1208)

- Asked: "In the tables, there should be a column for distance from current location".
- **You** (www/js/bay3d.js `fillUnderway`; CSS `#underway .d.me`): each row's distance from your blue dot (v1206), in light blue, after Off. Rows within about 100 yards read "here". The column is shown only while you have a location fix inside the region.
- **Off** is again always measured from the middle of the view, whatever the sort (in v1207 it followed the sort).
- Checked in headless Chrome, New York trains tab, view downtown, emulated location in Times Square: Nearest gives 0.2 nm Off / 3.5 nm You; Near me gives 3.8 nm Off / 0.1 nm You.

## 2026-11-24 — Bird's-eye: sorting the Underway tables (v1207)

- Asked: "I would like to have sorting options in the tables for trains, boats, etc, to sort by proximity, or alphabetically".
- **Sort** (www/js/bay3d.js `sortChips` and `fillUnderway`; CSS `#underway .uwsort` in www/bay3d.html): a row of chips under ⛴ Underway's tabs, for every tab (water, trains, buses, air):
  - **Nearest**: nearest the middle of the view first. This was the old order for trains and buses; the water and air tabs are now strictly by distance too.
  - **Near me**: nearest your blue dot (v1206) first. Shown only while you have a location fix inside the region.
  - **A–Z**: by name, with numbers in numeric order and same-name vehicles nearest first.
  - Which rows are listed is unchanged (the 40 nearest buses, the 25 planes, the 12 AIS vessels); the sort changes their order. The Off column measures from the same place as the sort. Your own boat stays at the top of the water tab. The choice is remembered.
  - Chosen sort applies under the air tab's airport filters too, replacing their old "soonest first" order.
- Checked in headless Chrome, New York trains tab: each chip, with the view downtown and an emulated location in Times Square.

## 2026-11-24 — Bird's-eye: a blinking dot where you are (v1206)

- Asked: "I would like BirdsEye to place a blinking cursor or dot, at my current location, when I am in a region. For example, right now, I am in Manhattan".
- **You are here** (www/js/bay3d.js `meDot`, CSS `#medot` in www/bay3d.html): the browser's location (`watchPosition`) as a blinking blue dot with a spreading ring, over the ground where you stand. It is shown only while the fix is inside the region's overview box, so in Manhattan it shows in New York and not in Penobscot or Casco. It is hidden while riding a vessel or in the walker's eye. Tapping it flies the view to you. The browser asks for location permission when Bird's-eye opens. Without a fix, or outside the region, nothing is shown.
- Test hook: `__meDot.fix` and `__meDot.set(lon, lat)`.
- Checked in headless Chrome with an emulated location in Times Square (dot drawn there) and in Rockland (no dot in New York).

## 2026-11-22 — Bird's-eye: the Met, a walker's eye; the tour page: Brooklyn to the Met (v1205)

- Asked: "Taking subway, boat, and bus from cobble hill area of brooklyn to Metropolitan Art Museum", then "go with option 1, F train then Madison bus", "do a POV of the person doing the walking parts", "I expect we'll want to recursively improve the look of the MET", "the walks are too fast, slow them down", and "commit it and put it on the tour page".
- **The Met** (new www/js/landmarks3d.js; terrain3d.js buildTown draws any building with `lm` set through it):
  - It was missing from the Upper West Side's buildings (www/data/buildings/nyc-upper-west-side.json). It's added from NYC Open Data's building footprints (BIN 1083810, roof 26.8 m) with `lm: "met"` and the Fifth Avenue front's position.
  - Round 1: limestone; Hunt's central pavilion with three arched windows and doors, four pairs of columns on pedestals, the uncarved blocks over them, entablature and cornice; red, blue and gold banners; the steps; the two fountains.
  - Round 2: the wings along Fifth Avenue get a base, a cornice, two rows of windows and pilasters.
  - Design renders: design/pending/met-look/.
- **A walker's eye** (www/js/bay3d.js `__bay3d.walkEye`): the camera on the sidewalk at 1.7 m, looking where it's told, with place labels hidden. For the tour video's walks.
- **Test hooks** (bay3d.js): `__bay3d.liveShips` and `rideShip`, for picking a live ferry. The ferry leg was dropped from the video (no boat could be proven to be on the route the narration named), but the hooks stay.
- **The video** (design/pending/met-tour: record.mjs, shim.js, build.py), 1 min 13 s in Eric's voice:
  - An F train at Bergen St and pulling into 34 St–Herald Sq, from the cab. The cab's captions match the narration: the recorder sets the train's reported position on the frozen clock until the drawn train is where the narration says.
  - A walk along 34th Street past the Empire State Building, an M3 up Madison to 83rd Street, and a walk to the Met. The walks are cut into pieces at about walking pace.
  - The recorder restarts the page's train feed when it stops asking for trains. In the headless recording page, polling stopped after each fetch; whether real users see this is not yet checked.
  - The frames were recorded before this version number was set, so their footer reads v1204.
- **The tour page** (design/birdseye/site): "Brooklyn to the Met, by subway and bus" at the top, with a poster of the Met from across Fifth Avenue. The site's shell cache is now birdseye-shell-v8.

## 2026-11-22 — Pixel Watch app, first version for Penobscot Bay (no web app change: still v1204)

- Asked: run AudioChart on a Pixel Watch "without the phone, away from wifi", then "build the first version for Penobscot Bay".
- **wear/**: a standalone Wear OS app (Java, no AndroidX), working with the phone out of Bluetooth range: GPS, chart data and speech are all on the watch.
  - **Lookout:** looks six minutes ahead (0.25–1.5 nm). It warns once each for charted rocks, obstructions and wrecks within 0.1 nm of the course line, for land ahead, and for drying or under-1.5 m shoals. A second, urgent warning with a strong vibration fires under about 120 yards when the hazard is nearly dead ahead. Wording follows the web app's free sail.
  - **Anchor watch:** same rules as the web app's: alarm after 30 s outside the circle, repeat every 20 s, Silence for 5 minutes.
  - **Where am I?:** nearest named place and nearest charted hazard.
  - **Callouts:** GPS lost, and leaving or re-entering chart coverage. Speech plays on the alarm channel. It runs as a foreground location service, so it keeps going with the screen off.
- **design/watch/build_watch_data.py** packs a region into a 2 MB binary (wear/app/src/main/assets/penobscot-bay.bin).
- **Tested** on a Wear OS 7 emulator (AVD Pixel_Watch_45mm) with scripted GPS tracks at Halfway Rock. Speech was confirmed as real TTS audio.
- **Fixed during testing:**
  - rocks re-announced on every fix
  - "Land ahead" repeated as the speed wobbled (speed now smoothed, land remembered for a minute)
  - a burst of warnings after a GPS jump (speeds over 30 kn are now ignored)
- **Not yet:** overhead-cable warnings, and testing on a real watch (battery, speaker volume, GPS on the wrist).

## 2026-11-22 — The tour page's bus video re-recorded (no app change: still v1204)

- Asked: "re-record the video with Eric's voice", then "put it on the tour page".
- **The recording** (design/pending/bus-video/record.mjs):
  - VOICE= voices the narration through ElevenLabs (eleven.py) before the frames are timed to it.
  - It waits for an M104 only. One take picked an M5, which runs up Riverside Drive here, not Broadway as the narration says.
  - It clicks Live again if no buses arrive, since the page remembers being live and the first click can turn it off.
- **The take:** M104 bus 9638 up Broadway, recorded with v1204, so the bus drives in the middle of its lane.
- **The tour page:** the new take and a new poster (the Ahead view, passing a bus shelter), both served as `?v=3`. The site's shell cache is now birdseye-shell-v7.
- Full CI suite passes.

## 2026-11-22 — Bird's-eye: buses in the middle of their lane (v1204)

- Asked: "Now it's too far to the right. It should be in the middle of the lane" (v1203 put her beside the curb).
- **www/js/bay3d.js laneIndex:** each street's right-hand lane is worked out as streets3d.js draws it: from the last dashed lane line (or the double yellow) out to the curb. The bus drives down the middle of that, never nearer the curb than 1.4 m. On a one-lane one-way street, that's the middle of the road.
- On the Upper West Side's Broadway (4 lanes, 17.4 m), the bus's centre sits 5.9 m from the road's centre line, halfway between the dashed line at 3.2 m and the curb at 8.7 m (it was 4.7 m before v1203 and 6.8 m in v1203).
- Checked in the app: an M104 on Broadway and an M5 on Riverside Drive, from Behind, the Cab and the Drone.
- Full CI suite passes.

## 2026-11-22 — Bird's-eye: buses beside the curb (v1203)

- Asked: "move the bus over toward the curb" (reported: "the bus is a little too far to the left in its lane").
- **Cause** (www/js/bay3d.js laneIndex): a bus's lane position was worked out from the lane lines, which are drawn across the middle of the road. The curb is drawn at the road's full width, so on a wide street like Broadway the bus ran several metres out from it.
- **Fix:** the bus's middle is now 1.9 m in from the drawn curb, so its side is about half a metre off it. On a two-way street it still keeps at least 1.9 m right of the centre line. C&J coaches use the same lanes.
- Checked in the app on a live M104 on Broadway, from Behind and from the Drone.
- Full CI suite passes.

## 2026-11-22 — The tour page's bus video in Eric's voice (no app change: still v1202)

- Asked: "put the Eric version on the tour page" (after "he says 1/5th hundred instead of 15 hundred").
- **eleven.py** sends numbers written like "1,500" as words ("fifteen hundred"); line a was re-voiced.
- **The tour page**: tour/nyc-buses.mp4 is now the Eric version (the source is `?v=2`, so browsers and the CDN fetch the new file). The site's shell cache is now birdseye-shell-v6.
- Full CI suite passes.

## 2026-11-22 — The bus video in an ElevenLabs voice (no app change: still v1202)

- Asked: "try generating the video with one of their voices", then "use Brian".
- **design/pending/bus-video/eleven.py**: lists the account's voices and voices a narr.json through ElevenLabs (eleven_multilingual_v2). It reads the key from ~/.config/elevenlabs/key, which the user saved themselves, and never prints it. "M T A" is sent as "M.T.A.".
- **build.py** now takes NARR= and OUT=. bus-video-brian.mp4 and bus-video-eric.mp4 are the same footage in Brian's and Eric's voices; every line fit its shot, so nothing was retimed. Piper's pronunciation check doesn't apply to ElevenLabs, so the user listens for "M one oh four" and "M T A".
- Full CI suite passes.

## 2026-11-22 — Ted's Birdseye: a way to the tours (v1202)

- Asked: a way to the tour page from Ted's Birdseye's opening page, then "do both" (the opening screen and the app).
- **The tour page** (egilchri.github.io/birdseye/tour.html, source design/birdseye/site/tour.html) now has two tours: New York's buses (the v1201 video, tour/nyc-buses.mp4) above San Francisco Bay. The site's shell cache is now birdseye-shell-v5.
- **The opening screen** (design/birdseye/site/index.html): a "▶ Watch the tours" link under the loading bar. A tap on the link opens the tours; a tap anywhere else still skips into the bay.
- **In the app** (www/js/bay3d.js, Ted's Birdseye only): "🎬 Watch the tours" beside About AudioChart at the foot of the panel. It opens in a new tab.
- Full CI suite passes.

## 2026-11-21 — Bird's-eye: a video of New York's buses (v1201)

- Asked: "create a video that highlights recent improvements with the display of busses in Birdseye".
- **The video** (design/pending/bus-video/bus-video.mp4, 81 s, narrated): the Upper West Side from above with every city bus on it, the Buses table and its search ("harlem"), then riding an M104 up Broadway from the Drone, Side, Ahead, Behind and Cab views. It covers the streets and the mall, the MTA bus model, her destination sign, keeping right, and the curbs and the city's own sidewalk furniture.
- **How it's made** (design/pending/bus-video: record.mjs, shim.js, shape.py, build.py, from the live tour's method): a stopped clock stepped a frame at a time, the feeds replayed.
  - The followed bus is carried along her own route's line from the MTA's timetables (shape.py). The first take moved her in a straight line off her last report, and she drove through the blocks.
  - Chrome renders on the GPU (`--use-angle=metal`): SwiftShader took 7 s a frame over New York, the GPU 0.3.
  - The narration was Piper-voiced and pronunciation-checked ("a real M T A bus" said the A as "uh": reworded).
- **For it, in the app** (www/js/bay3d.js): test hooks `__bay3d.rideMover(id, mode)` and `__bay3d.leaveRide()`.
- Full CI suite passes.

## 2026-11-21 — Bird's-eye: parking meters, litter baskets, bus shelters, newsstands and subway entrances; an unheard boat said so (v1200)

- Asked: "add parking meters and trash cans to the sidewalks", "add newsstands and bus stop shelters to the sidewalks", "add subway entrances to the sidewalks", and of a sightseeing boat, "in the snapshot the boat is going 6.6 knots, so why doesn't it appear to be moving?".
- **Muni-Meters** (www/js/streets3d.js `furniture`): the city's parking pay stations, a grey box on its post with a blue band across the top and its screen and keypad to the sidewalk. One mid-block on each block face longer than 30 m, two on one over 70 m, kept off the lights and ramps.
- **Litter baskets:** the city's green wire-mesh baskets, open-topped, at each block's far corner by the crosswalk.
- **Bus shelters, the city's own 3,312:** from NYC Open Data's "Bus Stop Shelters" (NYC DOT).
  - Dark frame and flat roof, see-through glass at the back and one end, the lit advertising panel at the other, a bench inside.
  - Open to the curb, with a blue bus stop sign on its pole beside it.
- **Newsstands, the 361 licensed ones:** from NYC Open Data's "Newsstands" (Consumer and Worker Protection). The green kiosk, its roof overhanging, its window and magazines to the sidewalk.
- **Placement** (new www/data/streets/furniture-new-york-harbor.json, 126 KB, design/streets/build_furniture.py): each shelter and newsstand stands on the sidewalk of the street the city lists it on (the name matched, else the nearest street). Lights, meters, hydrants and baskets within 3 m are moved out of its way.
- **Subway entrances, the MTA's own 1,197:** from data.ny.gov's "MTA Subway Entrances and Exits: 2024", the stairs and street elevators of the stations "MTA Subway Stations" lists as underground. An elevated station's stairs go up, and the els draw their own.
  - **A stair:** its steps darkening down into the opening, green iron railings on three sides, and the two lamp posts at the top with their globes: green where you can go in, red where it's exit only. The black "Subway" panels are on the railings.
  - **A street elevator:** a glass cab, its grey frame and roof, its doors to the sidewalk.
  - Each stands on the nearest street's sidewalk; its top faces one way or the other along the street. The sidewalk furniture is moved out of the way.
- **A live boat not heard from** (www/js/bay3d.js `STALE_S`): a vessel is carried on from her last AIS report at her speed and course for five minutes at most. Louisa of the Seas's last report was 15 minutes old (out of the receivers' range, or her AIS off), so she stood still while her line said "6.6 kn on 201°M". Now a report older than five minutes says so: "not heard for 15 min (then 6.6 kn on 201°M)", and the card says the same. She has no wake and no course arrow while unheard.
- Checked in the app over Broadway at 96th St (its newsstands) and from the street beside an M104. The pieces were checked close up in a harness (design/pending/street-look/look.html).
- Full CI suite passes.

## 2026-11-21 — Bird's-eye: curbs, curb cuts, street lights and fire hydrants (v1199)

- Asked: "add real curbs to the sidewalks", "add curb cuts at the crosswalks", "add fire hydrants and street lights to the sidewalks".
- **Curbs** (www/js/streets3d.js): the sidewalks stand 15 cm over the roadway, as New York's do, with a granite face down to it and a granite top along the edge. The mall's edge has the same curb. A sidewalk now stops at the curb line of a street crossing from its side, and the far side of a T-junction runs on. The crossing street's own sidewalks take the corner. Before, the sidewalks ran flat under every crossing.
- **Curb cuts:** where each crosswalk lands, a concrete ramp 1.5 m deep down to the roadway, as wide as the crosswalk, with its brick-red warning pad at the foot and its sides walled. The curb is broken there.
- **Street lights:** New York's grey cobra-heads on tapered 9 m poles, the arm out over the roadway, about every 32 m along each sidewalk run, the two sides staggered, kept off the ramps.
- **Fire hydrants:** red with silver caps, near each block's corner just past the ramp. On a one-way street they're on the right side only.
- **Drawing:** lights and hydrants are instanced, two draw calls an area.
- **Buses:** a city bus in a drawn street rides on its asphalt (0.3 m over the ground), not sunk in it (www/js/buses3d.js).
- Checked in the app close over Broadway at 96th St and on its side streets, and from behind an M104.
- Full CI suite passes.

## 2026-11-21 — Bird's-eye: a search box in the Buses table (v1198)

- Asked: "In the bus table, it would be good to have a search filter".
- **Search** (www/js/bay3d.js `busSearch`, `busMatches`; bay3d.html `.bussearch`): a box over the route chips in Underway → 🚌 Buses. It shows the buses whose route, destination or number has each word typed in it, nearest first, 40 at most, on top of a route chip if one's picked. For example: "M104", "104", "SBS", "Harlem", "Broadway", "LaGuardia", "broadway harlem". Esc or × clears it.
  - The box is kept across the table's refresh every 2.5 s, so typing isn't interrupted.
  - Keys typed in it don't reach the view.
- **Rows:** each bus's row now says where she's bound first ("To West Harlem 129 St via Broadway · about 5 mph"), from v1196's destinations; the route is already in her name.
- Checked in the app: "harlem" found the uptown M104s and M7s, and kept focus through refreshes; "SBS" found the M60s and M86s; a nonsense word says no bus matches.
- Full CI suite passes.

## 2026-11-21 — Bird's-eye: trees and benches on Broadway's mall (v1197)

- Asked: "add trees and benches to the mall".
- **Trees** (www/js/streets3d.js `furniture`, `at`): London planes, the Broadway malls' street trees, about every 8.5 m down the middle of each half of a planted mall (where that half is at least 1.5 m wide; Park Avenue's and the parkways' malls too). Each has a grey-brown trunk and a broad crown of three lobes, a little different in size, turn and green.
- **Benches:** at each end of each block's mall the planting stops 4.5 m short, where the paving is, with a bench there: wooden slats on dark iron ends, along the street, its back to the roadway, facing in.
- **Drawing:** instanced (trunks, crowns, benches: three draw calls an area).
- Checked in the app from the drone over an M104 and from the street behind her on Broadway.
- Full CI suite passes.

## 2026-11-21 — Bird's-eye: each bus's own route and destination on her signs, and Broadway's mall green (v1196)

- Asked: "yes, show each bus's real route on its sign", then "make Broadway's center mall green".
- **The signs** (www/js/buses3d.js `signGeometry`, `drawSign`, the pool in `makeMtaBuses`): amber LED signs lit over her paint, on the 24 buses nearest the eye (within 220 m), each drawn again only when its bus or its words change:
  - Over the windscreen and in the curb-side window by the front door: her route and where she's bound, e.g. "M104 WEST HARLEM 129 ST via BROADWAY" ("via …" on its own line when it's long).
  - In her back window: her route alone.
  - Farther off, the painted sign is dark. It had read "MTA LOCAL" on every bus.
- **Where she's bound** (new www/data/buses/mta-signs.json, 24 KB; design/buses/build_mta_signs.py): each of the 345 routes' usual headsign each way, from the MTA's published timetables (static GTFS, the five boroughs' buses and the MTA Bus Company's). Bus Time's live feed gives a bus's route and direction, not her headsign. The short-turn trips (about 1 in 15, an M5 to Broadway-135 St) would need every trip's id (870 KB), so they show the route's usual sign. The destination is also on her card.
- Checked in a harness (design/pending/bus-look/look.html `?v=sign`, `signside`), then in the app on Broadway; round 1's side sign straddled a window pillar.
- **Broadway's mall** (www/js/streets3d.js `twinGap`, `mallTexture`): OpenStreetMap draws Broadway above Columbus Circle (and Park Avenue, and the parkways) as two one-way roadways, and each had a concrete sidewalk on its inner side, so the mall was grey. A one-way street whose same-named twin runs the other way on her left, 6-45 m off for at least 40% of her length, now has her half of the mall there: planted (grass, shrubs in mulch beds), a stone curb round it, ending short of each cross street at a concrete tip. Her roadway's inner edge is pulled in where the lane-count guess left the mall under 3 m a side; round 1's mall was a 2 m stripe. Checked from the drone and from behind an M104 on Broadway.
- Full CI suite passes.

## 2026-11-21 — Bird's-eye: New York's buses as MTA buses (v1195)

- Asked: "make the bus model look like a real MTA bus".
- **The bus** (www/js/buses3d.js `busPaint`, `paintedBox`, `cityBusGeometry`): a 40 ft low-floor New Flyer Xcelsior, most of today's fleet, had been drawn as five coloured boxes. Now:
  - **The body:** 12.2 by 2.59 m, the floor 0.3 m off the street, the roof at 3.0 m.
  - **Her paint, on one canvas:** white, with the MTA blue along the skirt sweeping up to the windscreen and a lighter stripe above it. The dark window band with white pillars. On her right, the front door ahead of the front wheels and the rear door past the middle, glass to the floor; on her left, the driver's window. The MTA roundel. A big windscreen under an amber destination sign, headlights, and a black bumper. At the back, the engine louvres, a small window and red tail lights.
  - **Close in:** wheels with hubs, the air conditioning's roof pod and an escape hatch, mirrors on arms, and the folded bike rack.
  - **Select Bus Service** (routes ending +) in their own blue, light-blue chevrons and "SELECT BUS SERVICE".
- **Detail by distance:** within 350 m each bus is the whole model; farther, just the painted body. Four instanced meshes, so 2,300 buses are still four draw calls.
- Improved in 2 rounds in a harness (design/pending/bus-look/look.html), then checked in the app riding an M104 on Broadway (Side, Ahead, Drone). Round 1's wheels were buried in the body and the bike rack stuck out like a shelf.
- Full CI suite passes.

## 2026-11-21 — Bird's-eye: a bus's Side view from the street, buses on the right, and real containers (v1194)

- Asked: "fix the side view so I can see the bus", then "in cab view sometimes the bus is on the sidewalk or on the wrong side of the street", then (from the helm of the tug Sarah Ann, pushing a deck barge) "please recursively improve the look of the containers… Also, some basic knowledge about how in the US, vehicles drive on the right side of the road".
- **Side, Behind and Ahead of a bus** (www/js/bay3d.js `streetCam`, `clearRun`, `inBuilding`, `footIndex`): from the street at a person's eye, not a drone's. Side had stood off 100 m abeam, and the roof grid's 25 m squares count most of a street as roof, so it rose 400 ft over the roofs and lost her. Now Side is 11 m across from her (her left, the open street), Behind 22 m and Ahead 26 m, checked against the buildings' own footprints; if a wall's nearer, closer in, or from her other side. Wider lens close in, so all 40 ft of her is in the frame. The ride bar says "From the street beside…".
- **Buses in their lanes** (bay3d.js `laneIndex`, `laneAt`; www/js/buses3d.js): a bus's GPS is good to 10-20 m, and she was drawn where it put her: across the double yellow, or on the sidewalk. Now a bus near a street going its way is put in its kerb lane (right of the yellow on a two-way street), square to the street, from the street data v1193 drew; where there's none (a turn, a bridge, outside the street areas) she's where her GPS has her.
- **C&J's coaches on the right** (buses3d.js `makeBuses`): their timetabled route is the road's middle line; each is now in her right-hand lane (a New York street's own lane where it's drawn, else 1.8 m right of the line). Checked the rest: the freeway traffic (traffic3d.js) already drove on the right, and the lane snapping above puts a city bus right of the yellow.
- **Containers** (www/js/ships3d.js `containerStack`, `containerMats`; www/js/livefleet.js `addBarge`): a deck barge's load had been one plain coloured slab per row, 12 m long. Now 40-footers (some high cubes, a few pairs of 20s), stowed one to three high in even tiers, centred on the barge. Each box has corrugated sides (44 ribs, lit and shaded), top and bottom rails and corner posts, a ribbed roof, a door end with its two leaves, locking bars and hinges (doors forward or aft, either way), rust streaks, and a colour faded a little differently from the next. The container ships' boxes are the same. It's still one instanced mesh, one texture set tinted per box. Improved in 3 rounds in a harness (design/pending/container-look/look.html): the rails too dark and heavy, all the doors one way, and the load too ragged for a barge.
- Full CI suite passes.

## 2026-11-20 — Bird's-eye: New York's streets, a Buses tab, and sharp ground under a ride (v1193)

- Asked: "Let's get back to following city busses. Let's pick one", then "recursively improve the various views of the bus. Like how the roads look", and "I can't find one. I will wait until you produce a table I can click like I do for trains".
- **🚌 Buses** (www/js/bay3d.js `fillUnderway`, bay3d.html): a tab of the Underway table of its own. New York's 3,500 city buses had been in 🚆 Trains, nearest first, burying the trains and hard to pick through. The 40 nearest the view; or a route's chip (the routes of the buses round about, the most first: M101, M4, M104…) for that route's, nearest first. Each row's Cab, Drone, Follow, Behind, Side, Ahead and ⓘ, as the trains'.
- **The streets** (new www/js/streets3d.js, in the armchair layer; www/data/streets/, design/streets/build_streets.py; regions3d.js `streets`): every road in New York's 20 building areas (Manhattan to Washington Heights, Brooklyn, Long Island City, Jersey City, Hoboken, Weehawken to Fort Lee; 32,000 from OpenStreetMap, bridges and tunnels left out) laid on the 10 m ground: asphalt (a little wear and patching in it) as wide as its lanes and parking, a concrete sidewalk either side, a two-way street's double yellow, white lane lines dashed 10 ft on 30 between lanes going the same way, edge lines on the expressways, and at each junction (where streets of different names meet) the markings stopping past the crossing street's kerb, with a ladder crosswalk there. Draped on the same 10 m ground the detail tiles draw, interpolated, a little above it; shown with that ground (close in, or riding), the areas within 2.5 km. Improved in rounds from an M60, an M116 and the M104 on Broadway: round 1's roadway and half the sidewalks faced down (unseen); round 2 had no junctions (the build hadn't asked OpenStreetMap for the roads' nodes), so the markings ran through the crossings; round 3, junctions by street name with the crossing street's width, the crosswalks where they belong.
- **The ground under a ride** (bay3d.js `updateTiles`): riding anything, the ground round her is the 10 m one. At a bus's cab (or any helm) the view's distance is set far, so the near ground had been the 40 m version: a bus drove on a green blur.
- Full CI suite passes.

## 2026-11-20 — Bird's-eye: close-approach warnings at the helm (v1192)

- Asked: "let's do the close-approach warnings now" (agreed at v1182: visual first, thresholds tight for New York's crowded harbor).
- **The warning** (www/js/bay3d.js `closeApproaches`, `showCpa`): at a vessel's helm (her wheelhouse, or an open boat's console), each boat within 2 nm making way is followed by where the scene has her (the live AIS boats and the timetabled ferries and cruise ships alike, every 2 s, smoothed; a jump, as a boat berthing, starts her again). Her closest point of approach (CPA) and the time to it (TCPA), both holding their course and speed. Boats lying at the piers or a dock, and boats keeping company, are left out. A pass inside 0.1 nm (185 m) within 6 minutes shows an amber line in the ride's panel: "⚠ Close quarters", her name, where she bears off the bow, how far, and how close she'll pass and when; inside 60 m within 2 minutes it's red and pulsing ("⚠ Danger"). The closest first, with how many more.
- **The radar** (www/js/cockpit.js): her blip ringed, amber, or red for danger.
- Nothing spoken yet (visual first, as agreed).
- Testing: `__bay3d.cpa()` lists the warnings; `__bay3d.cpaLimits({ m, s, dangerM, dangerS })` widens them to see one on a quiet evening. Checked in headless Chrome on live New York traffic at the real limits (one warning in 9 boats under way: Circle Line Staten I with Urban Journey, 137 m in 4½ minutes) and widened (the red line and ringed blip from the Guy V Molinari's helm). Full CI suite passes.

## 2026-11-20 — Bird's-eye: New Jersey's shore built up, and the Palisades as cliffs (v1191)

- Asked, with a screenshot from beside NY Waterway's Capt Mark Summers in Jersey City's Morris Canal basin: "Is that the New Jersey shoreline? Recursively improve them. Plus, are you depicting the Palisades?" It was: looking west from Liberty Landing Marina, where Jersey City's buildings stopped at the waterfront tile's edge (-74.045) and only trees and the aerial photo stood beyond.
- **Buildings** (design/buildings/build_town.py; OpenStreetMap footprints, heights from the `USGS_Lidar_Point_Cloud_NJ_SdL5_2014_LAS_2015` lidar, NAIP roofs, the New York palette, towers of 45 m and more in glass and stone by tower_palette.py), three new areas in www/data/buildings/index.json: Jersey City from Paulus Hook to Journal Square (9,192, the Journal Squared towers to 230 m), Weehawken, Union City and West New York (16,597), and Edgewater, Cliffside Park and Fort Lee to the George Washington Bridge (15,090, The Modern's two towers 150 m). Buildings across the Hudson in Manhattan's tiles' boxes dropped (clip_to_older.py: 2,522).
- **The Palisades** (asked): USGS's 10 m elevation has them, but smoothed into a 30-35 degree slope under the photo's trees, so they read as a wooded bank (and mirrored darkly in the river). Now, along OpenStreetMap's mapped cliffs (natural=cliff, 82 lines, 34 km of them the Palisades; design/cliffs/build_cliffs.py → www/data/cliffs/new-york-harbor.json, regions3d.js `cliffs`), the close-up ground within 60 m is steepened between its foot and its top (terrain3d.js `cliffDem`: the middle about three times as steep, the crest and the foot as they were), the steep part is faced with rock (bay3d.js `graded`: grey-brown diabase, rusty in places, in columns a few metres across) and kept clear of trees. Improved in rounds, looked at from the river at Edgewater, Englewood Cliffs and Weehawken: a dark band at first, then a wall, then the face widened. "The Palisades" is labelled on the crest at Englewood Cliffs and at Cliffside Park (www/data/landmarks.json).
- **Capt Mark Summers** (www/js/harborferries3d.js `NYW_DEST`): bound NEWBURGH/BEACON, she was drawn and named as an NYC Ferry boat; NY Waterway's now.
- Testing: `__bay3d.setView` stops the opening shot's slow sway (it had been turning the view it was given). Full CI suite passes.

## 2026-11-20 — Bird's-eye: the Circle Line boats as themselves, pilothouse and all (v1190)

- Reported with a screenshot of the Circle Line Brooklyn's helm (an open powerboat's console): "the boat in the snapshot I would assume has some sort of pilot house. Please recursively improve it".
- **Known by name** (www/js/harborferries3d.js `harborNamed`, livefleet.js): one of New York's known boats (Circle Line, the Staten Island Ferry, Seastreak, NY Waterway, Statue City Cruises) is drawn as herself from her name alone. Her AIS type had been needed; the Circle Line Brooklyn sends none, and was a 47 m "Vessel" drawn as a powerboat.
- **No open console over 18 m** (www/js/bay3d.js `atConsole`, `inWheelhouse`): a boat bigger than that, whatever she was taken for, has a wheelhouse at her helm.
- **Her pilothouse** (harborferries3d.js `excursionModel`, the Circle Line livery's `wings`): improved in rounds against the builder's specs (Gladding-Hearn, 2009: 165 by 34 ft, two passenger decks, "a center console plus port and starboard wing stations"), each looked at close up in a new harness (design/pending/circle-look: view.html, shoot.mjs) and then in the app. Round 1: she's in the right model, the wheelhouse view at her helm. Round 2: the narrow box (half her beam, set back) made wide, wing stations out nearly to her sides, a sun visor. Round 3: the wings glazed all round (they'd read as white blocks), the house moved to the front of the top deck. Round 4: the visor trimmed to the wings; checked in the app from her helm and abeam. Her sidelights moved out to the wings' ends.
- Full CI suite passes.

## 2026-11-20 — Bird's-eye: the Staten Island Ferry's slips (v1189)

- Asked: "draw the Staten Island ferry slips".
- **The slips** (www/js/bay3d.js `SI_SLIPS`): Whitehall's three side by side along the terminal's 95 m water face (its outline in OpenStreetMap; the ferry route ends in the middle one, the boats coming in on 348°), St. George's four where OpenStreetMap's four approaches end, in the notches of the terminal's saw-tooth face, fanned as it is. Their fender racks are the Maine slips' (vessels.js `ferrySlipModel`, new option `bridge: false`: no transfer bridge or lift gantry out on the water, those being inside the terminal buildings), sized for 95 by 21 m boats. The racks join the piers' searches as breakwaters: other boats keep off them. v1187's OpenStreetMap docks at the two terminals are left out for them.
- **The boats in them**: a Staten Island boat stopped within 160 m of a slip lies in it, her end at its head (double-ended: whichever end her heading has toward it).
- Checked in headless Chrome: Sandy Ground in Whitehall's slip 2, Sen. John J. Marchi in a slip at St. George. Full CI suite passes.

## 2026-11-20 — Bird's-eye: New York's ferries in bow-first (v1188)

- Asked: "make the ferries dock bow-in".
- **Bow-in** (www/js/bay3d.js `findBowBerth`): a live ferry stopped at a dock stands square to its face, her stem a metre off it, her hull out over open water clear of the other piers, at the face and place nearest where she reported. When she sends an AIS heading, that picks the face (her bow the way it has her). Where no face is wide enough to come in to, she lies alongside as in v1187.
- Checked in headless Chrome: 18 stopped boats berthed; NY Waterway's Adm Richard E Bennis nosed in at the Midtown/West 39th Street terminal; a Staten Island boat laid up end-on to her pier at St. George. Full CI suite passes.

## 2026-11-20 — Bird's-eye: New York's ferry docks, and ferries at them (v1187)

- Asked: "Don't the ferries have docks to go to?", then "now draw the ferry docks in New York".
- **The docks** (www/data/docks/new-york-harbor.json, design/docks/build_nyc_docks.py): from OpenStreetMap, the piers and floating landings within 80 m of New York's 66 ferry terminals, less those a building tile already draws (DUMBO, Williamsburg, Hoboken, Paulus Hook, Midtown...): 65 pieces at 19 terminals, and 7 landing floats (30 by 9 m, across the boats' way in, at the end of the ferry route) where a terminal has no dock mapped. Drawn as the towns' piers are (terrain3d.js buildTown).
- **Ferries at them** (www/js/bay3d.js `dockSets`, `FERRYISH`): a live ferry, passenger or sightseeing boat stopped within 70 m of a dock lies alongside it (findBerth, as Maine's timetabled ferries at their landings), on open water clear of the other piers; looked for again with each report. The docks also join the piers' searches (pierSegs: boats underway stop short of them; deckAt).
- Checked in headless Chrome: 17 stopped ferries berthed (NYC Ferry, Seastreak, NY Waterway, three Staten Island Ferries at Whitehall and St. George); boats with an end ashore down to 11 of 115 stopped. Full CI suite passes.

## 2026-11-20 — Bird's-eye: New York's city buses, live (v1186)

- Asked: "Is there a feed for MTA busses?", "I'd add them for local color", "MTA bus key installed", "You can do it now".
- **The relay** (relay/ais/worker.mjs `mtabus`, core.mjs `trimMtaBuses`; deployed to birdseye-relay): `GET /mtabus?bbox=` from MTA Bus Time's GTFS-realtime vehicle positions on the key `MTA_BUS_KEY`, asked at most every 30 s (Bus Time's limit) by the `trains` object however many ask, kept in memory. About 3,500 buses citywide at midday, 570 on Manhattan's routes. relay/ais/README.md updated.
- **The buses** (www/js/buses3d.js `makeMtaBuses`): with 📡 Live in New York, every city bus at her own GPS place, white with the MTA's blue band, all one instanced mesh (one draw call). Each runs from where she's drawn to her newest report over the time between reports, so she's about half a minute behind but on her street; a straight run on from a report had cut corners through the blocks. Her height: the ground, or a big bridge's deck when she's going its way. Her card (🚌): route, bus number, speed between her last two reports (a jump faster than 45 mph is her GPS, not her), heading, last report, source. Follow, Drone, Side and her driver's seat (v1184's coach cab), her sign her route and her way ("M104 · uptown": Manhattan's grid; elsewhere by the compass; the feed doesn't say where she's bound). The Live button counts them apart: 🚆 trains, 🚌 buses.
- `withBuses` takes any number of bus layers (C&J's and the MTA's).
- Checked in headless Chrome: 3,474 buses in; an M101 heading 209° down Lexington (Manhattan's grid), an M104 uptown on Broadway from her cab and from beside her. On a curving road (an M4 at Fort Tryon) the straight run between reports can still cross a corner of a block or a park. Full CI suite passes.

## 2026-11-20 — Bird's-eye: stopped boats off the bank (v1185)

- Reported with a screenshot: "It looks like the ferry in the snapshot is beached" (NY Waterway's Sen Frank Lautenberg at a Brooklyn landing, her bow up the bank).
- **Off the bank** (www/js/bay3d.js `shoveOff`): a live vessel that's stopped (under 1 kn), where her report and heading put one end of her on land and the other in the water, is moved the least that has her afloat: along her length up to 40 m (a ferry bow-first at a landing), else sideways up to 20 m (a ship over the corner of her wharf). New York's landings' floats and wharf edges aren't in the elevation data, and her antenna isn't at her middle. Looked at again with each report, or as she swings 5°.
- In New York's live fleet, 16 of 141 stopped vessels had an end ashore; after, 5 of 146 (three container ships at Port Newark longer than a 40 m move can help, a tug with her barge, a sightseeing boat). `__live()` now gives each vessel's ends (bowDry, sternDry) and her shove. Underway vessels are left to reachOf, both ends ashore to ashoreAt.
- The real fix is still to come: New York's ferry landings themselves, drawn, with a ferry at one lying at her dock. Full CI suite passes.

## 2026-11-20 — Bird's-eye: a coach's own cab (v1184)

- Asked: "give the bus a proper wide windscreen".
- **The coach's cab** (www/js/cockpit.js kind `bus`, www/bay3d.html): one wide windscreen with no post down the middle (v1183 had lent her a train's cab), thin corner pillars, the roof's edge and the sun visor over her driver, her two mirrors hanging at the top corners, her big flat wheel low on the left over a low dash, a speedometer to 80 mph and the amber line of where she's bound. The wheel turns as she turns (buses3d.js `turn`, her rate of turn eased).
- Checked in headless Chrome crossing the GWB, desktop and phone (on a phone the wheel isn't drawn; the mini-chart sits over the sign's end, as in the trains' cabs). Full CI suite passes.

## 2026-11-20 — Bird's-eye: C&J's coaches from New Hampshire into New York (v1183)

- Asked: "add scheduled busses coming in to Manhattan", "How about the C&J coming from Boston/NH?", "I'd be coming from Seabrook".
- **C&J's coaches** (www/js/buses3d.js, new; www/data/buses/nyc-cj.json): Dover, Portsmouth and Seabrook NH to the Port Authority Bus Terminal (Gate 36) and back, on C&J's timetable effective October 14, 2025 (southbound due 11:50am and 4:50pm daily, 9:35pm Fri and Sun; northbound leaving 12:45pm daily, 6:00pm except Sat, 7:30am Sat to Mon). At the scene's clock, with 📡 Live, as the trains are: each comes into the bay on I-95 at Port Chester about 65 minutes before she's due. A white coach with a navy skirt; a card (🚌), Follow, Drone, Side, and her driver's seat.
- **Her road is inferred**: C&J doesn't publish it. The New England Thruway, the Bruckner and the Cross Bronx, the George Washington Bridge, US 1/9/46 and the Turnpike's eastern spur, NJ 495 down the helix, the Lincoln Tunnel and the terminal's ramps. That's the way Peter Pan's Boston-New York express is drawn in its own GTFS (2024): the terminal's bus ramps join the tunnel. Built from OpenStreetMap's highways with the parkways barred (design/buses/build_cj.py). Her pace is a guess too: 16 m/s on the road, 12 in the tunnels, 6 on the ramps.
- On the GWB she runs on the bridge's deck (bridges3d.js's road decks), out of sight in the Lincoln Tunnel and under the apartment houses over the Trans-Manhattan Expressway. Her road is kept clear of the trees placed from the aerial photo's green, as the railway's is: on the Turnpike her cab had looked into a forest.
- The bus mover rides with the trains (`withBuses`: bay3d.js's `rail` is both): the Live count, the Underway list, the cards, the views. `__bay3d.buses()` and `busTimes()` for testing.
- Checked in headless Chrome at 11:20, 11:24, 11:40 and 12:57: on I-95, on the GWB's deck among its traffic, on the Turnpike, and northbound on US 46. Full CI suite passes.

## 2026-11-20 — Bird's-eye: the harbor radio at an open boat's console too (v1182)

- Asked: "add the radio button for the console too".
- **📻 Radio at the console** (www/js/bay3d.js `atconsole`, www/bay3d.html): at the helm of a launch or a power boat in New York Harbor, the 📻 button now shows as it does in a wheelhouse, and opens the same harbor radio feed. It goes when you leave her helm (Drone, Stern, Leave).
- Checked in headless Chrome aboard the power boat World Cat and the launch Driftmaster: shown at the helm, gone in Drone. Full CI suite passes.

## 2026-11-20 — Bird's-eye: the console's CH 16 set opens the harbor radio (v1181)

- Asked: "make the CH 16 display on the console open the radio too".
- **The VHF set** (www/js/bay3d.js, www/bay3d.html): in New York's wheelhouses, a click on the console's CH 16 set opens the harbor radio feed, as 📻 Radio does. It lights green under the pointer. Elsewhere it's still just for show. On a phone the set isn't drawn, so the 📻 button is the way in.
- Checked in headless Chrome with a real mouse click at the helm of the tug Fells Point. Full CI suite passes.

## 2026-11-20 — Bird's-eye: live harbor radio in New York's wheelhouses (v1180)

- Asked: "I want to be able to listen on channel 16, while I'm in helm view, for a tug."
- **📻 Radio** (www/js/bay3d.js `HARBOR_RADIO`, www/bay3d.html): in a wheelhouse in New York Harbor, next to the horn. It opens Broadcastify's "Northern NJ and NY City Area Marine" feed (17329, a volunteer's scanner: the Hudson, the East River, the harbor, Newark Bay, Raritan Bay; the Coast Guard, tugs, ferries) in a new tab, so the radio plays while you stay at the helm.
- A link, not played in the page: Broadcastify's audio inside another app needs their licence. The feed runs about 30 s behind, and its page doesn't list its channels, so channel 16 is likely but not confirmed. New York's tugs talk mostly on 13 (bridge-to-bridge) and 14 (the Coast Guard's harbor traffic service).
- No other bay has a feed: Boston's (34710) no longer loads, SF Bay's was deleted, Maine has none on the coast. Another bay's feed is one line in `HARBOR_RADIO`.
- Checked in headless Chrome at the helm of the tug Fells Point: the button shows and opens the feed. Full CI suite passes.

## 2026-11-20 — Bird's-eye: the radar's sweep lights its echoes (v1179)

- Asked: "are the radar displays just play, or do they accurately reflect ships in the area?", then "make the sweep light them up".
- **Echoes lit by the sweep** (www/js/cockpit.js, www/bay3d.html `ckEcho`/`ckLand`): each target and each land echo flashes as the beam's leading edge crosses its bearing, then fades through the rest of the 4 s turn, as on a real scope. Before, every echo was lit all the time.
- The beam and every echo run on the page's clock (Web Animations `startTime`), so an echo redrawn every half second keeps time with the beam. CSS delays alone drifted by a frame or more on each redraw, and in headless Chrome the echoes lit up behind the beam.
- Checked in headless Chrome from the tug Fells Point in New York (live AIS): the land and the targets brightest at the beam's leading edge. Full CI suite passes.

## 2026-11-19 — Bird's-eye: a real radar, rain on the glass, barges' lights; the window compass gone (v1178)

- Asked: "keep improving the tug and ferry helm views", and "why is there a compass there if it already shows the heading in that dark meter with the green lettering".
- **The compass off the window** (www/js/cockpit.js): a third copy of her heading (the green readout, the overhead HEADING repeater), over her bow. A real wheelhouse keeps a magnetic compass as the backup if the electronics fail, but here it only cluttered the view.
- **A real radar** (www/js/bay3d.js `radarPicture`): head-up, out to 1.5 nm: the boats round her (live AIS, the timetabled ferries) as bright targets, the land's echo from the chart's water (48 bearings by 16 ranges, every 2 s). From the Guy V Molinari off the Battery: Lower Manhattan's and Brooklyn's shores; from the Alexandra, Sandy Hook to the southwest. Bigger on the console, to be read.
- **Rain on the glass**: drops on the windows in the rain, thinned as the wipers pass.
- **A barge's running lights** (www/js/livefleet.js): red to port, green to starboard at her far end, with a glow to be seen 100 m off at night.
- The barges' lights show in the boaters' helm view too: AudioChart's release. Checked in headless Chrome on New York's live AIS. Full CI suite passes.

## 2026-11-19 — Bird's-eye: tugs with their barges, and a compass you can read (v1177)

- Asked: "keep improving the tug and ferry helm views", and "what is that shape with the letter E on the windshield?"
- **Tugs with their barges** (www/js/livefleet.js `towOf`, `addBarge`): a tug pushing ahead (AIS status 12) has her barge ahead of her, her bow in its notch; one towing astern (11) has hers 90 m astern on her hawser. About a dozen in New York at a time. The barge: a raked black box hull, a rust-red deck, and one of three loads by her MMSI (a hopper of stone, a tank barge's pipes and pump house, a deck barge's containers). From the Erin Elizabeth's wheelhouse at 10 kn in Buttermilk Channel: her hopper barge ahead under the windows.
- **Her length, not the pair's**: many give the tug and barge together (the Buchanan 12 "182 m", an ATB's 147 m) and were drawn as tugs that size. Over 45 m a tug's now 32 m and the rest is her barge.
- **A towing vessel is a tug**: pushing ahead or towing astern is a towing vessel's status, so one with no type given (the Erin Elizabeth, the Alexandra) is drawn as a tug, not a ship 89 or 138 m long.
- **The compass plainly a compass** (www/js/cockpit.js `compassDrum`): its card reads her heading in full every 10° (190, 200, 210…; N E S W in red), with a mark between, a COMPASS plate under it, and a bracket to the post. It had shown a lone "E" in a capsule.
- The barges show in the boaters' helm view too (livefleet.js is shared): AudioChart's release. Checked in headless Chrome on New York's live AIS. Full CI suite passes.

## 2026-11-19 — Bird's-eye: her windows turn with you, and her horn (v1176)

- Asked: "keep improving the tug and ferry helm views".
- **Her windows turn with you** (www/js/cockpit.js `wheelFrame`, `bowAt`): the posts are hers, so as you look round they slide by (a strip of panes three screens wide, moved by how far you've turned); they had stayed put on the screen while the harbor turned behind them. The wipers and the compass are on her front windows, so they go with them and are gone past 60°; the deckhead and the sill stay overhead and underfoot. From the Fells Point at 40° to port, her bow off to the right; at 100°, out her side windows, her own deckhouse alongside.
- **Her horn** (📯 Horn beside Leave, in a wheelhouse; www/js/bay3d.js `hornStart`/`hornStop`): hold it for a long blast, tap for a short one. Made in the browser, no sound file: three reed-like tones through a low filter, a tug's or a pilot boat's higher and brassier, a ferry's or a ship's deeper.
- Maine's ferries too: AudioChart's release. Checked in headless Chrome (the horn sounds while held and stops on release, no errors; it can't be heard there). Full CI suite passes.

## 2026-11-19 — Bird's-eye: a steering compass, the console's glow in the glass, a searchlight (v1175)

- Asked: "please resume those other items" (offered after v1174: a lit compass, the screens' glow in the night glass, her searchlight).
- **The steering compass** (www/js/cockpit.js `compassDrum`): on the middle window post, a drum card read from behind, a mark every 5°, N E S W in red and the tens of degrees, her heading under the red lubber line; lit amber at night.
- **The console's glow in the glass** at night: the radar's green, the radio's amber and the console's red, faint and low in the panes.
- **Her searchlight** (the 🔦 Searchlight button beside Leave, at night in a wheelhouse): a pool of light on the water 50 m off where you look, and the beam from over your head down to it.
- Checked in headless Chrome from the tugs Margaret Moran (by day, the compass at 087° by E) and Fells Point (at night, 312°, searchlight on). Full CI suite passes. Maine's ferries too: AudioChart's release.

## 2026-11-19 — Bird's-eye: the wheelhouse by night, and wipers in the rain (v1174)

- Asked: "keep improving the tug and ferry helm views".
- **At night** (www/bay3d.html, body.night): a wheelhouse kept dark to see out, as one is. Frame and deckhead near black, the console in shadow with a little red light along its top, the wheel dim, the radio's display amber, the plotter in its night colours, heading and speed glowing. From the JRT Moran under the Verrazzano at night: the bridge's lights ahead, the dark harbor.
- **In the rain** (www/js/weather3d.js toggles body.raining; www/js/cockpit.js `.wipe`): the wipers sweep. They're their own elements now, not part of the stretched frame drawing, so they keep their shape; parked along the foot of the pane otherwise.
- Maine's ferries too: AudioChart's release. Checked in headless Chrome at night and in daytime rain. Full CI suite passes.

## 2026-11-19 — Bird's-eye: the search button says Search (v1173, Bird's-eye only)

- Asked: "I can't find the search box". The 🔍 in the bar along the top (between Live and ✨ Find; or the / key) was a bare magnifying glass; it's "🔍 Search" now (www/bay3d.html #searchbtn). Only in the armchair bays, so Bird's-eye's version alone.

## 2026-11-19 — Bird's-eye: New York's tugs and ferries, from their wheelhouses (v1172)

- Asked: "I am talking right now about tugboats and ferries in New York Harbor".
- **Her foredeck in the windows** (www/js/bay3d.js `WH_FOV`, `helmPitch`): a wheelhouse's view is wider now (62° high, was 50°), and tips down until her stem is over the console. Her deck at the stem is taken 70% of the way down from the eye (a 28 m Moran tug's is 5.6 m under 7.9; 55% had left her bow under the sill). From the JRT Moran's wheelhouse: her black bulwark and red foredeck; from the Staten Island ferry's bridge, 50 ft up: her bow, the Verrazzano, St. George.
- **Live through a missed answer** (`liveGrace`): one failed poll of the relay had dropped every ship in the bay, and with her the one you were riding (twice in testing, from the Samuel I. Newhouse's bridge). Now they're kept two minutes while Live says offline; turning Live off still clears them at once. Maine's bays too: AudioChart's release.
- Checked in headless Chrome on New York's live AIS: tugs JRT Moran and Margaret Moran, the Staten Island ferry Samuel I. Newhouse, NY Waterway's Henry Hudson. Full CI suite passes.

## 2026-11-19 — Bird's-eye: a ship's wheel, not a toy's (v1171)

- Asked: "See the snapshot. The steering wheel looks like a toy" (the Michael Miller's wheelhouse: a small flat wheel in the row of instruments).
- **The wheel** (www/js/cockpit.js `bigWheel`): big and close, as from behind it, its foot below the view, standing in front of the console: a shaded wooden rim with brass bands where the spokes pass through, eight tapered spokes with turned handles beyond the rim, a brass hub and cap, a shadow under it; turning as she turns.
- **The console laid out round it**: the radio, radar, her heading, course and speed and the throttles to its left; the plotter to its right (not while her chart's up: that's the plotter). On a phone the wheel stands left of the middle, her heading and speed beside it, the wheel cut at the console's foot (it had run under the bar of buttons).
- The schooners' helm titles: "At the helm of the Bowdoin" (it read "a bowdoin").
- Checked in headless Chrome, desktop and phone, from the tug Maddie K's wheelhouse off Sunset Park. Full CI suite passes.

## 2026-11-19 — Bird's-eye: helm views, round two (v1170)

- Asked: "keep recursively improving the helm views". Looked at in turn (headless Chrome, live AIS, desktop and a 412×915 phone): the Staten Island ferry, a tug in the Kill Van Kull, a power boat off Ambrose, a sailboat and the pilot boat at their piers, Maine's ferry Captain E. Frank Thompson.
- **An open boat's console** (www/js/cockpit.js 'console'; bay3d.js `atConsole`): a launch's or a power boat's helm had put the camera inside her cabin model (a black screen) or showed half a screen of flat grey deck. Now her model's hidden while you're at her helm, and you stand at a centre console: her white foredeck and bow rail ahead (turning off as you look round), a low tinted windscreen, the dash in white gelcoat with her compass (its card turning), a screen with speed and course, a stainless wheel, a throttle. Hiding her model no longer reads as "she's gone" and ends the ride.
- **Looking out over her bow** (`helmPitch`): from a working vessel's wheelhouse the view now tips down so her stem shows just over the console (a tug's foredeck had sat below it); the wheelhouse console is lower, its windows deeper. The Fort Schuyler's dark bow and bitts, the Captain E. Frank Thompson's red-striped bow.
- **Rate of turn read right** (`rotDpm`): AIS's −128 ("not known") had put the Staten Island ferry's rudder indicator hard to port; ±127 is "turning, rate not given". Now degrees a minute, for the rudder indicator and the wheel.
- **On a phone**: the cockpit rises above the bar of buttons along the bottom (it had covered the console); three panes held upright instead of four slats; the console one row (heading, course and speed, wheel, throttles) beside the chart, not a grid spilling into the windows; "CH 16" no longer wraps.
- For testing: `__bay3d.rideTest(re)` rides the first vessel in view whose kind, model or name matches; `__bay3d.nestInfo()`.
- AudioChart's release too (Maine's ferries, boaters' phones). Full CI suite passes.

## 2026-11-19 — Bird's-eye: a loading list, and the wheelhouse made over (v1169)

- **The loading list** (asked: "some visual way to trace the loading process ... track progress"; www/js/bay3d.js `LOAD`, www/bay3d.html #loadlist): opening a bay, a card lists each stage in order (elevation, the aerial photo's pieces, the chart's names and buoys, bridges, planes and trains, railway tracks, freeways, the airport, buildings, close-up ground, Live) as waiting, under way (spinning) or done (ticked), or failed, with its count (990 names, 13,880 track pieces, 10 building areas, 185 ships · 837 trains); a bar and a percentage for the whole. It goes 2.5 s after the last is in (45 s at most); later loads, a close-up's, keep the small pill. L shows it again. In Maine's bays its Live row is "Live: ships".
- **The wheelhouse made over** (asked: "Please recursively improve helm views such as the one in snapshot", the Hornblower Freedom's: six thin full-height bars like a cell's, labels cut in half behind them, nothing of her own boat, half a console):
  - Four panes with rounded corners between heavy posts, under a deckhead, wipers parked along their feet, a little light on the glass (www/js/cockpit.js `wheelFrame`).
  - Her own bow ahead, for a vessel whose model has no wheelhouse of its own: a tug's red deck and black bow fender, a ferry's grey and white, a workboat's yellow rail; it slides off to the side as you look round, gone past 70°, and rises and falls as you look up and down (`bowSvg`). A ship whose model has a wheelhouse (cargo ships, tankers, cruise ships, the harbor ferries) shows her real foredeck instead: from the Zim Atlantic's bridge, her containers.
  - Overhead repeaters: a rudder indicator and her heading.
  - The console filled: VHF on channel 16, the radar (her heading line on it), heading, course and speed, the wheel (turning with her rate of turn), two throttles marked ahead and astern, a chart plotter.
  - Names over the glass rather than behind its posts (they stop at the console).
- **Her heading, if it can be believed** (`aisHead`): a vessel making 2 kn or more on a course over 70° from her reported heading is drawn, and looked out of, along her course. The Hornblower Freedom reported 319° making 5.6 kn on 167°; her helm view had looked astern.
- AudioChart's release too (both show in boaters' Bird's-eye). Checked in headless Chrome: New York's load step by step, and the tug Red Hook, the Seastreak ferry Commodore and the Zim Atlantic from their helms; Penobscot's load, clean, with its live ships. Full CI suite passes.

## 2026-11-19 — Bird's-eye: a warmer picture (v1168)

- Asked: "do 5 next, the warmer picture" (the last of the opening screen's list).
- **The aerial photos graded** in the ground's own shader (www/js/bay3d.js `graded`, applied where `seabed` was a no-op outside Empty Bay): a little more colour (×1.22), a little more contrast about a mid-grey (×1.18), warmer (red ×1.1, blue ×0.86). The USDA and USGS photos had come out cool and flat under the tone mapping. No pass of its own: free.
- **A little brighter**: the tone mapping's exposure 0.62 (was 0.55): buildings, bridges and boats with the ground.
- **More light on the water**: a little more of the sky in it (its Fresnel base 0.06, its reflection 0.84, from 0.04 and 0.78).
- **A warmer haze** toward the horizon: the sky's horizon colour, which the haze takes, tinted warm (red ×1.1, blue ×0.86), night or day alike.
- In every bay, Maine's too (AudioChart's release as well). Checked in headless Chrome at 1 pm against v1167: New York's opening shot, SF's, Penobscot from over Rockland (the grade eased once, its autumn reds too strong at ×1.28). Full CI suite passes.

## 2026-11-19 — Bird's-eye: a ship's or a tug's helm in her wheelhouse (v1167)

- Asked: "The helm of a tug or ship should look like you are peering out from the pilot house".
- **The wheelhouse** (www/js/cockpit.js 'wheelhouse', www/bay3d.html): riding a working vessel's or a ship's Helm, you look out through her wheelhouse's front windows, between their posts, under her white deckhead; below them her console: the radar sweeping (contacts on it), her heading and speed in green, her wheel, two throttles (forward as she makes way).
- Which (www/js/bay3d.js `inWheelhouse`): tugs, pilot boats, ferries (the Maine State ferries and Casco Bay's too), cruise ships, cargo ships, tankers, cutters, trawlers, scallopers, dredgers, research, supply and cable ships. An open boat, a sailboat, the schooners and your own boat keep their open helm.
- The cockpit's drawing is fetched the first time a wheelhouse is wanted, so a boater's Maine bay has it too (it had come only with the armchair layer): this is AudioChart's release as well.
- Checked in headless Chrome on New York's live AIS: the tug Jonathan C Moran in the Kill Van Kull, from her helm. Full CI suite passes.

## 2026-11-19 — Bird's-eye: names you can read, a quieter arrival, and the Manhattan Bridge's approaches (v1166)

- Asked: "do 3 and 4 next" (of the opening screen's list).
- **Names you can read** (www/bay3d.html, www/js/bay3d.js): a wider, softer dark halo round every name; a town's or neighbourhood's on a soft dark backdrop; a little more room kept between names; from far off (12 km and more) fewer names (16 at most) and the bay's small place names left out (its towns, bridges and waters stay); the names now over the live marks, not under them. In every bay, Maine's too: so this is AudioChart's release as well.
- **A quieter arrival** (the armchair bays' opening shot, v1165): the towns' list folded to its title and the bay switch, unless you've opened it before; the help line gone after 8 s or once you begin. Live's own flash when it first comes on marks the ships only; ✨ Find (or F) still rings the planes and trains too (600 red rings had been over New York's opening shot). The help line's "Level (T) for the horizon" now reads "⤒ Level (or the T key) to look out at the horizon".
- **Fixed**, reported with a snapshot of a B/D train on the Manhattan Bridge, her rear cars stepping down toward the water: the track on the bridge followed its road deck, and at the bridge's ends the deck's own ramps fall at 13%, and the approach viaducts' pieces stood at an ordinary el's height, 30 m lower. Now an el's track falls at 3.5% at most along it (www/js/track3d.js `gradeLimit`), and an el's piece joined to a higher one comes down from it at that grade, through a chain of them (`rampDown`): the Brooklyn approach descends 44, 43, 41 … 30 m and on to DeKalb Avenue as one viaduct.
- Checked in headless Chrome: New York's opening shot and whole bay; the Manhattan Bridge's Brooklyn approach measured and seen. Full CI suite passes.

## 2026-11-19 — Bird's-eye: an opening shot worth the look, and the trains quiet from afar (v1165, Bird's-eye only)

- Asked of the opening screen (New York's, a snapshot): "What can we do to make it more attractive?", then "do 1 and 2".
- **The opening shot** (www/js/regions3d.js `hero`, www/js/bay3d.js): an armchair bay opens not on its whole-bay map from 16 nm up but on its best view, low and oblique, swaying slowly 18° each way (about two minutes a sway) until you first drag, scroll or press a key, or fly, follow or ride somewhere: New York, Lower Manhattan's towers from over the Upper Bay with Liberty Island before them and Governors Island beside; SF, downtown and the Bay Bridge from over the bay, the Golden Gate beyond; Boston, downtown and the Seaport from over the harbor. "Whole bay" is where it was. Maine's bays (AudioChart's boaters') open as before.
- **The trains, zoomed out**: every train had a red dot ringed in white (655 over New York, the neighbourhoods' names under them) and a bar in her line's colour drawn to 5 km long for a 10-car train. Now one in the open is only her mark in her line's colour, about 2.5 px wide and in proportion to her length (www/js/trains3d.js), and one underground (no mark to see) a small dot in her line's colour; ✨ Find still rings every one in red, and the one followed keeps hers.
- Checked in headless Chrome on the live feeds: the three openings (and their sway), and New York's whole bay after: the lines' colours along their routes, the names clear. Full CI suite passes.

## 2026-11-19 — Bird's-eye: the platforms' people, round 4: walking, sitting, talking (v1164, Bird's-eye only)

- Asked: "let's do more people improvements next".
- **Walking** (www/js/platform3d.js `walker`, `tick`): on each platform a few people walk to and fro (one every 35 m underground, 60 m in the open), 1.1 to 1.55 m/s, turning at its ends, their legs and arms swinging about their hips and shoulders, a little bob in their step; each their own few meshes (a body, two legs, two arms), moved each frame while you ride (www/js/subway3d.js calls the station's `tick`); kept out of the lane where the Side camera stands.
- **Sitting**: on more than half the benches, one or two people, thighs along the seat, hands in their laps or at a phone.
- **Talking**: about one in six of those waiting stand in twos and threes, turned to one another.
- **New kinds**: children beside a grown-up (smaller, their heads larger for their size, brighter clothes); older people (grey or white hair, a stoop, a cane, long coats); skirts (tights or bare legs under), hoodies with the hood down, scarves with an end hanging.
- `personParts(rnd, { sit, walk, kid, old })`; the lineup takes &kind= (design/pending/people-look), the station preview &anim=1 (design/pending/station-look).
- Checked: the lineups of each kind; a walker followed between ticks at W 4 St (in stride, then legs together, facing her way); a live 1 train at 18 St (a group of four talking by a bench). Full CI suite passes.

## 2026-11-19 — Bird's-eye: Metro-North, live; railroad cabs clear of the trees (v1163, Bird's-eye only)

- Asked: "do Metro-North and NJ Transit next".
- **Metro-North** (relay/ais/core.mjs `trimMnr`, Ted's Birdseye's relay): the MTA's GTFS-realtime feed for it (no key), each running train's place by GPS (the feed lists about 200; the 50 or so running have places). Her trip is her train number, so her line and where she's bound come from the timetable by it (www/data/rail/mnr.json, 44 KB, by design/rail/build_path_lirr.py from Metro-North's GTFS). Named "Metro-North New Haven 1274" and the like; eight 85 ft stainless cars in Metro-North's red (www/js/mbta3d.js); her high platforms. The LIRR's reader and hers are now one (`trimMtaRail`).
- **NJ Transit: not yet.** Its live trains come only through its developer API, which needs a registered (free) account's login for a token. With one, it goes into Ted's Birdseye's relay as a secret, as the 511 key did, and NJ Transit can follow.
- **A railroad's cab** (www/js/cockpit.js): its speedometer reads to 100 mph (a subway's to 60): a New Haven Line train at 72 mph had pinned it.
- **Trees off the track** (www/js/bay3d.js): a city's round-crowned trees were kept 9 m from a track's middle, but their crowns reach 7 m: from a cab they stood across the line ahead. Now 13 m in the cities (Maine's spruce, narrow, still 9).
- Checked: offline against the live feed (53 Metro-North trains on the New Haven, New Canaan, Danbury, Harlem and Hudson lines; the LIRR's still 75), and in headless Chrome through the local relay: a New Haven Line train by Pelham from the Side and the Cab, the four tracks clear ahead to New Rochelle. Full CI suite passes.

## 2026-11-19 — Bird's-eye: the platforms' people, round 2, and the ties under the cab (v1162, Bird's-eye only)

- Asked: "work on the people and the sleepers" (sleepers: the railway's ties).
- **The ties** (www/js/subway3d.js): v1161's came every 2 m or so, unevenly, level with the rails (which flickered through them), and too pale. Now one every 0.75 m exactly, just under the rails, a dull grey-brown: from the cab, in her headlights' pool, they stream under her as a real track's do.
- **The people, rounds 2 and 3** (www/js/platform3d.js `personParts`), looked at in a new lineup (design/pending/people-look/view.html?seed=1, &under=1 shaded as underground): round 1's arms hung away from their bodies, gaps at the shoulders and the elbows; their shoulders stuck out; their bodies were tubes; a band of their trousers showed through their shirts; their hair sat on like a bowl.
  - Every limb now runs between real joints (shoulder, elbow, wrist; hip, knee, ankle), so arms meet the shoulders and elbows join, and each pose is where the joints are: arms down, hands in pockets, a phone in one hand or both, some with their weight on one leg.
  - Their bodies turned (a lathe): waist, chest, shoulders, to the neck; the shirt's hem over a rounded pelvis; a collar; on some a jacket worn open over a shirt; long coats.
  - Faces: eyes, ears and a small nose on an egg of a head, tipped down at a phone; hair swept back from the brow, long on some; beanies and caps.
  - Backpacks with their straps over the shoulders and down under the arms; shoulder bags with the strap across; a roller case now and then.
- Checked in the lineup (front, close, side, underground's shading) and on a live 1 train's cab into 50 St. Full CI suite passes.

## 2026-11-18 — Bird's-eye: the subway's cab, pulling into the station (v1161, Bird's-eye only)

- Asked: "work on the cab views of the subways. They could be really dramatic if we do them right, like when we pull into a station and see the people on the platforms".
- **The next station, there before she is** (www/js/subway3d.js `stationAhead`): the station was built only once the feed said she'd stopped at it, so from the cab it appeared round her as she arrived. Now the first of OpenStreetMap's platforms beside her track within reach ahead is fitted and built there, named as the next stop the feed gives her: from the cab its lit platform, its people, its signs and columns come up the tunnel toward her, and she runs in among them. Checked on a live 1 train: 50 St built 230 m ahead, run into and left; Times Sq–42 St next.
- **The tunnel at speed**: its lamps 15 m apart in pools, dark between, each a flash as she passes; the ties under every track, 0.75 m apart, streaming under her (one instanced mesh); her **headlights**, two soft beams thrown down the tunnel and their bright patch on the track ahead (fainter in a lit station).
- **Her cab** (www/js/cockpit.js 'train', bay3d.html): a heavy frame round her front window, the storm door's post, and a low desk with her speedometer (0 to 60 mph), the controller's handle (forward as she runs, back as she slows) and an amber "Next: Times Sq-42 St / To South Ferry". On every railroad's Cab view, above ground too.
- `__bay3d.subwayLayout()` for checking. Full CI suite passes.

## 2026-11-18 — Bird's-eye: PATH and the LIRR, live (v1160, Bird's-eye only)

- Asked: "do PATH and the LIRR next".
- **The LIRR** (relay/ais/core.mjs `trimLirr`, Ted's Birdseye's relay): the MTA's GTFS-realtime feed for it (no key) gives each train's own place by GPS; her branch and where she's bound come from her trip in the LIRR's timetable (www/data/rail/lirr.json, 67 KB, by design/rail/build_path_lirr.py). About 60 trains on its 11 branches and the City Terminal Zone, named "LIRR Babylon 262" and the like. Her cars (www/js/mbta3d.js): ten 85 ft stainless M7s with the LIRR's blue stripe, two doors a side; her stations' high platforms, 260 m long.
- **PATH** (`trimPath`): the Port Authority's feed (ridepath.json) gives only each station's next trains, in seconds, by line colour and where they're bound. Each line's way to each end, its stations along it and the scheduled run to each (www/data/rail/path.json, 13 KB, from PATH's GTFS) put her there: a train due at a station in less than the run to it from the one before is between the two, one due within 20 s at it; one seen at two stations counted once. With no train numbers in the feed, she keeps her id from one read to the next by her time at the end of the line. Her cars: seven 51 ft stainless PA5s, PATH's sign on her; from afar, her line's colour (red Newark–WTC, green Hoboken–WTC, yellow Journal Square–33rd, blue Hoboken–33rd).
- Both are asked for only while someone's looking at New York.
- Checked: offline against the live feeds (59 LIRR trains, 13 PATH trains, every PATH id kept on a second read), and in headless Chrome through the local relay: an LIRR Long Beach train at Jamaica, a PATH train on the bridge over the Passaic by Newark, another in the tunnel under Greenwich Village. Full CI suite passes.

## 2026-11-18 — Bird's-eye: New York's stations as themselves (v1159, Bird's-eye only)

- Asked: "do the New York station looks next". Riding a New York train into a station, it's now New York's, not Boston's (www/js/platform3d.js `stationStyle`, `buildStation`), by her line's era:
  - **IRT** (the 1 to 7, the 42 St shuttle; 1904 on): cream subway tile, a mosaic frieze of diamonds and rosettes along the top, mosaic name tablets in a terracotta frame with serif letters; dark green columns.
  - **BMT** (J, Z, L, N, Q, R, W): white tile, a tile trim line in the station's colour, mosaic tablets bordered in it; black-grey columns.
  - **IND** (A, C, E, B, D, F, M, G; 1932 on): white tile, its colour-coded trim line, the name in plain black letters between bands of the trim's colour; blue-grey columns.
  - All of them: the low flat ceiling (about 3.7 m over the platform, the tunnel's roof brought down to it) on steel girders across; steel I-beam columns every 4.6 m, 1.3 m in from each platform edge with a track and between tracks with no platform, a black name plate on every third; the black hanging signs, the name in white Helvetica beside her line's bullet.
- **A few as themselves** (likenesses of the art's style, not copies of it): Times Sq–42 St, an 18 m pop mural across the tracks after Roy Lichtenstein's (a streamlined train, the city in outlined blocks, a Ben-Day sky); 81 St–Museum of Natural History, fossil and animal mosaics (ammonites, a dinosaur's spine, trilobites); 14 St–8 Av, small bronze figures in bowler hats on the girders and the platform, after Tom Otterness's "Life Underground"; the Second Avenue line's 72, 86 and 96 St and 34 St–Hudson Yards, their high bright vaults with no columns, 96 St's walls in blue line drawing on white tile after Sarah Sze's.
- Preview of each: design/pending/station-look/view.html?st=timesSq|w4|canal|s81|s14|s96.
- Checked in headless Chrome, in the preview and on the live feed: an A train at 59 St–Columbus Circle, a C at 42 St–Port Authority, an E at Spring St, from Side. Full CI suite passes.

## 2026-11-18 — Bird's-eye: live boats stop at the dock, not through it (v1158)

- Reported: "this is not the first time I've seen a boat come in towards the dock and just plough right on through". Between AIS reports each vessel was carried on at her last speed and course for up to five minutes (www/js/bay3d.js `updateLive`), so a ferry last heard at 20 kn as she came in to her slip went on through it, and into the town, until her next report brought her back.
- Now (`reachOf`), with each report, her course is looked along in 10 m steps for the first land (the ground over 0.3 m) or pier edge, and she's carried no further than 15 m short of it. The looking starts where her course is first clear of what's round her start, so a boat leaving her slip between its piers still goes. The piers along her course are gathered once a report.
- Checked in headless Chrome on New York's live AIS (194 vessels, 80 under way): at any time 19 to 24 of those under way are held short of land or a pier; none carried ashore (one ship reported from ashore at 1 kn stays where she's reported). Its cost: under 1% of the frame time. In every bay, Maine's included. Full CI suite passes.

## 2026-11-18 — Bird's-eye: the camera never inside a building, and following a boat it sees over the towers (v1157)

- Reported, following an NYC Ferry up the East River by Roosevelt Island: "This ferry is driving right through Manhattan" (the screen a brick wall, her bearing lines through it). She was in the river; the camera, behind her to the south-east at 400 ft, was among the Long Island City towers, one of them filling the view. The view's camera (www/js/bay3d.js `placeCamera`) had no check for buildings; the rides' had one (v1140) for trains only.
  - A camera inside a building now rises over its roof, anywhere (Maine's towns too: so this is AudioChart's release as well).
  - Following a vessel, the line from the eye down to her is kept clear of the roofs between: the eye rises just enough to see her over them.
  - Riding a boat (Stern, Side, Bow, Drone) the camera goes round her to the nearest bearing clear of the buildings, as a train's has since v1140.
- Checked in headless Chrome: following a boat at that spot with the eye pulled back over Hunters Point, she's in plain view over the towers (the eye at 700 ft); open-water views unchanged. Full CI suite passes.

## 2026-11-18 — Bird's-eye: New York quick again, a 🔍 Search, and people who look like people (v1156, Bird's-eye only)

- Reported: "New York City is really big, and the app is very slow ... a lot of lag time as I move the mouse around". Measured in headless Chrome over Midtown with Live on (631 trains): 13 frames a second idle, 7.6 with the mouse moving.
  - **Each train was her cars, each car three or four meshes**: some 19,000 draw calls a frame. Past 1.2 km from the eye a train is a mark a few pixels wide, so there she's now a box in her line's colour, all of them one instanced mesh (www/js/trains3d.js); her cars only near, or when she's the one followed, ridden or under the pointer. Her hidden cars' matrices aren't worked out each frame either.
  - **The track's heights under each train**, three lookups a train a frame and two a car, a quarter of the time: kept, and taken again only when she's moved a few metres (more the farther she is) or turned.
  - After: 58 frames a second idle, 34 with the mouse moving. Boston and SF gain the same way.
- Asked: "we need a search button to be able to jump to different areas". **🔍** in the top bar (or **/**), in Ted's Birdseye and the armchair bays (www/js/search3d.js, loaded on its first use): type and pick, or Enter for the first. It looks through the bay's neighbourhoods, bridges, charted places and stations (the platforms' names: "times sq" finds Times Square–42nd Street), then OpenStreetMap's own search (Nominatim, kept to the bay's box, at most one a second) for anything else: a street, an address, Yankee Stadium. Only the words typed go to OpenStreetMap. It leaves a ride or a follow and flies there.
- Asked of the platforms' people: "can we recursively self improve them?" **Round 1** (www/js/platform3d.js `personParts`): rounded, not boxes: shoes, tapered legs, a body wider at the shoulders, an egg of a head with hair, a nose to show the way she faces; arms down, hands in pockets, or at a lit phone with her head tipped; long coats, beanies and caps, long hair, backpacks, shoulder bags with their straps, now and then a roller case. Underground, where the station is unlit, their light and shade are baked into their colours. Still merged into the station's one mesh. More rounds to come.
- Checked in headless Chrome: the frame rates above; the far trains' boxes in their colours from Midtown and Woodside; search for "times sq", "harlem" and "yankee stadium", Enter flying to 161 St–Yankee Stadium; the people at Park Street and South Station, near and far. Full CI suite passes.

## 2026-11-18 — Bird's-eye: New York's elevated lines up on their steel (v1155, Bird's-eye only)

- Asked: "do the elevated lines next". v1154 had New York's els on the ground: a raised piece of track ran straight between its two ends at the ground's height, and OpenStreetMap draws an el as a chain of short raised pieces (`bridge=yes`, `layer` 1 to 3), so the whole chain lay on the street.
- **Their height** (www/js/track3d.js `elevProfile`; design/rail/build_rail.py `--elev` keeps each raised piece's layer, for New York only): a raised piece joined to another stands over the street at an el's height, 8 m on layer 1 and 3 m more a layer up, along the ground's lie; where it meets track on the ground it ramps down at 4%. A short bridge between two embankment ends stays as it was. Joins with an el ease a big step over more of their length. The trains ride on these heights.
- **Their steel**: under each track an open deck of ties on two girders, and every 20 m a pair of columns from the street with a crossbeam on them, in the MTA's grey-green.
- **The river bridges**: the subway's tracks on the Manhattan and Williamsburg Bridges lie along the modelled bridges' decks (www/js/bridges3d.js roadDecks), 45 to 48 m over the East River, not low over the water.
- Boston's and SF's tracks are as they were: their files have no layers.
- Checked in headless Chrome: the 7 on its el along Roosevelt Avenue (columns, girders, the train on top), the J and M over Broadway in Brooklyn, a 7 stopped at 74 St–Broadway on her raised platform; the Manhattan Bridge's tracks at 46–48 m mid-span. `__bay3d.trackY(lon, lat)` for checking. Full CI suite passes.

## 2026-11-18 — Bird's-eye: New York's subway, live (v1154, Bird's-eye only)

- Asked: "Let's start on the New York Subway". Stage 1 of it: every train on every line, live, on its own track, in its own cars, and the rides in its tunnels. AudioChart's own version stays v1153: none of this is loaded by the navigation app.
- **The trains** (relay/ais/core.mjs `trimNyct`, Ted's Birdseye's relay): the MTA's eight GTFS-realtime feeds (no key; protobuf, read by a small reader of its own), asked every 30 s and only while someone's looking at New York. They give no positions, only the station a train is stopped at or bound for and when she's due at each stop ahead, so each route pattern's path and stops (www/data/rail/nyc-subway.json, 619 KB, built from the MTA's static GTFS by design/rail/build_nyc_subway.py) put her there: at her station, or between her last and her next by how soon she's due. Trips the feed still lists hours after their last report are dropped. About 630 trains at midday, on all 24 lines and the Staten Island Railway, named as riders say them ("A train", "1 train", "S train" for the shuttles).
- **Her cars** (www/js/mbta3d.js): stainless R142/R160-style cars, separate windows between the doors, her line's bullet on her side signs and her ends, in the MTA's colours; the IRT's 51 ft cars (three doors) on the 1 to 7, the B Division's 60 ft (four) on the lettered lines; 10 cars on most lines, 11 on the 7, 8 on the J, Z, L and M, 5 on the G, 4 on the shuttles and Staten Island's.
- **The tracks** (www/data/rail/new-york-harbor.json, 1 MB, OpenStreetMap through build_rail.py): the subway, PATH, the LIRR, Metro-North and NJ Transit, 13,880 pieces, 2,872 of them tunnels. Platforms from OpenStreetMap too (new-york-harbor-platforms.json, 1,477). `rail: 'new-york-harbor'` (www/js/regions3d.js).
- Underground, the rides look round her in her tunnel, as in Boston (v1149). Her card: "The MTA's live data (every 30 s): her place between stations worked out from when she's due".
- Not yet: the elevated lines stand on the ground, not on their steel structures; New York's stations look like Boston's (white tile, blue columns), not their own; no PATH, LIRR, Metro-North or NJ Transit trains.
- Fixed on the way: a train colour lookup that called itself (it would have stopped the page at the first New York ride).
- Checked in headless Chrome through the local relay: 631 trains on the whole-bay view; Side beside a 1 train under Broadway (her bullet on her side sign), an A train under the East River, an M train in Middle Village, a 7 train by the Flushing River. Full CI suite passes.

## 2026-11-17 — AudioChart's boaters and Ted's Birdseye kept apart (v1153)

- Asked: "customers that use the navigation app won't be interested in Birdseye", and how to keep them apart when boaters still want live AIS and Bird's-eye and Drone views of their own boat. One engine, two layers: the shared one (terrain, water, your boat, AIS ships, helm, Drone and Bird's-eye views, Maine's bays) and an **armchair layer** (aircraft, trains, the T's tunnels and stations, freeway traffic, airports; SF, New York and Boston) that boaters never load.
- **Loaded only where wanted** (www/js/bay3d.js `loadArmchair`): the armchair modules (about 335 KB of JS: aircraft3d, cockpit, flightroute, trains3d, track3d, subway3d, platform3d, traffic3d, airport3d and the train and plane models) are fetched with `import()` in Ted's Birdseye, an armchair bay, or a bay with tracks, freeways or an airport drawn. In AudioChart's Maine bays they aren't: 📡 Live shows the ships, and a new **✈🚆** button beside it fetches the planes and trains on first use (off by default, remembered).
- **Two version numbers**: www/js/birdseye_version.js (`BIRDSEYE_VERSION`, now on Bird's-eye's credits line). A release that changes only the armchair layer bumps it alone, so AudioChart's version and service worker stay put and boaters get no update for it (CONTRIBUTING.md).
- **Two relays** (relay/ais, same code): the boaters' `audiochart-ais` keeps Maine's bays with both AIS feeds (`RELAY_V` 1153, the last restart Bird's-eye work causes it). The new `birdseye-relay` (`wrangler deploy --env birdseye`) serves the armchair bays' AIS (AISStream only: Open Waters allows two connections a token), `/trains` and `/aircraft`. www/js/ais.js `relayUrl('birdseye')`.
- **Guards**: test/test_birdseye_static.js (in CI) fails if anything Bird's-eye or the helm view loads statically imports the armchair layer; test/test_birdseye_footprint.mjs checks in headless Chrome what Penobscot, Casco and Boston actually fetch.
- Left as is: the helm view still loads regions3d.js's armchair entries and harborferries3d.js's Boston and New York ferry styles (about 3 KB); splitting them risked the helm view for little.
- Found while testing: the relay's `/aircraft` is answered 429 (rate limited) by adsb.lol for every bay, so no live aircraft show anywhere just now. Not fixed here.
- Checked in headless Chrome: Penobscot and Casco fetch none of the armchair layer; ✈🚆 loads it and polls the feeds; Boston with 77 ships and 135 trains, cards, and Red Line rides in the tunnel. Full CI suite passes.

## 2026-11-17 — Bird's-eye: the real stations, Park Street and South Station among them (v1152)

- Asked: "model the real stations, like Park Street and South Station". **Real layouts** (www/js/platform3d.js `fitStation`): where a train stops, the station is built from OpenStreetMap's own platforms beside her track (new www/data/rail/boston-harbor-platforms.json and sf-bay-platforms.json, built by design/rail/build_platforms.py). That gives which side each platform is on, its width (measured straight across her track, true on curves) and length, and the other tracks between. Island platforms, side platforms and Park Street Under's side-center-side layout come out as they really are. Another level's platform (Porter's and Harvard's stacked ones) is left out. If no OSM platform fits, the made-up one from v1151 is used. Fitted offline at 33 of 37 downtown stop positions. The data loads only when a train first stops at a station.
- **The tunnel widens to the station** over 30 m at each end (www/js/subway3d.js), and the station's tracks ease into the tunnel's. The other track beside hers is looked for at several places along the tunnel, not just at her.
- **What each one looks like** (`stationStyle`, from the stations' Wikipedia articles):
  - **Park Street, Green Line:** green columns, and along the outbound tracks' wall a long mosaic in the manner of Lilli Ann K. Rosenberg's "Celebration of the Underground" (1978). It's a likeness of its style, not a copy of it.
  - **Park Street, Red Line:** the double-vaulted ceiling of "Park Street Under" (1912), with ribs, and Ralph Helmick's "Benedictions", a giant bronze hand over each track.
  - **South Station, Red Line:** the blue-and-white "SOUTH STATION UNDER" tile, found in 2005 and restored.
  - **Kendall/MIT:** Paul Matisse's Kendall Band between the tracks (chimes, a great ring, a sheet of metal), with its levers on the platforms.
  - **Porter:** a single cylindrical concrete shell, not tile.
  - **Government Center:** terrazzo floor in the line's colour, and "SCOLLAY UNDER" tile on the Blue Line.
  - **Boylston, Arlington, Copley, Hynes, Kenmore:** the old Green Line stations' green columns.
- Ahead and Behind at a station in the open stay on the platform, even a short one. Earlier they could stand past its end, in the air. No one stands where the Side camera stands.
- Preview page with empty stations: design/pending/station-look/view.html.
- Checked live in headless Chrome:
  - Park Street (Green Line C)
  - South Station and Kendall/MIT (Red Line)
  - Davis
  - Reservoir (Green Line D, above ground)
  - Readville (commuter rail)

## 2026-11-17 — Bird's-eye: real platforms where the T and the trains stop (v1151)

- Asked: "when we stop at a platform it should look like a realistic rendition of the platform. I'm talking about the T, and trains". **Stations** (new www/js/platform3d.js), built beside her where the MBTA (or 511) says she's stopped, at the place her report puts her:
  - **The platform:** concrete pavers, a granite edge, the yellow tactile warning strip, and its face and lip down to the trackbed. It's high for the T's subway lines, low for trolleys, and low for the commuter rail except at its rebuilt high-level stations.
  - **Underground:** white subway tile on both walls with a band in the line's colour, and the station's name (white on black, the line's stripe) between posters and a system map. Rows of hanging lamps, the platform's steel columns (green at the Green Line's central stations), and a stair rising into the roof. Hanging name and countdown signs show her destination and "BRD".
  - **In the open:** a canopy (all along a subway line's platform, over the middle of a commuter rail one, a shelter at a trolley stop) on posts with lamps under it, a railing along the back, and name signs on posts. A subway line's surface station also has its countdown sign.
  - **Everywhere:** benches, bins, and people waiting in everyday clothes, some with backpacks.
  - **Camera:** while she's at the platform, Side stands on it. Above ground, Ahead and Behind stand at its ends looking down her length. Underground they stay in the tunnel.
- The tunnel's camera now follows the tunnel's own eased heights. At a portal's slope the track's raw height had put it through the roof.
- Checked in headless Chrome on the live feed (about 50–60 fps once loaded):
  - the Red Line at Shawmut and Porter
  - the Orange Line at Forest Hills
  - the Greenbush Line at Greenbush

## 2026-11-17 — Bird's-eye: a ghost of the train underground from the Drone, and traffic in its real shares (v1150)

- Asked: "yes, do the ghost for drone view". **Ghost** (www/js/subway3d.js `ghost`, www/js/bay3d.js frame): riding a train in a tunnel from the Drone, or following her, she's drawn see-through in her line's colour over the street and the buildings above her. The ghost is her own cars along her own track, not a box, drawn in a second pass of her alone. Ahead, Side, Behind and Cab stay in the tunnel (v1149).
- Asked: "any close-up should show realistic cars and trucks. could you get a statistically accurate sample of types?" **Traffic mix** (www/js/vehicles3d.js `pickVehicle`):
  - Shares by kind from FHWA Highway Statistics table VM-1 (2024), urban Interstate miles: light vehicles 86.9%, combination trucks 8.6%, single-unit trucks 3.7%, buses 0.4%, motorcycles 0.4%.
  - Light vehicles split as on the road now: cars 38%, SUVs and crossovers 42%, pickups 15%, vans 5%.
  - Trucks favour the slow lane, three to one (www/js/traffic3d.js).
  - Colours by the paint makers' North American shares: white a quarter, black a fifth, then greys, silver, blue and red. Tractors mostly fleet white.
  - New models: crew-cab pickup with its bed, minivan, 40 ft bus with its lit sign, motorcycle with rider.
- Footprint: none of Bird's-eye's code or data is loaded or cached by the navigation app unless you open the 3D Bird's-eye view. The service worker precaches only index.html, app.css and the manifest; everything else is cached when it's first fetched.

## 2026-11-17 — Bird's-eye: inside the T's tunnels, and real trucks on the freeways (v1149)

- Asked: "maybe we could develop some underground POV's ... As a priority, let's develop an underground POV, for say front view and side view". **Underground** (new www/js/subway3d.js): riding a train while she's in a tunnel, Ahead, Side, Behind and Cab now look round her in the tunnel she's in, not at the street over her. It's built along her own track, 350 m behind her and 450 m ahead:
  - a box tunnel of grimy concrete, with the other track beside hers where there is one, and steel columns between
  - lamps along the walls, her rails, the third rail (the Green Line's overhead wire) and signals
  - a walkway along a single-track tube
  - when she's stopped at a station (the MBTA says which), its platform: tiled walls with a band in her line's colour, green columns, a yellow edge, and its name on the walls
  
  Her train and any other underground train near her are drawn in it. It's on its own render layer with its own lights and a black fog where the tunnel runs out of sight; the street names are hidden meanwhile. The ride bar says "At Park Street: beside Red Line" or "In the tunnel: ahead of …". Drone still looks down on the street (her ghost there, also asked about, is for later). The T's cars now show their lit insides through the windows (www/js/mbta3d.js).
- Reported: "the trucks on the highway just look like rectangular boxes", and asked whether SF's were the same: they were (one shared box for every vehicle, freeways and bridges, both regions). **Vehicles** (new www/js/vehicles3d.js): sedans, SUVs, box trucks, and tractor-trailers (a tractor in her owner's colour with hood, sleeper, fairing, stacks and tanks; a 53 ft trailer, white or silver), each with wheels, glass, and head and tail lamps that light at night. One instanced mesh per kind; within 700 m of the eye the models, farther the old boxes. Used by the freeways' traffic (www/js/traffic3d.js) and the bridges' (www/js/bridges3d.js), in SF and Boston. Preview harness: design/pending/vehicle-look/view.html.
- Checked in headless Chrome on the live feed:
  - Green Line at Arlington, all four views
  - Red Line at Park Street, South Station and Porter
  - Orange Line at Back Bay
  - an SF freeway by day

## 2026-11-16 — Bird's-eye: no gulls round trains and planes, and no tunnel ghosts (v1148)

- Asked: "We don't need seagulls over non-boat things". The gulls (and seals) gather round where you're looking, near water; now none while you ride with or follow a train or a plane (www/js/bay3d.js, wildlife's `hidden`). Boats keep them.
- Asked: "I don't want the ghosts". v1147's see-through box for a train in a tunnel is gone (www/js/trains3d.js); she's not drawn there, as before, her label and the ride bar still saying "In the tunnel". v1147's cap on speeds worked out from her reports stays.
- Checked in headless Chrome on the live feed: riding a Blue Line train at Beachmont by the water (no gulls), a Red Line train under Cambridge (no ghost, "In the tunnel").

## 2026-11-16 — Bird's-eye: the T in its tunnels, as a ghost, at believable speeds (v1147)

- Reported with a snapshot: "supposedly the red line from the side, but I don't see a train" (riding a Red Line train by South Station, "About 91 mph, bound for Alewife"). She was in the tunnel, where v1138 hid her cars, leaving the ride looking at nothing.
- **Underground** (www/js/trains3d.js): a train in a tunnel now shows as a see-through box in her line's colour, drawn over the ground and the buildings above her, so you can see where she runs; her label and the ride bar say "In the tunnel".
- **Speeds**: the MBTA gives no speed for the subway, so it's worked out from two reports; underground its positions jump station to station, and a jump made 91 mph. Now a speed faster than her line can go (Red and Orange 25 m/s, Blue 22, Green 20, Mattapan 16, the commuter rail 36) is taken for a jump, not a speed.
- Checked in headless Chrome on the live feed: 11 of 19 Red Line trains underground, a ride beside one under Cambridge showing her ghost and "In the tunnel · About 21 mph, bound for Ashmont".

## 2026-11-16 — Bird's-eye: cars on Boston's freeways, none in its tunnels (v1146)

- Requested: "yes, do the Boston freeways too". www/data/roads/boston-harbor.json (design/roads/build_roads.py, with `-` for no Caltrans signs): OpenStreetMap's motorways and trunk roads round the harbor, 738 carriageways: I-93 (the Southeast Expressway, the Central Artery, north to Medford), I-90 (the Pike, the Ted Williams to Logan), Routes 1, 1A, 2, 3 (Memorial Drive), 28, 203 and the rest. `roads: 'boston-harbor'` (www/js/regions3d.js).
- **Tunnels**: the builder now records each carriageway's tunnel stretches (`tunnel` tag, or a negative layer) as it does her bridges, and www/js/traffic3d.js draws no cars in them: the Big Dig's I-93 under the Greenway, the Ted Williams under the harbor, the Pike's covered stretches.
- **Speeds**: free-flowing (65 mph on the interstates, 50 elsewhere), fewer cars at night. MassDOT's real-time travel times (its GoTime API) need a developer key, so there's no live speed in Boston yet; the traffic module only polls signs where a region has them.
- The credit line now comes from the road data (SF's kept as it read: "Freeways © OpenStreetMap contributors, traffic from Caltrans signs"; Boston's without Caltrans).
- Checked in headless Chrome: the Southeast Expressway at Savin Hill and Morrissey Boulevard, no cars on the harbor over the Ted Williams, none on the Greenway over I-93; SF unchanged (US 101 by SFO, 38 signs reporting).

## 2026-11-16 — Bird's-eye: cars on San Francisco's freeways, at Caltrans's speeds (v1145)

- Requested on 2026-11-10: "put car traffic in each direction on the freeway (101?) If it can be correlated with the traffic report, all the better". Begun then (v1128 kept for it) and left unfinished when that session lost its network; finished now ("yes, finish the freeway traffic for SF").
- **The roads** (design/roads/build_roads.py → www/data/roads/sf-bay.json): OpenStreetMap's motorways and trunk roads in the SF region joined into 794 carriageways, each way, with their lanes and bridges; and Caltrans District 4's 146 changeable message signs, each with the road from it to each place its travel times name ("SFO ARPT 6 MIN").
- **The traffic** (new www/js/traffic3d.js): cars and trucks in every lane near the view (trucks mostly in the right lane), spaced by the hour's flow (fewer at night, the scene's clock), running at each stretch's speed: the signs' minutes over the road to their place, read every 2 minutes from cwwp2.dot.ca.gov (CORS open), nearer places weighted more; free-flowing (65 mph freeways, 50 trunk roads) where no sign says. They bunch where it's slow. On the ground's upper envelope, straight across their bridges; the big bridges' decks are left to bridges3d.js's own traffic (`roadDecks`). Lit a little at night. Credit: "Freeways © OpenStreetMap contributors, traffic from Caltrans signs". SF only (`roads: 'sf-bay'`, www/js/regions3d.js).
- **Finishing it**: the page didn't load: www/js/bay3d.js's new `let traffic` collided with the boats' `const traffic = []`; the freeways' is now `freeway` throughout (and `__bay3d.freeway()`), the credit line's test too (it would have shown the freeways' credit everywhere). The Bay Bridge's lower deck lay a lane or two off the model's line, so its cars weren't handed to the bridge and were drawn in the air beside her: the deck match now takes the neighbouring 25 m cells. `debugNear(lon, lat, r)` for checking.
- Checked in headless Chrome: US 101 by SFO in the evening rush (~870 cars near the view, 38 signs giving speeds), the Bay Bridge's west span, Boston (no freeways, no errors).

## 2026-11-16 — Bird's-eye: Quincy Center's buildings (v1144)

- The last of "add Cambridge, Somerville, Brookline and Quincy", held back from v1143 by a network outage during its lidar download: Quincy Center and Quincy Point, 12,301 buildings, its seven towers in glass and grey (tower_palette.py).

## 2026-11-16 — Bird's-eye: Cambridge, Somerville, Brookline and North Quincy's buildings (v1143)

- Requested: "add Cambridge, Somerville, Brookline and Quincy". Eight more areas (design/buildings/build_town.py, the `MA_CentralEastern_1_2021` lidar), their boxes clear of v1139's: Harvard Square and Cambridgeport, Inman Square and East Cambridge (its six towers in glass and grey: tower_palette.py), West Cambridge and Fresh Pond, Porter, Davis and North Cambridge, Somerville (Union Square to Assembly), Teele Square and West Somerville, Brookline (Coolidge Corner and the Village), North Quincy and Wollaston; 57,000 buildings. Brick colours for Cambridge's squares and Brookline, clapboard (the Maine palette) for the triple-deckers of Somerville, North Cambridge and Quincy.
- Quincy Center and Quincy Point, held up by a network outage, came in v1144.

## 2026-11-16 — Bird's-eye: Boston's towers in glass and grey (v1142)

- Requested: "make the downtown towers glass and grey". Boston's buildings had New York's brick palette throughout, the towers too. design/buildings/tower_palette.py gives every building 35 m or more (roof above ground) in Downtown, Back Bay, the Seaport and Kendall a tower's colour by its id: glass (blue-grey, dark, pale) as a curtain wall (`cw`: big panes on tall floors, as SFO's terminals), or stone (light grey, grey, warm granite), with grey roofs; 417, 112, 131 and 87 of them. The low brick blocks keep theirs. Edits the files in place, compact.

## 2026-11-16 — Bird's-eye: Boston's ferries as themselves, and the Tobin Bridge's truss (v1141)

- Asked with a snapshot of the MBTA's Hingham boat Glory: "Is that really what Boston ferries look like?" She was drawn as a Maine State Ferry: the harbor boats' models (www/js/harborferries3d.js, v1063) were only for New York's. Now Boston's passenger boats (inside 42.1-42.6°N, 71.3-70.6°W) are catamarans in their own colours, from Commons photos (design/pending/bos-ferry/ref: Glory, October 2024; Lightning at Long Wharf, August 2016; Ava Pearl and Champion, July 2026): the MBTA's newer boats (Glory, Champion, Harbor Gem, Abigail Adams) white over a blue hull with a green line; Lightning and Flying Cloud white over navy; City Cruises' own (Aurora, Asteria, the whale watchers, the Provincetown and Salem fast ferries, the Charlestown boats) white; any other passenger boat by size, a catamaran up to 45 m, else a sightseeing boat. Sources for the fleet: Professional Mariner, Mass Transit (Champion), Baird Maritime (the operating contract).
- Requested: "also do the Tobin as a truss bridge". The Maurice J. Tobin Memorial Bridge (design/bridges/build_bridges.py SPECS) is now a green cantilever through truss over the Mystic, highest over the two channel piers (the chart's PYLONS, 244 m apart: the 800 ft main span), dipping to mid-span and the anchor spans, 41.1 m clearance (chart), its approach viaducts over Charlestown and Chelsea on piers; was a plain deck.

## 2026-11-16 — Bird's-eye: the MBTA's trains as themselves, and Boston's detail ground everywhere they run (v1140)

- Requested with a snapshot (a Haverhill Line train drawn as grey boxes over blurred ground): "recursively improve the look of the commuter rail", then "Also all of the T trains. Also the terrain around them. I don't see any buildings".
- **The commuter rail** (new www/js/mbta3d.js, modelled from Wikimedia Commons photos in design/pending/mbta-look/ref: HSP46 2034 leaving North Station, bilevels 749 and 854 at Walpole): an MPI HSP46 in the MBTA's magenta (her cab all magenta, a yellow line under the windscreens and along her side, silver behind with the white T roundel, the radiators at her back, horns, lamps) and six Kawasaki bilevels, stainless, the gold-edged magenta band stepping up round the upper deck's windows between the trucks and down at the ends, the lower deck's windows under it, end doors, a cab car at the far end. The locomotive at the outbound end: leading away from Boston, pushing toward it.
- **The T**: the Red, Orange and Blue Lines' six-car trains (stainless or white, a black window band, the line's colour along them, their doors), the Green Line's two articulated cars with pantographs, Mattapan's PCC car with its pole.
- **Draw calls**: each train is one vertex-coloured mesh for its plain parts (a shared material glowing a little in each part's colour) and one merged mesh per painted texture, the materials shared by every train: a first version with a mesh per part per car ran the page at 3 fps headless with ~135 trains live; now 6, v1139's simple boxes 5.
- **The card**: an MBTA train's "Source" was "The railroad, through 511.org"; now "The MBTA's live data (every 20 s)" (Amtrak's: Amtraker); "Railroad" reads "MBTA Commuter Rail, Haverhill Line" or "MBTA, Green Line (E branch)".
- **The ride cameras among buildings** (www/js/bay3d.js `roofGrid`, `clearOfRoofs`): beside a train at South Station the side camera was inside the next building. The loaded areas' roofs by 25 m cell; a train's camera goes round her to the nearest bearing with no roof in the way, else up over the roofs.
- **The ground**: Boston's 10 m detail tiles covered only round the harbor (to 42.49°N), so trains out on the lines (the snapshot's, at Wakefield) ran over the overview's blurred ground. Now the whole area trains are shown in (`bay` = the overview).
- Buildings: the snapshot was v1138; v1139's buildings are in eight areas round the harbor (downtown to Kendall, East Boston, Logan), not out along the lines.
- Checked in headless Chrome: the models against the photos (design/pending/mbta-look: view.html, shoot.mjs), and riding live trains (a Rockport Line train to Newburyport, a Green Line D car to Riverside); a train in a tunnel (the Southwest Corridor's cover) correctly not drawn.

## 2026-11-16 — Bird's-eye: Boston's buildings, Logan's terminals and the Zakim Bridge (v1139)

- Requested: "add the Boston buildings and the Zakim bridge. And how about Logan airport?" (Logan's runways, taxiways, jet bridges and tower came in v1138; its buildings now.)
- **Buildings** (design/buildings/build_town.py; OSM footprints, heights from the `MA_CentralEastern_1_2021` lidar, roofs from the aerial photo), eight areas in www/data/buildings/index.json: Downtown and the North End, Back Bay and Beacon Hill, the South End, the Seaport and South Boston, Charlestown, Kendall Square and MIT, East Boston, and Logan (`FLAT_OVER=900 PALETTE_BIG=airport`, as SFO's). 24,252 buildings. Checked against published heights: 200 Clarendon (the Hancock) about 244 m, the Prudential 236 m, Winthrop Center and South Station Tower about 205 m.
- **The Zakim** (design/bridges/build_bridges.py SPECS; www/js/bridges3d.js): a new cable-stayed form. Two inverted-Y towers 82 m (270 ft) with obelisk points, on the chart's two PYLONS (228 m apart, the 745 ft main span), back spans 81 m and 128 m, 12 m clearance; the main span's stays in two planes to the deck's edges, the back spans' in one down the middle (`stays`, `invy` towers). Sources: Wikipedia, Mass.gov (the Big Dig's bridges).
- **Boston's other bridges**: 81 more as plain decks at their charted clearances (the Longfellow, Harvard, BU, Charlestown, Tobin, McArdle, the Chelsea Street lift bridge, ...). `land.geojson` has the Charles basin and the Mystic as land and stops at the charts' edge, so "over water" for Boston (`chart_water`) is what the charts draw as water (DEPARE, DRGARE, RIVERS, LAKARE, CANALS); the chart's "Mystic River - Tobin Memorial" is renamed the Tobin Bridge (`rename`).
- Checked in headless Chrome (downtown, Back Bay, Logan, the Zakim close up): every area loads within 20 s, Live showing 74 vessels, 30 aircraft, 125 trains.

## 2026-11-16 — Bird's-eye: Boston Harbor, with Logan, the commuter rail and the T (v1138)

- Requested: "a new region for Boston, for Birdseye view", then "I would like to encompass airport, trains, maybe the 'T', and of course ships". Bird's-eye-only, like SF Bay and New York (`armchair`), on the bay switch for unlocked devices.
- **The region** (www/js/regions3d.js `boston-harbor`): the Inner Harbor, the Charles and Mystic mouths, the Harbor Islands, Quincy and Hingham Bays to Hull, Winthrop, Nahant and Lynn. Chart data from the region build (preprocess/build_region.py, 23 NOAA ENC cells in ~/Documents/Charts/ENC/boston_only; www/data/regions/boston-harbor/), 519 place names.
- **Water**: 3DEP has the Pike's trench and the filled South End and Back Bay at sea level, where water is too, and they came out as blue blotches. `belowSea`, and a new `dryPits` (www/js/bay3d.js): an enclosed patch of water under 4 ha is land again. The Charles, the Fort Point Channel and the harbor stay water.
- **Logan** (www/data/airports/bos.json from OpenStreetMap via design/airports/build_airport.py, which now skips a runway piece with no number): six runways, 255 taxiways, 111 jet bridges, the 87 m tower. Her runways came out in dashes, the ground under them in 3DEP rising and falling a metre or two: www/js/airport3d.js now lays a runway every 20 m (was 60) on the highest of her middle and edges. SFO checked unchanged.
- **Trains and the T**: the relay asks the MBTA's V3 API (relay/ais/core.mjs `trimMbta`, every 20 s; no key needed, an `MBTA_KEY` secret lifts its 20-a-minute limit) for the commuter rail, the Red, Orange, Blue and Green Lines and the Mattapan trolley, each in its own colours (www/js/trains3d.js), named by line ("Worcester Line 5021", "Green Line E"). Amtrak's come as before. Their tracks from OpenStreetMap with the subway and light rail (www/data/rail/boston-harbor.json, 320 of 2,635 pieces in tunnels): a train in a tunnel (the T downtown, the Blue Line under the harbor) isn't drawn, her label and ring still where she is. relay/ais/dev.mjs now serves /trains for the keyless railroads.
- **Ships**: the relay's AIS subscription takes in Boston (`BOSTON_BOX`, `RELAY_V` 1138). Needs a relay deploy; aircraft need nothing new.
- Checked in headless Chrome against the live MBTA feed (117 trains in the box: 20 commuter rail, 51 Green Line, 20 Red, 13 Orange, 8 Blue, 3 Mattapan, 2 Amtrak). Not yet: buildings, bridges (the Zakim, the Tobin), ferries by name.

## 2026-11-14 — Bird's-eye: the credit line off the buttons on a phone (v1137)

- Reported with a photo after v1136 ("Nope you didn't fix it"): what was hidden was the button bar itself (⛴ Underway, 📡 Live, the clock, ⤒ Level). The credit line sat at the bottom left on top of the bar, and SF Bay's credit (elevation, photos, bridges, NOAA charts, airport) runs to four lines, so it covered the buttons. v1136 had fixed only the Underway list's height. On a phone the credit now sits above the bar, however many rows the bar takes, at 9 px (www/bay3d.html). Checked in headless Chrome at 412×830 on SF Bay with Live on: the credit ends 6 px above the bar.

## 2026-11-14 — Bird's-eye: the Underway list clear of the buttons on a phone (v1136)

- Reported: "for TedsBirdsEye on the phone the menu to select the active trains and ships is obscured at the bottom of the screen". On a phone the view buttons sit at the bottom in two or three rows, but the ⛴ Underway list (and a vessel's info card) was only held to `100vh - 120px` from the top, so a long Live list ran on under the buttons and, in Safari, under its toolbar (`vh` counts the screen behind it). It now stops above the buttons however many rows they wrap to (`--scale-h`), measured on the visible screen (`dvh`), and its rows scroll (www/bay3d.html). Checked in headless Chrome at 390×664 with a long list: the panel ends 10 px above the buttons.

## 2026-11-14 — Bird's-eye: a cockpit to look out of, and names under low planes (v1135)

- Requested: "label the land in the Ahead and Chase views too" and "recursively improve the cockpit views". Chase and Ahead had v1134's reach already (Dumbarton Bridge, Cooley Landing behind UAL878; Pacifica, Colma, SFO ahead of KLM282), but a plane low down still had about 1 km round her, so a light plane at 700 ft had no names: a plane's reach is now 5 km at the least (www/js/bay3d.js `airReach`).
- **The cockpit**: riding in one put the eye inside her own 3D shell (grey inner faces, her propeller's disc, nothing outside). Now her model is hidden from inside and www/js/cockpit.js draws the cockpit round the view: a glareshield and panel along the bottom, the window pillars (and a jet's centre post, to the glareshield), and her instruments reading her own ADS-B. A light plane or a helicopter: airspeed, altimeter (two needles and a counter), a heading card and a vertical-speed dial (0 at 9 o'clock, UP and DN). A jet: a primary flight display (sky and ground, her nose up climbing, speed and altitude tapes that run past the readouts, heading, vertical speed) and a map display. The eye looks 6° down, so the ground's in view over the panel. The panel keeps clear of the chart in the corner and above the credit line; on a phone the dials go two by two beside the chart, above the bar, and a jet shows her flight display only.
- Improved over seven rounds of screenshots of live planes (B77L at FL320, B77W, B763, EC35 and AS50 helicopters; desktop and phone): fixed along the way a panel that a page rule hid during rides (`.panel`), pillars over the top bar, labels on the dials over their figures, an altitude too wide for its box, the map display's corner figures, the dials under the chart and the credits.

## 2026-11-13 — Bird's-eye: the land named under a plane you ride with (v1134)

- Reported: "when I do a side view on a plane, you need to label the land below so I am oriented". What's labelled is chosen round the view's point within its distance, and riding with her (Cockpit, Drone, Chase, Side, Ahead) set that as for a boat: about 900 m round her (6 km from the cockpit), so a plane thousands of feet up had no names under her at all. Now a plane's reach is about 6 times her height (capped at 28 km), so the towns, places and points she can see are named (www/js/bay3d.js `airReach`, in `nestCamera`); the tiles load to match.
- Checked in headless Chrome, Side on live planes: UAL300 climbing out over Pacifica at 4,300 ft → Pacifica, Mori Point, Pacific Manor, Devils Slide, San Bruno, SFO, Burlingame and more (none before); QFA73 at 8,400 ft over the coast range → El Granada, San Mateo, Burlingame in view. No errors.

## 2026-11-13 — Bird's-eye: what the airport codes stand for (v1133)

- Requested: "we need an info link for the airport codes in the flight table, so the user can see what the abbreviation refers to". In the ⛴ Underway panel's ✈ Air tab, a row's airport code (the Bound or To column, underlined dotted) is tappable: a line under the chips gives the airport's name and town, with **About ↗** (its Wikipedia article; left off when offline) and × to put it away. Picking a Bound for or Leaving chip shows its airport's line too, and each chip's and row's tip carries the full name. Names come from the routes already looked up (www/js/flightroute.js `airportInfo`), so it works for any code the table shows.
- Checked in headless Chrome over SF: SFO → San Francisco International Airport, SQL → San Carlos Airport, NRT → Narita International Airport, Tokyo, IAD → Washington Dulles, OAK → Metropolitan Oakland; a tap on a code doesn't start a ride; no errors.

## 2026-11-13 — Bird's-eye: planes filtered by where they're leaving (v1132)

- Requested: "a filter where I can monitor planes departing from SFO". Under v1131's **Bound for** row in the ⛴ Underway panel's ✈ Air tab, a **Leaving** row: the airports the planes heard are leaving, busiest first. Picking one lists only her planes, the latest off first (each with where she's bound, if listed, and how far out she is; the column reads "To"), then any on the ground there listed to leave it, and hides the other planes in the view. Picking in one row clears the other; All clears both.
- Where she's from (www/js/flightroute.js `originOf`): her listing's origin when she fits it; otherwise climbing (300+ ft/min) away from a known airport within 60 nm, low enough to have just left it. On the ground, only a listing from that very airport counts: planes parked at SFO were found broadcasting their last flight's callsign (DEN→LGA, IAH→LAX, ATL→MEX … at SFO's gates), so a parked plane can't be read as leaving anywhere else.
- Tightened while testing on live planes: `judgeRoute` now flags a plane pointed away from her listed destination once 15 nm from her listed origin (was 40: SWA3221, listed SJC→DEN, flying southwest 29 nm from SJC); `destOf`'s landing guess needs her flying (over 50 kn) and low enough to be landing there (JBU315 at FL314 was guessed as landing at Napa).
- Checked in headless Chrome over SF during a wind ground-delay program at SFO (so no departures climbing out then): Leaving SFO → 1 of 70 planes (SkyWest 509F at the gate for Redding), All → every plane again; and on recorded climb-outs (SWA3221 at 7,400 ft 5 nm out → leaving SFO), a landing (AIC183 → bound for SFO, not leaving), and the Napa case (no guess). No errors.

## 2026-11-13 — Bird's-eye: planes filtered by where they're bound (v1131)

- Requested: "a filter so I can track planes with a San Francisco destination". The ⛴ Underway panel's ✈ Air tab has a **Bound for** row: All, and the airports the planes heard are bound for, busiest first with how many (SFO 12 · OAK 5 · SJC 2 … at the time). Picking one lists only her planes, soonest in first, each with ≈ her arrival time by the real clock (straight there at her speed, so the earliest) or "landed", and **hides the other planes in the view** (any you follow or have the card of stay). All brings them back. Not remembered between visits, so the planes never go missing unexplained. The Air tab's list column is now "Bound".
- Where she's bound (www/js/flightroute.js `destOf`): her adsbdb listing's destination when she fits it (v1130's `judgeRoute`); otherwise, when she's coming down (descending, or under 12,000 ft and not climbing) pointed within 20° of a known airport within 60 nm, that one, so planes on stale listings still count (as UA1372, Seattle→SFO listed SFO→LAS, would have). A row's tip says which ("her listed route" or "by her approach"). www/js/aircraft3d.js takes a `shown(p)` filter (hidden planes can't be tapped either).
- Checked in headless Chrome over SF: SFO picked → 12 of 91 planes drawn and listed (six on approach from 400 ft to 16,300 ft, six on the ground), All → 91 again; no errors.

## 2026-11-13 — Bird's-eye: a plane's From and To, checked against her flight (v1130)

- Requested: "In the info window we see for airplanes, can we see origin and destination?" ADS-B doesn't carry it, so the card looks her callsign up in adsbdb (api.adsbdb.com: free, open to the browser; adsb.lol's own routeset answered empty and isn't open to it). New www/js/flightroute.js: `routeLookup` (airline callsigns only, cached 6 h, retried after a failure, skipped offline) and `judgeRoute`.
- adsbdb is crowd-kept and airlines move flight numbers about: it had UA1372 as SFO→LAS while she flew Seattle→SFO, and 31 of 59 airliners over the bay on 2026-11-13 contradicted their listing (ORD→IND over San Francisco, "SFO→ORD" landing at SFO, JFK→LAS parked at SFO). So `judgeRoute` checks the listing against what she's doing — off the line between the two airports, heading in to her listed origin, away from her listed destination, on the ground away from both — and the card shows a contradicted route greyed, with "Listed route, likely out of date: <why>", never as fact. Checked on the real UA1372 sighting (flagged: heading in to SFO) and on the live planes, in headless Chrome (ANA7 SFO→NRT climbing out: plain; UAL1973 at 100 ft onto SFO: greyed).
- www/sw.js leaves api.adsbdb.com alone (not cached per callsign).

## 2026-11-12 — Bird's-eye: ⤒ Level, to see the aircraft from the side (v1129)

- Requested: "a tip feature, so I can view horizontally … see aircraft that we are tracking, more from the side". A **⤒ Level** button by the compass (or **T**) tips the view down to the horizon (87°) at any distance; again (**⤓ Overhead**) back to 50°. While level, the tilt limit is 88° at every distance (it was 80° close in, down to 55° far out), the camera is kept 25 m over the ground beneath it, and it aims a little above the target so the sky, and the planes in it, fill the top of the frame (www/js/bay3d.js `tipped`, `toggleTip`, `placeCamera`). Shift-drag still fine-tunes the tilt.
- Checked over SF Bay with 140 live aircraft (headless Chrome): planes in silhouette above the horizon, ships on the water line; no errors.
- (v1128 is left for the unfinished freeway-traffic work still uncommitted in the tree: www/js/traffic3d.js, www/data/roads/.)

## 2026-11-10 — Bird's-eye: trains move like trains (v1127)

- Reported: the articulated cars "jump around a little too vigorously, in a way that doesn't look real". Measured each car's place, heading and height every frame while following live trains (design/pending/smart-look/jitter.mjs, stuck.mjs), and found, in www/js/trains3d.js:
  - **Lurches along the track**: her place was her speed times the minutes since her last report, so each revised speed moved her at once (63 m in a frame). Now her place on the track (`cur`) moves on each frame at her own pace toward that target (`gapT`, how far ahead it is), with a train's acceleration (0.7 m/s² up, 1.2 down, harder only when she's far off), braking in time to stop where her target stops, never backing up.
  - **Walked afresh from her last report each frame**, up to 10 km back, through every junction, and past the walk's 400-piece limit; now each car is a short walk from her own place.
  - **Fell behind on a slow screen**: moved by the frame's capped time; now by the clock's.
  - **Snapped to a new report** more than 3 km along; now caught up smoothly (looked for 8 km along, put there only if 6 km behind or off her track).
  - **Ran the wrong way** (set before she'd been seen to move), then stood still against her reports; now turned about when her report's way along the track opposes hers.
  - **Height steps**: track heights came from the nearest 20 m sample, often the parallel track's (www/js/track3d.js `yAt` now projects onto the nearest piece); each car's height and tilt eased over 0.35 s, her heading over 0.15 s (the track's line has corners).
  - **Snapped straight at 530 m**, when she's drawn bigger to be seen: her cars now stay on the curve at any distance, each made bigger in place.
- Measured after: steady speeds (28 m/s, easing to 21 when her report changed; braking from 26 m/s to a stop over ~15 s), sideways under 1.4 m/s.

## 2026-11-09 — Bird's-eye: trains on the Benicia bridge's deck, and each car round the curves (v1126)

- Reported (a look at Capitol Corridor 536 crossing the Carquinez Strait): v1125's track over the Benicia–Martinez rail bridge ran on a low deck of its own, 3 m over the water, under the drawn truss bridge 24 m up. **On the bridge's deck now**: www/js/bridges3d.js gives its rail bridges' deck tops (`railDecks`), and www/js/track3d.js `setDecks` lays any track within 6 m of one on it (0.1 m over it), straight from her ends to the deck, without her own piers there.
- Reported: "trains aren't always straight lines right? It follows the curve of the track". **Each car on the track**: the models (caltrain3d.js, smart3d.js, amtrak3d.js) give each car's span; www/js/trains3d.js `splitCars` cuts the merged meshes into one group per car, and near (at real size, on her track) each car sits where her track is under her two trucks, turned and tilted to their line. The cab view rides in her first car. Far off, or off her track, the cars stay in a line as before.
- Checked: the track's height along the bridge (24.2 m across, easing to the ground at Benicia); each live train's car headings (Caltrain 147 at Diridon −13° to −3° front to back, SMART 107 −64° and −70°), and views.

## 2026-11-09 — Bird's-eye: the tracks drawn, and trains ride them smoothly (v1125)

- Requested: "I'd like to show the tracks. And since they are permanent, maybe the train path will appear smoother". **The tracks** (new www/js/track3d.js `makeTracks`), from the OSM lines in www/data/rail/:
  - A ballast bed with ties painted on it and two rails, close up (under 1.5 km); a thin line from further out; beds out to a few km around the view, built per detail tile.
  - The heights come from the ground under the track, smoothed along it: the upper envelope, then a moving average, so a cutting or a cell of bad terrain doesn't put a dip in the line. Where lines meet, the ends agree.
  - **Bridges and tunnels** (design/rail/build_rail.py now keeps OSM's bridge and tunnel tags): a bridge's deck runs straight across between its ends, at least 3 m up, on piers wherever it stands over the ground or water; a tunnel isn't drawn and its train runs between the portals.
  - Heights are rebuilt as each detail tile arrives or drops.
- **Smoother trains** (www/js/trains3d.js): a train's height and pitch come from the track (`yAt`), not the terrain under her, so she no longer bobs over rough cells or sinks into embankments. When a new report lands ahead of or behind where she's been shown, the difference is eased out along the track over ~8 s, not covered in a straight-line sprint.
- Checked with smoothness runs (design/pending/smart-look/smooth.mjs) and views of the Benicia–Martinez bridge and the Carquinez shore.

## 2026-11-09 — Bird's-eye: the Coast Starlight and the Zephyr on their Superliners (v1124)

- Requested: "now do the Superliners for the Coast Starlight, if they are in the region". She is (Martinez, Richmond, Emeryville, Oakland, San Jose), and the California Zephyr leaves from Emeryville. **The long-distance trains** (www/js/amtrak3d.js `makeAmtrak({ kind: 'long' })`), from Commons photos (ALC-42 316 at Klamath Falls; 322 with the northbound Coast Starlight at Oakland, May 2023; baggage car 61009 and transition sleeper 31000 at Oakland, October 2021):
  - **Two ALC-42 Chargers** in Amtrak's livery: navy, the red cap over the cab with its white edge, a white line sweeping down the side (further back at the top: round 1 had it the other way), lighter blue behind it, white over red along the foot, AMTRAK and the travel mark; two headlights at the windscreen's foot, the white line under it, the red band on the pilot.
  - **A Viewliner baggage car** (single level; red, white and blue stripes; two pairs of doors), then **Superliners**: a transition sleeper, two sleepers (two rows of roomette windows), the diner (big windows upstairs only), the Sightseer lounge (its glass up into the roof), three coaches; Phase IV's red, white and red pinstripes over a navy band, "Superliner" on it, a red pinstripe low down over the flutes.
  - They don't run push-pull: their Chargers always lead. Chosen by route name (Coast Starlight, Zephyr and the other long-distance names); the Capitol Corridor and San Joaquins keep the California set.
- Fixed in both: the Charger's roof grille stood one grille's length behind her, a black slab over the gap.
- Checked with the live California Zephyr 6 along the shore by Lone Tree Point (side and drone).

## 2026-11-09 — Bird's-eye: the Capitol Corridor's Charger at her Oakland end (v1123)

- Asked: "Isn't that a little odd, having the cab car in front when I ride from Sacramento to Oakland?" Push-pull is how she runs, but v1122 had her the wrong way round: the photo of eastbound train 528 at Berkeley (January 2026) has her cab car leading, headlights lit. **Her Charger is at her Oakland and San Jose end**: pulling westbound and southbound, the cab car leading toward Sacramento (www/js/trains3d.js).

## 2026-11-09 — Bird's-eye: Amtrak's Capitol Corridor trains as they are (v1122)

- Requested: "recursively improve the look of an Amtrak train". **A Siemens Charger SC-44 and four California Car bilevels** (www/js/amtrak3d.js), from Commons photos (Charger 2123 with a Capitol Corridor train; CDTX 2108 at San Jose Diridon; train 528 and cab car 8301 at Berkeley, January 2026). Two rounds in design/pending/amtrak-look (view.html, shoot.mjs; LEAD=cab for the cab car leading):
  - **The Charger**: Caltrans' royal blue cab end with its gold crescent sweeping back into the silver body, a blue swoosh at her back, the white line over the dark skirt; her raked windscreen nearly her width under the white visor, which comes down its pillars (round 1: a narrow screen, the visor only on top); a slim destination sign, headlights and marker lamps, the C+T badge; louvres, the X-braced panel and "Caltrans" on her side.
  - **The cars**: fluted stainless, the upper windows in a black band, the lower in a navy band under an orange stripe, orange diagonals either side of the middle doors; the cab car's flat end with its door in a black frame, chevrons, lamps and horns.
  - The liveries' curves are painted on canvas and laid on plain bodies: a few textures, each material's boxes merged.
- **Her Charger at her Sacramento end**: leading toward Sacramento (or Auburn), pushing away from it, the cab car leading. The long-distance trains (Coast Starlight, Zephyr) get this set too for now; their Superliners are next.

## 2026-11-09 — Bird's-eye: Amtrak's trains, and every train runs on along her track between reports (v1121)

- Asked from a seat on one: "Can we capture amtrak within our region?" **Amtrak's trains** (the Capitol Corridor, San Joaquins, Coast Starlight and California Zephyr here; the Downeaster in Maine) from Amtraker (amtraker.com, Amtrak's Track Your Train made readable; no key), through the relay (relay/ais core.mjs trimAmtrak; needs a relay deploy). Each with her route and number ("Capitol Corridor 723"), origin, next stop, destination, and Amtrak's own scheduled and expected times; a long run's ETA shows its day ("Mon 11:51"). Her speed and heading come with her first report. Plain cars for now; her own model is next.
- Asked: "can you achieve some optimizations by knowing that trains run on tracks?" **Between reports a train runs on along her own track** at her speed, round its curves and through its junctions (the straightest way on), for up to 1.5× her reports' gap, and no further than her next stop's expected time takes her (www/js/trains3d.js). Before, she ran straight ahead for 60 s and then waited: Amtrak's reports are ~5 min apart. 517 of the SF tracks' loose ends meet another track mid-piece (a junction's node isn't one of its ends): the walk steps onto the nearest track within 3 m there.
- Checked through a local stand-in relay: San Joaquins 710 ran ~340 m every 10 s at 78 mph, Capitol Corridor 727 ~180 m at 41 mph, all on their tracks.

## 2026-11-06 — Bird's-eye: down Caltrain's line to San Jose, with her towns (v1120)

- Reported over Caltrain 102 at California Avenue, Palo Alto (plain ground, no buildings): "Can we get some more detail of the landscape?" **The SF region runs south to San Jose Diridon and Tamien** (www/js/regions3d.js: overview to 37.22°N and -121.8°, detail tiles to 37.28°N); the whole-bay photo is now six pieces.
- **Nine towns' buildings along Caltrain** (www/data/buildings/): Burlingame, San Mateo, San Carlos and Belmont, Redwood City (survey `CA_CaliforniaGaps_3_B23`); Palo Alto and Menlo Park, California Avenue, Mountain View, Sunnyvale, San Jose (`CA_SantaClaraCounty_2020`).
- **The tracks rebuilt for the whole region** (www/data/rail/sf-bay.json, 186 KB): they had stopped at 37.38°N and at Petaluma, so trains in Santa Rosa, Windsor and south of Mountain View weren't laid on a track.
- Checked with Caltrain 121 at Menlo Park (side and drone views), and San Jose and Mountain View from the town list.

## 2026-11-06 — Bird's-eye: trains' times from 511 itself; gulls keep to the water (v1119)

- With the relay deployed, 511's own times are used for **each train's destination ETA and departure time**, not the timetable's (www/js/trains3d.js). The timetable file (Trillium's GTFS) still has Caltrain's January schedule, 5–43 min off her current one: that, not the trains, was why every Caltrain read 35–70 min late on 2026-11-05. It is now only the fallback when 511 gives no times.
- Reported over Caltrain 102 at California Avenue, Palo Alto: "sea gulls seem out of place". **A gull flock shows only over water or within ~400 m of it** (www/js/wildlife3d.js, bay3d.js).

## 2026-11-06 — Bird's-eye: SMART's own trains, the towns along her line, Sonoma County (v1118)

- Requested (a SMART train in Marin): "lots more detail in the landscape, and showing buildings if they are there", and "recursively improve the look of the train". **SMART's Nippon Sharyo DMU** (www/js/smart3d.js), two cars, modelled over two rounds against photos (Petaluma, Sonoma Airport, Larkspur, the Windsor yard): stainless sides with the dark window band and its gold pinstripe, green sill stripe and rounded green roof, plug doors, framed windows, bogies and underfloor boxes; the cab's green face around a black windscreen surround, three-pane windscreen, headlights, tail lamps, SMART badge, bumper and coupler.
- **The region runs north to Windsor** (www/js/regions3d.js: overview to 38.7°N, detail tiles to 38.62°N), so SMART's whole line and Petaluma, Santa Rosa and Windsor are in it. The whole-bay photo is now in pieces (~0.7° each, 2600 px; bay3d.js) so it stays sharp over the larger area; ground below sea level (Suisun Marsh, the reclaimed baylands) is kept, not flattened to water (terrain3d.js readDem).
- **Ten towns' buildings along her line** (www/data/buildings/, design/buildings/README.md): Larkspur, San Rafael, Terra Linda, Hamilton, Novato, Petaluma, Cotati and Rohnert Park, Santa Rosa, the Sonoma County Airport station, Windsor; OSM footprints, heights from USGS lidar, roof colours from aerial photos.
- **Trees are cleared off the tracks** (none within 9 m of a rail line).
- Sacramento was asked for, then dropped: a corridor up the river saved little over the whole rectangle.
- Found while checking: a detail tile dropped while its elevation download hung kept its loading slot, and once two had, no more detail loaded (Windsor's ground stayed blurred). Only tiles still loading count now, and one stuck 90 s is retried (bay3d.js).

## 2026-11-05 — Bird's-eye: each train's origin, destination and ETA; photos when NAIP is down (v1117)

- Requested: "For the trains I need to know their destination, their origin, and the ETA". **Each train's run** from the railroads' timetables (www/data/rail/sf-bay-trips.json, 290 KB, from SMART's and Caltrain's GTFS by design/rail/build_trips.py), found by her trip (Caltrain's train number; SMART's GTFS trip id, so SMART trains now show their number too). The Trains list has an ETA column (time, and where); her row reads "Larkspur → Windsor, due 21:13"; her card adds From, Bound for, Next stop, ETA and Running (on time / N min late).
- **How late**: where she is against where the timetable has her. Over 30 min off, it isn't trusted (on 2026-11-05 every Caltrain read 35–70 min behind the published GTFS: the timetable may be out of date): the card says it can't tell and the times are marked timetabled. The relay (relay/ais) now also passes 511's origin and next-stop expected times, used first where present (needs a relay deploy).
- Reported (a SMART train in Marin on bare grey hills): USDA's NAIP photo service was timing out on every export. **Photos fall back** to The National Map's cached USGS imagery after 25 s (and straight away after two NAIP failures); the credits say which (www/js/terrain3d.js). Helm view too.

## 2026-11-05 — Bird's-eye: trains on their tracks, pointing down them (v1116)

- Reported: the Caltrains at the San Francisco station "weren't pointing down the tracks". A train took her heading from two 511 reports 30 m apart; until she'd moved, standing at a platform, she had only a guess from her direction (south-east southbound, north-west northbound), and 4th & King's twelve platform tracks run south-west (223–228°).
- **The railway's tracks** (www/data/rail/sf-bay.json, 126 KB, from OpenStreetMap by design/rail/build_rail.py): the main lines, branches and their sidings, crossovers and yards; industrial, military and tourist lines and spurs left out; simplified to ~2 m.
- **Each train is laid on the nearest track** within 40 m and points along it (www/js/trains3d.js): the way she's going once she's been seen to move, or else her direction's end of it; she turns with the curves as she runs, and her card's and map's heading agree.
- Checked over SF with live trains: Caltrain 168 at 4th & King at 225°, between the platform canopies; 163 at Bayshore 13°, 166 200°, 164/165 at San Carlos 138°/318°.

## 2026-11-04 — Bird's-eye: helicopters closer to the real thing (v1115)

- Requested: "recursively improve the helicopters too". Four rounds in the harness (design/pending/light-look) against the Bell 206B three-view and photos of the R44, MD 500, AStar and H135, then a live JetRanger over SF from Side and Chase (www/js/lightplane3d.js):
  - **Her bubble**: the windscreen over her nose with a frame down its middle, its foot rising to her doors, chin windows below it (round 1: hard black blocks); door windows with rounded corners.
  - **Her cowling** lofted into her roof over the transmission and engine, the exhaust raked back (round 1: a lozenge sat on top); **her mast and rotor head** with its pitch links.
  - **Her proportions** to the 206's: her floor ~0.5 m over the ground on her skids, 2.9 m to her rotor head (round 1 stood her a metre high); the skids' **cross tubes arched** out and down.
  - **The fenestron** on the H130 and H135: a faired shroud from her boom up into her fin with the duct through it, the fan turning inside (round 2: a ring hung beside her, then a bare disc).
  - Her tail rotor on her left (on her right on an AStar), a JetRanger's little fins on her stabiliser's tips, her N-number larger on her boom, dark on a white or yellow helicopter.

## 2026-11-04 — Bird's-eye: aircraft at their true height; none under the runway (v1114)

- Reported, with a snapshot of United Express SKW5899 (E175) just landed at SFO: "after this plane landed, it flew under the surface of the runway". Her card said −100 ft.
- The cause: the relay passed on ADS-B's geometric altitude, which is height above the WGS84 ellipsoid, not the sea. Round the bays the geoid is 26–33 m under the ellipsoid, so every aircraft has flown ~100 ft low since v1098, and a jet on the runway read −100 ft, drawn at sea level, under SFO's surface.
- The relay (relay/ais/core.mjs, RELAY_V 1033) now sends height above the sea: geometric altitude less the geoid (EGM96, at the bays served), or pressure altitude set right for the day's pressure (nav_qnh). It marks them `msl`; until that relay is deployed the app makes the same correction itself (www/js/aircraft3d.js).
- And an aircraft in the air below 600 m is never drawn below the ground under her: her wheels on it at worst.
- Checked over SFO with live traffic: a Gulfstream rolling out at "31 ft" and a 172 on her take-off roll at "6 ft", both on the runway; no aircraft below the ground in three samples.

## 2026-11-04 — Bird's-eye: small planes, light twins and helicopters as they are (v1113)

- Requested, from a Side view of N383AC (an Aeronca Champ drawn as a tube and three boxes): "recursively improve the side view of this airplane, others like it". Over SF on a weekday a quarter of the aircraft are Cessna 172s; every type without an airliner shape got the same tube.
- **www/js/lightplane3d.js**: four families drawn in metres against a reference type's side view and scaled to the type ADS-B reports (~100 ICAO types):
  - **High wing** (Cessna 150/152/172/182/206/208, 170/180/185 on a tailwheel; Champ, Citabria, Cub): the strut-braced wing on the cabin roof, a Cessna's spring-steel mains and wheel fairings, the Champ's vee struts and gear legs and her rounded fin and rudder.
  - **Low wing** (Cherokee/Warrior/Arrow, Cirrus, Bonanza with its V-tail, Mooney, Diamond's T-tail, Malibu, RVs, TBM, PC-12): dihedral, oleo legs from the wing, retractable gear up in the air.
  - **Light twins** (Twin Comanche, Seneca, Baron, Duchess, 310–421, DA42, King Air): nacelles and a propeller on each wing.
  - **Helicopters** (JetRanger, 407, MD 500, R22/R44/R66, AStar, H130/H135, A109, S-76): the cabin bubble, the boom, the skids, a turning main and tail rotor (a fenestron on the Airbus types).
  - Each is a lofted fuselage with its windscreen, side windows and two stripes laid on her sides, paint chosen from her registration (a Champ yellow, red or white), and **her N-number painted on her aft fuselage**, reading left to right on both sides. Her propeller or rotors turn; a tailwheel plane sits on the ground tail down (the Champ at 12°).
- **Business jets** (Citations, Challengers, Globals, Gulfstreams, Falcons, Learjets, Phenoms, PC-24 …) go through the airliner builder with their engines on the tail and big oval windows along the cabin; an unknown A1 is drawn as a 172, an unknown A2 as a Citation, an unknown A7 as a JetRanger.
- Checked in seven rounds in a harness (design/pending/light-look/view.html, shoot.mjs): round 1 the mirrored wings lit from inside (black); round 2 the windows and stripes cut into her curved sides (each triangle now cut small and laid on her); round 3 the N-number curled over the Champ's narrowing tail; round 5 the low wings' undersides near-black and green from the ground light; round 6 the windscreens' teeth (now their own panel); round 7 the N-number maroon on maroon. Then in the app over SF with live traffic (inapp.mjs): a Champ, 172, SR20, Cherokee, 152, JetRanger and CJ3 from Side and Chase, no errors.

## 2026-11-02 — Bird's-eye and the helm view: a Clear sky in the Weather menu (v1112)

- Requested: "add the Clear option to the Weather menu", after a landing shot over SFO whose sky was busy with the fair-weather cloud. Weather's Sky row is now Clear · Fair · Overcast · Rain (weather3d.js, shared with the helm view): Clear is a blue sky with no cloud layer and no cloud shadows on the water. "Overcast" is now overcast or rain only (it was anything but fair). The NWS forecast picks Clear when its sky cover is under 15%.
- Checked in Bird's-eye over SF Bay: Fair, broken cloud and its shadows on the water; Clear, none; no errors.

## 2026-11-02 — Bird's-eye: San Francisco International in detail (v1111)

- Requested: "let's add lots of detail to San Francisco Airport". SFO's ground is now its own layer (www/js/airport3d.js, from OpenStreetMap's aeroways via design/airports/build_airport.py → www/data/airports/sfo.json), and its buildings are built:
  - **The runways** (lengths from OSM within 13 m of the published 3,618, 3,469, 2,637 and 2,332 m), each with the FAA precision markings painted along it: the threshold's sixteen piano keys, her numbers and L/R read from the approach, the dashed centreline, the touchdown-zone bars, the aiming-point blocks, edge stripes, and rubber where they touch down; the blast pads beyond the ends.
  - **258 taxiways** with yellow centrelines, 84 hold-short bars, 18 aprons in concrete, the helipads.
  - **The lights**: runway edge lights every 60 m, green thresholds and red ends, the approach lights on their piers out into the bay with the sequenced strobes running in to the runway twice a second.
  - **133 jet bridges** on their legs, **the control tower** (2016, 67 m: her shaft flaring to the glass cab, the mast), **the AirTrain** on its columns, the windsock.
  - The flat layers lie on the 10 m elevation the detail tiles use, drawn in order without writing depth, so they never flicker against each other or the ground.
  - **1,985 buildings** (OSM footprints, lidar heights from USGS CA_CaliforniaGaps_3_B23, NAIP roofs): the terminals, hangars and garages flat-roofed in an airport palette with curtain walls (design/buildings/build_buildings.py `FLAT_OVER`, `PALETTE_BIG`; terrain3d.js `cw`); the houses round about as San Francisco's.
- Aircraft on the ground sit on it (their ADS-B says 0 ft; SFO is 3 m up): their wheels on the runway's surface, not half under it at sea level.
- Checked in the app over SFO in three rounds (design/pending/sfo-look/look.mjs): round 2 lightened the taxiways (black under the tone mapping) and the aprons (tan); round 3 the terminals' walls (they read as apartment blocks). No errors. Known: some narrow blocks at the concourse ends stand taller than they should; the International Terminal's wave roof is a flat one.

## 2026-11-02 — Bird's-eye: the heavies as they are, and the world's airlines' tails (v1110)

- Requested: double-deck A380 and 747, and the international carriers' colours (after an Emirates A380 on final came out a plain white single-decker). Round 6 against photos of an Emirates A380, a British Airways 747-400 on approach to SFO and a Lufthansa 747-8 (Wikimedia Commons; www/js/airliner3d.js):
  - **The A380's two full decks** (8.4 m tall, 7.1 wide; measured 8.38) and two rows of windows; **the 747's hump** over her first third (her upper deck, ~8.1 m tall; longer on the 747-8), with its own row of windows.
  - **Tails crisp:** the fin is now a fine grid on each face, so a tail's bands, rings and emblems come out sharp (on the extrusion's few big triangles every second colour was a smear).
  - **23 more liveries**, the carriers seen over the bay: Emirates (the flag along her leading edge), British Airways (the Chatham flag), Lufthansa (navy, the crane's ring), Air Canada (the red leaf on black), Air France, KLM, Cathay Pacific, Singapore, JAL, ANA, Korean, Qantas, EVA, China Airlines, Turkish, Aer Lingus, Virgin Atlantic, Air New Zealand, Qatar, Etihad, Aeroméxico, WestJet, and Horizon (as Alaska). United's globe and Delta's widget are crisp now too.
- Checked: 144 builds (12 types × 6 airlines × gear up and down) with no bad vertices or colours; rendered in the harness against the photos.

## 2026-11-02 — Bird's-eye: airliners closer to the real thing: on final, glossy, smooth (v1109)

- Requested, of the landing snapshot: "Please recursively improve". Two more rounds against a United Express E175 on final at LAX (Wikimedia Commons) and the 737-800 three-view (www/js/airliner3d.js):
  - **Smooth and glossy:** each part keeps its own normals (merged and recomputed, every face was flat: the fuselage and nacelles faceted); Phong paint with a sun highlight.
  - **On the way in:** nose up 3° coming in, 8° climbing, 2° level (aircraft3d.js); flaps down with the gear; landing lights in the wing roots.
  - **Lights:** red at her left wingtip, green at her right, red beacons on her back and belly, white at her tail.
  - **Windows by type:** an E-jet's, a CRJ's or an A220's big and 0.8 m apart; a 737's or an A320's every 0.51 m.
  - **Her shape:** the wing-to-body fairing under her; an E-jet's taller "double bubble"; the cockpit windows a band high on her nose (they read as a mask); her tailplane ending about level with her tail.
- Riding with an aircraft, the line from her down to the ground is hidden (clutter beside her).
- Checked: rendered against the photo in the harness (E175, 737 in Southwest's colours, 777); in the app over SF Bay, 75 aircraft, 34 drawn as airliners, no errors.

## 2026-11-02 — Bird's-eye: airliners as they are, by type and airline (v1108)

- Requested: "How about airlines? If we can get up close, it would be worth recursively improving them." The grey tube with box wings is now a parametric airliner (www/js/airliner3d.js), sized from the type her ADS-B reports and painted in her airline's colours from her flight's prefix:
  - **44 types**: the 737s, the A320 family, A220, E-jets, CRJs and 717 (engines on the tail under a T-tail), 757, 767, 777, 787, A330, A350, 747 and A380 (four engines). A type it doesn't know keeps the small plane.
  - **Liveries**: United (and SkyWest, flying as United Express here), Southwest, Alaska, Delta, American, JetBlue, Hawaiian, FedEx, UPS, Spirit, Frontier; a plain white and grey for the rest. Body, belly, tail with a second colour, engines; Southwest's and Alaska's lower aft stripes. No lettering or tail art.
  - **Gear down** on the ground and on the way in (under 1,000 ft, or under 2,500 ft descending).
  - Shaped in three rounds against a Boeing 737-800 three-view (39.5 m long, 35.8 m span, 3.76 m fuselage; Wikimedia Commons) and photos of United, Southwest and Alaska 737s (design/pending/train-look: view.html ?model=plane, shootplane.mjs, cmpplane.py): round 2 doubled the engines (they were sized by radius for diameter), swept the fin to 41° with her tip at ~95% of her length, gave her a pointed drooping nose; round 3 the wing's straight inboard trailing edge to a kink a third of the way out, light in her shadows, a brighter United blue.
  - One mesh a plane, one shared material (the colours are in the geometry).
- Fixed in testing: a third of the types had NaN vertices at the nose tip (a fractional power of −1e-16); every type now builds clean, with and without gear.
- Checked in the app over SF Bay with the live feeds: UAL755 (757-300) and UAL1953 (737-800) climbing out over the bay, from the Side view, ships at the anchorage behind; no errors.

## 2026-11-02 — Bird's-eye: Caltrain as she really is, the Stadler KISS (v1107)

- Requested: "recursively improve the appearance of trains ... compare them with real images", "start with Caltrain". Since September 2024 Caltrain's San Francisco–San Jose trains are seven-car double-deck Stadler KISS electric sets in red and white; the old model was six grey boxes with a red band. The new one (www/js/caltrain3d.js) was built in four rounds against Wikimedia Commons photos (a line-scan side view of set 321–322, the cab head-on at Hayward Park), each round rendered alone from the same angles in a harness with the app's own lights and tone mapping (design/pending/train-look/: view.html, shoot.mjs):
  - seven cars, white with the red band along the top, the black upper-deck window band and the lower deck's windows, two pairs of doors a car and the small windows over the bogies, a thin red stripe over a grey skirt, bogies, roof equipment, two pantographs, grey bellows between the cars;
  - at each end a sloped nose: white below, the black windscreen with red at its edges, a dark grey cap, the red sweep down her side from the roof, headlights in black housings, the Caltrain disc;
  - a little of its own light in the white and red, so under the app's tone mapping they stay white and red, not grey and maroon. Her roof stays red (the real roof is grey) so she's found from above; it glows less than v1105's.
  - each material's parts merged: a whole train is 10 draw calls.
- Trains sit on the ground under their whole length: the ground under her front and back too, at the higher of her middle and her ends' mean, tilted to the slope (2° at most). A 190 m train set at her middle's height sank into the rise ahead.
- The cab view looks out from just ahead of the windscreen; inside the nose it saw the nose's own back wall (solid grey).
- Checked in the app over SF Bay with the live feed: Caltrain 127 on the Peninsula line from Side, Ahead, Drone, Behind and the cab, and from 1.7 nm; no errors. Known: from a drone ahead, a bump in the elevation data (an overpass, it seems) can still hide her middle cars; the aerial photo is smeared from the cab's height. SMART and ACE are still the simple cars.

## 2026-11-02 — Bird's-eye: ⛴ Underway has Trains and Air tabs; trains keep moving between reports (v1106)

- Requested: "Maybe trains should be in the follow table, or they should have their own follow table." ⛴ Underway now has tabs: **⛴ Water** (as before), **🚆 Trains** and **✈ Air**, the last two with Live on and only when there are any. Each is its own table, nearest first (aircraft in the air before those on the ground, 25 at most), each row with ⓘ for her card and her ways to go and see her: Cab or Cockpit, Drone, Follow, Behind or Chase, Side, Ahead. The tab is remembered.
- **Fixed (since v1099): trains stopped between reports.** The relay asks 511 every 90 s and the page asks the relay every 30 s; the same report again came back a second later by its rounded age, was taken for a new one in which she hadn't moved, and set her speed to 0. Now only a report 5 s newer is new. Checked over 200 s: speeds hold between reports and change with each new one (Caltrain 127 at 62 mph, 128 at 51 mph; 132 really stopped).
- A train's speed is "due in a minute or so" until it's known (two reports, 90 s apart), not "Stopped".
- Checked in headless Chrome: the three tabs (12 vessels, 8 trains, 25 aircraft), and Side from the Trains tab put the view beside Caltrain 130; no errors.

## 2026-11-02 — Bird's-eye: trains easy to see (v1105)

- Reported: "It's hard to see trains". From the whole bay a train, 3 m wide, was a fraction of a pixel, and from above Caltrain's silver roof was lost on a grey city. Now:
  - **A red dot on each train** whenever you're zoomed out (over 4 km), as the ships have theirs; tap it for her card. ✨ Find still flashes them all.
  - **Big enough to see from afar:** a train widens with distance to stay about 4 px across, and lengthens with it (trains3d.js); near, her real size.
  - **Her roof in her colours,** a little lit: red for Caltrain, green for SMART, purple for ACE.
- Checked in headless Chrome over SF Bay: 6 red dots from the whole bay (SMART in Marin, Caltrain at Mission Bay and down the Peninsula); two Caltrains at Burlingame plain from 3 nm; the red roof plain from 1,700 ft; no errors.

## 2026-11-02 — Bird's-eye: planes and trains have cards, Follow and ride views; ✨ Find flashes them (v1104)

- Requested: "I want to be able to look at planes and trains from different vantage points and angles, analogously to how it works for boats and ships", and a way to "highlight and draw the user's attention to planes and trains". Each aircraft and train is now a vessel to the card, Follow and ride machinery (aircraft3d.js / trains3d.js: `kind` 'air' or 'rail', `group`, `L`, `label`, `title`, a cockpit or cab in `group.userData.helm`):
  - **A tap opens her card** (it used to pin her label): an aircraft's flight, registration, type, altitude, speed, track, climb or descent, squawk, position, when last heard and a link to adsb.lol; a train's railroad, number, destination, speed (from her last two reports), heading and last report. Her label shows while her card is open or she's followed, not while you ride with her.
  - **Follow, and the ride views, named for what she is:** an aircraft's Cockpit, Drone, Chase, Side and Ahead; a train's Cab, Drone, Behind, Side and Ahead. The camera orbits her at her height (a plane's altitude); a train's camera is a drone, so it doesn't look for water as a camera boat does, and Behind and Ahead stand off her end, not her middle. Follow a plane from above her, not under her. The follow bar and the ride bar use the same names. If she goes out of the feed, the ride or follow ends.
  - **✨ Find (F) flashes them too**, white rings for aircraft and red for trains, at their height; tap a ring for her card. Find shows whenever Live has anything.
- Found in testing: a processing error in the aircraft update was swallowed with the network's (only the first aircraft of each answer was taken in, 2 of 89); the feeds now report their own errors to the console and stay quiet only about the network's.
- Checked in headless Chrome over SF Bay with the live feeds: UAL1881 climbing out of SFO (card, all five views, Follow, leaving the ride into Follow), Caltrain 125 (card, all five views), Find flashing 72 aircraft and 5 trains; no errors. Known: the plane is a plain model, crude up close; from a train's cab the aerial photo is smeared at so low an angle.

## 2026-11-02 — Bird's-eye: close-up aerial photos load again (v1103)

- Reported: "the terrain along the Peninsula train looked blurry". Every detail tile's aerial photo had been failing since v1097, in every bay: v1097's `ownPhoto` (draw a tile only inside its own photo) was pasted inside `seabed()`, so the tile loader's call to it threw `ReferenceError: ownPhoto is not defined`, the photo was marked failed, and the tile kept the whole bay's coarse photo (about 15 m a pixel instead of NAIP's 1.5 m). `ownPhoto` is now a function of its own. Checked in headless Chrome near Hillsdale, San Mateo, at 1,150 ft: the four nearby tiles' photos all load (they had all failed), and streets, roofs and street trees are sharp; no gaps at the tile corner in view. v1097's own tile-edge fix only takes effect from now.
- For recording the live tour (design/pending/live-tour): `__bay3d.air`/`rail` with `pin()`, trains' and aircraft's drawn positions in their debug lists, and each live vessel's type and course in `__live()`. Nothing on screen changes.

## 2026-11-02 — Bird's-eye: a train's label only on hover or tap too (v1102)

- Requested: "make train labels hover-only too". A train's label (`Caltrain 117 → San Francisco`) now behaves as an aircraft's since v1101: it shows while the pointer is over her, or after a tap on her until the next (trains3d.js `at`/`toggle`). Checked in headless Chrome: 8 trains, no labels; hover on Caltrain 117 showed only hers; a click kept it, a second put it away.

## 2026-11-02 — Bird's-eye: an aircraft's label only on hover or tap (v1101)

- Reported: "Too much writing on the plane label. Try hiding it until I click on plane, or maybe just hover over it". An aircraft's label (flight · height) now shows only while the pointer is over her (within 18 px, as the live vessels' names since v1035), or after a tap or click on her, until the next tap on her (aircraft3d.js `at`/`toggle`; bay3d.js `tapAt` and the page's hover listener). Checked in headless Chrome over SF Bay: 63 aircraft, no labels; hover on ASA303 showed only hers, gone when the pointer left; a click kept it, a second click put it away. Train labels are unchanged.

## 2026-11-02 — Bird's-eye: the places panel folds away on a computer too (v1100)

- Reported: "I think the menu is in the way, along the left column. How can we shrink it?" The left panel's Towns ▾ button, which folds the list away behind its title, was phone-only. It now shows at every width (Towns ▴ when open, Towns ▾ when folded); folded, the panel is just its title and the Penobscot | Casco | SF Bay switch (609 → 133 px tall at 1400×800). On a computer it folds only by hand and stays as you left it (localStorage `audiochart-bay3d-panel-folded`); a phone still folds it by itself once you pick a place.

## 2026-11-02 — Bird's-eye: live trains, Caltrain, SMART and ACE (v1099)

- Asked: "would we be able to see regular trains in birdseye?" 📡 Live now shows the commuter trains too (`www/js/trains3d.js`): Caltrain (6 grey cars, red band), SMART (2 cars, green) and ACE (purple), each labelled with her train number and where she's bound (`Caltrain 117 → San Francisco`). The Live button counts them (`🚆 12`); the tooltip credits 511.org.
- The positions come from 511.org's SIRI VehicleMonitoring through the relay's new `GET /trains?bbox=` (relay/ais core.mjs `RAIL`/`trimTrains`). 511 allows 60 requests an hour per key, so the relay asks each railroad at most every 90 s (Caltrain), 5 min (SMART) and 10 min (ACE), 58 an hour, kept in one Durable Object (`trains`; the Cache API does nothing on workers.dev). The key (`FIVE11_KEY`) is a relay secret.
- Found in the real feed: 511's `Bearing` is always 0, so a train's heading and speed come from her last two positions, and she runs on at them for up to a minute between reports. SMART reports every railcar, parked ones in the Santa Rosa yard too: only those with a line or destination are shown (20 cars → 4 trains).
- Checked over SF Bay in headless Chrome with the live relay: 12 trains; over 100 s Caltrain 117 ran north at 13.7 m/s and 116 south at 9.7 m/s, headings 319° and 129°, along the Peninsula line. Still to come: a BART next-trains card for a tapped station, and Capitol Corridor/Amtrak.

## 2026-11-02 — Bird's-eye: live aircraft over the bay, from ADS-B (v1098)

- Asked: "Is there something like AIS for airplanes ... I would like to plot trains and airplanes on the scene of somewhere like my San Francisco Bay region." Aircraft broadcast ADS-B, as ships do AIS. 📡 Live now shows the aircraft over the bay too (`www/js/aircraft3d.js`): each at her reported altitude, moved on between reports at her ground speed, track and climb rate, with a faint line down to the ground and her flight and height beside her (`UAL1954 · 12400 ft`; FL above 18,000 ft). Aircraft on the ground (SFO's apron) are drawn without labels. The Live button counts them (`📡 Live · 12 · ✈ 37`); the tooltip credits adsb.lol.
- The relay has `GET /aircraft?bbox=w,s,e,n` (relay/ais/core.mjs `aircraftUpstream`/`trimAircraft`): adsb.lol's open API needs no key but sends no CORS header, so the page asks through the relay. The Worker caches each box's answer for 5 s; no Durable Object. Deployed.
- Checked over SF Bay in headless Chrome with the real feed: 37–41 aircraft, approaches over the bay, jets taxiing at SFO and OAK. Trains (Caltrain, SMART, Muni cable cars via 511.org GTFS-RT) are next; they need a 511 key.

## 2026-11-02 — Bird's-eye: Echo Lake and Long Pond as water; the tile-edge streaks gone (v1097)

- Asked to "flatten the lakes" after v1096. The elevation was already flat (USGS hydro-flattens lakes: Echo Lake is 25.35 m across), so v1096's "pit" diagnosis was wrong. The real faults:
  - **Streaks across the lake:** a detail tile's mesh runs a cell or two into the next tile, past its own photo, where the photo's edge row was smeared across, level with the next tile and flickering against it. A tile's photo material now draws only inside its photo (`ownPhoto`). The overview's strip along a tile edge also goes 3 m under once the tiles on both sides are loaded (it was level with them). A tile edge (44.325 N) crosses Echo Lake.
  - **The water read as forest:** the photo of dark lake water with glints. Each lake in the region's list (Echo Lake, Long Pond) now has a surface 0.3 m over its flat cells, in the sea's own water material (its reflection, ripples and sun, with no second reflection pass), hidden while the sea draws its reflection. The surface reaches two cells under the rising shore so the ground, not the 10 m cells, makes the edge.
- Checked in Bird's-eye at 650 ft over Echo Lake and from 8,000 ft over both lakes. From high up, some cell steps still show where the far terrain is coarse. Ponds not in the list keep the photo.

## 2026-11-01 — Bird's-eye flyover: "Look to the right toward…", Manset House in Manset, lower over lakes (v1096)

- Reported: "when you say 'Sea Wall picnic area' you should say 'Look to right towards the Sea Wall Picnic area'". A History/Geology/Island Info entry can now carry `look` (documents.geojson): the flyover says its title's topic, then "Look to the right (left, ahead) toward <look>", the side seen from her course to the stop as she sets off (flyover.js gives `about` a side function). Set for "Volcanic tuff, Seawall picnic area". Checked in a flyover: "Look ahead…" with the stop beside Seawall, "Look to the left…" heading south to Bass Harbor.
- Reported: "manset house is in manset". A place whose name has a village's name in it (the chart's built-up areas, Manset included though it's inside Southwest Harbor's box), the village within 3 km, is said without a town: "Manset House", not "Manset House in Southwest Harbor". A town you set for the place still wins.
- Reported: "It was really hard to see Echo Lake. You'll have to fly lower down". A lake flown over is seen from ~650 ft (450 m view, 64° tilt) instead of ~1,150 ft; a tap on a lake flies to 1,000 m instead of 1,600. Still to fix: the elevation data dips into the lake, so its surface is a dark, stretched pit rather than a flat water surface.
- A leg under half a mile but over 0.4 nm was "0 miles to the south"; now "half a mile".

## 2026-11-01 — Sea Nymph: a finer bow, pulpit, pushpit and two solar panels (v1095)

- Requested: "I want Sea Nymph to have a finer bow, a bow pulpit, a stern pushpit, a 50 watt solar panel on each side of the stern pushpit." The Cape Dory 25D (Carl Alberg; 25 ft LOA, 19 ft LWL, 8 ft beam) has "a spooned, raked stem" (Wikipedia); both models had it in profile, but their waterlines stayed full almost to the stem.
- **Finer bow**, in both models: the half-breadths ease in from about halfway forward to the stem (helm3d.js `fineB`, 28% at most; sailboat3d.js's type option `fine`, 0.3 for `cd25`), so she draws to a sharp entry under the spoon bow. The helm view's bow pulpit and its lifelines' forward ends sit on the new deck edge.
- **Bird's-eye** (sailboat3d.js `cd25`, which had no rails): stanchions, double lifelines, a bow pulpit, and a pushpit right round the stern on two legs at the transom (`rails: 'closed'`; the big yacht's split pushpit is unchanged).
- **Two 50 W solar panels** (about 21 x 25 in) flat on the stern pushpit, one over each quarter, half outboard of the rail, on short legs: dark blue cells with silver grid lines in an aluminium frame (a 4 x 9 cell texture in the helm view, which sees her close).
- `design/pending/boat_preview/index.html`: any sailboat3d type on its own from four angles (`?t=cd25`, `?nosails`, `?old=<copy in www/js>` for a before and after). Checked there, and in the helm view's Side, Bow, Stern and 30 ft views.

## 2026-11-01 — The journey panel says what she's doing (v1094)

- Requested: "There should be an easier way to do this. The panel to control the speed of a given journey should be very accessible. The journey should be able to transparently show its state. I don't want the user to get lost in the UI." The user couldn't tell whether the boat was moving: at the default 1× she covers about 1/12 nm a minute, and the panel's state was one small grey line.
- (The v1093 entry and version bump went out with v1092's commit, made in a parallel session, before this code did; this is the release.)
- **At a glance** (index.html `.vj-transport`, app.js `_vjSyncState`): a big Pause/Resume at the top, a coloured state (Sailing in green with a beating dot, Paused in amber, Overnight in blue), the day ("Day 2 of 4 · 5 kn · 20×"), a progress bar with each overnight stop marked, and the next stop with its distance and how long it is in real time at this speed and rate ("Port Clyde: 17.8 nm · 3 h 34 min"), so 1× reads as slow, not stuck. Stops without a name of their own take the nearest region stop or named place (`_vjStopName`); the spoken overnight message names it too.
- **Always in reach:** speed has − / + buttons, and folding the panel (and so ⛶ Clear) no longer hides speed, rate or Pause; only the depth sounder, 3D and On map. The desktop card is 270 px wide (was 220), so all four rate chips show: 60× was scrolled out of it.
- **The rate is remembered** for the next journey (`audiochart-vj-rate`).
- **Fix:** changing the speed or the rate mid-journey moved her. Distance run was the run's start plus elapsed time × the new rate, so going from 1× to 60× after ten minutes jumped her about 10 nm on (and back, going down). A change now starts a new run from where she is (`_vjRebase`).
- Tested headless, laptop and phone sizes, on Rockland to Portland: 1× → 60× with no jump, − / + a knot, pause, folded, the overnight at Port Clyde ("Night at Port Clyde"), then Day 2 for Boothbay Harbor; the rate came back from storage.

## 2026-11-01 — Southwest Harbor's Coast Guard station rebuilt from the lidar (v1092)

- Reported: "the roof of the southwest harbor coast guard station looks very fake". It was one flat slab 5.1 m high, pale grey with shingle courses. The OSM outline (25 points) sits about 4 m north-west of the building the lidar sees, so the eave percentile picked up the ground round it and the roof colour averaged two different roofs.
- The station is now three flat-roofed blocks fitted to the ME_MidCoast_1_2021 lidar: the west wing's landward half at 7.0 m with a dark roof, its harbour half at 8.2 m with a white one, and the east wing at 10.5 m with a white roof, plus a one-storey annex on the harbour side (the NAIP photo shows the dark and white membranes).
- New `design/buildings/overrides.json`: hand-fitted blocks that build_buildings.py emits in place of the named OSM building, so rebuilding the town keeps the fix.
- Checked in Bird's-eye from the same camera before and after.

## 2026-11-01 — Casco Bay & Midcoast is public (v1091)

- Requested: "go ahead and make Casco public". The region's `dev: true` flag is gone from CRUISE_PROFILES (app.js), so Casco Bay & Midcoast is in the cruise choices, the first-run region list, Download Region and region auto-detect on every device, without `?dev=1`. Bird's-eye offers Casco in its bay switch on every device too (regions3d.js `regions3dOffered`); SF Bay, New York and the Piscataqua still need the unlock.
- Checked in a fresh browser profile, never unlocked: Casco is in the app's cruise choices and first-run list, and Bird's-eye's switch shows Penobscot | Casco.

## 2026-11-01 — Casco Bay & Midcoast: AutoRoute round the peninsulas (v1090)

- Requested: a water mesh for Casco (offered after v1088, when long Midcoast routes fell back to a straight line over land).
- **Water mesh** (`build_water_mesh.py`, as Deer Isle's and the Piscataqua's): `water_mesh_deer_isle.geojson` for Casco, from Cape Small to Tenants Harbor (-69.95 to -69.20 W, 43.68 to 44.06 N), 13,388 edges.
- **Loops kept** (`--keep-loops`): the builder had broken every loop in the mesh, as a channel's one stray loop is broken in build_channel_graph. Across a region that cut the ring of water round every island and peninsula, so the mesh could only reach places the long way round: Boothbay to Cundy Harbor was 37 nm in it. With its loops kept it is 24.7 nm. The older meshes (Penobscot, Piscataqua, New York) are left as they were built.
- **Open-water mesh path** (`Query.waterMeshPath`'s `open`): each Casco edge carries `w`, the water's half-width there. The router is given a second mesh path besides the shortest, one where water under 150 m wide each side costs 4 times its length, much as its own shoal cost does. Meshes built without widths give no second path, so Penobscot's routing is unchanged.
- **Long passages lose their pokes** (router.js `_cutDetours`, in the long-passage cleanup): where a transit bracket ended inside a harbor, a route went in and came straight out again by the same points. Portland to Boothbay went into Small Point Harbor and up the Kennebec's mouth, 48.4 nm. Loops back to a point already passed now go, and so do runs of points that one leg past them shortens by 0.5 nm or more, if that leg passes the router's own checks and comes no nearer shoal water or shore than the legs it replaces. Portland to Boothbay is now 32.8 nm.
- AutoRoute check, now passing: Boothbay to Cundy Harbor (20.7 nm), Tenants Harbor to Boothbay (26.8 nm), Portland to Boothbay, Cundy to Pemaquid and Cundy to New Harbor. All have no land or hazard legs. The 15 original Casco routes are unchanged. Pemaquid to Damariscotta still stops 1.4 nm below the town: charted depths there are 0.3 to 1.2 m outside a thin channel, too shallow for a 5 ft draft at chart datum.
- The full routing suite passes as before.

## 2026-10-31 — Bird's-eye follows your boat from one bay into the next (v1089)

- Reported: "I've lost SeaNymph" on a Virtual Journey from Rockland to Portland. West of Port Clyde the chart had switched to Casco Bay & Midcoast, but Bird's-eye was still on Penobscot. That scene ends at 69.25° W, so the camera stopped at its edge while she sailed on.
- Fix: while the chart's boat is moving, the Bird's-eye sync (app.js `_startBay3dSync`) asks the page which bay she's in (`__bay3d.bayFor`, bay3d.js). That's the current bay while she's in it, else another offered bay whose box holds her. If it's a different bay, Bird's-eye reloads there with `?region=`, centred on her, and picks her up again.
- Tested headless: a boat sailing west from 69.20° W switched the view to Casco at 69.26° W, and it kept following her past 69.62° W.

## 2026-10-31 — Casco Bay & Midcoast: the charts reach Port Clyde, for Rockland to Portland (v1088)

- Requested: "I am considering a boat trip from Rockland to Portland, Maine, so I need to fill in that area of coast between them". The user chose to grow Casco Bay east rather than add a region.
- Casco Bay's region (id still `casco-bay`) is rebuilt east to -69.2: Sheepscot, Boothbay, Damariscotta, Johns Bay, Pemaquid, Muscongus Bay, Friendship and Port Clyde.
  - Charts: 19 more NOAA ENC cells (US4ME1BF/1CF/20M, US5ME1HP–1MO, US5ME14M, US5ME19M, US5ME2BA/2CA).
  - Bbox 43.50,44.10,-70.40,-69.20; validate_output passed.
  - Before → after: hazards 5,840 → 13,051; named places 855 → 1,445; navaids 416 → 670; land 258 → 528.
- It overlaps Penobscot Bay at Port Clyde/Tenants Harbor, where the trip switches regions. `_regionContaining` (app.js) now puts the active region first, so in the overlap you're not offered the other region.
- CRUISE_PROFILES: renamed "Casco Bay & Midcoast", with stops at Boothbay Harbor, New Harbor, Friendship and Port Clyde. It's still `dev: true`.
- Bird's-eye (regions3d.js): Casco's overview and bay boxes reach -69.1/-69.25.
- AutoRoute checks (test/_scratch_midcoast.js, test/_scratch_casco.js):
  - All 15 existing Casco routes pass.
  - New stretch: Port Clyde to Portland, Friendship, New Harbor and Pemaquid route clean, as does New Harbor to Boothbay. Every shorter leg passes.
  - Still failing, with a straight-line fallback: Boothbay → Cape Small, Tenants Harbor → Boothbay and Pemaquid → Damariscotta. These are long trips that must go round a peninsula into a narrow harbor; the region has no water mesh (build_water_mesh.py) yet. Damariscotta town ends 1.4 nm short, down the river.

## 2026-10-31 — Bird's-eye: Echo Lake and Long Pond (v1087)

- Requested: "add Echo Lake and Long Pond to the map, so that I can add them to places". Penobscot Bay has a new `lakes` list in regions3d.js (positions from OpenStreetMap). Each lake is named on the map in italic blue, and a tap on its name flies there. The places panel has a new Lakes and ponds section: fly to a lake, or tick it to fly over it on the way. On a flight she names each lake as she passes it, with no town (lake and pond were added to SELF_PLACE).

## 2026-10-31 — Bird's-eye: the top buttons keep clear of the places list (v1086)

- In a narrower or zoomed window, the buttons along the top (Bowdoin, Crow's nest, Underway…) ran on over the places list. They now stay to the right of the list and wrap to a second row if need be. Underway, the clock, Weather, the follow bar and the flight bar open below however many rows the buttons make (--scale-h).

## 2026-10-31 — Bird's-eye: My places' names on a line of their own (v1085)

- Bird's-eye, My places: each name has its own line, with its town, 📝, ✎ and ✕ on the line under it. Side by side, the panel's narrow column had left the names one letter wide.

## 2026-10-31 — Bird's-eye: years said as years, Bass as in sass, the Coast Guard station's history, notes for your places (v1084)

- Requested: "A year like 1854 should be pronounced 'eighteen fifty-four'". flyover.js's spoken() says years as years:
  eighteen fifty-four, nineteen hundred, nineteen oh-five, two thousand five, twenty nineteen, the eighteen seventies;
  not a number with a unit after it (1500 feet).
- Reported: "Bass rhymes with sass in Bass Harbor". The narrator's voice (v1083) never went through tts.js, where the
  respelling was; spoken() now does it ("Basse", /bæs/ in the voice's own espeak phonemes; "Bass" is /beɪs/).
- Requested: "On the flight to the coast guard station, say when it was set up there". Its landing spot has its own
  words, said first on the way: Clark Point's buoy depot (1937), the Little Cranberry Life-Saving Station (1878) moved
  there in the mid-1940s, the Sector Field Office since 2005 (history.uscg.mil, the Southwest Harbor library's archive,
  the Mount Desert Islander).
- Requested: "Mention how Julia Child used to summer at Lucy's place". Each of My places has a 📝 note of your own,
  said first on the way there.
- The voice no longer breaks a sentence after "U.S." or "Mt."; a History/Geology entry is introduced by its title.

## 2026-10-31 — Bird's-eye: the narrator's own voice, recorded with the flight (v1083)

- Requested: "Can the recording include the narration?" … "go ahead with the built-in voice". The flyover now speaks
  with Piper (neural, en_US lessac medium) run in the page (js/piper_voice.js; @mintplex-labs/piper-tts-web 1.0.5,
  onnxruntime-web 1.18.0 via the import map), through Web Audio, so a recording takes its sound straight from the
  page: the system voice (speechSynthesis) can't be recorded. A sentence at a time, the next made while one plays
  (5× faster than it speaks, one thread). The first time ~90 MB comes down (Fly shows "Getting the narrator's voice
  ready… n%"; recording waits for it, else the system voice fills in meanwhile); the voice is kept in OPFS, the runtime
  and phonemizer in sw.js's audiochart-voice-v1 (cache-first, pinned), Hugging Face left alone. A constant inaudible
  signal keeps the recording's sound in step with the picture (Chrome otherwise sends no sound in the silences and the
  recorder runs the sentences together). Tested: a 1:48 flight, audio and video 108.3 s each, speech where she speaks.
  This voice says "Bass Harbor" as "base": the "Basse" respelling (formants checked) puts it right.

## 2026-10-31 — Bird's-eye: on the way to a place, she tells you about it (v1082)

- Requested: "On the way to a place, say as much as you have time to say about that place. Keep it interesting,
  talking about history, geographical features". After "Next, Castine, 16 miles to the north", the app's own History,
  Island Info, Geology and Paintings entries (data/documents.geojson) within 3 km of the place, the nearer and the more
  historical first, read in whole sentences, as many as fit before she's there (2.6 words a second, a few seconds
  clear); none twice in a flight. Tested: Stonington's granite boom (254 words) ended 12 s before arrival, Castine's
  Fort George (210 words) likewise; nothing cut off. Places without entries (New York, San Francisco) just get the call.

## 2026-10-31 — Bird's-eye: your places' towns, right (and yours to set) (v1081)

- Reported: "Ned and Mary's place is in Bass Harbor. Cartwright's place is in Southwest Harbor"; "Crow Island is its
  own place. It is not 'In Islesford'". Fixed three ways:
  - The chart cuts big islands into pieces at its cells' edges (Mount Desert is several), so "the same land" missed;
    pieces that share a corner are now one landmass.
  - A name that's a place itself (an island, a ledge, a point, a cove…) gets no town; a place on the water only one
    within 1.2 km; a village inside a town's box is that town's (Manset is Southwest Harbor's); a village wins over a
    town only when less than half as far.
  - Each of My places shows its town as spoken ("in Bass Harbor") — click it to set the town yourself, or clear it
    for none; kept with the place.

## 2026-10-31 — Bird's-eye: record a helicopter tour as a video (v1080)

- Requested: "there should be a button for saving a recording of a helicopter tour". ⏺ in the flight's bar (● m:ss
  while recording; press again to stop), or Record it ticked before ▶ Fly for the whole flight. It records this tab
  (the browser asks first to share it), labels and captions with the view; where a tab can't be recorded, the 3D view
  alone. It stops 3 s after she lands and saves "Ted's Birdseye flight, <bay>, <date time>.mp4" (or .webm) to
  Downloads. Tested: a 1:47 flight, 1280×656 H.264 ~27 fps. The narration isn't in it (the browser's speech doesn't
  go through the tab's sound). Ted's Birdseye's page lets its frame record (display-capture).

## 2026-10-30 — Bird's-eye: your places named with their village too (Bernard, Manset, …) (v1079)

- Reported: "ted and julias' place is in Bernard … Lucy's place is also in Bernard" (they were "in Bass Harbor":
  Bernard isn't one of Bird's-eye's towns). The chart's built-up areas (BUAARE: Bernard, Manset, West Tremont, …)
  are candidates beside the towns; the nearest on the same land wins (a village within 3 km, a town within 5):
  "Lucy's place in Bernard", "Ned and Mary's place in Bass Harbor", "Crow Island".

## 2026-10-30 — Bird's-eye: an island is a place unto itself (v1078)

- Reported: "Crow island, and every island, is a place unto itself. It's not 'in Islesford'". A place of yours gets
  its town only when it's on the same land as the town (the chart's land polygons; the town's is the one most of
  its box is on): "the ball field in Islesford", "Ned and Mary's place in Bass Harbor", but "Crow Island". A place on
  the water, only with a town within 2 km.

## 2026-10-30 — Bird's-eye: your places are spoken with their town (v1077)

- Requested: "instead of just saying a named location, like Ned and Mary's place, say Ned and Mary's place in Bass
  Harbor". My places and the landing spots you add are spoken with the nearest town within 5 km ("Ned and Mary's
  place in Bass Harbor"): in the plan at take-off, "First / Next, …", on arrival, "Landing at …", and as a landmark
  passed; not when the name already has it. The bar's caption keeps the short name.

## 2026-10-30 — Bird's-eye: the flyover names the landmarks it passes; rename your landing spots and labels (v1076)

- Requested: "mention the main landmarks we fly over, like southwest harbor, and bass harbor". On each leg she names
  what she passes: "Over Southwest Harbor." / "Beech Mountain, on the left." The towns and harbors (within about 2
  miles), the big bridges, the summits over 150 m (Cadillac, Sargent, Blue Hill, Megunticook…, within 3), and My
  places; each once a flight, not the stops nor where she's just been, and only when nothing else is being said.
- Requested: "We need to be able to edit place names we've added". The landing spots you add (named "a spot near …")
  now have ✎ too, as My places do; and a double-click on a 📍 label on the map opens its name for editing in the
  panel (its single click, fly there, waits a moment in case).

## 2026-10-30 — Bird's-eye: the flyover narrates its itinerary (v1075)

- Requested: "voice narration, at least calling out each spot on the itinerary". At take-off, the plan ("Taking off
  from Knox County Regional Airport. 3 stops: Stonington, Castine, then a landing at Islesford field. Then back
  here."); as each leg starts, "First, Stonington, 19 miles to the east" / "Next, …" / "Heading in to land at …"
  (queued after what's being said, once a leg, ships left to their arrival); each name on arrival, as before; and
  "Landed at … That's the end of the flight." The checkbox "Say the names" is now "Narrate".

## 2026-10-30 — Bird's-eye: the version in the bottom left corner (v1074)

- Requested: "put it in the bottom left corner". The version now leads the credits line there ("v1074 · Elevation
  USGS 3DEP · …"), kept as the credits change; the subtitle under the bay's name is back to just its name.

## 2026-10-30 — Bird's-eye shows its version (v1073)

- Reported: "I don't see the version number on the page" (Ted's Birdseye). Under the bay's name: "Ted's Birdseye,
  from AudioChart · v1073" (or "Bird's-eye view · v1073"); bay3d.html loads js/version.js up front.

## 2026-10-30 — Bird's-eye: My places' labels can be dragged (v1072)

- Requested: "make the places I label draggable". A 📍 label on the map follows the pointer once moved 5 px (finger
  or mouse) and stays where it's let go, saved; a press that doesn't move still flies there. Each place now keeps
  the id it was first given, so a moved one keeps its tick and its Land / Over in the Flight plan. The map doesn't
  pan under the drag.

## 2026-10-30 — Ted's Birdseye: an opening screen (birdseye site; AudioChart unchanged at v1071)

- Requested: "an opening screen, with a special logo". On Ted's Birdseye's own page (design/birdseye/site/, pushed to
  github.com/egilchri/birdseye): its icon large, "Ted's Birdseye", AudioChart's logo and "from AudioChart" under it,
  "The bays from the air", and the bay's own loading line; it fades once the bay is up (2.5 s at least), or at a tap.

## 2026-10-30 — Bird's-eye: My places (label a spot) and the Flight plan (your order, land or fly over) (v1071)

- Requested: "the ability to label points on the map, and have them added to the menu". My places: ＋ Label a spot,
  a tap anywhere (land or water; another tap moves it) and a name. Labelled 📍 on the map (a tap flies there), listed
  with a tick (a stop), ✎ rename in place, ✕ forget; kept for each bay (audiochart-bay3d-myplaces-<bay>).
- Requested: "the ability to specify the order of stops and pass overs that the helicopter does". The Flight plan,
  above ▶ Fly: the ticked stops numbered in the order she'll fly them, the shortest round until you move one with
  ▲▼ (↻ Shortest route puts it back); at a spot on land (the landing spots, My places ashore) 🛬 Land or ✈ Over.
  The flight follows it; Stop for ships still adds ships between. The Bridges tour flies the shortest round.
- In Bird's-eye inside AudioChart too, and in Ted's Birdseye.

## 2026-10-30 — Ted's Birdseye at an address of its own, egilchri.github.io/birdseye/ (v1070)

- On a Mac with AudioChart installed, Chrome folded Ted's Birdseye into AudioChart (its scope, ./, covers every page
  under /AudioChart/): no Install, and Create shortcut made another AudioChart. Ted's Birdseye now lives at
  /birdseye/ (github.com/egilchri/birdseye, source design/birdseye/site/): a page of its own with its manifest, icons
  and service worker, showing AudioChart's Bird's-eye (bay3d.html?app=birdseye) full-window, so the code and data
  stay AudioChart's, one copy. On the live site bay3d.html?app=birdseye opened directly, and the old
  /AudioChart/birdseye/, go there. AudioChart's birdseye.webmanifest and icons are gone (the icons are the site's);
  About AudioChart opens in a new tab from inside it.

## 2026-10-30 — Ted's Birdseye's app claims only the Bird's-eye page (v1069)

- Its manifest's scope was "./", the same as AudioChart's, so Chrome treated it as part of an installed AudioChart
  ("Open in app" opened AudioChart). Now "./bay3d.html": the narrower scope, which Chrome prefers for that page.

## 2026-10-30 — Ted's Birdseye gets its own home-screen icon (v1068)

- Requested: "give it its own home screen icon". With ?app=birdseye, bay3d.html adds birdseye.webmanifest ("Ted's
  Birdseye", starting at bay3d.html?app=birdseye) and its icons, so adding it to a home screen makes an app of its
  own beside AudioChart. The icon (design/birdseye/make_icon.py → icons/birdseye-{512,192,180}.png): an island from
  above, the red Flyover helicopter over it, and AudioChart's icon as a badge, AudioChart staying the parent brand.
  It registers the service worker at the same address app.js does, so it works offline too.

## 2026-10-30 — Ted's Birdseye: Bird's-eye on its own (v1067)

- Requested: "a strictly birdseye display and UI with everything 'not birdseye' removed ... distinguish the two UI's,
  in terms of branding and emphasis". birdseye/ opens bay3d.html?app=birdseye: "Ted's Birdseye, from AudioChart"
  (AudioChart stays the parent brand: the About AudioChart link, the logo on the helicopter), every bay on
  the switch (Penobscot, Casco, SF Bay, Piscataqua, New York; no unlock needed), and in every bay what an armchair bay
  leaves out: route waypoints and ▶ Sail it, 🗺 Chart, and Back to AudioChart. The flag rides along when you
  switch bays. AudioChart's own Bird's-eye is unchanged. The bay switch wraps when its buttons don't fit.

## 2026-10-29 — Bird's-eye: Brooklyn and Queens buildings inland; bridge towers without boxes (v1066)

- Brooklyn and Queens had buildings only along the waterfront. Four new tiles from NYC Open Data's footprints:
  Downtown Brooklyn, Fort Greene and Park Slope; Sunset Park and Bay Ridge; Bedford-Stuyvesant and Bushwick; Long
  Island City and Astoria. Rowhouse tiles ran 10 MB, so design/buildings/round_coords.py rounds them to 6 decimals and
  drops corners within 0.4 m of a straight line (about 7 MB); clip_to_older.py drops a new tile's buildings whose middle
  is in an older tile's box (Long Island City's box takes in Midtown's east edge), so none is drawn twice.
- OSM maps the towers of the Manhattan, Brooklyn, Williamsburg and Queensboro bridges as 80-105 m buildings, drawn as
  brown boxes over the modelled towers: design/buildings/strip_bridge_towers.py drops any footprint within 60 m of a
  modelled tower, on its bridge's line.

## 2026-10-29 — Bird's-eye: Manhattan's buildings to Washington Heights, flat roofs; a bridges tour (v1065)

- Reported: "what's with all the unrealistic looking buildings in the snapshot?" (the Upper West Side): there were no
  buildings north of Midtown, only the aerial photo's rooftops and shadows draped on the ground. Four new tiles: the
  Upper West Side, the Upper East Side, Harlem and Washington Heights (to the George Washington Bridge). Overpass
  was down, so build_town.py can take New York City's own footprints and roof heights (FOOTPRINTS=nyc, NYC Open
  Data's Building Footprints, credited in the scene); the Upper West Side's had come from OSM.
- Half of New York's buildings had gable roofs (the lidar's rise on top was a water tank or a bulkhead): in all 15
  New York tiles a gable on anything 11 m or taller is now flat (about 24,000), and build_buildings.py does the same
  for the nyc palette from now on.
- Requested: "I think we should offer a bridges tour". Under Bridges, "✈ Bridges tour" ticks the bay's big bridges
  (those drawn as themselves; else all) alone and flies them, nearest first: 11 in New York, about 9 minutes.

## 2026-10-29 — Bird's-eye: New York's big bridges as themselves (v1064)

- Requested: "Please make an effort to make the main New York bridges look more realistic". Eight more get specs of
  their own (design/bridges/build_bridges.py; towers at the chart's piers, clearances the chart's): the Manhattan,
  Williamsburg, Bronx-Whitestone and Throgs Neck suspension bridges and the Robert F. Kennedy's suspension span over
  Hell Gate (towers, cables, anchorages), the Queensboro's cantilever trusses deep over its four piers, and the
  Hell Gate (red, between its granite towers) and Bayonne steel arches. bridges3d.js draws arch ribs, their hangers
  and posts, and main cables as tubes of their thickness. Overpass was down, so a spec can now give its centre line
  as points (`line`, from the OSM ways already in the file); only these bridges were rebuilt and spliced in, the
  plain pieces they replace taken out.
- Building tiles from NYC Open Data (FOOTPRINTS=nyc in design/buildings/build_town.py) are in progress, not in this
  release.

## 2026-10-29 — Bird's-eye: New York's ferries as themselves (v1063)

- Requested: "I think you are making the new york ferries look like the Maine ferries. Please make an effort to make
  them look more realistic". Every passenger boat the live AIS showed in New York was drawn as a Maine State Ferry
  car ferry. harborferries3d.js now draws, by name, where she's bound and her size (livefleet.js identify):
  the Staten Island Ferry (double-ended, all orange, three passenger decks, a pilothouse each end, the stack
  amidships; the John A. Noble and Alice Austen with two), the fast catamarans in NYC Ferry's blue and white,
  NY Waterway's navy, red and white and Seastreak's, and the sightseeing boats (Circle Line's, Statue City
  Cruises', the rest). Their cards say which they are ("Staten Island Ferry", "NYC Ferry", ...).

## 2026-10-29 — Bird's-eye: an overview map; the Flyover's clock; Coast Guard take-off; Bass said right (v1062)

- Requested: "an overview map in the lower right hand corner of the screen". overview2d.js: the bay's land (its
  chart's land.geojson), what you're looking at (a wedge from the camera to the point it looks at) and the
  helicopter (red); a tap flies you there (pausing a flyover). In the app it sits beside the tide box, in the corner
  while she flies; "–" folds it to a 🗺 button (remembered; folded to start with on a phone).
- Requested: "a clock or some way of showing elapsed time and how much time to go". The flyover bar shows
  "⏱ 0:18 · 2:00 to go": time flown (not counting pauses) and the tour's time to go, worked out from the legs, stops,
  landings and take-offs left, again at the start of each leg (flyover.js).
- Requested: "add the Coast Guard station as a takeoff possibility". regions3d.js `bases`: Southwest Harbor Coast
  Guard Station (its wharf apron); 🛫 Change offers the other two spots by short names, and the bar wraps if need be.
- Reported: "it's Bass Harbor, Bass rhymes with sass". v1052's speech respelling "Bas" came out "bahs": measured
  with macOS's Samantha (plain and Enhanced), "Bass" is said exactly as "base", "Bas" with bah's vowel, "Basse" with
  sass's (vowel F2 ~1,800 Hz). tts.js now says "Basse Harbor"; Piper's lexicon likewise (espeak: /bæs/).

## 2026-10-29 — Bird's-eye: the Places panel keeps to its width, above the buttons (v1061)

- Reported: "I don't see 'Use Bar Harbor airport'". v1059's long "Southwest Harbor Coast Guard Station" had widened
  the panel's grid column past the window's edge, and the take-off spot's Change button (which offers it) with it.
  The panel's column is now its width and long names wrap (bay3d.html). Inside the app the panel also sat on the
  buttons' second row when they wrap; it now sits above them however many rows they take (--scale-h).

## 2026-10-29 — Bird's-eye: the George Washington Bridge stands up (v1060)

- Reported: "The George Washington Bridge looks like it fell down". OSM has it in halves meeting mid-river, and with
  no spec of its own each half was drawn as a plain deck ramped down to the water at both ends: a V into the Hudson,
  and no towers. It has a spec now (design/bridges/build_bridges.py SPECS): 184 m towers at the chart's tower piers,
  cables from the anchorages over them, sagging to just over the deck mid-span, the deck 66-69 m (58.8 m charted
  clearance under the lower level, the upper on a 9 m truss), 36 m wide. Only its entry in
  www/data/bridges/new-york-harbor.json was rebuilt and swapped in (the 8 broken pieces out); the other bridges are as
  they were.

## 2026-10-29 — Flyover: a look round where she lands; the Southwest Harbor Coast Guard Station as a landing spot (v1059)

- Requested: "more focus to the surrounding landscape, when we land". Once she's down, the view rises off her and
  back (600 m out, low, near the horizon) and turns slowly round her, so you see the place and the hills beyond;
  on a landing on the way it comes back in for the take-off (she sits 14 s now, was 6); at the end of the tour she
  sits 9 s with it before the tour ends. A hill behind lifts the view higher (flyover.js lookRound; bay3d.js passes
  the ground's height).
- Requested: "Add the Coast Guard Station in Southwest Harbor as a place to land": its wharf's apron, Clark Point
  (regions3d.js landings).
- Found testing it: a spot on a wharf put her under its planks. Take-off and landing spots now sit on a pier or
  wharf deck where there is one (bay3d.js deckAt), and a tap on a pier counts as land when picking a spot.

## 2026-10-29 — Flyover: range and bearing on long legs; Bar Harbor's airport as a take-off spot (v1058)

- Requested: "For longer legs, please put the range and bearing to the place". On a leg too long to fly in real time
  (the ones marked ⏩), the bar shows her range and magnetic bearing to the stop, updated as she goes:
  "2 of 4 · Castine · 18 nm 275°M · ⏩ ×5 speed" (flyover.js; bay3d.js passes its magTxt).
- Requested: "Add the Bar Harbor airport as a place to start a Penobscot journey". regions3d.js `bases`: Bar Harbor
  Airport (its apron, placed on the NAIP photo). 🛫 Change offers "Use Bar Harbor Airport" beside the Knox County
  one; the choice is remembered.

## 2026-10-29 — Flyover: the compass rose stays up, twice the size on a laptop (v1057)

- Requested: "add back the compass, and on the laptop, make it about twice as big". While flying, the chart's compass
  rose shows over the full-window 3D view (still turning with it; not draggable mid-tour, no zoom-to-me button);
  140 px on a wide screen with a mouse, its usual 70 px on a phone or tablet (app.css, `#app.flyover-on`).

## 2026-10-29 — Flyover: landings on the way, a clear screen while flying; the left rail fits a short window (v1056)

- Requested: "designate some landing spots during the flyover. For example, Crow Island in the Cranberry Isles, or the
  open soccer field on Islesford". Bird's-eye's panel has Landing spots: the bay's own (regions3d.js `landings`;
  Penobscot: Crow Island's grassy top and the Islesford field by the town dock, both placed on the NAIP photo) and
  any you add (＋ Add a landing spot, then a tap on land; ✕ forgets one). A ticked one is a stop where she comes in,
  settles, sits 6 s with the rotors idling, and lifts off for the next. Stops are now ordered nearest first from
  where she takes off, not from where the camera happened to be.
- Requested: "while we are doing a helicopter flyover, please hide all not strictly necessary ui controls ... Bring
  them back when the flyover terminates". While she flies, Bird's-eye shows only the flyover bar, a ship's card and
  the credits (body.flying), and inside AudioChart the 3D view covers the whole window over the chart's bars, rail
  and buttons (#app.flyover-on). Both go when the tour ends, is ended, or Bird's-eye is closed.
- Requested: "make the column fit". Over Bird's-eye on a window under 800 px tall the zoom and tilt sliders shorten;
  under 660 the pan pad goes (dragging pans the 3D view); under 590 the sliders shorten again. Checked at 760, 640
  and 560 px: the column ends above the mic button.
- Headless Chrome: a tour from Northeast Harbor landing on the Islesford field and Crow Island and back, and the
  app's controls hidden during the flight and back after ✕.

## 2026-10-28 — Bird's-eye: the version label clear of the tilt slider (v1055)

- Reported: "the tilt slider is in front of the version number". Over Bird's-eye the version sat in the bottom-left
  corner, under the left rail's column (zoom, pan, tilt), which reaches the corner on a window under ~700 px tall.
  It now sits just right of the column (app.css). Headless Chrome 1440×640: label at x 96–152, rail ends at x 84.

## 2026-10-28 — Manset said right (v1054)

- Reported: "You are pronouncing it like it's MANsayt". The spoken text now says "Mansett" (MAN-set; tts.js,
  speech only, the printed name unchanged). Piper already said it right, so it's on the lexicon's ok list.

## 2026-10-28 — Flyover: a helicopter's speed, sped up on long legs and saying so (v1053)

- Asked: "how fast is the helicopter going? Is it at all realistic?" It wasn't: every leg took 4–18 s, so a 20 km
  hop was flown at ~2,000 knots. Now she cruises at a touring helicopter's 130 knots, in real time for legs of up to
  15 s; longer legs are squeezed (5 km in 38 s rather than 75; 20 km in 77 s rather than 5 min), and the bar shows
  how much faster than real ("⏩ ×4 speed"). She speeds up and slows down at each end and holds a steady speed between.
- She now flies a straight line at that steady speed, nose along her track, turning to each stop's view as she comes
  in. (Before, the camera's target moved evenly and the camera swung round it, so her own speed went up and down,
  to twice the average.) Long legs climb no higher than a helicopter would (camera ~2 km off at most, not 12 km).
- Each stop's name is said about 4 s before arriving (it was at 70% of the leg, too early on a long one).
- Headless Chrome, SFO → Bay Bridge → Golden Gate → landing: steady 562 kn (×4) and 433 kn (×3) legs, landing on the pad.

## 2026-10-28 — Bass Harbor said right (v1052)

- Reported: "Bass Harbor ... pronounced wrong". Voices read Bass as the low note ("base"); the spoken text now says
  "Bas Harbor" (tts.js, speech only; the printed text keeps Bass), for the Flyover and everything else the app says.

## 2026-10-28 — Bird's-eye goes easy when idle (v1051)

- Requested: "make it go easy when idle". Bird's-eye drew the scene 60 times a second even with nothing changing.
  Now, after 4 s with no touch, mouse or key, and nothing flying, following or riding, it draws 12 a second (ships
  and cars still move, in smaller steps); any input brings back the full rate at once. Headless Chrome: about a
  quarter of the CPU while idle (11% against 40–47%).

## 2026-10-28 — Flyover: SFO's helipad off the runway (v1050)

- Requested: "move the SFO pad off the runway". The pad sat on the airport's reference point, where the runways
  cross; it's now on the north ramp beside the big hangar (37.6261, -122.3752), checked on the NAIP photo.

## 2026-10-28 — Flyover: take-off and landing, the AudioChart helicopter; no more bare green ground (v1049)

- Requested: "We should always take off from the same place ... a way to specify takeoff and landing spot". Each
  bay has a heliport in regions3d.js (Knox County Regional Airport, the Portland Jetport, Pease, SFO, the Downtown
  Manhattan Heliport). The helicopter waits on a helipad there; a tour starts with her rotors winding up, lifting
  off and climbing away (the view swinging from her side to astern of her), and ends with her coming in over the
  landing pad, settling onto it and winding down. Under ▶ Fly: 🛫 From … Change, and 🛬 Lands … Change; Change, then
  a tap on land, picks a spot (named after the nearest charted place or town); the take-off can go back to the
  heliport, and the landing back to the start or "Stay up" (no landing). Remembered for each bay.
- Requested: "It would be nice if the AudioChart logo was on the helicopter". The app's icon in a white ring on both
  sides of her cabin, and "AudioChart" in white along her tail boom (heli3d.js).
- Requested: "bar harbor is looking a little sparse". A detail tile's aerial photo can take the USDA service 20-30 s
  the first time; until it came, the ground was plain green and treeless. Now the whole bay's photo (and trees from
  it) is draped on the tile meanwhile: coarser, but the right colours (gridMesh takes a separate photo for its
  texture coordinates).

## 2026-10-28 — Flyover by helicopter; ✈ Places inside the app (v1048)

- Requested: "I want the helicopter to fly around, giving the tour". The red helicopter from the sailors-page videos
  (new js/heli3d.js) now flies the Flyover, the camera riding just behind her as in the videos: banked into the
  turns, rotors turning, circling each place. Paused (any drag, zoom or tap), she hovers where she was; ▶ and she
  eases back in front of you and flies on. On a phone held upright she flies a little further off.
- Requested: inside AudioChart, Bird's-eye's side panel is hidden, so the places, bridges and ▶ Fly weren't there. A
  ✈ Places button in its toolbar now opens them (above the buttons on the right; under the bay switch on a phone),
  and the list closes once you pick a place or start a flyover. The flyover's bar sits under the bay switch there.

## 2026-10-28 — Bird's-eye: bridges as places and flyover stops (v1047)

- Requested: "add the bridges as stops". Under Towns and harbors, a Bridges list: San Francisco's eight (Bay,
  Benicia–Martinez, Carquinez, Dumbarton, Golden Gate, Napa River, Richmond–San Rafael, San Mateo–Hayward) and
  New York's sixteen (any named road bridge 700 m or longer, so the George Washington, Manhattan, Williamsburg,
  Queensboro and Throgs Neck too, not only the Brooklyn and Verrazzano). A click flies there; a tick makes it a
  Flyover stop. Each is seen across its middle at an angle, from the side with the most water under the camera, far
  enough back to take in most of it (bridgeView in bay3d.js; bridges3d.js returns the places).
- Ticked bridges are remembered with the towns (they load a moment later, so their ticks are kept until they do).

## 2026-10-28 — Bird's-eye: Flyover (v1046)

- Requested: "a flyover feature in the app ... a table of places, and they would check which ones they wanted to fly
  over". Each place in Bird's-eye's Towns and harbors list has a tick box; ▶ Fly over flies the camera over them in
  turn, nearest first and with no crossing legs. It climbs for the long hops, comes down low at each place, says its
  name (tts.js, the device's voice; "Say the names") and turns slowly round it for a few seconds.
- Stop for ships (on by default): on the way, the tour swoops down to the biggest ship or ferry near the route,
  preferring one under way, keeps up with her, and opens a live vessel's card. One for every two places, four at
  most.
- A bar shows "2 of 5 · Sausalito" with ⏸ and ✕. Any drag, zoom or tap pauses it where you are; ▶ flies on to the
  same stop, and ✕ or Esc ends it. Picking a place, the whole bay or a ride ends it too. The ticks and the two choices
  are remembered for each bay. On a phone the bar sits above the bottom buttons.
- New js/flyover.js (the flying, the voice and the bar; bay3d.js chooses the stops). The device's voice gets the
  names it says wrong respelled (Vinalhaven, Carquinez, Rafael, Tiburon, buoy).

## 2026-10-28 — Bird's-eye: the help line clear of the credits (v1045)

- Requested: the help line along the bottom overlapped the photo and data credits on a laptop-sized screen, in every
  bay. It now sits just above them; bay3d.js tells the page how tall the credits are, so it stays clear when they wrap.
  The places panel stops a little higher, so the help can wrap to two lines on a narrow window without covering it.

## 2026-10-28 — Bird's-eye: armchair bays (v1044)

- Requested: San Francisco and New York are for armchair touring and have no chart in AudioChart, so their Bird's-eye
  leaves out what leads to one. regions3d.js marks them `armchair: true`, and bay3d.js then hides the Route waypoints
  picker (your saved routes are Maine's; a remembered one no longer loads there) and ▶ Sail it, and drops 🗺 Chart on
  ship cards, the follow bar and the view row. "Back to AudioChart" becomes "About AudioChart" (the sailors page), and
  the help line talks about 📡 Live and ship cards, not routes. The Maine regions are unchanged. Direct link:
  bay3d.html?region=sf-bay (or new-york-harbor).

## 2026-10-28 — Bridge traffic; SF bridge-to-bridge flyover; New York tour narration fix (v1043)

- Requested: "it would be nice to have cars on all bridges". Bird's-eye now draws cars and a few trucks moving at about
  50 mph on every named road bridge in bridges3d.js (the Golden Gate, Bay Bridge, Richmond–San Rafael, Carquinez,
  Benicia, San Mateo, Dumbarton, New York's and the Piscataqua's). They drive on the right; a same-named pair of decks
  with ends together is one-way each, in OpenStreetMap's drawing direction. They glow a little at night. Also fixed:
  the bridges' load error handler had ended up inside a comment.
- Tab 15 on the sailors page: San Francisco Bay, bridge to bridge. One minute by helicopter from outside the Golden
  Gate past Sausalito and Tiburon, to the Richmond–San Rafael and Carquinez bridges, then back over the Bay Bridge to
  the Ferry Building. Recorded by design/pending/sf-flyover/record.mjs. Narration checked with tts.py; Rafael,
  Carquinez and Tiburon were respelled for Piper (ruh-FELL, car-KEE-nez, TIB-er-on).
- New York helicopter tour (tab 12): "Hanseatic" re-voiced as han-see-AT-ic (Piper said han-SEE-tic); only line n8
  changed.

## 2026-10-28 — Penobscot helicopter tour: narration fixes (v1042)

- Requested after a phoneme check of the Piper narration: Vinalhaven now VY-nul-hay-vun (respelled "Vynalhaven" for
  Piper; it said VIN-), Buoy F now BOO-ee ("Booey"), no sentence-break pause after "Captain E", and "behind its nearly a
  mile of" corrected to "behind nearly a mile of". Same frames; only lines n2–n4 re-voiced and the video rebuilt.

## 2026-10-27 — Bird's-eye: the clock is the bay's time (v1041)

- Requested: "fix the clock to use the region's time zone". San Francisco at 5 pm read 20:11 on a computer in Maine.
  Each bay in regions3d.js has a `tz`; the new js/regiontime.js gives the bay's time of day, today's date and h:mm.
  Bird's-eye's 🕗 clock, the sun and night light it sets, the ferry and cruise-ship timetables, the cruise-call day,
  the current forecast's time, and the times on the Buoy F, tide-gauge, observation and NWS lines all use it. The
  chart and the helm view keep the device's own zone (they don't set one).

## 2026-10-27 — Sailors page: San Francisco by helicopter (v1040)

- Tab 14 on the sailors page: a one-minute helicopter tour of San Francisco Bay in Bird's-eye with live AIS (the Golden
  Gate, Alcatraz, the car carrier Themis Leader at Richmond with her card opened and closed, the Bay Bridge, the Ferry
  Building, downtown). Recorded by design/pending/sf-tour/record.mjs (the New York method; the scene clock hidden, as
  it reads this computer's Eastern time), built by build.py.

## 2026-10-27 — Sailors page: Penobscot Bay by helicopter (v1039)

- Tab 13 on the sailors page: a one-minute helicopter tour of Penobscot Bay in Bird's-eye (Rockland breakwater, the
  Vinalhaven ferry on her timetable, Buoy F's live card opened and closed, the Fox Islands Thorofare, Camden). Live AIS
  off (only two Penobscot vessels were heard that evening, and live hides the timetable ferries). Recorded by
  design/pending/penobscot-tour/record.mjs at ?clock=13:39, built by build.py, same method as the New York tour.

## 2026-10-27 — Sailors page: New York by helicopter (v1038)

- Tab 12 on the sailors page: a one-minute tour of New York Harbor in Bird's-eye with live AIS (Port Newark, a ship's
  card opened and closed, Liberty, the Hudson). Recorded frame by frame on a stopped clock by
  design/pending/nyc-tour/record.mjs (`--dots` keeps the vessel dots, off by default) and built by build.py.

## 2026-10-27 — ⛵14: jump to where the boats show (v1037)

- Requested: "I want to be able to jump to level where I can see the boats and ships". A ⛵14 button under the zoom
  slider (desktop, where the slider is) takes the chart, or Bird's-eye open over it, straight to level 14.

## 2026-10-27 — A second click puts a boat's card away (v1036)

- Requested: "the first click should bring up the card for a boat. The second click should dismiss it." In
  Bird's-eye, clicking a live vessel (her dot or her 3D boat), Buoy F or the tide gauge opens her card; clicking
  the same one again closes it (`toggleCard`). Clicking a different boat switches the card to her, and a click on
  open water closes it (except in the crow's nest).

## 2026-10-27 — Live vessels' names on hover (v1035)

- Requested: "not having their names show at first but only when you hover. And leaving out the little satellite
  dish icons". In Bird's-eye, a live AIS vessel's name no longer shows all the time. It appears while the pointer is
  over her, her 3D boat or her dot, and the names it would cover give way. It has no 📡 in front. The pointer leaving
  her for a panel or a button takes the name away. On a touch screen, which has no hover, a tap opens her card as
  before. The picking that a tap uses is now `liveAt`, shared by both. The dots' browser tooltip is gone too, since
  the label replaces it.

## 2026-10-27 — Dots, not rings, at every height (v1034)

- Requested: "try it without the green and blue circles, but still seeing the boats at all zoom levels. When we zoom
  way out, I suppose they will be just dots". In Bird's-eye, each live vessel is now a small dot at every height:
  green lying still, blue underway, brass for the one you follow. Close in (within 2,500 m), there's just the boat, as
  before. ✨ Find still flashes them. `LIVE_RINGS` in bay3d.js set to true brings v1027's rings back for zoomed-out
  views.

## 2026-10-26 — Red Hook and Governors Island (v1033)

- New York's last two building tiles, after Overpass let them through: Red Hook (3,336 buildings) and Governors
  Island (245; the 2017 lidar measures two thirds of them, and the rest get default heights).

## 2026-10-26 — New York Harbor in Bird's-eye (v1032)

- **New York Harbor** (requested: "Manhattan and Brooklyn, etc"): a fifth bay in Bird's-eye, `regions3d.js`
  'new-york-harbor', covering the Lower and Upper Bay, the Hudson to the George Washington Bridge, the East and Harlem
  Rivers, the Kills and Jamaica Bay. It's Bird's-eye only, like SF Bay (the user's choice: not a chart-app cruising
  region). Its chart data is a region build of the 59 NOAA US4/US5 cells (`~/Documents/Charts/ENC/nyc_only`); a water
  mesh covers Rockaway Inlet and Jamaica Bay. The relay listens to it (`NYC_BOX`, `RELAY_V` 1032; needs a `wrangler
  deploy`).
- **Bridges:** 309, from `build_bridges.py new-york-harbor`. The Brooklyn Bridge and the Verrazzano-Narrows Bridge
  are built as specs (requested: "add proper towers for Brooklyn and Verrazzano bridges"), placed by the chart's
  tower piers. Brooklyn has its granite towers, 84 m high, with two pointed arches the roadway passes through and a
  cornice (`bridges3d.js` 'gothic'), and its anchorages. Verrazzano has steel towers 211 m high, a 1,298 m main span,
  and cables to its anchorages. The rest are decks at their charted clearance.
- **Buildings** (OSM, lidar, NAIP, a brick-and-brownstone palette): Lower Manhattan, SoHo/Tribeca/LES, Chelsea and the
  Village, Midtown, Brooklyn Heights and DUMBO, Williamsburg and Greenpoint, Liberty and Ellis Islands, Jersey City's
  waterfront and Hoboken: about 55,000. New York's lidar is from 2017, so `build_buildings.py` now takes OSM's height
  where it's well above the lidar's. That covers towers built since the survey (Central Park Tower 472 m, One
  Vanderbilt, Hudson Yards) and ones too slender for its points (432 Park, 426 m). Red Hook and Governors Island
  failed on Overpass and are still to do. Also the Isles of Shoals (Piscataqua, 72 buildings).
- **Trees** (requested: "fix the spruce trees in Brooklyn"): SF Bay and New York (`trees: 'broadleaf'`) get round
  street and park trees, and only plainly green cells of the photo count as trees (`addCanopy`'s strict). The old
  test took building shadows and dark roofs for spruce forest.

## 2026-10-26 — SF Bay and Piscataqua buildings, finished (v1031)

- **SF Bay**, all rebuilt with v1028's tall-building heights and multipolygon outlines: Fisherman's Wharf and North
  Beach (4,147), the Embarcadero's piers and Telegraph Hill (new), the Marina (3,250), South Beach and Mission Bay
  (new), Treasure Island, Alcatraz, Sausalito, Tiburon and Belvedere, and Jack London Square. Downtown's towers are
  at their real heights (Salesforce Tower 324 m).
- **Piscataqua** (new): Portsmouth (1,647 buildings), Kittery and the Navy Yard (2,120), New Castle (657) and Kittery
  Point (522), with heights from New Hampshire's 2019 coastal lidar. Maine's 2020 survey had none for Kittery, and
  New Hampshire's misses a fifth of it, so those buildings get default heights. The Isles of Shoals failed on
  Overpass and are still to do.

## 2026-10-26 — AutoRoute keeps off the shore (v1030)

- Requested: "add the shore clearance check to the router". The router's land check only stopped a leg *crossing*
  the shore, so a straight leg between two good waypoints could cut a point of land by a few metres (the
  Piscataqua's bends: 0–5 m; Rockland to Eggemoggin Reach: 5 m). Now a leg within ~56 m (`SHORE_STANDOFF_NM`) of
  the charted shoreline costs up to 0.5 nm more in the search (`_shorePenaltyNm`). It works like v784's shoal
  standoff: a cost, never a block, so a narrow passage that's the only way through is still taken. A hard standoff
  broke 6 of 8 regression cases in v710. The straight-run simplifier won't bring a leg closer to shore either. A leg
  still within ~20 m after the search, away from the route's own start and destination and off a charted channel,
  gets the ⚠ "close to shore" warning.
- Results, checked independently in shapely: the closest mid-route pass went from 5 m to 62 m on Rockland to
  Eggemoggin (+0.04 nm), from 41 m to 52 m on Rockland to Carvers, and from 2 m to 51 m and from 0 m to 52 m on the
  Piscataqua's harbor-entrance-to-Dover-Point and Great Bay routes. Close passes within 0.2 nm of a route's own ends
  (a dock, a harbor) are exempt by design, as for shoals. The full routing suite passes and fails as before; searches
  take about 5–10% longer (case [32]: 10.3 s against its 36 s limit). The shoal grid is now `_outlineGrid`, shared
  with the shore; its results are unchanged.

## 2026-10-26 — The Piscataqua, rebuilt: AutoRoute up the river to Great Bay (v1029)

- **Region rebuild** (requested: "fix the Piscataqua land data too"): the six US5 cells missing since v399
  (US5NH1AD, 1AE, 1BB, 1BC, 1CC, 1DC: the upper river and Great Bay) are downloaded, and the region is built again
  with all 22 cells. Charted soundings inside its land: 427 of 5,563 before, 5 now. The hazards, buoys, channels and
  place names in those waters are new too. `backfill_light_names.py` now tries each Overpass mirror in turn, three
  rounds, instead of failing the whole build on one busy server.
- **Water mesh for the river** (`build_water_mesh.py`, as Deer Isle's): the router's own candidate points don't
  chain up the narrow, winding river, so the mesh gives it mid-channel waypoints from the harbor to Great Bay.
- **Partial mesh path** (`Query.waterMeshPath`'s `partial`): the river's mesh comes in pieces (the harbor's and the
  river's). As a last retry only (router.js Retry C), the router is given the part of the mesh path that exists and
  bridges the rest itself. Seeded into every search, it had sent Bay Ledge -> Eggemoggin Reach (case [23]) the long
  way round, 23 nm instead of 14.7 nm.
- **Land-check fix** (`Query._segIntersect`, see INCIDENTS.md): a leg crossing the coast exactly at a shoreline vertex
  passed as clear. Found when a "route" to Great Bay crossed Portsmouth.
- AutoRoute check, 8 Piscataqua routes (harbor entrance to Portsmouth, Dover Point and Great Bay; Pepperrell Cove to
  the Isles of Shoals; Little Harbor to York; Portsmouth to Rye and to Great Bay; the Shoals to Portsmouth): all pass,
  and no leg touches land when checked independently in shapely. Before: the three up-river routes failed. Some legs
  still pass within a few metres of a point of land at the river's bends, because the router checks a leg for
  crossing the shore, not for clearance from it. The full routing suite gives the same results as before.

## 2026-10-26 — Piscataqua in Bird's-eye; SF Bay's buildings (v1028)

- **Piscataqua** (requested: "Let's bring piscataqua online, similar to how we brought up San Francisco Bay"): a
  fourth bay in `regions3d.js`, Portsmouth Harbor up the river to Great Bay and out to the Isles of Shoals, offered
  like Casco and SF Bay (?region=piscataqua, or the switch on an unlocked device). The relay listens to it
  (`PISCATAQUA_BOX`, `RELAY_V` 1027), so Live works there. Its bridges come from `build_bridges.py piscataqua`:
  Memorial Bridge and the Sarah Mildred Long Bridge with their lift towers, the I-95 high bridge, and 33 smaller ones.
- **Found:** the region's `land.geojson` (v399) draws the river above Memorial Bridge and Great Bay as land (427 of
  5,563 charted soundings inside it). Six of its US5 cells were never on disk. They're downloaded now, and a land
  re-extraction with them drops that to 5. The full region rebuild that will ship it was stopped by an Overpass
  timeout and is still to do. Until then, AutoRoute treats those waters as land. Bird's-eye isn't affected.
- **SF Bay buildings** (requested: "more land building detail on SF Bay, commensurate with what we have in the other
  regions"): the Financial District and Embarcadero, Fisherman's Wharf and North Beach, the Marina, Treasure Island,
  Alcatraz, Sausalito, Tiburon and Belvedere, and Jack London Square. They use the same OSM footprints, 3DEP lidar
  heights and NAIP roofs as Maine, with a San Francisco wall palette. `design/buildings/build_town.py` now runs a
  town end to end. `build_buildings.py` now takes a tall, flat-roofed block's height from the top of its points
  instead of capping its pitch (Salesforce Tower had come out at 80 m; it's 324 m now). The Overpass query also takes
  multipolygon buildings. Only the downtown file has both fixes so far; the others will be rebuilt.

## 2026-10-26 — Dots, not rings, close in (v1027)

- Requested: "when we zoom in to level 14 or so, let's make the green and blue circles be just dots, so they don't
  obscure the view". In Bird's-eye, at the chart's zoom level 14 or closer (worked out from the view's height and
  width, as app.js does for the zoom slider), each live vessel's ring becomes a small dot in the ring's colour:
  green lying still, blue underway, brass for the one you follow. Farther out, the rings are as before. ✨ Find
  still flashes them, and a boat within 2,500 m still has none (v1024).

## 2026-10-26 — The shrunk Objects menu, out of the way (v1026)

- Requested: "Let's get the shrunk objects menu more out of the way". Shrunk, Objects is now a small, slightly
  translucent tab. It sits up in the toolbar's row at the right edge on a wide screen, and just under the toolbar on
  a phone, where the toolbar fills its row. It no longer covers Bird's-eye's vessel cards. Opened, it's the panel it
  always was.

## 2026-10-26 — A big sailing yacht that looks like one (v1025)

- Requested with a screenshot of Novara, a live 59 ft sloop in SF Bay: "I think we can make a 59 foot sailboat look
  more attractive, with more detail". She had been drawn as the fleet's 34 ft cruiser, at 34 ft. A live sailing vessel
  of 45 to 72 ft (13.5–22 m) is now `sailboat3d.js`'s new `yacht`, drawn at her own AIS length (`makeSailboat`'s new
  `len`). The yacht has a plumb bow, a sugar-scoop transom with a swim platform, a teak deck, and a long, low coachroof
  with a window band. She also has hull ports, a navy dodger, twin wheels on pedestals, winches, stanchions with
  double lifelines, a bow pulpit and quarter pushpits, a triple-spreader fractional rig with cap shrouds and lowers,
  a rigid vang, a stack pack and a furling drum.
- Every sloop in the fleet and in the mooring fields (daysailer, Cape Dory, pocket cruiser, cruiser) now has
  spreaders and shrouds too. They are in the shared hull geometry, so they cost no extra draw calls.

## 2026-10-26 — Close in, just the boat (v1024)

- Requested: "When we zoom in past a certain level we should just see the boat, and not the blue circle". A live
  vessel within 2,500 m of the eye (`RING_NEAR` in bay3d.js) gets no ring, blue or green, even on ✨ Find. That
  covers the one you follow, since Follow flies in to 2,500 m or closer. Farther boats keep their rings.

## 2026-10-26 — ◀ All boats and the Following bar out from under the chart's controls (v1023)

- Reported with a screenshot ("Maybe the All boats button is obscured by another window?"): inside AudioChart,
  the chart's tilt slider covered the left end of Bird's-eye's button bar, where ◀ All boats is. The bar now stops
  150 px short of the left edge. The Penobscot | Casco | SF Bay switch also covered the "Following …" bar; that bar
  now sits under it, and "SF Bay" no longer wraps onto two lines.

## 2026-10-26 — ◀ All boats: back to the view you picked her from (v1022)

- **◀ All boats** (requested: "after I click on a blue ring, and then do follow, I would like a way of snapping back
  to the original birdseye view, so I can quickly pick the next boat I want to follow"): Follow, from a live vessel's
  card or from Underway, remembers the Bird's-eye view you were in. ◀ All boats (first in the top bar) or the B key
  flies back to it, closes her card and flashes the live rings. Following one boat after another keeps the first
  view.

## 2026-10-26 — Underway vessels in flashing blue (v1021)

- **Underway rings** (requested: "try using different indicators, rather than green circles, when the boats are
  underway… blue circles, perhaps flashing"): in Bird's-eye, a live vessel making 0.5 kn or more and not at anchor
  or moored now gets a blue ring (#5cc8ff) that pulses all the time, instead of v1013's brighter green. Boats lying
  still keep the steady green ring; the one you follow stays brass. Reduced-motion turns the pulse off.

## 2026-10-25 — San Francisco Bay's chart data and bridges (v1020)

- **Region build for SF Bay** (requested: "run the region build for SF Bay"): the 55 NOAA harbor and approach
  cells for the Bay (11 US4, 44 US5; Half Moon Bay's left out), saved in `~/Documents/Charts/ENC/sf_bay_only`, run
  through `build_region.py` for 37.42–38.17 N, 122.62–122.00 W. The result is in `www/data/regions/sf-bay/`:
  108 land shapes, 4,646 hazards, 566 marks, 567 place names, and magnetic variation 12.5° E. Bird's-eye now shows
  the Bay's place names and buoys. Overpass was overloaded, so `backfill_light_names.py` now takes an `OVERPASS_URL`
  mirror and waits 180 s.
- **Water from the chart:** where a region sets `chartWater` (SF Bay only), Bird's-eye treats ground under 1.5 m
  that lies off the chart's land as water (`bay3d.js chartWater`, drawn onto a canvas per elevation grid). The
  Oakland Estuary and the Carquinez Strait are now water, and the Estuary's tile seam is gone. Live vessels whose
  positions read as land fell from 92 of 280 to 43 of 321, and every one of those 43 is stopped at a berth, its
  AIS position at the wharf's edge. Bridge piers charted as land ("Pier I", "Pylon\Tower G") aren't place labels.
- **Bridges** (requested: "don't forget to put in the Golden Gate bridge and the other bridges"):
  - **New code:** `bridges3d.js` draws `data/bridges/<region>.json`, which is built by
    `design/bridges/build_bridges.py`. The lines come from OpenStreetMap, so they sit on the bridges in the aerial
    photo. Heights come from the chart (each span's VERCLR, and the PYLONS for towers and piers) and from each
    bridge's published figures.
  - **Drawn by hand:**
    - Golden Gate: International Orange, 227 m towers at the chart's south pier and Lime Point, cables and
      suspenders.
    - Bay Bridge west spans: two suspension bridges sharing the central anchorage, towers at chart piers A, B, D
      and E.
    - Bay Bridge east span: the single tower (chart Tower G) and the Skyway down to Oakland.
    - Richmond–San Rafael: its two cantilever humps.
    - San Mateo–Hayward and Dumbarton: high-rise spans and low trestles.
    - Carquinez: the Al Zampa suspension bridge, with the 1958 cantilever truss beside it.
    - Benicia–Martinez: the concrete span, the 1962 truss, and the rail bridge with its lift towers.
    - Highway 37 over the Napa River.
  - **The rest:** 55 smaller bridges over charted water get a plain deck on piers at their charted clearance, a
    lift bridge also getting its towers. These include Park Street, High Street, Fruitvale, Bay Farm, Lefty O'Doul,
    Mare Island and Black Point.
  - **Other details:** each bridge has a name label, the bridges are lit a little at night, and the scene credit
    names OSM and NOAA. Penobscot and Casco have no bridge file, so nothing changes there.

## 2026-10-25 — San Francisco Bay, a trial run in Bird's-eye (v1019)

- **SF Bay** (requested: "do the quick test run for San Francisco Bay"): a third bay in `regions3d.js`, reached by
  `bay3d.html?region=sf-bay` (or the bay switch on an unlocked device). It has USGS terrain, NAIP aerial photos
  and Live AIS only: no chart data (place names, marks), buildings or currents yet.
- **Relay:** listens to the Bay too (core.mjs `SF_BOX`). The Bay is busy: 247 vessels within 4 minutes of
  starting, against Maine's 20 or so. `/vessels?bbox=w,s,e,n` now answers with just those vessels; Bird's-eye asks
  for its bay's and the helm view for its route's, so a Maine viewer doesn't download San Francisco's.
- **Relay deploys:** the Durable Object's name now carries `RELAY_V`. A deploy left the running object on its old
  code (the subscription without the SF box), as at v1011, so each relay release bumps it.
- **What the trial found:**
  - Bird's-eye works there unchanged: about 280 live vessels, drawn by type at the right places, from the whole-bay
    view down to the Oakland Estuary.
  - USGS elevation can't tell inland water from low land there. The Estuary reads 0.61 m and the Carquinez Strait
    0.5 m, while Foster City's land reads 0.60 m. Bird's-eye's water test (≤ 0.3 m) calls 92 of 280 vessels'
    positions land, a moving tanker in the Carquinez Strait among them. Boats aren't hidden by it (the ashore test
    wants high ground over 2 m all round), but a few berthed vessels are drawn on wharf aprons and yards. The fix is
    the chart's own land outline: the region build, not yet run for SF.
  - A visible seam in the Estuary, where one terrain tile's water is above the water surface and the next's below.

## 2026-10-25 — No more made-up sailboats wandering the bay (v1018)

- **The fleet is off** (requested: "wipe all 'fake boats' off the screen. They add confusion", meaning "the boat
  aimlessly driving around in circles"). Bird's-eye's 40 made-up sailboats and powerboats sailed short legs round
  their own patches of the bay; they no longer appear. ⛵ Follow a sailboat is hidden, and its mention left the help
  line. `?fleet=1` brings them back (the demo videos were made with them).
- Still shown: 📡 Live AIS vessels, the timetable ferries and cruise ships, the schooner Bowdoin (⚓ / 🔭), the moored
  boats, and your own boat on a route.

## 2026-10-25 — Casco's current arrows from NECOFS's finer Casco Bay model (v1017)

- **Casco arrows** (requested: "use the finer NECOFS Casco model for the arrows"): NECOFS's own Casco Bay model
  (FVCOM, its finer grid), sampled every 0.01° (about 0.6 nm). That's twice as fine as the Gulf of Maine model's
  0.02°: 2,633 points to its 599, with the narrows between the islands resolved. For example, on 2026-10-26 at
  12:00 UTC Hussey Sound ran 0.63 kn in the Casco model and 0.37 kn in the Gulf of Maine model. From high up,
  every 2nd or 4th arrow shows, as before.
- **Its hours:** UMass's file for this model holds only one day, the one after next when it's made (each
  evening). Each build (`preprocess/necofs_currents.mjs`) therefore carries forward the live site's fine hours that
  aren't over yet and adds the new file's (checked: 24 carried plus 24 new made 48 continuous hours). From the
  second day of deploys on, they cover today. Any hour the fine model doesn't have uses the Gulf of Maine model's
  arrows, as before; 🌀 Currents' tooltip says which hours are fine.
- The Casco model covers the land too, for flooding: a point that never runs 0.1 kn is taken as ashore and gets
  no arrow. The label's arrow must be on water by Bird's-eye's own elevation as well, so it never says "slack" over
  an island.
- `data/currents/casco-bay.json` gains `fine`: about 125 KB a day of fine hours.

## 2026-10-25 — Observed wind and waves: Matinicus Rock and Buoy E (v1016)

- **Observed** (requested: "now do the Matinicus Rock wind and waves"; `obs.js`): a new section in the Weather
  panel, in both Bird's-eye and the helm view, under ⟳ Forecast now. It shows what was measured at the mouth of the
  bay. Each line gives the time, the age and the reading, e.g. "Matinicus Rock, 11:30 AM (46 min ago): W 5 kn · air
  52°F · 1034 mb, steady" and "Buoy E, 11:00 AM: seas 2 ft, 12 s from SE".
  - Penobscot: NOAA's station on Matinicus Rock (MISM1) gives wind, gusts, air temperature and pressure, with the
    pressure's 3-hour trend. The Rock has no wave sensor, so the seas come from the University of Maine's Buoy E
    (E01, NDBC 44032), 9 nm WSW of the Rock in the open Gulf.
  - Casco: NOAA's Portland buoy (44007), which has both.
  - Read from NERACOOS's ERDDAP server (CORS open; NDBC's own site allows no browser requests). The readings run
    about an hour behind.
  - **⟳ Use observed** sets the scene's wind, strength and direction, from the measurement. Gusts count, and seas
    of 4 ft or more make it at least Fresh.
- In Bird's-eye, a label on Matinicus Rock: "Matinicus Rock · W 5 kn · seas offshore 2 ft, 12 s from SE".
- **Offline:** the last reading is kept with its time and shown with its age for up to 12 hours, marked "the last
  kept". With none kept the panel says so, and Use observed is greyed out.

## 2026-10-25 — Forecast current arrows in Bird's-eye, from NECOFS (v1015)

- **Currents** (requested: "now do the NECOFS current arrows"): the surface current forecast by NECOFS, UMass
  Dartmouth's FVCOM model of the Gulf of Maine (its GOM7 grid), as arrows on the water over each bay.
  - An arrow every 0.02° of latitude (about 1.2 nm): 1,405 in Penobscot and 599 in Casco. From high up, every 2nd
    or 4th.
  - Each arrow's length and colour show its speed: pale under ½ kn, cyan to 1½, yellow to 2½, orange beyond.
  - They follow Bird's-eye's clock, interpolated between the model's hours, so they turn with the tide as the clock
    runs. They cover today and about four days ahead.
  - Close in, a label for the arrow nearest the middle of the view, e.g. "Forecast current · ebb 0.8 kn 182°M ·
    15:00" (flood and ebb in Penobscot only).
  - 🌀 Currents turns them off and on (remembered); its tooltip says how far ahead the forecast runs.
  - Checked against Buoy F: at 15:00 UTC on 2026-10-25 the model gave 0.44 kn setting 157°, and the buoy measured
    0.43 kn at 162°.
- **Where it comes from:** NECOFS's server (OPeNDAP, plain http, no CORS) can't be read by the app.
  `preprocess/necofs_currents.mjs` reads it at deploy and writes `data/currents/<bay>.json` (420 KB and 180 KB):
  about 430 small requests, in about 10 s. `deploy.yml` now runs it on every push and every 6 hours. If the server
  is down the site deploys without new currents. The files are built, not committed (`.gitignore`).
- **Offline:** the forecast is kept in localStorage, so the arrows go on until it runs out; then there are none.
  Never an error.

## 2026-10-25 — The tide gauge, measured against predicted, in Bird's-eye (v1014)

- **Tide gauge** (requested: "now do the measured vs predicted tide"; `tidegauge.js`): NOAA's live water-level gauge
  for each bay, Bar Harbor (8413320) for Penobscot (Rockland has no live gauge) and Portland (8418150) for Casco,
  every 6 minutes, against NOAA's prediction for the same gauge. The difference is the surge: wind, pressure or a
  storm that the tide tables leave out.
  - A red-and-white tide staff on the gauge's pier. Its label reads e.g. "Bar Harbor tide · 11.2 ft falling · as
    predicted" (or "1.2 ft above predicted").
  - Tap it for the card: a chart of the last 24 h and the next 12 h (predicted dashed, measured solid); measured,
    predicted then, and the surge; the height now with the rate of rise or fall; the next high and low, with the
    surge added when it's 0.3 ft or more; what to add to charted depths near the gauge now.
  - Heights are feet above mean lower low water, the chart's datum.
- **Offline:** four days of predictions are kept (localStorage), so the predicted tide stays right. The last
  measurement is kept with its time and shown with its age for up to 12 hours; its surge is added to the
  prediction for the height now. With nothing kept the card says so; never an error.
- `sw.js` lets the gauge's measurements (`product=water_level`) go straight to NOAA, never served from the cache.

## 2026-10-25 — Buoy F in Bird's-eye; underway boats ring brighter (v1013)

- **Buoy F** (requested: "start with Buoy F, but … fail gracefully if we are out of wifi range"): the University of
  Maine's NERACOOS data buoy F01 in West Penobscot Bay (NDBC 44033), read straight from NERACOOS's ERDDAP server
  (`buoyf.js`). In Bird's-eye, a yellow buoy at her position.
  - Her current as a cyan arrow on the water: at 7 ft, or the profile's shallowest. When the current below is
    stronger or sets another way, a second, paler arrow shows it. On 2026-10-25 it was slack at the surface with
    the flood running 0.8 kn at 200 ft.
  - Her label: flood, ebb or slack, speed and °M.
  - Tap her or her label for the card: the current at depth (about every 30 ft, and the strongest), water
    temperature and salinity at depth, wind and gusts, air, pressure, visibility, waves, and when it was measured.
  - **Out of range:** the last reading is kept in localStorage and shown with its age ("· 3 h ago"), up to 12 hours.
    After that only the buoy shows, and the card says it can't reach the buoy's server. Never an error on screen.
    The service worker leaves data.neracoos.org alone, so a stale reading never passes as a fresh one.
- **Underway rings** (requested: "flash a different shade of green if they are actually underway"): a live vessel
  making 0.5 kn or more, and not at anchor or moored, gets a brighter green ring (#36f06e), flashing or not, with
  "· underway" in its tooltip. The one you follow stays brass.

## 2026-10-25 — The version shows over Bird's-eye (v1012)

- Reported: "I can't see the version. The tilt widget is in front of it." In Bird's-eye the version label sat under
  the 3D view, and on a short screen the left rail's tilt column comes down over its corner too. Over Bird's-eye it
  is now above the 3D view, low in the bottom-left corner: below the mic button, above the 3D view's credit line.

## 2026-10-25 — 📡 Live hears more: Open Waters as a second feed (v1011)

- The relay (relay/ais/) now listens to [Open Waters AIS](https://openwaters.io/ais) as well as AISStream. Open
  Waters adds AISHub's volunteer receivers. Compared on 2026-10-25 over the same 20 minutes, Open Waters heard every
  vessel AISStream did, plus two more in Penobscot Bay (one off Isle au Haut) and three more in Casco Bay. It still
  hears nothing in the Thorofares, Swans Island or the Cranberries.
- When both feeds hear a vessel, the newest report wins, by each report's own time: AISHub's reports arrive a
  minute or so late, and must not move a boat back. A feed that fails to connect is retried after a minute.
- Open Waters is free on a personal token (a Worker secret, `OPENWATERS_KEY`). The Live button's tooltip credits
  the feeds (`AIS_CREDIT`, ais.js), as Open Waters asks for AISHub's data.

## 2026-10-24 — 📡 Live says when it's only just tuned in (v1010)

- The relay drops its connection to the AIS feed when nobody's asking it, and once back it hears each vessel only
  as she next reports, over a few minutes. Reported: "in Casco I don't see green circles" — Live said "· 0" while
  it filled. Now, in Bird's-eye and the helm view, with no vessels yet in this bay and the relay listening under
  five minutes, the button says "📡 Live · tuning in…", its tooltip why.

## 2026-10-24 — Live AIS in the helm view (v1009)

- **📡 Live in the 3D helm view** (helm3d.html, by Look ahead; remembered): the vessels really out there now,
  within 10 nm of you, each drawn as what she is (as in Bird's-eye), at her real size, moved on between reports
  at her speed and course; named with her speed and magnetic course ("📡 CS Decisive · 6.0 kn on 215°M"); a green
  hull with a 6-minute course line on the chart. A moving vessel within 3 nm has her vector on the water: 6
  minutes along her course, a tick each minute, an arrowhead. The staged ferries and cruise ships stand aside
  while real ones are in view. Her place is where she is now; yours is where the route puts you.
- What a live vessel is, and her model, moved from bay3d.js into livefleet.js, shared by both views.

## 2026-10-24 — A live vessel's course and speed, drawn (v1008)

- **Bird's-eye, and every ride view (Helm, Drone, Stern, Side, Bow):** the vessel whose card is open, or the one
  you're following or riding with, has a green line on the water along her course over the ground, to where
  she'll be in so many minutes at her speed (a chart plotter's vector). It has a tick each minute (each five,
  past a dozen), an arrowhead, and at its tip her speed, magnetic course and the minutes (e.g. "6.0 kn · 215°M ·
  6 min"). The minutes, 1 to 60, suit how far off you are. Only for a vessel making 0.5 kn or more that sends
  a course.
- **Her label** (follow bar, ride bar, Underway) gives her course with her speed: "Cable ship, 6.0 kn on 215°M".
- **🗺 Chart:** her pin has the same vector, 6 minutes long (30 if she's under 3 kn), with its ticks, arrowhead
  and label, and the bar over the chart gives her speed and course.

## 2026-10-24 — Offshore supply vessels (v1007)

- **Offshore supply vessel** (by her name, whatever type her AIS gives: Hornbeck's HOS …, Harvey Gulf's, Seacor's,
  Bourbon's, Siem's, Normand …, Havila …, Skandi …, or SUPPLY, SUPPLIER, OFFSHORE, ANCHOR HANDLER, AHTS, PSV; 40 m
  and over): the high, blunt house right up at the bow, the wheelhouse on top, twin stacks at its after corners;
  the long, low cargo deck aft between the crash rails, with containers and a pipe stack on it. An anchor handler
  (ANCHOR, AHTS or TOWING in her name) has the stern roller, towing pins and the towing winch. Colours are
  generic, by her name.
- Names read HOS, PSV and AHTS in capitals.

## 2026-10-24 — Find the live vessels; scallopers and cable ships (v1006)

- **✨ Find** (beside 📡 Live, or the F key): flashes every live AIS vessel for a few seconds, a pulsing green ring
  on each, from any height. Zoomed out (over 4 km), each live vessel keeps a small steady ring (brass for the one
  you're following); tap a ring for her card. They also flash once when the feed's vessels first come in.
- **Sea scalloper** (a fishing vessel bound for New Bedford, Fairhaven or Cape May, or as beamy as a scalloper for
  her length, under 35 m — a guess, as AIS doesn't say): the house well forward, the tall mast with a boom out to
  each side, the gallows frames on each rail with the dredges (steel frame and chain bag) hung in them, the
  shucking house aft.
- **Cable ship** (by her name: CS …, "CABLE", SubCom's, Global Marine's and Orange Marine's ships): long and fine,
  the house forward of amidships with her funnel, the bow sheaves over the stem, the cable tanks' hatches down the
  after deck, the cable led aft to the stern sheave under the A-frame, a crane and the ROV hangar. Colours are
  generic, by her name.
- Names read CS in capitals.

## 2026-10-24 — Dredgers and Coast Guard cutters (v1005)

- **Dredger** (AIS 33):
  - Under 70 m, a bucket dredge: the square crane barge, the crawler crane with its boom up and the clamshell
    bucket hanging on its wire, two spuds standing at the stern, and a small deckhouse.
  - Over 70 m, a hopper dredge on the shared hull and house: the open hopper with its spoil, and the drag arm
    along her starboard side in three gantries.
- **Coast Guard cutter** (AIS 55 over 20 m, or by her name: USCGC …, the keeper-class buoy tenders such as
  Rockland's *Abbie Burgess*, the "… Bay" icebreaking tugs such as *Thunder Bay*): the racing stripe on the bow
  (the broad red-orange band and the narrow blue), COAST GUARD on her side, buff mast and stack.
  - A patrol boat: white, with the house forward and her small boat on the stern ramp.
  - A buoy tender: black hull, the house aft, the buoy deck forward with its crane and a buoy.
  - An icebreaking tug: the tug, black and white.
- Names read USCGC, CGC and NOAAS in capitals.

## 2026-10-24 — Stern trawlers and research vessels (v1004)

- **Stern trawler** (a fishing vessel over 18 m; smaller ones stay lobster boats): high bow, the house and
  wheelhouse forward, bulwarks, the net drum wound with green net, the stern ramp, the A-frame and the trawl doors
  at the stern; the fleets' working colours by her name.
- **Research vessel** (by her name: R/V …, NOAA ships, since AIS has no type for one): white, a taller house with
  the wheelhouse windows all round, a stack, radomes on the mast, the open working deck with a crane and winch,
  the tall A-frame.
- The two share one builder (`workBoat`).
- "R/V" in a vessel's name reads as R/V, not R/v.

## 2026-10-24 — Car carriers and LPG carriers (v1003)

- **Car carrier (PCTC):** her topsides carried up nearly her whole length to a flat top about 30 m up, the front
  bluff and rounded, the bridge across the top of it with wings, rows of accommodation windows below, the funnel
  aft on top, the quarter ramp folded up and the side ramp door; a stripe and her name along her side. Told from
  other cargo ships by the names the big lines give theirs ("… Ace", "… Highway", "… Leader", "Morning …",
  Höegh, Glovis).
- **LPG carrier:** on the shared hull and house. A small one carries her gas in big white pressure cylinders on
  deck; one over 130 m has a trunk deck with a row of tank domes. Both have the pipe rack, catwalk, vent masts,
  manifold and crane. Told from other tankers by GAS, LPG, LNG and the like in her name.
- Both use generic liveries picked by name until an operator is confirmed calling here.

## 2026-10-24 — Container ships and bulk carriers; ride cameras stay off the land (v1002)

- **Container ship:** bays of 40-foot boxes stacked two to four high across her beam, in the colours of the lines
  that own them (one instanced mesh), hatch covers and lashing bridges, a high forecastle, and her own cranes if
  she's geared. Eimskip's livery ("…foss"), from a photo of *Lagarfoss*: black hull, white forecastle band,
  EIMSKIP on her side, white cranes on red pedestals.
- **Bulk carrier:** hatch coamings with peaked side-rolling covers, four deck cranes between them with the jibs on
  their rests, a fuller bow.
- The tanker, container ship and bulk carrier now share one hull and aft house (`merchantShip`).
- A live cargo ship is a container ship or a bulk carrier according to her record, her operator, where she's
  bound (Searsport and Bucksport take bulk) or her proportions.
- Fix (reported, with a screenshot of Bow on *Pilot Dirigo* at her pier): Stern, Side and Bow put the camera boat
  ashore among the houses when the vessel was alongside. The camera boat now goes round her to the nearest
  bearing afloat, clear of piers if it can, and if every bearing is ashore it rises over the roofs. It is never
  below the ground.

## 2026-10-24 — Tankers, tugs and pilot boats drawn as themselves (v1001)

Requested: "depict ships in a way approximating how they look … emphasizing efficiency but also verisimilitude".
The strategy is in `design/ships/README.md`: a model per kind of ship, a livery per operator, particulars per ship.
- New `www/js/ships3d.js`, with three models on the lofted hull:
  - **Product tanker:** her freeboard from her AIS draught; pipe runs, catwalk, manifold and hose crane; the
    forecastle and foremast; six decks of accommodation with the bridge across her beam; the funnel; the free-fall
    lifeboat over the stern.
  - **Harbour tug:** high bow with the pudding fender, tyres along her sides, the tall wheelhouse, twin stacks,
    towing winch and H-bitt.
  - **Pilot boat:** deep-V hull, cabin with PILOT on its sides, rails, the rescue U-frame aft.
- New `www/data/ships.json`:
  - Liveries for Iver Ships (red, the white Vroon V), McAllister (black, gold stripe, maroon house, red stacks)
    and the Portland pilots.
  - Particulars for Iver Prosperity (Vroon spec sheet: 184.32 × 27.40 m, 17.20 m deep) and Spring Point
    (Gladding-Hearn).
- Live AIS: tankers, tugs and pilot boats use these models. A ship we have particulars for is drawn at her real
  size and kind before her AIS static data arrives.
- Fix: back from 🗺 Chart on a slow load, her card opened but following her silently failed (the page was still
  starting). It now retries until it takes.

## 2026-10-24 — Where a vessel is: bearings to marks, and 🗺 Chart (v1000)

Requested: "when I look at a tracked vessel in birdseye view, it is difficult to really see where she is … flip over
to chart view, or perhaps put some bearings and range to known items".
- A live vessel's AIS card lists **Bearings**: three charted marks round her (named lights, buoys and daybeacons,
  headlands, islands), the nearest first and the others at least 35° apart as for a fix, each with its magnetic
  bearing from her (the region's variation) and range. Gold lines run out to them in the view, each mark labelled.
  The follow bar shows her nearest mark the same way, for any vessel you follow.
- **🗺 Chart** on her card and on the follow bar (inside AudioChart): the chart, fitted to her and her marks, a
  ringed pin where she was with dashed lines to the marks, and a bar with **↩ Bird's-eye** back to the view you
  left, her card open again and following her. ✕ takes her off the chart.
- A live vessel whose static data arrives (and so is rebuilt as what she is) keeps her open card and being followed.

## 2026-10-24 — South Freeport and Bustins Island in 3D (v999)

Buildings for the Lilly B's two ends: South Freeport village and its town wharf (292), and Bustins Island (203), from
OSM + Microsoft footprints and ME_SouthCoastal_1_2020 lidar heights, the same way as the v996 Casco towns. Chebeague
(v996) already reaches across to the Cousins Island ferry landing.

## 2026-10-24 — The Chebeague and Bustins Island ferries (v998)

Bird's-eye (and the helm view) now run two more Casco Bay ferries to their published timetables
(`preprocess/build_island_ferries.py`):
- The Chebeague Transportation Company's **Independence**, Cousins Island to Chebeague's Stone Wharf (OSM way
  1547409708), from CTC's off-season table (13 Oct 2026) and season table (from 16 May; read from its images): on the
  hour from Chebeague, a quarter past from Cousins, 06:30 to 21:15 (22:30 Fridays, and Saturdays in season), fewer on
  Sundays; she lies at Chebeague overnight. Drawn from Commons photos: navy steel hull with a red boot line and two
  guard rails, the white main cabin, an open after deck under the upper deck's overhang, the pilothouse forward up top
  (white, a red band, red roof), red railings with white panels round the benches aft.
- Bustins Island's **Lilly B**, South Freeport to Bustins' Steamer Dock (OSM way 329759736), from the island
  corporation's 2026 schedule: the regular season 19 Jun-7 Sep, the shoulder seasons, Memorial and Columbus Days, 20
  minutes each way; not shown out of season. Drawn as a lobster-boat ferry: white topsides, blue boot stripe, black
  rub rail, a cream house, her radome. Her length isn't published (42 ft is our estimate).

Live AIS: the name "Independence" counts as the Chebeague ferry only when she's heard near her run (`setKnown` takes
a box), since plenty of other boats share it. `build_ferries.py` now keeps every timetabled ferry when it rebuilds.

## 2026-10-24 — A live AIS boat reported ashore is marked ashore, not drawn among the trees (v997)

Reported: "The Chebeague water taxi is showing up on land." She was where her AIS put her: 260 m inland on
Chebeague, stopped, her set still on, so most likely hauled out for the winter. Bird's-eye now checks each live
position against the elevation: high ground under her and all round her (so not a boat alongside a pier or at the
water's edge) means she's ashore. Her name stays on the spot, "· ashore", with no hull; the Underway list says
"ashore (hauled out?)", and her AIS card's position says she's ashore. Checked against today's feed: only the water
taxi is flagged, not the boats at the Rockland docks or Wabanaki at Long Island.

## 2026-10-24 — Portland and the Casco islands in 3D; the Casco Bay Lines boats drawn as themselves (v996)

Bird's-eye and the helm view now have buildings for Portland (4,256: the Old Port, the piers and the ferry terminal,
Munjoy Hill), South Portland's shore from Bug Light to Spring Point (1,643), Peaks (1,072), Little Diamond (79), Great
Diamond and Diamond Cove (173), Long Island (485), Cliff (185) and Chebeague (799), built with
`design/buildings/` from OpenStreetMap plus Microsoft's footprints (OSM had few on the islands: 86 on Peaks) and
heights from the USGS ME_SouthCoastal_1_2020 lidar. `build_buildings.py` takes `MAXH=` (Portland's towers are taller
than the 30 m cap meant for the Penobscot towns), and its credit now names whichever survey `EPT=` was.

The Casco Bay Lines boats were one generic model, with windows smeared into stripes (the texture tiled ~8× too
densely) and rails drawn as solid red walls. Each is now drawn from the company's photos and specs (`vessels.js
cblModel`, `CBL_FLEET`): Aucocisco III and Wabanaki in three tiers with railed promenades and the tall red funnel,
Machigonne II the car ferry with her bow ramp and cars forward, Maquoit II with her high bow, freight deck and crane,
and Bay Mist with her big upper-cabin windows. Railings are real rails, stanchions and white panels. `loftHull` takes
`stemFace` to close a full, round bow.

## 2026-10-24 — AIS "look her up" goes to VesselFinder (v995)

A live vessel's card linked to MarineTraffic by MMSI, which didn't land on her page (reported: MMSI 338210671's
page is MarineTraffic's shipid:4158507; its pages go by its own ship id, which AIS doesn't carry). The link now goes
to VesselFinder, whose pages are keyed by MMSI (`ais.js aisLookup`).

## 2026-10-23 — Live AIS in Casco Bay (v994)

The AIS relay now listens to Casco Bay as well as Penobscot Bay (`relay/ais/core.mjs` BOXES, one upstream
connection; Worker redeployed), and Bird's-eye's 📡 Live shows in Casco, each bay listing only its own vessels. Casco
Bay Lines boats broadcasting their names are drawn as themselves. `relay/ais/dev.mjs --fake` has a Casco vessel.

## 2026-10-23 — Casco Bay Lines ferries in Bird's-eye (v993)

Casco Bay in Bird's-eye now has the Casco Bay Lines ferries, run to the company's published timetables (all four
seasons, each group of days, with the "except Friday", "Friday only" and "ends 10/31" notes): Machigonne II and a
passenger boat on the Peaks Island run, and up to three boats (Maquoit II, Aucocisco III, Wabanaki) down the bay to
Little Diamond, Great Diamond, Diamond Cove, Long Island, Chebeague and Cliff, on OpenStreetMap's lines between the
landings. The island pages give each island's own departures, not the boats' runs, so `preprocess/build_cbl.py`
puts the runs back together (the boats leaving Portland together are one boat calling at each island in turn; she
comes home calling where an island lists a departure as she passes) and shares them out among the boats; which boat
runs which route is assumed. A new model in their livery (`vessels.js cblModel`: black bottom, yellow hull, white
cabins, red rails and funnel). `vessels.js` runs a ferry from a timetable (`F.timetable`) as well as from service
hours; the clock's Coming up, ⛴ Underway and the lookout list them. Live AIS knows their names. Battery Steele, the new
Peaks ferry, isn't in service yet. Roman numerals in vessel names now read "Maquoit II", not "Maquoit Ii".

## 2026-10-23 — Bird's-eye switches between Penobscot and Casco (v992)

Bird's-eye can now show Casco Bay as well as Penobscot Bay, for armchair cruising in either. A Penobscot | Casco switch
sits at the top of the view (inside the chart, under the toolbar; standalone, in the places panel) and remembers your
choice. Each bay has its own world frame, overview, whole-bay view and camera box (new `www/js/regions3d.js`, which
`terrain3d.js` reads for its origin); terrain and photos are the same national USGS 3DEP and NAIP sources. Buoys,
lights, place names, Empty Bay's hazards, wildlife ledges and sample routes come from the bay's own region data; towns,
summits, ferries and cruise ships are limited to the bay shown, and Bowdoin and the Rockland breakwater stay in
Penobscot. Opening Bird's-eye with the chart over Casco opens Casco; closing it after switching brings the chart, and
its chart data, to the bay you were looking at. Casco has no town buildings or ferries yet, and 📡 Live is hidden there
until the AIS relay covers it. Casco is offered only where the region is unlocked (`?dev=1`).

## 2026-10-23 — Casco Bay chart data rebuilt (v991)

Casco Bay's region data dated from August and covered only Portland to Chebeague, with very coarse land (45 shapes;
Cliff, Jewell, Hope and much of Chebeague missing, so AutoRoute could route through them) and none of the later
fixes (always-submerged hazards, M_COVR land clipping). Rebuilt with `build_region.py` from the 26 harbor and
approach ENC cells for the whole bay, Cape Elizabeth to the Kennebec (bbox 43.50–43.92 N, 70.40–69.76 W; the
ocean-scale US2/US3 cells left out, as for Penobscot Bay): 258 land shapes, 5,840 hazards including 447
always-submerged ones (was 868), 416 navaids, 263 channel-graph edges. Checked with 15 AutoRoutes across the bay
(Portland to the Diamonds, Chebeague, Falmouth, Long Island, Potts Harbor, Bailey Island, Harpswell, Freeport, Cundy
Harbor; Harpswell to Cape Small; and others): every one clear of land and hazards at 5 ft, each in under 6 s.
Casco Bay is still a dev-only region (`?dev=1`).

## 2026-10-23 — Live windjammers known by name (v990)

Bird's-eye's 📡 Live now knows the Maine windjammer fleet (new `www/data/windjammers.json`, from the Maine Windjammer
Association's fleet pages): American Eagle, Angelique, Grace Bailey, Heritage, J. & E. Riggin, Ladona, Lewis R.
French, Mary Day, Stephen Taber, plus Bowdoin. One broadcasting under any of those names (with or without "SCHOONER"
or "S/V" in front, and cut at AIS's 20 characters) is drawn as that windjammer: Angelique and Bowdoin as their own
models, the others as a schooner at her length on deck. She's listed as "Windjammer, out of Camden" (or Rockland).
A fishing boat or tug that happens to share a name isn't mistaken for one. While the real Bowdoin is broadcasting,
the made-up fleet's Bowdoin stands aside. Most windjammers aren't required to carry AIS, so not all of them will
show. The fake dev relay gains a Lewis R. French.

## 2026-10-23 — AIS card: no placeholder IMO numbers or call signs (v989)

AIS often carries placeholders (Capt. Neal Burgess sends IMO 999999999). The card now shows an IMO number only when
it's 7 digits with a valid check digit, and a call sign only when it looks like one (not 0, NONE or one repeated
character).

## 2026-10-23 — A live vessel's AIS card (v988)

Tap a live vessel in Bird's-eye (or ⓘ by her name in ⛴ Underway) for everything her AIS says: MMSI, flag (from the
MMSI), call sign, IMO, type, size, draft, status, speed, course, heading, rate of turn, destination and ETA, position
and its accuracy, when she was last heard, and her distance and bearing from your boat or the view; a link to look
her up on MarineTraffic (when online); and Follow, Helm, Drone, Stern, Side and Bow. Blank fields are left out (a
Class B boat shows a few lines). Kept up to date while open. The relay now keeps call sign, IMO, draft, ETA, rate
of turn and position accuracy (redeployed). A tap no longer stops following a vessel; a drag still does.

## 2026-10-23 — Live ferries drawn as the scheduled ones (v987)

A live AIS vessel that's one of our ferries (matched by name) is now built from her own ferries.json record, so
she looks exactly like the scheduled ferry, name board on her sides included (v986 built a generic one of her
length).

## 2026-10-23 — Live AIS in Bird's-eye (v986)

New 📡 Live button in Bird's-eye: the vessels broadcasting AIS in Penobscot Bay right now, in 3D. Each is drawn
as what her AIS type says she is (tanker or cargo ship, a new model in vessels.js; ferry; cruise ship; schooner or
sloop; tug or launch; lobster boat), moved on between reports at her speed and course, named (the ferries by their
full names: AIS cuts names at 20 characters), and listed in ⛴ Underway to ride (Helm, Drone, Stern, Side, Bow) or
follow; the ride's chart and the lookout's report include her. While live vessels are coming in, the made-up ferries
and cruise ships stand aside. With no internet or no relay the button reads "Live · offline" and nothing else changes.
- The feed is AISStream (aisstream.io), which doesn't accept browser connections, so a small relay holds the key:
  relay/ais/ (a Cloudflare Worker with one Durable Object holding the upstream connection, opened on demand and
  closed after 5 idle minutes; dev.mjs runs it locally, --fake with made-up vessels). Deployed at
  https://audiochart-ais.egilchri.workers.dev; the key is a Cloudflare secret, never in the repo.
- www/js/ais.js: polls the relay every 10 s while Live is on; AIS type to model; name and destination tidying.
- Tested against the fake feed and the real one (5 vessels, the Vinalhaven ferry ridden at 12 kn); offline case tested.

## 2026-10-23 — A link straight to the Overview video (v985)

https://egilchri.github.io/AudioChart/sailors/overview/ is the link to share: it has its own preview tags
(title "AudioChart in two minutes", the Overview poster), so a Facebook card points at it, and it sends
visitors to the sailors page scrolled to the Overview video, just under the top bar (#demo-video, now
with a scroll margin for the sticky bar). Visitors still tap Play: browsers don't autoplay with sound.

## 2026-10-23 — Overview video cut to two minutes (v984)

The sailors page's Overview tab now plays a 2:05 tour in place of the 4:54 one. It says up front that
everything in the app works by hand or by voice, and its AutoRoute is started by double-clicking the boat
(Autoroute, then the destination typed in), with the spoken "AutoRoute to Stonington" mentioned as the
other way. Free sail is steered by the wheel and then by voice, seen from astern. Dropped for length:
the hazards display, the nearest-hazard question, Bowdoin's lookout, weather and dusk. Waits for the
route and for 3D scenery are trimmed out. New poster; page title and link-preview text updated.
Recording scripts: design/pending/overview-demo-2min/.

## 2026-10-22 — Overview video re-recorded: Free sail in water (v983)

The sailors page's Overview video showed the boat "sailing" through Rockland's buildings at about 3:50
(found by the user). Re-recorded on the fixed app: Free sail now starts 0.15 nm east of the demo position,
in 12 ft charted (v980), with no speed spike when it ends (v981) and no GPS error in the header (v982).
Same length (4:54) and size (1000x510); new poster from its opening frame.

## 2026-10-21 — No GPS errors in the header during a Virtual Journey or Free sail (v982)

Seen in the Overview re-recording: while a Virtual Journey or Free sail supplies the position, the real
GPS's errors ("GPS position unavailable", "GPS timeout") replaced "GPS: VIRTUAL JOURNEY" in the header,
in red. They're not news then; they're now left out of the header until the journey ends (the GPS keeps
retrying, so a real error still shows afterwards).

## 2026-10-21 — No speed spike when a Virtual Journey or Free sail ends (v981)

Found re-recording the Overview after v980: when Free sail stopped, the speed readout showed "284°M · 2013.2kt"
(9859.5 kt reproduced on v980). The real GPS takes over wherever it is, and the course-and-speed readout
worked out a speed from the jump between her last virtual position and that real fix. Any Virtual Journey
or Free sail ending away from the real position did this. The speed and heading are now only worked out
between two fixes from the same source; on a change of source the readout waits for the next real fix.

## 2026-10-21 — Free sail never starts ashore (v980)

Found in the Overview demo (about 3:50): Free sailing started from the demo position, which the chart's land
data puts 40 m up Rockland's waterfront, and she "sailed" through the town's buildings, the sounder showing
2.3 ft. The step's land check only catches a shoreline crossed, so from inside land nothing stopped her.
- Starting ashore now moves her to the nearest water she can float in (Query.snapToNavigableWater, the
  draft- and tide-aware snap AutoRoute uses; else findWaterNear) and says so. From the demo position: 0.15 nm
  east, in 12 ft charted. With no water near, it says so and doesn't start.
- The depth sounder shows "--" and "ashore" on land, not the nearest sounding out in the harbor.
The Overview video itself still shows the old behavior until its Free-sail segment is re-recorded.

## 2026-10-21 — Sailors page link previews (v979)

Requested, for sharing the Overview on Substack: the sailors page had no link-preview tags, so a pasted link
showed a bare card. Added a description, Open Graph tags (title, text, the Overview poster as the picture)
and a large-image Twitter card.

## 2026-10-21 — AutoRoute's rock and hazard check ~2× faster, same routes (v978)

Third of the AutoRoute speed-ups (after the shoal check, v974, and the land check, v976): the charted
point-hazard test (`hazardPointBlocks` in query.js) scanned every grid cell in a leg's padded bounding box.
It now walks only the cells along the leg, padded by the clearance (with a 1.5 margin), and measures a flat
distance first (1.25 margin) so hazards that can't be within the clearance skip the haversine.
- Same results: old and new run side by side on 1.24 million calls over five real routes, 0 differences.
  The depth-aware rule (pointHazardInWay, v965) and the 0.03 nm clearance are unchanged.
- 1.2–2.3× faster per route.

## 2026-10-21 — Lookout report, Free-sail wheel and Speed box fixes (v977)

Requested: "fix the other three issues too" (found while recording v972's Overview).
- Lookout's report: inside AudioChart, Bird's-eye's report panel (#nestrep) sat at the left edge, under the
  chart's compass/zoom/pan/tilt column. On screens wider than 640 px it now starts at 96 px (bay3d.html).
- Free-sail wheel: centred at the bottom, it sat on Bird's-eye's view bar (Bowdoin … Weather). An unmoved wheel
  now steps left of the bar, or above it if there's no room (_fsWheelPlace, each Free-sail tick); on the chart
  it stays centred, and a wheel you've dragged stays where you put it. Taking hold of a stepped-aside wheel
  doesn't make it jump.
- Speed box: "sail 120 at 6 knots" while already free sailing set the speed directly, so the banner's Speed box
  kept the old number; it now goes through _fsSetSpeed like "speed 6 knots".
Verified in headless Chrome at 1400x800: report at x 96 (rail ends at 84); wheel x 388-538, bar from 550; chart
view wheel centred; Speed box 6 after "sail 120 at 6 knots", 4 after "speed 4 knots".

## 2026-10-21 — AutoRoute's land check ~2.5× faster, same routes (v976)

Next after the shoal check (v974): the land-crossing test (`_landBlocksIndexed` in query.js, the biggest
remaining cost, ~24% of the search) scanned every grid cell in a leg's bounding box; a long diagonal leg's
box is an area of cells where the leg passes through a line of them. It now walks only the leg's own cells,
column by column. Same answer: an edge crossing the leg is filed in the cell where it crosses, which is on
the leg's path; each column's span is widened a hair so rounding can only add a cell.
- Same results: old and new run side by side on 7.3 million calls over five real routes, 0 differences.
- 1.9–2.7× faster per route (the hardest: 12.3 s of land checks → 4.5 s).

## 2026-10-21 — Weather Time buttons work after a clock change (v975)

Requested: "fix the weather Time buttons after a clock change" (found while recording v972's Overview). In the
Bird's-eye view, once you had set the 🕗 clock the light followed the sun at that time (v934), and the
once-a-second lightForClock() undid any Day/Dawn/Sunset/Night choice within a second. Choosing a time of day
yourself (a Time button, N, or Forecast now) now takes the light back from the clock; moving the clock again
hands it back. Verified in headless Chrome: clock 11:00, Sunset stays Sunset; N gives Night; clock to 19:00
gives Night, to 12:00 gives Day.

## 2026-10-21 — AutoRoute's shoal check 2–3× faster, same routes (v974)

Requested: speed up the shoal check, after finding why the routing tests fail at random on a busy Mac:
AutoRoute's search stops at a wall-clock deadline (18 s), and on a loaded machine it ran out of time on
a different set of cases each run. The shoal-clearance check (`_shoalClearanceNm` in router.js) was the
biggest single cost (~23% of the search). Now: no per-leg Set of grid cells (along a straight leg a cell
is new exactly when it's outside the previous 3×3 window), and a flat-earth distance first (with a 1.25
safety margin) so points that can't be nearest skip the haversine and the endpoint test.
- Same results: old and new run side by side on 274,274 calls over five real routes, 0 differences.
- 1.9–3.1× faster per call; ~9% of the search now, from ~23%. Next biggest: the land-crossing check.

## 2026-10-21 — Sample routes say which boat they were checked for (v973)

Requested: "fix the 11 ft Carvers leg". It can't be re-routed: at low water the charts give Carver's Harbor's
inner harbor less than Angelique's 11 ft + 3 ft margin, and AutoRoute stops an 11 ft boat about 0.7 nm short
from anywhere. Instead every sample in curated_routes.json now carries plannedFor {Sea Nymph, 5 ft} (the draft
they were verified at), and _loadSampleRoute copies it, so a deeper boat gets the existing v921 warning ("planned
for Sea Nymph (5 ft). Angelique draws 11 ft. Re-route?"); for Carver's Harbor the re-route then says no passage
is deep enough and keeps the route. Samples loaded before keep their old copy (same name: reused).

## 2026-10-21 — Sailors page: "Overview", a five-minute tour (v972)

Requested: "create a 5 minute demo calculated to give an overview of AudioChart. Be sure to cover both the chart
plotting aspect, and the 'armchair' cruiser 'sim city style' aspect", then "add it as the Overview tab and
ship". www/sailors/assets/overview.mp4 (4 min 55 s, 1000x510, 12 MB) is now the sailors page's first demo tab,
shown on load; the numbered tabs keep their numbers. Part 1, the chart plotter: Bird's-eye opening, map types
(Anchorages, Towns, History, the paintings list), a spoken "autoroute to Stonington" through the Fox Islands
Thorofare, Show hazards, spoken bearing and nearest-hazard replies, Virtual Journey in 3D. Part 2, the armchair:
Bird's-eye traffic on a clock at x60, Underway, a ferry from drone/stern/side, Bowdoin's crow's nest and lookout
report, Free sail steered by voice, fog and dusk, Empty Bay drained and refilled. Recorded from the live site
(v971) in headless Chrome over CDP with three Piper voices (narrator, skipper, app replies, the app's re-voiced
from its own transcript). Scripts to re-record: design/pending/overview-demo/ (record.mjs, build.py).
Found while recording, not fixed: the Weather panel's Time buttons are silently overridden once the Bird's-eye
clock has been set; the lookout report panel sits under the left zoom/tilt controls; the Free-sail wheel overlaps
the bottom view bar; the Free-sail Speed box stays at 5 after "6 knots" by voice.

## 2026-10-21 — Stern, Side and Bow for your own boat too (v971)

Requested: "add Stern, Side and Bow for my own boat too". The following bar (v969) now shows for your own boat as
well ("Following Sea Nymph (yours)"), when you ⌖ Follow her or the view follows your Virtual Journey.

## 2026-10-21 — Buoy-chain shortcuts keep off rocks; Carvers sample destination moved (v970)

Requested: "fix the router gap". AutoRoute's spatial buoy-chain edges (straight lines between buoys merely near
each other) had a depth test (v926) but no point-hazard test; one ran within 60 yd of rocks in the ledges west
of Little Deer Isle. router.js segBlocked(depthOnly) now applies the point-hazard check too (still no land
test). That closed the edge AutoRoute had used into Carvers Harbor (case [30] stopped 0.7 nm short), so hazard
rings now also get candidate nodes 0.015 nm outside them (HAZARD_OFFSET_LADDER, was 0.05 nm at the least) to
find a way through narrow entrances. New case [35] (west of Little Deer Isle); note it also passes with the
closer nodes alone, so it doesn't isolate the hazard check. Full suite and hazard-clearance test pass (case
[32] 15.5 s locally under load, limit 36 s).
Requested: "move the Carvers destination clear of the obstruction": the Carver's Harbor sample now ends 46 m
north, 75 m from the nearest hazard; the route is clear at 3.5 and 5 ft (one inner-harbor leg is still too
close for 11 ft).

## 2026-10-21 — Stern, Side and Bow while following a boat (v969)

Requested: "add them while following too". Following any boat in the Bird's-eye view (Follow in ⛴ Underway, a
sailboat, Bowdoin, a coming-up ferry) now shows a one-line bar along the top naming her, with Helm, Drone,
Stern, Side and Bow to go aboard or round her from there, and ✕ to stop following. It shrinks like the other
windows, hides while you're riding her, and comes back when you Leave. Not shown for your own boat (⌖ Follow).

## 2026-10-21 — Stern, Side and Bow views of any boat in the Bird's-eye view (v968)

Requested: "view this boat from the stern, bow, and sides, like we did elsewhere" (the helm view's v955 buttons).
Riding any vessel in the Bird's-eye view now offers Stern, Side and Bow beside Helm and Drone: a camera boat
keeping station off her, low on the water: astern with her wake running toward you, abeam to starboard, or
ahead off her starboard bow. Drag to circle her, scroll or pinch to close in or stand off, as with the drone.
The ⛴ Underway table has the same three buttons on each row (a second row under Helm, Drone, Follow).

## 2026-10-21 — Sample routes re-routed clear of the restored hazards (v967)

Requested: "re-route the sample routes". With the hazards always under water back (v965), five of the six
sample routes passed within 60 yd of charted rocks, some 13–20 m from rocks with 0.9–1.8 m over them. Each
flagged leg re-planned with AutoRoute (5 ft) and checked at 3.5, 5 and 11 ft; overnight stops and the ends kept.
- Perry Creek, Stonington (overnight at Perry Creek), Hadlock Cove: the flagged legs re-planned; clear.
- WoodenBoat School: WP13 moved 65 m to clear water, legs re-planned; WP16–17 (in the ledges west of Little
  Deer Isle) dropped for a re-planned WP15→WP18 leg; clear.
- Carver's Harbor: WP4 (off Greens Island) dropped for a re-planned WP3→WP5 leg (+0.5 nm); clear except the
  last leg: the destination lies 20 m from a charted obstruction with 2.6 ft over it (left as is). For 11 ft
  boats one leg in the inner harbor also passes a hazard too shallow for them.
- Warren Island was already clear.
Found on the way, not fixed: AutoRoute trusts "spatial buoy chain" edges (straight lines between buoys merely
near each other) against point hazards — they get a depth test (v926) but no hazard test; one runs through the
ledges west of Little Deer Isle within 60 yd of rocks.

## 2026-10-21 — AutoRoute to a boxed-in destination no longer searches twice (v966)

v965's CI failed case [32] (Home -> Carvers Harbor landing): 18 s on CI's runner, 26 s locally (10 s before).
The landing counts as "locally enclosed" now that the hazards always under water are back, and the escape step
looked for clear water near it, found the landing itself, and so re-ran the whole search as its "middle" leg
before the normal search ran it again. router.js: an escape point that is the endpoint itself (under 0.005 nm)
is skipped. Case [32] 11.7 s; full suite passes.

## 2026-10-21 — The hazards always under water are back; depth counts; 60-yard clearance (v965)

Follows v964 (INCIDENTS.md 2026-10-21). The chart build had dropped every hazard that is always under water
(WATLEV 3, taken for "always dry"), so AutoRoute and the route hazard check never saw about a thousand charted
underwater rocks, obstructions and wrecks.
- preprocess/s57_to_geojson.py keeps every water level now; s57_codes.py's WATLEV comment corrected.
- preprocess/add_submerged_hazards.py puts them back into a built hazards.geojson from the same ENC cells
  (no full rebuild: land splices and light fixes untouched): Penobscot Bay +955 (445 rocks, 492 obstructions,
  18 wrecks), the bundled default +861. data-version fingerprints refreshed.
- Depth counts (Query.pointHazardInWay): a point hazard charted deeper than the boat's draft + 3 ft (at low
  water) isn't in her way; one with no depth charted always is. Router, route hazard check, live edit check,
  auto-fix and nudge all use it.
- Hazard clearance 0.05 nm (~100 yd) → 0.03 nm (~60 yd), everywhere (chosen by the user): the restored hazards'
  100 yd circles closed harbor entrances (Carvers Harbor: test cases [30] and [32] stopped 0.3 nm outside).
  test_route_hazard_clearance.js now pins the August rock with a ~30 m pass (its reported 67 m pass is now
  outside the corridor).
- A buoy popup printed a hazard's charted depth in metres labelled "ft"; now feet.
Still open: the six sample routes predate this, and five pass within 60 yd of restored rocks; Casco Bay and
Piscataqua data aren't patched yet.

## 2026-10-21 — Underwater wrecks in Empty Bay (v964)

Asked: "Aren't there any known shipwrecks in deeper water in Penobscot Bay?" There are: the NOAA charts have 13
wrecks always under water here (one with 36 ft over it off Castine, one at 21 ft in Jericho Bay), and Empty Bay
showed none, because the chart build drops every hazard that is always under water (WATLEV 3 taken for "always
dry"; INCIDENTS.md 2026-10-21). They're now in data/wrecks_submerged.geojson, extracted from the ENC cells, and
Empty Bay shows them with the rest (point at one for its depth). The build itself, and AutoRoute's hazards,
are fixed separately.

## 2026-10-21 — Each harbor's own number of moorings (v963)

Asked: "are there really that many boats in carvers harbor" — no: since v945 every 32 m of the inner harbor got
a mooring, about 4x each harbor's number in data/moorings.json (Carvers Harbor 579 for about 100, Northeast
Harbor 362 for 122, Southwest Harbor 545 for 160). moorings3d.js layOut now keeps only the harbor's number,
picked evenly through the same flooded water (each clear of the others by a spacing that shares out the area),
so the fleet still spreads through the whole inner harbor.

## 2026-10-20 — Fly the drone (v962)

Requested: "drone view should give more choices. Maybe some simple controls to control the drone's position".
helm3d.js: in the Drone view a pad at the bottom of the scene: hold ⟲ ⟳ to circle her, ▲ ▼ to rise or sink
(0.3–6x its usual 100 ft), ＋ － to close in or stand off (0.1–4x its distance astern); Overhead, Ahead (looking
back as she comes on) and Astern (the usual station) fly there. The drone still looks a little ahead of her,
drawing in to straight down as it closes overhead. Remembered in this browser (audiochart-helm3d-drone).

## 2026-10-20 — A bow wave (v961)

Requested: "Bow view should show a bow wave". The in-water wake (v957) only bends the water's normals, so
nothing rose at the stem. wake3d.js makeBowWave(): a ribbon each side from just inside the hull out over the
water, heaped at the stem (about 0.34 m at 5 kn on the Cape Dory) and curling away along her sides for a third of
her length, solid white where it breaks against the stem, lacy (a procedural foam texture, running aft at her
speed) further out. Its height and opacity go with her real speed; it's gone when she stops. helm3d.js: on Sea
Nymph, Angelique and Bowdoin (scaled to her length), in every view.

## 2026-10-20 — Search works in Bird's-eye (v960)

Reported: "search doesn't seem to work in birdseye mode". Search dropped its pin and moved the chart, which sits
hidden under the 3D view, so nothing seemed to happen. Now it also flies Bird's-eye there (bay3d.js dropPin, via
__bay3d), with a blue pin on a pole labelled SP001 etc. Clear Screen removes the pins too.

## 2026-10-20 — Bird's-eye boats get the same wake (v959)

Requested: "give Bird's-eye boats the same wake". The helm view's in-the-water wake moved into a shared module,
www/js/wake3d.js (makeWakes(water, n)), which patches a Water shader for up to n wakes at once. Bird's-eye
(bay3d.js updateWakes) gives one to the nearest dozen boats under way: your boat, the fleet, ferries and cruise
ships. Each is mapped onto the pattern by her length and the size she's drawn at (Bird's-eye draws boats larger
from far off), stretched by her real speed (wavelength 2πU²/g against her length), slopes kept as steep whatever
her size. The old painted foam overlays (sailboat3d.js, vessels.js) are left off. The helm view now uses the same
module with one wake.

## 2026-10-20 — The wake shows at any time rate (v958)

Reported: "It looks like you took away the wake completely" (Angelique, Drone view, a fast pace). v957's wake took
its strength from how fast the boat crossed the screen, and treated anything over 40 m/s as a jump to ignore; at
a pace of 20x or 60x every frame's move was over that, so the wake stayed at zero. (v954's overlay had the same
filter.) The wake now only uses on-screen motion to tell whether she's moving; its strength and wavelength come
from her real speed through the water. Also fixed: for Angelique and Bowdoin (whose wake frame is scaled up for
their size) the wave slopes were being divided by that scale, flattening the pattern to near nothing. v957's
screenshots were taken with the wake forced on and the boat not moving, which hid both bugs.

## 2026-10-20 — The wake is in the water now (v957)

Requested: "make the wake more realistic, and less cheap cartoonish". v954's painted foam overlay is gone. The
helm view's wake (helm3d.js WAKE) is now a Kelvin wave height field built at startup in the boat's own frame (two
systems, from the stem and the transom; Kelvin's crest lines; wavelength 2πU²/g, so the pattern stretches with
speed), whose slopes bend the water shader's normals, so the wake shows in the reflected sky, cloud and sun the
way a real one does. A calmed slick astern damps the ripples; foam (a lacy noise drifting aft at her speed)
churns off the rudder and transom for about two waterline lengths and breaks a little along her sides at the bow.

## 2026-10-20 — Sea Nymph's rounded transom, and her name on it (v956)

Reported: "the sides on the back of Sea Nymph, ie the transom, is rounded, not straight", and requested her name
with "Portsmouth NH" below it. Her aft topsides (helm3d.js) now round out below the sheer and come back in at the
waterline, so the transom's outline is curved rather than a trapezoid, with more crown across it. "Sea Nymph" in
navy italic and PORTSMOUTH, NH below are painted across the transom (a canvas texture on a copy of the transom
surface; the lofted surfaces now carry UVs for it). No published lines for the 25D were found; the shape follows
the owner's description.

## 2026-10-20 — Stern, Side and Bow views (v955)

Requested: "a stern view, a side view, and a bow view to our boats underway". The helm view (helm3d.js) has three
new View buttons after Drone: a camera boat keeping station off her, low on the water and looking at her, astern
(her wake running toward you), abeam to starboard, or ahead and a little off the bow. Distances are in her own
boat lengths, so they suit Sea Nymph, Angelique and Bowdoin alike. Drag or the arrow keys circle her, up/down
raise or lower the camera; the choice is remembered, and changes glide.

## 2026-10-20 — A truer wake (v954)

Requested: "make the wake look more realistic". The helm view's wake (helm3d.js) was a fan of soft white puffs
whose arms opened at only ~7° each side, so they read as two parallel smoke trails. It's now a Kelvin wake: the
arms open at 19.5°, each a run of short, bowed, broken crests (white and lacy near her, dull ridges further back)
with a trough just aft of each; between them a darker glassy slick, and only a little churned foam off the
transom. The bow wave is a thin rolled line of foam hugging her sides. A slower boat gets a smaller wake at the
same angle.

## 2026-10-20 — Clear Screen clears Bird's-eye's route too (v953)

Reported: Clear Screen left a route's waypoints and line showing in Bird's-eye. Bird's-eye (bay3d.html) is its
own page with its own route picker; Clear Screen only hid the chart's layers and never told it. It now calls the
new `__bay3d.clearRoute()`, which also forgets the remembered route so reopening Bird's-eye stays clear.

## 2026-10-20 — A streamlined cruise ship; folded windows open out (v952)

Requested: "make the cruise ship's superstructure less boxy too". Each deck is now a deckhouse (vessels.js) with a
bow-shaped nose, its front set back deck by deck along a curve so the forward face sweeps up and aft in one line;
tumblehome in the sides, the after corners rounded, the after decks stepping down in rounded terraces, balconies
(or windows) wrapping round. The bridge is a deck of outward-leaning glass with tapered wings and glassed cabs; the
observation lounge on top has a raked glass front; the lifeboats are rounded orange hulls under white canopies, the
davits leaning out.

The Underway and Coming up tables (Bird's-eye) opened folded if they had last been shrunk, showing only a title
and a +, which read as empty: the likely real cause of v951's "underway is empty" report. Opened from their
buttons, they now always open out.

## 2026-10-20 — Streamlined deckhouses; a stale module heals itself (v951)

Requested: "make the passenger houses less boxy too". The ferries' houses are now deckhouses (vessels.js
deckhouse), not boxes: the plan a rounded rectangle, a full curve forward and tight corners aft; the front raked;
tumblehome in the sides; the windows wrapping round the front; a roof overhanging all round. The car ferry's
passenger house leans its front back; her pilothouse's glass leans out at the top, as on the real boats, against the
glare (glassBand), with tapered bridge wings. The launches' wheelhouse and cabin are one rounded house with a raked
windshield, under a roof rounded like it, the sidelights moved to its edge.

Reported: "underway is empty and the table of scheduled ferries is empty". Live v950 was whole in a fresh browser;
the likely cause was a browser holding the older vessels.js beside the newer bay3d.js just after the update, so the
module failed on an import (terminalLot) and the view stopped with its panels empty. bay3d.html and helm3d.html now
catch that error ("does not provide an export", in its browsers' wordings), drop AudioChart's cached copies and
reload, once a session.

## 2026-10-20 — The other ferry terminals ashore, and lofted ferry hulls (v950)

Requested: "add piers for the other ferry terminals too. Then go to work on the shape of the topsides of all
ferries. They need graceful sheer lines, and a much more hollowed out, non-boxy look."

Terminals. The fender piers of v949 already stood at every Maine State slip; what the island and Downeast terminals
lacked was everything ashore. Four new building sets (data/buildings, built as the other towns were: OpenStreetMap
footprints, Microsoft footprints where OSM is thin, USGS 3DEP lidar heights, NAIP roof colours): Lincolnville Beach,
Grindle Point on Islesboro, Bass Harbor, and the Swan's Island ferry landing. Behind each slip with no terminal of
its own in the town data (bay3d.js terminalFor; Rockland's town has its terminal, Vinalhaven's its office), the
staging lot with its lanes running down to the boat, the queued cars and light poles (vessels.js terminalLot), the
ticket office beside it, cedar-shingled with a green hip roof and the service's sign (terminalHouse), both found on
the drawn ground clear of the town's buildings, and the road from the transfer bridge up to the lot, on a causeway
of fill with rip-rap sides where it crosses the water or the low shore.

Hulls. No lines plans for these boats are published (MarineLink lists the Margaret Chase Smith at 166 ft by 40 ft,
9.8 ft draft; the Burgess 130 ft by 36 ft), so their lines are drawn here as a designer would (vessels.js
loftHull): a smooth lofted surface, station by station, from a sheer sprung like a batten, low aft of amidships and
sweeping up to the bow; a waterline fine and hollow at the entrance; a full, round deck edge forward, so the
topsides flare out above the waterline in a concave curve; V sections forward and a flat floor with round bilges
amidships; a raked stem over a cut-away forefoot; the bottom rising aft to the transom. Painted with the sheer:
boot-top, topsides, sheer strake. The car ferries' red hull now sweeps up past the white casings to the forecastle
bulwark, with a guard of its own sheer and a cap rail; the launches (the mail boat, the Cranberry Cove ferry) get a
Downeast hull with a high flared bow, the navy stripe following the sheer, a teak cap rail and the foredeck rising
with it. Their names sit on their sides without a board. The helm view's ferries (helm3d.js) now use the same model,
keeping their sector running lights.

## 2026-10-19 — Piers at the Rockland ferry terminal (v949)

Requested: "add piers for the Rockland ferry terminal". Every Maine State slip's wing walls (34 m, shorter than the
ferry, so her bow stood out past them) are now fender piers running her length (vessels.js ferrySlipModel(beam,
len)): pile walls straight along her berth and flaring only toward the sea, timber facing and wales, a plank catwalk
with a green handrail on top, and the catwalk running out to the dolphin at the end. Where two slips stand side by
side, as Rockland's two do, a planked pier on piles fills the water between their inner fender piers out to the
shorter one's end (bay3d.js centralPiers), as at the real terminal. The town's own piers inside a slip's footprint
(Rockland's concrete dolphins from OpenStreetMap, which stood where the new piers are) give way to it (inSlip).

## 2026-10-19 — Demo 11, "The Ferry Report" (v948)

Requested: "Make a demo called 'Ferry Report'. Just pick whatever ferries are currently underway, as shown in the
'On the water now' table. Cycle through them one by one, giving colorful description of what we're seeing. Devote
2 or 3 minutes to the video." www/sailors/assets/ferry-report.mp4 (2 min 24 s) is the sailors page's 11th demo tab:
the bay with ⛴ Underway open at 17:08 on Monday 19 October, then a drone and the bridge of each ferry under way (the
Captain E. Frank Thompson bound for Vinalhaven, the Captain Neal Burgess out of North Haven for Rockland, the mail
boat Double B coming into Great Cranberry) and the two in their slips for the night (the Margaret Chase Smith at
Islesboro, the Captain Henry Lee at Swan's Island). Recorded from the live Bird's-eye view in headless Chrome at a set
clock (?clock=17:08) with a CDP screencast; the narration (Piper, en_US-amy-medium) written from the app's own
etas, distances and lookout's reports.
Also: the Cranberry launches' helm eye is now just forward of the wheelhouse windshield (behind it, its dark glass
filled the view, black), and the car ferries' windlass is a lighter grey (it loomed black from the bridge).

## 2026-10-19 — A more realistic cruise ship (v947)

Requested: "Can we make the cruise ship more realistic?" vessels.js cruiseShipModel is rebuilt (Bird's-eye and the
helm view): the hull lofted from stations, a fine flared bow with a raked stem, full sections amidships and a
transom stern, red below the waterline, a black boot-top, navy above with a white sheer strake (the small coastal
ship white with a navy strake); the superstructure in decks rounded at their forward ends, rows of balconies with
their rails along the sides (windows on the lowest and the small ship's), lit at night, the after decks stepping
down in terraces; orange lifeboats in davits along both sides; the bridge with its wings out past the hull and an
observation lounge above; a raked, shaped funnel with a black top; a teak sun deck with pools; a mast with radar
domes; mooring gear on the foredeck; her wake under way.

## 2026-10-19 — ⛴ Underway kept clear of AudioChart's toolbar (v946)

Reported with a screenshot: "the table of ferries is obscured at the top". Inside AudioChart the list grew up from
the view buttons, over the top of the window, under the chart's own toolbar and Objects menu, hiding its title,
column heads and –. Now its height is capped there so it stops below them (on a phone, below the view buttons), and
only the rows scroll: the title, the column heads (sticky) and the – stay in view.

## 2026-10-19 — Moorings fill the whole inner harbor (v945)

Requested: "make the moorings fill the whole inner harbor". moorings3d.js layOut now floods a 32 m staggered grid
out from each harbor's middle through its sheltered water (land within 650 m along at least 9 of 12 rays), so the
moorings run from the head of the harbor to its mouth and stop at the open water outside (an island-ringed bay like
the Great Harbor of Mount Desert doesn't count as inner harbor); always at least as far as its old summer count
reached; up to 700 moorings a harbor. The ferry lines stay clear as fairways. The summer counts in moorings.json
now set only the share of working boats; the season still decides how many moorings have a boat on them.

## 2026-10-19 — Moored boats in the harbors, by the season (v944)

Asked "Northeast Harbor looks very empty. Is it really that empty now?" (it isn't: Bird's-eye drew no moored boats
anywhere), then "yes, add the moored boats with seasons". New data/moorings.json: 28 harbors and coves (Northeast,
Southwest and Bass Harbors, Bar Harbor, Camden, Rockport, Rockland, Stonington, Carvers Harbor, the Fox Islands
Thorofare, Castine, Bucks Harbor, Belfast, Searsport, Gilkey, Blue Hill, Center Harbor, Burnt Coat and others),
each at the chart's own label for it, with a high-summer count of yachts and working boats (estimates, not counts).
New moorings3d.js lays each harbor's moorings out once its detailed ground has loaded: a staggered grid out from its
middle, in open water with swinging room, clear of the shore, piers, ferry slips and ferry lines; working boats
nearer the landing. The date decides how many are in (yachts from late May, all in by late June, hauled through
October; working boats most of the year, fewer in midwinter); the empty moorings show their balls. The boats lie
head to wind, each a little off it, as instances of furled sailboat3d.js boats (sloops of several sizes, the Cape
Dory, daysailers, a Downeast power cruiser; lobster boats), drawn for the harbors within 9 km of the view.

## 2026-10-19 — Maine State ferry slips, with their green gantries (v943)

Reported with a screenshot: "The dock for this ferry looks unrealistic ... These large Maine State ferries have
characteristic tall green gantries." Each end of the car ferries' runs (Rockland's two slips, Vinalhaven, North
Haven, Lincolnville, Islesboro, Bass Harbor, Swan's Island) now has a slip (vessels.js ferrySlipModel): the transfer
bridge running up to the shore, steel with green girders and handrails; over its seaward end the green lift
gantry, two braced lattice towers with counterweights, a crossbeam and the hoist house, cables down to the bridge;
timber-faced pile wing walls either side of the berth flaring out to the sea, a dolphin at each end; a concrete
abutment ashore. A ferry waiting at a slip lies in it, stern (her car ramp) at the bridge, bow to the sea.
- Where the slips are: data/ferries.json `slips` (preprocess/build_ferries.py SLIPS), from OpenStreetMap: Rockland's
  Ramp 1 and Ramp 2 (which ferry uses which is assumed), the slip walls at Vinalhaven and North Haven, elsewhere the
  terminal node and the line's approach. Where the drawn ground puts a slip's head ashore it moves out along its
  bearing to the water's edge once the detailed ground has loaded (bay3d.js fitSlips).
- A town's own piers that stand where a slip does (within 14 m of its head) give way to it.

## 2026-10-19 — ETA in ⛴ Underway; the ferries upgraded (v942)

Requested: "For ferries, please add a column for ETA. Please also upgrade the appearance of all ferries."
- ⛴ Underway has column heads and an ETA column: a ferry under way, when she's due at her next landing (and which);
  one alongside, when she leaves; a cruise ship bound in, when she arrives; your boat, with the clock linked to
  her, when she gets in (bay3d.js vEta). The panel is a little wider for it.
- The Cranberry Isles launches (vessels.js launchModel) are rebuilt: a Downeast hull rounded in plan, white with a
  navy sheer stripe, black boot-top and red bottom, the bow rising; the wheelhouse forward with a raked windshield;
  the passenger cabin with rows of windows (lit at night), life rings, a roof running aft as an awning over the
  after deck, rails and a transom bench; a radar mast; her name on the bow; running lights; a wake.
- The car ferries get a rounded bow, a black rubbing strake, their names on the casings, liferaft canisters on the
  upper deck and running lights (masthead, sidelights at the wing ends, stern light), lit at night.

## 2026-10-19 — Ferries lie alongside the pier at a landing (v941)

Reported with a screenshot ("It doesn't look right"): the mail boat, waiting at Northeast Harbor, sat on top of the
town pier, because OpenStreetMap's ferry line begins on the pier. Now, where a town's piers are in the data
(data/buildings), a ferry waiting at a landing lies alongside the pier or wharf edge nearest it, on whichever side
is open water clear of the other piers, bow the way her line runs; leaving and coming in she eases between that
berth and her line over 150 m. Where there are no piers in the data near a landing she stays on her line as before
(the Rockland terminal, Lincolnville, Islesboro, Bass Harbor and Swan's Island have none yet). bay3d.js:
ferryStops, pierSegs, findBerth, berthOf, berthPose; vessels.js ferryState gives f0/f1 for a moving leg.

## 2026-10-18 — A real car ferry, the view kept clear, every window shrinkable (v940)

Reported with a screenshot: "I'm trying to follow the ferry. Notice how the window is in the way. Plus, the deck of
the ferry is ugly and unrealistic", then "all windows should be shrinkable".
- The Maine State ferries in Bird's-eye (vessels.js ferryModelSimple) are rebuilt: red hull, black boot-top, white
  sheer strake; the car deck open aft between white side casings with lane lines and the day's cars and trucks, the
  stern ramp raised; a closed forecastle with windlass and bollards; the passenger house over the forward car deck
  with rows of windows (lit at night), a railed upper deck, the pilothouse with wrap-round glass and bridge wings, a
  mast with radar and flag, exhaust stacks; and a wake under way. The helm eye is in the new pilothouse.
- The lookout's report is its own box at the left (or along the bottom on a phone), closes with × and goes after 45 s,
  instead of growing the bar at the top down over the vessel; the drone frames her a little below the middle.
- Inside AudioChart the ride's chart sits above the view buttons instead of over them.
- Every window shrinks: a – in the corner of the riding bar, the lookout's report, ⛴ Underway and the 🕗 clock panel
  folds it to its first line, + opens it out, remembered (the ride's chart already shrank with a tap).
- Fixed: since v937 the zoom (binoculars, drone distance) wasn't reset on going aboard another vessel or switching
  view (a comment had swallowed the line).

## 2026-10-18 — Smoother coastline on the ride's chart (v939)

Requested: "make the coastline on the chart less blocky". The chart's land is now drawn for the chart's own frame,
at its own resolution, from the elevation interpolated between samples (the detail tiles where they've loaded,
else the overview), instead of the overview's 120 m squares scaled up; redrawn when the frame moves or more detail
has loaded (at most every 8 s).

## 2026-10-18 — A chart of her course while you ride (v938)

Requested: "For each boat that we zoom into, throw up an overview chart so we can put the boat in context with
respect to its course and destination". Aboard any vessel in Bird's-eye (Helm, Drone or Bowdoin's crow's nest) a
chart in the lower right shows her whole course, north up: a ferry's line with its landings (the next one in red),
a cruise ship's track from the sea to her anchorage or port, your route with its start, overnight stops and end
(the run so far solid); her place and heading, and what you're looking at from her helm. Along its top: where
she's bound, how far and when ("Bound for Northeast Harbor · 2.3 nm · 10:34", "At Islesboro · leaves 10:41 for
Lincolnville", "8.4 nm to go · arriving about 12:01" with your clock linked). A sailboat or lobster boat out for the
day has no course: the chart is a few miles round her, with her wake since you came aboard and the way she's
heading. Land and water from the view's own overview elevation. Tap it to shrink or enlarge (remembered). Also: a
summer-only stop isn't drawn out of summer, and the height readout is to the foot when you're aboard.

## 2026-10-18 — ⛴ Underway: go aboard any boat, at her helm or by drone (v937)

Requested: "I would like to zoom in to the helm of any boat underway. At that point, the boat should become the
focus, so drone view would refer to that ... in the table of active ferries and craft, there would be a place to
click to zoom to that boat". Bird's-eye has a ⛴ Underway button: a list of what's on the water now (your boat, the
ferries and cruise ships by the scene's clock, Bowdoin, and the six sailboats and lobster boats nearest the view),
each with what she's doing, how far off, and Helm / Drone / Follow. Helm puts you aboard her where you'd stand at the
wheel (a sailboat's cockpit, a lobster boat's wheelhouse, a ferry's pilothouse, a ship's bridge: `helm` on each
model, sailboat3d.js, angelique3d.js, vessels.js), riding with her; Drone puts a drone above and astern of her,
following her (drag to circle her, scroll or pinch to close in or stand off); the bar at the top switches between
them (H, D; Bowdoin's crow's nest is the third), and the lookout's report works from any of them, now naming the
ferries, cruise ships and your boat too. Leave (Esc) leaves you over her, following her. Bowdoin's crow's nest is
the same mode (nest.v, nest.mode), so coming down from it now also leaves you following her rather than flying back.

## 2026-10-18 — The scene clock runs with your boat (v936)

Requested: "link the two clocks". In Bird's-eye, while your boat sails a route (▶ Sail it, or a Virtual Journey of
it), the 🕗 clock is her time on passage from the moment she left (the clock's time when you pressed Sail it), at
your boat's speed, so it runs at her pace (×1–×200), stops when she pauses, and you meet each ferry and cruise ship
when you would on that trip. After an overnight stop each day starts again at the hour she first left. The clock
button shows ⛵ and the panel says so; moving the clock yourself (slider, Now, ×1/×10/×60) or picking another route
lets go of her. While linked, a Coming up entry flies to that vessel where she is now and keeps the time.

## 2026-10-18 — The mail boat calls at Sutton Island (v935)

Requested: "add the Sutton Island stop to the mail boat". In her summer hours (15 June–10 September) the Beal &
Bunker mail boat now turns in to the Sutton Island town float on the island's south shore (OSM way 1316039157, at
the end of Dock Path) between Northeast Harbor and Great Cranberry: ferries.json gives her a `summer_line` and the
stop `summer: true`; vessels.js `ferryLine(F, date)` picks the line, and `ferryDay` drops summer stops out of
summer. Sutton is served on request and has only summer homes, so out of summer she runs straight past. The approach
round the island's west end is ours, not a charted track; checked clear of land.

## 2026-10-18 — Islesboro, Swan's Island and Cranberry Isles ferries (v934)

Requested: "add the Islesboro and Swans Island ferries too, also Cranberry Islands ferries, (Beal and Bunker, and
Cranberry Cove)". data/ferries.json is now made by preprocess/build_ferries.py (OpenStreetMap tracks via Overpass,
sources listed there): Lincolnville–Islesboro (MARGARET CHASE SMITH, 166 ft) and Bass Harbor–Swan's Island (CAPT.
HENRY LEE, 130 ft) join the Fox Islands ferries; the Beal & Bunker mail boat DOUBLE B, Northeast Harbor–Great
Cranberry–Islesford, year round (OSM has no Beal & Bunker way: its line is OSM's Northeast Harbor–Great Cranberry
commuter track and the Great Cranberry–Islesford track; the stop order is assumed); and the Cranberry Cove Ferry,
Southwest Harbor–Manset–Great Cranberry–Islesford, late May to 15 October. Each has a service day (start, end,
which end the first boat leaves, a few minutes at each landing, summer hours or a season), from the published trip
counts and terminal hours, not the timetables (vessels.js ferryDay). The Cranberry boats get a small passenger-
launch model. In Bird's-eye they run by the clock and appear in its Coming up list; in the helm view they come by
like the others, on their lines.

## 2026-10-18 — Cruise ships, and the ferries on their real lines (v933)

Requested: "add the occasional cruise ship traffic to my virtual displays of Penobscot Bay. Also, please ensure that
whatever ferries or cruise ships we show are on realistic courses." New data/cruise_ships.json (made by
preprocess/build_cruise_tracks.js, which lists its sources): three calls with tracks planned by router.js at the
ship's draft, so they keep to deep water clear of the charted rocks. A large ship (300 m, 28 ft) in from the sea
past Two Bush Island to anchor off Broad Cove outside Rockland Harbor (where the pilots anchor them), on the 2026
call dates, 07:00-17:00; one in past Egg Rock to Bar Harbor's General Anchorage A in Frenchman Bay, on about 38% of
the season's days; and a small coastal ship (95 m, 10 ft) from Camden to Searsport on about 30%, leaving at 08:00.
New www/js/vessels.js: which calls come on a day (the same days for everyone), where a ship is at a clock time,
the ships' models (balconies, lifeboats, funnel; windows lit at night).
Bird's-eye gets traffic for the first time, by the real clock: the two Fox Islands ferries back and forth on their
charted lines through the day (not the timetable), and the day's cruise ship, labelled with what she's doing; a
🚢 Cruise ship button flies to her while she's in the bay. Not in Empty Bay. The helm view's ferries now keep to
their charted line (they were eased up to a mile and a half off it toward you): only their timing is chosen, and
where your route runs along a ferry line she stands 150 m off to her own starboard to pass port to port. Cruise
ships come by the same way on a call day when the route passes within 2 nm of a track.
Then, the user's idea: "put a clock on the screen, and turn it to the time the ferry or cruise ship will pass by".
Bird's-eye's 🕗 button shows the scene's time (the real time to begin with) and opens a panel: a time-of-day slider,
Now, ×1/×10/×60, and Coming up, the day's next departures and arrivals; choosing one sets the clock to just before
it and flies to that vessel, following her. Once you've set the clock the light follows it (the sun's height then:
night, dawn, day or sunset).

## 2026-10-17 — Empty Bay's wrecks blink (v932)

Requested: "Could you make the wrecks blink?" The 23 wrecks on Empty Bay's seabed glow bright orange for 0.6 s in
every 1.2 s (their material's emissive colour, switched each frame), so they stand out among the rocks.

## 2026-10-17 — Rocks and wrecks on Empty Bay's seabed (v931)

Requested: "add the rocks and wrecks on the seabed". Empty Bay shows hazards.geojson's charted underwater rocks
(4,764), obstructions (112) and wrecks (23), once each where two charts repeat one: stones, slate blocks and
small rust hulls, one instanced mesh a kind, standing on the seabed (heightAt, deepened with the Depth slider)
and drawn bigger the farther off you are. Water let back in covers them. The depth readout names the one under
the pointer, with the chart's depth over it and its water level: "Rock · dries 3 ft at low water · covers and
uncovers".

## 2026-10-17 — Empty Bay's depth under the pointer (v930)

Requested: "add the depth readout under the pointer". In Empty Bay a tag by the pointer gives the depth there,
in feet and metres ("61 ft deep (19 m)"), "under 34 ft of water now" when the Water slider has let some in, or
"Land · about 89 ft up". It marches the line of sight against heightAt and narrows the hit by halving (the
terrain meshes are too big to pick through on every move). On touch screens a tap shows it for a few seconds.
Checked against NOAA's own values at the same spots: within 0.25 m at sea.

## 2026-10-17 — Empty Bay's water level (v929)

Requested: "add the water-level slider". Empty Bay's controls move to a box at the top centre (Depth, and now
Water). Water runs from empty up through the seabed to sea level and 2 m over (about high water); its surface
stands at the level, deepened by the Depth factor like the seabed. The slider is finer near the surface (level =
2 − 112(1 − s/1000)²), where the shoals cover and uncover. ▲ Fill / ▼ Drain run it to sea level or empty over
about 15 s, moving the slider evenly, so the sea runs up the deep holes fast and slows over the flats. It opens
empty each time.

## 2026-10-17 — Empty Bay (v928)

The user's idea: "Empty Bay map mode, which would allow a birdseye view, zoomable, of Penobscot Bay, with no water
in it". New map type 🏜 Empty Bay: the Bird's-eye view (bay3d.html?empty=1) with NOAA NCEI's topobathy (the
DEM_all mosaic, CUDEM 1/9 arc-second across the bay, metres NAVD 88; terrain3d.js readTopobathy, cached like the
photos) in place of USGS 3DEP, which stops at the waterline. No water, no fleet, wildlife or own boat; below sea
level the photo gives way to a depth colour (mud and weed, sand, olive silt, blue-grey mud, the deep holes) with
10 m contours, in a shader on the terrain materials. A Depth slider (1-10×, remembered) deepens the seabed only,
so towns, trees and land stay true. Ordinary Bird's-eye is unchanged.

## 2026-10-17 — Three Boats demo on the v926 router (v927)

sailors/assets/three-boats.json regenerated with the fixed router: Angelique's route (12.75 nm, was 12.52) now
keeps out of the Jericho Bay shoal it crossed; Sea Nymph 12.19 and Bowdoin 12.35 nm are unchanged.

## 2026-10-17 — Deep-draft routes keep out of shoals that buoy chains and stray soundings let through (v926)

Requested: "fix the drying patch crossing". Brooklin → Stonington took Angelique (11 ft) and Bowdoin (10 ft)
across a charted Jericho Bay shoal (0-18 ft and 6-12 ft areas at −68.533, 44.185). Two fixes in router.js: a
spatial buoy-chain edge (query.js's channel index now marks them, `spatial`) must pass the depth test like any
leg, while fairways, recommended tracks and named buoy chains keep their exemption; and soundings can only clear
a depth area from inside it, with every stretch of the leg inside the area checked (one point-in-ring test per
stretch, not per sample). The post-hoc shoal-standoff warning keeps the old along-the-leg soundings test
(`_soundingsDeepAlong`). New test case [34] (both datasets). See INCIDENTS.md.

## 2026-10-17 — Three Boats as demo tab 10 (v925)

Requested: "make it a 10th demo tab". The sailors page's demo section gets "10. Three Boats": the interactive
page plays inside the demo frame (an iframe loaded when the tab is chosen, ?embed=1 hides its own header), with
"Open full screen ↗" in the note; the one-line link under the video is gone. The tab row now wraps: it ran off
the side of a phone already with nine tabs (659 px wide at 412 px), and on a phone the interactive tab's frame
is 85vh tall so its chart and race board both fit.

## 2026-10-17 — Three Boats, One Chart (v924)

Requested: "Create a demo that shows how the plotted route is different, depending on the boat. Make it
entertaining, and if possible, show all routes on the same screen." New page sailors/three-boats.html, linked
from the sailors page's demo section. Brooklin → Stonington, AutoRouted by the app's own router for Sea Nymph
(3.5 ft), Bowdoin (10 ft) and Angelique (11 ft) at a tide of +0.5 m (at low water Bowdoin and Angelique get the
same route: the charted depth areas step 6 ft → 12 ft). Act one draws each boat's route in turn on one chart, the
depth areas shaded by who must keep out of them; act two races them at an even 6 kn with commentary and speech
bubbles where the routes split (Sea Nymph inside past Smuttynose Island, then the big two through Jericho Bay),
and a results card (12.18 / 12.34 / 12.52 nm). "Show all routes" shows all three at any time; pan, zoom and pinch.
Data (assets/three-boats.json, 540 KB): the routes from test/_scratch_drafts3.js, the router's own depth areas
(Query.getDepthZones, with holes) and land.geojson, clipped to the trip.

## 2026-10-17 — Bigger corner chart; no rigging in the binoculars (v923)

Requested: "make the overview map 4 times as big, but of course, shrinkable". The helm view's corner chart is
now twice as wide and tall by default (clamp 260–420 px; 208/184 px on a phone), at the same scale, so it shows
four times the water (9.6 nm across instead of 4.8). A tap on it shrinks it back and grows it again (arrows in
its top-right corner; remembered as `audiochart-helm3d-chart-small`).

From a screenshot ("What's wrong with the binoculars?"): looking abeam through the binoculars, Sea Nymph's own
shrouds, a metre away, crossed the view as three sharp grey bars at 7x. Your own boat (and her lights) is no
longer drawn while the binoculars are up: focused on the distance, rigging that close is only a faint blur.
The water's reflection pass now restores the boat's visibility as it found it instead of forcing it on.

## 2026-10-17 — Plan on a calm day (v922)

Requested: "make the default for planning a route be a calm day". The 3D views now start every session on a
calm, clear, fair day (DEFAULT_COND wind 'calm', was 'breezy'). Weather-panel choices last for the session only
(sessionStorage, shared by both views in the tab), so last night's fog or moonlight no longer greets you at the
next start. A boat under sail still gets a breeze: the Bird's-eye view already raised a calm to breezy when
following a boat, sailing your route or climbing the crow's nest, and now also when a Virtual Journey begins;
the helm view, always under sail, opens breezy over a calm unless ?wind= says otherwise.

## 2026-10-17 — Routes remember their boat (v921)

AutoRoute plans for the boat chosen beforehand (Your boat, or a 3D view's boat button), and now says so: the
"tap the map for the destination" banner and the destination prompts end with e.g. "for Sea Nymph · 3.5 ft".
Each planned route (AutoRoute, Draw Route, Sketch → AutoRoute) is stamped `plannedFor {boat, draftFt, stops}`.
Opening it in the editor, starting a Virtual Journey or following it aboard a deeper boat than that (or after
her draft was raised), and changing to a deeper boat while one of those is open, brings up "planned for Sea
Nymph (3.5 ft). Angelique draws 11 ft." with Re-route for Angelique / Keep it (once per route per boat). A
shallower boat needs nothing. Re-route plans the whole route again through its start, via stops, overnight
stops and end, and saves it only if every leg found a passage; otherwise the route is kept as it was. A
partial re-plan in the editor (Nudge, overnight stop, next leg) keeps the shallower of the two drafts, since
the route is only as safe as its shallowest-planned part; Re-route of the whole route restamps it; Undo and
Revert restore the stamp with the points. Hand-sketched routes carry no stamp. The plan is for the tide at the
time of planning, as before.

## 2026-10-17 — Each boat's draft (v920)

Requested: "I need a place to specify for each boat, what its draft is". The Objects panel's single "Boat
draft" box is now "Your boat · draft (ft)": a row for each boat — Sea Nymph (the Cape Dory 25D), Angelique,
Bowdoin — with her draft, and a radio for the one you're sailing. Drafts start at 3.5 ft (or the draft set
before, for Sea Nymph), 11 ft and 10 ft, and are remembered (`audiochart-boat-drafts`). The chosen boat's
draft is what AutoRoute/Re-route, the shallow-water warnings and the depth overlay use (it still feeds the
now-hidden #nf-draft-ft they read), and the choice is the same `audiochart-boat` the 3D views use: pick a
boat here and the 3D views show her; change boats with a 3D view's boat button and the panel and the routing
draft follow. The helm view's depth sounder alarms against that boat's own draft.

## 2026-10-16 — The schooner Bowdoin, her crow's nest; Bird's-eye stays put (v919)

Requested: "add the schooner Bowdoin, currently owned by Maine Maritime Academy, to the fleet, please give it
a Crow's Nest, and a way to trigger an observation from there", then "I want to be able to swap her in, just
like Sea Nymph and Angelique".
- Bowdoin (1921, Hodgdon Brothers, William Hand design; 88 ft overall, 72 ft waterline, 21 ft beam, 10 ft draft,
  per MMA's fact sheet): a gaff schooner, bald-headed and knockabout — no topmasts, no bowsprit — with her ice
  barrel at the foremast head. Colours and mast heights aren't in the sources (white hull, cream canvas and
  masts scaled to her length are guesses to correct).
- Her own detailed model: angelique3d.js is now a vessel builder driven by a spec (Angelique's spec reproduces
  her exactly — checked vertex for vertex), with Bowdoin's spec beside it (`makeBowdoin`, `BOWDOIN`).
- Swap her in: the helm view's boat button goes round Sea Nymph (the Cape Dory 25D) → Angelique → Bowdoin, and
  Bird's-eye follows the choice.
- 🔭 Crow's nest (helm view, when you're aboard Bowdoin): you walk forward and climb to the ice barrel, 60-odd ft
  up, riding with her heel; look round, or raise the binoculars from up there. 📣 Lookout (or L) gives the
  lookout's report: lighthouses, towns, islands, summits and ferries in sight — over the horizon and behind
  land left out — each with its bearing off the bow and distance ("Fort Point Light, dead ahead, 8.4 nm"),
  shown and spoken in AudioChart's voice (`__audioChartViews.say`).
- Bird's-eye: a fleet Bowdoin always sails off Castine (or yours, if she's your boat); ⚓ Bowdoin flies to her,
  🔭 Crow's nest puts you in her barrel (drag to look, scroll for 7× glasses, Esc to come down) with the same
  Lookout's report.

Reported: "After I completed an autoroute, it jumped out of birdseye mode. It should stay in the mode unless the
user directs it to do something else." Finishing a route edit (OK/Cancel, as after an AutoRoute) closed
Bird's-eye since v879; now it stays, reloaded to show the route as saved, and planning from the boat menu in a
3D view (which goes to the chart to tap the destination) comes back to Bird's-eye when the route's done.

## 2026-10-16 — Sector lights, better binoculars, Bird's-eye on startup (v918)

Requested: "show the white sectors of lights too". The merge kept one LIGHTS record per position, so a
sector light came through as whichever record won: Browns Head (fixed white, red from 1° to 50° and 61°
to 91°) was "F R" and showed red from everywhere. New `preprocess/add_light_sectors.py` reads the ENC
cells again and gives each light its `sectors` (colour, from/to bearing from seaward, range), the
all-round light as its characteristic, and `sector_only` for lights dark outside their arcs; it also
applies `light_name_overrides.json`, now naming Browns Head, Owls Head, Goose Rocks and Robinson Point
lights (checked against the chart's own named places). Six lights in Penobscot Bay have sectors (Two Bush
Island, Owls Head, Goose Rocks, Deer Island Thorofare, Browns Head, Robinson Point). The helm and
Bird's-eye views colour each sector light by where you see it from (weather3d.js `sectorColour`), dark
where it's obscured. build_region.py runs the script after the merge; SPEC.md lists it.

Requested: "if you can make the binocular experience better, go for it":
- Looking out more than 12° to either side, you step to the rail on that side, so the deckhouse, bulwark
  and mizzen no longer fill the view (Angelique's rail abreast her wheel; the Cape Dory's coaming).
- By day the glasses name buoys and daybeacons too ("Spears Rock Buoy 1 · green can · 790 yd"); at night,
  what's lit.
- A sector light's label says which sector you're in ("Browns Head Light · F W, red sector · 7.0 nm").
- The name holds steady instead of flickering with the shake of your hands.

Requested: "make birdeye mode the default map mode on startup". AudioChart opens in Bird's-eye; Map Type
switches to any other (not in ?demo or under automation).

## 2026-10-16 — The binoculars name the light; distant lights stay points (v917)

Requested: "have the binoculars name the light". With the glasses up, the charted light (or lit buoy)
nearest the cross-hair, in range and not behind land, gets a ring round it and its name over the
cross-hair: its name or number (an unnamed light goes by the nearest named place), its characteristic and
its range, e.g. "Light by Tiptoe Mountain · F R · 7.0 nm".

Reported: red and green lights on the shore that "don't look natural" (thought to be the running lights).
They were charted lights — one, 7 nm off, the fixed red light on Vinalhaven's west shore — but each
light's glow was drawn at a fixed angular size, so the 7× binoculars magnified it into a great coloured
blob over the shore. Glows (charted lights and other vessels' running lights) now stay the same size on
the screen at any zoom, so through the glasses a distant light is a point, as it is at sea.

## 2026-10-16 — The moon keeps the journey's time (v916)

Requested: "tie it to the journey rate". On a Virtual Journey (or Free Sailing) the 3D views' night clock
now runs at the journey's rate — 1×, 5×, 20× or 60× — instead of a fixed 60×; it stops while the journey
is paused, and goes back to 60× when the journey ends or with none under way. AudioChart's journey
broadcast carries `rate` (0 when paused); the views call `env.setMoonRate()`, which counts the time so far
at the old rate before switching.

## 2026-10-16 — The moon moves across the night sky (v915)

Requested: "make the moon move across the sky during the night". At night a clock runs at 60× (an hour of
the moon's travel each real minute): the moon starts where it shows best (v913) and moves on along its
real track for that phase and date, so a full moon climbs out of the east, crosses the south near
midnight and sets in the west, and tonight's crescent slides down to set in the west-south-west. When it
sets (or dawn comes) the clock goes round again from moonrise or dusk; as it sets it fades, and the night
gets darker with it. On a Virtual Journey's overnight stop the moon follows the stop's own sunset-to-dawn
cycle instead. The moonlight and its path on the water move with it; in the Bird's-eye view it also shows
over a fog bank. weather3d.js `moonSky(name, when, hour)`, `env.moon`.

## 2026-10-16 — Sidelights screened (v914)

Requested: "screen the sidelights". Through the binoculars from Angelique's wheel her starboard sidelight
showed as a big green disc (it looked like a green moon): the little lamp drawn since v857 showed from
every side. Now each sidelight's lamp (and the stern light's) is screened like a real one: outside its arc
you see only a faint spill from the edge of its board, so it no longer shines back at the helm. Both boats.

## 2026-10-16 — The moon moves with its phase (v913)

Requested: "move the moon with its phase". The night moon is no longer fixed at 150°/22°: weather3d.js
`moonSky()` places it from its elongation from the sun, the date's sun on the ecliptic and the bay's
latitude, at the night-time hour that shows it best (nearest 9 pm for a waxing moon, 4 am for a waning
one, while the sky is dark and the moon 10–24° up, so it's in sight from the deck). A crescent now hangs
low in the south-west/west after dusk, a first quarter in the south-west, a gibbous near the south, a full
moon rises in the east, and a waning moon is in the east before dawn. Its lit side turns toward the sun
below the horizon, and the moonlight and its path on the water come from where it is.

## 2026-10-15 — The moon's phase at night in the 3D views (v912)

Requested: "a setting for the moon phase, so we can see it at night". The Weather panel (helm and
Bird's-eye views) has a Moon row: Tonight (the real phase for today's date, from the mean synodic month —
its button shows the phase and, on hover, % lit, waxing/waning and the moon's age), 🌑 New, 🌒 Crescent,
🌓 Half, 🌔 Gibbous, 🌕 Full. The sky draws the moon as a sphere lit from its phase angle (the lit side
toward where the sun set for a waxing moon), the dark side faint with earthshine, a hint of the maria,
and a halo as bright as it is full; the moonlight on the scene and its path on the water scale with the
phase too, so a new-moon night is darker. The Weather button shows the phase while it's night. Also
?moon= in the URL. Checked: the 8 Apr 2024 eclipse comes out new, 17 Oct 2024 full.

## 2026-10-15 — Clear view: one tap to unclutter the screen underway (v911)

Requested with a screenshot: "I need a way to unclutter the screen while underway, in mobile." A
**⛶ Clear** button, top right under the Underway switch whenever Underway or a journey is on, hides the
chart's Map Type and Objects menus, the command bar, the zoom rail and tilt slider, and the 3D views' own
buttons (View bar, Record, corner chart, Weather panel), and folds the journey panel. Left on screen: the
view, the compass, the status line, the target and heading readouts, anything running (anchor watch,
recording) and the Free Sailing wheel. **☰ Show** puts it all back (and unfolds the journey panel if Clear
folded it). Remembered across reloads.

Also fixed from the same screenshot (a v909 regression): on a 412 px phone the target button and the
heading readout sat side by side and the target ran in under the command box (v909 was checked at a
500 px layout, where they wrapped). During a journey on a phone they now stack, target over heading,
right-aligned, never sharing the command bar's rows.

## 2026-10-15 — Virtual Journeys start at the speed you last set (v910)

Reported: "Mobile seems to insist on starting virtual journeys at 100 knots". A journey starts at the
remembered speed (`audiochart-last-speed`), but changing the speed in the journey panel never updated
it, so a speed saved once elsewhere (100 kn here) came back every time and the panel couldn't fix it.
The panel's speed box now saves what you type for the next journey (not while Free Sailing, which
borrows the panel for its own speed).

## 2026-10-15 — A less crowded phone screen during a Virtual Journey (v909)

Reported with a screenshot: "how crowded my screen is on mobile" (Bird's-eye during a Virtual Journey:
the command box over the 3D view's two-row View bar, a Next / To end / Traveled box over the compass and
labels, the Transcript tab, Command reference and command box in three rows, the target button's text
cut off). On a phone (≤600 px wide) during a journey, with nothing dropped that isn't shown elsewhere:
- the Next / To end / Traveled box goes: the journey panel already says travelled / total, and the
  target button shows the next waypoint's bearing and distance in place of the route name (the journey
  panel's title has it): "🎯 WP 2 · 041° M · 8.5 nm";
- the command bar takes two rows instead of three and keeps clear of the target button: the Transcript
  tab and the 📋 icon side by side, the command box under them, level with the heading readout;
- the heading/speed readout is smaller, and the target button's text a touch smaller (same tall target);
- in the Bird's-eye view the View buttons are one compact row near the top, under the chart's Map Type
  and Objects menus, its Weather panel and photo credit under that;
- in the 3D helm/Drone view the View buttons are two compact rows in the same place (were three big ones
  over the Objects menu), with Record, the corner chart and Weather under them.

## 2026-10-15 — Binoculars in the 3D view (v908)

Requested: "a spyglass, or binoculars … you would stop the boat, and then point the binoculars towards
the shore, and scan, for details." A Binoculars button in the VIEW bar (or B) raises 7× glasses at the
helm, from whichever view you were in: two round eyepieces, black round them, a mil-scale cross-hair,
and along the bottom a magnetic compass scale as in a pair of marine 7×50s. Under it a readout gives
the bearing, the range to the land under the cross-hair (marched out along the sight line over the
terrain, allowing for the earth's curve; aiming at a shoreline just beyond where the sight line meets
the water still ranges it) and the nearest named place. Drag or the arrow keys to scan; a slow wander
from your hands and the boat, more in a seaway. Terrain in the direction you're looking is shown and
loaded in full detail out to ~9 km (tiles off the route's corridor are added for it), so a distant
shore is sharp rather than the far view's coarse photo. Esc, B, Look ahead or any View button lowers
them and puts your view back. If an older cached copy of the page meets the new script, the script
makes the eyepiece canvas itself instead of failing.

## 2026-10-15 — No "You" label over your boat in Bird's-eye (v907)

Requested: "get rid of the box that follows the boat, and says 'You'". The gold "⛵ You" label that sat
over your boat in the Bird's-eye view (on a route or following a journey or free sail) is gone; the
boat itself, Follow and the other labels are unchanged.

## 2026-10-15 — Angelique, built properly: the view from her wheel (v906)

Requested: "make the Angelique look better up close from the wheel. Like, WAY better." v905 used the
Bird's-eye fleet's low-poly ketch for her; she now has her own model, angelique3d.js, used by the helm
view and by Bird's-eye for your boat (the fleet keeps the light one). Everything that doesn't move is
merged into one mesh per material, so she draws as fast as the Cape Dory.

From the wheel, forward: a spoked wheel (brass hub and inlay, a turk's head on the king spoke) on its
wheel box, turning as she turns; the binnacle with its brass hood, the card under glass and the
quadrantal spheres; the after doghouse with brass ports and companion doors facing you; benches along
the bulwarks; planked fir deck; green bulwarks, white inside with stanchions, a varnished cap rail and
life rings lettered ANGELIQUE / CAMDEN. The mizzen with mast hoops, a fife rail of belaying pins with
coils hanging, a line flaked down on deck, its boom overhead; the main deckhouse with windows (lit at
night), a skylight in brass bars and the galley's Charlie Noble; both masts' shrouds on deadeyes and
lanyards with ratlines and sheer poles, pin rails with coils, sidelight boards; the main hatch's
grating, the windlass and chain, stocked anchors at the catheads, and the bowsprit with bobstay,
whiskers, footropes and netting. Gaff mainsail and mizzen with a gaff topsail over each, staysail and
jib, in tanbark brown (reported: "brown topsails"), with cloths, bolt rope and reef points; in a calm
they're furled on the booms with the gaffs lowered. Her name and hailing port are on the transom, her
name on quarterboards at the bow.

## 2026-10-15 — Angelique as your boat, a mixed Bird's-eye fleet, a chart table below (v905)

**Your boat** (requested: "an alternative boat choice, like a Camden Windjammer, such as the
Angelique"): a new button in the 3D view's VIEW bar switches between the Cape Dory 25D and Angelique,
Camden's gaff topsail ketch (1980, steel, 95 ft on deck, 130 ft overall, ~24 ft beam): glossy green
hull, deep burgundy gaff sails with a topsail over each, mainmast forward and the shorter mizzen aft,
two headsails off the bowsprit. The scene reloads where you are with her in place: the Helm view stands
at her wheel (eye 4 m), the Drone stands 90 m off instead of 50, the anchor goes from her stem head, her
sidelights, stern and anchor lights sit where hers would, and her wake is sized to her. The choice is
remembered (`audiochart-boat`) and the Bird's-eye view uses it for your boat too. A remembered Cape
Dory helm height can no longer put the camera below her deck.

**Bird's-eye fleet** (requested: "do the same for the fleet boats, with some variety in their sizes and
types"): sailboat3d.js now lofts six types the way the Cape Dory is built (overhangs, stripes and
boot-top, antifouling, cabin or wheelhouse, seamed sailcloth, a wake that comes up with speed):
17 ft daysailers, 25-28 ft classic cruisers in assorted colours, 34 ft modern sloops, Maine lobster
boats under power (they work in a calm and go any way they like), and the odd windjammer. Each sails at
her own speed; a big boat is enlarged less with distance, so a windjammer stays bigger than a
daysailer at any range without becoming an island from the heights.

**The Cape Dory's cabin** (requested: "galley sink, chart table, and berths"): the starboard counter
is now a chart table with fiddles, a chart of the bay with a pencilled course and parallel rules, the
VHF and depth sounder on the bulkhead above. Reported from the Drone view: dark holes either side of
the cabin trunk's forward end. Two causes, both fixed: the teak main bulkhead stood 1.25 m tall,
through the foredeck (now cut to the hull and under the deck's crown), and the deck's inner edge and
the trunk sides were sampled at different stations round the trunk's rounded front (now shared, and
crowded toward the front). Not reproduced at v904: water showing through the companionway; the drone,
20 ft and 60 ft views all show the ladder, sole and engine box.

## 2026-10-15 — Compass rose over Bird's-eye from a journey's 3D view (v904)

Reported with a screenshot: no compass rose. Bird's-eye chosen as a map type had it, but Bird's-eye
reached from a Virtual Journey's (or Free Sailing's) 3D view, via its VIEW bar, loads in the
journey's own frame, which never raised the rose above the 3D view or ran its sync. Now whenever
that frame is showing Bird's-eye, the app treats it as Bird's-eye: the rose (turning with the view,
drag to turn, tap for north up), the zoom/pan rail and the tilt slider sit on top and drive it;
switching back to Helm/Drone puts things back.

## 2026-10-15 — The Cape Dory's cabin: no more sea inside the boat (v903)

Reported with a screenshot: from the tiller, the cabin trunk's after end was open, and through it the
hull was an empty shell with the water surface running through it. Now the bridge-deck bulkhead
closes the trunk with the companionway open in it, and below (requested: "a couple of berths, a
galley sink, etc.") is the 25D's cabin: teak-and-holly sole, ladder over the diesel's box, galley to
port (sink with pump faucet, two-burner stove), icebox to starboard, settee berths with backrests and
ceiling strips, the drop-leaf table on the compression post, the main bulkhead's doorway and the
V-berth. The deck no longer runs across under the cabin top (it made a false ceiling inside), and a
depth-only cap across the hull at the bridge deck's height, drawn before the water, keeps the sea
surface out of the bilge.

## 2026-10-15 — A more authentic Cape Dory 25D in the 3D views (v902)

Requested ("the Cape Dory 25D in drone mode to look more authentic"). The hull had slab sides
straight down to the water, no stripes, no rudder, and she left no wake (the ferries did). Now:
an Alberg spoon bow and a short counter with a raked transom (the waterline shorter than the deck,
as LOA 24'7" over LWL 19'); a navy cove stripe under the toe rail and a navy boot-top, carried across
the transom; red antifouling below the waterline (seen as she heels); a transom-hung rudder with
bronze pintles and the tiller over the transom from its head. Sails are Dacron white with cross-cut
seams and a leech tabling, with a little glow of their own so they no longer read grey against the
light. Her own wake: broken foam arms and a churned streak astern plus a bow wave, fading in with her
speed, on a level group so her bob and pitch don't tip it under the water.

## 2026-10-15 — Ship's wheel for Free Sailing (v901)

Requested ("an old-timey steering wheel on the screen, to steer the boat"). While Free Sailing a
wooden eight-spoke wheel sits at the bottom of the screen, over the chart and both 3D views. Drag
round the rim (or use the mouse wheel) to turn it; like a real helm it stays where it's left and the
boat keeps turning — a full turn each way is hard over (35° rudder, 8°/s). The rudder angle shows
beneath it; the brass-banded king spoke is up amidships; double-tap the hub to centre it. A course
given outright (typed, said, ◀10/10▶, "head for …") centres the wheel. Stopped short of land, the
wheel can bring her round and she gets under way once the bow is clear. Drag its ⠿ tab to move it
(remembered); the ☸ button in the course row hides/shows it.

## 2026-10-14 — Sailors page: Bird's-eye tutorial adds Free Sailing (demo9e)

Requested ("make the demo video show free sailing too"). After the journey, the tutorial double-clicks
the boat for its menu, starts Free sailing, turns 10°, types "head for Curtis Island light", and
sails at 60× past Rockport to the all stop at Curtis Island; the app's own spoken words (logged from
speechSynthesis during the recording) are voiced by a second Piper voice, scheduled around the
narration. The Bird's-eye ↔ Drone switches now show v899's loading pill and fade.

## 2026-10-14 — Command box usable over Bird's-eye (v900)

Found while recording the demo: in Bird's-eye (as a map type) the command box opened by "/" or the
mic button sat under the 3D view, so it couldn't be typed in, and a click aimed at it landed on the
3D scene instead (which also stopped the view following the boat). `#map-overlay-cmd` and
`#cmd-open-btn` now join the panels raised over Bird's-eye.

## 2026-10-14 — Smooth 3D view switches with a small loading pill (v899)

Requested ("make the transitions to and from various modes smoother … show some sort of
in-progress widget, but not turn the whole screen a brown color while we wait"). Every 3D view
now loads unseen: opening Bird's-eye or a journey's 3D view keeps the chart showing (the wrap stays
see-through), and switching between 3D views (Bird's-eye ↔ Helm/20 ft/60 ft/Drone) keeps the
current view up while the next loads in a second iframe behind it (`__audioChartViews.go()`). A
small pill under the toolbar shows a spinner and the loading step ("Downloading terrain…"); the new
view fades in (0.35 s) when its own Loading cover goes, or after 45 s. Outside AudioChart the 3D
pages navigate as before.

## 2026-10-14 — Fix: a real mouse double-click on the boat in the 3D views (v898)

v896/v897's boat-menu double-click listened on the 3D canvas, but a real press captures the pointer
to the scene's container, so the browser delivered the dblclick there and the menu never opened
(the v896 test had dispatched the event straight at the canvas, which hid this). Both 3D views now
listen at the page and skip their own controls; verified with real CDP mouse double-clicks
(Bird's-eye and Drone) and touch double-taps at phone width. Also: Bird's-eye's View-row buttons
carry `data-eye`, the helm view's Bird's-eye button is `#tobird`, and `__bay3d.boatOnScreen()`
gives the boat's screen position, for tests and the demo video.

## 2026-10-14 — Double-tap the boat on a phone in the 3D views; Record button fix (v897)

Requested ("make double-tap work on the phone too"). Bird's-eye and the helm/Drone view detect a
touch double-tap themselves (two taps within 400 ms and 30 px, no drag), as the chart does, since
browsers don't reliably make a dblclick from them. Found while testing at phone width: inside
AudioChart the helm view's ⏺ Record button had both a top and a bottom, stretching it to about
72 × 700 px down the middle of the view, over the boat, where it took taps (and could start a
recording). On phones it now sits bottom-left at its normal size.

## 2026-10-14 — Double-click the boat in any 3D view for its menu (v896)

Requested ("Anytime the boat is stopped, I ought to be able to double click on it to go into sail
mode or start an autoroute"). Double-clicking your boat in the helm/Drone view (a hit on the boat's
mesh) or in Bird's-eye (within 45 px of the boat) opens the chart's own boat menu over the 3D view,
through `window.__audioChartViews.boatMenu()`. Autoroute and Sketch go back to the chart first,
since routes are planned there; Free sail, Drop Pin, tracking and anchor watch stay in the 3D view.
The menu's Free sail item reads "Stop free sailing" while you are. The chart's double-click was
already working.

## 2026-10-14 — One View row in every 3D view: Chart · Helm · 20 ft · 60 ft · Drone · Bird's-eye (v895)

Requested ("I should be able to pass between these views"). Bird's-eye had only one way out
("◀ 3D helm" or "🚁 Drone"); it now has the helm view's full View row, with Bird's-eye marked as
the current one, and each height opens the helm view at that height. Both 3D views gain
"🗺 Chart" inside AudioChart (`window.__audioChartViews.chart()`), which closes whichever 3D view
is open, back to the 2D chart. The helm view's Helm button is titled "Deck level, at the tiller".

## 2026-10-14 — "⛵ Free sail" button in Bird's-eye (v894)

Requested (the user, in Bird's-eye, couldn't see how to start sailing: the boat's menu is on the
2D chart only). Bird's-eye inside AudioChart now has "⛵ Free sail" beside Drone and Weather; it
starts Free Sailing at the boat's position and heading through `window.__audioChartFreeSail`, and
hides while Free Sailing or a Virtual Journey is running.

## 2026-10-14 — "Bow" spoken to rhyme with "how" (v893)

Requested. Speech voices read "port bow" as the ribbon kind. `tts.js` now respells a ship's bow
("port/starboard/the/off/over/from/at bow") as "bough" in the spoken text only; the printed status
keeps "bow".

## 2026-10-14 — Free Sailing names the towns you pass (v892)

Requested ("should identify towns"). While Free Sailing, the look-ahead also checks the chart's own
town points (BUAARE in named_places, offline). A town is called once when it comes within 2 nm, as
"Rockport, 1.9 nautical miles, on the port bow." (ahead / bow / abeam / quarter / astern), and can be
called again only after the boat drops more than 3 nm away. At the start only the nearest town is
said, as "Off Glen Cove, …". "Head for Camden" already worked through the named-destination lookup.

## 2026-10-14 — Drone view follows Free Sailing (v891)

Requested. `helm3d.html?free=1&lat=&lon=&hdg=` is a route-less mode of the helm/Drone view: the
scene is built for a 10 × 10 nm square round the boat (a synthetic "route" of east-west sweeps 3 km
apart, so near tiles, horizon, trees and towns load as for a route), and the boat follows
AudioChart's free-sailing boat over the `audiochart-vj` BroadcastChannel (`{free: {lat, lon, hdg,
kn, running}}`, ~5/s, eased in between). Within 1.5 nm of the square's edge it reloads centred on
the boat. No waypoints, route lines, ferries, Play or anchoring in this mode.
- Opens like a journey's 3D view when Free Sailing starts (the panel's ⛰ 3D button now shows in
  Free Sailing too), and from Bird's-eye's 🚁 Drone button, which now also shows for a boat with no
  route; the helm view's Bird's-eye button comes back to free mode.

## 2026-10-14 — Free Sailing (v890)

Requested: "I set a course and speed and the boat just goes", with obstructions called out and
commands like "head towards buoy number 2" or "Rockland light". The virtual boat
(GPS.setVirtualPosition, as in a Virtual Journey) sails a course from wherever it is, so the chart,
Bird's-eye, heading ray and Underway mode all follow it. Start from the boat's menu (⛵ Free sail) or
by voice/typing. It borrows the journey panel (speed, rate, depth sounder, Pause/Stop, drag/fold) with
a course row (◀10, degrees magnetic, 10▶).
- Commands (parser.js FREE_SAIL_*): "free sail", "sail 090 at 5 knots", "course 270" / "steer two
  seven oh", "come left 20" / "port 15", "speed 6 knots" / "slow down", "head for Rockland light",
  "head towards buoy number 2" (nearest such buoy, preferring ones ahead), "head for TS003",
  "all stop" / "stop". "Sail to X" stays AutoRoute; a bare "stop" when not free sailing still presses
  a Stop button.
- Looking ahead six minutes' sailing (at least 0.5 nm): charted rocks, wrecks and obstructions within
  0.1 nm of the line are called out once each with distance and side; land ahead is called out, and
  the boat stops itself ~50 m short of land (or of a rock right on the line) and asks for a new course.
  It never steps through land. Heading for a place says whether land or hazards lie on that line.
- Shallow water: the depth sounder's existing keel alarm.
- Drone/helm view isn't wired to Free Sailing yet (it follows routes).

## 2026-10-14 — Wildlife polish; Bird's-eye tutorial adds rotation, tilt, wildlife and Drone (v889)

- Gulls over a moving boat stay with her at any journey pace (they used to jump every few seconds at 60×).
- Bird's-eye draws the gulls and seals 3-8× life size (was 2-6×), so they read at the closest zoom.
- Sailors page tutorial 9 (`demo9d.mp4`, was `demo9c.mp4`) adds: turning the view by dragging the compass
  rose and tapping it for north up, the tilt slider, a close look at seals and gulls on a ledge off
  Owls Head, and Drone from Bird's-eye and back during the journey. The waits for the Drone view to load
  are cut.

## 2026-10-14 — Seagulls and seals in the 3D views (v888)

Requested. New `www/js/wildlife3d.js`, used by Bird's-eye (`bay3d.js`) and the helm/Drone view
(`helm3d.js`). Two loose flocks of gulls (16 in all) wheel over your boat (or wherever Bird's-eye is
looking) and over the nearest seal ledge, gliding and flapping, and roost at night. Harbor seals
haul out, 2-4 at a time, on the 5 charted ledges awash (hazards.geojson UWTROC watlev 4) nearest
you, lifting their heads now and then; six more swim nearby, diving and surfacing elsewhere.
Nothing is drawn beyond ~2.5 km; Bird's-eye draws them 2-6× life size so they read from the air.

## 2026-10-14 — Sailors page: Bird's-eye tutorial shows an overnight stop

- Tutorial 9 (`demo9c.mp4`, was `demo9b.mp4`) adds a scene where the Virtual Journey reaches its first overnight stop: the journey pauses, sunset, night and dawn pass in about 5 s (v887), and the boat sails on. New narration line; the dull stretch before the stop is cut.

## 2026-10-13 — Overnight stops on a Virtual Journey: sunset, night, dawn, day (v887)

Requested: at an overnight stop, cycle through sunset, night, dawn and day over about 5
seconds and restart the journey the next day. The journey now holds at each overnight
waypoint for 5 s ("Overnight stop at …", then "Day 2. Under way again."); any open 3D view
(Bird's-eye, Drone/helm) blends smoothly from the current time of day through sunset, night
and dawn to day (weather3d.js cycleLook, applied per frame via env.blendT, which isn't saved
as your chosen conditions). Checked on Rockland to Hadlock Cove: three nights, each ~5 s,
the journey resuming after each.

## 2026-10-13 — Virtual Journey panel: movable and shrinkable (v886)

Requested for Bird's-eye, where the journey panel sits over the view: drag it by its title
row anywhere on screen (above phone width, where it's a floating card; it then stays where
it was put), and ▴ beside ✕ folds it to the title and the status line with Pause and Stop
(▾ brings back speed, rate, the depth sounder and the 3D/On map buttons). The fold is
remembered.

## 2026-10-13 — Focus moves to each next waypoint underway (v885)

Reported: "while underway, I don't think the app is automatically changing the focus to
the next waypoint". It did change, but wrongly: the next-waypoint pointer skipped any leg
the boat was "past the end of" along that leg's line, even legs it was nowhere near, so on
a route that doubles back (into a harbor and out) it raced ahead — on Rockland to Hadlock
Cove from waypoint 15 to 41, then sat on the last waypoint mid-route with "Next" and "To
end" growing. Now the boat's leg is the nearest one among the current leg and those within
2 nm of route ahead (ties keep the earlier leg), plus arrival within 0.1 nm of a waypoint.
Re-run at 40 kts × 60: the focus stepped waypoint by waypoint to the last (71), "To end"
counting down. The focus button now shows the number first ("🎯 WP 13 · Rockland to…") so
the change is visible when the route name is cut off.

## 2026-10-13 — Tilt in Bird's-eye; Map Type and zoom/pan stay up underway (v884)

Requested: tilt Bird's-eye to see more land toward the horizon, and "we always need
access while underway to all controls that govern the boat and also affect the weather,
day or night".
- Bird's-eye adds a TILT slider under the pan arrows (up = toward the horizon); it follows
  any tilt made with a right-drag or two-finger drag.
- Underway mode (which a Virtual Journey turns on) no longer hides Map Type or the zoom/pan
  rail, so you can switch views (Bird's-eye, with Weather for wind, fog and day or night)
  and zoom mid-journey; the rest of the tile row still hides. The journey panel now sits
  beside the rail instead of under it.

## 2026-10-13 — Sailors page: new Bird's-eye tutorial (9)

Tutorial 9 replaced with a new narrated recording of Bird's-eye as a map type (v879–v881):
the chart's own controls over it, the homing button, zoom and pan, a Virtual Journey played
in it, Weather, back to Satellite, and Map Type while editing a route. The old recording
showed the removed panel and Back to chart button. New file names (demo9b) so browsers
don't show the cached old video.

## 2026-10-13 — Turn Bird's-eye with the compass rose (v883)

Requested: "I should be able to rotate the map in bird's-eye view". It could already turn
(right-drag or Shift-drag, two-finger twist), but nothing on screen said so. Now the chart's
compass rose, which already turns with the view, can be dragged round to turn it; a tap
still turns it north up.

## 2026-10-13 — Drone from Bird's-eye, and back (v882)

Requested: "I should have access to drone view from bird's-eye, and vice versa". Bird's-eye
opened from Map Type now has a 🚁 Drone button beside Weather (when a route is shown): it
switches to the 3D helm view's Drone, at your boat's place on that route. Drone's own
Bird's-eye button returns, as before. Inside the chart the helm view's View row and mini
chart move clear of the chart's toolbar and tide readout.

## 2026-10-13 — Routes panel over Bird's-eye (v881)

Found while recording a narrated Bird's-eye demo: in Bird's-eye the panels the toolbar
opens (Routes, Samples, Tracks, Waypoints, About) opened underneath the 3D view, so a
Virtual Journey couldn't be started there. They now open on top. The 3D boat is also
labelled "⛵ You" when it's simply where the chart's boat is, not only when on a route.

## 2026-10-13 — Bird's-eye uses the chart's own controls (v880)

Requested: "minimize the change in interface" — use the Play button rather than a special
Sail it, zoom out rather than a Whole bay button, and so on. Inside the chart Bird's-eye
now has no toolbar of its own (route picker, Sail it, pace, Follow, Fleet and Whole bay
are gone; only Weather stays):
- Your 3D boat is the chart's boat: wherever the chart shows it (GPS, a Virtual Journey, or
  Animate), she is there, heading the same way. So the chart's own Play sails her; a
  Virtual Journey started over Bird's-eye plays in it instead of opening its own 3D view,
  and the view picks the boat up when she starts moving. The route she's on gets its
  waypoints.
- ⊙ zoom to me flies to the boat and keeps her in view; the pan buttons let go of her.
- The zoom slider (or scroll/pinch) does what Whole bay did; the height readout is gone too.
The standalone bay3d.html page keeps its full panel.

## 2026-10-13 — Bird's-eye switches like a map type; Map Type while editing (v879)

Requested: switch to Bird's-eye "kind of like how we switch from Chart View to Satellite
View", without a whole new screen, and keep Map Type available while editing a route.

- Bird's-eye no longer covers the chart's chrome: the toolbar (Map Type, Search, Routes…),
  the Objects panel and the tide/heading readout stay on top of it, the title bar reads
  "Bird's-eye", and Map Type shows it as the current type. Picking Chart, Satellite or any
  other type switches back; the separate Back to chart / Back to 3D buttons are gone.
- Its own controls (route, ▶ Sail it, pace, Follow, Fleet, Whole bay) moved to the bottom
  middle and its height/Weather readout above the tide widget, clear of the toolbar. This
  also clears the overlap with the toolbar in a Virtual Journey's 3D view.
- Route editing keeps the Map Type pulldown (only that; the rest of the toolbar stays
  hidden). Picking 3D Bird's-eye mid-edit previews the route being edited in 3D, unsaved
  changes included, with Node Ops hidden; switching back to Chart or Satellite resumes
  editing, and OK/Cancel from Bird's-eye returns to the chart.
- Fixed in passing: choosing a map type while Bird's-eye was open could set it to nothing
  (the pulldown was reset before it was read).

## 2026-10-13 — Zoom to me works after a Virtual Journey (v878)

Reported with a snapshot: the ⊙ zoom-to-me button said "No GPS fix yet" while the
boat sat on the chart. Ending a Virtual Journey cleared the position to nothing, even
though the boat marker stayed where the journey left it. Now a real GPS fix that
arrived during the journey takes over, and with none the boat keeps the journey's last
position (as a placeholder any real fix replaces), so zoom to me and the
"where am I" questions have a position.

## 2026-10-13 — Map Type works while a 3D view is up (v877)

Reported with a snapshot: "it's not letting me switch to other map types". During a
Virtual Journey its 3D view (here switched to Bird's-eye) covers the chart, so a
chart type picked from Map Type changed only the chart hidden underneath. Picking a
chart type now closes the covering 3D view (the journey's, or Bird's-eye) so the
chosen chart shows; the journey banner's ⛰ 3D brings the journey's view back. A stale
"🦅 Back to 3D" button left from an earlier Bird's-eye visit no longer sits over the
journey's 3D view.

## 2026-10-13 — Bird's-eye folded into the chart's interface (v876)

Requested: Bird's-eye felt like a whole new interface; keep the chart's compass rose
and pan (and zoom), drop the big list of ports, and be able to watch the Rockland to
Hadlock Cove trip from the air with the boat kept in view among the islands.

- Opened from the chart, the compass rose and the zoom/pan rail stay over the 3D view
  (#app.bay3d-on). The rose turns with the view's heading (tap it for north up), the
  pan buttons move the view relative to the screen, and the zoom slider sets its
  height and follows a scroll-wheel zoom (app.js polls __bay3d.getView at 10 Hz;
  new __bay3d.pan / setDist / northUp).
- Inside the chart Bird's-eye drops its places panel, help line and own compass; its
  controls sit in one row across the top: route, ▶ Sail it and pace, ⌖ Follow,
  ⛵ Fleet, ⤢ Whole bay, with the progress line under them. Opened on its own (or
  from the helm view) it keeps the full panel.
- ▶ Sail it now keeps the height you're at (1.5-20 km) or flies to about 3 nm up,
  north up, so the islands and coastline stay in frame, instead of diving to 450 m.
  Following keeps your zoom and heading; panning lets go, ⌖ Follow picks her up again.
- The progress line counts days from the route's overnight stops: "Day 2 of 4 ·
  9.9 / 49.5 nm · running".

## 2026-10-13 — Bird's-eye as a choice in the 3D view (v875)

Requested: make Bird's-eye one of the 3D view's choices. The View row (Helm, 20 ft,
60 ft, Drone) now ends with Bird's-eye: it switches the window to the Bird's-eye view
with this route chosen and your boat where she is, still sailing at the same pace if
she was, the view following her. A "◀ 3D helm" button there (top right) comes back
to the helm view at her new position, still sailing. Inside a Virtual Journey both
follow the journey. Also: Bird's-eye buoy labels showed the last three letters of
names without a number ("uoy" from "... Buoy"); now only a real number shows.

## 2026-10-13 — Bird's-eye: your boat underway (v874)

Requested: show the boat underway in the Bird's-eye view. With a route chosen under
Route waypoints, your boat (a red-hulled sloop labelled "⛵ You") sits at its start;
▶ Sail it sails her along it at your boat's speed from AudioChart's settings, times
1-200 (remembered), trimmed to the wind like the fleet, with the view flying in and
following her until you drag. Progress and point of sail show under the buttons. While
a Virtual Journey of the same route runs in AudioChart, she follows the journey
instead (the same broadcast the helm view listens to).

## 2026-10-13 — Bird's-eye: route waypoints (v873)

Requested: waypoints in the Bird's-eye view too. Its panel has a Route waypoints picker
(saved routes, newest first, then the samples); the chosen route shows a marker at
each waypoint (green; amber ☾ overnight, red ⚓ at the end), drawn bigger with
distance, the route as a line on the water and "WP n" labels, and the view flies to
fit it. Opened from the chart, the Virtual Journey's route (else the newest route
showing on the chart) comes preselected; otherwise the last choice is remembered.

## 2026-10-13 — 3D view: optional waypoints (v872)

Requested: optionally show waypoints on Virtual Journeys. A ◆ Waypoints toggle in the
3D view's View row (visible during a journey; also the W key; remembered) shows a
numbered marker on a pole at each of the route's waypoints (green; amber with ☾ for an
overnight stop, red with ⚓ at the end), drawn bigger with distance like the buoys; the
route as a dashed line on the water; the next waypoint labelled with its distance;
diamonds on the corner chart; and a NEXT WAYPOINT readout (distance and magnetic
bearing) under the picture. ?wpts=1 turns it on from the URL.

## 2026-10-12 — Bird's-eye: ⛵ Follow a sailboat; no black treetops above fog (v871)

Reported: "I do not know where to look for the boats", with a snapshot of black cones
on white. That was the view from above a fog bank at sunset: the fleet is hidden
under fog, and the trees whose tops poke out of it showed as scattered black cones
with no ground. Trees standing in the fog are now hidden when you're above it. A new
⛵ Follow a sailboat button (under Whole bay) flies to the boat nearest the middle of
the view, keeps it centred from off its quarter until you drag, and on the next click
goes to another; it clears fog and a calm first, since you'd never see her sail in
either.

## 2026-10-12 — Bird's-eye fleet trimmed to the wind; sails set in every helm view (v870)

Requested: the sail trim in the Bird's-eye view too. It had no boats, so it now has a
fleet: forty sloops (new www/js/sailboat3d.js) on open water round the bay, each
sailing short legs about its own patch, never pointing inside 45° of the wind, tacking
and gybing as they turn, heeling to leeward, sails furled in a calm. They're trimmed
by the same code as the helm view (makeTrimmer, moved into weather3d.js). Close up they
sail at a real 5 kn; from higher up time runs faster (to 20×), and like the buoys
they're drawn larger with distance. Hidden under a fog bank seen from above.

Reported: "I don't see that the sails are set" (v869). The helm view only set sail in
Drone view; Helm, 20 ft and 60 ft motored with the sail cover on. Sails now set in
every view whenever she's under way with wind, so from the tiller you see the boom and
main trimmed out over the side.

## 2026-10-12 — 3D view: sails trimmed to the wind; magnetic headings (v869)

Requested: a wind direction, with the main and jib trimmed to suit it. The Weather
panel's "Wind from" now has 16 points (and the forecast fills it to the nearest
one). From the wind and the boat's heading the 3D view works out the apparent wind
(true wind plus the boat's own speed) and trims both sails to it: boom about half the
apparent wind angle less 12°, the jib sheeted in step, both out to leeward on the
tack she's on; within 40° of the wind the jib is furled and the main sheeted flat
(motor-sailing). Heel goes to leeward, greatest close-hauled and reaching, little on a
run. Tacks and gybes swing the boom across. A new WIND readout names the point of sail
("S 12–19 kn · beam reach, starboard tack").

Also requested: headings in magnetic. The compass tape and the COURSE/LOOKING readouts
now read magnetic (° M), using the region's charted variation (15.3° W in Penobscot
Bay). Wind directions stay true, as forecasts give them.

## 2026-10-12 — Short note for the Hadlock Cove sample (v868)

Its note (shown under the name in ★ Sample Routes) was a long verification log;
now a two-line description of the trip. Both copies of curated_routes.json and
both data-version.json fingerprints updated.

## 2026-10-12 — Rockland to Hadlock Cove back in the Penobscot Bay samples (v867)

The 3-night sample (v676) was only in the bundled data/curated_routes.json, so with
the Penobscot Bay region active (everyone, since v401) it was missing from
★ Sample Routes and the 3D view's route list. Copied into
data/regions/penobscot-bay/curated_routes.json and refreshed that region's
data-version.json fingerprint.

## 2026-10-12 — Depth readout in the 3D view (v866)

The v865 sounder lives in the app's Virtual Journey panel, so the 3D view opened on
its own (with its own Play) showed no depth. Its readout row now has DEPTH: the
charted depth under the boat (at MLLW), amber within 3 ft of the keel and red within
1 ft. The estimate moved from query.js into a shared www/js/depth.js, so the sounder
and the 3D view read the same numbers.

## 2026-10-12 — Depth sounder in the Virtual Journey panel (v865)

Requested: show the depths being crossed, like a depth sounder. The journey panel
now has a sounder: the depth in feet (charted depth plus the current tide) and a
bottom profile that scrolls past, with a dashed line at the boat's draft. It turns
amber within 3 ft of the keel, and red with a spoken "Shallow water" warning within
1 ft. Depth comes from the new Query.depthAt: the nearest soundings blended by
distance, held inside any charted depth-area band covering the point ("approx."
when the nearest sounding is over 0.3 nm away).

## 2026-10-11 — Virtual Journeys open in 3D on phones too (v864)

Requested: the 3D view is now the default for a Virtual Journey on touch devices
as well as desktops. The banner's 🗺 Map / ⛰ 3D button still switches, and the
choice is remembered (under a new key, so a Map choice saved under the old phone
default doesn't stick).

## 2026-10-11 — 3D view fills a phone screen (v863)

Requested: on mobile the 3D view was a thin strip under a large title and
description. Below 700 px wide the picture now takes the screen (all but ~190 px),
with a one-line title and Back link above, the View/Weather row compact across the
top, Record and a smaller corner chart at the bottom, and the readouts, slider and
Play/Pace controls just beneath. The long note is still further down.

## 2026-10-11 — 3D view sails at your boat's speed; slower paces (v862)

Reported: the 3D view's Pace said "6 kn" though the boat is set to 5 kn, and it
offered nothing slower than × 20. Play now uses the boat speed from AudioChart's
settings (audiochart-last-speed, the one Virtual Journeys use; 5 kn if unset),
and Pace offers real time, × 5, × 20, × 60 and × 200 (remembered). The ferries'
timing uses the same speed.

## 2026-10-11 — 3D journey controls no longer overlap (v861)

Reported: on the Virtual Journey screen the control windows on the left
interfered with each other. The 3D view's View buttons, Record button and Weather
panel sat in the same left column as the app's Virtual Journey panel, and its
"Loading aerial photos" note and building credit on the transcript box. Inside a
journey (embed mode) they now sit at the top centre and the bottom centre.

## 2026-10-11 — Weather in the Bird's-eye view (v860)

Requested: weather in the bird's-eye view too. The weather engine, the Weather
panel and the NWS forecast moved from helm3d.js into a shared module,
js/weather3d.js (makeSky, makeEnv, weatherPanel, startConditions,
forecastConditions); both 3D views use it and share the remembered choice.
bay3d adds what belongs to a view from above:
- Fog is a white blanket on the water (70 m deep, thick fog 110 m) with hills
  standing out of it and names under it hidden, until you come down into it.
- The overcast deck hides the sky only from below it (1,800 m); rain shows below
  1,500 m.
- Whitecaps are drawn larger from higher up, so they still show.
- At dusk, at night and in fog every charted light flashes its characteristic
  and the towns' windows light up.
The panel sits under the height readout, top right; the forecast is for where
you're looking.

## 2026-10-11 — Weather from the forecast (v859)

The Weather panel's "⟳ Forecast now" sets the conditions from the National Weather
Service's hourly gridpoint forecast (api.weather.gov) for the middle of the route,
this hour: wind speed and direction (seas of 4 ft or more raise it to fresh or
rough), sky cover and chance of rain, visibility and fog; the time of day from the
sun's height there now. A line in the panel says what the forecast was. Online
only: offline it says so and the manual choices stay. sw.js never caches it; the
privacy policy lists it (one position is sent, only when you press it).

## 2026-10-11 — Weather in the 3D view (v858)

Requested: weather for Virtual Journeys, every option. The Night button becomes
"Weather ▾", a panel of four choices that combine (remembered; N still toggles
night; also `?time=&vis=&sky=&wind=&windFrom=`):
- Time: day, dawn (sun low in the east), sunset (low in the west, glitter path),
  night (v855). Lights come on at dusk, at night and in fog.
- Visibility: clear, haze (8 km), fog (900 m), thick fog (250 m). The scene fog,
  sky and sea take the fog colour; charted lights and running lights carry only a
  little beyond it; labels stop at it.
- Sky: fair, overcast (a grey deck, flat light, no glare), rain (darker, streaks
  slanting downwind, roughened water, visibility at most 6 km).
- Wind: calm (sails down, glassy), breezy (as before), fresh and rough (bigger
  waves, whitecaps drifting downwind, the boat heels 12°/18° and moves more);
  wind direction sets the drift of clouds, foam and rain.
Also: the pools of light from your running lights show only once it's dim.

## 2026-10-11 — Running lights you can see; no stars in the sea (v857)

Requested: running lights at night. Your own boat's lights were glows a few pixels
across. Each is now a lit lamp (red and green on the bow pulpit, white on the
transom, white at the masthead at anchor), a glow 1.5 m across over its proper arc,
and a pool of its coloured light on the water beside the boat, so from the Drone
view astern you see red and green either side of the bow and white astern. Also,
the stars no longer reflect in the water (asked: is that realistic? No: ripples
break starlight up).

## 2026-10-11 — Back to 3D from the chart (v856)

Requested: flip back to 3D as easily as to the map. After "Back to chart" in the
Bird's-eye view, a "🦅 Back to 3D" button sits in the same spot on the chart and
returns to the 3D view you left (the same spot, height, heading and tilt), or, if
you've moved the chart since, to where the chart now is with your heading and tilt.
bay3d.html takes `az` and `tilt` in the URL for this.

## 2026-10-11 — Night in the 3D view (v855)

Requested: a night mode for Virtual Journeys. helm3d gets a ☾ Night button at the
end of the View buttons (or N; `?night=1`; remembered). A clear night with the moon
22° up at bearing 150°: dark sky with stars and the moon's disc and halo, moonlight
on the land and water, clouds cleared. Every charted light shows as a glow in its
own colour and rhythm, fading out beyond 3.5 nm (buoys) or 9 nm (lighthouses).
About half the windows in each town are lit (terrain3d.js TOWN_NIGHT, a per-window
hash), the ferries light their windows, and the ferries and your own boat show
running lights over their proper arcs: sidelights and stern light under way, an
all-round white anchor light at the masthead once the anchor is down.

## 2026-10-11 — Realistic Fox Islands ferries (v854)

Requested: make the ferry look more realistic. Rebuilt in the Maine State
Ferry Service livery, from Commons photos of the fleet: red hull with a black
boot-top, high white sides round the car deck, a white passenger house with a
row of windows, a white pilothouse with dark glass under a radar mast, small
exhaust stacks, cars and a truck on deck, a raised stern ramp, and her name on
both sides forward. Each line has its real vessel and length (data/ferries.json,
from the MSFS 2024 fleet presentation): CAPT. E. FRANK THOMPSON, 154 ft, on
Vinalhaven; CAPT. NEAL BURGESS, 130 ft, on North Haven.

## 2026-10-11 — Bluer water in the 3D views (v853)

Requested: bluer than v852. Water colour 0x3268a0 (was 0x3d6b7a, a green-leaning
teal) in both 3D views, at about the same brightness.

## 2026-10-11 — Brighter water in the 3D views (v852)

Requested: brighten the water. In both the 3D journey and Bird's-eye, the
water colour is lighter (0x3d6b7a, was 0x1f3c48, a dark slate) and it reflects
a little more sky looking down (rf0 0.04, was 0.02), so it reads as sea-blue
rather than grey while keeping the shore reflections.

## 2026-10-11 — Smaller command bar during 3D playback (v851)

Requested: during a Virtual Journey in 3D, shrink the command reference and
transcript. While the 3D view is shown (#app.vj3d-on), the transcript peek is
a small "Transcript" tab, Command reference shows only its 📋 icon, the
command box is shorter, and the bar is slightly see-through until hovered or
focused. It sits a little higher, clear of the 3D view's own loading note and
credit; the version badge is hidden meanwhile. An open transcript folds
closed when the 3D view opens. Normal layout returns when 3D closes.

## 2026-10-09 — Google Analytics (v850)

Requested: track the AudioChart site with Google Analytics (G-W6S54QD148).
The Google tag is in the head of the app (index.html), the sailors page, the
developers page and the privacy policy; not in the 3D pages (helm3d.html,
bay3d.html), which open inside the app and would count twice. sw.js leaves
Google's tag and analytics hosts alone, so hits are never cached or replayed.
The privacy policy said "no analytics and no tracking"; it now describes
Google Analytics (what it receives and doesn't, cookies, how to opt out) and
is dated October 9, 2026. Checked in a browser: the page view reaches Google
(204), with and without the service worker in control.

## 2026-10-09 — Tutorial 9: Bird's-eye (sailors page)

Requested: a demo about the Bird's-eye map mode, mentioning that it is one of
the growing list of map types for the armchair sailor, like History and
Geology. www/sailors/assets/demo9.mp4 (76 s): the Map Type menu, opening over
Rockland, Whole bay, drag / scroll-zoom / right-drag to turn and tilt (marked
with white circles), flying to Camden (Mount Battie) and across the bay to Bar
Harbor (Cadillac Mountain), and Back to chart. Recorded in headless Chrome
with a CDP screencast, Piper narration. Sailors page only.

## 2026-10-09 — Bird's-eye: summits labelled from town views (v849)

In the Bird's-eye view, summits are now labelled up to 9 km away (other places
only within ~1.3× the camera distance) and ahead of nearer names, and town
views sit a little lower (71° tilt, was 66°), so the hills behind a town are in
the picture: Cadillac and Sargent behind Bar Harbor, Mount Battie and
Megunticook behind Camden.

## 2026-10-09 — No more buildings standing in the water (v848)

Reported from tutorial 8 at 1:23: a building standing in Camden harbor. It
was a Microsoft machine-learned footprint (7 × 11 m) on a moored boat in the
mooring field; with no ground under it in the lidar it got default heights
and stood in open water. build_buildings.py now drops any Microsoft
footprint with no ground-class lidar within 8 m (OSM buildings are kept as
mapped). Rebuilt the 13 towns that use Microsoft footprints: 17 removed
(Rockland 6, Southwest Harbor 4, Bar Harbor 4, Camden, Northeast Harbor,
Castine 1 each); every other building and wharf is unchanged.

## 2026-10-09 — Summit labels in the 3D views (v847)

Mount Battie wasn't labelled (the chart's place names have no hilltops). New
www/data/landmarks.json lists 11 summits: Mount Battie, Mount Megunticook,
Ragged and Bald Mountains (Camden Hills); Cadillac, Sargent, Penobscot,
Champlain, Acadia and Beech Mountains (Mount Desert); Blue Hill. Each position
is the highest USGS 3DEP cell near the summit, checked against its published
height (within ~5 m); Dorr, Norumbega and Bernard were left out because that
check failed. The helm view labels summits out to 10 nm (other places 5 nm),
at their real height, ahead of nearer names; the bird's-eye view labels them too.

## 2026-10-09 — Tutorial 8: Virtual Journey (sailors page)

Requested: a narrated demo of how to start a Virtual Journey, then one at fast
speed between two nearby ports with buildings. www/sailors/assets/demo8.mp4
(95 s): Routes → Virtual Journey (and the Node Ops 3D button), the Virtual
Journey bar's speed and 60× rate, then real footage of Rockport → Camden
(4.7 nm, an AutoRoute route) at 60× in the 3D Drone view, through the anchor
going down. Updated the same day: during the run the narrator explains the
labels and shows dragging the view to look around (a real drag, marked with a
fingertip), turning toward the labelled Mount Battie (v847). Recorded in headless Chrome (stills, then a CDP screencast of the
journey), narrated with Piper en_US-amy-medium. App sounds are not in it
(recorded muted). Sailors page only; no app version change.

## 2026-10-09 — Fox Islands ferries in the 3D journey (v846)

Requested: when a Virtual Journey crosses the path of the North Haven or
Vinalhaven ferry, have the ferry come into view (in Drone view). New
www/data/ferries.json holds the Rockland–Vinalhaven and Rockland–North Haven
ferry lines from OpenStreetMap (ODbL), with their speeds (11.5 and 9.5 kn).
helm3d.js stages one ferry per line that the route comes within 1.5 nm of:
it crosses about 400 m ahead if the route crosses the line, or meets you
head-on, passing 220 m to port, if the route runs along it. The meeting is
placed nearest mid-route, clear of both ends. The ferry's place depends only
on distance sailed, at its real speed relative to the boat's 6 kn, so it
behaves the same with Play, the slider and a Virtual Journey; before and
after, it lies at its terminals. Near the meeting its path eases off the line
toward you, back onto it within ~2 km. Model: ~47 m car ferry with cabin,
wheelhouse, stack, cars, wake and bow wave; labelled "Ferry to …" and drawn
on the corner chart.

## 2026-10-09 — 3D trees in the Bird's-eye view (v845)

Requested: 3D trees in the bird's-eye view. Detail tiles now carry one spruce
per forested 10 m cell (forest found from the photo, as in the helm view),
standing on the bare-earth ground instead of the old 13 m canopy lift. The
trees are rebuilt as the view moves: all of them near the camera, thinning
with distance (kept with chance (K/d)², the kept ones drawn wider), a tiered
spruce within 600 m and a plain cone beyond, about 15k–45k trees and 60 fps
in testing. The spruce shapes moved into terrain3d.js, shared with the helm view.

## 2026-10-09 — 3D Bird's-eye view of Penobscot Bay (v844)

Requested: a bird's-eye view of the bay that can zoom into the towns with
buildings, as a map mode. New "3D Bird's-eye" in the Map Type menu opens
bay3d.html over the chart, starting where the chart is looking; "Back to
chart" returns the chart to wherever the 3D view ended up. Drag to move,
right-drag or Shift-drag to turn and tilt, scroll or pinch to zoom; a towns
list (and clickable town names) flies down to each of the 15 towns.

Two levels of detail: one coarse mesh of the whole bay (3DEP overview level 3,
about 80 m, one NAIP photo of ~35 m) and the helm view's 10 m tiles with their
own photos, loaded around the view below about 7 km. Town buildings load
within 5 km of a town. Each town is framed from the open water nearest its
densest cluster of buildings; index.json can name a "focus" point instead
(WoodenBoat School). Buoys and lighthouses are drawn larger from up high.

The terrain, photo, cache and building code moved unchanged from helm3d.js
into a shared module, js/terrain3d.js, so both 3D views use one copy and one
download cache. Not yet: a whole-bay offline download (only what you have
looked at is cached), 3D trees, and a check on a tablet.

## 2026-10-09 — 3D view: Belfast and Searsport buildings (v843)

Requested: Belfast and Searsport. Belfast (downtown, the waterfront and East
Belfast across the river mouth): 1,735 buildings (886 OSM, 849 Microsoft) and
10 wharves and floats. Searsport (village, harbor and the Mack Point terminal):
905 buildings (OSM had only 154; 751 from Microsoft) and 4 wharves.

## 2026-10-09 — 3D view: Bar Harbor and Castine buildings (v842)

Requested: Bar Harbor and Castine. Bar Harbor (downtown and the waterfront
from the Bar Island bar to the shore south of town): 1,510 buildings (1,346
OSM, 164 Microsoft), 18 wharves and floats, and OSM's breakwater. Castine (village, Maine
Maritime Academy and the town dock): 607 buildings (OSM had only 95; 512 from
Microsoft) and 28 wharves. Bar Harbor spans two Microsoft quadkeys
(030233112 + 030233113, concatenated).

## 2026-10-09 — 3D view: Southwest Harbor and the WoodenBoat School (v841)

Requested: Southwest Harbor and the WoodenBoat School. Southwest Harbor (with
Manset and Clark Point): 1,327 buildings (1,090 OSM, 237 Microsoft) and 114
wharves and floats. WoodenBoat School with Center Harbor and the Brooklin Boat
Yard: 309 buildings (OSM had only 50; 259 from Microsoft) and 2 wharves.

## 2026-10-09 — 3D view: Stonington, Islesford, Great Cranberry and Northeast Harbor buildings (v840)

Requested: Stonington, Islesford, Great Cranberry Island and Northeast Harbor.
Stonington: 976 buildings (134 OSM, the rest Microsoft footprints) and 26
wharves. Islesford (Little Cranberry): 234 buildings, 4 wharves. Great
Cranberry: 252 buildings, 8 wharves. Northeast Harbor: 768 buildings, 13
wharves. OSM was close to complete on the Cranberries and in Northeast Harbor
(21–100 gap-filled). The MDI-area towns use the ME_MidCoast_1_2021 lidar
survey; Stonington uses ME_MidCoast_2_2021 like the earlier towns.

## 2026-10-09 — 3D view: Rockland and Rockport buildings and wharves (v839)

Requested: Rockland, then Rockport. Rockland (South End to North End along
the harbor): 4,017 buildings, 611 from OpenStreetMap (Farnsworth Museum,
courthouse, library, Samoset) and the rest from Microsoft's footprints, plus
176 wharves, floats and riprap walls. Rockport (harbor and village, up to
Camden's edge): 874 buildings (113 OSM) and 16 wharves. Heights come from the
3DEP lidar and roof colours from NAIP, as before. The OSM copies of the
Rockland breakwater and its light are left out, since the 3D view's own
models of them are better. Buildings are kept only in the town whose bbox
holds their centre (a few edge duplicates removed from existing files). A
route loading both towns is 161k triangles; 57 fps in testing.

## 2026-10-09 — AutoRoute avoids breakwaters (v838)

Reported: a Rockland → Camden route crossed straight through the Rockland
Harbor Breakwater. Breakwaters, groynes, moles and training walls are lines in
the charts (SLCONS), which the land extraction never read, so the router didn't
know about any of them. New preprocess/extract_breakwaters.py adds them to the
land data with a 20 m width: 25 in Penobscot Bay (Rockland, Bar Harbor,
Northeast Harbor, Great Cranberry and others), in both the region and bundled
land files, with fingerprints bumped. The route now goes out around the
breakwater light. Test [33]. See INCIDENTS.md. Saved routes that cross a
breakwater need a re-route.

## 2026-10-09 — 3D view: mainsail and jib in Drone view (v837)

Requested: a mainsail and jib on the boat in Drone view, on a broad reach,
starboard tack for now. In Drone view while under way, the sail cover comes
off and the boom swings ~62° out to port with the mainsail. The jib is set on
the forestay and sheeted well out to port. Both are curved surfaces with a
belly (deepest ~40% back from the luff), and the main twists off toward the
head. The hull heels 5° to port, easing in; the camera doesn't heel, so the
horizon stays level from any angle. Sails come down and the boom centres when
the anchor goes, and in the lower views, where they would block the view
forward. The boom is now a group pivoting at the gooseneck.

## 2026-10-09 — 3D view: Camden's buildings and wharves (v836)

Requested: Camden next. OpenStreetMap had only 541 of Camden's ~2,300
buildings (the downtown, the Opera House, the library, the inns), so gaps are
filled from Microsoft's ML building footprints (ODbL): 1,851 added where no
OSM building covers the spot. That makes 2,392 buildings plus 85 wharves and
floats, sized from the 3DEP lidar (median house 4.0 m eave, 8.2 m ridge),
with roof colours from NAIP. The scene credit adds Microsoft for this town.
The town is 55k triangles in an 8.5M-triangle scene; still 60 fps in testing.
build_buildings.py takes MS=<quadkey .csv.gz> for the gap fill.

## 2026-10-09 — 3D view: North Haven's buildings and wharves (v835)

Requested: town features for Rockland, Rockport, North Haven and Camden,
starting with North Haven. North Haven village and both shores of the Fox
Islands Thorofare (bbox −68.89…−68.83, 44.115…44.14): 354 buildings and 60
wharves/floats from OpenStreetMap, sized from the same 3DEP lidar survey
(median house 3.9 m eave, 7.8 m ridge), roof colours from NAIP. Shows on the
Perry Creek route and any other route through the Thorofare. The build
scripts now take the town from BBOX/TOWN/EPT environment variables.

## 2026-10-09 — 3D view: Record a journey as a movie (v834)

Asked: can the movie be saved? The 3D view has a ⏺ Record button (top left,
under View). It records what's on screen: the 3D picture, heading tape,
labels, corner chart and the OSM credit, plus the anchor sounds, as an MP4
(WebM where a browser has no MP4 recorder). It stops itself a moment after
the anchor is set, or on a second click (⏹ Stop m:ss), and saves to
Downloads as "<route> - 3D journey.mp4". Works inside Virtual Journey too.
Frames are added as drawn, at real-time speed. The sound track is only added
when the page's audio is actually running: a stalled one held the video clock
back, which squeezed 13 s into 2 s in testing. All sounds now share one gain
node so the recording can take them. Checked headless: a 14 s recording through
the anchor drop, H.264 1352×676 at ~42 fps, AAC with the splash in it.

## 2026-10-09 — 3D view: Carvers Harbor's buildings and wharves (v833)

Requested: realistic buildings in Carvers Harbor. 709 buildings and 18
wharves/piers from OpenStreetMap, each sized from the USGS 3DEP lidar survey
(ME MidCoast 2021): ground level, eave and ridge height (median house: 4.0 m
eave, 7.5 m ridge), pier deck heights. Roof colours come from the NAIP aerial
photo, and walls from a Maine coastal palette. Rectangular footprints (79%)
get gable roofs along their long side; the rest keep their outline with a
flat roof. Walls show clapboard and sash windows, with wider spacing on large
wharf buildings. Wharves stand on pilings. The whole town is two meshes (walls,
roofs). Loaded from www/data/buildings/ (index.json lists towns by bbox) when
a route passes near; cached for offline like other app data. Credit "Buildings
© OpenStreetMap contributors" shows in the scene. Build scripts and method:
design/buildings/. Also a setZoom testing hook.

## 2026-10-09 — 3D journeys start in Drone view (v832)

Requested: Drone as the default view for 3D journeys. The 3D view now opens
in Drone unless a view has been picked since; the remembered choice moved to
a new key (audiochart-helm3d-view) so a view picked before this, often just
the old Helm default, doesn't keep overriding it.

## 2026-10-09 — Node Ops 3D Virtual Journey button; Drone view in 3D (v831)

Requested: a Node Ops button for a 3D Virtual Journey. ⛰ (after ✂ Simplify)
saves the route being edited and starts its Virtual Journey with the 3D view
up, whatever the banner's 3D/Map choice. Also requested: a drone view of the
boat as an alternative. The 3D view's View picker gains Drone: 100 ft up,
50 m astern, tilted to show the whole boat with the shore and horizon beyond;
the change from 60 ft glides. In the raised views (20 ft, 60 ft, Drone),
dragging to look around now circles the camera around the boat. Fixed on the
way: a remembered 60 ft choice came back as ~18 ft on the next visit (stored
metres were read as feet); `?eye=` is in feet, storage in metres.

## 2026-10-09 — AutoRoute to Carvers Harbor stops inside the harbor instead of failing (v830)

Reported: AutoRoute from home (Rockland) to Carvers Harbor couldn't find a
route (Route 442, a straight line). Not a code regression — it failed at v808
too. The charted Carvers Harbor point is at the town landing; two rocks that
cover and uncover sit 140–170 m south-east of it, and the router's 93 m
clearance around each, against the coarse shoreline, leaves no way into the
head of the harbor in this data. v808 fixed the outer mooring field, not the
landing. Now, when no route reaches the destination, AutoRoute ends at the
nearest water the search did reach if that's within 1 nm, and says why: "The
route ends 0.2 nautical miles short of the destination — charted rocks or
shoals block the last stretch in." (here: inside the harbor, 0.16 nm from the
landing). Only for the AutoRoute entry points that report moved endpoints;
re-routing a saved route's legs is unchanged. Test case [32].

## 2026-10-08 — 3D view: starts ~3× faster; blue sky with clouds (v829)

Reported: the wait before a 3D journey starts. Measured cold start (fresh
browser, nothing cached, Perry Creek): 11.4 s → about 3.9 s; Warren Island
6.3 s; with the route's data cached, about 0.6 s. Changes: the elevation
files a window touches are opened and read in parallel (were one after
another); the horizon and the start tiles load together, and sailing starts
as soon as the start tiles' elevation is in (horizon and corner chart fill in
a moment later); land shows in a plain colour until its aerial photo arrives,
then gets the photo, tree height and spruce; each photo is one request
instead of two (the snapped extent the image service reports is now
computed locally, checked against its answers to ~1e-14°); the horizon photo
is 2048 px. Also requested: a bluer sky with clouds. The three.js sky model
(pale at this exposure) is replaced by a gradient dome, deep blue overhead to
the haze colour at the horizon with a sun glow, and a drifting deck of
fair-weather clouds ~1.5 km up from noise generated in the page; the water
reflects both. Sky.js is no longer vendored.

## 2026-10-08 — 3D view: raise the viewpoint to 20 or 60 ft (v828)

Direct request: a setting to move the point of view to about 20 ft above
the boat. A View control in the 3D scene (works inside the app's Virtual
Journey too) switches Helm (2 m eye at the tiller) / 20 ft / 60 ft; the H key
cycles it, `?eye=<feet>` sets it, and the choice is remembered. Raised views
sit astern of the boat and tilt down a little (20 ft: ~9 m astern, 8° down;
60 ft: ~36 m astern, 20° down) so the boat stays in the picture, and the
view glides between heights. The Cape Dory model gained its aft half for
this: side decks around an open cockpit with teak coamings, the transom,
tiller, backstay, stern pulpit, and lifelines carried aft.

## 2026-10-08 — 3D view: subtler anchor splash (v827)

Reported: the anchor splash sounded like a firecracker. It now fades in over
70 ms instead of 15 ms at about a quarter of the volume, is low-passed from
1.6 kHz down to 350 Hz (was from 4 kHz), drops the low thump, and trails off
with a few faint bubbles. The chain clinks are quieter and lower too.

## 2026-10-08 — 3D view in Virtual Journey: compass strip visible again (v826)

Reported: the compass heading strip across the top of the 3D view was gone
in the main-window (Virtual Journey) version. It was still there, covered by
the app's status title bar, which sits on top of the map area. The embedded
3D view now starts just below that bar.

## 2026-10-08 — 3D view inside the main window during Virtual Journey (v825)

Direct request. Starting a Virtual Journey now shows the 3D helm view over
the map (helm3d.html in embed mode, in an iframe: just the view and its
corner chart, no header or playback controls), driven by the journey. The
journey banner gains a ⛰ 3D / 🗺 Map button; the choice is remembered. It
defaults to 3D on desktop and to the map on touch devices, until the 3D view
has a tablet-grade quality setting. Stopping the journey closes the 3D view
and frees its GPU memory; when the journey completes, the view stays up so
the anchoring plays out, with a ✕ Close 3D view button. A 3D view that
finishes loading asks the app for the journey's latest state (hello
handshake), so one that loads after the journey has already arrived still
anchors.

## 2026-10-08 — 3D view: anchoring at the end, wider corner chart (v824)

Direct request. Reaching the end of the route in the 3D helm view (its own
Play, or a followed Virtual Journey finishing) now anchors: the view walks
forward past the mast and looks down at the bow (the foredeck hides the
water at the stem from the tiller, as on the real boat), the anchor goes off
the roller with the chain rattling out, splashes (spray and spreading rings
on the water, with a splash sound made in Web Audio), and after a few
seconds the view goes back aft with an ⚓ Anchored badge. Sound needs one
click or key press in that window first (browser rule). The corner chart is
zoomed out two levels (4.8 nm to the edge, 2 nm scale bar) so neighbouring
shores show and the trip has context.

## 2026-10-08 — 3D helm view of any route (v823)

Direct request: what the 3D samples showed should become the Virtual
Journey display. First stage, desktop: each route in the Routes panel has
a ⛰ 3D view button that opens `helm3d.html?route=<id>` in its own window
(`?sample=<curated id>` for the demos; no parameter lists both). The route
is sailed from the tiller of a Cape Dory 25D over terrain built at runtime
from USGS 3DEP elevation (10 m near the route, the files' ~37 m overview to
the horizon, read by range request through geotiff.js) and USDA NAIP aerial
photos, with tree height added where the photo shows forest and real 3D
spruce near the route. Buoys, beacons, lights and names come from the
region's chart data; a corner chart follows the boat. Near terrain streams
in ~5 km tiles as the boat approaches and is dropped behind it, so long
passages stay within GPU memory. Everything downloaded is kept in its own
cache (`audiochart-helm3d-v1`, kept by the service worker, which now lets
the USGS requests through untouched), so a second run, or one at the dock
with no signal, needs no network. While a Virtual Journey runs, the app
broadcasts its progress and an open 3D view of the same route follows it.
three.js 0.160 and geotiff.js 2.1.3 are vendored under `js/lib/` (MIT).
Not yet: tablet-grade quality settings, and the 3D view inside the main
window in place of the map during a Virtual Journey.

## 2026-10-08 — Play animation at half speed (v822)

Direct request. The ▶ Play / Preview sailboat now takes 20 seconds start
to finish instead of 10. The sample-route movies (narration timed to the
10s run) and the Longtest harness keep 10s.

## 2026-10-08 — Tooltips on every Node Ops button (v821)

Direct request. Every Node Ops button now shows its description in a
bubble straight away, on mouse hover as well as on tap (before: the
browser's own title tooltip, after a delay, on mouse only; tap bubbles
on five of the seven). Simplify and Re-route were missing the tap
bubble. The bubble flips below the button when there's no room above.
Same change applies to the edit toolbar's buttons, which share the
helper.

## 2026-10-08 — Simplify button for saved routes (v820)

Direct request. Route edit toolbar has a new ✂ Simplify button that runs
v819's near-straight-waypoint cleanup on the route being edited, so
routes saved before v819 can get it too. Same safety checks (current
draft and tide); overnight stops are always kept; Undo restores the old
waypoints. Status line reports "Simplified: N → M waypoints" or that
nothing could go.

## 2026-10-08 — AutoRoute drops unneeded waypoints on near-straight runs (v819)

Direct request (Route 433, 96 points). After AutoRoute finds a route, a
waypoint that only marks a near-straight bend is removed: under 15° of
turn and within ~185 m of the straight line, or within ~25 m at any
angle. A point is only dropped if the shortcut passes the router's own
safety check (land, charted rocks, water too shallow for this draft and
tide) and doesn't bring the route within ~46 m of shoal water (or any
closer, if a replaced leg already was). Long passages get one more pass
over the whole route, since the joins between their separately searched
pieces sit on straight transit lines. Regression routes are 10–25%
shorter in waypoints, all still passing. Route 433's own points: 96 →
83. Most of what's left really is the route stepping round charted
ledges and rocks, so it can't be dropped safely. New router export:
simplifyRoutePath(path, draftFt, tideHeightM).

## 2026-10-08 — AutoRoute to several stops in one go (v818)

A typed AutoRoute destination can now be a list: "Perry Creek,
Stonington", "SP001, SP002, SP003", or a marker range "TS001-TS004"
(also "TS1-4", "TS001 to TS004"). Works in the route-destination Name
box and the command line ("autoroute to Owls Head, Camden"). Each stop
is resolved the usual way (saved markers first, then places, on-land
names moved to water), routed leg by leg, and saved as ONE route; each
leg starts where the last actually ended. Fallback/"ends short" warnings
name the leg or stop concerned. Change: a comma no longer means "X near
Y" on its own — write "Northeast Harbor, near Swans Island" for that.

## 2026-10-08 — AutoRoute: "other nearby water" no longer jumps across an island (v817)

Found while testing v816. On the Somes Sound → west-side-of-MDI leg, the
router swapped the start for water 2.7 nm away in Mount Desert Narrows,
across Mount Desert Island, and returned that route with no warning. The
"other nearby water" search (navigableWaterCandidates) now stops each
bearing at land once it has reached water, so the leg gets the honest
"couldn't avoid land" warning again. Case [31] now checks that the route
starts where it was asked to. See INCIDENTS.md 2026-10-08.

## 2026-10-08 — Region chart data: add the missing northeast-corner charts (v816)

Follow-up to v815. The penobscot-bay region was built without 8 NOAA
chart cells covering its northeast corner (US5ME33M, US5ME34M,
US5ME2HL/2HM/2HN/2HO, US4ME1EJ, US4ME1DJ): upper Frenchman Bay, Mount
Desert Narrows, the Union River and NW Mount Desert Island had no depth
areas, rocks, soundings, buoys or place names. Those cells were built on
their own and merged in additively (new preprocess/merge_region_patch.py)
rather than rebuilding the region, so earlier hand edits to navaids,
place names and land are kept. Features inside water the existing
detailed charts already cover were skipped, so no coarse duplicates
there. Added: 1844 hazards/depth areas, 45 navaids, 189 named places,
3612 soundings, the Union River channel, 5 recommended tracks.
data-version.json regenerated.
- Not done yet: the channel graph wasn't rebuilt for the new Union River
  buoys, and the held-back router detour fix
  (design/pending/router_retryC.patch) is next.

## 2026-10-07 — Region land data: restore missing Mount Desert Island / Trenton tiles (v815)

Real report: a route leg ran from the head of Somes Sound straight across
Mount Desert Island. Cause: the penobscot-bay region's land.geojson was
missing whole tiles — the northwest quarter of MDI west of Somes Sound,
and all land north of about 44.4°N east of 68.4°W (Trenton, Lamoine,
Hancock, upper Frenchman Bay) — so the router treated them as water.
Re-extracted from the detailed charts (extract_land.py) for both boxes
and spliced into the region file; data-version.json regenerated. That
leg now gets the honest "couldn't avoid land — add a waypoint" warning
instead of a silent straight line across the island.
- New regression case [31].
- Case [29] (Somes Sound → Belfast) turned out to have been "passing"
  across 4.5 nm of the island; it now fails honestly and is non-gating
  with an explanation.
- Not fixed yet (see INCIDENTS.md 2026-10-07): the router can't yet plan
  the long way round a big island, and the region's northeast corner
  also lacks depth soundings and hazards — a router fix was held back so
  it wouldn't route confidently through that data-less area.

## 2026-10-07 — ＋ Add: click the chart for the next end point (v814)

Direct request: when choosing ＋ in Node Ops, clicking the chart should set
the next end point. The ＋ prompt is now a small non-modal bar at the top
(#append-bar) instead of a full-screen dialog, so the chart stays clickable
and pannable:
- Click anywhere on the chart → AutoRoute from the route's last waypoint
  to that spot and splice the leg on (a click on a buoy/hazard marker
  counts as that spot — markers otherwise swallow the click).
- Or type a place / marker name and Go (as in v813).
- "Plain waypoint" → the original ＋ behavior; ✕, Esc, or tapping ＋ again
  cancels. Leaving edit mode closes the bar.
Refactor: _promptNextLegAutoRoute now resolves the name and calls the new
_appendLegTo(from, dest), which the map click uses directly.
Checked in desktop Chrome: open-water click → leg routed out of Camden
Harbor to the spot, "✓ Route clear"; click on a buoy → same; cancel →
unchanged.

## 2026-10-07 — Node Ops ＋ Add can route to a named place (v813)

Direct request: in edit mode, ＋ Add now asks "Add to the end of the
route" — type a place (or a marker name: TS003, SP001, AS005) and it
AutoRoutes from the route's last waypoint to it and splices that leg onto
the end (same machinery as the overnight "plan tomorrow's leg" step,
_promptNextLegAutoRoute, which now takes an initial name and checks
saved markers before places). Leave it blank and press Go for the old
behavior (a plain waypoint just past the end); Cancel does nothing. The
map then fits the new leg. _showTextPrompt gained { allowEmpty } so a
blank Go ('') is distinguishable from Cancel (null). Also fixed: an
unresolvable name in that loop would have retried the same name forever
once it could be pre-filled; it now asks again.
Checked in desktop Chrome: Rockland→Camden + "Belfast" → 18-waypoint
route, "✓ Route clear"; blank → one waypoint; Cancel → unchanged.

## 2026-10-07 — Overnight stops anywhere on a route, dragged into place (v812)

Direct request: 🛏 in Node Ops now offers a choice —
- "Last waypoint (#N) — then plan tomorrow's leg": as before (or removes
  the mark if it's already set).
- "After a waypoint I click…": click any waypoint (a crosshair + hint
  strip; Esc cancels) and a new 🛏 stop is inserted right after it,
  midway to the next one (or a quarter mile on past the last).
- "After waypoint #N (selected)" when one waypoint is selected; "Remove the
  overnight mark from #N" when the selected one is a mid-route stop.
Dragging any overnight stop to its mooring/anchorage re-routes the legs on
both sides (_rerouteAroundOvernight; the stop may be nudged off land or
shallows) and smooths the joins: an in-between point is dropped only if
its neighbours can be joined directly with no land and nothing the
editor's own hazard check (_findRouteHazards — rocks, ledges, drying and
shallow areas) would flag. A first version tested only land and point
rocks and cut straight across a drying ledge leaving Rockport Harbor;
caught in testing, fixed before shipping. window._lastOvernightReroute
records the router's legs vs. what smoothing kept.
New reusable _showChoice(title, options) dialog (same panel as the place
chooser). Checked in desktop Chrome: Rockland→Camden route, stop inserted
after #3, dragged into Rockport Harbor → re-routed, "✓ Route clear".

## 2026-10-07 — Towns map: each bay town's office, harbormaster and harbor contacts (v811)

Direct request: in the Towns map type, clicking a town's name shows vital
information in a table — town office phone, harbormaster name and phone,
and whatever else is relevant.
- documents.geojson: new category "town-info", 29 entries (Penobscot Bay
  towns from St. George to Frenchboro and Matinicus), each at its harbor or
  village, with rows for town office (phone, address, hours), harbormaster
  (name, phone, VHF), and where a town publishes them: public landing,
  moorings, dockage, fuel & pump-out, ferry, emergency, nearby hospital.
  Inserted as text (no re-serialization).
- Every value came from the town's own website (or Maine State Ferry
  Service / Secretary of State), checked 2026-10-07; each entry cites its
  source. Search-engine summaries were often stale — e.g. Searsport's
  (now Travis Otis), North Haven's Pulpit Harbor, Vinalhaven's deputy
  number — so nothing was taken from a summary unverified. Where a town
  lists no harbormaster (or no phone for one), the row says so / points to
  the town office rather than guessing. Two hospital numbers couldn't be
  verified (site blocks automated reads) and are listed by name only.
- Towns map: a 🏛 marker with the town's name as a label at each town;
  clicking the name (or marker), or anywhere inside the town's boundary,
  opens the table. Phone numbers are tap-to-call, emails mailto. Popup
  also has Navigate to here / Bring boat here / Set focus. Bundled, so it
  works offline even when the live boundaries can't load.
- Voice: "harbormaster Castine", "who is the harbor master for
  Stonington", "Camden town office", "town info Vinalhaven"; "who's the
  harbormaster" alone = the town nearest the boat. Switches to Towns.
Checked in desktop and phone-size Chrome, including offline (state
boundary service blocked).

## 2026-10-07 — Right-hand panel retired; its four controls moved; Re-route false warnings fixed (v810)

Direct request: pull the Start Tracking / Anchor Watch window's four
functions out and integrate them elsewhere. The panel (#right-rail) also
had real problems: Underway mode hid it — so tracking couldn't be
started/stopped underway, and an anchor alarm's Silence button was
invisible with the Underway switch on — and edit mode hid it too, so
Re-route was unreachable exactly when editing a route.
- ⊙ Zoom to me → a small button on the compass's edge (the compass shows
  in every mode).
- ↻ Re-route → Node Ops in the route editor. The old out-of-edit "re-route
  the selected route" path (with its native alert()) is gone: open the
  route, then Re-route.
- ● Start tracking → the boat's double-tap menu and the top of the Tracks
  window ("Record a new track"); both flip to Stop while recording. Stop
  now asks for the name with the in-app prompt; Cancel keeps recording
  (native prompt()'s cancel used to throw the track away).
- ⚓ Anchor watch → the boat's double-tap menu ("Anchor watch here"); the
  radius form moved with it so it works in Underway too.
- New #active-strip (where the panel was): "● Recording track · 1.4 nm ·
  23 min [Stop]" and "⚓ Anchor watch 150 ft · 42 ft from anchor [Stop]",
  pulsing red with [Silence] when dragging ("Dragging (silenced)" while
  muted). Visible in every mode. Finishes the old "anchor watch stray
  readout" idea.
- Voice: "start/stop tracking", "anchor watch [200 feet]", "stop anchor
  watch", "silence".
- Re-route fix (pre-existing, exposed by the move): re-routing an
  already-routed route flagged every open-water leg as "couldn't avoid
  land" (a clear Camden route → "8 legs couldn't avoid land") because any
  2-point router answer was treated as a fallback. Now only a leg that
  really crosses land/a hazard, or can't be checked (thin coverage), is
  flagged. Shared by Nudge offshore / Next Leg / drawn routes too.
Checked in desktop and phone-size Chrome: menus, strip in Underway, real
anchor alarm after 30s outside → Silence → muted; track save/cancel;
Re-route on a clean route stays clear.
Also found: `node --check` on app.js doesn't catch a duplicate top-level
function name (fatal in a module — the whole app fails to start); checked
here by syntax-checking each file as .mjs.

## 2026-10-07 — Phone: a command no longer blanks the screen; more ways to say "this position"; Clear Screen hides markers (v809)

Real report from the Pixel: searched Stonington, dragged the pin onto
water, said "Autoroute to this position" → "didn't understand", then a
blank blue screen with no way back.
- The blue screen: handleCommand's fallback branch called hideMap() after
  any command it didn't map-handle (including "didn't understand") — from
  the old layout where answers replaced the map. On desktop a wide-screen
  CSS rule (#map-container display:block !important) hid the bug; on a
  phone the map really vanished. That branch no longer hides the map.
- "Didn't understand": that exact wording already parsed; phone
  recognizers write it differently. Now accepted: "2" for "to" after
  route/boat/go/sail/navigate ("auto route 2 this position", "bring boat 2
  TS003"), "auto routes", a trailing "please", and this/that/the/my +
  position/location/spot/point/place/marker/pin.
- A marker you've just dragged becomes the current marker for voice.
Checked at phone size (412x900, touch) in Chrome: gibberish then AutoRoute
by "Auto route 2 this position" — map stays up throughout.
- Clear Screen (button, or voice "Clear screen" / "clear the map") now
  also HIDES markers — SP/waypoint pins and all Test Set markers (direct
  request). Nothing is deleted: Waypoints / Test Sets show toggles bring
  them back, and setting a new marker turns waypoints back on.

## 2026-10-06 — AutoRoute into Carvers Harbor; say when a route stops short (v808)

Found recording a voice demo: from Rockland, AutoRoute to a marker in
Carvers Harbor's mooring field ended 0.65 nm due south, outside the
harbor, with no message.
- Cause: the land data (both the bundled land.geojson and the penobscot-bay
  region's) drew all of Carvers Harbor as one solid landmass — the old
  extraction's coarse-chart outline. The marker was "on land", so the
  router moved the destination to the nearest open water.
- Fix: re-ran preprocess/extract_land.py (M_COVR coverage clipping) for
  just a 0.06° x 0.04° box around the harbor (-68.8795..-68.8205,
  44.0171..44.0591) and spliced it into both files — old polygons clipped
  to outside the box, new detailed ones added inside. Not a full rebuild:
  the detailed land data has broken tight-harbor routing elsewhere before
  (see feedback_land_pipeline_dedup_artifact). data-version.json
  fingerprints regenerated for both datasets.
  Result: region data ends 0.10 nm from the marker (inside the harbor,
  last bit too shallow at 5 ft / 0 tide); default data ends on it.
- The router's "destination moved" notice was only an orange dot with a
  hover tooltip. AutoRoute now says it in the transcript ("The route ends
  0.6 nautical miles short of the destination — it's on land or too
  shallow there…") when the end moved ≥0.1 nm, and speaks it at ≥0.25 nm.
- test_channel_routing.js case [30]: Rockland → Carvers Harbor mooring
  field must end within 0.2 nm without crossing land, on both datasets.
  Full suite green (twice; one earlier run had case [28] time out at 36s
  under extra CPU load — it passes at ~16s alone and in reruns).

## 2026-10-06 — Anchorages labelled AS001…AS063, usable by voice (v807)

Direct request: anchorages should be labelled AS001, AS002, …
- documents.geojson: each anchorage gets a stable "code" (AS001–AS063, in
  file order; new anchorages take the next number). Added as one inserted
  line per entry — no re-serialization. (documents.geojson is network-
  first in sw.js, not fingerprint-gated, so data-version.json is untouched.)
- Anchorages map: each marker shows its code as a label; the popup title
  reads "AS005 · Camp Island (Merchant Row) — Anchorage".
- Voice: "AutoRoute to AS005", "Bring boat to A S zero zero three" (marker
  lookup now includes anchorage codes; replies name the anchorage), and
  pointing at an anchorage marker its menu items can be said directly.
- parser.js normalizePlaceName: a spoken "A S …" / "ay ess …" kept its
  "A" stripped as an article, so "A S zero zero three" became a fuzzy place
  search ("S zero zero three" → Saint George / Fort George). Now kept as
  "as …".
Checked in desktop Chrome: 63 labels; AS003 bring-boat; AS005 AutoRoute.

## 2026-10-06 — "AutoRoute to TS003", "Bring boat to …" by name (v806)

Direct request: on every platform, "AutoRoute to TS…" and "Bring boat to
…" should work by saying the marker's name — no pointing needed.
- _markerByName: saved waypoints (SP… and others, exact name) and Test
  Set markers; reads spoken forms loosely — "T S zero zero three", "TS 3",
  "teas three", "S P one", "twenty one" — and matches by number (TS3 =
  TS003). A clear marker name that doesn't exist answers "No marker called
  TS009." instead of searching places.
- AUTOROUTE_TO_PLACE tries a marker name first, then places.
- New BRING_BOAT_TO_PLACE: "Bring/move the boat to <marker or place>"
  (places via the same resolver as AutoRoute, so on-land names land in
  water). "Bring boat here / to the marker" still means the current one.
Checked in desktop Chrome: TS002 by "T S zero zero two", Camden, missing
TS009, and AutoRoute to "teas one" ending exactly on TS001.

## 2026-10-06 — "Show <place>" moves the map there; AutoRoute frames off-screen routes (v805)

- New SHOW_PLACE command: "Show Carvers Harbor", "Zoom to Camden", "Find
  …", "Search for …" move the map to the place (zoom ≥15) — no pin, no
  route ("go to X" still means AutoRoute). Last in the parser list so
  every more specific command wins; an exactly-matching visible button
  ("Show hazards", "Show info") is pressed instead.
- AutoRoute from the boat (marker popup button, voice "AutoRoute to here",
  "AutoRoute to <place>") now frames the boat and destination whenever
  either is off screen; left alone when both are in view. Moved into the
  shared _autoRouteFromBoatToHere (replaces v802's AUTOROUTE_TO_PLACE-only
  version). Found recording a demo: zoomed into Carvers Harbor, the new
  route was entirely off screen.

Found, not fixed (next): from Rockland, AutoRoute to a marker in Carvers
Harbor's mooring field ends 0.65 nm due south of it, outside the harbor,
with no message.

## 2026-10-06 — Tutorial 6 rebuilt as a simple hold-Space demo (sailors page only, app still v804)

"6. Say Any Button" is now ~21s: hold Space, say "Chart", "Objects",
"Anchorages", let go — each shows the app's own voice strip result.
Replaces the longer dictation-based tutorial + demo. Recorded against
live v804.

## 2026-10-06 — Tutorial 7 re-recorded without "Menu" (sailors page only, app still v804)

"7. Point & Speak" now shows the v804 flow: point, "Set marker here",
then "AutoRoute to here" straight away — no "Menu" step. Recorded
against live v804 (~25s).

## 2026-10-06 — Say a marker's menu items without opening its menu (v804)

Direct request: pointing at an SP (or saved-waypoint) marker or a Test
Set marker, any item on its popup menu can be said directly — "Bring
boat here", "Set focus", "Objects within", "Rename", "AutoRoute to here"
— no "Menu" first. With nothing pointed at, commands go to the current
marker: the one last placed ("Set marker here" / right-click) or last
acted on. Runs the popup's own button (popup opened without panning), so
it behaves exactly like a click; "Delete" is still refused by voice. A
regular command ("nearest hazard") only gives way to a near-exact menu
item. voice_labels.js gains matchLabel() (same scoring, fixed label list).
Checked in desktop Chrome: SP current-marker and pointed-marker cases, a
TS marker's AutoRoute (route ends at the TS point, not the newer SP),
Delete refused, Nearest hazard unaffected.

## 2026-10-06 — Hold to talk; "Set marker here", "Menu"/"Press" at the pointer; tutorial 7 (v803)

Direct request: "I just want to hold down a button and talk."
- New js/push_to_talk.js: hold the Space bar (when not typing) or hold the
  round button — now a mic — speak, let go. A quick tap still opens the
  typing box. Uses the browser's own speech recognition, preferring
  on-device (Chrome: one-time English speech-pack download, then offline,
  audio never leaves the device); other browsers use their standard
  recognizer. Beep + #voice-hud strip show Listening… / what was heard /
  the result. Visible button labels are passed as recognition hints.
  speech.js (the 2026-05 original) stays unused.
- "Set marker here" / "set marker" / "drop a pin" (SET_MARKER): drops the
  marker under the mouse pointer (map center if none) — same action as the
  right-click menu item, now shared as _dropMarkerAt.
- "Menu" / "Press" / "Click" alone (POINTER_PRESS): acts on what the
  pointer is over — a marker opens its popup; "menu" on bare map opens the
  right-click menu there. Delete-type controls are refused.
- Voice "AutoRoute to here" / "Bring boat here" now close the marker popup,
  like the popup's own buttons.
- Privacy policy: describes microphone use (only while held).
- Sailors page: new tab "7. Point & Speak" (assets/demo7.mp4, ~24s).

Not yet verified with a real microphone: headless test Chrome only got
silence from the mic; everything around recognition was tested.

## 2026-10-06 — Tutorial 6 gains a voice demo (sailors page only, app still v802)

"6. Say Any Button" now ends with a ~35s demo after the teaching part: a
sailor's voice (Piper en_US-ryan) says "Anchorages", "Where am I?",
"What's the depth?", "Nearest hazard" and "AutoRoute to Rockport
Harbor"; AudioChart's replies are its real answers from that run, voiced
by Piper en_US-lessac. Clip is now ~96s. Recorded against live v802 with
the app's own test position (Rockland default spot), since headless
Chrome's emulated GPS kept flipping to "permission denied".

## 2026-10-06 — "AutoRoute to <place>" frames the route on screen (v802)

Found while recording the voice demo: after "Nearest hazard" (which zooms
right in), "AutoRoute to Pulpit Harbor" plotted a route that ran straight
off the edge of the map. The command now fits the boat and the
destination in view (max zoom 13) before plotting, since a named
destination is usually off screen. Other AutoRoute entry points, where
the destination was picked on the map, are unchanged.

Also seen while choosing a demo destination (not fixed here, logged):
from Rockland, "AutoRoute to Lincolnville" ends with "1 route leg
couldn't avoid land", and Owls Head Harbor / Pulpit Harbor each end with
a hazard-flagged (red) final leg and no warning text.

## 2026-10-06 — Tutorial 6 "Say Any Button" (desktop); voice ignores the Command reference list (v801)

- Sailors page: new tab "6. Say Any Button" (assets/demo6.mp4, ~60s,
  Piper narration). On a computer: press / (or the keyboard button),
  start Mac dictation, say a button's name, press Return. Shows Chart,
  Objects, the Soundings checkbox, and "AutoRoute to Camden", and that
  delete buttons still need a real click. Recorded against live v800 as
  stills; the dictated words are typed in, and the tab's note says so
  (DEMOS entries can now carry their own `note`).
- voice_labels.js: the Command reference drop-down's example commands
  ("where am I", "delete waypoint [name]", …) were being offered as
  pressable items, so a spoken word could fuzzily match one and fill the
  box with a "[place]" template. That list is now skipped.

## 2026-10-06 — Clearer ⌨ command button, no longer covers the transcript (v800)

Found while recording the desktop "say any button" tutorial: the ⌨
character draws tiny in the system fonts, and with the command box open
the button sat on top of the "Transcript — tap to expand" strip. The
button now uses a brass keyboard icon (inline SVG), and while the box is
open it moves to the end of the input row, right of ▶ — measured from
the ▶ button itself (_placeCmdOpenBtn), since that row sits in a
different place on phones and desktop. Checked on desktop Chrome and the
Pixel emulator.

## 2026-10-06 — Android app groundwork: speech fix, voice strip, push-to-talk hook (v799)

For the Android wrapper app (android/, not yet committed), where holding
volume-down starts push-to-talk:

- New js/speech_shim.js: Android's WebView has no browser speech
  synthesis, so tts.js threw on load and the app never started. The shim
  stands in for it — speaking through the Android app's TextToSpeech
  bridge when present, silent otherwise — and does nothing in normal
  browsers, which already have speech.
- Voice status strip (#voice-hud) near the top: "Listening…", the
  partial words heard, then "“objects” → Pressed …" for a few seconds.
- Page bridge for the app: audioChartVoiceHints (visible labels, used to
  bias recognition), audioChartVoiceStatus, audioChartVoiceCommand (runs
  the text through handleCommand like a typed command).
- The Objects panel header is now role="button", so saying "objects" opens
  it (it was the one visible control the label finder skipped).

Verified on the Pixel emulator: short volume-down still lowers volume,
long press starts listening, a failed listen shows a clear message, and
"objects" (no "press" needed) opens the Objects panel. Real spoken
recognition not yet tested on a phone.

## 2026-10-06 — ⌨ button opens the command box any time (v798)

Found while preparing the "say any button" tutorial: the command box only
appears in Underway (or while following a route) — by design, after it
cluttered phones — but Underway hides most buttons. So say-any-button,
"autoroute to X" and the marker commands were effectively unreachable
with Underway off; earlier tests submitted text through code and never
noticed the box wasn't on screen.

New round ⌨ button (bottom left, above the version label) opens the
command box on demand and focuses it; tap again or Escape to close. On a
keyboard, "/" opens it. Hidden in Underway/following (box already shown)
and in edit/animation modes. This button is planned to become the
hold-to-talk mic. Verified with real clicks/typing in desktop Chrome.

## 2026-10-06 — Say (or type) any visible button's label to press it (v797)

Direct request: voice should be able to activate any button or menu item
that's showing. New js/voice_labels.js, used by the command box (so it
works typed, with phone keyboard dictation, or desktop dictation):
- "press X" / "click X" / "tap X" always means a control on screen;
- a bare label ("anchor watch", "satellite", "close") is tried when it
  isn't one of the regular commands.
Candidates are what a sighted user could tap right now — visible, enabled,
on screen and not covered (sample points at the center and both edges, so
card-stack buttons showing only a sliver count): buttons, menu items,
links, checkbox labels, and options of visible drop-downs (e.g. Map Type →
"Satellite"). Symbol-only buttons (✕, ＋) match by their aria-label or
tooltip, so "close" finds ✕. Fuzzy matching (exact, prefix, then edit
distance ≤ 30%); two equally good different matches → asks you to tap.
Never pressed by voice: anything labelled delete/remove/erase/discard.

Also: an explicit "press X" is no longer dropped while the app is speaking
(the noise filter still drops other unrecognized input then). The Actions
toggle gets aria-label="Actions" (its open state shows only ▴).

## 2026-10-06 — Commands that act on the current marker (v796)

Direct request: a two-step flow using what already exists. Step 1:
right-click / long-press → "Set marker here" (drops an SP marker and makes
it the active waypoint). Step 2, typed or dictated:
- "autoroute from boat position", "autoroute to here", "autoroute",
  "route to this position", "take me there" → AutoRoute from the boat to
  the marker (same as the marker popup's button);
- "bring boat here", "bring the boat to this position", "move boat to the
  marker" → move the boat there (same as the popup's "Bring boat here").
The marker's saved position is used, so one dragged after being set still
counts. With no marker set, it says how to set one.

Parser intents MARKER_AUTOROUTE / MARKER_BRING_BOAT come before
AUTOROUTE_TO_PLACE (so "autoroute to here" isn't a place lookup). Bare
"autoroute" is allowed; other verbs need a target, so a stray "go" or
"sail" does nothing. 12 more parser tests.

## 2026-10-06 — Hazard groups: small yellow warning symbols instead of blobs (v795)

Direct request. A screen-crowded group of charted hazards used to draw as
a soft, blurred yellow circle (25-45px) that read as an abstract smudge.
It's now a small (18×17px) yellow ⚠ "stack" — a warning triangle with a
second one offset behind it — so it reads as "several hazards here" and is
easy to tell apart from a single hazard's ⚠. Tooltip (count) and
tap-to-zoom-and-split behavior unchanged. hazardBlobIcon() in
hazard_clustering.js.

## 2026-10-06 — "AutoRoute to <place>" command (v794)

Step 1 toward voice-driven AutoRoute (direct request). The command box now
understands "autoroute to Bucks Harbor", "route to Stonington", "take me
to Camden", "plot a course to Isle au Haut", "navigate to North Haven" —
including the forms phone dictation produces ("Auto route to Bucks
Harbor.", "Auto-route me to the …"). It routes from the boat, resolving
the name the same way Draw Route's "Name" button does (asks which one for
a shared name; moves an on-land name onto nearby water). Works typed, or
spoken through the phone keyboard's own dictation mic. Text-only
acknowledgement — AutoRoute stays quiet except for real danger warnings.

New parser intent AUTOROUTE_TO_PLACE, anchored at the start and requiring
"to" right after the verb, so "follow route X", "bearing to X" and
"hazards from X to Y" are unaffected. test_parser.js now also tests the
REAL parser.js via dynamic import (the inlined copy it used predates this).

Also: the command handler no longer calls speech with empty text, which
used to cut off anything already being spoken.

## 2026-10-06 — Faster repeat routes to cut-off places; Longtest map cycling and time limit (v793)

**Router — remembered substitute water.** Longtest (desktop, v792):
TS010 → TS018 Brooksville timed out; in Node it routes but takes ~21-25s
at 0-1m tide, because the first search goes toward Snow Cove (the nearest
water, cut off from the bay in this chart data) before the Bucks Harbor
substitute works. AutoRoute now remembers, for the session, which
substitute water worked for an endpoint (keyed by point, draft and tide
to 0.5m) and goes straight to it next time: repeat Brooksville routes
~28s → 5-11s. An up-front "is this water connected?" probe was tried and
didn't work (Snow Cove is big enough that a local probe finds open water
inside it), so the first route there is still slow.

Also fixed: a doomed first attempt's "endpoint moved" report was passed
on alongside the substitute's, leaving a stray orange "moved here" marker
at Snow Cove. Only the attempt actually returned reports moves now.

**Longtest.** Every second leg switches to the next map type (directly —
no intro tours, saved map choice untouched, original restored at the end);
the results table gains a Map column. New optional time limit: a third URL
part (?longtest=TS001,50,168) or untilSec starts no new leg after that many
seconds; the leg in progress still finishes. Used to film a music-timed
demo movie.

## 2026-10-05 — Notice reworded: "Navigate with care" (v792)

User's request: "Not for navigation" read oddly for an app meant to be used
on the water like Navionics. Heading is now "Navigate with care" and the
lead says AudioChart is an aid to navigation to use alongside official
charts, equipment and seamanship, not instead of them. The other points
(data/AutoRoute can be wrong, GPS can be off, skipper responsible, "as is")
are unchanged. DISCLAIMER_VERSION 1 → 2 so everyone sees the new wording
once. Privacy page and About link updated to match.

## 2026-10-05 — Privacy policy: no voice input (v791)

The user pointed out the app has no voice commands — confirmed:
js/speech.js exists but nothing imports it. Removed the speech-
recognition bullet; added an accurate note that spoken announcements use
the browser's own text-to-speech (tts.js prefers on-device voices, but
some browser voices, e.g. Chrome's online "Google" voices, are generated
server-side) and that the app doesn't use the microphone.

## 2026-10-05 — "Not for navigation" notice and privacy policy (v790)

Ahead of a public beta (the user's go-ahead after the release-readiness
review):

- **First-run notice** (#disclaimer-overlay, inline in index.html so it
  works offline): not a substitute for official charts/equipment/
  seamanship; data and AutoRoute can be wrong; GPS can be inaccurate;
  skipper is responsible; "as is", no warranty or liability. Shown until
  accepted (audiochart-disclaimer-accepted = DISCLAIMER_VERSION — bump the
  version to re-show after a material wording change). Skipped for ?demo.
  Re-openable from the About panel.
- **Privacy policy** at /privacy/, written against what the code actually
  does: no accounts/analytics/tracking; data stays in browser storage;
  the outside services contacted (OSM and Esri tiles, NOAA tides, Maine
  GeoLibrary on ArcGIS, Google Maps links,
  GitHub Pages hosting); optional Google Drive Sync (drive.appdata +
  drive.file, waypoints not included, sign-in not stored); Google API
  Limited Use statement; how to delete data. Linked from the notice, the
  About panel and the tutorial page footer.

Not legal advice: wording should be reviewed before a public launch.

## 2026-10-05 — Longtest always shows its results table (v789)

Direct request. The on-screen results table used to appear only for a run
started from the ?longtest= URL; a run started from the console printed
to the console alone. Longtest now shows the table itself at the end of
every run.

## 2026-10-05 — Long-range detours: 12nm search as a last resort (v788)

v787 escalated every failed detour patch to 12nm straight away, which
slowed two routes that already worked on CI ([20] 22.7s → 38.3s, [25]
25.5s → 35.8s): their cheap smaller-bracket retry used to succeed first.
The 12nm search now runs only after both the normal and smaller-bracket
attempts fail. Valley Cove → Belfast still routes (3-5s).

## 2026-10-05 — Long-range detours escalate to a 12nm search; Longtest picker fix (v787)

Found by Longtest on the iPhone simulator: TS028 Valley Cove (Somes Sound)
→ TS015 Belfast Harbor (30nm) fell back to a straight line in ~3s. Traced
to a _transitLeg detour patch from inner Blue Hill Bay toward Castine that
found no path even in the 6nm box — the water route goes south via
Eggemoggin Reach's east entrance, ~2.4nm past it. Detour patches now
escalate once to EXTRA_WIDE_PAD_NM (12nm) on a genuine no-path; the route
now plans in 1.8-2.9s. New case [29].

Longtest: the "don't pick the marker you're at" check compared objects,
but after each leg the boat's position is a fresh object — so a leg could
pick the same marker (TS025 → TS025, 0nm). Now compares by name.

## 2026-10-05 — "Near shore" warning cutoff lowered to 100m (v786)

Direct request. A router-placed waypoint is now flagged "near shore" only
when it's under 100m from land (SHORE_TIGHT_WARNING_NM). The v783 cutoff
(smallest standoff rung × 0.8 ≈ 222m) still flagged passes 177-200m off
shore on the iPhone Longtest run — not what sailors call tight. Warning
labeling only; routes are unchanged.

## 2026-10-05 — Longtest: WARN split into shore/shoal, with distance (v785)

Direct request. Longtest's results now say "WARN: near shore (Nm)" or
"WARN: near shoal (Nm)" instead of one generic "leg too close to
land/hazard". router.js tags the flagged node with marginalClearanceNm
(the ladder fallback's real land clearance, or the leg's shoal clearance)
alongside marginalKind.

## 2026-10-05 — AutoRoute keeps clear of shoals (soft cost); meaningful shoal warnings (v784)

The router never crossed water too shallow for the boat but kept NO margin
from it — all 14 test routes between TS001 markers came within 0-2m of a
shoal outline, and the old "within 185m of a shoal corner" warning fired
on every route. A hard standoff was tried long ago and broke most
regression cases (it cut off real passages), so this is a COST, not a block:

- A leg passing within 0.05nm (~93m) of shoal water costs up to 1nm
  extra, scaled by closeness (shoal outlines gridded per route, edges
  densified so long straight shoal sides count). The search prefers
  roomier routes and still threads a tight passage when that's the only
  way. Heuristic stays admissible.
- Not penalized: the part of a leg within ~370m of the user's own start/
  destination (or their snapped/substituted stand-ins) — same as the
  user's option 1 for warnings. Without this, a harbor-to-harbor route
  (case [13]) detoured 1.5km to avoid harbor shallows.
- Channel edges that clip simplified land (within the 150m tolerance)
  now pay the same penalty, so they can't beat a clean direct line just
  because channel edges skip the shoal cost (case [13] briefly switched
  to land-clipping fairway edges).
- Warning rewritten: flag a leg only if it still passes closer than ~46m
  to shoal water — excluding charted channel legs, the start/destination
  areas, and soundings-confirmed legs.
- A* now skips a candidate leg that can't improve the route BEFORE the
  land/shoal checks — a pure speedup.

14 TS001 routes: closest pass 0-2m on all 14 → 34-89m on 6 (the rest
mostly charted channels / single necessary passes); distance +4.5%;
total planning time 73.8s → 61.7s; warnings 14/14 → 3/14. Full suite
passes and most cases got faster.

## 2026-10-05 — Route warnings: fewer false "tight" flags, clearer wording (v783)

Every AutoRoute showed "leg too close to land/hazard". Diagnosed by
tagging router.js's two warning sources over 14 real TS001 routes (all
14 flagged):

- **Shore ("tight squeeze") — bug fixed.** The coastal standoff ladder's
  best sub-standard candidate is kept across ALL rungs, so a waypoint from
  the 0.5nm rung that missed its own 741m target but sat 300-700m off
  shore was marked tight. Now only flagged when under the ladder's
  loosest standard (smallest rung × 0.8 ≈ 222m). Of 30+ shore flags, the
  3 genuinely under 222m (107/134/151m) remain.
- **Shoal (near water too shallow for the draft) — user's option 1.**
  Ignored where the leg passes within 0.2nm (~370m) of the route's own
  start/destination or their water-snapped stand-ins (incl. a substituted
  endpoint like Bucks Harbor); 185m kept everywhere else.
- **Wording.** Both kinds used to read "a comfortable margin off shore";
  the ⚠ tooltip now says "Passes close to shore (no charted channel
  here)" or "Passes close to charted shallow water (too shallow for your
  draft at this tide)".

Still open (reported to the user, not changed): mid-route legs routinely
pass within 185m — and even within 46m — of some too-shallow area's
corner, because the router avoids crossing shoals but keeps no margin
from them, so shoal warnings still appear on most routes.

## 2026-10-05 — Retry other nearby water after a timeout too (v782)

v781 failed GitHub CI on its own new case [28]: on the slower runner the
first attempt (into cut-off Snow Cove water) hit the 18s deadline instead
of exhausting its graph, and retries only ran after a genuine no-path. A
phone would do the same. Now, when an endpoint had to be moved to water,
a timed-out straight-line fallback also triggers the other-nearby-water
retry (a plain timeout with no moved endpoint still goes to the existing
timeout handling). Verified by simulating a slow device (12s limit): first
attempt times out, the Bucks Harbor retry succeeds.

## 2026-10-05 — AutoRoute tries other nearby water before widening (v781)

Found by the new ?longtest= switch: TS008 → TS018 (Brooksville), the
reverse of case [24], failed in the browser after 37.7s. In Node it did
route, but in ~35s at 0-1m tide — over the browser's budget. Breakdown:
15.7s first attempt (end snapped into Snow Cove, cut off from the bay),
15.7s on the wide-area retry with that same unreachable end (a wider box
can't fix that), then 3.7s for the Bucks Harbor alternative that works.

autoRouteProg now tries other nearby water for a snapped endpoint FIRST
(with the wide box), and only then the plain wide-area retry. 0m tide:
35s → 19s; 2-3m: 11s → 6s. New case [28]. Full suite passes, no other
case slower.

## 2026-10-05 — ?longtest= URL switch (v780)

Direct request. Opening the app with `?longtest=TS001,10` starts
Longtest(setName, iterations) once the map and chart data are ready,
then shows a results table on screen (PASS/WARN/FAIL per leg, nm,
seconds) — for devices with no reachable console, like the iPhone/Pixel
simulators and real phones. The parameter is stripped from the address
bar as the run starts, so reloading or reopening an installed app can't
rerun it. Iterations capped at 50.

## 2026-10-04 — Long-range routes: wider search for detours and depart/arrive legs (v779)

Found by Longtest: TS027 Northeast Harbor → TS015 Belfast Harbor (31nm)
fell back to a straight line in ~1s. Traced (stack-annotated no-path
logs) to _transitLeg's bracket patches — the detour around land on the
cross-bay transit line — finding no path inside the 2nm-padded box, the
same narrow-box weakness v776 fixed only at the top level. Now:
- bracket patches search with WIDE_PAD_NM (6nm) from the start (a
  retry-on-failure version worked but took 40s; starting wide: 21s);
- long-range depart/arrive legs retry wide on a genuine no-path
  (_legWithWideRetry), using what's left of the same budget.
New case [27]. Full suite passes; other long-range cases got faster
([22] 17.6s → 10.3s).

## 2026-10-04 — AutoRoute no longer trusts channel edges that cut across land (v778)

Found by Longtest (TS014 → TS010, v777): a real 14-point route — not a
straight-line fallback — with a leg crossing 349m of Lawrys Island, only
at tide ≥2m (at lower tide a different route won). Cause: the router
relaxes channel-graph edges WITHOUT the land check, on purpose — the
chart's land and channel layers are digitized independently, so a real
channel edge can clip simplified coastline by a few tens of meters. But
some synthetic buoy-chain edges (straight lines between buoys) cut
straight across islands. A scan of the Penobscot Bay channel graph found
4 (292/324/355/791m over land, all SW of Vinalhaven); bundled-default's
worst is a genuine 71m misalignment (Rockland Harbor fairway).

Fix: a channel edge with more than 150m of land along it gets no trust
(cached per edge). New regression case [26] pins the 2m tide. Full suite
passes, including the buoy-chain channel cases [10]/[12].

## 2026-10-04 — Fix v776's CI failure; Penobscot Bay-only test suite (v777)

v776 failed GitHub CI on its own new case [25] (TS014 → Brooksville):
41.6s on CI's slower runner, past the retries' 2x-deadline cap (29s
locally). Cause: the wide-pad retry ran even though this is a long-range
passage, whose sub-legs never use that pad — a full wasted re-plan. The
long-range test was meant to skip it but measured the UNSNAPPED endpoints
(19.98nm, just under the 20nm threshold) while the core measures the
snapped ones (21.2nm). Now measured after snapping; case [25] 29s → 16.7s.

Removed test cases [3], [6], [7] (Portsmouth NH / York Harbor /
Portsmouth → Bar Harbor) per direct request — this release is Penobscot
Bay only.

## 2026-10-04 — AutoRoute retries "no path" before giving up; Longtest pauses when hidden (v776)

Four Longtest failures plus one user-reported route, investigated with the
real router against real chart data:

- **Search area too narrow** (Bay Ledge → Eggemoggin Reach): A* exhausted
  the visibility graph because it only covers the start/end box padded
  2nm, and with the points almost due N/S across Deer Isle there's no
  connected water inside it — the real route runs ~2nm east via Jericho
  Bay. Fix: on a genuine no-path (not a timeout), retry with a 6nm pad.
- **Endpoint snapped into unreachable water** (TS018 → TS011, TS014 →
  TS018): TS018 is the Brooksville town-center point, on land.
  snapToNavigableWater moved it to the single nearest water, in Snow Cove,
  which this chart data doesn't connect to the bay (unreachable even at
  1ft draft/high tide). Fix: if the wider retry still finds no path and an
  endpoint had been moved, try the next-nearest water in other directions
  (new Query.navigableWaterCandidates) — Brooksville now resolves to Bucks
  Harbor.
- **False timeouts** (TS012 → TS016, TS016 → TS011): not router bugs.
  Both legs were planned in a hidden tab, where Chrome stretches the
  router's yield timers to ~1s — the same route took 51s hidden vs ~8s
  visible. Longtest now pauses until its tab is visible.

router.js: the old autoRouteProg became _autoRouteCore (with a padNm
parameter); the exported autoRouteProg wraps it with the retries, total
budget capped at 2x the deadline. Internal recursive sub-legs call the
core directly, so retries never nest. A genuinely impossible route now
takes up to ~2x longer to give up (experimental case [7]: 27.6s → 51.6s).
New regression cases [23]-[25]; full suite passes, same 3 experimental
failures as before.

## 2026-10-04 — Longtest: end-to-end AutoRoute soak test (v775)

User's design. From the browser console, `await Longtest('TS001', 3)`
brings the boat to a random marker of the named Test Set, AutoRoutes to
another random marker of the same set, plays the boat along the result,
then repeats from the arrival point. After a failed leg the boat jumps
to the intended destination and keeps going. Uses the same router call
(draft, tide, time limit) and the same fallback/marginal grading as a
real AutoRoute, but doesn't save the test routes into the Routes list.
Prints a results table (PASS / WARN / FAIL with reason, points, nm, ms).

## 2026-10-04 — Sync tutorial: detailed first-time setup (v774)

Direct request. The tutorial page's "4. Sync" tab (sailors/index.html)
now shows a "First-time setup, step by step" guide under the video:
opening a window with Sync, Google sign-in and the two permissions,
checking the result, repeating on each device, and Wi-Fi Sync — plus
notes on what's backed up (not waypoints), where the backup lives,
conflict copies, and signing in again after a reload. Written against
drive_sync.js's actual behavior, including two quirks worth knowing:
Wi-Fi Sync syncs whenever online (no Wi-Fi check), and background sync
stays paused until a manual Sync in that session.

## 2026-10-04 — "Add to Test Set…" on SP marker popups (v773)

Direct request. An SP marker's popup now has "🧪 Add to Test Set…", which
lists the existing Test Sets plus "＋ New Test Set…". Picking one moves
just that marker into the set as its next TS00N (new
TestSetsStorage.addWaypointToTestSet, same globally-unique labels as the
bulk save). Like the bulk "Save SP* waypoints as Test Set", the SP
waypoint is converted, not copied — it leaves the regular waypoint list.
The set is made visible so the new purple TS marker shows right away.
Verified both paths on a local copy (existing set → TS002, new set → TS003).

## 2026-10-04 — Window shrink/close buttons dead while toolbar spread (v772)

User report (desktop screenshot of Test Sets): the ▴ and ✕ didn't respond.
Cause, confirmed with elementFromPoint: with the card stack spread (v769),
#map-overlay-status was stretched to full width at z-index 1950 — above
the floating windows (1900) — so its invisible box swallowed clicks on
their title-bar buttons. Fix: the spread toolbar's container is
click-through (only its buttons take clicks), and an open floating
window now sits above it (z-index 1960). Verified with real clicks:
shrink and close both work with the toolbar spread.

## 2026-10-04 — Zoom + pan shrink as one unit (v771)

Direct request. A ▴ toggle on top of the left zoom slider + pan pad
(#left-rail-zoom-pan) folds both into one small "⊕ ▾" tab; tapping it
expands them again. Remembered across reloads
(`audiochart-zoompan-collapsed`). The rail itself still only appears on
screens ≥768px wide, as before.

## 2026-10-04 — Card stack fits iPhone width; spread view wraps (v770)

At iPhone width (402px) the v769 handle pushed the stack off the right
edge (Tutorial cut off) — even 14px slivers didn't fit. layout() now
narrows the cards (min 100px) when slivers alone can't fit. The spread
view also ran off as one 1400px line; it now wraps within the toolbar
width and sits above the Objects panel/Actions rail while open.
Verified at 402px on the Pixel emulator via a DevTools width override.

## 2026-10-04 — Handle to spread the card stack into two rows (v769)

Direct request: "a handle that can make the buttons all spring into two
rows, separated, or alternatively shrink them down the way they are now."
A ▾ handle left of the card stack springs the buttons out into their two
original rows as ordinary full-width buttons (wrapping further on narrow
screens); ▴ folds them back into the stack. Slide/hover raising is off
while spread. Remembered across reloads (`audiochart-card-stack-spread`).

## 2026-10-04 — Tide widget shrinkable (v768)

Direct request. The tide widget (bottom right) gets a ▴ button in its
corner that shrinks it to a small "TIDE ▾" tab; tapping the tab expands
it again. The state is remembered across reloads
(`audiochart-tide-collapsed`).

## 2026-10-04 — Actions panel shrinkable on desktop too (v767)

The right-side tools panel (Start Tracking, Anchor Watch, ⊙, ↻) could
only collapse to its "ACTIONS ▾" tab on screens ≤900px; on desktop the
toggle was hidden and the body forced visible. Direct request: make it
shrinkable. The toggle now shows at every width (desktop still starts
expanded on first load; phones still start collapsed), and #right-rail
moved from top:70px to top:122px everywhere so the Objects panel no
longer covers it.

## 2026-10-04 — Card-stack toolbar for the top buttons (v766)

Direct request: overlap the top-of-screen buttons like cards so only each
one's symbol shows, raising the one under the cursor. Prototyped in
design/card-stack-toolbar.html; user picked "one stack, 41 pixels",
tightening to fit on phones, with Actions/Objects/Underway left separate.

New js/card_stack.js moves the real #status-tiles / #status-tiles-2
elements into one #card-stack (no copies, so existing listeners, .active
states and show/hide toggles keep working). Hover raises a card on
desktop; on touch, a plain tap is native and a finger slide raises the
card under it, lifting presses it. Phones (≤600px) start the toolbar right
after the compass (left:100px) to give the stack ~340px.

Bugs found and fixed while testing on the Pixel emulator: the slide's
click-swallow guard ate the press itself (now armed after pressing), and
layout ran while the toolbar was still hidden, reading zero sizes (now
skipped until visible, with a ResizeObserver to re-run it).

## 2026-10-04 — Shrink buttons made visible (v765)

v764's ▴ shrink button was a small, muted, borderless glyph that the user
couldn't find in the title bars. It's now a bordered blue chip
(`.nf-shrink-btn`) beside each window's ✕.

## 2026-10-04 — Shrink buttons on every floating window (v764)

Direct request: "put shrink buttons on all the ui windows, like the
Objects window already has." Routes, Tracks, Sample Routes, Waypoints,
Test Sets and About now have a ▴/▾ button beside their ✕
(`_makeCollapsible()` in app.js). Shrunk shows only the title bar
(`.panel-collapsed` hides every other child, and drops the `bottom` pin
most of these panels use for their height). Reopening a closed window
always starts expanded. Objects and Node Ops keep their existing
tap-the-title toggle.

## 2026-10-03 — Autoroute destination prompt readable again; dead onboarding overlay disabled (v763)

The bottom "Tap the map to set the destination… / Name / Cancel" banner
was nearly invisible (dark on dark) in a plain browser tab. Cause:
#welcome-overlay (first-run onboarding) was showing with z-index:100 —
below Leaflet's panes, so the map always painted over it (the onboarding
was never actually visible since it was added), but above the bottom
banners, which sat under its 92% navy fill. Shown whenever the browser had
no offline data or an undismissed install step — e.g. every fresh iPhone
Safari visit. Confirmed in the iOS 27 simulator via elementFromPoint.

Making it visible would have forced a new, untested first-run flow
(mandatory download, then install prompt) on everyone, so per user
decision `checkOnboarding()` now always hides it (`ONBOARDING_DISABLED`);
the old logic is kept below the early return.

## 2026-10-03 — Boat double-tap menu now works on iPhone (v762)

Double-tapping the boat icon never opened the Autoroute/Sketch/Drop Pin
menu in iOS Safari. Reproduced in the iOS 27 simulator: two taps arrive
as two touch pointerups plus a single click, with no dblclick. Leaflet's
own double-tap fallback skips them because iOS click events report
`pointerType: 'mouse'`. (A debug overlay with a document-level click
listener made it start working, which masked the bug during the first
test pass.)

`_wireBoatLongPress` now also detects the double-tap itself from touch
`pointerup`s on the marker element (within 400ms and 30px, ignoring drags).
The document-level outside-click handler ignores the trailing click for
500ms so it can't close the menu that click's tap just opened. Desktop
dblclick path unchanged.

## 2026-09-30 — Google Drive sync now covers Test Sets, not just Routes/Tracks (v761)

Test Sets (`test_sets_storage.js`) predated Drive sync and were never
folded in — only Routes/Tracks got backed up. Same shared-blob merge
approach as those, extended rather than duplicated.

sync_merge.js: `mergeCollections`/`contentEquals` take a `contentKey`
param (defaults to `points`) so the same id/updatedAt/tombstone/
conflict-copy logic works for Test Sets' `waypoints` field too, with no
behavior change for existing Routes/Tracks callers.

test_sets_storage.js: added `updatedAt` (set on save and on individual
waypoint delete) since `mergeCollections` needs it for last-write-wins;
a one-time migration backfills it from each set's existing `createdAt`
for sets saved before this version, so an old set doesn't win a tie
against a genuinely newer edit on another device just because this
device happened to sync first.

drive_sync.js: `testSets` added to the shared
`audiochart-routes-tracks.json` blob (filename kept as-is — a new field
in an existing blob is backward compatible, renaming would just be
churn for existing backups).

app.js: tombstone a Test Set's own id (type `testset`) both when its
last waypoint is deleted (which deletes the whole set) and when the set
itself is deleted directly, so sync doesn't resurrect it on another
device. Wired the Test Sets panel's own Sync button/status into the
same shared sync handler as the Routes/Tracks panels.

index.html: added the Sync button, Wi-Fi-sync checkbox, and status line
to the Test Sets panel.

## 2026-09-30 — AutoRoute offers to raise the time limit on a real timeout (v760)

Follow-up to v758's freeze fix: "if it times out, perhaps it could ask
the user if they want to raise the threshold." A straight-line fallback
caused by genuinely running out of search time looked identical to one
caused by a genuinely unroutable graph — same shape, same "add a
waypoint" advice — even though only the first case means trying again
with more time could actually help.

router.js: tag the fallback array itself (`_timedOut`, same pattern as
the existing per-node `marginal` flag) at every place a deadline check
is what caused a 2-point fallback — setup phase, the main A* loop, and
`_longRangeRoute`'s own checks, including checking a timed-out sub-leg
before re-wrapping it in an un-flagged fallback. A genuinely-failed
local-avoidance or exhausted-open-set case is never flagged, so this
never suggests raising the limit when that couldn't help.

app.js: `_showRouteFallbackWarning` takes an optional retry callback;
when the router flagged the fallback as timed-out, its popup adds a
"Try again with Ns limit" button (doubles the current
`nf-route-timeout-s`, capped at the setting's own 120s max) alongside
the existing waypoint advice — additive, not a replacement, since the
normal advice is still correct for the fallback's own cause even when
the timeout is also worth trying. Wired into `_triggerAutoRoute` (the
main "Route from/to here" / waypoint-popup AutoRoute path — the one
the original SP002/TS014 freeze report hit): retrying removes the
straight-line route this attempt already saved first (same pop+
tombstone the v759-removed "Delete last route" button used to do),
so it doesn't leave a duplicate behind, then re-plans the identical
start/end/name at the raised limit.

Verified: `node --check` on both files, full local suite (all 14
channel-routing cases still pass, 25/29/2 on the others), live in
browser — the ordinary (non-timeout) fallback path still renders
correctly with no console errors via the existing debug hook.

## 2026-09-30 — Route/Track removed from the map context menu (v759)

"in the snapshot get rid of Routes and Tracks from the menu" —
clarified via follow-up to mean the "✎ Route ›" and "▶ Track ›"
entries (actions for the tapped point: Draw Route, Sketch, Route
from/to here, Rename/Edit/Delete route, the whole "Along route"
simulated-track toolkit), not "Routes within ›"/"Tracks within ›"
(find nearby saved routes/tracks — kept).

Route's submenu had no other entry point, so it's fully removed (HTML
+ all its button listeners) — every action it held is either dropped
(Draw Route/Sketch/Delete last/Clear all/route visibility, all
context-menu-only) or already reachable elsewhere (Rename/Edit are
both on every route's row in the Routes panel; "Route from here" is
still on the boat icon's long-press → Autoroute).

Track's submenu is NOT context-menu-only — it's the same DOM node
`_openAnimSettings()`/the ⚙ Animation Settings button reposition and
reuse as a standalone floating panel, confirmed live before touching
any JS (an earlier same-day attempt deleted the whole submenu and was
caught + stashed before shipping, since that would have broken
Animation Settings too). Removed only the "▶ Track ›" toggle button;
the submenu div and all its content — object/distance filters, the
full simulated-track toolkit, saved configs — stay intact and fully
reachable via the gear icon, unchanged.

Verified live (local server, not yet the production build): context
menu now shows Objects/Routes/Tracks within, Set waypoint, Import, and
the flat point actions — no Route/Track entries; `#anim-settings-btn`
still opens and closes the same preserved panel correctly; no console
errors. `node --check` on both changed JS files, full local test
suite (test_query.js, test_parser.js, test_route_hazard_clearance.js —
router.js/test_channel_routing.js untouched this round) all pass.

## 2026-09-30 — AutoRoute setup no longer freezes the tab in hazard-dense water (v758)

"It won't let me do an autoroute to either marker in the snapshot" —
real production report, SP002/TS014 near Carvers Harbor/Vinalhaven.
Live investigation found AutoRoute WAS eventually succeeding (correct
fallback-warning UI appeared), but only after 45s+ with the entire tab
frozen unresponsive — 2.5x past the intended 18s deadline.

Root cause: `autoRouteProg`'s setup phase (building the visibility-
graph nodes from every land/hazard ring in the bbox) ran as one
unbroken synchronous block, checked against the deadline only ONCE,
after all of it had already finished — never yielding to the browser
in between. A hazard-dense bbox like this one (600-1700 hazards, per
earlier fallback-warning-accuracy work) can spend many real seconds in
that block alone. Added a throttled yield+deadline-recheck (every 25
rings, same pattern the main A* loop already uses) to both of setup's
unbounded ring loops, so the tab stays responsive during setup and an
overrun is caught mid-way instead of only after the fact.

This also answers a related question: can the same route succeed on a
laptop but fail on a tablet? Yes, and this bug made it worse — the
deadline is already wall-clock (`Date.now()`), not iteration-count, so
the CAP itself doesn't change with device speed, but slower hardware
does the same setup work more slowly in real time, so it could burn
through most or all of the budget just building the graph, before
search even starts. The unyielded block meant that overrun went
undetected until setup was already fully done; now it's caught early,
so a genuinely-too-slow device gets the existing honest straight-line
fallback + warning instead of a long freeze. Users on consistently
slower hardware can still raise the "Route planning time limit"
setting (`DEFAULT_DEADLINE_MS`'s existing escape hatch) if they want
more time before that fallback kicks in.

Verified: `node --check`, full local suite incl.
test_channel_routing.js (all 14 cases still pass, no new timing
regressions — the two pre-existing "slow" warnings are unrelated
known-marginal cases).

## 2026-09-30 — Thicker inbound arrows; "Type a command" narrowed too (v757)

**Thicker arrows**: "try making the blue inbound arrows twice as
thick." `font-weight` was already at its CSS maximum (900), so added
`-webkit-text-stroke` to genuinely add line weight beyond what a bold
font-weight alone can give a text glyph. Live-verified: visibly bolder.

**Command bar narrowing, part 2**: v756 only narrowed the "Command
reference" picker; the "Type a command…" input (`#text-input`) still
stretched full-width via `flex:1`, which wasn't what "make command
reference and type a command shrunken windows much narrower" asked
for. Gave it the same treatment — fixed width sized to its placeholder,
`align-self: flex-start` to escape the parent's flex-column stretch.
Verified live: both rows are now narrow, with the send button sitting
right next to the input instead of stretched to the far right.

## 2026-09-30 — Tap-tooltips, Node Ops trimmed, command-picker overlap fixed (v756)

Three direct requests in one pass:

**Tap-tooltips for the edit-mode toolbar.** "We need tooltips for all
the buttons in the snapshot" — the #edit-banner buttons (Show hazards/
Show info/Copy waypoints/Mail waypoints/Revert/Delete route/OK/Cancel)
already had real `title` text, but native browser tooltips only ever
appear on mouse HOVER, which doesn't exist on the user's own device (a
Galaxy tablet). Added a small reusable `_addTapTooltip` helper: shows
the button's title text in a floating bubble on `touchstart`, purely
additive (never intercepts the real click), auto-hides after ~1.8s.

**Trimmed the Node Ops panel.** Removed "Fix selected nodes,"
"Reroute," and "Simulate" per direct request. Removed the buttons and
their direct click listeners; left the small amount of now-dead
supporting state (`_fixNodesMode` and its resets) in place rather than
chase a full removal, since `_reRouteSegments`/`_enterSimTrackMode`
themselves are still real, live functions used elsewhere (the
overnight-leg auto-route flow, and the Tracks panel's own Simulate
button) — only these 3 specific entry points went away.

**Fixed the version badge overlapping the command reference picker.**
The Command reference `<select>` was full-width (matching the text
input below it), and narrowing it alone wasn't enough — measured live,
both it and `#map-version-label` start at the exact same bottom-left
corner with overlapping Y ranges, two independently-positioned
elements that happened to collide. Sized the picker to its own
placeholder text and gave it a left offset clearing the badge's real
~48px width. Verified live: zero overlap.

## 2026-09-30 — Fixed white-background Waypoints/Test Sets buttons (v755)

Direct follow-up: the two new top-row buttons from v754 rendered with
the browser's bare default white button style instead of matching
Routes/Tracks/Samples. Real cause: the dark brass-pill styling is a
shared rule scoped to a fixed list of button IDs, and the two new IDs
were never added to it. Added `#waypoints-panel-btn`/`#testsets-panel-btn`
to that shared rule (base style, hover, active-press, and the toggled
`.active` state), matching the other buttons exactly. Live-verified.

## 2026-09-30 — Waypoints and Test Sets promoted to top-row buttons (v754)

Direct request: "I want them to become buttons that are always
visible, in the rows of buttons at the top of the screen." Waypoints
and Test Sets were nested submenus inside the right-click/long-press
map context menu ("Waypoints ›", "Test Sets ›"). Both are now
standalone panels (`#waypoints-panel`, `#testsets-panel`) opened by
always-visible buttons next to Routes/Tracks/Samples, using the same
open/close/drag/swipe pattern as every other top-row panel.

"Set waypoint here" stays in the context menu as its own flat button —
it acts on the specific right-clicked point, which only exists in that
flow, unlike the rest of the old submenu (Show/Hide/Export/Delete
SP*/Save as Test Set), which moved to the new Waypoints panel. The
existing per-waypoint and per-Test-Set expandable rows (Delete, Set
position here, Show/Hide on map, Try all routes) are unchanged — their
click handlers were already bound directly to the moved elements, not
dependent on being inside the context menu, so no interaction logic
needed rewriting. Found and fixed one real bug during verification: the
map's right-click handler still force-hid these elements with an
inline style on every right-click, which would have out-ranked the new
panel's CSS and left both panels looking empty whenever opened after
any right-click.

## 2026-09-30 — Inbound/outbound direction, and the arrows, work bay-wide now (v753)

Direct follow-up: "every buoy seems to know what's inbound and
outbound, I would like to know too" and "I want this to be working all
over the entire map." Real cause, found by directly inspecting
Eggemoggin Reach's own data: NOAA often names each buoy for the specific
hazard it marks ("Pumpkin Island Ledge Buoy 27," "Thrumcap Ledge Buoy
28") rather than a shared channel name — but the real chart NUMBERS
still run as one continuous, alternating red/green sequence for the
whole passage (verified: Eggemoggin Reach runs 1→33 straight through,
mixing many different hazard names). Both `_chainAscendingBearing`
(feeds the popup's Navigation Rule text) and `_findInboundChainPairs`
(the on-map arrows) only matched buoys sharing an EXACT name prefix, so
they were blind to this real pattern.

Both now fall back to (or, for the arrows, are fully replaced by) the
same unified check: nearest OTHER lateral mark within 1.0nm whose
number is within 2 of this one's. Verified bay-wide before shipping:
of 402 real lateral marks, 295 have a nearest-neighbor number
difference of 2 or less (a real sequence signal), while 41 with a
bigger jump are genuinely unrelated nearby marks — correctly excluded
by the same threshold. On-map arrow coverage rose from 69 pairs across
31 named channels to 204 pairs covering 307 of 402 real lateral marks
(76%, up from a much narrower slice). Live-verified: Eggemoggin Reach,
previously nearly arrow-free, now shows arrows spread across its length
(12 in one representative view, up from 0-2).

## 2026-09-30 — Popup states the real inbound/outbound direction in words (v752)

Direct goal statement: "for each buoy that refers to inbound and
outbound, I know what direction they are referring to." Re-reading
`_lateralMarkGuidanceHtml`'s own output found the real gap: once a real
bearing was known, the code REPLACED the word "Inbound"/"Outbound"
entirely with just a small rotated arrow glyph — no text anywhere
saying which way it pointed, or even which line was inbound vs.
outbound. Fixed: both the word and the arrow now show together, plus
the real compass direction in plain text via `Query.compassDir` (the
same primitive already used for Location & Context/Charted Hazard) —
e.g. "Outbound (heading east): Leave to PORT." When no chain neighbor
exists (`_chainAscendingBearing` returns null), stays honest that
direction isn't available rather than guessing one. Live-verified on
Fox Island Thorofare Buoy 14, matching the real, independently-verified
convention from earlier this session (ascending numbers run west).

Also answered two direct follow-ups about the v751 "Inbound" arrows'
coverage ("I only see arrows in Fox Island Thorofare... how about
Eggemoggin Reach?") by checking live on production at several other
real locations — confirmed working correctly bay-wide (Rockland Harbor
Bypass Channel, Casco Passage, and 2 real pairs in the broader
Eggemoggin Reach area: The Triangles Buoy 23/25 and Buck's Harbor East
Channel Buoy 1/2) — the arrows only render at zoom ≥13, so a zoomed-out
view of the whole bay legitimately shows none.

## 2026-09-30 — Geometrically accurate "Inbound" arrows return (v751)

Direct follow-up to an analytical question: "how many labels would we
need to label all of Penobscot Bay with Inbound direction indicators?"
Computed 38 if one straight arrow covers each whole named channel, but
flagged that's inaccurate for a curving channel (verified earlier this
session that Fox Island Thorofare's real consecutive bearings shift
109°→257°→204°→235° along its length). Direct request: "let's go with
the geometrically accurate version instead" — confirmed this means
reintroducing on-map arrows (removed in v745) alongside, not instead
of, the tap-popup info card.

New design, genuinely different from the earlier v738-744 arrows: one
arrow per CONSECUTIVE same-chain buoy pair (e.g. Buoy 12→14), each
pointing that specific segment's own real bearing, rather than one
per buoy pointing at its nearest neighbor of any chain (the old,
removed design). Reuses `_chainAscendingBearing`'s own chain-grouping
and BOYLAT/BCNLAT filter, and the same 1.0nm real-spacing cap verified
against actual chart data in the earlier arrow work. Verified bay-wide
before building: 69 real consecutive pairs across 31 real named
channels (not ~400 for an all-buoys version). Same plain-glyph,
no-background visual language as the earlier v740 arrows and the same
zoom≥13 gate (real gate-tight pairs are only 40-170m apart — a few
screen pixels at low zoom). Live-verified: arrows correctly track the
real channel curve at Fox Island Thorofare, zoom-gate works, and all
existing popup content (hazard/location/status/nav-rule rows, Copy
location) still renders correctly alongside the arrows.

## 2026-09-29 — Fixed: navaids not actually showing by default (v750)

Direct report: "I had asked you to show navaids by default. That's not
working yet." v748 fixed pan/zoom triggering a redraw, but that only
helps once you MOVE the map — the real root cause was upstream: none of
the app's actual `Query.loadData()` completion points (the real
standalone-boot path, the first real GPS fix, both manual and
auto region-switch, and the region-download flow) ever called
`_refreshNavaidOverlay()` once chart data actually finished loading.
On a fresh load the map can already be sitting still with nothing else
pending to trigger a redraw, so navaids never appeared until a manual
pan/zoom or the Refresh button. Added the call at all five real
completion points (`_refreshNavaidOverlay()` itself already no-ops
safely if the map isn't up yet). Verified live: cleared all storage,
loaded fresh, touched nothing — navaids now render immediately once
data loads, no interaction required.

## 2026-09-29 — "Copy location" button on navaid popups (v749)

Direct request: a "Copy location" button on the navaid popup, alongside
the existing "Copy name." Copies decimal-degree coordinates
(`lat.toFixed(6), lon.toFixed(6)`) — the most portable format for
pasting into another maps app, a chartplotter's waypoint entry, or a
text message, distinct from the DM format (`formatPositionDisplay`)
already used elsewhere for on-screen reading. Same interaction pattern
as "Copy name" (click → "✓ Copied" flash → reverts after 1.2s). Live-
verified: click handler fires and updates the button label correctly.

## 2026-09-29 — Navaids now refresh automatically on pan/zoom (v748)

Direct report: "I find I have to bring up the panel, and hit Refresh,
to see the Navaids." Confirmed a real gap: `_refreshNavaidOverlay` was
only ever called on initial map load, an explicit Refresh tap, a
region switch, or toggling the Depths checkbox — never on plain
panning or zooming, unlike Soundings and several other viewport-scoped
overlays in this file which already bind to `moveend`/`zoomend`.
Panning to a new area showed nothing until manually hitting Refresh.
Added the same `_map.on('zoomend moveend', _refreshNavaidOverlay)`
binding soundings already had. Verified live: navaids now populate
automatically after both a plain pan and a zoom change, with no manual
Refresh needed.

## 2026-09-29 — Split Soundings out as its own toggle, off by default (v747)

Direct request: "make those little depth circles a different parameter,
that I can set. Have them be off, by default. Have all navaids be on,
by default, and make them a settable parameter." Two changes to the
Objects filter panel:

1. **Soundings** (the small per-point depth circles, `_refreshSoundingsLayer`)
   had no toggle of their own — they were tied to the same "Depths"
   checkbox as the mudflat overlay. Split into a new "Soundings"
   checkbox, off by default (dense sounding fields cluttered the chart
   when not specifically wanted). Depths keeps controlling mudflats;
   both still trigger a fresh tide-height fetch on enable, since both
   render tide-adjusted values.
2. **Buoys/Lights/Beacons** were 3 separate checkboxes, each already on
   by default — confirmed with the user this should become one combined
   "Navaids" checkbox ("make them a settable parameter," singular),
   still on by default.

## 2026-09-29 — Navaid popups: what each buoy is FOR (v746)

Direct follow-up to v745: "I still feel like I'm missing something,
what these buoys are FOR. Have we exhausted all information about
them?" Researched directly (real data, not assumption): `hazards.geojson`
(11,938 real charted features, already loaded) was never cross-referenced
against navaids at all — the single biggest real gap. Added two new
popup rows:

**Charted Hazard** — nearest real POINT hazard (underwater rock,
obstruction, wreck, submarine cable — deliberately excluding DEPARE
shallow-area polygons, matching `_refreshNavaidOverlay`'s own existing
convention, since `query.js`'s `nearestHazard` doesn't filter to Point
geometries and would break on them) within 0.5nm, verified against real
bay-wide distances (buoys typically sit 0.02–0.35nm from what they
mark). States type + charted depth, and the real name on the rare
(19 of 11,938 bay-wide) named hit — e.g. "Egg Rock Daybeacon 8A" now
correctly shows "Marks Egg Rock (underwater rock), less than a quarter
mile southwest." 403 of 504 real navaids (80%) get a match; the row is
omitted entirely, never forced, for the rest.

**Status** — extracted two more real, previously-unused S-57 attributes
(`STATUS`, `PERSTA`/`PEREND`) into the pipeline, decoded against the
real local GDAL S-57 attribute catalog rather than assumed from memory.
STATUS is populated on 78% of real navaid features bay-wide — far
denser than INFORM's 15% — but stays silent for the overwhelming
"permanent" default (531 of 749); surfaces only genuinely different
facts like "private" or "periodically/intermittent," plus a real
seasonal in-place date range when PERSTA/PEREND are set (e.g. "Union
River Channel Buoy 2: In place May 1 – Nov 1"). 49 navaids get a
notable status line, 26 get real seasonal dates.

Live-verified in-browser against three real cases: Fox Island Thorofare
Buoy 14 (unnamed nearby obstruction), Egg Rock Daybeacon 8A (named
hazard + official remark together), and Union River Channel Buoy 2
(seasonal + private). Caught and fixed a real display bug during that
verification: STATUS labels can themselves contain a literal "/" (e.g.
"periodically/intermittent" is ONE code's label, not two statuses) —
the original render logic mis-split it into "Periodically,
Intermittent"; fixed to treat the whole string as one phrase.

## 2026-09-29 — Navaid popups: full info card, on-map arrows removed (v745)

Direct request: "not working. Try a new approach. Forget the arrows.
Don't show them on the screen... when I click on it I want to see the
full information about how to pass it, and other incidental advice,"
with a reference mockup (Location & Context / Navigation Rule rows).
Removed the entire on-map channel-arrow feature (v738-744: icon
functions, CSS, the per-buoy/BOYSAW render blocks) and replaced it with
a richer tap popup.

**Caught and corrected a real error before shipping it**: the
reference mockup stated "leave to starboard when transiting eastward"
for Fox Island Thorofare Buoy 14. Checked the real numbered-buoy chain
directly (buoy 2 at the east end, buoy 27 at the west end — numbers
increase heading WEST) and cross-checked against an independent web
source describing the same channel's real buoyage convention — both
confirmed the opposite of the mockup: numbers ascend, and "red right
returning" applies, heading WEST, not east. Built the feature on the
verified direction, not the mockup's specific wording.

**"Are we sure we're getting the richest source of data?"** — checked.
Downloaded all 34 real NOAA ENC chart cells covering Penobscot Bay and
extracted S-57's own INFORM attribute — real official USCG/NOAA remarks
("East of shoal," "On spindle," "Seasonal aid: replaced by can when
endangered by ice") previously discarded by the extraction pipeline.
Populated on 83 of 504 real navaid features (~16%) in this region; added
as a new `inform` field (preprocess/s57_to_geojson.py), re-merged into
both navaid.geojson files, fingerprints regenerated. Cross-checked
against the official USCG Light List (Volume I, downloaded and text-
extracted) for the same buoys — confirmed identical remark text (e.g.
"East of shoal" on Fox Island Thorofare Buoy 10 in both sources) —
S-57 INFORM already carries the same core USCG data, so nothing richer
was being missed for ordinary buoys; the Light List's only notably
deeper content is fog-signal/sector detail on major lighted aids, out
of scope for this pass.

**New popup layout** (`_refreshNavaidOverlay` in app.js): Official
Chart Remark (verbatim INFORM text, visually marked as the one line NOT
computed by this app) → Location & Context (nearest 2 real named
places, each a real distance+compass-direction via the same primitives
already used by "Where am I") → Navigation Rule (existing port/
starboard box, now labeled and kept — still states both directions with
live-heading highlighting, never a single guessed side). Verified live
against the real local build for both an official-remark buoy (Fox
Island Thorofare Buoy 10) and a no-remark buoy (Buoy 14, matching the
mockup's own example — confirmed its real INFORM is genuinely empty in
both NOAA sources, not a pipeline gap).

## 2026-09-29 — Channel arrows: systematic coverage audit + colour fallback (v744)

Direct request, after v743 shipped: "did you systematically check every
buoy has 1 arrow, or 2 if you can pass on either side?" Answer at the
time was no — only spot-checked a couple of screenshots. Ran a real
audit against the full Penobscot Bay dataset (504 navaid features),
classifying every one into its expected arrow count and checking the
actual code's behavior against it:
- 417 catlam port/starboard/preferred-channel marks + 19 BOYSAW (436
  total) should each get exactly 1 or 2 arrows.
- 65 LIGHTS should get 0 (a light has no "side" — correct, unchanged).

Found one real gap: 3 of 420 real BOYLAT/BCNLAT features ("Turtle
Island Ledge Gong Buoy 2," two others) have real colour data (red or
green) but are missing `catlam` in the chart extraction, so they fell
through to 0 arrows despite genuinely being lateral marks. Fixed by
falling back to colour (red/green) when catlam is absent — the arrow
only needs "is this a lateral mark," not which specific side, so colour
alone is sufficient. Re-ran the audit against the fixed code: all 504
real features now land in their correct group with zero failures —
420 lateral marks each get exactly 1 real (non-null) neighbor bearing,
19 BOYSAW each get exactly 2, 65 LIGHTS get 0, summing exactly to 504.

## 2026-09-29 — Channel arrows: one per buoy, not per pair (v743)

Direct request: "start over with the arrows. No blue background. Just a
single blue arrow on the side of the buoy that is safe to pass on. For
every single buoy on Penobscot Bay." Dropped the whole pair/midpoint
design from v739-v742 (gate vs. sequential classification, mutual-
nearest-neighbor matching, two arrows drawn at a shared midpoint) in
favor of one plain arrow per BUOY, anchored at that buoy's own position,
offset a small fixed screen-pixel distance (not a shared point between
two buoys — avoids ever landing on a real marker regardless of how
close two marks are).

Direction: each lateral mark's arrow points toward its own nearest
OTHER lateral mark, searched across the full bay-wide dataset (not just
the current viewport) so even a buoy near the edge of view gets a real
answer — the real, physical side where the marked channel continues,
independent of which way the boat is heading (sidesteps the inbound/
outbound ambiguity the popup's own text already has to hedge on).
Extended eligibility to preferred-channel-port/starboard marks too (a
real, separate catlam value for channel-split junctions), not just
plain port/starboard-hand — checked bay-wide, 18 of 507 real marks are
this type. Verified live against the real local build (Chrome extension
reconnected this session): confirmed on-map arrows now spread broadly
across the whole visible bay, not one dense cluster, each landing
directly beside its own buoy rather than orphaned at a distant midpoint.
Still zoom-gated at 13+ (unchanged from v741 — real close-pair spacing
is 40-170m, a few screen pixels at low zoom).

## 2026-09-29 — Channel arrows: drop strict mutual-neighbor requirement (v742)

Direct follow-up, with a real screenshot: "Long Pond Shoal Buoy 8" near
Mount Desert Island had no arrow nearby despite a real neighbor
("Bowden Ledge Buoy 6") only 0.5nm away, well inside range. Root cause,
confirmed against real data: v741's pairing required MUTUAL nearest
neighbor (A's nearest is B, AND B's nearest is A) specifically to stop
one mark claiming multiple links. That's too strict outside a dense
two-buoy gate — Bowden Ledge Buoy 6's own nearest neighbor was a THIRD,
different buoy, so the real link to Long Pond Shoal Buoy 8 was rejected
even though it's a genuine nearby pair. Checked bay-wide: 110 of 417
lateral buoys (26%) were being dropped for exactly this reason — a real
neighbor existed in range, it just wasn't reciprocal.

Fix: each mark still links to only its own single nearest neighbor
(distance-classified into gate/sequential exactly as before), but pairs
no longer need to be symmetric, and duplicate unordered pairs are
deduped. Verified directly against `navaid.geojson`: bay-wide coverage
rose from 59% to 84% (349 of 417 buoys), Fox Island Thorofare's real
pairs went from 6 to 14 (correctly folding in nearby daybeacons marking
the same channel), and Rockland Harbor Bypass Channel's tight real gate
pairs stayed correctly classified as gates.

## 2026-09-29 — Channel arrows: real coverage fix + zoom gate (v741)

Direct follow-up, with a real bay-wide screenshot: "why aren't there
arrows all over Penobscot Bay?" then, pushing further, "yeah, but how
about coverage?" Two separate real problems, both confirmed against
actual chart data rather than assumed:

**Coverage gap.** v739's pairing only searched for the NEAREST OPPOSITE
COLOR buoy within gate range. That misses a second real pattern,
confirmed via Fox Island Thorofare's actual buoy list: long runs of the
SAME color in a row (10, 12, 14, 16, 18, 20, 24 — all starboard-hand),
spaced 0.2–0.5nm apart, tracing the channel's own curving centerline.
An opposite-color-only search finds nothing there even though the
channel is densely marked. Rewrote `_findChannelBuoyPairs` to pair every
lateral mark with its own nearest OTHER lateral mark of any color
(mutual nearest-neighbor, so no mark claims two links), classified by
distance alone into two arrow treatments: a close "gate" pair (≤0.15nm,
verified against Rockland Harbor Bypass Channel's real 9&10/7&8/3&2
spacing of 0.02–0.09nm) gets a perpendicular arrow — the boat passes
BETWEEN the two marks; a farther "sequential" link (up to 1.0nm, Fox
Island Thorofare's real spacing) gets an arrow ALONG the connecting
line — the line itself IS the channel's path there. Verified directly
against `navaid.geojson` with standalone scripts (browser extension was
disconnected this session): Fox Island Thorofare coverage went from
effectively 0% to 67% (12 of 18 real buoys), while Rockland's real gate
pairs still classify correctly as gates. Bay-wide: 246 of 417 lateral
buoys now paired (59%), 34 gate pairs and 89 sequential pairs.

**Low-zoom clutter.** A separate screenshot at zoom 10 showed a chaotic
arrow "starburst." Not a placement bug: real gate-pair spacing (40–170m)
compresses to a handful of screen pixels at that zoom, so dozens of
independently-correct arrows from a tight, curving channel read as
noise. Channel arrows now only render at zoom ≥13, where real pairs have
enough on-screen room to read individually; the per-arrow offset from
the pair's midpoint was also reduced (22px → 10px) to keep both arrows
visually close to their true pair at the zoom levels they do render at.

## 2026-09-29 — Simpler channel arrows, moved clear of buoy markers (v740)

Direct follow-up, with a real screenshot: v739's double-headed midpoint
arrow, sitting in a filled colored box exactly at a red/green pair's
midpoint, could land almost directly on top of one of the source buoys
when they were closely spaced — confirmed in the screenshot, the arrow
was visibly covering a green marker.

Two changes: (1) simplified to a single-headed arrow with no background
box — a plain glyph with a white outline for contrast, "less intrusive"
per direct request, replacing the filled square. (2) Now drawn as TWO
of these plain arrows per pair instead of one, offset ~22px from the
midpoint ALONG the channel axis (the one direction neither source buoy
sits on, regardless of how close together they are) rather than sitting
exactly between them — "a little ahead and behind," pointing away from
each other, still reading as "the channel runs both ways" without a
double-headed glyph. Verified with exact on-screen pixel distances (not
eyeballing): the old design put arrows at 0px from their source buoy;
the new one clears to 6–24px in the large majority of real cases.

## 2026-09-29 — Channel arrows: position-based pairing, not name-chains (v739)

Direct follow-up, with a real screenshot showing arrows dense around Fox
Islands Thorofare but essentially absent everywhere else in Penobscot
Bay: "why is this implemented for one small region?" Root cause,
confirmed by testing v738's `_chainAscendingBearing` live against real
buoys: it only finds a bearing when two buoys share a literal NAME
prefix (e.g. "Fox Islands Thorofare Buoy 1"/"...Buoy 3"). Checked real
buoys near Deer Island Thorofare/Merchant Row directly — each is named
for its OWN charted hazard ("West Mark Island Ledge Buoy 2", "Brown Cow
Ledge Whistle Buoy 2BC", "North Bay Ledge Buoy 2"...), never sharing a
channel-name prefix with its neighbors despite marking the same real
channel. Name-chain matching was structurally blind to most of the bay,
not a rendering bug.

Also a direct design request: "a blue double-sided arrow in between red
and green buoys would produce less clutter" than one arrow per buoy.

Replaced the per-buoy lateral arrow entirely with `_findChannelBuoyPairs`:
position-based, no name matching at all — for every red (starboard-hand)
and green (port-hand) mark that are each other's mutual nearest
opposite-color neighbor within real channel-width distance (0.5nm), draw
ONE shared blue arrow at their midpoint, oriented along the channel
(perpendicular to the line connecting them). Works identically whether
NOAA named the buoys with a shared channel prefix or not. BOYSAW
safe-water marks keep their existing two-arrow-per-mark treatment
(unrelated — no red/green pairing applies to them).

Live-verified: the previously-empty Deer Isle/Stonington/Merchant Row
area now shows 20 real channel arrows (zero before), and total coverage
across a wide Penobscot Bay view broadened substantially versus the
old name-chain approach.

## 2026-09-29 — On-map double-arrows show which side to pass a buoy (v738)

Direct follow-up: "when the buoys are displayed, put a double ended
arrow next to it" — instead of only telling the side in the popup
(v731-733), show it at a glance right on the chart, no tap needed.

A small green/red rounded square with a white "↕" glyph now renders next
to every lateral buoy/beacon with a computable chain bearing, offset to
the actual channel/pass-through side (not the buoy's own side — worked
through concretely with a real "red right returning" example before
writing the code: for a green/port-hand mark, the channel is on the
mark's own STARBOARD side relative to the inbound heading, i.e.
`ascendingBrg + 90°`; for red/starboard-hand, `ascendingBrg - 90°`),
rotated to point along the real channel axis (double-headed since that
axis serves both inbound and outbound travel). A BOYSAW safe-water mark
gets two arrows, one flanking each side, in blue — a real, different
fact ("pass on either side"), not a placeholder for missing data.

Silent (draws nothing) for any mark with no computable chain bearing —
same "no confident answer, no guess" rule as the rest of this feature.
Live-verified with exact pixel-position math (not just eyeballing a
screenshot, which was initially misleading) against two real marks:
Wheeler Bay Buoy 1 (port-hand) and Marshall Point Lighted Buoy MP
(BOYSAW) — both rendered at the precisely correct offset and rotation.

## 2026-09-29 — CI fix: guard a latent `navigator` reference (v737)

v736 shipped with CI red — missed before pushing. The new self-heal
migration's write-back caused `loadData()`'s IndexedDB cache to become
genuinely populated partway through `test_channel_routing.js`'s Node
test run (which reuses process state across many test cases), which
newly exercised an existing, previously-dormant branch —
`else if (idbH && !navigator.onLine)` — that references the browser-only
global `navigator`, undefined in Node: `ReferenceError: navigator is not
defined`. A real latent bug in already-shipped code, just never
triggered from a clean IDB before. Guarded with a `typeof navigator !==
'undefined'` check; no behavior change in any real browser, where
`navigator` always exists. Verified locally against the exact CI
commands (`test_channel_routing.js`, `test_route_hazard_clearance.js`,
`test_parser.js`, `test_query.js`, full syntax-check loop) before
shipping this time.

## 2026-09-29 — Defeat CDN-level staleness + self-heal already-stuck devices (v736)

v735 fixed the service worker's own cache race, but `curl -I` against the
real live production URL turned up one more layer: GitHub Pages' own CDN
(Fastly) serves `data-version.json` (and every other static file) with
`Cache-Control: max-age=600` — a 10-minute edge cache that sits in FRONT
of the origin, which no repo-level config can change on GitHub Pages.
`cache: 'no-store'` on a fetch only ever controlled the browser's own
behavior; it can't reach a CDN edge node at all.

Fixed properly this time: every `data-version.json` fetch now appends a
`?v=<timestamp>` cache-busting query string, making each request a URL
the CDN has never cached — sidesteps the 10-minute TTL entirely,
regardless of its value, with no GitHub Pages configuration needed.

Also added a one-time self-heal (same pattern as the existing v636
hazards-dedup migration) for a device that's ALREADY stuck: if a stored
version hash was ever recorded while the freshness check itself was
being served stale (either bug above), that device has no way to notice
on its own — matching wrongly is exactly this failure's symptom, not an
error. Two independent migration flags (one for hazards/places/navaids,
one for land/channel-graph/soundings/curated-routes — genuinely separate
IndexedDB cache families) each force exactly one real re-fetch per
region per browser, then never run again. This is the actual fix for
the specific device that kept reporting empty buoy popups even after
v734/v735 shipped real, verified-correct fixes.

## 2026-09-29 — Fix a real stale-freshness-check race in the service worker (v735)

v734 fixed the actual missing data, but a real user's device still showed
the old, empty buoy popup afterward — even after a confirmed hard
reload, on a *different* buoy this time, whose data was independently
confirmed correct in both shipped files. That ruled out both "missing
data" and "ordinary browser cache" as the cause, pointing at the one
remaining layer: the service worker's own Cache Storage.

Root cause, found by reading `sw.js`: `data-version.json` — the
fingerprint `query.js` compares against its own IndexedDB copy to decide
whether to trust it or re-fetch real chart data — was being served
through the generic `networkFirst()` strategy, which races a real
network fetch against a 2.5s timeout and returns the OLD cached response
if the network is merely *slow* (not failed). On a real boat's weak
signal — exactly the condition that race exists to tolerate — this can
lose the race and silently return a stale hash that still matches the
also-stale IndexedDB copy, permanently hiding a real data update. An
earlier fix (`cache: 'no-store'` on the fetch inside `_fetchRegionGeometry`/
`loadData()`) only addressed the browser's own HTTP disk cache
underneath that call — it couldn't reach the service worker's separate
Cache Storage layer sitting in front of it.

Fixed by routing any `data-version.json` request straight to the network
— no Cache Storage read or write for this one file at all. A failure
there was already handled safely by the caller (falls through to not
trusting IndexedDB, or to the explicit offline fallback) — it just needs
to be a real failure, never a wrong-but-successful stale answer.

## 2026-09-29 — Buoy pass-side data now on bundled-default too (v734)

Real bug report with a screenshot: a buoy popup showed only its colour
("Red"), no shape, no pass-side box or arrows at all — v731/v732/v733's
work never reached it. Root cause, confirmed by inspecting both files
directly: the reported buoy loads from `www/data/navaid.geojson` (the
bundled-default dataset, used whenever the "penobscot-bay" *named*
region isn't the active one) — only the named region's own
`www/data/regions/penobscot-bay/navaid.geojson` was reprocessed in
v731/v732. Not a caching bug — a hard reload correctly could not have
fixed it, since the bundled data genuinely never had the fields.

Applied the identical, already-proven recipe (re-download the same 32
real NOAA chart cells, re-extract via `extract_navaids()`, merge
`catlam`+`shape` in by `(chart, name)`, regenerate the fingerprint) to
`www/data/navaid.geojson`. 483/497 features matched, 415 got `catlam`,
434 got `shape`; the specific reported buoy ("Fox Island Thorofare Buoy
2A") verified directly: `catlam: starboard-hand, shape: nun`. No code
changes — `_lateralMarkGuidanceHtml`/`_navaidIdentityHtml` already read
whichever dataset is active, so once the data carries the fields the
existing v731–v733 UI just works, same as it already does for the named
penobscot-bay region.

## 2026-09-29 — Replace "Inbound/Outbound" text with directional arrows (v733)

Direct follow-up: the words "Inbound"/"Outbound" in v731/v732's pass-side
box read as confusing on their own. Replaced with a small arrow rotated
to the real compass bearing each line's rule applies to — the popup now
reads "↖ Leave to PORT" / "↘ Leave to STARBOARD" (arrows rotated to
actual heading, not generic glyphs), so which way is which is answered
by a picture, not a word.

The real bearing comes from the same chain-neighbor mechanism v732's
live-heading guess already used (`_chainAscendingBearing`, now factored
out on its own) — finds another real charted buoy in the same numbered
chain nearby and takes the bearing toward the higher number. Falls back
to the original "Inbound:"/"Outbound:" wording only when no chain
neighbor is found (no real bearing to point an arrow at). The live-
heading best-guess highlighting from v732 is unchanged, just now
attached to arrow-based lines instead of word-based ones.

Live-verified against the real Wheeler Bay Buoy 1/3 pair: correct
arrow directions with no GPS heading set, and correct highlighting
retained once a heading was set.

## 2026-09-29 — Richer navaid popup + live heading-based side guess (v732)

Two direct follow-ups to v731, both Penobscot Bay only:

**Complete navaid identity card.** The buoy/beacon popup previously
showed only the name and the v731 pass-side box; shape, colour, and
light characteristic were only ever visible in the marker's separate
hover tooltip. Added `shape` extraction (BOYSHP/BCNSHP — a real S-57
attribute, same family as CATLAM, verified against a live NOAA chart
cell before use: `nun`/`can`/`spherical`/`pillar`/`spar`/`barrel`/
`super-buoy`/`ice buoy` for buoys, `stake-pole`/`withy`/`tower`/`lattice
beacon`/`pile beacon`/`cairn`/`buoyant beacon` for beacons) and merged
it into penobscot-bay's `navaid.geojson` (436/487 matched features now
carry it). The popup now shows a plain "Green can" / "Red/white pillar,
Fl(1) R 4s" identity line. BOYSAW (safe-water/mid-channel marks) get
their own honest note — "Safe water — pass on either side" — instead of
silently having no side guidance at all.

**Live heading-based best guess.** Direct follow-up: "the system could
compute what side of a marker I should leave it." Implemented
conservatively — a WRONG confident answer here is dangerous, not just
unhelpful, so this only ever ADDS emphasis on top of the existing
both-directions text, never replaces or hides either side. Real buoy
numbers ascend inbound by chart convention; find another real charted
buoy in the same numbered chain nearby (e.g. "Wheeler Bay Buoy 1" /
"...Buoy 3"), which gives the local ascending/inbound bearing at that
exact spot, then compare the boat's live GPS heading against it. Stays
silent (shows nothing extra) whenever there's no heading, no chain
neighbor within 3nm, or the heading is within ~20° of perpendicular to
the chain — never forces a guess. Live-verified with a virtual GPS
heading against a real buoy pair (Wheeler Bay Buoy 1/3): correct
"Inbound" and "Outbound" highlighting in both directions, and correctly
silent when heading was set perpendicular to the chain.

## 2026-09-29 — Buoy pass-side guidance ("leave to port/starboard") (v731)

Direct request: tapping a buoy should tell you something meaningful for
underway use, not just its name. Added which side of a channel each
lateral buoy/beacon denotes, right in its popup.

Verified the source data first rather than assuming: downloaded a real
NOAA ENC chart cell (US4ME20M) and inspected it directly with `ogrinfo`
— confirmed CATLAM (category of lateral mark) is a real, fully-populated
S-57 attribute on every BOYLAT/BCNLAT feature (port-hand, starboard-hand,
preferred-channel-to-port/-starboard), cross-checked against real buoy
names/numbers (odd = port-hand/green, even = starboard-hand/red).

- `preprocess/s57_to_geojson.py`'s `extract_navaids()` now extracts CATLAM
  (BOYLAT/BCNLAT only) via a new `CATLAM_LABEL` map in `s57_codes.py`.
- Penobscot Bay's `navaid.geojson` re-processed from freshly downloaded
  chart cells and merged in (name+chart matching, not coordinates — a few
  charts had been reissued with slightly corrected buoy positions since
  the region was first built); 417 of 420 real lateral marks now carry
  `catlam` (the remaining 3 are marks since replaced/renumbered in the
  current chart edition — correctly left unset, not guessed). Casco
  Bay/Piscataqua/bundled-default are a separate follow-up.
- New popup line, deliberately the most visually prominent element in the
  popup (colored: green for port-hand, red for starboard-hand, amber for
  a preferred-channel junction mark): e.g. "Inbound: leave to PORT ·
  Outbound: leave to STARBOARD." States both directions explicitly rather
  than a single "leave to port," since CATLAM alone doesn't say which way
  you're heading — only the US "red right returning" convention
  (buoy numbers ascend inbound) resolves that.
- Live-verified against two real charted buoys (Ensign Island Lighted
  Bell Buoy 1 = port-hand, Ensign Island Buoy 14 = starboard-hand):
  correct color and wording in both cases.

## 2026-09-28 — Depth soundings show at any zoom (v730)

Direct report: the Depths overlay's numeric sounding dots (colored by
comfort margin, depth on tap) had a hard `zoom < 14` cutoff that hid every
one of them below that level — with the checkbox itself always on, this
made the feature look broken ("I don't see them") for anyone not zoomed
in tight. Removed the cutoff entirely, per direct follow-up ("turning
them all on, at will"): real soundings in view now always render,
regardless of zoom.

To avoid reintroducing a real, previously-hit class of bug in this app
(a dense, unthinned marker set hanging the browser — see the hazard-
clustering O(n²)/DOM-count fixes), a `MAX_SOUNDING_MARKERS` = 5000
density cap (even stride-sampling) still applies, but only as a
worst-case safety net — real per-region sounding counts (already
pre-thinned to ≤30m spacing at build time) stay well under it even
across a whole bay at low zoom. Live-verified: ~1000s of real charted
soundings render smoothly at zoom 10 across all of Penobscot Bay.

## 2026-09-28 — Drop the nearby-hazard-proximity speech (v729)

Direct request: "Stop saying 'Warning route ... has ... hazards nearby'.
I don't want to hear it" — continuing the same v727/v728 narrowing.
`_checkRouteHazards`'s "Warning: X has N hazards nearby, including..."
TTS + status line fired for a charted hazard merely near the route (a
proximity warning), not one the route actually crosses. Per the same
"only tell me when I go right over a rock or over land" rule stated for
v728, this now stays fully silent too — the red segment highlight and
skull/triangle map markers remain as the persistent visual signal, fixed
via Node Ops' "Fix selected nodes" as before.

## 2026-09-28 — Drop the tight-clearance popup+speech (v728)

Direct report, with a screenshot from repeated AutoRoute testing: the
"N leg(s) pass tighter than our normal comfort margin..." popup (plus its
TTS) fired for every tight-but-successfully-routed leg — no different in
weight from the genuinely unresolved land/hazard-crossing warning, even
though a real route WAS found in this case, just closer to shore than the
normal comfort standoff. During batch/repeated testing this meant a modal
popup on nearly every leg — "too much" per direct report.

`_showRouteFallbackWarning` now stays fully silent (no popup, no
setStatus, no TTS) for the tight-clearance-only case — the ⚠ marker (with
its hover tooltip) still appears on the map at the exact spot, same as
before, just passively rather than interrupting. The popup+speech is now
reserved for the one case that still needs action: an actual unresolved
land or charted-hazard crossing.

## 2026-09-28 — Minimal AutoRoute narration (v727)

Direct request: AutoRoute plotting/completion was "too talkative." Removed
all TTS speech and status-bar text for routine outcomes — successful plan
completion ("X planned — N nm") and the shallow-water marker-relocation
note ("Destination was in water too shallow... moved X nm") — from
`_onDrawConfirm`, `_triggerAutoRoute`, and `_promptNextLegAutoRoute`
("Next leg routed"). The marker-relocation info stays available passively
(the existing orange snap marker + its hover tooltip on the map), just
never proactively announced.

The one thing still spoken/shown is `_showRouteFallbackWarning` — a
genuine danger (couldn't avoid land/hazard, or a too-tight passage) —
left untouched, per the same request ("only in the most dangerous
extreme circumstances").

## 2026-09-28 — "Try all routes" for Test Sets (v726)

Added a "Try all routes" action to each Test Set's context-menu actions
row (alongside Show/Hide and Delete). For a Test Set with N markers, it
runs N independent AutoRoute calls — boat's current GPS position to each
marker in turn, not chained marker-to-marker — drawing each leg's path
on the map as it completes (green = real route found, red = router
fell back to a straight line) and finishing with a status-bar summary
of how many legs failed. Silent — no TTS narration, just the visual
banner/status text, since this is a rapid-fire batch test the user is
already watching on screen. Cancellable mid-run via a banner button; a
leg already computing when Cancel is clicked still finishes, gets drawn,
and is counted in the summary — only the *next* leg is skipped. A
1-marker Test Set is a valid target (there's no chaining requirement).

Design went through several corrections from the initial draft: chained
routing between consecutive markers was replaced with boat-to-each-marker
independently; TTS narration was removed entirely; and a self-found bug
during verification — cancelling while a leg was in-flight discarded
that leg's already-completed result instead of recording it — was fixed
by removing a redundant post-await cancellation check (only the
loop-top check, which gates starting a *new* leg, enforces Cancel now).

## 2026-09-28 — Self-heal stale pre-v719 Test Set waypoint names (v725)

Real user report, diagnosed from a screenshot: markers labeled "SP003",
"SP005", "SP007" were showing on the map with the exact same purple
Test Set marker icon as a correctly-named "TS007" — and "Save SP*
waypoints as Test Set" reported "No SP* waypoints to save," even though
SP-labeled markers were clearly visible.

Root cause: v719 added TS00N renaming for waypoints saved into a NEW
Test Set, but never migrated waypoints already sitting inside Test Sets
saved before that fix shipped — v718's original save logic copied the
source waypoint's name as-is, with no renaming at all. Those older Test
Set entries kept their original "SP00N" names forever, rendered with
the Test Set marker icon (matching the screenshot exactly) but never
picked up by "Save SP* waypoints as Test Set" — that command only ever
looks at the *separate*, regular waypoint list, and these names were
already living inside a Test Set, just under a stale name.

Fixed with a one-time, idempotent self-heal in
`test_sets_storage.js`: on load, scans every stored Test Set for any
waypoint name that doesn't match `TS\d+`, renames it to the next
available sequential TS00N label (continuing the existing global
counter, so it can't collide with an already-correct TS00N elsewhere),
and preserves the original name as `origName` if not already set. Runs
automatically, no user action needed — matches this project's existing
"self-heal on load" pattern (e.g. the hazards-cache dedup migration).

Verified live in a browser: seeded a legacy-shaped Test Set (SP003/
SP005/SP007, no renaming, matching the reported screenshot) alongside
an already-correctly-named TS007 in a different set — after reload,
the stale entries became TS008/TS009/TS010 (continuing past the
existing TS007, no collision), `origName` preserved, and the
already-correct TS007 left untouched. Confirmed idempotent: a second
reload made no further changes. No console errors.

## 2026-09-28 — Test Set marker delete option; saving now converts SP* waypoints instead of duplicating them (v724)

Two direct follow-ups to the Test Sets feature (v718-v719).

**1. Delete option on individual TS markers.** Each marker's popup
("Set position here" / "AutoRoute from boat position") had no way to
remove just that one point — only the whole Test Set, from the Test
Sets submenu. Added a "Delete" button (confirms first); deleting the
last waypoint in a set removes the now-empty set entirely, matching the
same cleanup the "Delete Test Set" action already does. Also fixed a
real styling gap while in this popup: the existing buttons
(`ts-popup-pos`/`ts-popup-autoroute`) were never actually added to the
app's shared popup-button CSS rule back in v718, so they rendered as
plain unstyled `<button>` elements — folded them (and the new delete
button, with the same red-danger treatment as every other delete
button in the app) into that shared rule.

**2. "Save as Test Set" now converts, not duplicates.** Direct request,
after "not all SP markers are renamed as TS right now" turned out to
mean the source SP* waypoints were expected to disappear from the
regular waypoint list once saved into a set, not sit around unchanged
as a leftover duplicate alongside the new TS-named copy. The save
handler now removes the source SP* waypoints (from both localStorage
and the live `Query` waypoint index) immediately after building the
Test Set, mirroring the existing "Delete all SP* waypoints" bulk-delete
logic. Status message updated to say "Converted," not "Saved," to
match. `TestSetsStorage`'s own internal snapshot/copy design (v718) is
unchanged — this only changes what app.js's save handler does with the
source waypoints afterward.

Verified live in a browser: saving converts SP001/SP002 into
TS001/TS002 and removes them from the regular waypoint list (a
non-SP-prefixed waypoint in the same list correctly survives
untouched); the new popup buttons render properly styled; deleting one
marker from a two-marker set leaves the other intact; deleting the
last marker in a set removes the set entirely, including from the
visible-sets tracking. No console errors. `test_query.js` (25/25)
passes — no query.js/router.js changes this release.

## 2026-09-28 — Settable comfort margin, and live hazard re-checking while underway (v723)

Two direct follow-up requests from v722's clearance-margin fix.

**1. Settable clearance margin.** The "comfortable clearance" margin
(v722: draft + 3ft) is now a real setting — "Comfortable clearance
margin" in the Objects panel, next to Boat draft — instead of a fixed
value baked into the code. Wired through all three places it's used
(the shallow-area warning triangle, the depth-heat overlay, and the
nudge-offshore feature's target depth), defaulting to 3ft for anyone
who hasn't touched it. `Query.findComfortableNudgePoint` now takes the
margin as an optional parameter instead of always reaching for its own
internal constant.

**2. Live hazard re-checking while following a route, plus a real bug
this surfaced.** Direct question: "while underway, it should pop up
warning triangles ad hoc if the tides dictate. Or are you already using
mean low water as the baseline?" Confirmed MLLW is already the datum
everywhere (soundings, the live NOAA tide fetch, the depth-heat
overlay). But investigating the "ad hoc" half surfaced a real, separate
bug: `_effectiveTideHeight()` was a one-time snapshot fetched at load
time or whenever the Depths checkbox got toggled — frozen from then on,
not actually live, even though the app already fetches and caches a
full tide-extremes curve every 60 seconds for the tide-preview slider.
Every hazard check silently used a tide reading that could be hours
stale by the time a boat following a route actually reached a spot.

Fixed `_effectiveTideHeight()` to interpolate live from that
already-cached curve for the real current time (same math the
tide-offset slider already used, just pointed at "now" instead of a
simulated offset) instead of the frozen snapshot. Added a genuinely new
feature on top: while a route is being followed (real GPS or a Virtual
Journey rehearsal), a periodic check (chained onto the same 60s
interval) re-examines just the REMAINING portion of the route ahead of
the boat's current position against the now-live tide, and announces +
marks on the map any hazard that's newly crossed the comfort threshold
since the last check — not the whole route (which would keep
re-flagging water already safely behind the boat), and not hazards
already known about (a state-diffed set, so nothing re-announces every
60 seconds just because it's still there).

Verified live in a browser: the settable margin persists and updates
suppression behavior correctly; `_effectiveTideHeight()` now visibly
changes value between two calls seconds apart (previously would have
returned bit-for-bit the same frozen number); the live re-check
correctly stays silent on a repeat call with nothing new, and correctly
announces + draws a marker for a genuinely new hazard on the first
real check. No console errors. Full `test_channel_routing.js` and
`test_query.js` (25/25) pass — this release touches only warning
display and a new opt-in-by-following periodic check, not AutoRoute's
own routing/avoidance logic.

## 2026-09-28 — Lower the "comfortable clearance" margin from draft+6ft to draft+3ft (v722)

Real user report: at their actual 3.5ft draft, AutoRoute flagged two
shallow-area warning triangles where the real charted soundings showed
8.2ft and 8.9ft of water — genuinely charted depths, correctly read,
but not what the user considered worth a caution given their draft.
Investigated the exact suppression math live: the shared "comfortable"
margin (`COMFORTABLE_CLEARANCE_M`, draft + 6ft) required 9.5ft of real
depth to suppress a warning at a 3.5ft draft; both real soundings fell
just short of it.

Changed the shared constant from 6ft to 3ft, applied consistently
everywhere it's used (per direct confirmation — "I agree it should be
everywhere," matching the constant's own existing design intent:
"comfortable means the same thing everywhere in this app"): the
shallow-area warning triangle's suppression threshold, the "nudge
offshore" feature's target depth, and the depth-heat overlay's
yellow/red shading. Also confirmed the app already uses MLLW (Mean
Lower Low Water) consistently as the depth datum throughout — real
soundings, the depth-heat overlay, and the live NOAA tide fetch all
reference it explicitly.

Known, accepted side effect: 3ft is now numerically equal to the
existing hard `KEEL_CLEARANCE_MARGIN_M` floor, so the depth-heat
overlay's yellow "caution" band has collapsed to zero width (only
red/no-color show) until this margin becomes user-configurable (raised
as a follow-up idea, not yet built). Kept `COMFORTABLE_CLEARANCE_M` as
its own named constant rather than merging it into
`KEEL_CLEARANCE_MARGIN_M`, specifically so a future settable-in-the-UI
value only has one place to change.

Verified live against the exact reported case: both previously-flagged
spots (8.2ft, 8.9ft) now correctly suppress at a 3.5ft draft. This is a
warning-display change only — router.js's actual hazard-avoidance
logic (`segBlocked`/`_soundingsClearCrossing`) already used the hard
3ft `KEEL_CLEARANCE_MARGIN_M` floor and is unaffected. Full
`test_channel_routing.js` and `test_query.js` (25/25) pass with no
routing changes, as expected for a display-only fix.

## 2026-09-28 — Fix a real gap letting a route pass within 1.5m of a charted rock (v721)

Real user report, with a saved route: "This was not a wise course. I
think you should have gone further offshore." Investigated with real
chart data, not assumed: the route's worst clearance from a charted
underwater rock was **0.0008nm — about 1.5 meters** — confirmed against
the actual hazard data, not just visually.

Root cause, confirmed live: `router.js`'s `segBlocked` builds a small
no-go circle (`HAZARD_SAFETY_NM = 0.05nm`) around each charted point
hazard (underwater rock/obstruction/wreck) and checks candidate route
edges against it — but only for hazards inside *that query's own*
padded bounding box (`start`/`end` ± `PAD_NM = 2.0nm`). That's fine for
steering candidate *node generation* away from a hazard, but a genuine
blind spot for *edge checking*: this route's real, necessary detour
around Fox Islands Thorofare/Perry Creek bulges further than `PAD_NM`
past the direct start-end line, so a real charted rock sitting ~0.6nm
past the query bbox's own edge never got a no-go circle built for it at
all — `segBlocked` had literally never heard of it. The route "succeeded"
with no warning, which is worse than failing loudly: exactly the
"never silently unsafe" bar this project holds AutoRoute to.

This is the same class of gap `Query.landBlocks` doesn't have — land
crossing is checked via a global, bbox-independent spatial index, always
correct regardless of which query built it. Point hazards had no
equivalent. Fixed by adding `Query.hazardPointBlocks` — a new, always-on,
grid-indexed (not a per-query bbox scan) check covering every charted
point hazard in the loaded region, wired into `segBlocked` right
alongside the existing `Query.landBlocks` call. The existing per-query
hazard-circle mechanism is untouched (still used for node generation);
this adds the same always-correct guarantee to edge checking that land
already had.

Verified live: the fixed route's worst standoff from the same charted
rock improved from ~1.5m to ~51m — the router now finds a real
alternative that goes further offshore, exactly as reported. Full
`test_channel_routing.js` and `test_query.js` (25/25) pass, including a
new permanent regression case `[21]` for this exact route. No
meaningful performance change (the new check is grid-indexed, same cost
class as the existing `landBlocks` call it sits beside).

## 2026-09-28 — TTS: spell out "nautical miles" instead of "nm" in spoken distances (v720)

Real user report: the app's spoken (TTS) announcements read a distance
like "0.30nm" as "0.30 nanometers" — a bare "nm" is ambiguous to a
browser's speech synthesis engine, which defaults to the SI unit
(nanometers) rather than nautical miles.

Found and fixed the specific reported case (the "moved X nm to reach
it" announcement spoken after AutoRoute snaps a too-shallow start/end
point to navigable water — both call sites, `_onDrawConfirm` and
`_triggerAutoRoute`), then audited every other `TTS.sayImmediate`/
`TTS.say` call site in `app.js` for the same abbreviated-"nm"-in-spoken-
text pattern and found three more real instances: the route-
saved/updated confirmation (two call sites) and the named-destination
water-snap announcement. All four now follow the pattern already
correctly used elsewhere in the file (e.g. the AutoRoute planned-route
summary): the visual status-bar text keeps the "nm" abbreviation, the
TTS-spoken text spells out "nautical miles" in full.

No other call sites matched the pattern — remaining "nm"-containing
strings in `app.js` are all visual-only (map tooltips, popup HTML,
`.textContent` readouts), never passed to TTS.

## 2026-09-28 — Test Set markers get their own TS001-style labels (v719)

Follow-up to v718, per direct request: "the test set markers need to be
labelled like TS001, etc." v718 kept each marker's original SP*/wp* name
(e.g. "SP001") when snapshotted into a Test Set — confusing once several
sets are saved, since a marker's on-screen label had nothing to do with
which Test Set it belonged to.

Every waypoint saved into a Test Set now gets its own sequential
`TS00N` label instead, numbered GLOBALLY across every Test Set ever
saved (not restarting per set) — so two different sets shown on the map
at the same time can never collide on the same label. The original
SP*/wp* name is kept as `origName` and shown in the marker's popup
("Test Set: Archipelago test points (from SP001)") so the point it came
from is still traceable. The Test Set's own free-text NAME (e.g.
"Archipelago test points") is a separate concept from these per-marker
labels — its own default-name suggestion changed from "TS001" (which
collided with the new marker-numbering scheme) to "Test Set N".

Verified in a real browser: saved a Test Set, confirmed its markers now
tooltip as "TS001"/"TS002" and their popup correctly cites the original
SP001/SP002 they came from. No console errors. `test_query.js` (25/25)
unaffected (no query.js/router.js changes this release).

## 2026-09-28 — Test Sets: save SP* waypoints as a permanent, named snapshot for repeatable testing (v718)

Per direct request, after this session's repeated reliance on saved SP*
(search-dropped pin) waypoints for testing routing fixes: "save them all
as TS markers and have a way of bringing them to the screen for
testing."

Adds a Test Set — a permanent, named SNAPSHOT of the current SP*
waypoints (coordinates and names copied by value, not a live reference)
that survives even after those SP* waypoints are later renamed, moved,
or bulk-deleted via the existing "Delete all SP* waypoints" action. New
`www/js/test_sets_storage.js` (pure localStorage read/write helpers,
same split as the existing `waypoints_storage.js`) plus a new "🧪 Test
Sets ›" entry in the map's right-click context menu, alongside the
existing "Waypoints ›" menu (which gained a new "Save SP* waypoints as
Test Set" action, prompting for a name).

A visible Test Set renders its own small, distinct, non-draggable marker
per waypoint (own icon, own map layer, independent of the regular
draggable waypoint layer — a Test Set is a frozen reference point, not a
live editable waypoint). Its popup keeps just the two actions this
session's own testing actually used repeatedly: "Set position here"
(jump the boat's test GPS position straight to it) and "AutoRoute from
boat position" — both mirroring existing, already-tested code paths
exactly. The Test Sets submenu lists every saved set with a live marker
count and an eye-icon visibility indicator; each set expands to
Show/Hide-on-map and Delete actions, the same expand/collapse pattern
the Waypoints submenu already uses for individual waypoints.

Verified end-to-end in a real browser (not just unit-level): saved a
real two-point Test Set, confirmed its markers render with the correct
name/coordinates/Test-Set-name in their popup, confirmed "Set position
here" actually moves the boat's test GPS position and reloads chart
data for that spot, confirmed Hide/Show correctly toggles marker
visibility and persists across a reload, and confirmed Delete removes
the set from storage and its markers from the map. No console errors
throughout. `test_query.js` (25/25) unaffected (no query.js/router.js
changes this release).

## 2026-09-28 — Fix a fragile long-range transit bracket that failed 0.11nm from a passing route (v717)

Real user report: AutoRoute from Rockland to the WoodenBoat School
Moorings vicinity in Brooklin failed completely (full A* graph
exhaustion, not a timeout) — reachable with "no path found — returning
straight line," a straight line across real charted land. Striking
detail: this destination is just 0.11nm from case 17's own destination
(WoodenBoat School/Center Harbor), which has passed in the regression
suite since the same-day archipelago work earlier today. Confirmed live
on BOTH bundled-default and the penobscot-bay region — not a region-
data gap, and not something the precomputed water mesh from earlier
today's work could fix (confirmed by direct connectivity checks against
the mesh; also confirmed the failure reproduces identically with no
water mesh loaded at all on bundled-default).

Root cause, isolated by capturing the router's own internal bracket
boundaries for both destinations side by side: `_transitLeg` (router.js)
coarse-marches the direct line from departure to arrival to find where
a blockage starts and ends, then brackets the WHOLE detected span in
one local search. For the passing destination, that march happened to
detect a shorter blocked stretch, splitting the passage naturally into
two easy local searches. For the failing destination — same real water,
same real islands, a destination shifted by about a boat's length —
the march detected one long continuous ~19nm blocked stretch instead,
handed as a single much harder bracket to the local search, which
genuinely exhausted its candidate graph trying to solve it in one shot.

Fixed by retrying a failed full-span bracket with a much smaller one —
just past where the blockage starts, not its whole detected span —
before giving up on the whole transit leg. If the smaller bracket
succeeds, `_transitLeg`'s own hop loop naturally continues on to bracket
and solve the remaining stretch as a further hop, the same way the
already-passing destination did on its own. This directly targets the
sensitivity itself (any bracket that's too hard to solve in one shot can
now split into an easier first bite) rather than one specific spot,
so it should hold for the next similarly fragile case, not just this one.

Verified: the fix alone (no water-mesh or region-data changes) resolves
the route on both bundled-default and penobscot-bay. Full
`test_channel_routing.js` and `test_query.js` (25/25) pass; case 19
(today's earlier archipelago fix) is unaffected (~15-16s, unchanged).
Added permanent regression case `[20]`, run against bundled-default
specifically to prove this is a router-logic fix, not another mesh-
coverage gap.

## 2026-09-28 — Give the long-range transit leg its real time budget, not a flat per-call cap (v716)

Follow-up to v715, found by CI rather than a user report this time. An
earlier same-day attempt to extend the water mesh to a second dataset
(shipped as v716, then reverted — see git history) got caught by CI
failing on the exact route v715 fixed: case `[19]`, Rockland → SP009 in
Eggemoggin Reach. Reverting restored the byte-identical v715 code and
data, but a direct re-run of that exact unchanged commit's CI job
**still failed once**, then passed cleanly on a second re-run with no
changes at all — proving this was never a functional regression, but a
timing one: v715's own original passing CI run had already used 17,084
of its 18,000ms per-leg budget (916ms to spare) to find this route.
Case 19 has always had close to zero margin on CI's shared runners, not
just under the specific change that got reverted.

The real fix: `_transitLeg`'s per-obstacle bracket search (`router.js`)
was capped at the flat per-call `deadlineMs` (18s), even though the
long-range decomposition it's part of already budgets 3x that
(`longRangeDeadlineMs`, 54s) for the whole passage — and a fast depart
leg typically leaves nearly all of that unused. The bracket search now
gets whatever's actually left of the full passage budget instead of a
flat 18s slice, so a genuinely hard, island-dense bracket (like Deer
Isle/Eggemoggin Reach) gets real headroom instead of being cut off at
an arbitrary fraction of a budget that was never actually exhausted.
The existing per-hop `longRangeDeadlineMs` guard is unchanged, so this
can't run the whole passage past its documented 3x envelope.

Verified locally: case 19's search still converges the same way it
always did (1475 expansions, ~16.3s, unchanged from before) — this
change is pure headroom, invisible when a search is already fast enough,
and only matters when it isn't. Full `test_channel_routing.js` and
`test_query.js` (25/25) pass.

## 2026-09-28 — Precomputed navigable-water mesh fixes a real "no path found" archipelago gap (v715)

Real user report: AutoRoute from a Penobscot Bay position to SP009 (inside
Eggemoggin Reach, near Deer Isle) failed completely — not a timeout, a
genuine "no path found" after A* exhausted its entire candidate graph
(1,311 expansions, all 1,462 nodes, ~8s). Root cause, confirmed live, not
assumed: the router's per-query candidate-node generation
(`router.js`'s `_addRingNodes`/`_pickExtremeVerts`, built fresh from land-
ring vertices near the direct start-end line on every search) places
plenty of points on each side of a genuinely complex multi-island passage
(Deer Isle's coastline, Merchant Row, the reach itself), but has no
guarantee any combination of them chains all the way through. Ruled out
directly: not a search budget problem (3x-ing the node/ring caps changed
nothing), not sparse candidates (hundreds already existed on both sides),
not a missing-buoy-data problem (the real charted buoy chains on each
side are genuinely ~3.35nm apart with no markers between them in the
actual charts — correct behavior, not a bug in how buoy chains are
built). This is the "island-dense archipelago" limitation already
flagged in this project's own notes.

Fixed with a new precomputed navigable-water mesh
(`preprocess/build_water_mesh.py` → `water_mesh_deer_isle.geojson`,
Penobscot Bay region only for now — a deliberately scoped pilot), reusing
the same boundary-point-Voronoi medial-axis technique
`build_channel_graph.py` already uses for real charted channels, applied
to a computed "open water" polygon instead. Consumed at runtime as
**ordinary candidate nodes** (`Query.waterMeshPath` precomputes the
mesh's own shortest path once per query; `router.js` seeds just that
path into its existing node array) — deliberately **not** given
`channel_graph.geojson`'s trusted/unchecked treatment, since that data
is independently surveyed and this mesh is geometrically derived from
the same land/depth data the runtime already checks. Every mesh-derived
edge still goes through the router's real, live `segBlocked` check on
every query, same as any other candidate node.

Getting the underlying water polygon right took several real, live-
verified iterations, each one a genuine bug caught before shipping:
- Found and fixed a bug in the *shared* `medial_axis_edges` (used by the
  real channel pipeline too): it only densified a polygon's outer
  boundary, never interior rings — a no-op for a real channel polygon
  (none have holes) but fatal for an open-water polygon full of islands,
  fragmenting the mesh into dozens of disconnected pieces.
- Land-only water polygon: the resulting mesh disagreed with the
  router's own real depth check on 29% of its edges.
- Blindly subtracting every charted shallow-area polygon: fragmented the
  water polygon into thousands of disconnected slivers (a DEPARE
  polygon's `valsou` is a single worst-case value for its whole extent —
  the same coarse-vs-real theme this project keeps running into).
- Subtracting only large/significant hazards, eroded by a fixed margin:
  much better, but still left a real 28-consecutive-edge stretch running
  straight through Tinker Ledges unrescued, and separately risked
  cutting a destination off from the mesh entirely when it sits close to
  a hazard's own charted boundary.
- What actually works: before subtracting a significant hazard, carve
  back out of it the union of small circles around every real nearby
  sounding confirming genuine depth — mirroring `router.js`'s own
  `_soundingsClearCrossing` rescue logic directly instead of
  approximating it with a blind buffer.

Verified end-to-end against the real reported route (Rockland → SP009,
exact coordinate from the user's own saved waypoint): now finds a real,
9-point, zero-land-crossing route. Verified the fix doesn't regress
anything else: full `test_channel_routing.js` suite passes, including
the two cases most likely to be affected by any change in this same
geography (case 16, Vinalhaven tidal flats; case 17, WoodenBoat
School/Center Harbor, previously fragile earlier this session) — case
17's timing, which briefly regressed 3x during an earlier iteration of
this fix, is back to its normal ~7s baseline in the shipped version.
Added permanent regression case `[19]` for this exact route.
`test/test_query.js` (25/25) also passes.

This was a deliberately narrow pilot (Penobscot Bay region only, one
hard passage) rather than a whole-region sweep — a full-region version
of the same diff found 2,456 differing polygons, mostly the bundled
dataset having far more inland/river detail this region's data
deliberately omits as irrelevant to a boat, not real navigable-water
gaps. The technique (and every dead end that didn't work) is documented
in `build_water_mesh.py`'s own module and function docstrings, ready to
reuse for the next hard passage or region without re-deriving any of
this.

## 2026-09-27 — Fix real charted-land gaps in the Penobscot Bay region's own map data (v714)

Real user report: AutoRoute from a Penobscot Bay position to a Vinalhaven-
vicinity destination (Heron Neck Ledge/Folly Ledge/Potato Island — core
bay, confirmed against named_places.geojson) produced a route that
straight-lined across real charted land between two of its own waypoints.
Root cause: the "penobscot-bay" named region's own `land.geojson` is
missing real land in a couple of spots that the app's generic bundled
dataset correctly has — this project's chart data is a genuine patchwork,
not one dataset uniformly better than another (confirmed directly: a
long-standing route through the Deer Isle/Stonington area depends on
detail the region's own data has that the generic bundled dataset does
NOT have there).

Two blanket fixes were tried first and reverted, each because they fixed
the reported case but broke that Deer Isle/Stonington route: (1) merging
the entire bundled land dataset into every named region at load time, (2)
pasting in the one specific missing bundled landmass polygon wholesale.
Both re-introduced the bundled dataset's own coarser representation of an
area the region's data already drew correctly with more detail.

Actual fix: a precise geometric difference (bundled-default minus the
region's own land, via shapely) computed only within a small bounding box
around each real gap, so only the genuinely missing sliver of land gets
added — never a whole landmass, never anything already covered by the
region's own more detailed data. Fixed two real gaps found this way:
near Vinalhaven (7 small polygons) and near Shag Rock/Muscongus Bay (18
small polygons, a real scattered ledge field) — the second only surfaced
after fixing the first changed the router's chosen path through the same
route. `data-version.json` regenerated so cached devices see the update.

A full-region version of this diff was also tried, purely to survey scope
(not applied): it found 2,456 differing polygons, but the overwhelming
majority are the bundled dataset having far more inland/river detail
(Bangor, Ellsworth, etc.) that this region's data deliberately omits as
irrelevant to a boat — not real navigable-water gaps. Applying that
blindly would repeat the same failure mode as the reverted attempts above,
just at a much larger scale. Other real coastal gaps almost certainly
exist; each needs this same small, verified, local fix when it actually
surfaces, not a blanket sweep.

Added a permanent regression case (`test_channel_routing.js` [18])
grading the resulting path against the bundled dataset specifically (real
ground truth), not whatever data built the route — otherwise the test
would be circular and could never catch this class of bug again.
`test/test_query.js` (25/25) and the full channel-routing suite (all
gated cases, including the previously-fragile Deer Isle/Stonington case)
pass.

> **2026-05-15 to 2026-07-22 isn't logged here.** `COMMITS.md` was frozen
> around this date with a note naming this file "authoritative going
> forward," but it wasn't actually kept up — see `COMMITS.md` for its own
> log through mid-May, or `git log` for the raw commit history in between.
>
> The blocks from 2026-07-22 through today (v676) resume coverage, but as
> a **condensed summary, not a commit-by-commit log** — each groups a real
> span of work into one entry rather than reproducing every commit
> message. See [RECENT_CHANGES.md](RECENT_CHANGES.md) for a full prose
> deep-dive on the v317–v325 cluster specifically (Focus Target, Simulate
> Heading); the summaries below start right after that.

## 2026-09-27 — "Nudge offshore" one-tap fix for a flagged shallow-area crossing (v713)

Direct follow-up: "if I pass too close to the coast, can't I try moving
straight out by 25 or 50 yards?" Tapping the yellow shallow-area warning
triangle now opens a small popup with two choices — "Edit route" (the
previous, only behavior) and a new "Nudge offshore" that tries to fix it
automatically.

`Query.findComfortableNudgePoint` (query.js) finds the nearest point with
real, sounding-verified comfortable depth (draft + 6ft — the same cutoff
the depth-heat overlay and v712's suppression logic already use), reusing
the existing `_makeObstacleCheck`/`_nearestClearPoint` machinery from
`snapToNavigableWater` but parameterized stricter: a wider margin, and
with the router's own "open-water nook" override turned off entirely
(that override exists only to keep the A* search from stranding itself —
a concern this single, user-initiated call doesn't have; nudging should
find the most conservative nearby answer, not the most permissive one).

Once a comfortable point is found, `_nudgeLegOffshore` (app.js) inserts it
as a real waypoint and re-routes just the two new sub-legs through it
(the same `_reRouteSegments`/`_showRerouteOverlay` machinery the Reroute
button already uses) — the fix is router-validated, not a naive straight
splice. No comfortable point within ~0.15nm falls back to the previous
behavior: drop a draggable node at the trouble spot for the user to
position by hand, with an explicit "couldn't find comfortably deep water
nearby" message — never guesses. Strictly post-hoc and single-leg, same
as v710's own shallow-area warning: this never touches `segBlocked`/the
A* hot path, per the standing rule in this hazard-dense chart data (a
search-time version of a similar idea broke 6/8 regression cases earlier
this session).

Also fixed a real, pre-existing bug this surfaced: `_reRouteSegments`
(app.js) treated ANY 2-point router result as a naive "couldn't avoid
land" failure, even when the router's own coastal-standoff ladder
legitimately returns a real, land-avoiding 2-point path marked
`marginal: true` (just tighter than the normal comfort standoff — see
router.js's own `_addRingNodes` comment). `_marginalLegFromPath` was only
ever checked for longer (>2 point) results; a short nudge leg was the
first thing to actually hit the 2-point-and-marginal case, which was
being misreported as a land crossing instead of the correct "passes
tight but real" warning. Fixed by checking the `marginal` flag before
falling through to `classifyFallbackSeg`'s straight-line check.

Verified against real chart data end-to-end, including the actual popup
UI (not just debug hooks): a genuine ~4.9ft shallow crossing nudged
~180yd to real 26.9ft/39.7ft-sounding-verified water, re-routed, and
confirmed clear via a live in-browser check; a genuine crossing with no
comfortable water within the cap correctly fell back to the manual-node
behavior with the right message. `test/test_query.js` (25/25) and
`test/test_channel_routing.js` (all gated cases) pass unchanged.

## 2026-09-27 — Don't show a shallow-area triangle when a real sounding says the crossing is actually deep (v712)

Direct follow-up to v711: showing the real depth ("~14.8 ft here") next to
the polygon's coarse range surfaced a UX problem it didn't fix on its
own — the triangle appeared on *every* crossing of a shallow-labeled
DEPARE polygon regardless of the real depth at that exact spot, so a
route could get flagged even where a real sounding showed clearly
comfortable water. User's reaction: "Seems to me there shouldn't be a
yellow triangle there in that case."

`_findRouteHazards` in `app.js` now uses the same real-sounding lookup to
decide whether to flag the crossing at all, not just what number to show.
If a real sounding is found nearby and its tide-adjusted depth is at or
above draft + 6ft, the crossing is left unflagged — same "clearly fine"
cutoff already used by the depth-heat overlay's own yellow band, so a
route triangle now means the same thing the map's own shading already
implies. A crossing in the marginal band (draft+3ft to draft+6ft) or
worse still gets flagged, and a crossing with no real sounding nearby
stays conservative and flags as before ("unverified is never safe",
same policy as the rest of this session's soundings work). Above-water
obstacle crossings are untouched — there's no "depth of water" to
evaluate there. `dangerSegments` (the red route highlight) is now set
only when a hazard is actually flagged, so a suppressed crossing doesn't
leave an unexplained red highlight with no marker.

Verified against real chart data (not synthetic): built two test routes
from actual charted soundings — a genuine ~4.9ft and ~8.9ft shallow
crossing (still flagged, real depth shown) and a genuine ~14.8ft crossing
inside a shallow-labeled polygon (now suppressed) — confirmed live in a
running app instance. `test/test_query.js` (25/25) and
`test/test_channel_routing.js` (all gated cases) pass unchanged — display
logic only, no router.js pathfinding impact.

## 2026-09-27 — Show real charted depth on shallow-area warning triangles (v711)

Direct request: for each yellow warning-triangle marker on a route (the
"soft hazard" shallow-area icon shown while editing/reviewing a route),
show the actual depth of the water there, in feet.

The marker's tooltip previously showed only the charted DEPARE polygon's
own worst-case depth *range* for its whole extent (e.g. "shallow area
(0.0-17.7 ft)") — same coarse-vs-precise theme as this session's other
fixes (v700/v709/v710): a polygon can span a broad area while the actual
depth at the specific crossing point is very different. `_findRouteHazards`
in `app.js` now also looks up a real nearby charted sounding
(`Query.nearestSounding`, 0.2nm radius) at the exact point the route
crosses the shallow polygon, and shows it alongside the range: "shallow
area (~14.8 ft here, charted range 0.0-17.7 ft)". Only applied to genuine
underwater shallow areas, not the separate "above-water obstacle" case
(no depth of water to report there). No real sounding found nearby stays
honest and shows the range alone, same "unverified stays conservative"
policy used throughout this session — never fabricates a precise-looking
number without real data behind it.

Display-only change (`app.js`'s hazard-finding/tooltip text), doesn't
touch router.js pathfinding at all. Verified live: injected the exact
route from the original standoff-warning report, confirmed both shallow-
area markers' real tooltips now show the actual nearby sounding depth.
`test/test_query.js` (25/25) and `test/test_channel_routing.js` (all
gated cases) pass unchanged.

## 2026-09-27 — Warn when a route grazes a shallow area, without blocking routing (v710)

Direct follow-up to v709: a user-reported route's leg passed 0.063nm
(~115m) from a real charted 0-1.8m shallow polygon without technically
crossing it. `segBlocked` correctly lets this through — it only blocks a
crossing or containment, not mere proximity — but a real mariner would
call that uncomfortably tight.

First attempt made this a hard block in `segBlocked` itself (checked
during the A* search, same standoff distance). **Reverted after the full
regression suite showed it was far too broad**: tidal shallow polygons in
this coastal data are numerous and often huge, so requiring every
candidate edge to stay clear of any nearby one — even when not routing
around it — cut off most previously-valid routing space. 6 of 8
regression cases broke, with search times blowing up 3-5x (up to 32s on
one case). Reverted immediately; nothing broken shipped.

Shipped instead: a POST-HOC check on the finished path only, not a
search-time block. Reuses the existing `marginal` flag/warning machinery
(`_marginalLegFromPath`/`_showRouteFallbackWarning` in `app.js`, already
built for the coastal-standoff-ladder's own fallback case) — zero changes
needed there. Runs once per finished route on a small, bounded number of
legs rather than thousands of times during the search, so a full
per-vertex proximity scan is cheap regardless of how broad the tidal
polygons are. Same real-soundings override as v700/v709: a leg
confirmed comfortably deep along its real charted soundings the whole way
isn't warned about just because a coarse polygon's worst-case footprint
happens to be nearby.

Verified: the mechanism correctly flags a real close-pass leg (confirmed
on a similar route), and the full regression suite passes identically to
the pre-change baseline across repeated runs — no timing or outcome
changes on any of the 8 previously-passing cases. `test/test_query.js`
(25/25) also passes.

## 2026-09-27 — Trust real soundings in the snap-to-navigable-water check too (v709)

Root cause of the original SP003 report (autoroute to a marker the user
confirmed sits squarely in the charted Fox Islands Thorofare channel, but
which the router moved 1.30nm away and then couldn't reach). Same bug
class already fixed in `router.js`'s mid-search `segBlocked` in v700, just
never applied to `query.js`'s `_makeObstacleCheck` (used by
`snapToNavigableWater` and `findClearOffshorePoint`): a DEPARE ("shallow
area") polygon's `valsou` is a single worst-case value for a potentially
huge area, and SP003's real charted depth (a sounding 0.068nm away showed
6.4m) was nothing like that worst case.

This one took three attempts to get right, all verified against the full
regression suite before deciding, not guessed:
1. Bare-minimum depth trust (mirroring v700 exactly) — genuinely cut
   SP003's snap distance 1.30nm -> 0.15nm, proving the diagnosis, but
   broke 3 previously-working routes (`[10]`, `[11]`, `[14]`).
2. A flat depth-confidence buffer — fixed `[14]` but not `[10]`/`[11]`,
   and broke a 4th case (`[17]`) that hadn't failed before.
3. **Shipped**: depth confidence AND a cheap open-water check (real
   compass-direction sampling at 0.4nm, not just the one ray that reached
   the candidate point) — because a point can have excellent, comfortable
   sounding depth and still be a small, real-graph-disconnected nook the
   visibility graph can't route out of (confirmed live: a candidate with
   a 5.1m sounding 0.038nm away, comfortably deep, had open water in only
   2 of 12 compass directions at 1nm). This function runs before the
   routing graph exists, so it can't check real graph connectivity
   directly — the open-water sampling is a cheap, effective proxy.
   Threshold (6 of 8 directions) picked empirically: 8 let the disconnected
   nook through and broke the 3 cases again; 7 correctly excluded it but
   also excluded the real SP003 improvement entirely; 6 is the only value
   that fixed SP003 while keeping every regression case passing.

**Honest result, not oversold:** SP003 now gets a real, graph-connected
5-point route (not a 2-point straight-line fallback) ending 1.06nm from
the marker — better than the original 1.30nm miss, but not a full arrival
at the exact point. The remaining gap is the same class of problem (this
function still can't fully verify graph connectivity, only approximate
it) and may need a more structural fix later. `test/test_query.js`
(25/25) and `test/test_channel_routing.js` (all gated cases, run
repeatedly for stability) pass with this change.

## 2026-09-27 — Auto-select the active chart region; show it in the title bar (v708)

Direct request: "I want the region to show in the window title area, near
where it says demo position. Also, when we are working in Penobscot
region, like we are, then set the Penobscot region." This knowingly
reverses a prior, deliberate design decision (`_offerRegionForPosition`'s
own comment: "every switch is now one tap, never automatic" — a real
regression once had a silent auto-switch corrupt an in-progress route
edit for a different area).

Added `_autoSelectRegionForPosition`, called from `showPosition()`
alongside the existing coverage check: when the boat's GPS/demo position
sits inside a real region's bounds and that region isn't already active,
switches automatically — skipped while editing/sketching/drawing, to
avoid the exact prior regression. Deliberately NOT gated on
`Query.isRegionDownloaded` the way the manual banner is — that check is
about a heavier pre-cached-for-offline package, not whether a region's
core chart files (ordinary bundled static assets, same cost as the
default's) are reachable at all.

Found and fixed a real bug while wiring this up: `_regionContaining`
always returned the bundled-default region (`''`), even when the
position was squarely inside a real, named region's bounds too — because
the bundled default's own `chart_bounds.geojson` happens to cover
essentially the same box as Penobscot Bay's, and `''` was checked first
in iteration order. Reordered to check specific (named) regions before
the generic default.

Also added `_statusRegionLabel` to the title bar (`_renderStatusCombo`),
positioned right after the GPS label per the request — shows "Region:
Penobscot Bay" or "Region: default", always current, never silently
wrong (this was the actual blocker in diagnosing the SP003 case: the
real active region was invisible short of inspecting devtools).

Verified live on a completely fresh session (no prior region selection):
demo position at Rockland auto-selects Penobscot Bay immediately, title
bar updates, `Query.getActiveRegion()` and the persisted localStorage key
both confirm the real switch (not just the label), and real region data
(2386 land polygons, 5 channels) loads correctly.

Also ships a previously-verified, independent fix: `test/
test_channel_routing.js`'s case 16 had a real bug in its own deadline
handling (a wider grading window wasn't actually passed to the router's
own budget, so the test could "pass" while the router had already given
up) — fixed by splitting `runCase`'s param into `routerDeadlineMs` (what
the router gets) and `gradeDeadlineMs` (what the test grades against).

## 2026-09-27 — Raise default route-planning time limit once more (v707)

CI's shared runner, under heavier load than the previous check, pushed
the same two known-marginal cases well past the v706 default (one to
14219ms, one to 20013ms) — a real device can easily see similar load.
Raised `DEFAULT_DEADLINE_MS` 14000->18000 (and the test's mirrored
constants, 54000 for the long-range derivation) as the new shipped
starting point, rather than continuing to chase CI's exact worst case —
users on consistently slower hardware now have the v706 "Route planning
time limit" setting to raise it further themselves. All in-scope
Penobscot Bay cases pass with real margin locally after this change.

## 2026-09-27 — Make route-planning time limit a user setting (v706)

Direct follow-up to the deadline tuning in v703/v705: a real Penobscot Bay
case varied 9.2s to 14s+ run to run across a normal dev machine and a
slower CI runner, for a route that always had a real, valid answer — no
single hardcoded `DEADLINE_MS` was going to be right for every device or
every user's patience. Someone planning a passage the night before can
reasonably wait longer than someone checking a quick local hop.

`router.js`'s `DEADLINE_MS`/`LONG_RANGE_DEADLINE_MS` constants are now a
caller-supplied `deadlineMs` parameter on `autoRouteProg` (threaded
through every recursive call: escape sub-legs, long-range depart/transit/
arrive), defaulting to a new exported `DEFAULT_DEADLINE_MS` (14000, same
as before) when not specified. The long-range overall envelope is derived
as `deadlineMs * 3` rather than a second hardcoded constant, so raising
the one user-facing number scales both budgets together.

Added "Route planning time limit" as its own setting next to Boat Draft
in the Objects panel (5-120s, persisted the same way), read via a new
`_currentDeadlineMs()` helper mirroring `_currentDraftFt()`'s pattern,
threaded into all three real AutoRoute/Re-route call sites in app.js.
Verified live: value persists across reload, and `Router.
DEFAULT_DEADLINE_MS` is correctly exported. Test suite and its two
long-range cases updated to the new parameterized shape — all previously-
passing cases still pass identically after the refactor (`test/
test_query.js` 25/25, `test/test_channel_routing.js` unchanged from v705).

## 2026-09-27 — Always keep 3ft of clearance under the keel (v705)

Direct requirement: "Always keep at least 3ft under the keel." Every
depth-hazard formula in the codebase (`eff = valsou + tide`, blocked if
`<= draft`) had zero safety margin — a verified real route existed with
only ~3cm of charted clearance at its tightest point, arithmetically
"passing" but not something a real mariner would call safe.

Added a `KEEL_CLEARANCE_MARGIN_M` (3ft) constant, applied consistently
everywhere a depth/tide comparison decides whether water counts as
navigable: `router.js`'s `tidalObs` hazard filter, the v700
`_soundingsClearCrossing` override, `query.js`'s `_makeObstacleCheck`
(used by both `snapToNavigableWater` for start/end relocation and
`findClearOffshorePoint` for long-range escape points), and the map's
depth-overlay red/yellow coloring in `app.js` (so a cell shown red is
exactly a cell AutoRoute will actually avoid).

Widening what counts as hazardous surfaced two further, real consequences
— found and fixed in the same pass, not deferred:
- A genuinely in-scope Penobscot Bay route (Rockland -> WoodenBoat
  School/Center Harbor) started **genuinely failing** (A* provably
  exhausted its local search, not a timeout) because more of the map now
  correctly counts as hazardous than the existing node/ring budget
  (`MAX_EXTRA_NON_BLOCKING_RINGS`/`NODES`) was tuned for. Confirmed via a
  scratch test that raising the budget (60->150 rings, 300->900 nodes)
  restored a real, verified-safe 47-point route. Not a workaround —
  a real route exists and now gets found.
- That wider search costs more time even for routes that don't strictly
  need it, pushing an already-marginal real case (Rockland -> Carvers
  Harbor/Vinalhaven) past `DEADLINE_MS`, varying 9.2-12s run to run on
  the same machine for a route that always finds a real, valid answer.
  Raised `DEADLINE_MS` 10000->14000 and `LONG_RANGE_DEADLINE_MS`
  30000->42000 (proportional), same "wait longer, don't falsely report
  impossible" reasoning as the first increase (v703).

Also fixed the test suite's own long-standing mismatch (surfaced
repeatedly this session): it applied the general per-leg `DEADLINE_MS`
to long-range cases' *total* wall-clock, even though those legitimately
spend several sequential per-leg budgets under their own, separate,
larger `LONG_RANGE_DEADLINE_MS`. `runCase` now takes an optional
per-case deadline override, used for the two long-range cases.

**Known, deliberately not chased further:** case `[7]` (Portsmouth NH ->
Bar Harbor, ~136nm) still genuinely fails under the new margin — a
different leg provably has no connected path within its local search
graph, confirmed NOT fixable by more budget alone (tested up to 300
rings/1800 nodes: the bottleneck just moves to a different leg's timeout
instead of resolving). That route is **outside Penobscot Bay**, the
stated scope of the release goal — flagged as a known hard case for
future work, not treated as release-blocking. All gated in-scope
Penobscot Bay cases (`[10]`-`[17]`, excluding `[7]`) pass reliably across
repeated runs. `test/test_query.js` (25/25) passes.

## 2026-09-27 — Surface boat draft as its own always-visible setting (v704)

Draft already existed as a persisted setting (`nf-draft-ft`, saved to
localStorage, read by every AutoRoute/Re-route call) but was undiscoverable:
it lived inside the "Objects" (navaid filter) panel, nested under `Depths`
and hidden entirely (`display:none`) unless that checkbox — an unrelated
map-*display* toggle — was checked first. Direct user report: "I need to
be able to set the draft of my boat in settings" — they couldn't find it.

Moved "Boat draft" out from under the Depths-only wrapper to its own
always-visible row in the Objects panel (a divider separates it from the
display-toggle checkboxes above it), independent of whether the Depths
overlay is shown or hidden. The tide-status readout stays under the
Depths toggle (that one's genuinely about the overlay). No storage/JS
logic changed — same key, same restore-on-load, same input listener —
verified live: value persists across reload, and the draft row stays
visible with Depths unchecked.

## 2026-09-27 — Raise routing deadlines: prefer waiting over a false "impossible" (v703)

v702's caching optimization was real (30-45% faster on most cases) but
CI still failed 3 cases on the very next push — CI's shared runner
measured ~1.7-2x slower than local dev hardware, enough to push already-
marginal legs (`[7]`, `[16]`, `[17]`) past `DEADLINE_MS=5000` even after
the speedup, with two degrading to an unsafe straight-line-across-land
fallback. Chasing further micro-optimization has diminishing returns and
doesn't address the actual constraint: the goal set for this release
(AutoRoute must succeed anywhere in Penobscot Bay unless truly
impossible — see `project_penobscot_bay_flawless_autoroute_goal` memory)
means a slow-but-findable safe route should never be abandoned for an
unsafe fast one just because a device is having a slow moment.

Raised `DEADLINE_MS` 5000 -> 10000 (per-leg local-search budget) and
`LONG_RANGE_DEADLINE_MS` 15000 -> 30000 (overall long-range envelope,
scaled proportionally since a long-range passage can spend several
sequential per-leg budgets). Test's own mirrored constant updated to
match. All regression cases pass locally with comfortable margin even
assuming CI-level slowdown (worst case `[16]` 4190ms vs the new 10000ms
budget, `[7]`'s worst single leg 3209ms vs the same). This is a
deliberate latency-for-reliability tradeoff, not a hidden one — a
genuinely hard route may now take noticeably longer to plan, in exchange
for actually finding the safe route that exists rather than giving up.

## 2026-09-27 — Cache point-in-ring containment per coordinate, not per edge (v702)

v701's fix (below) was correct but its cost model was wrong: it re-ran a
fresh point-in-ring ray-cast on every `(edge, ring)` pair, even though A*
calls `segBlocked` thousands of times against the SAME small set of
`nodes[]` coordinates. Confirmed on GitHub's CI runner (slower/shared than
local): 3 regression cases failed outright, 2 of them (`[7]` long-range
Portsmouth NH -> Bar Harbor, `[16]` Rockland -> Carvers Harbor) degrading
all the way to an unsafe straight-line-across-land fallback — a real,
live failure of exactly the kind the user's stated release goal (AutoRoute
must succeed anywhere in Penobscot Bay unless truly impossible — see
`project_penobscot_bay_flawless_autoroute_goal` memory) rules out.

Fixed by caching containment per distinct coordinate (`_tidalRingsContaining`,
keyed by exact lon/lat, reusing the point's own `extraGrid` cell so it
only ever tests rings already spatially local to it) and making the check
fully lazy — only computed for a coordinate that actually reaches an
`isTidal` ring neither `landBlocks` nor `Query.ringBlocks` already
resolved. Each distinct point now pays for its own containment check
at most once per search, not once per candidate edge that touches it.
Result: most regression cases dropped 30-45% in wall-clock time versus
v701 (e.g. `[16]` 4895ms -> ~4200ms, `[17]` 3279ms -> ~2800ms, `[10]`
1077ms -> 770ms, `[14]` 1578ms -> 874ms) with identical routes/outcomes.
`test/test_query.js` (25/25) and `test/test_channel_routing.js` (all
gated cases) pass, repeated 3x locally for stability.

**Still an open concern, not resolved by this entry:** case `[7]`
specifically (a genuinely large long-range, multi-bracket, ~136nm
passage) remains marginal — 4.8-5.0s across repeated local runs, i.e.
within low single-digit percent of `DEADLINE_MS`. Each individual sub-leg
comfortably fits its own 5000ms budget in every local run (the real
router would not have fallen back), but the CI failure above shows a
slow-enough moment can still push one sub-leg over that per-leg wall,
cascading into `_longRangeRoute` abandoning the whole passage for an
unsafe straight line — even though a real, safe 42-point route
demonstrably exists (found in every successful run). This is exactly the
scenario the stated release goal calls out. Flagged for the user rather
than resolved unilaterally: either a further algorithmic speedup, or a
deliberately larger per-leg budget specifically for long-range sub-legs
(distinct from the general 5s local-search budget), is needed before this
can be called reliably solved.

## 2026-09-27 — Fix: segments fully inside a hazard ring went undetected (v701)

Found immediately after v700 while double-checking the fixed route's real
minimum depth (not just trusting the router's own pass/fail): a *different*
segment on the same Perry Creek route crossed real charted soundings of
0.3-0.6m — genuinely dangerous at a 3.5ft draft — with no hazard flagged
at all. Confirmed this predates today's session entirely (reproduced
against the pre-v700 router unchanged).

Root cause: `Query.ringBlocks`/`_ringBlocks` only detects a segment
*crossing* a ring's boundary edge. A segment whose both endpoints already
sit inside the same hazard ring never crosses an edge at all — topologically
zero boundary intersections — so it silently passed as "clear" no matter
how deep inside a hazardous polygon it actually ran. Real risk anywhere in
the bay: the broad tidal DEPARE polygons in this dataset are large enough
(one spans nearly the whole visible chart) that many graph nodes can
legitimately fall inside one without ever being checked against it.

Fix: `segBlocked` now also checks whether either endpoint is contained
inside a tidal ring (point-in-ring, using the existing `_pointInRing`
already in router.js), not just boundary-crossing. Scoped to `isTidal`
rings only, with a cheap bbox pre-check before the full ray-cast — first
version checked every ring type and was a measured regression, pushing two
already-marginal real regression-suite cases (`[7]` long-range Portsmouth
NH -> Bar Harbor, `[16]` Rockland -> Carvers Harbor) past `DEADLINE_MS`,
with `[16]` degrading all the way to an unsafe straight-line-across-land
fallback — a worse outcome than before this fix existed. Re-verified after
scoping down: both cases pass again (`[7]` 4915ms, `[16]` 4895ms — closer
to the 5s deadline than is comfortable, flagged as an open concern, not
resolved by this entry). `test/test_query.js` (25/25) and `test/
test_channel_routing.js` (all gated cases) both pass.

**Two things this surfaced that still need a decision, not code:**
1. The real Perry Creek route this fix now produces has only ~3cm of
   charted clearance at its tightest point (1.1m sounding vs 1.07m draft)
   — the hazard formula (`eff = valsou + tide`, block if `<= draft`) has
   *no* safety margin at all; 3cm and 30m both count as "pass." Needs an
   explicit minimum-clearance buffer, not a judgment call buried in code.
2. Two real routes in the regression suite now run within ~2% of
   `DEADLINE_MS` (5000ms) — not yet a real failure, but not much headroom
   either, and the user's stated release goal is that AutoRoute must
   succeed anywhere in Penobscot Bay unless truly impossible (see
   `project_penobscot_bay_flawless_autoroute_goal` memory).

## 2026-09-27 — Router trusts real soundings over a tidal polygon's worst case (v700)

Follow-up to v698/v699: those fixed the *symptom* (silent destination
relocation) but a live investigation of the actual reported case (autoroute
to a Perry Creek search pin) found a real router over-caution underneath
it. The router's tidal-hazard check flags an entire charted DEPARE
(depth-range) polygon as blocking if its single worst-case `valsou`
(minimum depth anywhere in that polygon) would be too shallow at the
current draft/tide — but a real DEPARE polygon can span a huge area
(confirmed: one spanned nearly the whole visible chart, `valsou=0`,
labeled range "0.0-5.4m") while the actual charted soundings along one
specific candidate edge showed 6-14.6m of real water the entire way. That
blanket rule forced the router to detour ~2nm out along the Fox Islands
Thorofare channel and back rather than cutting directly to the
destination, even though the direct line was genuinely safe (verified via
real sounding data, not assumed).

Fix: `segBlocked` in `router.js` now takes a tidal-ring block as a
starting point, not a final answer — it samples real charted soundings
(`Query.soundings`) every 0.05nm along the specific candidate edge, and
only overrides the polygon's block if *every* sample has a nearby real
sounding (0.15nm search radius) showing adequate depth. Any gap in
sounding coverage stays conservative and keeps the original block — this
only ever clears a tidal DEPARE block, never a land ring or a point hazard
(rock/wreck/obstruction), and never on missing data.

First implementation used `Query.nearestSounding` directly and was a real
regression: a ~20k-feature flat scan per sample, called from inside
`segBlocked` (itself called thousands of times per search), pushed one
real route from ~1s to 15s+, blowing `DEADLINE_MS` and silently degrading
to the straight-line fallback — a worse outcome than before the fix.
Replaced with a lazily-built, call-scoped spatial grid over
`Query.soundings` (same pattern as the existing `extraGrid`, cells sized
to the search radius). Verified live: the same Perry Creek case now
routes directly (12-14 points depending on draft, ~1.1-1.3s, no detour)
at both the user's real 3.5ft draft and the 5ft default; both `test/
test_query.js` (25/25) and `test/test_channel_routing.js` (all cases,
including the timing-sensitive long-range case) pass with no regressions.

## 2026-09-27 — Same shallow-water snap fix, also missed in the "Auto Route" draw flow (v699)

v698 only wired the new `onSnap` surfacing into `_triggerAutoRoute` (the
marker-popup "AutoRoute from boat position" / map context-menu "Route to
here" pipeline). Missed that `_onDrawConfirm` — the Routes panel's own
"Auto Route" button, tap-start/tap-destination flow, and by its own
existing code comment literally "the PRIMARY 'auto-route to here' entry
point" — calls `Router.autoRouteProg` directly and independently, with no
shared code path to `_triggerAutoRoute` at all. It had the exact same
silent-relocation gap. Found by re-testing after a user report of "no
progress" on the exact same repro on v698; traced to this second, separate
call site. Same fix applied: `onSnap` wired through, snap note surfaced
via setStatus/TTS, persistent amber marker left at the real routed point.
Verified live (tap-start/tap-destination onto known shallow water):
status showed both a start-moved and a destination-moved note, and both
markers appeared at their correct snapped coordinates.

Still open: `_reRouteSegments` (the "Reroute"/"Fix selected nodes" flow in
edit mode) shares the same `autoRouteProg` call but doesn't have this
surfacing yet — lower priority since it's re-routing an existing waypoint,
not silently relocating a fresh destination pin, but the same class of gap.

## 2026-09-27 — Surface silent destination/start relocation on shallow water (v698)

`autoRouteProg` already moves a start/end point off charted-too-shallow
water (for the current draft/tide) to the nearest navigable spot before
routing — a real, minimal snap, found live: a user dropped a pin, chose
"AutoRoute from boat position," and the resulting route didn't reach the
pin at all. Root cause: the relocation was real and correct (confirmed via
the console log `[autoRoute] end was charted too shallow — moved 1.70nm to
navigable water`), but was never surfaced anywhere in the UI — only
console.log — and `_clearAutoRoute()` deletes the temporary destination
marker once the route is saved, so there was no visual trace of where the
router actually aimed. The route looked broken; it had actually just
quietly retargeted itself. Fixed two ways: `autoRouteProg` now takes an
optional `onSnap(which, {lat, lon, movedNm})` callback, threaded through
every recursive call (long-range legs, local-escape legs, transit
patches); `_triggerAutoRoute` uses it to (a) speak/show a status message
("Destination was in water too shallow for the current draft — moved
X.XXnm to reach it.") and (b) leave a small amber marker with a tooltip at
the actual routed point, which survives `_clearAutoRoute()` (cleared only
by the next AutoRoute call). Verified live: reproduced the exact snap with
an injected test pin, confirmed both the status message and the marker
appear at the router's real destination.

## 2026-09-27 — Fix: route name could render at 0px width in the Routes panel (v697)

Found and fixed a real bug in the "table format" Routes-panel row layout
that shipped, undocumented, bundled into v694: `.rp-row-name-text` used
`flex: 1`, which implies `flex-basis: 0%`. In a route with a couple of
hazard badges (e.g. "8 hard" + "15 shallow") plus the date and the
On-map/Hidden pill, those fixed-width siblings alone already filled the
~300px panel width, leaving zero *free* space for the name's flex-grow to
claim — so the name rendered at literal 0px, not just a narrow ellipsis,
vanishing from the row entirely. Reproduced live with an injected test
route (8 hard / 15 shallow badges) and confirmed via computed styles
before fixing.

Fix: `.rp-row-name-text` now has a real `min-width` (90px) so it always
keeps a visible share of the row regardless of badge count, and
`.rp-row-name` gained `flex-wrap: wrap` so badges that don't fit on the
first line drop to a second line instead of squeezing the name out.
Common case (no/few badges) is unaffected — still one tidy line.

## 2026-09-26 — Empty-box replay now shows the replayed command (v696)

Follow-up to v695's "play on an empty box reruns the last command": that
rerun was silent — the box stayed empty while the command ran in the
background, with no indication of what had actually happened. Now the
replayed command's text is written into the box (same text the history
pill for it would show) at the moment it runs, so it's visible on screen,
not just audible/in the response area.

## 2026-09-26 — Target button always shown in journey mode; play button reruns last command (v695)

Two small consistency fixes:

- The 🎯 target/bearing button (`#focus-btn`) used to be hidden specifically
  during a Virtual Journey (reasoning at the time: the journey's own
  top-left "Next: bearing, distance" readout already showed the same info,
  so the button felt redundant). Reversed per direct request — journey
  mode, real or virtual, should always have the target button available,
  for consistency between the two. Virtual Journey already forces
  Underway mode on itself, so no VJ-specific CSS rule is needed at all now;
  removing the old hide-rule was the whole fix.
- Hitting the ▶ play button on the text-command bar while the box is empty
  used to be a silent no-op. It now reruns the last command from history
  (the same list the command-history pills are built from) instead of
  doing nothing — a quick "repeat that" without retyping or hunting for
  the pill.

## 2026-09-26 — Virtual Journey shows its waypoints, in a new green (v694)

While a Virtual Journey is running, its route now shows every intermediate
waypoint as a small marker (previously only the two endpoints and any
overnight stops ever got markers, in or out of VJ), and the route line and
those new waypoint markers render in a new color, `#1e8a5c` — distinct from
the app's existing greens (`#4ade80` "on map" pill, `#00cc44` AutoRoute
start marker) so it reads as its own thing rather than a shade of either.
The Virtual Journey banner and its buttons keep their existing gold
(`#f5c842`) — only the map's route line/waypoints change. Reverts to
normal styling and the waypoint markers disappear the moment the journey
stops. Scoped to Virtual Journey only for now, not real Follow-route
recording.

Came out of a broader discussion about the app's mode taxonomy (it
actually has 11 distinct interaction states under the hood — Edit, Sketch,
Draw, Follow-route, Virtual Journey, Route Animation, Follow-GPS Anim, Sim
Track, Focus-place, Underway, bulk-select — not a clean 3, though "Edit /
Journey / just-looking-at-the-chart" remains a reasonable simplified
mental model for a user). No banner-wording or new mode-indicator changes
came out of that discussion — both `#edit-banner` ("Editing...") and
`#vjourney-banner` ("Virtual Journey — ...") already self-identify clearly
today.

## 2026-09-26 — Tutorial link moved to a top-level button (v693)

Per direct follow-up: v692 tucked "Tutorial" inside the Screen menu,
but it belongs alongside Routes/Tracks/Samples as a one-tap top-level
button (`#status-tiles-2`), not buried behind another menu — consistent
with this project's standing preference for surfacing controls
directly rather than nesting them.

## 2026-09-26 — "Tutorial" link from the app back to the sailors demos (v692)

Screen menu (alongside Awake/Clear Screen) gets a "📖 Tutorial" entry —
opens the sailors marketing page's demo section
(`sailors/#demo`) in a new tab, not the app's own window, since this is
a PWA and navigating away in place would abandon whatever's on screen
(a route mid-edit, GPS tracking, Underway mode). Needs real internet;
the app itself is unaffected either way. Mirrors the "🏠 Home" link
added to the sailors page's own nav earlier today, the other direction.

## 2026-09-26 — Underway & Bearing demo: fixed "lives" mispronunciation

Piper read "lives" in "Everything you've saved lives right here" as
the long-i plural noun instead of the short-i verb. Unlike the
AutoRoute clip (built this session as discrete frame+line pieces),
this demo predates the session as a single continuous recording with
no separable script or audio segments — so this was a surgical splice,
not a re-render: synthesized a corrected clip ("livz" spelling forces
the short-i reading), time-matched it to the original segment's exact
duration (atempo, not just trimmed — keeps everything after it in
sync with the unmodified video track) and loudness (measured via
volumedetect, not eyeballed), then spliced it into the extracted audio
track at the real pause boundaries (found via silencedetect, since
there's no way to transcribe/locate speech automatically here) and
re-muxed with the original video, untouched (`-c:v copy`).

## 2026-09-26 — Sailors-page Home button; route-movie map-types blurb speaks once per session (v691)

Two direct requests. (1) The sailors marketing page's sticky top nav
gets a "🏠 Home" link back to the hero/demo section, always reachable
while scrolled anywhere on the page — outline style so it doesn't
visually compete with "Open the app" for attention. Plain
`<a href="#top">`, no JS: an earlier attempt added an explicit
`scrollIntoView` click handler after live testing seemed to show the
native anchor-jump not firing, but that was chasing the wrong cause —
the *identical* symptom (smooth-scroll never completing) showed up on
a bare `scrollIntoView({behavior:'smooth'})` call too, and disappeared
entirely with `behavior:'instant'`. That's smooth-scroll animation
throttling on a hidden/backgrounded automation tab, the same class of
limitation already known here for `flyTo`'s rAF-driven map animation —
not a real bug, and not something the extra JS actually fixed (it used
`behavior:'smooth'` too). Reverted to the plain anchor once the real
cause was found; verified correct with an instant-scroll equivalent
since the animated version can't be confirmed from this environment.
(2) `_playRouteMovie`'s closing "there are a number of other map
types..." narration is identical for every sample route — watching two
or three Watch movies in one sitting repeated it verbatim each time.
Now speaks once per session (an in-memory flag alongside the existing
`_movieRunning` one, not persisted — resets on reload); every play
after the first still shows the reference table for the same 4s, just
without repeating the audio.

## 2026-09-26 — AutoRoute demo: fixed "Vinalhaven" mispronunciation

Piper's grapheme-to-phoneme guess for "Vinalhaven" didn't land right.
Respelled to "Vinyl Haven" (both real dictionary words, so the TTS
frontend handles it correctly) in the one line that says it, re-synced
that beat's held-frame timing to the new (slightly longer) clip
duration, and rebuilt the video. Original Piper voice unchanged — this
was purely a pronunciation fix, not a voice change (a same-session
detour into Coqui XTTS voice cloning, tried for a stronger Downeast
Maine cadence, didn't pan out: XTTS's phoneme decoder pulled pronunciation
back toward its general-American training distribution regardless of
reference-clip accent, and eye-dialect spelling made it worse, not
better, since XTTS's frontend expects real words).

## 2026-09-26 — Route destination "Name" prompt now uses the in-app modal (v690)

`route-dest-name-btn` (the "Name" button on the pending-destination
banner, added in v689) called native `window.prompt()` — the one
remaining call site not yet using `_showTextPrompt`, the in-app modal
that `_promptNextLegAutoRoute` already switched to. Same reasoning
applies here: a native `prompt()` can be silently suppressed by the
browser/webview's dialog-spam protection on a quick repeat trigger
(re-arm via Cancel + Autoroute again), which this button is just as
exposed to. Switched to `_showTextPrompt` for consistency and to close
that gap.

## 2026-09-26 — New sailors-page demo clip: AutoRoute (now tab 2)

Added an "AutoRoute" tab to the sailors landing page's demo picker,
alongside the existing Discover & Route / Underway & Bearing clips —
placed second (bumping Underway & Bearing to third), since it's the
more fundamental workflow. ~72s walkthrough (previous cut was ~42s) of
both ways to start an AutoRoute: double-tapping the boat icon for the
fastest path — tap the map, or tap Name and type a destination (using
the newly-`_showTextPrompt`-based modal above, live-typed on screen) —
then zooming in on the resolved destination marker and panning back out
to show the full plotted route; and searching for a named destination,
zooming in on the result, dragging the dropped pin to fine-tune its
position, tapping it open, and choosing "AutoRoute from boat position"
from its popup. The double-tap beat zooms tight on the boat icon and
flashes the cursor ring twice, visually reading as an actual double-tap
rather than a single static click marker (per direct request after the
first cut). Unlike demo.mp4/demo3.mp4 (continuous screen recordings),
this clip is a slideshow of real screenshots captured live against the
actual running app at each step (not staged/mocked) — except the pin
drag, depicted with a static drag-arrow overlay after live dragging
proved unreliable to capture cleanly in this environment (see session
memory for why) — each beat held for its narration line's duration and
composited via ffmpeg with the same local Piper `en_US-ljspeech-high`
voice used by the other two clips — no
continuous screen-recording pipeline was reconstructed this session.
Doesn't touch `APP_VERSION`/`sw.js` — `/sailors/` is excluded from
service-worker caching, same as the other clips.

## 2026-09-26 — Autoroute destination prompt now mentions typing a name (v689)

The "tap the map for the destination" prompt (spoken + status bar + the
persistent on-screen banner) only ever mentioned tapping the map, even
though a "Name" button right next to it has always let you type a place
or waypoint name instead — easy to miss since nothing called it out. Now
the spoken line, status text, and banner label all mention both options,
and the Name button flashes a few times (finite, not infinite — the
banner can stay up indefinitely) when the banner first appears, to draw
the eye to it.

## 2026-09-26 — Structural fix: default to Rockland, never trust an out-of-coverage real fix (v688)

v687's grace window fixed the real-GPS-vs-spoof race reactively — delay
the announcement long enough for a spoof to override it — but the user
asked for something simpler: this ship covers Penobscot Bay only, so
just default to a known-good position (Rockland Harbor) immediately on
launch, and only ever switch to a real GPS fix once it's confirmed to
actually be inside coverage. A real fix anywhere else is now ignored
entirely, as if it never arrived, rather than becoming the current
position and racing a deliberate override.

Implemented as a new lowest-priority `'default'` GPS source (loses to
literally everything, including a stale `opencpn-ini` config value) plus
an optional `shouldAccept(lat, lon)` predicate on `GPS.startGPS`, checked
only for `'browser'`-sourced fixes (manual/virtual/server sources are
never filtered). `app.js` wires `Query.coverageLevelAt(...) === 'core'`
as that predicate and sets the Rockland default immediately after
`startGPS` is called.

This makes v687's grace window provably dead code — `_updateCoverageStatus`
can now only ever see a `'browser'` fix that's already inside coverage —
so it was removed rather than kept as unreachable defensive code.

Real bug caught live before shipping: `GPS.setDefaultPosition(...)` must
be called *after* `GPS.startGPS(...)`, not before — `startGPS` is what
registers the position callback, so calling the default-position setter
first left the initial placeholder fix silently unrendered (no boat
marker, status stuck on "GPS: waiting").

## 2026-09-25 — The real root cause: a spoof-grace window (v687)

User reported v686 *still* spoke "Limited chart data here" while testing
— the actual cause turned out to be different from both prior attempts.
GPS starts watching for a real position automatically on launch; while
developing/testing away from the boat, that real fix (wherever the
device actually is) can genuinely have no coverage there and — correctly,
for that real location — announces it, moments before a deliberately-set
test position (Location -> Spoof Location, e.g. Penobscot Bay) overrides
it. The warning wasn't wrong, it was just about to be superseded and
never should have been said out loud in the first place.

Fixed by giving a real GPS fix (not a manual/virtual one — those speak
immediately as before) a 4-second grace window before trusting it enough
to announce: if a manual or virtual override arrives in that window, the
real fix's verdict is dropped entirely and never spoken. If nothing
overrides it, the app falls through to its normal (already-fixed in v686)
behavior and tells the truth about the real position. Caught and fixed a
real bug in this fix itself before shipping — an early version could
re-arm the grace window forever if no spoof ever arrived, silently never
announcing anything — via an expanded state-machine simulation covering
that exact case.

## 2026-09-25 — v685's coverage-announcement fix was incomplete (v686)

User reported v685 still spoke the false "Limited chart data" warning
while spoofing a Penobscot position, even though Auto Route worked fine
once the app had settled in. Root cause of the gap: v685 gated its
"is this read trustworthy yet" decision on a fixed ~6-second retry
window (borrowed from an unrelated existing mechanism) — a real cold
load of hazard/navaid/named-place data can take longer than that on a
slower connection, so the fix gave up and spoke the false warning right
before the data actually finished loading, then never re-checked again
(no further position update ever arrived to trigger it).

Replaced the timing guess with the real signal: whether
`Query.hazards`/`namedPlaces`/`navaids` have actually populated yet.
While they haven't, the app just keeps quietly re-checking every 2s —
for as long as it takes — with a generous ~30s backstop in case the
load has genuinely failed for good, after which it falls through to
the original bounded retry-and-announce behavior. Re-verified with an
expanded state-machine simulation: silent through a simulated 20-second
slow load that resolves to full coverage, still eventually speaks up
once for a genuine total failure, and still speaks immediately (no
added delay) for a real mid-voyage coverage loss after a normal start.

## 2026-09-25 — Fix the confusing startup coverage announcement (v685)

User reported hearing "Limited chart data here — Auto Route and Re-route
are unavailable; Sketch still works" on a normal launch while testing a
Penobscot Bay position — it should have "just worked" silently. Root
cause: the app's very first coverage check can run before hazard/navaid/
named-place data has finished loading, reading as degraded even sitting
in the middle of full coverage; that false read got spoken immediately,
then ~2s later a second, equally confusing "Chart data available" message
fired once the data-load race resolved on its own. Fixed by not trusting
a coverage read for *speaking* purposes until it's either unambiguously
'core', already settled once before, or has survived the existing retry
window — the on-screen badge still updates in real time regardless, only
the announcement is held back. A real mid-voyage loss of coverage after
a normal start still speaks up immediately, no added delay — verified via
an isolated state-machine simulation covering both cases plus recovery.

Also trimmed the separate "you're outside coverage" message (heard when
a position resolves nowhere in range at all) to drop its "Casco Bay and
Piscataqua are also covered" line, since this release ships Penobscot Bay
only — kept the part explaining *why* Rockland Harbor / Penobscot Bay is
worth the demo position (History, Geology, Anchorages, and more).

## 2026-09-25 — Paintings table button styling (v684)

The "List" button that opens the All Paintings table now reads "List
Paintings" and matches the same brass tile look (background, border,
text color, hover state) as Routes/Tracks/Samples next to it — it was
missing from the shared button-styling selector, so it had been
rendering in the bare browser default instead of the app's own chrome.

## 2026-09-25 — Paintings table: thumbnails (v683)

Follow-up to v682's "All Paintings" table: the Image column now shows an
actual 72px thumbnail of each bundled reproduction, not just a "View"
text link — still a clickable link straight to the full image in a new
tab, table stays open. Lazy-loaded so opening the table with all 14
entries doesn't fetch every image at once.

## 2026-09-25 — Paintings mode: "All Paintings" table (v682)

Quick, dismissible reference table for Paintings mode — a "📋 List"
button appears next to Routes/Tracks/Samples only while in that mode,
opening a modal table of every entry (title, artist, year) with a
direct link to each one's bundled image. Clicking the dimmed backdrop
outside the table closes it, same convention as every other modal in
the app; clicking a link inside it doesn't (rows stop the click from
bubbling to the backdrop). Framed as a "for now" quick add — a fuller
per-entry-marker experience already exists via the map itself.

## 2026-09-25 — Three more Penobscot Bay paintings (v681)

Iconic Painting mode: added three more Fitz Henry Lane works depicting
Penobscot Bay proper, nearly doubling the count of paintings actually
set on the bay itself (Owl's Head + the original Castine + the two
Camden views → adds two more Castine views plus a Penobscot River-mouth
scene). *Castine Harbor* (1852, Portland Museum of Art) — fishermen
unloading catch on a rocky island with Dice Head Light beyond. *Castine,
Maine* (1856, Museum of Fine Arts Boston, aka "Castine from Fort
George") — a wide hilltop view down over the harbor town. *Lumber
Schooners at Evening on Penobscot Bay* (1863, National Gallery of Art)
— two schooners becalmed at dusk near the mouth of the Penobscot River.
All three verified public domain (CC0/PD-old, confirmed via Wikimedia
Commons license metadata, not just the museum page) with real bundled
images, same policy as every other entry in this mode. Sourced from the
Fitz Henry Lane Online catalogue raisonné; a fourth candidate (Farnsworth
Art Museum's "Owl's Head Light, Rockland") was found and well-documented
but has no legally available image anywhere, so left out under the
mode's image-required rule.

## 2026-09-25 — land.geojson dedup-pipeline fix (script only) + a real snap-point bug (v680)

Follow-up to v678's Perry Creek/Vinalhaven false land-crossing flag (a
`preprocess/extract_land.py` bug: centroid-based dedup let a coarse
whole-island chart outline stand in for a real navigable notch a
harbor-scale chart shows as open water). Rewrote the script's dedup to
clip each chart tier's LNDARE polygons against a union of every finer
tier's own official M_COVR chart-coverage footprint (the same mechanism
real ECDIS software uses to compile overlapping multi-scale charts),
verified correct against the raw NOAA ENC source data directly.

**Not yet shipped as data**: running the fixed script over the full
coast produces genuinely more accurate land geometry (e.g. North Haven's
landmass goes from 83 to 272 vertices — far more real detail, not just a
different simplification), but that extra detail exposed a real gap in
the router's pathfinding around tight, real harbor entrances — 4
previously-solid routes (Fox Islands Thorofare, North Haven→Stonington,
Portsmouth→Bar Harbor, Rockland→Isle au Haut) started failing against it.
That's core A*/visibility-graph work, out of scope for this pass — the
corrected script ships now, documented and tested on its own, but
`www/data/land.geojson` itself stays as-is (original artifact still
present) until the router side gets its own dedicated pass.

**A real bug found and fixed along the way, shipped now regardless**:
`Query.snapToNavigableWater`'s "move a too-shallow/on-land point to the
nearest clear water" search picked the *first* clear point found, with
no check that it was actually reachable from — a point can be real,
charted, obstacle-free water and still sit in a small, mostly-enclosed
pocket that leaves the router with no escape route. Now prefers a
candidate that stays clear a bit further out along the same bearing too,
falling back to the old behavior if nothing better is found. Verified
against the full router/hazard/query test suites — zero regressions.

## 2026-09-24 — Fix the active-region hazard-checker bug itself (v679)

Follow-up to v678 below: that entry found but didn't fix the root cause —
`Query.landBlocks`, `Router.classifyFallbackSeg`, and the route hazard
checker (`_findRouteHazards`/`_checkRouteHazards`, behind the "0 hazards"
popup and the routes panel's hazard badges) all silently check whatever
chart region happens to be active, with no signal when that region
doesn't actually cover the route being checked. Added coverage awareness
using the app's own existing `Query.coverageLevelAt` (already used to
gate the live AutoRoute/Reroute buttons, just never wired into these):
`classifyFallbackSeg` now returns a `coverage` field ('core'/'land'/
'none'), and `_findRouteHazards`'s result carries a `.coverage` summary
across the whole route. When coverage isn't 'core', `_checkRouteHazards`
now says so explicitly — "couldn't check for hazards, no chart data
loaded for this area" — instead of silently reporting all-clear, and
does so regardless of the `silent` flag used for routine auto-checks,
same reasoning as the existing AutoRoute coverage gate: an unverified
route is a safety issue, not a cosmetic one. The routes panel now shows
a "? unverified" badge on any route with no hazard badges whose coverage
wasn't actually 'core', so a clean-looking row can't be mistaken for a
checked one. Verified live against the exact failure this replaces:
before the fix, switching the active region away from a route's real
area made a route with 3 real charted rocks report 0 hazards; after,
it reports coverage 'none' and refuses to claim it's clear. Confirmed
against the existing router/hazard/query test suites (all passing) and
manually reproduced/fixed live in a local build before shipping.

## 2026-09-23 — A real hazard-checker bug, and the rock field it was hiding (v678)

Follow-up to v677 below: user flagged a specific land crossing on that same
route, which led to finding a much bigger problem. The app's land/hazard
checker (`Query.landBlocks`, `classifyFallbackSeg`) checks against whichever
chart region happens to be active in a browser's `localStorage`, not the
region a route actually needs — with the wrong region active (or none
loaded), it silently reports zero crossings and zero hazards regardless of
the real route. This had been quietly producing false "verified safe"
results, including for v677's own SP008 fix below: that fix was never
actually checked against real chart data, and the route it shipped ran
straight through a genuine 19-rock field off Crotch Island — the same
danger originally reported, not actually fixed.

Rebuilt the SP008 approach/departure for real this time: followed the
actual charted/buoyed channel (Field Ledge, Crotch Island, Moose Island
Rock, Peggy's Island Ledge buoys) into a genuinely dense ledge field
beyond it (Merchant Row area), then computed a safe thread through the
raw charted rock positions via a grid/A* search, simplified, and verified
segment-by-segment — both against the app's own checker (with the correct
region now loaded) and independently against the raw NOAA ENC source data
directly. Also found and fixed a second real bug on the same route: a
waypoint in the Burnt Coat Harbor loop sat exactly on Burnt Coat Harbor
Lighthouse's charted rock. A land-crossing sweep also flagged the older
Rockland–Perry Creek leg (reused by 3 other sample routes); that one
turned out to be a chart-data pipeline artifact, not a real hazard —
`extract_land.py`'s dedup let a coarse-scale whole-island outline stand
in for a real navigable notch the actual harbor-scale chart shows clearly
— confirmed via the same raw-chart cross-check and left unchanged.

## 2026-09-23 — Rockland to Hadlock Cove: dangerous reroute fixed (v677)

User reported skull-and-crossbones and yellow-triangle hazard markers, and
red-highlighted segments, on their saved "Rockland to Hadlock Cove (3
overnights)" sample route. Root cause: the user had re-tagged the second
overnight stop themselves (via the app's own Overnight-tag + Reroute
feature) to a new spot near Crotch Island, off Stonington — the resulting
AutoRoute reroute threaded a real path directly through a charted rock
field there (15 hard hazards + 1 obstruction within 100 yds). Not a UI
glitch; a genuinely dangerous route.

Fixed by keeping the user's preferred overnight location (their
self-placed search pin, "SP008") but rebuilding the two connecting legs
around it from scratch and re-verifying live with the app's own hazard
checker: zero hard or soft hazard flags, cleaner than the original
Stonington-harbor routing (which had carried 10 soft/shallow warnings).
Applied to both the user's live saved route and the repo's
`curated_routes.json` sample data, so new installs get the safe version
too.

## 2026-09-23 — Developer docs

Audited developer documentation for staleness: found `CHANGELOG.md`
itself 744 commits/4.5 months stale (see the header note above), and
`RECENT_CHANGES.md` asserting a "current version" 350 versions out of
date. Fixed both, and corrected `www/developers/index.html`'s
descriptions of each (it had been overselling both as more current than
they were). No app version bump — docs only, nothing shipped to users.

**Going forward**: per direct instruction, this file (and any other doc
whose claims a change makes stale — README.md, SPEC.md, the developers
page) gets updated as part of the change itself, not as an occasional
catch-up pass like this one.

## 2026-09-18 to 2026-09-23 (v649–v676)

**Route movies.** Replaced the old interactive "tap through this tour
yourself" onboarding for sample routes with auto-playing, narrated
"▶ Watch" walkthroughs — real map panning/zooming to the destination, a
click into that route's actual History and Geology write-ups (~25-word
summaries of the real content, not a generic mode-announcement), then the
route itself plotted and sailed via the same 10-second boat-preview
animation the app's own Preview/Animate buttons use. Narration is
pre-rendered via Piper (local neural TTS), not live `speechSynthesis` — a
real, confirmed Chrome bug (`cancel()` immediately followed by `speak()`
can silently wedge the speech engine) made live narration unreliable.
Closes with a reference table of all map modes. 6 sample routes now have
a movie, including a new multi-night one (Rockland → Perry Creek →
Stonington → Burnt Coat Harbor → Hadlock Cove, 3 overnights, 4 harbors).

**Iconic Painting map mode.** A new mode showing real, public-domain
historic paintings at the exact spot each one depicts — Fitz Henry Lane,
George Bellows, Rockwell Kent, Thomas Cole. Deliberately
public-domain-only (excludes still-copyrighted work like the Wyeth
family's) so every entry ships a real embedded image, fully offline, no
exceptions.

**Content gaps filled**: Anchorages, History, Geology, and Island Info
modes had real coverage gaps — nothing between Owl's Head and Port
Clyde, and nothing at all yet for Casco Bay (unlocked for real use via
the existing `?dev=1` flag) — filled with real, sourced entries in both
areas.

**A real UI bug fixed**: the zoom slider and pan (d-pad) controls could
render on top of each other — the two were independently-positioned
elements kept apart by a JS function that wasn't wired to every place
they get hidden and re-shown (exiting edit mode, exiting route preview,
toggling Underway off). Restructured so they're flex children of one
wrapper with a real CSS gap — the overlap is now structurally impossible
rather than dependent on the right JS having run recently.

## 2026-09-10 to 2026-09-18 (v587–v649)

**Routing-reliability overhaul.** The router, GPX export, marker icons,
wake lock, hazard clustering, and waypoint storage were split out of the
monolithic `app.js` into their own modules. Added a curated-routes
database and bulk-delete for auto-generated waypoints (with an incident
write-up in `INCIDENTS.md` after a real SP*-prefixed-waypoint delete bug
was found in the wild). Fixed a real gap where the fallback-warning
banner (shown when AutoRoute can't find a safe path) never appeared on
the two *direct* AutoRoute entry points, only the re-route path.

**Multi-region chart storage**: downloaded regions no longer evict each
other from IndexedDB — previously downloading a second region's data
could silently wipe the first.

**Webcams map type**: shipped, then reverted after real-world use — the
link-out-only cams (no embeddable image) "didn't work very well." A
persistent duplicate/ghosted-tile bug in the since-removed Low-Tide
Aerial mode got one serious fix attempt (disabling Leaflet's zoom
animation) that didn't fully resolve it; that mode was later dropped.

## 2026-09-01 to 2026-09-10 (v483–v587)

Island ownership/access became a live link-out lookup (town/parcel
status + a link to Maine's own parcel map) rather than nothing at all.
Fixed a real service-worker gotcha found the hard way: `sw.js`'s *own*
bytes need to change every release (its `@version` comment) or the
worker silently refreezes on whatever it last installed, even when
every other file changed — this had been quietly stopping recent CSS/UI
fixes from ever reaching real devices. Fixed an offline-region-merge bug
where coordinate-only deduplication let named features (harbors,
passages) accumulate up to 17× duplicates across repeated downloads of
the same region. Search fixes: "Hurricane" as a destination query, two
missing charted islands.

## 2026-08-16 to 2026-08-31 (v387–v483)

**The auto-routing rewrite** — the biggest single body of work in this
window: coastal standoff distance, a real head/mouth place-name resolver
("head of Somes Sound," and auto-resolving bare river/creek names to
their mouths), long-range passage
decomposition (depart/transit/arrive) for routes over 20nm, and a
parameterized pipeline for building a brand-new chart region from raw
NOAA/source data end to end — used to build the Casco Bay and Piscataqua
regions. Several real, user-found routing bugs fixed along the way
(wrong search cone on long legs, an unchecked leg-splice that could
still land on a "successful" route crossing land).

Also: hazard-marker clustering into readable blobs in crowded areas
(with two real performance bugs found and fixed — an O(n²) hang and a
DOM-node-count blowup), a fallback-warning accuracy fix, a Clear Screen
button, hover tooltips added to every button in the app, and scrollable
document-marker popups.

## 2026-07-22 to 2026-07-28 (v330–v341)

Optional Google Drive backup for saved Routes/Tracks — the first version
was one-way sync and caused a real data-loss incident within days;
replaced with a proper bidirectional merge (tombstones, conflict copies)
the same week. Directional route/track search ("from X to Y"). Overnight
stops: any route waypoint can be tagged as an overnight stop, with a
day-by-day leg breakdown using actual routed (not straight-line)
distance. Swipe-to-close and drag-to-reposition for floating panels. A
live heading/speed direction-of-travel ray. A round of UI fixes (bigger
focus button, collapsible transcript, max-zoom blank-tile fix). Screen
wake lock toggle. Rearrange mode for dragging UI elements out of the
way. Remembering the last-open route/track across reloads (later
reverted — see v403 in the 2026-08-16 block above, which replaced it
with "never auto-show anything stale on launch" after 15 old test
routes were found cluttering a real screen).

## 2026-05-15

### Chart Data
- Extended chart area from Rockland/Vinalhaven to **Mt. Desert Island / Frenchman Bay** — 16 new ENC cells (rows E–G of ME2 grid); hazards 4,685→8,377, navaids 214→373, named places 534→944
- Added `backfill_light_names.py` preprocessing script to name unnamed NOAA ENC lights from OSM/Overpass and a manual overrides file
- Named lights from OSM: Two Bush Island Light, Deer Island Thorofare Light Station, Matinicus Rock Light Station, Blue Hill Bay Light, Bear Island Light Station, Egg Rock Light Station
- Named Rockland Breakwater Light via manual override (NOAA ENC OBJNAM is blank for this light)
- Restored light characteristic strings (e.g. `Fl(1) W 5s`), height, and range to navaid data — these were dropped when the pipeline was re-run; `extract_navaids` now builds characteristics from S-57 LITCHR/SIGPER/SIGGRP attributes
- Bumped service worker cache to v8 to force fresh navaid data on all clients

### Map Interaction
- Tapping a navaid marker now also prints the spoken text (name, bearing, distance) in the response window
- Tapping a hazard marker in the course map now speaks and prints its label and range/bearing from current position
- Hazard markers in radius queries now appear on the tile map (amber markers), with tap-to-speak
- Marker text window uses numeric/symbol format (`022° M, 0.3 nm`); speech uses words (`bearing zero two two degrees magnetic`)

### Voice Commands
- Added `LIST_OBJECTS` command ("list objects", "what can you find") — enumerates queryable object types without requiring a GPS fix
- Hazards-in-radius and navaids-in-radius queries now speak at most 2 items before "Plus N more"; full list still shown in text window
- Hazards-on-course speech also capped at 2 items before "Plus N more"

---

## 2026-05-13

### Voice Commands
- Added `NAVAIDS_IN_RADIUS` query: "buoys within half mile", "lights within 1 nm", etc.
- Navaid radius map: colored circle markers by chart color (red/green/white/amber), tap marker to hear name, bearing, and distance
- Tapping navaid map marker shortens text window to header only; detail spoken on tap
- Fixed navaid radius parsing: accept `mi` abbreviation and `with` as synonym for `within`
- Fixed `parseRadius`: check fractions before `mi` regex to prevent `1/2` → `2`
- Bumped service worker cache to v7

### App
- Added Piscataqua region (Portsmouth/York area)
- Fixed offline flow and added guided onboarding for first-time users
- Updated docs: Piscataqua region, navaid queries, GPS priority, onboarding flow

---

## 2026-05-12

### Map
- Switched mini-map to ESRI satellite imagery; standalone mode always uses ESRI satellite
- Added "Where Am I" map view showing current position
- Pre-cache satellite tiles during Route download for offline map use
- Fixed map zoom: call `invalidateSize` before `fitBounds`

### Queries & Parsing
- Added restricted areas, overhead cables, and light characteristics to chart data
- Fixed `bearing to west entrance to X` — directional parsing in `bearingToPlace`
- Fixed cascading alias expansion in `normalizePlaceName`
- Fixed oval compass rose icon aspect ratio

### App & PWA
- Added `?demo` mode for screen-recorded demos
- Support ngrok URLs as server mode for PWA install
- Added `apple-touch-icon` and `apple-mobile-web-app-title` for iOS PWA install
- Clarified that hosted PWA is fully offline after initial setup
- Updated docs for ngrok mode, PWA install, and new features

---

## 2026-05-11

### Voice Commands
- Added `HAZARDS_ON_COURSE` query: check a planned route between two named places for hazards
- Added `HAZARDS_ALONG_ROUTE` query: check a named OpenCPN route for hazards
- Added server-side course-hazards endpoint to fix data coverage gaps
- Added "Open in OpenCPN" button for course hazard results
- Handle directional place qualifiers: "west end of X", "eastern entrance to X"
- Added place disambiguation: "Crow Island, Cranberry Isles" resolves to the correct one
- "Where am I" now describes position relative to nearest landmark

### Map
- Added bearing map view: Leaflet map with position, destination, and connecting line
- Show map on phone using OpenStreetMap tiles when no server is available
- Fixed course-map quadrilateral and deduplicated route waypoints
- Fixed "Where am I" falling back to raw coordinates

### Display
- Bearings displayed as numbers (`241° M`) in text, spoken as words ("two four one degrees magnetic")

### App & PWA
- Added standalone hosted app with pre-built regions and GitHub Pages deployment
- Added cruise profiles: Penobscot Bay and Casco Bay
- Added one-tap Route download with gzip compression
- Added `/connect` page with QR code for easy phone setup
- Added first-time welcome message with getting-started instructions
- Added server-side place lookup to fix ambiguous names (e.g. Southwest Harbor)
- Prefer town/harbour labels when multiple features share a name
- Fixed manifest `start_url` for PWA install from both localhost and GitHub Pages
- Reload data from IndexedDB after route download so queries work immediately
- Fixed "View on map" links across platforms

---

## 2026-05-10

### Initial release
- AudioChart nautical navigation PWA: voice queries for hazards, bearings, navaids, and position
- Offline-first architecture using IndexedDB for chart data storage
- Offline prep: download chart data for a radius; additive multi-area coverage
- Manual test position input (coordinates or place name)
- Remove Web Speech API mic button; use native keyboard voice input
- Fix fuzzy place name matching (substring containment length ratio)
- Silence noisy server retry messages
