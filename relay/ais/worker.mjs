// The live-AIS relay as a Cloudflare Worker (see README.md). GET /vessels answers with the vessels heard in the
// bays; one Durable Object keeps one upstream connection to each feed (core.mjs FEEDS: AISStream, and Open Waters
// since v1011), opened by the first request and closed after a few minutes with nobody asking (AISStream allows 3
// connections per key, Open Waters 2 per personal token). Names, types and sizes are kept in the object's
// storage, since AIS sends them only every six minutes.
import { makeTable, subscription, corsHeaders, FEEDS, MAINE_BOXES, ARMCHAIR_BOXES, bboxOf, aircraftUpstream, trimAircraft, RAIL, railUpstream, trimTrains, trimMtaBuses } from './core.mjs';

const IDLE_MS = 5 * 60e3;
// The Durable Object's name carries the relay's version. A deploy doesn't restart a running object while its feed
// connections are open: it carries on with the old code (found at v1011 and again at v1019), so each release that
// changes the relay bumps this, and the new code starts at once in a fresh object. (Its kept names, types and
// sizes start again too; they come back within minutes, as AIS sends them every six.) 'penobscot' until v1011,
// 'bays' until v1019.
const RELAY_V = 1153;   // (v1153: Maine's bays only; the armchair bays moved to Ted's Birdseye's relay)
// Ted's Birdseye's relay (v1153: wrangler.toml [env.birdseye], ROLE 'birdseye', at birdseye-relay.<you>.workers.dev):
// its own hub for the armchair bays, named by its own version, bumped when its AIS code or bays change. Its
// trains and aircraft need no bump (their object keeps no connection). Boaters' relay: RELAY_V, above.
const ARMCHAIR_V = 1317;   // (v1317: London)

