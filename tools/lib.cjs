// Shared by the QA tools: at most CC_SLOTS (default 3) headless browsers run at once on this machine, so parallel jobs
// do not starve each other into timeouts. A slot is a lock file holding the owner's pid; stale ones are taken over.
const fs = require('fs'), path = require('path'), os = require('os');
const DIR = path.join(os.tmpdir(), 'cc-slots'), N = +(process.env.CC_SLOTS || 3);
let mine = null;
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
function tryTake() {
  fs.mkdirSync(DIR, { recursive: true });
  for (let i = 0; i < N; i++) {
    const f = path.join(DIR, String(i));
    try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); mine = f; return true; } catch (e) { /* taken */ }
    let pid = 0; try { pid = +fs.readFileSync(f, 'utf8'); } catch (e) { continue; }
    if (pid && !alive(pid)) { try { fs.unlinkSync(f); } catch (e) { /* someone else cleaned it */ } }
  }
  return false;
}
function release() { if (mine) { try { fs.unlinkSync(mine); } catch (e) { /* gone */ } mine = null; } }
process.on('exit', release);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { release(); process.exit(1); });
async function launch(chromium, opts) {
  while (!mine && !tryTake()) await new Promise((r) => setTimeout(r, 700 + Math.random() * 600));
  const b = await chromium.launch(opts);
  b.on('disconnected', release);
  return b;
}
// waits until the model is built; stops at once when the page reports that it could not start (window.__bootError)
async function ready(page, limit = 150000) {
  for (const t = Date.now(); Date.now() - t < limit; await new Promise((r) => setTimeout(r, 250))) {
    const s = await page.evaluate(() => (window.__ready === true ? 'ready' : window.__bootError || '')).catch(() => '');
    if (s === 'ready') return; if (s) throw new Error('the page could not start: ' + s);
  }
  throw new Error(`the page was not ready after ${limit / 1000} s`);
}
module.exports = { launch, ready };
