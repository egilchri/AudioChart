# New York mows the lawn: where I am and what's next (saved 2026-12-26, before a restart)

## Where I am
- Phase 1, Manhattan, is done. The user said "Publish it" in the NYC window. v1366 = commit 9778b8bf, pushed to main; the Pages deploy succeeded.
- At the time of saving, GitHub said:
  - Deploy to GitHub Pages: completed success
  - CI: completed success
- All 1,670 stops were flown. There is no list of stretches still to refly.

## Phase 2 (branch nyc-streets-2): flown and mended, not published (2026-12-27)
- All 4,370 stops flown, and every picture looked at. The first count (3,157) had 85 stops listed twice and had missed streets, because same-named streets in
  different towns were merged; uncovered.py found those. 76 "repeated" pictures were the doubled stops, not a slow camera.
- Mended: Fort Lee's lost buildings (lost_buildings.py), ground through roads (bay3d.js hAt, streets3d.js strip), streets past the last house
  (fit_streets.py trim), houses and streets standing in water (dry_banks.py; scripts/wet.mjs reads the ground as the app has it).
- Memory after a clean-up: 0.47-1.04 GB (Manhattan v1366: 0.86-0.99). Highest raw reading 2.0 GB.
- Jersey City's 6.2 s freeze did not come back in two more flights (longest 0.2 s). Which change did it wasn't isolated.
- Longest pauses elsewhere, 1.2-2.6 s, came with 7 GB or more of swap in use.
- Not mended: stray bits of service road in grass, some sheds over rail cuttings, scraps of ground beside expressways, no bridges over the small creeks.
- Publishing needs the user's yes in the NYC window. Boerum Hill replaced the West Village and Riverside Church in the patrol (both "hold": true).
- Not asked yet: city building records (PLUTO; New Jersey MOD-IV) to settle frame or brick: a download. The tree census was asked once: don't ask again.

## Memory and speed, as measured
- After a clean-up (HeapProfiler.collectGarbage, then Runtime.getHeapUsage): 0.86-0.99 GB. performance.memory includes garbage and typed arrays, so it reads higher.
- While loading, brief peaks of about 1.9 GB, over the 1.4 GB target (v1365: 1.4-2.1 GB).
- Helicopter flight 47-52 fps (v1365: 25-26). Standing views 61-62.
- Open: one 4.2 s stall in Midtown, not repeated in two more full passes, cause unknown.
- Only some of the picture sheets were looked through closely.

## What is here
- scripts/: the drone and test scripts, copied from the session scratchpad. Their paths still point at /private/tmp/claude-501/s/618649730987/scratchpad (S= in heavy.sh and others): change that if the folder is gone. Main ones: heavy.sh (the machine-wide turn, server, browser), nymow.sh + nymow.mjs (the drone), nyroute.py (makes the route), spots.sh, stall.sh, fly.mjs (tour frame rate), job9.sh (all the checks).
- nyroute.json: the drone's route. before_after.jpg: the pictures shown to the user.
- local/ (kept on this Mac, not in git): nycdata/ = the NYC Open Data downloads tower_walls.py and tower_parts.py need, and the picture sheets.
- Not copied: old/ (v1365, use git), the browser profile, shots.
