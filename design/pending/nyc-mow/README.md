# New York mows the lawn: where I am and what's next (saved 2026-12-26, before a restart)

## Where I am
- Phase 1, Manhattan, is done. The user said "Publish it" in the NYC window. v1366 = commit 9778b8bf, pushed to main; the Pages deploy succeeded.
- At the time of saving, GitHub said:
  - Deploy to GitHub Pages: completed success
  - CI: completed success
- All 1,670 stops were flown. There is no list of stretches still to refly.

## Phase 2 (branch nyc-streets-2): paused 2026-12-26 about 16:05, the user closing the laptop
- v1366 is live and checked. "Start all of it": Brooklyn, Long Island City, New Jersey, 12 districts. Publishing needs the user's yes in the NYC window.
- Built: walls, frame houses, brownstone rows, porches (www/js/nycwalls3d.js drawOther, PLACES), house_walls.py and fit_streets.py for bk qn nj, parked cars, sidewalks kept off other roads (streets3d.js onRoad), dryPits, grey paving, tower roofs, districts let go at 6500 m, street files asked for again.
- The route is now 3,157 stops (3,463 before the streets with no houses were taken out).
- **Flown, 2,214 (counted from the pictures; the last turn was stopped before it wrote its log):** jersey-city 66, hoboken 105, jc-west 193, nj-weehawken 336, nj-fort-lee 507, bk-heights-dumbo 134, bk-red-hook 82, bk-downtown 268, bk-sunset-park 335, all whole; bk-bed-stuy 0-187.
- **Left, 943:** bk-bed-stuy 188-412, bk-williamsburg 215, qn-long-island-city 503. Carry on with scripts/flyp2.mjs (already set to these); log in flyp2.log, pictures in local/p2full.
- None of the p2full pictures has been looked at yet.

### To look into
1. Memory: performance.memory read 3.9 GB at Brooklyn Heights and 4.3 GB at Red Hook (garbage included; Manhattan peaked about 1.9). Take the true figure after a clean-up there, and bring it down.
2. Stalls: 6.2 s at jersey-city 31, 1.3 s at bk-sunset-park 106 and 130, all with 7 GB or more of swap in use. Fly those again on a quiet Mac.
3. Take London's showStreets change (4f035117: LOD clumps not in the one-a-frame queue) when it reaches main, then run stall.sh on New York. Don't write a second fix.
4. After the pictures: fixes, all the tests, CHANGELOG and version, before-and-after pictures, then ask to publish.
5. Quality Patrol: New York's list is 8cf502d6 on nyc-patrol, sent to San Francisco. Add Brooklyn and New Jersey places with "hold": true later.
6. Guessed: which houses are frame, brick or brownstone, porches, shopping streets, parked cars. City building records (PLUTO; New Jersey's MOD-IV) would settle frame or brick: a download, needs the user's OK, not asked yet. The street tree census was asked once: don't ask again.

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
