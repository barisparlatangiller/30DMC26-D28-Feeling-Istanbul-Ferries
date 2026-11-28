import { createRequire } from 'module'; const { chromium } = createRequire('/home/claude/d15/')('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
export async function open(port, w = 1080, h = 1350, q = '') {
  const root = '/home/claude/d28/docs';
  const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
  const srv = http.createServer((qq, r) => { let u = decodeURIComponent(qq.url.split('?')[0]); if (u === '/') u = '/index.html';
    let f = u.startsWith('/ff/inter/') ? '/home/claude/d21test/fonts/fontsource-inter/files/' + u.slice(10) : u.startsWith('/ff/x/') ? '/home/claude/d14film/fonts/' + u.slice(6) : path.join(root, u);
    fs.stat(f, (e, st) => { if (e) { r.writeHead(404); r.end(); return; }
      const rg = qq.headers.range; if (rg) { const [a, b] = rg.replace('bytes=', '').split('-').map(Number); const end = isNaN(b) ? st.size - 1 : b;
        r.writeHead(206, { 'content-range': `bytes ${a}-${end}/${st.size}`, 'accept-ranges': 'bytes', 'content-length': end - a + 1, 'content-type': 'application/octet-stream' }); fs.createReadStream(f, { start: a, end }).pipe(r); return; }
      r.writeHead(200, { 'content-type': types[path.extname(u)] || 'application/octet-stream', 'accept-ranges': 'bytes' }); fs.createReadStream(f).pipe(r); }); }).listen(port);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.route(/maplibre-gl@4\.7\.1\/dist\/(.*)/, rt => rt.fulfill({ path: '/home/claude/d17test/maplibre-gl-4.7.1/package/dist/' + rt.request().url().split('/dist/')[1] }));
  await p.route(/pmtiles@3\.2\.1\/dist\/pmtiles\.js/, rt => rt.fulfill({ path: '/home/claude/d17test/pmtiles-3.2.1/package/dist/pmtiles.js', contentType: 'application/javascript' }));
  await p.route(/fonts\.googleapis\.com|protomaps\.github\.io/, rt => rt.abort());
  await p.goto(`http://localhost:${port}/${q}`); await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  return { b, p, srv };
}