export class AisHub {
  constructor(state, env) {
    this.state = state; this.env = env; this.ws = {}; this.errs = {}; this.errAt = {}; this.lastAsk = 0; this.opened = 0;
    this.table = makeTable({ onStatic: (mmsi, st) => this.state.storage.put('s:' + mmsi, st) });
    this.ready = this.state.blockConcurrencyWhile(async () => {
      for (const [k, st] of await this.state.storage.list({ prefix: 's:' })) this.table.setStatic(k.slice(2), st);
    });
  }
  // which hub this is (v1153), told by the worker with the first request: Maine's (both feeds) or the armchair bays'
  // (AISStream only: Open Waters allows two connections a token, and Maine's hub and dev.mjs have them)
  feeds() { return FEEDS.filter(f => this.env[f.key] && (this.kind !== 'armchair' || f.name === 'aisstream')); }
  async openFeed(f) {
    if (this.ws[f.name] || Date.now() - (this.errAt[f.name] || 0) < 60e3) return;   // (a failed feed waits a minute)
    const r = await fetch(f.url.replace(/^wss:/, 'https:'), { headers: { Upgrade: 'websocket' } });
    const ws = r.webSocket; if (!ws) throw new Error(`${f.name}: ${r.status}`);
    ws.accept(); this.ws[f.name] = ws; delete this.errs[f.name];
    ws.send(subscription(this.env[f.key], this.kind === 'armchair' ? ARMCHAIR_BOXES : MAINE_BOXES));
    const dec = new TextDecoder();
    ws.addEventListener('message', e => {
      try { this.table.ingest(JSON.parse(typeof e.data === 'string' ? e.data : dec.decode(e.data))); } catch (_) {}
      if (Date.now() - this.lastAsk > IDLE_MS) this.close();
    });
    const gone = () => { if (this.ws[f.name] === ws) delete this.ws[f.name]; };
    ws.addEventListener('close', gone); ws.addEventListener('error', gone);
  }
  async open() {
    const feeds = this.feeds();
    if (!Object.keys(this.ws).length) this.opened = Date.now();   // listening since the first feed (re)opened
    await Promise.all(feeds.map(f => this.openFeed(f).catch(e => { this.errs[f.name] = String(e.message || e); this.errAt[f.name] = Date.now(); })));
    if (Object.keys(this.ws).length) await this.state.storage.setAlarm(Date.now() + IDLE_MS);
    if (!Object.keys(this.ws).length) throw new Error(Object.values(this.errs).join('; ') || 'no feed');
  }
  close() { for (const ws of Object.values(this.ws)) try { ws.close(1000, 'idle'); } catch (_) {} this.ws = {}; }
  async alarm() {   // a quiet bay sends little: close on the clock too
    if (Date.now() - this.lastAsk > IDLE_MS) this.close();
    else await this.state.storage.setAlarm(Date.now() + IDLE_MS);
  }
  // GET /trains (v1099): commuter trains from 511.org (core.mjs RAIL). Its own object (named 'trains'), which never
  // opens the AIS feeds; each railroad's answer is kept, in memory and storage, for its ttl, so however many ask,
  // the key stays inside 511's 60 requests an hour (the Cache API does nothing on workers.dev). The key stays here.
  async trains(req) {
    const now = Date.now(), errors = [], bbox = bboxOf(req.url);
    this.rail ??= Object.fromEntries(await Promise.all(RAIL.map(async r => [r.id, (!r.url && await this.state.storage.get('rail:' + r.id)) || null])));
    const lists = await Promise.all(RAIL.map(async rail => {
      const kept = this.rail[rail.id];
      if (kept && now - kept.at < rail.ttl * 1000) return kept.trains;
      if (rail.box && bbox && (bbox[2] < rail.box[0] || bbox[0] > rail.box[2] || bbox[3] < rail.box[1] || bbox[1] > rail.box[3])) return [];   // (v1154: only where she's looked for)
      if (!rail.url && !this.env.FIVE11_KEY) { errors.push(`${rail.name}: no 511 key`); return []; }   // (v1153: only 511's railroads need it)
      if (this.asking?.[rail.id]) return (await this.asking[rail.id]);
      (this.asking ??= {})[rail.id] = (async () => {
        try {
          const up = await fetch(rail.url ? rail.url() : railUpstream(rail.id, this.env.FIVE11_KEY), rail.url ? { headers: { 'User-Agent': 'AudioChart-relay', ...(rail.headers?.(this.env) || {}) } } : undefined);
          if (!up.ok) throw new Error(String(up.status));
          const text = rail.binary ? new Uint8Array(await up.arrayBuffer()) : await up.text();
          if (rail.binary) (this.diag ??= {})[rail.id] = { bytes: text.length, type: up.headers.get('content-type'), enc: up.headers.get('content-encoding') };
          const got = { at: now, trains: await (rail.trim || trimTrains)(text, rail, now) };   // (v1154: the MTA's protobuf)
          if (!rail.binary) try { const j = JSON.parse(text.replace(/^\uFEFF/, '')), d = j?.Siri?.ServiceDelivery?.VehicleMonitoringDelivery; (this.sample ??= {})[rail.id] = (Array.isArray(d) ? d[0] : d)?.VehicleActivity?.slice(0, 2); } catch (_) {}   // (?sample=1: what 511 sends, for checking)
          this.rail[rail.id] = got;
          // (v1219) only 511's railroads go to storage too: their key allows 60 asks an hour, so a restarted object must
          // not ask again at once. The others (the MTA's, PATH, the MBTA, Amtrak) stay in memory only, as /mtabus does:
          // writing each of their lists every 20-30 s used up Cloudflare's free 100,000 rows written a day (2026-11-28).
          if (!rail.url) try { await this.state.storage.put('rail:' + rail.id, got); } catch (_) {}   // (storage holds 128 KB a value)
          return got.trains;
        } catch (e) {
          errors.push(`${rail.name}: ${e.message || e}`);
          if (kept) kept.at = now - rail.ttl * 1000 + 60e3;   // (a failure waits a minute, then asks again)
          return kept?.trains || [];
        } finally { delete this.asking[rail.id]; }
      })();
      return this.asking[rail.id];
    }));
    let out = lists.flat().filter(t => t.line || t.dest);   // (on a run: core.mjs trimTrains; again here for answers kept from before v1099's filter)
    if (bbox) out = out.filter(t => t.lon >= bbox[0] && t.lat >= bbox[1] && t.lon <= bbox[2] && t.lat <= bbox[3]);
    const body = { t: now, trains: out.map(t => ({ ...t, age: Math.max(0, Math.round((now - t.at) / 1000)) })) };
    if (errors.length) body.error = errors.join('; ');
    if (new URL(req.url).searchParams.get('sample')) { body.sample = this.sample || null; body.counts = Object.fromEntries(RAIL.map((r, i) => [r.id, lists[i].length])); body.diag = this.diag || null; }
    return new Response(JSON.stringify(body), { headers: corsHeaders(req.headers.get('Origin')) });
  }
  // GET /mtabus?bbox= (v1186): New York's city buses, MTA Bus Time's vehicle positions, asked at most every 30 s (its
  // limit: one request each 30 s a key) however many ask; kept in memory only (the whole city's, too big for storage)
  async mtabus(req) {
    const now = Date.now(), bbox = bboxOf(req.url), h = corsHeaders(req.headers.get('Origin'));
    if (!this.env.MTA_BUS_KEY) return new Response(JSON.stringify({ t: now, buses: [], error: 'no MTA Bus Time key' }), { status: 503, headers: h });
    let err = null;
    if (!this.mbus || now - this.mbus.at > 30e3) {
      this.mbusAsk ??= (async () => {
        try {
          const up = await fetch(`https://gtfsrt.prod.obanyc.com/vehiclePositions?key=${encodeURIComponent(this.env.MTA_BUS_KEY)}`, { headers: { 'User-Agent': 'AudioChart-relay' } });
          if (!up.ok) throw new Error(`Bus Time ${up.status}`);
          const buf = new Uint8Array(await up.arrayBuffer());
          this.mbus = { at: now, buses: trimMtaBuses(buf, now), bytes: buf.length };
        } catch (e) { this.mbusErr = String(e.message || e); if (this.mbus) this.mbus.at = now - 15e3; }   // (a failure: again in 15 s)
        finally { this.mbusAsk = null; }
      })();
      await this.mbusAsk;
    }
    if (!this.mbus) err = this.mbusErr || 'no answer yet';
    let out = this.mbus?.buses || [];
    if (bbox) out = out.filter(b => b.lon >= bbox[0] && b.lat >= bbox[1] && b.lon <= bbox[2] && b.lat <= bbox[3]);
    const body = { t: now, buses: out.map(b => ({ ...b, age: Math.max(0, Math.round((now - b.at) / 1000)) })) };
    if (err) body.error = err;
    if (new URL(req.url).searchParams.get('sample')) body.diag = { bytes: this.mbus?.bytes, all: this.mbus?.buses.length, lastErr: this.mbusErr || null };
    return new Response(JSON.stringify(body), { headers: h });
  }
  async fetch(req) {
    if (new URL(req.url).pathname === '/aircraft') return aircraft(req);   // (v1219: in the one object, so one cache for every viewer)
    if (new URL(req.url).pathname === '/mtabus') return this.mtabus(req);
    if (new URL(req.url).pathname === '/trains') return this.trains(req);
    this.kind ??= req.headers.get('X-Hub') || 'maine';
    await this.ready;
    this.lastAsk = Date.now();
    let err = null;
    try { await this.open(); } catch (e) { err = String(e.message || e); }
    const snap = this.table.snapshot(Date.now(), bboxOf(req.url));
    snap.listening = Math.round((Date.now() - this.opened) / 1000);
    snap.feeds = Object.keys(this.ws);
    if (err) snap.error = err;
    return new Response(JSON.stringify(snap), { headers: corsHeaders(req.headers.get('Origin')) });
  }
}

