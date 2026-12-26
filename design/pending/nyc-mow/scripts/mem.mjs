// node mem.mjs : the open page's memory before and after a clean-up
import { connect, sleep } from './cdp.mjs'; import fs from 'node:fs'; const c = await connect(9591), M = o => Math.round((o.usedSize + (o.backingStorageSize || 0)) / 1e6);
const a = (await c.cmd('Runtime.getHeapUsage')).result; await c.cmd('HeapProfiler.collectGarbage'); await sleep(1500); const b = (await c.cmd('Runtime.getHeapUsage')).result;
console.log('MB held before a clean-up', M(a), 'after', M(b), 'districts', await c.ev("__bay3d.towns.filter(t=>t.state==='ready').map(t=>t.file).join()"), 'held', await c.ev(fs.readFileSync('audit.js', 'utf8'))); process.exit(0);
