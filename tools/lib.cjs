// Shared by the QA tools: at most CC_SLOTS (default 3) headless browsers run at once on this machine, so parallel jobs
// do not starve each other into timeouts. A slot is a lock file holding the owner's pid; stale ones are taken over.
const fs = require('fs'), path = require('path'), os = require('os');
const DIR = path.join(os.tmpdir(), 'cc-slots'), N = +(process.env.CC_SLOTS || 3);
const mine = new Set(); // one slot for each browser this process has open
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
function tryTake() {
  fs.mkdirSync(DIR, { recursive: true });
  for (let i = 0; i < N; i++) {
    const f = path.join(DIR, String(i));
    try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); mine.add(f); return f; } catch (e) { /* taken */ }
    let pid = 0; try { pid = +fs.readFileSync(f, 'utf8'); } catch (e) { continue; }
    if (pid && !alive(pid)) { try { fs.unlinkSync(f); } catch (e) { /* someone else cleaned it */ } }
  }
  return null;
}
function release(f) { if (mine.delete(f)) try { fs.unlinkSync(f); } catch (e) { /* gone */ } }
const releaseAll = () => { for (const f of [...mine]) release(f); };
process.on('exit', releaseAll);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { releaseAll(); process.exit(1); });
// The checks of a release (CC_PRIO=1, set by verify.sh) get the next free slot before anybody else: they leave a note while they wait.
const PRIO = process.env.CC_PRIO ? path.join(DIR, 'prio-' + process.pid) : '';
function mustWait() {
  if (PRIO || !fs.existsSync(DIR)) return false;
  for (const f of fs.readdirSync(DIR)) if (f.startsWith('prio-')) { if (alive(+f.slice(5))) return true; try { fs.unlinkSync(path.join(DIR, f)); } catch (e) { /* gone */ } }
  return false;
}
async function launch(chromium, opts) {
  let slot = mustWait() ? null : tryTake();
  if (!slot && PRIO) { fs.writeFileSync(PRIO, ''); mine.add(PRIO); }
  while (!slot) { await new Promise((r) => setTimeout(r, 700 + Math.random() * 600)); slot = mustWait() ? null : tryTake(); }
  if (PRIO) release(PRIO);
  const b = await chromium.launch(opts);
  b.on('disconnected', () => release(slot));
  // Every check sees the page as visitors on a normal PC do: 16 cores and a full-size screen, whatever this machine has. (This
  // machine has 4 cores, so for a while only the light version was ever tested, and the full one stopped with an error.)
  // CC_DEVICE=light checks the version that phones and small computers get; a caller can also pass its own `cores` and `screen`.
  const make = b.newContext.bind(b), light = process.env.CC_DEVICE === 'light';
  b.newContext = async (o = {}) => {
    const { cores = light || o.isMobile ? 4 : 16, ...rest } = o;
    if (!rest.screen && !rest.isMobile && rest.viewport !== null) rest.screen = { width: 1920, height: 1080 };
    const c = await make(rest);
    await c.addInitScript((n) => { Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { configurable: true, get: () => n }); }, cores);
    return c;
  };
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
