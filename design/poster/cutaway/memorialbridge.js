// Memorial Bridge, Portsmouth NH to Badger's Island, Kittery ME, for the Portsmouth cutaway poster: the 2013 bridge
// (HNTB, Theodore Zoli; Archer Western), a vertical lift bridge of three 300 ft (91.4 m) spans on the 1923 bridge's
// piers, the middle one the lift span between two towers; 150 ft (45.7 m) of clearance with it raised, 19 ft (5.8 m)
// with it down (NHDOT, 2014; MaineDOT's navigation memo). Its trusses are Warren trusses without gusset plates, the
// diagonals bent from plate into the chords (Walsh Group; AISC Modern Steel, April 2014), painted a light grey; the
// towers open steel frames, X-braced, a machinery house over each (photographs, 2013). Its line, piers and towers'
// places from OpenStreetMap (www/data/bridges/piscataqua.json). Drawn approximate: the trusses' depth (9 m) and panel
// length, the towers' height (62 m: enough to lift the span to its 150 ft), the piers' plan and their footings.
//   memorialBridge(J, wx, wz, heightAt, { lift = 0 }) → a Group (J: the bridge's spans from piscataqua.json, Portsmouth
//   to Badger's Island; lift: m the lift span is raised)
import * as THREE from 'three';

