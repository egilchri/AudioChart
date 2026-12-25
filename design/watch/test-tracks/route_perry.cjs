const R='/Users/edgargilchrist/tools/AudioChart';
const { installNodeQueryEnv } = require(R+'/test/helpers/node_query_env.js');
installNodeQueryEnv(R+'/www/data');
(async () => {
  const Query = await import(R+'/www/js/query.js');
  const Router = await import(R+'/www/js/router.js');
  await Query.loadData(44.103, -69.088); await Query.whenLandLoaded();
  const t0=Date.now(); while (Query.channels === null && Date.now()-t0 < 8000) await new Promise(r=>setTimeout(r,50));
  const start={lat:44.1023, lon:-69.1030}, end={lat:44.1170, lon:-68.8714};
  const pts = await Router.autoRouteProg(start, end, () => {}, () => {}, false, 5.0, 0, null, null, 54000);
  let land=false; for (let i=0;i<pts.length-1;i++) if (Query.landBlocks(pts[i].lon,pts[i].lat,pts[i+1].lon,pts[i+1].lat)) land=true;
  console.error(pts.length+' points, crosses land: '+land);
  const trk=pts.map(p=>`    <trkpt lat="${p.lat.toFixed(7)}" lon="${p.lon.toFixed(7)}"></trkpt>`).join('\n');
  console.log(`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="AudioChart">\n  <trk>\n    <name>Rockland to Perry Creek</name>\n    <trkseg>\n${trk}\n    </trkseg>\n  </trk>\n</gpx>`);
  process.exit(0);
})();
