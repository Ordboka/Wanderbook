// Lakes and big rivers for a place, as water.json. Heights are not in it: the scene reads those from its own relief.json.
//
//   npm run water -- sweden/dalarna [--least 6]     within the border of the county and a little around it; `least` is the smallest lake, in square km
//   npm run water -- sweden --least 150             the big lakes only, for the map of a country with counties
//
// Shores and rivers: Natural Earth 1:10m, public domain. See README.md.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'

const [place, ...rest] = process.argv.slice(2), least = +(rest[rest.indexOf('--least') + 1] || 6)
if (!place) throw new Error('Usage: npm run water -- <location path> [--least 6]')
const here = new URL(`../src/locations/${place}/`, import.meta.url), json = async (url) => JSON.parse(await readFile(url, 'utf8')), country = existsSync(new URL('counties.json', here))
const border = country ? Object.values(await json(new URL('counties.json', here))).flat() : await json(new URL('border.json', here))
const lats = border.flatMap((r) => r.filter((_, i) => i % 2 === 0)), lons = border.flatMap((r) => r.filter((_, i) => i % 2)), low = (a) => a.reduce((x, y) => Math.min(x, y)), high = (a) => a.reduce((x, y) => Math.max(x, y))
const [s, n, w, e] = [low(lats) - 0.25, high(lats) + 0.25, low(lons) - 0.5, high(lons) + 0.5], inside = ([lon, lat]) => lat > s && lat < n && lon > w && lon < e

const cache = new URL('../.cache/ne/', import.meta.url); await mkdir(cache, { recursive: true })
const load = async (name) => {
  const file = new URL(`${name}.geojson`, cache)
  if (!existsSync(file)) { const res = await fetch(`https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/${name}.geojson`); if (!res.ok) throw new Error(`${res.status} for ${name}`); await writeFile(file, await res.text()) }
  return (await json(file)).features.filter((f) => f.geometry?.coordinates?.length)
}
const wide = 111.32 * Math.cos((((s + n) / 2) * Math.PI) / 180), km2 = (r) => Math.abs(r.reduce((t, [x, y], i) => { const [a, b] = r.at(i - 1); return t + (a * y - x * b) }, 0) / 2) * wide * 110.57
/** Drops the points that do not matter. */
const thin = (p, far) => { if (p.length < 3) return p; const [a, b] = [p[0], p.at(-1)], dx = (b[0] - a[0]) * wide, dy = (b[1] - a[1]) * 110.57, l = Math.hypot(dx, dy) || 1; let k = 0, most = far; p.forEach((q, i) => { const u = (q[0] - a[0]) * wide, v = (q[1] - a[1]) * 110.57, d = l > 1 ? Math.abs(u * dy - v * dx) / l : Math.hypot(u, v); if (i && i < p.length - 1 && d > most) { most = d; k = i } }); return k ? [...thin(p.slice(0, k + 1), far).slice(0, -1), ...thin(p.slice(k), far)] : [a, b] }
const flat = (p) => p.flatMap(([lon, lat]) => [+lat.toFixed(country ? 2 : 3), +lon.toFixed(country ? 2 : 3)]), far = country ? 1.5 : 0.35

const lakes = []
for (const file of ['ne_10m_lakes', 'ne_10m_lakes_europe']) for (const { geometry: g, properties: p } of await load(file)) for (const [ring] of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
  if (!ring.some(inside)) continue
  const open = ring.slice(0, -1), size = km2(open), half = Math.floor(open.length / 2), mid = open.reduce((t, [x, y]) => [t[0] + x / open.length, t[1] + y / open.length], [0, 0])
  if (size < least || lakes.some((l) => Math.hypot((l.mid[0] - mid[0]) * wide, (l.mid[1] - mid[1]) * 110.57) < 2)) continue // some are in both files
  lakes.push({ mid, name: p.name ?? '', km2: Math.round(size), ring: flat([...thin(open.slice(0, half + 1), far).slice(0, -1), ...thin([...open.slice(half), open[0]], far).slice(0, -1)]) })
}
lakes.sort((a, b) => b.km2 - a.km2)
const rivers = []
if (!country) for (const file of ['ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe']) for (const { geometry: g, properties: p } of await load(file)) for (const line of g.type === 'LineString' ? [g.coordinates] : g.coordinates) {
  let run = []; const end = () => { if (run.length > 2) rivers.push({ name: p.name ?? '', at: flat(thin(run, far)) }); run = [] }
  for (const q of line) inside(q) ? run.push(q) : end()
  end()
}
const file = new URL('water.json', here)
await writeFile(file, JSON.stringify({ lakes: lakes.map(({ mid, ...l }) => l), rivers }))
console.log(`${lakes.length} lakes:`, lakes.map((l) => `${l.name || '?'} ${l.km2} km² (${l.mid[1].toFixed(2)}, ${l.mid[0].toFixed(2)})`).join('; '))
for (const [i, r] of rivers.entries()) console.log(`river ${i} ${r.name || '?'}: ${r.at.slice(0, 2)} → ${r.at.slice(-2)}, ${r.at.length / 2} points`)
