# Talk to Claude: design (2026-12-07). NOT PURSUED

**Decision, same day:** "start with the How do I finder. Forget hooking up claude." The user didn't want any API cost. What was built instead is the offline **How do I…?** finder (v1236, `www/js/how_do_i.js`): a catalogue of controls searched in plain words, with Show me (flashes the control, opening its menu first) and Do it. Opened by the ❓ How do I… button, or "how do I …" / "where is …" / "?" in the command box. The design below is kept only for reference.


Asked: "a 'talk to claude' mode … If I forget how to achieve something with the UI, like plot a course,
or turn on radar, I want to be able to talk directly to claude to accomplish the thing. Then, it might be
nice to change the behavior permanently, from within the app. Then, Claude could ask me … whether I want
to make the change permanent."

## What it is

An optional module, off by default, switched on and off in **Screen ▸ Talk to Claude**. When it's on, a
request the regex parser (`www/js/parser.js`, intent `UNKNOWN`) can't handle goes to Claude, along with
anything said after "Claude, …". Claude then works the app **through the same actions the buttons use**,
and says which button it used, so the user learns the UI rather than depending on the assistant.

Examples:
- "turn on the radar" → `toggleRadar(on)` → "Radar's on. It's the 🌧 Radar button in Bird's-eye's top bar."
- "plot me a course to Hadlock Cove from here" → `autoRoute(from: here, to: "Hadlock Cove")`, and the
  router's own hazard warnings are reported word for word.
- "hide the buoys" → `setObjects(navaids: false)` → "Done. It's the Navaids box in the Objects panel."

Not in scope: Claude planning a route itself, editing chart data, or changing code from inside the app (see
Permanence below).

## Where it sits

```
 command box / hold-to-talk ──► parser.js ──(UNKNOWN, or "Claude, …")──► talk_claude.js (lazy-loaded)
                                                                           │  conversation + tool loop
                                                                           ▼
                                                      relay /claude (audiochart-ais Worker)
                                                           holds ANTHROPIC_API_KEY (wrangler secret),
                                                           rate limit, daily spend cap, origin check
                                                                           │
                                                                           ▼
                                                              Claude Messages API
```

- **talk_claude.js**: a new module, loaded only when the mode is turned on. Like the Bird's-eye armchair
  layer it must not be statically imported, so the app never pays for it otherwise. It runs a **manual
  tool-use loop in the page**. The tools are app actions that only the page can carry out, and a few need
  the user's yes first (below), so the loop lives where the actions are. That rules out a hosted agent.
- **The relay** gets one new route, `POST /claude`, on the existing Worker (`relay/ais/worker.mjs`). It
  forwards the request body to `/v1/messages` with the key added. The page never sees the key; GitHub
  Pages is public, so a key in the page would be anyone's. The relay pins the model, caps `max_tokens`,
  only accepts requests from the app's own origin, reuses the existing `RATE` limiter (tighter, say 20 a
  minute per address), and keeps a per-day spend counter that turns the route off at a set budget. The
  1101 outage (DO rows limit) means that counter should live in the Worker's cache/KV, not a Durable
  Object row per call.
- **Offline**: the mode says "Claude needs an internet connection; the command box still works" and gets
  out of the way. Nothing else in the app comes to depend on it (offline is a core requirement).

## Model and request shape

- `claude-opus-5-5` ($4 / $20 per M tokens; cached input $0.20/M), `effort: "low"`. These are short
  tool-picking turns, and low effort keeps them quick. On Opus 5.5, thinking can't be switched off (effort
  is the only control) and `tool_choice` `any`/`tool` returns a 400, so use `auto` with `strict: true`
  tools. `fallbacks: "default"` (beta `server-side-fallback-2026-07-01`) for refusals. A cheaper model
  (Haiku 5.5, $0.10 / $0.50) is the user's call once real use shows the cost.
- Cache the stable prefix (tool list + system prompt, ~4k tokens). Volatile state goes after the cache
  breakpoint: the current map mode, region, what's showing, the clock, whether Underway is on.
