import { connect, sleep } from './cdp.mjs'; const c = await connect(9591); console.log(await c.ev(process.argv[2])); if (process.argv[3]) await c.shot(process.argv[3]); process.exit(0);
