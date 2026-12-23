// London's Underground, live from TfL's open data (v1322, "start on the live Tube trains"): where each train is.
// api.tfl.gov.uk needs no key and is asked straight from the page. TfL gives no positions: for each train, when she's
// due at each stop ahead, and in words about where she is ("Between Park Royal and Alperton", "At Platform"). Her
// service's path and its stops along it (www/data/rail/london-tube.json, design/rail/build_london_tube.py) put her on it:
// the words say between which stations, the time she's due how far along. trains3d.js then runs her on her track, as
// every train; tube3d.js draws her. No imports here: test/test_tube.js runs it as it is.
// "Powered by TfL Open Data. Contains OS data © Crown copyright and database rights."

export const TFL_CREDIT = 'London trains: Powered by TfL Open Data, contains OS data © Crown copyright and database rights';
// each line: TfL's colour, her cars, a car's length; deep: a deep-level tube train; face: her end's pattern
export const TUBE = {
  bakerloo: { name: 'Bakerloo line', col: '#b26300', cars: 7, len: 15.5, deep: 1, face: 'old', doors: [1.6, 0.8] },
  central: { name: 'Central line', col: '#dc241f', cars: 8, len: 16.0, deep: 1, face: '92' },
  circle: { name: 'Circle line', col: '#ffc80a', cars: 7, len: 16.1 },
  district: { name: 'District line', col: '#007d32', cars: 7, len: 16.1 },
  'hammersmith-city': { name: 'Hammersmith & City line', col: '#f589a6', cars: 7, len: 16.1 },
  jubilee: { name: 'Jubilee line', col: '#838d93', cars: 7, len: 17.4, deep: 1, face: '95' },
  metropolitan: { name: 'Metropolitan line', col: '#9b0058', cars: 8, len: 16.1 },
  northern: { name: 'Northern line', col: '#000000', cars: 6, len: 17.4, deep: 1, face: '95' },
  piccadilly: { name: 'Piccadilly line', col: '#0019a8', cars: 6, len: 17.2, deep: 1, face: 'old' },
  victoria: { name: 'Victoria line', col: '#039be5', cars: 8, len: 16.0, deep: 1, face: '95' },
  'waterloo-city': { name: 'Waterloo & City line', col: '#76d0bd', cars: 4, len: 16.0, deep: 1, face: '92' },
  // (v1324, "add the Elizabeth line and Overground") railways, not tubes: rail, her class of train (londonrail3d.js). TfL gives
  // no words for where these are, only times, mostly to the minute
  elizabeth: { name: 'Elizabeth line', col: '#6950a1', cars: 9, len: 22.1, rail: 345 },
  windrush: { name: 'Windrush line', col: '#dc241f', cars: 5, len: 19.6, rail: 378 },
  mildmay: { name: 'Mildmay line', col: '#0077ad', cars: 5, len: 19.6, rail: 378 },
  lioness: { name: 'Lioness line', col: '#f5a200', cars: 5, len: 20.1, rail: 710 },
  weaver: { name: 'Weaver line', col: '#823a62', cars: 4, len: 20.1, rail: 710 },
  suffragette: { name: 'Suffragette line', col: '#5bb972', cars: 4, len: 20.1, rail: 710 },
  liberty: { name: 'Liberty line', col: '#5d6061', cars: 4, len: 20.1, rail: 710 },
};
// ── where each train is ──
const metres = (a, b) => Math.hypot((b[0] - a[0]) * 111320 * Math.cos(a[1] * Math.PI / 180), (b[1] - a[1]) * 111120);
const norm = s => (s || '').toLowerCase().replace(/underground|\bstation\b|\bplatforms?\b.*$|\([^)]*\)/g, ' ').replace(/&/g, ' and ').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export function prepTube(j) {
  const byLine = {};
  for (const sh of j.shapes) {
    sh.cum = [0]; for (let i = 1; i < sh.p.length; i++) sh.cum.push(sh.cum[i - 1] + metres(sh.p[i - 1], sh.p[i]));
    sh.at = new Map(sh.s.map(([id], i) => [id, i])); sh.names = sh.s.map(([id]) => norm(j.stops[id][2]));
    (byLine[sh.l] ??= []).push(sh);
  }
  return { stops: j.stops, byLine, own: {}, alias: j.alias || {} };
}
function along(sh, d) {
  const c = sh.cum, n = c.length; d = Math.max(0, Math.min(c[n - 1], d));
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= d) lo = m; else hi = m; }
  const a = sh.p[lo], b = sh.p[hi], t = c[hi] > c[lo] ? (d - c[lo]) / (c[hi] - c[lo]) : 0;
  return { lon: a[0] + (b[0] - a[0]) * t, lat: a[1] + (b[1] - a[1]) * t, brg: (Math.atan2((b[0] - a[0]) * Math.cos(a[1] * Math.PI / 180), b[1] - a[1]) * 180 / Math.PI + 360) % 360 };
}
// TfL's words for where she is: { at } a station, { a, b } between two, { left } or { near } one; null if they don't say
export function whereWords(t) {
  let m; t = (t || '').trim();
  if (/^at platform$/i.test(t)) return { here: true };
  if ((m = t.match(/^between (.+?) and (.+)$/i))) return { a: norm(m[1]), b: norm(m[2]), raw: t };
  if ((m = t.match(/^(?:left|departed|leaving|departing) (.+)$/i))) return { left: norm(m[1]) };
  if ((m = t.match(/^(?:approaching|arriving at) (.+)$/i))) return { near: norm(m[1]) };
  if (/sidings?|depot/i.test(t)) return { yard: true };
  if ((m = t.match(/^at (.+)$/i))) return { at: norm(m[1]) };
  return null;
}
const told = p => Date.parse(p.timestamp) || 0;   // when TfL's station list with this prediction was made
const runTime = d => 22 + d / 15;   // (s between two stations d metres apart, start to stop: about 33 km/h over 1.2 km, as the Tube's average)
// where she's bound: some of her predictions leave it out ("Check Front of Train")
const destOf = P => P.find(p => p.destinationNaptanId)?.destinationNaptanId;
// one train from her predictions (soonest first): null if her place can't be told
export function placeTrain(T, line, P, now) {
  const rail = !!TUBE[line].rail, paths = T.byLine[line]; if (!paths || !P.length) return null;
  const W = P.reduce((a, b) => told(b) > told(a) ? b : a), w = whereWords(W.currentLocation), dest = destOf(P);   // (the newest of them says where she is)
  if (w?.yard) return null;
  // "Between Harrow and Wealdstone and Kenton": the names may hold an "and" of their own, so every split is tried
  const pairs = w?.a ? (() => { const s = norm(w.raw).replace(/^between /, '').split(' and '), o = []; for (let i = 1; i < s.length; i++) o.push([s.slice(0, i).join(' and '), s.slice(i).join(' and ')]); return o; })() : [];
  let best = null, bs = 0;
  for (const sh of paths) {
    let i = -1; const M = []; let miss = 0; for (const p of P) { const k = sh.at.get(p.naptanId); if (k == null && rail) { miss++; continue; } if (k == null || k <= i) break; i = k; M.push(p); }
    const n = M.length; if (!n) continue;
    const i0 = sh.at.get(M[0].naptanId), di = sh.at.get(dest); let sc = n * 10 - miss * 4 + (di == null ? -4 : di >= i0 ? (di === sh.s.length - 1 ? 7 : 6) : -30), seg = null, stop = null;
    if (w?.here) { const k = sh.at.get(W.naptanId); if (k != null && k <= i0) stop = k; }
    else if (w?.at) { const k = sh.names.indexOf(w.at); if (k >= 0 && k <= i0) { stop = k; sc += 4; } }
    else if (w?.left) { const k = sh.names.indexOf(w.left); if (k >= 0 && k < i0) { seg = [k, k + 1]; sc += 4; } }
    else if (w?.near) { const k = sh.names.indexOf(w.near); if (k > 0 && k <= i0) { seg = [k - 1, k]; sc += 4; } }
    else for (const [a, b] of pairs) { const ka = sh.names.indexOf(a), kb = sh.names.indexOf(b); if (ka >= 0 && kb > ka && kb <= i0) { seg = [ka, kb]; sc += 5; break; } }
    { const v = (P[0].towards || '').match(/via (bank|c)/i); if (v && sh.n.includes('→ ' + (/^b/i.test(v[1]) ? 'Bank' : 'Charing Cross') + ' →')) sc += 3; }   // (the Northern line's two ways through the middle: "via Bank", "via CX")
    if (i0 > 0) sc += 1;
    if (sc > bs) { bs = sc; best = { sh, i0, stop, seg, n, M }; }
  }
  if (!best) return null;
  const { sh, n, M } = best, sA = k => sh.s[k][1], dueOf = k => Date.parse(M[k].expectedArrival), old = Math.max(0, (now - told(W)) / 1000);
  // (v1323) TfL's answer is up to a minute and a half old when we have it: she's gone on since. Once she's been due at a
  // stop 20 s (or was standing at it 20 s ago) and is due at the next in 20 s less than the run there, she's on her way to it
  let { i0, stop, seg } = best, k = 0;
  // a railway's stops are at all distances and her speeds too: her time between two is her own times' difference, less half
  // a minute standing (unless it's a long wait she has there)
  const run = k => { const i1 = sh.at.get(M[k].naptanId), t = runTime(sA(i1) - sA(Math.max(0, i1 - 1))); if (!rail || !k) return t; const g = (dueOf(k) - dueOf(k - 1)) / 1000 - 30, whole = runTime(sA(i1) - sA(sh.at.get(M[k - 1].naptanId))); return g > 2.5 * whole + 60 ? whole : Math.max(30, g); };
  while (k + 1 < n) {
    const i1 = sh.at.get(M[k + 1].naptanId), here = k === 0 && stop != null && old > 20;
    if (!(here || dueOf(k) < now - 20e3) || (k === 0 && stop != null && stop !== i0) || dueOf(k + 1) - run(k + 1) * 1000 > now - (rail ? 0 : 20e3)) break;
    k++; i0 = i1; stop = seg = null;
  }
  const left = (dueOf(k) - now) / 1000;
  if (stop != null && !(w.here && left > 45)) return { sh, d: sA(stop), v: 0, stop, i0, k, M };
  // (a railway lists all her coming runs as due now where they start: five at once at Barking Riverside. She's there once
  // she's to leave within five minutes)
  if (rail && i0 === 0 && !k && (n < 2 || dueOf(1) - run(1) * 1000 > now + 300e3)) return null;
  if (rail && i0 === 0 && left < 300) return { sh, d: sA(0), v: 0, stop: 0, i0, k, M };   // (at the platform she starts from)
  if (i0 === 0) return null;   // (not yet at her first station: in a siding, or still on her last run)
  const p0 = rail && k ? sh.at.get(M[k - 1].naptanId) : i0 - 1, a = sA(p0), D = sA(i0) - a, t = run(k);   // (a railway's train may run through stations)
  if (rail && !k && left > t + 240) return null;   // (due in a while, nothing before it: not on her way yet)
  let d = left <= 0 ? a + D : left >= t ? a : a + D * (1 - left / t), v = left >= t ? 0 : D / t;
  if (seg) { const x = sA(seg[0]), y = sA(seg[1]), m = Math.min(60, (y - x) * 0.1); d = Math.max(x + m, Math.min(Math.min(a + D, y - m + old * 10), d)); if (!v) v = 4; }
  if (left <= 0 && !seg) return { sh, d: sA(i0), v: 0, stop: i0, i0, k, M };
  return { sh, d, v: Math.min(v, rail ? 40 : 22), stop: null, i0, k, M };
}
// (v1323, checked against a real midday, 380 trains.) Where a prediction says she is, as a key: the same for all of one train's
const placeKey = p => { const t = p.currentLocation || '', at = /^at platform$/i.test(t.trim()), n = (at ? p.platformName || '' : t).match(/platform (\d+)/i); return `${at ? 'at ' + norm(p.stationName) : norm(t)}${n ? ' ' + n[1] : ''}`; };
// a stop can come twice in a row, for either of two platforms or from two lines' lists: kept once
const once = P => { const o = []; for (const p of P) { const q = o[o.length - 1]; if (q?.naptanId === p.naptanId && Date.parse(p.expectedArrival) - Date.parse(q.expectedArrival) < 300e3) { if (told(p) > told(q) + 8e3) o[o.length - 1] = p; } else o.push(p); } return o; };
const bySoonest = P => P.sort((a, b) => a.expectedArrival < b.expectedArrival ? -1 : a.expectedArrival > b.expectedArrival ? 1 : 0);
const groupBy = (P, f) => { const m = new Map(); for (const p of P) { const k = f(p); (m.get(k) || m.set(k, []).get(k)).push(p); } return m; };
// the Circle, District, Hammersmith & City and Metropolitan share tracks, signals and one set of numbers, and TfL lists one
// train under two or three of them, most often under the Hammersmith & City too with no destination: her own line's the
// one that says where she's bound, that line last
function lineOf(P) {
  const L = [...groupBy(P, p => p.lineId)].map(([l, Q]) => ({ l, s: (destOf(Q) ? 100 : 0) - (l === 'hammersmith-city' ? 50 : 0) + Q.length }));
  return L.sort((a, b) => b.s - a.s)[0].l;
}
// a train without a number of her own is known from one answer to the next by when she's due where
function sameTrain(memo, groups, at) {
  const old = memo.anon || [], pairs = [], used = new Set(), got = new Map();
  groups.forEach((g, i) => { g.due = new Map(g.P.map(p => [p.naptanId, Date.parse(p.expectedArrival)]));
    old.forEach((o, j) => { if (o.line !== g.line) return; let n = 0, e = 0; for (const [k, t] of g.due) { const d = o.due.has(k) ? Math.abs(o.due.get(k) - t) : Infinity; if (d < 100e3) { n++; e += d; } } if (n && n * 2 >= Math.min(g.due.size, o.due.size)) pairs.push([n - e / n / 100e3, i, j]); }); });
  for (const [, i, j] of pairs.sort((a, b) => b[0] - a[0])) if (!got.has(i) && !used.has(j)) { got.set(i, old[j].id); used.add(j); }
  groups.forEach((g, i) => { g.id = got.get(i) || `${g.line}:n${memo.n = (memo.n || 0) + 1}`; });
  memo.anon = [...groups.map(g => ({ id: g.id, line: g.line, due: g.due, t: at })), ...old.filter((o, j) => !used.has(j) && at - o.t < 120e3)];
}
// TfL's answer → the trains, as the relay gives the other railroads' (trains3d.js data). memo: kept from one answer to the next
export function trimTube(preds, T, now = Date.now(), memo = {}) {
  // (a device's clock well off TfL's: go by TfL's)
  let latest = 0; for (const p of preds) { const t = Date.parse(p.timestamp); if (t > latest) latest = t; }
  const off = latest && Math.abs(now - latest) > 120e3 ? latest - now : 0, at = now + off;
  // An answer is put together from each station's own list, made up to a minute apart, and TfL's servers hand out answers of
  // different ages, one a minute older than the one before: each station's newest is kept, or trains would jump back
  const got = memo.got ??= new Map();
  for (const [k, P] of groupBy(preds, p => p.lineId + p.naptanId)) { const t = Math.max(...P.map(told)); if (!got.has(k) || t >= got.get(k).t) got.set(k, { t, P }); }
  for (const [k, g] of got) if (at - g.t > 180e3) got.delete(k);
  const known = [...got.values()].flatMap(g => g.P).filter(p => TUBE[p.lineId]).map(p => { const id = T.alias[p.lineId]?.[p.naptanId]; return id ? { ...p, naptanId: id } : p; }).filter(p => T.stops[p.naptanId]), noNum = p => !p.vehicleId || /^0+$/.test(p.vehicleId);
  const groups = [], anon = [];
  for (const [k, all] of groupBy(known.filter(p => !noNum(p)), p => `${TUBE[p.lineId].deep || TUBE[p.lineId].rail ? p.lineId : 'sub'}:${p.vehicleId}`)) {
    const line = lineOf(all), P = tidy(T, line, all), num = all[0].vehicleId; if (!P.length) continue;
    const t = Math.max(...P.map(told)), F = P.filter(p => told(p) > t - 8e3);
    // now and then two trains go by one number, miles apart: each by herself then
    const parts = [...groupBy(F, placeKey).values()].map(Q => ({ Q: [...Q], w: spot(T, line, Q, at) })).filter(x => x.w);
    const far = []; for (const x of parts) { const f = far.find(y => metres([x.w.lon, x.w.lat], [y.w.lon, y.w.lat]) < 1500); if (f) f.Q.push(...x.Q); else far.push(x); }
    if (far.length > 1) for (const x of far) anon.push({ line, P: bySoonest(x.Q), num }); else groups.push({ id: k, line, P: P.filter(p => TUBE[line].rail || told(p) > t - 8e3 || Date.parse(p.expectedArrival) > t - 5e3), num });   // (an older list still has her due where she's been)
  }
  // the Metropolitan's trains out beyond Wembley Park have no number ("000"): told apart by TfL's words for where each is
  // and where she's bound. (With no words, she can't be told from the next)
  const bare = [...groupBy(known.filter(p => noNum(p) && p.currentLocation), p => `${p.lineId}|${placeKey(p)}|${p.towards}`).values()].map(all => ({ line: all[0].lineId, P: tidy(T, all[0].lineId, all), num: '' })).filter(g => g.P.length);
  // (the same train in an older station's list, a stop back: her newer one's kept)
  for (const g of bare) { g.t = Math.max(...g.P.map(told)); g.w = spot(T, g.line, g.P, at); }
  const named = new Set(groups.flatMap(g => g.P.map(p => `${g.line}|${placeKey(p)}`)));   // (nor one just given her number, by a list from before it)
  const kept = []; for (const g of bare.sort((a, b) => b.t - a.t)) if (g.w && !g.P.some(p => named.has(`${g.line}|${placeKey(p)}`)) && !kept.some(o => o.line === g.line && o.t > g.t + 8e3 && metres([o.w.lon, o.w.lat], [g.w.lon, g.w.lat]) < 2500 && Math.abs(((o.w.brg - g.w.brg) % 360 + 540) % 360 - 180) < 75)) kept.push(g);
  anon.push(...kept);
  sameTrain(memo, anon, at);
  const out = [], was = memo.last || new Map(), last = memo.last = new Map();
  for (const { id, line, P, num } of [...groups, ...anon]) {
    if (Date.parse((TUBE[line].rail ? P[P.length - 1] : P[0]).expectedArrival) < at - 180e3) continue;   // (a stale one; a railway's lists keep the stops she's made)
    const q = placeTrain(T, line, P, at); if (!q) continue;
    // she was put a little too far on last time: she waits there for her time to catch up, rather than going backwards
    const b = was.get(id); if (b && b.sh === q.sh && b.d > q.d && b.d - q.d < 700) { if (b.d - q.d > 40) { q.stop = null; q.v = 0; if (q.k + 1 < q.M.length && q.sh.s[q.i0][1] < b.d) q.k++; } q.d = b.d; }
    last.set(id, q);
    const w = along(q.sh, q.d), next = q.M[q.stop != null && q.stop === q.i0 ? q.k + 1 : q.k], dest = destOf(P), end = dest && P.find(p => p.naptanId === dest), nm = id => T.stops[id]?.[2] || '';
    out.push({ id: 'tube-' + id, rail: TUBE[line].name, trip: TUBE[line].rail ? '' : num, lon: +w.lon.toFixed(6), lat: +w.lat.toFixed(6), brg: w.brg, mph: q.v * 2.237, est: true, age: 0, told: Math.max(...P.map(told)) - off,
      dest: nm(dest) || (/check front|not in service|^unknown/i.test(P[0].towards || '') ? '' : (P[0].towards || '').replace(/ via .*$/i, '')), atStop: q.stop != null, at: q.stop != null ? nm(q.sh.s[q.stop][0]) : '',
      next: next ? nm(next.naptanId) : '', nextExp: next ? Date.parse(next.expectedArrival) - off : null, ...(end ? { destExp: Date.parse(end.expectedArrival) - off } : {}) });
  }
  return { trains: out };
}
const spot = (T, line, P, at) => { const q = placeTrain(T, line, P, at); return q && along(q.sh, q.d); };
// one train's predictions, soonest first, each stop once, and only her line's own stops (TfL lists the Metropolitan's
// trains at Neasden and Willesden Green too, which they run through)
function tidy(T, line, P) {
  const own = T.own[line] ??= new Set((T.byLine[line] || []).flatMap(sh => [...sh.at.keys()]));
  return once(bySoonest(P.filter(p => own.has(p.naptanId))));
}
// two networks' paths as one: the Tube's, and the Elizabeth line's and Overground's
const joined = (a, b) => ({ stops: { ...a.stops, ...b.stops }, shapes: [...a.shapes, ...b.shapes], alias: { ...a.alias, ...b.alias } });
// the feed for trains3d.js: () → its answer. bbox [w, s, e, n]: the scene (the Elizabeth line runs on out of it, to Reading)
export function tubeFeed({ dataUrls = ['./data/rail/london-tube.json', './data/rail/london-rail.json'], bbox = null } = {}) {
  let T = null; const memo = {}, ask = (m, signal) => fetch(`https://api.tfl.gov.uk/Mode/${m}/Arrivals?count=-1`, { signal, cache: 'no-store' }).then(r => r.ok ? r.json() : null);
  return async signal => {
    T ??= Promise.all(dataUrls.map(u => fetch(u).then(r => { if (!r.ok) throw new Error(`${u} ${r.status}`); return r.json(); }))).then(([a, b]) => prepTube(joined(a, b))).catch(e => { T = null; throw e; });
    // (each network by itself: one's failure leaves the others, and its own go on from their last lists)
    const [net, ...got] = await Promise.all([T, ...['tube', 'elizabeth-line', 'overground'].map(m => ask(m, signal).catch(() => null))]);
    if (got.every(g => !g)) return null;
    const j = trimTube(got.flatMap(g => g || []), net, Date.now(), memo);
    if (bbox) j.trains = j.trains.filter(t => t.lon > bbox[0] && t.lat > bbox[1] && t.lon < bbox[2] && t.lat < bbox[3]);
    return j;
  };
}