- Rough cost per request, 1–2 round trips: about **1–2 cents**.

## Tools (first set)

Each is a thin wrapper over the code a button or parser intent already runs, so behaviour can't drift
from the UI. Every result says what changed **and where the control lives**.

| Tool | Wraps | Needs a yes first |
|---|---|---|
| `setMapType(type)` | Map Type select | |
| `setObjects({navaids, hazards, depths, soundings, currents, labels})` | Objects panel boxes | |
| `toggleBirdseye(control, on)`: radar, clouds, currents, live, weather | Bird's-eye top bar | |
| `openPanel(name)`: routes, tracks, samples, waypoints, about… | toolbar buttons | |
| `showPlace(name)` / `search(text)` | SHOW_PLACE / Search | |
| `autoRoute(from, to, via?)` | AUTOROUTE_TO_PLACE / multi-stop | yes, shows the route first |
| `followRoute(name)` / `startVirtualJourney(name)` | FOLLOW_ROUTE / VJ | |
| `setUnderway(on)` / `clearScreen()` | switch / CLEAR_SCREEN | |
| `ask(question)`: depth here, nearest hazard, bearing to… | the existing query intents | |
| `deleteWaypoint` / sync / import | (not given to Claude in v1) | n/a |

A request that no tool can do gets an answer like "There's no control for that yet; want me to note it as
a change request?" (see below), never a guess.

**Navigation safety.** Routes come only from the app's router, with its hazard checks. Claude repeats the
router's warnings exactly and never says a route is safe. While Underway is on, it answers briefly and
never moves the map out from under the user without being asked. This follows "Narration must be true"
and "AutoRoute narration minimal".

## Permanence: "make that the way it works"

Two kinds, kept apart on purpose:

1. **Preferences and shortcuts, which the app can change itself.** They're stored in a small prefs record
   (localStorage, and carried by the Drive sync so they follow the user between devices):
   - start-up defaults ("always open Bird's-eye with radar on")
   - phrases ("'show weather' means radar + clouds")
   - layout defaults (where the Objects panel and Underway switch go, which panels start shrunk)

   A **Shortcuts & defaults** list in Screen shows every one, with the date it was made and the words
   that made it, and an undo for each. Claude can add to it only after the user says yes.
2. **Changes to the app itself, which the running app can't make.** Claude writes a short change request
   (what was asked, what happened, what's missing), and the user can send it as a GitHub issue on the
   repo (sent from the relay, with the user's consent shown first) or copy it. Those are picked up in a
   Claude Code session like any other request.

**When Claude asks** (the open question in the request): **once, right after the second time** the same
kind of request is carried out (matched by tool + arguments, not wording), and only when Underway is off
and no route is being followed. It's one short line, "You've asked for radar at start-up twice. Make that
the default?", with Yes / Not now / Never for this. "Never" is remembered. Nothing is asked during a
virtual journey, a tutorial, or a demo recording.

## Privacy

What's sent: the request text, the tool results, and a summary of app state. **Position is only sent when
the request needs it** ("from here", "depth here"), and the first time that happens the app asks. The
privacy policy (`www/privacy/`) needs a section for this before the mode ships: what goes to Anthropic,
that it's off by default, and how to turn it off.

## Phases

1. Relay `/claude` route with key, origin check, rate limit and spend cap; tested with curl.
2. talk_claude.js with read-only and display tools (map type, objects, Bird's-eye toggles, panels, show
   place, ask). The Screen switch. Its transcript goes in the existing transcript area.
3. autoRoute / follow / VJ tools with the show-then-confirm step.
4. Prefs record + Shortcuts & defaults list + the "make it the default?" ask.
5. Change requests to GitHub issues.

## Open questions for the user

- The monthly spend cap for the relay route (suggest $10 to start).
- Whether to let Claude speak its replies with Piper, or text only.
- Whether change requests should go straight in as GitHub issues, or into a list in the app first.
