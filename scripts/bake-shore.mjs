// Gives a relief.json the real shore. The heights of bake-relief.mjs know mountains, but not where the water starts between low islands.
// Run it after `npm run relief`, for a county that is mostly islands.
//
//   node scripts/bake-shore.mjs sweden/stockholm [--lake R1433877 ...]     `lake` is a relation in OpenStreetMap that becomes water with islands in it, at sea level
//
// Land: the simplified land polygons of https://osmdata.openstreetmap.de, 24 MB, once. © OpenStreetMap contributors, ODbL. See README.md.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const [place, ...rest] = process.argv.slice(2), lakes = rest.filter((v) => v !== '--lake')
if (!place) throw new Error('Usage: node scripts/bake-shore.mjs <location path> [--lake R123 ...]')
const agent = { headers: { 'User-Agent': 'diorama-map-check/1.0' } }, dir = new URL('../.cache/osm/', import.meta.url), name = 'simplified-land-polygons-complete-3857', shp = new URL(`land/${name}/simplified_land_polygons.shp`, dir)
await mkdir(dir, { recursive: true })
const get = async (url) => { const r = await fetch(url, agent); if (!r.ok) throw new Error(`${r.status} for ${url}`); return Buffer.from(await r.arrayBuffer()) }
if (!existsSync(shp)) { const zip = new URL('land.zip', dir); await writeFile(zip, await get(`https://osmdata.openstreetmap.de/download/${name}.zip`)); execFileSync('unzip', ['-oq', zip.pathname, '-d', new URL('land', dir).pathname]) }

const file = new URL(`../src/locations/${place}/relief.json`, import.meta.url), data = JSON.parse(await readFile(file, 'utf8')), { lat0, lon0, cell, cols, rows } = data
const S = 8, W = cols * S, H = rows * S, wide = 111.32 * Math.cos((lat0 * Math.PI) / 180), dry = new Uint8Array(W * H)
const spot = (lat, lon) => [((((lon - lon0) * wide) / cell + (cols - 1) / 2 + 0.5) * S), ((((lat0 - lat) * 110.57) / cell + (rows - 1) / 2 + 0.5) * S)]
/** Colours in between the crossings, row by row: what is inside a ring in a ring is out again. */
const fill = (rings, v) => {
  const cross = new Map()
  for (const r of rings) r.forEach(([x1, y1], i) => { const [x0, y0] = r.at(i - 1), [a, b] = y0 < y1 ? [y0, y1] : [y1, y0]; for (let y = Math.max(0, Math.ceil(a - 0.5)); y + 0.5 < b && y < H; y++) { const x = x0 + ((y + 0.5 - y0) / (y1 - y0)) * (x1 - x0), l = cross.get(y); if (l) l.push(x); else cross.set(y, [x]) } })
  for (const [y, xs] of cross) { xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x + 0.5 < xs[i + 1] && x < W; x++) dry[y * W + x] = v }
}
const buf = await readFile(shp), R = 6378137, degree = 180 / Math.PI
let polygons = 0
for (let o = 100; o < buf.length; ) {
  const long = buf.readInt32BE(o + 4) * 2, at = o + 8; o = at + long
  const [x0, y0, x1, y1] = [4, 12, 20, 28].map((k) => buf.readDoubleLE(at + k)), geo = (x, y) => spot((2 * Math.atan(Math.exp(y / R)) - Math.PI / 2) * degree, (x / R) * degree), [a, d] = geo(x0, y0), [c, b] = geo(x1, y1)
  if (c < 0 || a > W || d < 0 || b > H) continue
  const parts = buf.readInt32LE(at + 36), points = buf.readInt32LE(at + 40), first = [...Array.from({ length: parts }, (_, i) => buf.readInt32LE(at + 44 + i * 4)), points], from = at + 44 + parts * 4
  fill(Array.from({ length: parts }, (_, i) => Array.from({ length: first[i + 1] - first[i] }, (_, k) => geo(buf.readDoubleLE(from + (first[i] + k) * 16), buf.readDoubleLE(from + (first[i] + k) * 16 + 8)))), 1); polygons++
}
for (const id of lakes) {
  const kept = new URL(`${id}.json`, dir); if (!existsSync(kept)) await writeFile(kept, await get(`https://nominatim.openstreetmap.org/lookup?osm_ids=${id}&format=json&polygon_geojson=1&polygon_threshold=0.0008`))
  const [{ geojson: g }] = JSON.parse(await readFile(kept, 'utf8')); for (const p of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) fill(p.map((r) => r.map(([lon, lat]) => spot(lat, lon))), 0)
}
const shore = Buffer.alloc(cols * rows)
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { let n = 0; for (let i = 0; i < S; i++) for (let k = 0; k < S; k++) n += dry[(r * S + i) * W + c * S + k]; shore[r * cols + c] = Math.round((n / S / S) * 255) }
await writeFile(file, JSON.stringify({ ...data, shore: shore.toString('base64') }))
console.log(`${polygons} islands and mainlands, ${lakes.length} lakes → ${file.pathname}`)