export function memorialBridge(spans, wx, wz, heightAt, { lift = 0 } = {}) {
  const g = new THREE.Group(); g.name = 'Memorial Bridge';
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.25, ...o });
  const steel = M(0xb9bfc3), dark = M(0x6d7377), conc = M(0xa7a39a, { roughness: 0.9, metalness: 0 }), deckM = M(0x56585a, { roughness: 0.9, metalness: 0 }), glass = M(0x2b3a44, { roughness: 0.15 });
  // the line: Portsmouth's end to Badger's Island's (the four OSM pieces end to end, the bridge on a straight line)
  const pts = spans.flatMap(s => s.pts).map(([lo, la]) => new THREE.Vector3(wx(lo), 0, wz(la)));
  const A = pts[0], Bend = pts.at(-1), dir = Bend.clone().sub(A).setY(0).normalize(), side = new THREE.Vector3(-dir.z, 0, dir.x);
  const along = p => p.clone().sub(A).dot(dir), at = (s, off = 0, y = 0) => A.clone().addScaledVector(dir, s).addScaledVector(side, off).setY(y);
  const L = along(Bend);
  // the span ends: each OSM piece's ends (the first three the trusses, the last the approach on Badger's Island)
  const ends = [0, ...spans.map(s => along(new THREE.Vector3(wx(s.pts.at(-1)[0]), 0, wz(s.pts.at(-1)[1]))))].sort((a, b) => a - b);
  const TW = 10.6, TD = 9.0, BOT = 5.8;   // the trusses 10.6 m apart, 9 m deep; the steel's underside 19 ft over the water
  const rot = Math.atan2(dir.x, dir.z);
  const bar = (p, q, w, m = steel) => { const d = q.clone().sub(p), len = d.length(); const me = new THREE.Mesh(new THREE.BoxGeometry(w, w, len), m);
    me.position.copy(p).add(q).multiplyScalar(0.5); me.lookAt(q); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
  const slab = (s0, s1, off, w, y, h, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, s1 - s0), m); me.position.copy(at((s0 + s1) / 2, off, y)); me.rotation.y = rot; me.castShadow = me.receiveShadow = true; g.add(me); return me; };
  // ── the three truss spans (the middle one raised by lift) ──
  for (let k = 0; k < 3; k++) {
    const s0 = ends[k] + 1.5, s1 = ends[k + 1] - 1.5, y0 = BOT + (k === 1 ? lift : 0), n = 8, pl = (s1 - s0) / n;
    for (const sd of [-1, 1]) {
      const o = sd * TW / 2;
      bar(at(s0, o, y0 + 0.5), at(s1, o, y0 + 0.5), 1.0);                 // the bottom chord
      bar(at(s0 + pl / 2, o, y0 + TD), at(s1 - pl / 2, o, y0 + TD), 1.0);   // the top chord
      for (let i = 0; i < n; i++) {   // the Warren diagonals: down-up-down, each panel's pair meeting at the top chord
        const a = s0 + i * pl, m = a + pl / 2, b = a + pl;
        bar(at(a, o, y0 + 0.5), at(m, o, y0 + TD), 0.75); bar(at(m, o, y0 + TD), at(b, o, y0 + 0.5), 0.75);
      }
      bar(at(s0, o, y0 + 0.5), at(s0 + pl / 2, o, y0 + TD), 1.0); bar(at(s1, o, y0 + 0.5), at(s1 - pl / 2, o, y0 + TD), 1.0);   // the end posts
    }
    for (let i = 0; i <= 8; i++) { const s = s0 + pl / 2 + i * pl; if (s > s1 - pl / 2 + 0.1) break; bar(at(s, -TW / 2, y0 + TD), at(s, TW / 2, y0 + TD), 0.5); }   // top struts
    for (let i = 0; i < 8; i++) { const a = s0 + pl / 2 + i * pl, b = a + pl; if (b > s1 - pl / 2 + 0.1) break; bar(at(a, -TW / 2, y0 + TD), at(b, TW / 2, y0 + TD), 0.3); }   // the top lateral bracing
    slab(s0, s1, 0, TW - 1.2, y0 + 1.3, 0.45, deckM);                     // the roadway
    slab(s0, s1, 0, TW - 1.0, y0 + 0.8, 0.7, dark);                       // the floor system under it
    for (const sd of [-1, 1]) slab(s0, s1, sd * (TW / 2 + 1.1), 2.0, y0 + 1.25, 0.25, deckM);   // the sidewalks, outside the trusses
    for (const sd of [-1, 1]) slab(s0, s1, sd * (TW / 2 + 2.1), 0.08, y0 + 2.0, 1.2, dark);     // their railings
  }
  // ── the approach on Badger's Island: girders on two bents ──
  { const s0 = ends[3] + 1, s1 = ends[4]; slab(s0, s1, 0, TW + 3.6, 4.6, 0.5, deckM); for (const sd of [-1, 1]) slab(s0, s1, sd * (TW / 2 - 0.5), 0.5, 3.6, 1.6, steel);
    for (const s of [s0 + (s1 - s0) / 3, s0 + 2 * (s1 - s0) / 3]) for (const sd of [-1, 1]) { const p = at(s, sd * TW / 2.5); const gy = Math.max(-1, heightAt ? 0 : 0); bar(p.clone().setY(gy), p.clone().setY(3.0), 1.1, conc); } }
  // ── the piers (1923, reused): concrete, cutwaters pointed up- and downstream, to the bed ──
  const bedAt = s => { const p = at(s); return heightAt ? heightAt(p) : -15; };
  for (let k = 1; k <= 3; k++) {
    const s = ends[k], big = k === 1 || k === 2, len = big ? 22 : 16, wid = big ? 9 : 7, top = BOT - 0.35 /* (up to the bearings under the steel) */, bed = Math.min(-1, bedAt(s) - 1.5);
    const sh = new THREE.Shape(), hl = len / 2, hw = wid / 2;   // (plan: across the bridge len, along it wid; pointed ends across)
    sh.moveTo(-hl, 0); sh.lineTo(-hl + hw, -hw); sh.lineTo(hl - hw, -hw); sh.lineTo(hl, 0); sh.lineTo(hl - hw, hw); sh.lineTo(-hl + hw, hw); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: top - bed, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
    const me = new THREE.Mesh(geo, conc); const p = at(s); me.position.set(p.x, bed, p.z); me.rotation.y = rot + Math.PI / 2; me.castShadow = me.receiveShadow = true; g.add(me);
    // a footing wider than the shaft, set into the bed (approximate)
    const ft = new THREE.Mesh(new THREE.BoxGeometry(len + 3, 2.5, wid + 3), conc); ft.position.set(p.x, bed - 1.25, p.z); ft.rotation.y = rot + Math.PI / 2; g.add(ft);
  }
  // ── the lift towers, on the middle span's piers: four legs, X-braced each face, a machinery house over each ──
  const TT = 62, LW = 1.6, TL = 6.0;   // the towers' top over the water; the legs' size; the tower's depth along the bridge
  for (const k of [1, 2]) {
    const s = ends[k], legs = [];
    for (const sd of [-1, 1]) for (const da of [-1, 1]) legs.push([s + da * TL / 2, sd * (TW / 2 + 0.2)]);
    for (const [ls, lo] of legs) bar(at(ls, lo, BOT - 0.35), at(ls, lo, TT), LW);
    const lv = [BOT - 0.35, 16, 27, 38, 49, TT - 4];
    for (let i = 0; i < lv.length - 1; i++) { const y0 = lv[i], y1 = lv[i + 1];
      for (const sd of [-1, 1]) { const o = sd * (TW / 2 + 0.2); bar(at(s - TL / 2, o, y0), at(s + TL / 2, o, y1), 0.45); bar(at(s + TL / 2, o, y0), at(s - TL / 2, o, y1), 0.45); }   // along the bridge, each side
      for (const da of [-1, 1]) { const ss = s + da * TL / 2; bar(at(ss, -TW / 2, y0), at(ss, TW / 2, y1), 0.45); bar(at(ss, TW / 2, y0), at(ss, -TW / 2, y1), 0.45); }   // across it
      for (const sd of [-1, 1]) bar(at(s - TL / 2, sd * (TW / 2 + 0.2), y1), at(s + TL / 2, sd * (TW / 2 + 0.2), y1), 0.6);
      bar(at(s - TL / 2, -TW / 2, y1), at(s - TL / 2, TW / 2, y1), 0.6); bar(at(s + TL / 2, -TW / 2, y1), at(s + TL / 2, TW / 2, y1), 0.6); }
    // the machinery house on top, the sheaves' housing; the counterweight hanging in the tower (here, the span down, it is up top)
    const mh = new THREE.Mesh(new THREE.BoxGeometry(TW + 3, 5, TL + 2.5), steel); mh.position.copy(at(s, 0, TT + 2.3)); mh.rotation.y = rot; mh.castShadow = true; g.add(mh);
    const rf = new THREE.Mesh(new THREE.BoxGeometry(TW + 3.6, 0.5, TL + 3.0), dark); rf.position.copy(at(s, 0, TT + 5)); rf.rotation.y = rot; g.add(rf);
    for (const sd of [-1, 1]) { const cw = new THREE.Mesh(new THREE.BoxGeometry(2.2, 9 - Math.min(lift, 6), TL - 1.2), conc); cw.position.copy(at(s, sd * (TW / 2 + 0.2), TT - 6 - lift)); cw.rotation.y = rot; g.add(cw); }
    // the operator's house on the Portsmouth tower, at the deck
    if (k === 1) { const oh = new THREE.Mesh(new THREE.BoxGeometry(5, 3.6, 4.5), steel); oh.position.copy(at(s, -(TW / 2 + 3.2), BOT + 11)); oh.rotation.y = rot; g.add(oh);
      const w = new THREE.Mesh(new THREE.BoxGeometry(5.05, 1.4, 4.55), glass); w.position.copy(at(s, -(TW / 2 + 3.2), BOT + 11.5)); w.rotation.y = rot; g.add(w); }
  }
  g.userData = { towers: [at(ends[1], 0, TT), at(ends[2], 0, TT)], ends, dir, side, at };
  return g;
}
