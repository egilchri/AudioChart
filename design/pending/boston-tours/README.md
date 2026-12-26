In progress, not published (paused 2026-12-26). Boston's two helicopter tours (v1367) are finished on claude/boston-218568 and every
test passed. The user has seen the pictures and was asked whether to publish; no answer yet. Do not push without their yes.
On a yes: fetch, merge origin/main (renumber if v1367 is taken), rerun the quick tests, push, confirm Deploy + CI + the live files,
tell the Command Window, update the project memory. Not checked: how the spoken names sound (USS, MIT, TD Garden); night.
After this: drawn streets for Boston (offered, not asked for).
The scripts here are copies of the test helpers; the paths in them (S=, W=) point at the old temporary folder and need changing.
fly.mjs flies a tour and takes pictures, f.sh/g.sh run it under the shared lock, order.mjs lists the sights' timing, heavy.sh runs the long tests.
