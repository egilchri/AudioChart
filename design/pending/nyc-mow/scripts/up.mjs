import { connect } from './cdp.mjs'; const c = await connect(9591); await c.ev('__meDot.atGround&&__meDot.up(),1'); process.exit(0);
