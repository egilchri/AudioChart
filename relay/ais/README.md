# Live AIS relay

Bird's-eye's 📡 Live button (v986) shows the vessels in Penobscot Bay right now, from their AIS broadcasts.
The vessels come from two feeds: [AISStream](https://aisstream.io), and since v1011
[Open Waters AIS](https://openwaters.io/ais), which adds [AISHub](https://www.aishub.net)'s volunteer receivers.
On 2026-10-25 that added a few vessels in each bay that AISStream didn't hear, such as a boat off Isle au Haut and
three in Casco Bay. Neither feed accepts connections from a web page, because the key would be visible there. So
this small relay holds the keys, keeps one connection to each feed for both bays, and answers `GET /vessels` with
the vessels it has heard, as JSON. When both feeds hear a vessel, the newest report wins: AISHub's reports reach
Open Waters a minute or so late.

```json
{ "t": 1792782066063, "listening": 340, "feeds": ["aisstream", "openwaters"],
  "vessels": [ { "mmsi": "366000001", "name": "NORDIC FREEDOM", "lat": 43.86, "lon": -68.92, "sog": 11, "cog": 347.2,
                 "hdg": 347, "status": 0, "type": 80, "L": 183, "B": 32, "dest": "SEARSPORT", "age": 4 } ] }
```

- `core.mjs`: the vessel table, shared by both versions of the relay.
- `worker.mjs` and `wrangler.toml`: the relay as a Cloudflare Worker. One Durable Object holds the connections to
  the feeds. The first request opens them, and they close after five minutes with nobody asking. AISStream allows
  three connections per key, Open Waters two per personal token. A feed without a key is skipped. Names, types and sizes are stored, because AIS sends them only every six minutes.
- `dev.mjs`: the relay on this computer, for development. `--fake` makes up a few vessels in AIS's own message
  format, so it needs no key.

The app finds the relay at `RELAY_DEFAULT` in `www/js/ais.js`. You can point it elsewhere with
`?ais=<url>` on bay3d.html or with localStorage `audiochart-ais-relay`.

## Deploying (once)

1. Get an AISStream key: sign in at aisstream.io and create one under API Keys.
2. Get a free Cloudflare account, then from this folder:
   ```
   npx wrangler login
   npx wrangler secret put AISSTREAM_KEY      # paste the key; it never goes in the repo
   npx wrangler secret put OPENWATERS_KEY     # an Open Waters personal token (below)
   npx wrangler deploy
   ```
   When a release changes the relay's code, bump `RELAY_V` in `worker.mjs` before deploying. A running Durable
   Object keeps its old code while its feed connections are open, so the new version gets a fresh object.
   `/vessels?bbox=w,s,e,n` answers with only the vessels in that box (v1019).
3. Ted's Birdseye has a relay of its own (v1153), from the same code: `wrangler.toml`'s `[env.birdseye]`
   (`ROLE = "birdseye"`). It serves the armchair bays' AIS (SF, New York, Boston; AISStream only, since Open
   Waters allows two connections a token) and `/trains` and `/aircraft`. The boaters' relay keeps Maine's bays
   with both feeds. Bird's-eye releases deploy only this one, so boaters' Live AIS is never restarted by them.
   ```
   npx wrangler secret put AISSTREAM_KEY --env birdseye
   npx wrangler secret put FIVE11_KEY --env birdseye     # 511.org, for the SF trains (see below)
   npx wrangler secret put MBTA_KEY --env birdseye       # optional: lifts the MBTA's 20-a-minute limit
   npx wrangler secret put MTA_BUS_KEY --env birdseye    # MTA Bus Time, for New York's city buses (see below)
   npx wrangler deploy --env birdseye
   ```
   Bump `ARMCHAIR_V` (worker.mjs) when its AIS code or bays change; `RELAY_V` is the boaters' relay's only.
   An Open Waters personal token is free and never expires. It is minted with an Ed25519 key, `openwaters-key.pem`
   in this folder, which is git-ignored (the recipe is in the `POST /v1/keys` entry of
   https://ais.openwaters.io/openapi.json). Its terms: free for personal use, with each source credited.
   Open Waters asks to be emailed about anything bigger. The app shows the credit in the Live button's tooltip
   (`AIS_CREDIT`, www/js/ais.js).
3. Check it at `https://audiochart-ais.<your-subdomain>.workers.dev/vessels`. The first request opens the feed;
   ask again a minute later. If the subdomain isn't `egilchri`, set `RELAY_DEFAULT` in `www/js/ais.js`.

## Aircraft (v1098)

`GET /aircraft?bbox=w,s,e,n` answers with the aircraft in the box, from [adsb.lol](https://adsb.lol)'s open ADS-B API
(no key; ODbL, credited in the app as `ADSB_CREDIT`). adsb.lol allows 500 asks a day
from one address, so one desk (core.mjs `makeAirDesk`, v1326) shares them out for every viewer: only bays being looked at
are asked about, every 30 s at first, then what's left of the allowance spread over what's left of the day. Optional:
adsb.lol's free key gives 1,000 a day of its own (`npx wrangler secret put ADSBLOL_KEY --env birdseye`). `dev.mjs` serves it too, with real aircraft even under `--fake`.

## Trains (v1099)

`GET /trains?bbox=w,s,e,n` answers with Caltrain, SMART and ACE trains from 511.org (core.mjs `RAIL`), on a 511
Open Data key (free, https://511.org/open-data/token). Set it in a real terminal, since wrangler prompts for it:
`npx wrangler secret put FIVE11_KEY` (run from a non-interactive shell it silently stores an empty key). 511 allows
60 requests an hour, so one Durable Object (`trains`) keeps each railroad's answer for its `ttl`.
Amtrak's trains (v1121) come with them, from Amtraker (`https://api-v3.amtraker.com/v3/trains`, no key, asked every
2 min; core.mjs `trimAmtrak`), in the same shape plus `mph`.

`GET /mtabus?bbox=w,s,e,n` (v1186) answers with New York's city buses from MTA Bus Time's GTFS-realtime vehicle
positions (`https://gtfsrt.prod.obanyc.com/vehiclePositions`, key `MTA_BUS_KEY`, free from
https://register.developer.obanyc.com/): `{ t, buses: [{ id, route, dir, trip, lat, lon, brg, at, age }] }`, about
3,500 citywide at midday (480 KB of protobuf; core.mjs `trimMtaBuses`). Bus Time allows one request each 30 s a key,
so the `trains` object asks at most that often and keeps the answer in memory (too big for storage). `?sample=1`
adds `diag` (bytes, how many, the last error).

## Developing

```
node relay/ais/dev.mjs --fake                    # made-up vessels at http://localhost:8790/vessels
AISSTREAM_KEY=... OPENWATERS_KEY=... node relay/ais/dev.mjs   # the real feeds (either or both)
```
Then open `bay3d.html?ais=http://localhost:8790` from a local server.
