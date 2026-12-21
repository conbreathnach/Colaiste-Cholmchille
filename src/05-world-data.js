// ---------------------------------------------------------------------------
// Real-world data: embedded blocks, map coordinates and heights outside the site
// ---------------------------------------------------------------------------
// build.py embeds every file of world/data as <script type="text/plain" id="w-NAME">. Blocks named near* are in the
// page before this script; the others may still be arriving, so worldBlob waits for the document to finish loading.
async function worldBlob(name, keep = false) { // -> Uint8Array, or null when the block is not in this build
  let el = document.getElementById('w-' + name);
  if (!el && document.readyState === 'loading') { await new Promise((r) => document.addEventListener('DOMContentLoaded', r, { once: true })); el = document.getElementById('w-' + name); }
  if (!el) return null;
  const s = atob(el.textContent.trim()), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  if (!keep) el.remove(); // the base64 text is no longer needed
  if (!el.dataset.z) return b;
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
}
async function worldJSON(name) { const b = await worldBlob(name); return b ? JSON.parse(new TextDecoder().decode(b)) : null; }
async function worldImage(name) { // -> ImageBitmap (no URL is fetched, so a page policy cannot block it), or null
  const el = document.getElementById('w-' + name), mime = el ? el.dataset.mime : 'image/webp', b = await worldBlob(name);
  return b ? createImageBitmap(new Blob([b], { type: mime }), { imageOrientation: 'none' }) : null;
}
// Grid written by world/pack.py: 'GRD1', int32 nx nz, float32 x0 z0 dx dz scale offset, int32 bytes per value (1 or 2),
// then nx*nz signed integers, row by row (x runs along a row), predicted from the left, upper and upper-left neighbours.
function readGrid(u8) {
  const d = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), nx = d.getInt32(4, true), nz = d.getInt32(8, true);
  const [x0, z0, dx, dz, scale, offset] = [12, 16, 20, 24, 28, 32].map((o) => d.getFloat32(o, true)), bytes = d.getInt32(36, true);
  const n = nx * nz, raw = bytes === 2 ? new Int16Array(n) : new Int8Array(n), v = new Float32Array(n), H = 40;
  for (let k = 0; k < n; k++) { // two-byte values are stored as all the low bytes, then all the high bytes
    const i = k % nx, j = (k - i) / nx, a = i ? raw[k - 1] : 0, b = j ? raw[k - nx] : 0, c = i && j ? raw[k - nx - 1] : 0;
    raw[k] = (bytes === 2 ? (u8[H + k] | (u8[H + n + k] << 8)) : u8[H + k]) + a + b - c;
    v[k] = raw[k] * scale + offset;
  }
  const g = { nx, nz, x0, z0, dx, dz, v, x1: x0 + (nx - 1) * dx, z1: z0 + (nz - 1) * dz };
  g.has = (x, z) => x >= g.x0 && x <= g.x1 && z >= g.z0 && z <= g.z1;
  g.at = (x, z) => { // bilinear, clamped to the edge
    const fx = Math.min(Math.max((x - x0) / dx, 0), nx - 1.001), fz = Math.min(Math.max((z - z0) / dz, 0), nz - 1.001);
    const i = fx | 0, j = fz | 0, u = fx - i, w = fz - j, k = j * nx + i;
    return (v[k] * (1 - u) + v[k + 1] * u) * (1 - w) + (v[k + nx] * (1 - u) + v[k + nx + 1] * u) * w;
  };
  return g;
}
// Model axes <-> Irish Transverse Mercator (EPSG:2157), fitted to the outlines of the existing school on the council's
// OS site location map (mean error 0.22 m; world/fit in the repo). +z points to true bearing 349.377 degrees.
const GEO = { phi: 0.16596755, x0: 62.2346, z0: -36.0066, E0: 507200, N0: 722432, bearingZ: 349.3774, R: 6371000 * 7 / 6 };
GEO.c = Math.cos(GEO.phi); GEO.s = Math.sin(GEO.phi);
GEO.fromITM = (E, N) => { const e = E - GEO.E0, n = N - GEO.N0; return [GEO.x0 - GEO.c * e - GEO.s * n, GEO.z0 - GEO.s * e + GEO.c * n]; };
GEO.toITM = (x, z) => { const u = x - GEO.x0, w = z - GEO.z0; return [GEO.E0 - GEO.c * u - GEO.s * w, GEO.N0 - GEO.s * u + GEO.c * w]; };
// The Earth falls away from the plane of the school: metres of drop (with average refraction) at a distance from it
GEO.drop = (x, z) => { const d2 = (x - 50) * (x - 50) + (z + 20) * (z + 20); return d2 / (2 * GEO.R); };
// Direction of a compass bearing (degrees from true north, clockwise) in model axes
GEO.dir = (deg) => { const a = (deg - GEO.bearingZ) * Math.PI / 180; return [-Math.sin(a), Math.cos(a)]; };
const SEA_Y = -28.2;                                   // mean sea level (0 m OD) below the school's floor level
const NEAR = { cx: 50, cz: -20, h: 2400 };             // the detailed square round the school
const inNear = (x, z) => Math.abs(x - NEAR.cx) <= NEAR.h && Math.abs(z - NEAR.cz) <= NEAR.h;
const WGRID = {};                                      // decoded grids by name: near_dem, near_water, far_dem, far_water
async function loadGrid(name) { const b = await worldBlob(name); if (b) WGRID[name] = readGrid(b); return WGRID[name] || null; }
// Real land surface in model metres (sea at sea level), including the Earth's drop. NaN where there is no data yet.
function demY(x, z) {
  const g = WGRID.near_dem && WGRID.near_dem.has(x, z) ? WGRID.near_dem : WGRID.far_dem;
  return g && g.has(x, z) ? Math.max(g.at(x, z), SEA_Y) - GEO.drop(x, z) : NaN;
}
