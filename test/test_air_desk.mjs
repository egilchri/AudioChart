// The relay's sharing out of adsb.lol's daily allowance (relay/ais/core.mjs makeAirDesk, v1326), on a made-up day.
import { makeAirDesk, airPause } from '../relay/ais/core.mjs';
const tick = () => new Promise(r => setImmediate(r));   // (the made-up answer comes in before the made-up clock moves on)
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
function day(limit) {   // a made-up adsb.lol: `limit` asks a day, then 429
  const d = { t: 0, asks: 0, refused: 0 };
  d.desk = makeAirDesk({ clock: () => d.t, get: async () => {
    const left = Math.max(0, limit - d.asks), H = { 'x-ratelimit-limit': `${limit}, ${limit};w=86400`, 'x-ratelimit-remaining': String(Math.max(0, left - 1)), 'x-ratelimit-reset': String(Math.round(86400 - d.t / 1000 % 86400)), 'retry-after': '40000' };
    if (!left) { d.refused++; return new Response('', { status: 429, headers: H }); }
    d.asks++; return new Response(JSON.stringify({ ac: [{ hex: 'a1', lat: 40.7, lon: -74, alt_baro: 3000, gs: 200, seen_pos: 1 }] }), { status: 200, headers: H });
  } });
  return d;
}
const NY = [-74.35, 40.4, -73.6, 41], BOS = [-71.3, 42.1, -70.6, 42.6];
{ // two people watching New York all day, asking every 10 s
  const d = day(500); let shown = 0, n = 0, oldest = 0, first2h = 0;
  for (d.t = 1000; d.t < 86400e3; d.t += 10e3, await tick()) { const [a] = await Promise.all([d.desk.ask(NY), d.desk.ask(NY)]); n++; if (a.status === 200) { shown++; oldest = Math.max(oldest, a.body.aircraft[0].age); } if (d.t < 7200e3) first2h = d.asks; }
  console.log(`one bay all day: ${d.asks} asks, ${d.refused} refused, planes ${(shown / n * 100).toFixed(1)}% of the time, the oldest report ${oldest} s; ${first2h} asks in the first two hours`);
  ok(d.asks <= 500 && d.refused === 0, 'over the allowance'); ok(shown === n, 'planes gone part of the day'); ok(first2h >= 200, 'too slow at first');
}
{ const d = day(500); for (d.t = 1000; d.t < 86400e3; d.t += 10e3, await tick()) { await d.desk.ask(NY); await d.desk.ask(BOS); } console.log(`two bays all day: ${d.asks} asks, ${d.refused} refused`); ok(d.refused === 0, 'two bays over the allowance'); }
{ // looked at an hour in the morning, nobody till evening, then an hour more: the evening's quick too (an even spread would be 21 an hour)
  const d = day(500); let a = 0; for (d.t = 1000; d.t < 3600e3; d.t += 10e3, await tick()) await d.desk.ask(NY); a = d.asks;
  d.t = 50000e3; const idle = d.asks; for (; d.t < 53600e3; d.t += 10e3, await tick()) await d.desk.ask(NY);
  console.log(`an hour in the morning: ${a} asks; nobody looking: ${idle - a}; an hour in the evening: ${d.asks - idle}`); ok(idle === a && d.asks - idle >= 60, 'the evening slow, or asks with nobody looking'); }
{ // refused from the start: says so, and tries only now and then
  const d = day(0); let r; for (d.t = 1000; d.t < 7200e3; d.t += 10e3, await tick()) r = await d.desk.ask(NY); ok(r.status === 502 && /used up/.test(r.body.error), 'says why'); ok(d.refused <= 25, `hammering a refusal: ${d.refused}`); }
ok(airPause() === 30 && airPause({ limit: 500, remaining: 10, reset: 40000 }) === 900, 'pause');
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
