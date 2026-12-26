Paused 2026-12-26. The Quality Patrol (v1369) is finished and tested for San Francisco, New York and Boston; not published. The user has been
asked and hasn't answered: three cities now, or London's v1368 first and then all four together. Don't push without their yes.
Three now: fetch; take the next free number (v1368 if London still isn't live); quick tests; push; check the deploy and the live files; tell the Command and London windows.
London first: once v1368 is live, merge main, take design/patrol/london.json from a2a92fff (quality-patrol-london), `patrol: true` for london in
regions3d.js, rebuild all four rounds (build_patrol.py), fly and look at London (check.mjs; its five hover views haven't been seen), compare
smoothness, show the user, ask again. Not checked anywhere: how the voice sounds.
tools/: heavy.sh (waits for the shared lock), perf.mjs (smoothness with and without her), four.sh (page-load test), sheet.sh. Their paths point at an old temporary folder.