// GET /aircraft?bbox=w,s,e,n: adsb.lol's aircraft in the box (core.mjs). No key. Answered in the trains' Durable
// Object (v1219), one for the whole world: each box's answer is kept 5 s in its memory, never in storage, and asks
// for the same box at once share one fetch. (Before, the Cache API, which does nothing on workers.dev: every viewer's
// ask went on to adsb.lol, which refuses a burst.) The
// pages send their bay's own box, so a few boxes serve every viewer.
const AIR = new Map();   // upstream url -> { at: last asked, j: last answer, jAt: when, p: the fetch under way, err }
function refreshAir(up) {
  const e = AIR.get(up) || AIR.set(up, { at: 0, jAt: 0 }).get(up);
  if (e.p) return e.p;
  e.at = Date.now();
  e.p = (async () => {
    try {
      const r = await fetch(up, { headers: { 'User-Agent': 'AudioChart Birdseye (egilchri.github.io)' }, signal: AbortSignal.timeout(8e3) });
      if (!r.ok) throw new Error(`adsb.lol answered ${r.status}`);
      e.j = await r.json(); e.jAt = Date.now(); delete e.err;
    } catch (err) { e.err = String(err.message || err); }
    finally { delete e.p; }
  })();
  if (AIR.size > 200) for (const k of [...AIR.keys()].slice(0, 100)) AIR.delete(k);   // (odd boxes don't pile up)
  return e.p;
}
async function aircraft(req) {
  const h = corsHeaders(req.headers.get('Origin')), bbox = bboxOf(req.url);
  if (!bbox) return new Response(JSON.stringify({ error: 'bbox=w,s,e,n needed' }), { status: 400, headers: h });
  const up = aircraftUpstream(bbox), e = AIR.get(up), now = Date.now();
  if (!e || now - e.jAt > 60e3) await refreshAir(up);   // (nothing fresh enough to show: wait for adsb.lol)
  else if (now - e.at > 5e3) refreshAir(up);   // (show what's kept now, and ask again behind it)
  const k = AIR.get(up);
  if (!k?.j || Date.now() - k.jAt > 60e3) return new Response(JSON.stringify({ error: k?.err || 'adsb.lol: no answer', aircraft: [] }), { status: 502, headers: h });
  return new Response(JSON.stringify(trimAircraft(k.j, bbox)), { headers: h });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), origin = req.headers.get('Origin');
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...corsHeaders(origin), 'Access-Control-Allow-Methods': 'GET' } });
    // (v1219) at most 120 asks a minute from one internet address (wrangler.toml [[ratelimits]] RATE; none in dev.mjs).
    // A viewer with Live on asks about 22 a minute; this stops only a script hammering the relay, so it can't use up
    // the account's spend limit and pause Live for everyone. The pages keep their last positions on a refusal.
    if (env.RATE) {
      const { success } = await env.RATE.limit({ key: req.headers.get('CF-Connecting-IP') || 'unknown' });
      if (!success) return new Response(JSON.stringify({ error: 'Busy just now: back in a moment' }), { status: 429, headers: { ...corsHeaders(origin), 'Retry-After': '60' } });
    }
    if (url.pathname === '/aircraft') return env.AIS_HUB.get(env.AIS_HUB.idFromName('trains')).fetch(req);   // (v1219: aircraft() runs in the trains' object)
    if (url.pathname === '/mtabus') return env.AIS_HUB.get(env.AIS_HUB.idFromName('trains')).fetch(req);   // (v1186: the trains' object, its one cache)
    if (url.pathname === '/trains') {
      return env.AIS_HUB.get(env.AIS_HUB.idFromName('trains')).fetch(req);   // (one object, so one cache: 511's 60 an hour)
    }
    if (url.pathname !== '/vessels') return new Response('AudioChart live AIS relay: GET /vessels', { status: 404 });
    if (!FEEDS.some(f => env[f.key])) return new Response(JSON.stringify({ error: 'no key' }), { status: 503, headers: corsHeaders(origin) });
    const armchair = env.ROLE === 'birdseye', fwd = new Request(req); fwd.headers.set('X-Hub', armchair ? 'armchair' : 'maine');
    return env.AIS_HUB.get(env.AIS_HUB.idFromName(armchair ? `armchair-${ARMCHAIR_V}` : `bays-${RELAY_V}`)).fetch(fwd);
  },
};
