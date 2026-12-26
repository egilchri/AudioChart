import fs from 'fs'; import { connect, sleep } from './cdp.mjs'; const c = await connect(9591), D = process.argv[2];
const P = JSON.parse(fs.readFileSync(D + '/manhattan_points.json')); await c.cmd('Page.navigate', { url: 'http://127.0.0.1:8795/bay3d.html?region=new-york-harbor&clock=11:30' }); await sleep(3000);
for (let i = 0; i < 40 && await c.ev('typeof window.__bay3d?.heightAt') !== 'function'; i++) await sleep(500); await sleep(8000);
const get = async () => JSON.parse(await c.ev(`(async()=>JSON.stringify(await Promise.all(${JSON.stringify(P)}.map(async([a,b])=>Math.round((await __bay3d.heightAt(a,b))*10)/10))))()`)); let H = await get(); await sleep(3000); const H2 = await get();
console.log(H.length, 'nulls', H2.filter(v => v == null).length, 'max', Math.max(...H2), 'changed', H.filter((v, i) => v !== H2[i]).length); fs.writeFileSync(D + '/manhattan_heights.json', JSON.stringify(H2)); process.exit(0);
