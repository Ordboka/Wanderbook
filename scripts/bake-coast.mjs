// Shores for the small maps on the slips in ui/spot.ts, as ui/coast.json: land and lakes around the Baltic and the North Sea, with every island that can be seen on them.
//
//   npm run coast
//
// Numbers are thousandths of a degree, latitude and longitude in turn, and each is the step from the one before.
// Land: the simplified land polygons of https://osmdata.openstreetmap.de, 24 MB, once. © OpenStreetMap contributors, ODbL.
// Lakes: Natural Earth 1:10m, public domain. See README.md.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const S = 49, N = 73, W = -6, E = 46, FAR = 0.25, ISLAND = 0.6, LAKE = 12
/** What the maps are about. Around it only the large things matter, for when one of them is zoomed far out. */
const near = ([lon, lat]) => lat > 53.5 && lat < 71.6 && lon > 3.5 && lon < 32, less = (q) => (near(q) ? 1 : 40)
const cache = new URL('../.cache/', import.meta.url), osm = new URL('osm/', cache), ne = new URL('ne/', cache), name = 'simplified-land-polygons-complete-3857', shp = new URL(`land/${name}/simplified_land_polygons.shp`, osm)
await Promise.all([osm, ne].map((d) => mkdir(d, { recursive: true })))
const get = async (url) => { const r = await fetch(url, { headers: { 'User-Agent': 'diorama-map-check/1.0' } }); if (!r.ok) throw new Error(`${r.status} for ${url}`); return Buffer.from(await r.arrayBuffer()) }
if (!existsSync(shp)) { const zip = new URL('land.zip', osm); await writeFile(zip, await get(`https://osmdata.openstreetmap.de/download/${name}.zip`)); execFileSync('unzip', ['-oq', fileURLToPath(zip), '-d', fileURLToPath(new URL('land', osm))]) }

/** In kilometres: [lon, lat] is not as wide as it is high up here. */
const wide = (lat) => 111.32 * Math.cos((lat * Math.PI) / 180), far2 = ([ax, ay], [bx, by], [x, y]) => { const k = wide(y), dx = (bx - ax) * k, dy = (by - ay) * 110.57, u = (x - ax) * k, v = (y - ay) * 110.57, t = Math.max(0, Math.min(1, (u * dx + v * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(u - t * dx, v - t * dy) }
const km2 = (r) => Math.abs(r.reduce((t, [x, y], i) => { const [a, b] = r.at(i - 1); return t + (a * y - x * b) }, 0) / 2) * wide(r[0][1]) * 110.57
/** Drops the points that do not matter. */
function thin(p) {
  const keep = new Uint8Array(p.length), todo = [[0, p.length - 1]]; keep[0] = keep[p.length - 1] = 1
  while (todo.length) { const [a, b] = todo.pop(); let k = 0, most = FAR; for (let i = a + 1; i < b; i++) { const d = far2(p[a], p[b], p[i]); if (d > most && d > FAR * (near(p[i]) ? 1 : 12)) { most = d; k = i } } if (k) { keep[k] = 1; todo.push([a, k], [k, b]) } }
  return p.filter((_, i) => keep[i])
}
/** Around from the first point to the one farthest away, and back. */
const ring = (r) => { const half = r.reduce((best, q, i) => (Math.hypot(q[0] - r[0][0], q[1] - r[0][1]) > Math.hypot(r[best][0] - r[0][0], r[best][1] - r[0][1]) ? i : best), 0); return [...thin(r.slice(0, half + 1)).slice(0, -1), ...thin([...r.slice(half), r[0]]).slice(0, -1)] }
/** What is outside the box is cut off along its edge. */
const clip = (r) => [[0, W, 1], [0, E, -1], [1, S, 1], [1, N, -1]].reduce((p, [k, at, way]) => p.flatMap((b, i) => { const a = p.at(i - 1), ins = (q) => (q[k] - at) * way >= 0, cut = () => { const t = (at - a[k]) / (b[k] - a[k]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }; return ins(b) ? (ins(a) ? [b] : [cut(), b]) : ins(a) ? [cut()] : [] }), r)
const steps = (r) => { let la = 0, lo = 0; return r.flatMap(([lon, lat]) => { const a = Math.round(lat * 1000), o = Math.round(lon * 1000), d = [a - la, o - lo]; la = a; lo = o; return d }) }

const buf = await readFile(shp), R = 6378137, deg = 180 / Math.PI, geo = (x, y) => [(x / R) * deg, (2 * Math.atan(Math.exp(y / R)) - Math.PI / 2) * deg], land = []
for (let o = 100; o < buf.length; ) {
  const long = buf.readInt32BE(o + 4) * 2, at = o + 8; o = at + long
  const [x0, y0, x1, y1] = [4, 12, 20, 28].map((k) => buf.readDoubleLE(at + k)), [a, b] = geo(x0, y0), [c, d] = geo(x1, y1)
  if (c < W || a > E || d < S || b > N) continue
  // Only the outline. Holes are rare in land.
  const parts = buf.readInt32LE(at + 36), from = at + 44 + parts * 4, end = parts > 1 ? buf.readInt32LE(at + 48) : buf.readInt32LE(at + 40)
  const r = clip(Array.from({ length: end - 1 }, (_, k) => geo(buf.readDoubleLE(from + k * 16), buf.readDoubleLE(from + k * 16 + 8))))
  if (r.length > 3 && km2(r) >= ISLAND * less(r[0])) land.push(ring(r))
}
const lakes = []
for (const f of ['ne_10m_lakes', 'ne_10m_lakes_europe']) {
  const file = new URL(`${f}.geojson`, ne)
  if (!existsSync(file)) await writeFile(file, await get(`https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/${f}.geojson`))
  for (const { geometry: g } of JSON.parse(await readFile(file, 'utf8')).features) for (const [outer] of !g?.coordinates?.length ? [] : g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
    const r = clip(outer.slice(0, -1)); if (r.length < 4 || km2(r) < LAKE * less(r[0])) continue
    const mid = [0, 1].map((k) => r.reduce((t, q) => t + q[k] / r.length, 0))
    if (!lakes.some((l) => Math.hypot((l.mid[0] - mid[0]) * wide(mid[1]), (l.mid[1] - mid[1]) * 110.57) < 2)) lakes.push({ mid, r: ring(r) }) // some are in both files
  }
}
const size = (r) => -km2(r), out = { box: [S, N, W, E], land: land.filter((r) => r.length > 2).sort((a, b) => size(a) - size(b)).map(steps), lakes: lakes.map((l) => l.r).filter((r) => r.length > 2).map(steps) }
await writeFile(new URL('../src/ui/coast.json', import.meta.url), JSON.stringify(out))
console.log(`${out.land.length} pieces of land, ${out.lakes.length} lakes, ${[...out.land, ...out.lakes].reduce((s, r) => s + r.length / 2, 0)} points`)
