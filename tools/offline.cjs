// node tools/offline.cjs <index.html>: the page as the website serves it, with every other server out of reach. It must start on the
// library copy beside it, with no error, and the exporter must load; without that copy it must turn to the public one, once.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), PAGE = path.resolve(process.argv[2] || 'index.html'), lib = require('./lib.cjs');
(async () => {
  let bare = false; const asked = [];
  const server = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? PAGE : path.join(ROOT, path.normalize(u)); asked.push(u);
    if ((bare && u.startsWith('/vendor')) || !(u === '/' || u.startsWith('/vendor/')) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1'); await new Promise((s) => server.on('listening', s));
  const at = `http://127.0.0.1:${server.address().port}/`, bad = [], out = [];
  const browser = await lib.launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async () => { const c = await browser.newContext({ viewport: { width: 640, height: 400 } }), p = await c.newPage(); p.on('pageerror', (e) => bad.push(e.message)); await p.route((u) => !u.href.startsWith(at) && !/^(data|blob):/.test(u.href), (r) => { out.push(r.request().url()); r.abort(); }); return p; };
  let p = await open(); await p.goto(at); await lib.ready(p);
  const e = await p.evaluate(async () => { const m = await import('three/addons/exporters/GLTFExporter.js'); return { exporter: typeof m.GLTFExporter, message: document.getElementById('loadError').textContent, broken: window.__broken || [] }; });
  console.log('started on its own copy:', JSON.stringify(e), 'other servers asked for:', [...new Set(out.map((u) => new URL(u).host))].join(', ') || 'none');
  if (e.exporter !== 'function' || e.message || (e.broken.length || Object.keys(e.broken).length)) bad.push('not clean');
  if (out.some((u) => /jsdelivr/.test(u))) bad.push('asked the public copy although its own is there');
  await p.context().close(); bare = true; out.length = 0; p = await open(); asked.length = 0; // counted where the page is served: a reload may come before the first load is reported as done
  await p.goto(at).catch(() => {}); await p.waitForFunction(() => !document.getElementById('loadError').hidden, null, { timeout: 60000 });
  const loads = asked.filter((u) => u === '/').length;
  console.log('without the copy: loaded', loads, 'times, asked', [...new Set(out.map((u) => new URL(u).host))].join(', '), '| message:', await p.evaluate(() => document.getElementById('loadError').textContent));
  if (loads !== 2 || !out.some((u) => /jsdelivr/.test(u))) bad.push('did not turn to the public copy once');
  await browser.close(); server.close(); console.log(bad.length ? 'FAILED: ' + bad.join(' | ') : 'offline ok'); process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.log('FAILED', e.message); process.exit(1); });
