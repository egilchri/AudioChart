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
  ok(M.trimTube([{ ...one[0], vehicleId: '000' }], T, now).trains.length === 0, 'an unnumbered train is left out');
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
