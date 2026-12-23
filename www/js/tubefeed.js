// London's Underground, live from TfL's open data (v1322, "start on the live Tube trains"): where each train is.
// api.tfl.gov.uk needs no key and is asked straight from the page. TfL gives no positions: for each train, when she's
// due at each stop ahead, and in words about where she is ("Between Park Royal and Alperton", "At Platform"). Her
// service's path and its stops along it (www/data/rail/london-tube.json, design/rail/build_london_tube.py) put her on it:
// the words say between which stations, the time she's due how far along. trains3d.js then runs her on her track, as
// every train; tube3d.js draws her. No imports here: test/test_tube.js runs it as it is.
// "Powered by TfL Open Data. Contains OS data © Crown copyright and database rights."

export const TFL_CREDIT = 'Tube trains: Powered by TfL Open Data, contains OS data © Crown copyright and database rights';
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
  return { stops: j.stops, byLine };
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
const runTime = d => 22 + d / 15;   // (s between two stations d metres apart, start to stop: about 33 km/h over 1.2 km, as the Tube's average)
// where she's bound: some of her predictions leave it out ("Check Front of Train")
const destOf = P => P.find(p => p.destinationNaptanId)?.destinationNaptanId;
// one train from her predictions (soonest first): null if her place can't be told
export function placeTrain(T, line, P, now) {
  const paths = T.byLine[line]; if (!paths || !P.length) return null;
  const w = whereWords(P[0].currentLocation), dest = destOf(P);
  if (w?.yard) return null;
  // "Between Harrow and Wealdstone and Kenton": the names may hold an "and" of their own, so every split is tried
  const pairs = w?.a ? (() => { const s = norm(w.raw).replace(/^between /, '').split(' and '), o = []; for (let i = 1; i < s.length; i++) o.push([s.slice(0, i).join(' and '), s.slice(i).join(' and ')]); return o; })() : [];
  let best = null, bs = 0;
  for (const sh of paths) {
    let i = -1, n = 0; for (const p of P) { const k = sh.at.get(p.naptanId); if (k == null || k <= i) break; i = k; n++; }
    if (!n) continue;
    const i0 = sh.at.get(P[0].naptanId), di = sh.at.get(dest); let sc = n * 10 + (di == null ? -4 : di >= i0 ? (di === sh.s.length - 1 ? 7 : 6) : -30), seg = null, stop = null;
    if (w?.here) stop = i0;
    else if (w?.at) { const k = sh.names.indexOf(w.at); if (k >= 0 && k <= i0) { stop = k; sc += 4; } }
    else if (w?.left) { const k = sh.names.indexOf(w.left); if (k >= 0 && k < i0) { seg = [k, k + 1]; sc += 4; } }
    else if (w?.near) { const k = sh.names.indexOf(w.near); if (k > 0 && k <= i0) { seg = [k - 1, k]; sc += 4; } }
    else for (const [a, b] of pairs) { const ka = sh.names.indexOf(a), kb = sh.names.indexOf(b); if (ka >= 0 && kb > ka && kb <= i0) { seg = [ka, kb]; sc += 5; break; } }
    { const v = (P[0].towards || '').match(/via (bank|c)/i); if (v && sh.n.includes('→ ' + (/^b/i.test(v[1]) ? 'Bank' : 'Charing Cross') + ' →')) sc += 3; }   // (the Northern line's two ways through the middle: "via Bank", "via CX")
    if (i0 > 0) sc += 1;
    if (sc > bs) { bs = sc; best = { sh, i0, stop, seg }; }
  }
  if (!best) return null;
  const { sh, i0, stop, seg } = best, sA = k => sh.s[k][1], due = Date.parse(P[0].expectedArrival), left = (due - now) / 1000;
  if (stop != null && !(w.here && left > 45)) return { sh, d: sA(stop), v: 0, stop, i0 };
  if (i0 === 0) return null;   // (not yet at her first station: in a siding, or still on her last run)
  const a = sA(i0 - 1), D = sA(i0) - a, t = runTime(D);
  let d = left <= 0 ? a + D : left >= t ? a : a + D * (1 - left / t), v = left >= t ? 0 : D / t;
  if (seg) { const x = sA(seg[0]), y = sA(seg[1]), m = Math.min(60, (y - x) * 0.1); d = Math.max(x + m, Math.min(y - m, d)); if (!v) v = 4; }
  if (left <= 0 && !seg) return { sh, d: sA(i0), v: 0, stop: i0, i0 };
  return { sh, d, v: Math.min(v, 22), stop: null, i0 };
}
// TfL's answer → the trains, as the relay gives the other railroads' (trains3d.js data)
export function trimTube(preds, T, now = Date.now()) {
  // (a device's clock well off TfL's: go by TfL's)
  let latest = 0; for (const p of preds) { const t = Date.parse(p.timestamp); if (t > latest) latest = t; }
  const off = latest && Math.abs(now - latest) > 120e3 ? latest - now : 0, at = now + off;
  const by = new Map();
  for (const p of preds) {
    if (!TUBE[p.lineId] || !p.vehicleId || /^0+$/.test(p.vehicleId) || !T.stops[p.naptanId]) continue;   // (no number: can't be told from the next)
    const k = `${p.lineId}:${p.vehicleId}`; (by.get(k) || by.set(k, []).get(k)).push(p);
  }
  const out = [], shared = new Map();
  for (const [k, P] of by) {
    P.sort((a, b) => a.expectedArrival < b.expectedArrival ? -1 : 1);
    if (Date.parse(P[0].expectedArrival) < at - 180e3) continue;   // (a stale one)
    const line = P[0].lineId, q = placeTrain(T, line, P, at); if (!q) continue;
    // (the Circle, District, Hammersmith & City and Metropolitan share tracks and signals: one train can come under two
    // lines' names; kept once, under the line she's on)
    if (!TUBE[line].deep) { const s = `${P[0].vehicleId}:${P[0].naptanId}:${P[0].platformName}`, was = shared.get(s); if (was != null && Math.abs(was - Date.parse(P[0].expectedArrival)) < 30e3) continue; shared.set(s, Date.parse(P[0].expectedArrival)); }
    const w = along(q.sh, q.d), next = q.stop != null && q.stop === q.i0 ? P[1] : P[0], dest = destOf(P), end = dest && P.find(p => p.naptanId === dest), nm = id => T.stops[id]?.[2] || '';
    out.push({ id: 'tube-' + k, rail: TUBE[line].name, trip: P[0].vehicleId, lon: +w.lon.toFixed(6), lat: +w.lat.toFixed(6), brg: w.brg, mph: q.v * 2.237, est: true, age: 0,
      dest: nm(dest) || (/check front|not in service|^unknown/i.test(P[0].towards || '') ? '' : (P[0].towards || '').replace(/ via .*$/i, '')), atStop: q.stop != null, at: q.stop != null ? nm(q.sh.s[q.stop][0]) : '',
      next: next ? nm(next.naptanId) : '', nextExp: next ? Date.parse(next.expectedArrival) - off : null, ...(end ? { destExp: Date.parse(end.expectedArrival) - off } : {}) });
  }
  return { trains: out };
}
// the feed for trains3d.js: () → its answer
export function tubeFeed({ dataUrl = './data/rail/london-tube.json' } = {}) {
  let T = null;
  return async signal => {
    T ??= fetch(dataUrl).then(r => { if (!r.ok) throw new Error(`london-tube.json ${r.status}`); return r.json(); }).then(prepTube).catch(e => { T = null; throw e; });
    const [net, r] = await Promise.all([T, fetch('https://api.tfl.gov.uk/Mode/tube/Arrivals?count=-1', { signal, cache: 'no-store' })]);
    return r.ok ? trimTube(await r.json(), net) : null;
  };
}
