// London's Tube trains placed from TfL's arrival times (www/js/tubefeed.js, v1322). For every service's path a train is
// run along it on paper, TfL's predictions made up as its feed gives them, and the train put back by tubefeed.js: she
// must come out near where she was, going the right way, between the right stations.
const fs = require('fs'), path = require('path'), W = path.join(__dirname, '..', 'www');
(async () => {
  const M = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(W, 'js/tubefeed.js'), 'utf8')));
  const T = M.prepTube(JSON.parse(fs.readFileSync(path.join(W, 'data/rail/london-tube.json'), 'utf8')));
  let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
  const now = Date.UTC(2026, 11, 23, 12, 0, 0), run = d => 22 + d / 15, iso = t => new Date(t).toISOString(), dist = (a, b) => Math.hypot((a.lon - b.lon) * 69300, (a.lat - b.lat) * 111120);
  const at = (sh, d) => { let i = 1; while (i < sh.cum.length - 1 && sh.cum[i] < d) i++; const t = (d - sh.cum[i - 1]) / ((sh.cum[i] - sh.cum[i - 1]) || 1), a = sh.p[i - 1], b = sh.p[i]; return { lon: a[0] + (b[0] - a[0]) * t, lat: a[1] + (b[1] - a[1]) * t, brg: (Math.atan2((b[0] - a[0]) * 0.6225, b[1] - a[1]) * 180 / Math.PI + 360) % 360 }; };
  let n = 0, worst = 0, away = 0;
  for (const [line, paths] of Object.entries(T.byLine)) for (const sh of paths) for (let i = 1; i < sh.s.length; i++) for (const f of [0.25, 0.7]) for (const words of [true, false]) {
    const D = sh.s[i][1] - sh.s[i - 1][1], d = sh.s[i - 1][1] + D * f, name = k => T.stops[sh.s[k][0]][2]; let t = now + run(D) * (1 - f) * 1000; const P = [];
    for (let k = i; k < sh.s.length && t < now + 30 * 60e3; k++) { P.push({ lineId: line, vehicleId: '123', naptanId: sh.s[k][0], destinationNaptanId: sh.s[sh.s.length - 1][0], expectedArrival: iso(t), timestamp: iso(now), towards: (sh.n.match(/→ (Bank|Charing Cross) →/) || [])[1] ? `x via ${sh.n.match(/→ (Bank|Charing Cross) →/)[1] === 'Bank' ? 'Bank' : 'CX'}` : '', currentLocation: words ? `Between ${name(i - 1)} and ${name(i)}` : '' }); if (k + 1 < sh.s.length) t += (run(sh.s[k + 1][1] - sh.s[k][1]) + 25) * 1000; }
    const [q] = M.trimTube(P.reverse(), T, now).trains, want = at(sh, d); n++;
    if (!q) { away++; console.log('not placed', sh.n, name(i)); continue; }
    const e = dist(q, want), turn = Math.abs(((q.brg - want.brg) % 360 + 540) % 360 - 180); worst = Math.max(worst, e);
    // (she may be put on another service's path over the same track, or the one beside it: a few tens of metres)
    if (e > 150 || turn > 60) { away++; if (away < 15) console.log(`  ${line} ${sh.n}, ${name(i - 1)} to ${name(i)} at ${f}${words ? '' : ', no words'}: ${Math.round(e)} m off, turned ${Math.round(turn)}°, put on ${q.dest}`); }
  }
  console.log(`${n} trains on paper, ${away} misplaced, the farthest ${Math.round(worst)} m`); ok(away <= n * 0.01, 'over 1% misplaced');
  const w = M.whereWords; ok(w('At Platform').here, 'At Platform'); ok(w("At King's Cross Platform 6").at === 'kings cross', "King's Cross"); ok(w("Queen's Park North Sidings").yard, 'sidings'); ok(w('Left Oxford Circus').left === 'oxford circus', 'left'); ok(w('Approaching Bank').near === 'bank', 'approaching'); ok(w('') === null, 'no words');
  // a clock five minutes wrong goes by TfL's
  const sh = T.byLine.victoria.find(s => s.n.startsWith('Brixton')), one = [{ lineId: 'victoria', vehicleId: '201', naptanId: sh.s[3][0], destinationNaptanId: sh.s[15][0], expectedArrival: iso(now + 40e3), timestamp: iso(now), currentLocation: '' }];
  ok(dist(M.trimTube(one, T, now).trains[0], M.trimTube(one, T, now + 300e3).trains[0]) < 1, 'clock');
  ok(M.trimTube([{ ...one[0], vehicleId: '000' }], T, now).trains.length === 0, 'an unnumbered train with no words is left out');
  // (v1323) as TfL's feed is at midday. One train under two lines' names is one train, under the line that says where she's bound
  const P = (line, veh, ids, o = {}) => ids.map((id, i) => ({ lineId: line, vehicleId: veh, naptanId: id, stationName: T.stops[id][2] + ' Underground Station', platformName: 'Platform 1', destinationNaptanId: '', currentLocation: '', towards: '', timestamp: iso(now), expectedArrival: iso(now + 60e3 + i * 120e3), ...o }));
  const cir = T.byLine.circle[0].s.map(x => x[0]), k0 = 3, two = [...P('circle', '207', cir.slice(k0, k0 + 5), { destinationNaptanId: cir[cir.length - 1] }), ...P('hammersmith-city', '207', cir.slice(k0, k0 + 5), { towards: 'Check Front of Train' })];
  const t2 = M.trimTube(two, T, now).trains; ok(t2.length === 1 && t2[0].rail === 'Circle line', 'one train under two lines');
  // an older answer after a newer one doesn't take her back; the same answer later takes her on
  const vic = T.byLine.victoria.find(s => s.n.startsWith('Brixton')), ids = vic.s.map(x => x[0]), memo = {}, d0 = a => dist(a, { lon: vic.p[0][0], lat: vic.p[0][1] });
  const newer = P('victoria', '230', ids.slice(6, 11)), older = P('victoria', '230', ids.slice(5, 11), { timestamp: iso(now - 60e3) }).map((p, i) => ({ ...p, expectedArrival: iso(now - 40e3 + i * 120e3) }));
  const a1 = M.trimTube(newer, T, now, memo).trains[0], a2 = M.trimTube(older, T, now + 5e3, memo).trains[0], a3 = M.trimTube(newer, T, now + 50e3, memo).trains[0];
  ok(a2.next === a1.next && d0(a2) >= d0(a1) - 1, 'an older answer'); ok(d0(a3) > d0(a1) + 100, 'on her way between answers');
  // two unnumbered trains on the Metropolitan, apart by TfL's words, each the same train in the next answer
  const met = T.byLine.metropolitan.find(s => s.n === 'Aldgate → Uxbridge').s.map(x => x[0]), nm = i => T.stops[met[i]][2], L = met.length, mm = {};
  const un = dt => [L - 4, L - 9].flatMap(i => P('metropolitan', '000', met.slice(i, i + 4), { currentLocation: `Between ${nm(i - 1)} and ${nm(i)}`, timestamp: iso(now + dt) }));
  const u1 = M.trimTube(un(0), T, now, mm).trains, u2 = M.trimTube(un(20e3).reverse(), T, now + 20e3, mm).trains;
  ok(u1.length === 2 && u2.length === 2 && u1.every(a => { const b = u2.find(q => q.id === a.id); return b && dist(a, b) < 900; }), 'unnumbered trains');
  ok(T.byLine.central.filter(s => s.at.has('940GZZLUOXC') && s.at.has('940GZZLUMBA')).every(s => s.at.has('940GZZLUBND')), 'Bond Street both ways');
  // (v1324) the Elizabeth line and the Overground: times only, no words. Along every path, midway between each two stops
  const R = M.prepTube(JSON.parse(fs.readFileSync(path.join(W, 'data/rail/london-rail.json'), 'utf8'))); let rn = 0, rbad = 0;
  for (const [line, paths] of Object.entries(R.byLine)) for (const s of paths) for (let i = 1; i < s.s.length; i++) {
    const legs = s.s.map((x, k) => k ? run(x[1] - s.s[k - 1][1]) : 0), Q = []; let t = now + legs[i] * 500;
    Q.push([i - 1, now - legs[i] * 500 - 30e3]); for (let k = i; k < s.s.length; k++) { Q.push([k, t]); t += (30 + (legs[k + 1] || 0)) * 1000; }
    const q = M.trimTube(Q.map(([k, t]) => ({ lineId: line, vehicleId: '2026122387', naptanId: s.s[k][0], destinationNaptanId: s.s[s.s.length - 1][0], expectedArrival: iso(t), timestamp: iso(now), currentLocation: '', towards: '' })), R, now).trains[0];
    rn++; if (!q || dist(q, at(s, (s.s[i - 1][1] + s.s[i][1]) / 2)) > 150) rbad++;
  }
  console.log(`${rn} railway trains on paper, ${rbad} misplaced`); ok(rbad <= rn * 0.02, 'railway trains misplaced');
  const les = R.byLine.lioness.find(s => s.n.startsWith('Euston')).s.map(x => x[0]), wait = m => M.trimTube(les.slice(0, 5).map((id, i) => ({ lineId: 'lioness', vehicleId: '20261223', naptanId: id, destinationNaptanId: les[les.length - 1], expectedArrival: iso(i ? now + (m + i * 3) * 60e3 : now), timestamp: iso(now), currentLocation: '', towards: '' })), R, now).trains;
  ok(wait(0)[0]?.at === 'London Euston', 'about to leave Euston'); ok(wait(30).length === 0, 'a train half an hour from leaving is not there yet');
  ok(R.alias.elizabeth['910GPADTON'] === '910GPADTLL', "Paddington's two ids");
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
