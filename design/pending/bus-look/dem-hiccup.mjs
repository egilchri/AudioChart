// node dem-hiccup.mjs (v1230): the elevation with USGS's files blocked (a hiccup), then let through: the Presidio's ground
// must come back as land, and the blocked read must not be cached. Chrome :9611, repo root on :8811.
import { connect, sleep } from '../live-tour/cdp.mjs';
const c = await connect(9611);
await c.cmd('Page.enable'); await c.cmd('Page.bringToFront'); await c.cmd('Network.enable');
await c.cmd('Network.setBypassServiceWorker', { bypass: true });
await c.cmd('Network.setBlockedURLs', { urls: ['*prd-tnm.s3.amazonaws.com*'] });   // (blocked from the start: the files never open)
await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8811/www/bay3d.html?region=sf-bay' });
for (let i = 0; i < 60; i++) { await sleep(1000); if (await c.ev(`!!window.__bay3d?.camera`) === true) break; }
const probe = `(async () => { const T = await import('./js/terrain3d.js'); const box = [-122.475, 37.785, -122.445, 37.805];
  const g = await T.readDem(...box, 0, true); let land = 0; for (const v of g.elev) if (v > 2) land++;
  const c = await T.cacheP, keys = (await c.keys()).map(r => r.url), cached = keys.filter(u => u.includes('/dem2/0b/-122.47500,37.78500')).length, old = keys.filter(u => u.includes('/__helm3d/dem/')).length;
  return JSON.stringify({ partial: !!g.partial, landFrac: +(land / g.elev.length).toFixed(3), cached, oldKeys: old }); })()`;
console.log('blocked: ', await c.ev(probe));
await c.cmd('Network.setBlockedURLs', { urls: [] });
console.log('unblocked:', await c.ev(probe));
const warns = await c.ev(`(window.__helm3dLog || []).filter(s => /dem/.test(s)).slice(-4).join(' | ')`);
console.log('log:', warns);
process.exit(0);
