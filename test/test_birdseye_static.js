// Bird's-eye footprint, static half (v1153): no module AudioChart's boaters load (Bird's-eye's bay3d.js and the helm
// view's helm3d.js, through their static imports) may statically import the armchair layer: aircraft, trains, the
// T's tunnels and stations, freeway traffic, airports. bay3d.js loads those with import() only where they're wanted
// (loadArmchair). The live half, what a browser actually fetches, is test/test_birdseye_footprint.mjs.
const fs = require('fs'), path = require('path');
const JS = path.join(__dirname, '..', 'www', 'js');
const ARMCHAIR = new Set(['aircraft3d', 'cockpit', 'flightroute', 'trains3d', 'track3d', 'subway3d', 'platform3d', 'traffic3d',
  'airport3d', 'search3d', 'mbta3d', 'caltrain3d', 'smart3d', 'amtrak3d', 'airliner3d', 'lightplane3d', 'buses3d', 'streets3d', 'tube3d', 'tubefeed', 'londonrail3d', 'buckingham3d', 'londoneye3d', 'birdheli3d', 'patrol3d', 'drone3d', 'portsmouthlandmarks3d', 'portsmouthhouses3d', 'shopfronts3d', 'pigeon3d', 'tours3d', 'londonlandmarks3d', 'sflandmarks3d', 'britishmuseum3d', 'masonry3d', 'museumrooms3d', 'sculpt3d', 'parkrocks3d', 'parktrees3d']);

// static imports only: `import ... from './x.js'` and `import './x.js'` (comments stripped first; import() is skipped)
function staticImports(file) {
  const src = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
  const out = [];
  for (const m of src.matchAll(/^\s*import\s+(?:[^'"()]*?\s+from\s+)?['"](\.\/[^'"]+\.js)['"]/gm)) out.push(path.join(path.dirname(file), m[1]));
  return out;
}
let fail = 0;
for (const entry of ['bay3d.js', 'helm3d.js']) {
  const seen = new Map(), stack = [[path.join(JS, entry), [entry]]];
  while (stack.length) {
    const [f, via] = stack.pop();
    if (seen.has(f) || !fs.existsSync(f)) continue;
    seen.set(f, via);
    for (const g of staticImports(f)) stack.push([g, [...via, path.basename(g)]]);
  }
  const bad = [...seen].filter(([f]) => ARMCHAIR.has(path.basename(f, '.js')));
  for (const [, via] of bad) { console.log(`FAIL ${entry} statically imports the armchair layer: ${via.join(' → ')}`); fail++; }
  if (!bad.length) console.log(`PASS ${entry}: ${seen.size} modules, none of the armchair layer`);
}
// (v1369) the Quality Patrol: each region that has one has its list and its built round, the round built from the list as it is now
const DATA = path.join(JS, '..', 'data', 'patrol'), LISTS = path.join(JS, '..', '..', 'design', 'patrol'), regs = fs.readFileSync(path.join(JS, 'regions3d.js'), 'utf8').split(/^  (?='?[a-z][a-z-]*'?: \{)/m).filter(r => /^    patrol: true/m.test(r)).map(r => /^'?([a-z-]+)/.exec(r)[1]);
const key = p => JSON.stringify([p.name, p.at, p.what, p.v, p.say || '']);
for (const r of new Set([...regs, ...fs.readdirSync(LISTS).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))])) {
  let bad = ''; try { const L = JSON.parse(fs.readFileSync(path.join(LISTS, `${r}.json`))), J = JSON.parse(fs.readFileSync(path.join(DATA, `${r}.json`)));
    if (!regs.includes(r)) bad = 'a list, but no `patrol: true` in regions3d.js'; else if (L.places.filter(p => !p.hold).map(key).join() !== J.stops.map(key).join()) bad = 'the list has changed: run python3 design/patrol/build_patrol.py';
  } catch (err) { bad = err.message; }
  console.log(`${bad ? 'FAIL' : 'PASS'} Quality Patrol, ${r}${bad ? `: ${bad}` : ''}`); if (bad) fail++;
}
process.exit(fail ? 1 : 0);
