# New York mows the lawn: where I am and what's next (saved 2026-12-26, before a restart)

## Where I am
- Phase 1, Manhattan, is done. The user said "Publish it" in the NYC window. v1366 = commit 9778b8bf, pushed to main; the Pages deploy succeeded.
- At the time of saving, GitHub said:
  - Deploy to GitHub Pages: completed success
  - CI: completed success
- All 1,670 stops were flown. There is no list of stretches still to refly.

## Next
1. Check the CI run for 9778b8bf finished green (gh run list --branch main).
2. Not done yet: compare the live files with 9778b8bf (git diff --name-only 77bf4e3e 9778b8bf -- www, against https://egilchri.github.io/AudioChart/), and take a live picture (scripts/live.sh, live.mjs).
3. Tell the user v1366 is live, with those results.
4. Phase 2 (Brooklyn, Queens, New Jersey: 12 districts, 3,463 stops; Jersey City's plain towers) is the user's decision. Don't start it unasked.
5. Waiting on the user, asked once, don't ask again: OK to download the 2015 street tree census (NYC Open Data, about 65,000 Manhattan trees, roughly 5 MB estimated).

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
