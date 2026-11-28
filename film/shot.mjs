import { open } from './harness.mjs';
const { b, p, srv } = await open(8901, 1440, 900);
await p.waitForTimeout(6000); await p.screenshot({ path: 'out/site.jpg', type: 'jpeg' });
await p.evaluate(() => APP.map.jumpTo({ center: [29.005, 41.025], zoom: 13.6, pitch: 60, bearing: -25 })); await p.waitForTimeout(8000); await p.screenshot({ path: 'out/site2.jpg', type: 'jpeg' });
await b.close(); srv.close();
