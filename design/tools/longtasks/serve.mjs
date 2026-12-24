// node serve.mjs WWW_DIR PORT : a static server that answers HTTP Range requests (geotiff.js reads the elevation files by
// range; without it London's loading sticks at "Elevation") and keeps up with the page's many requests at once.
import http from 'http'; import fs from 'fs'; import path from 'path';
const R = path.resolve(process.argv[2] || 'www'), PORT = +(process.argv[3] || 8797);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.geojson': 'application/json', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.tif': 'image/tiff' };
http.createServer((q, r) => {
  let p = path.join(R, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(R)) { r.writeHead(403); return r.end(); }
  if (p.endsWith('/')) p += 'index.html';
  fs.stat(p, (e, s) => {
    if (e || !s.isFile()) { r.writeHead(404); return r.end(); }
    const h = { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' }, m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || '');
    let a = 0, b = s.size - 1;
    if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, s.size - +m[2]); if (a > b) { r.writeHead(416, { 'content-range': `bytes */${s.size}` }); return r.end(); } }
    r.writeHead(m ? 206 : 200, { ...h, 'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${s.size}` } : {}) });
    if (q.method === 'HEAD') return r.end(); fs.createReadStream(p, { start: a, end: b }).on('error', () => r.destroy()).pipe(r);
  });
}).listen(PORT, '127.0.0.1', 1024, () => console.log('serving', R, 'on', PORT));
