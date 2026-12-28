// Writes where the counties of Norway are: border.json in every county's folder, and a coarse counties.json for the map of the country.
// Also lines.json: every border over land just once, for the faint lines on the maps next door.
//
//   npm run borders
//
// Borders: Kartverket (CC BY 4.0), through github.com/robhop/fylker-og-kommuner. See the attribution note in README.md.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { feature } from 'topojson-client'

const FOLDER = { Buskerud: 'buskerud', Agder: 'agder', Akershus: 'akershus', Oslo: 'oslo', Finnmark: 'finnmark', Troms: 'troms', Østfold: 'ostfold', Vestland: 'vestland', 'Møre og Romsdal': 'more-romsdal', Telemark: 'telemark', Vestfold: 'vestfold', Rogaland: 'rogaland', Trøndelag: 'trondelag', Nordland: 'nordland', Innlandet: 'innlandet' }
const NORWAY = new URL('../src/locations/norway/', import.meta.url), file = new URL('../.cache/counties.geojson', import.meta.url)
if (!existsSync(file)) {
  const res = await fetch('https://raw.githubusercontent.com/robhop/fylker-og-kommuner/main/Fylker-M.geojson')
  if (!res.ok) throw new Error(`${res.status} for the borders`)
  await mkdir(new URL('.', file), { recursive: true })
  await writeFile(file, await res.text())
}
const KM = 110.57, flat = ([lon, lat]) => [lon * 111.32 * Math.cos((lat * Math.PI) / 180), lat * KM]
/** Leaves out the points that are less than `most` km from the line between their neighbours (Douglas–Peucker). */
function simple(ring, most) {
  const p = ring.map(flat), keep = new Set([0, ring.length - 1]), todo = [[0, ring.length - 1]]
  const far = ring.reduce((b, _, i) => (Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]) > Math.hypot(p[b][0] - p[0][0], p[b][1] - p[0][1]) ? i : b), 0)
  keep.add(far); todo.splice(0, 1, [0, far], [far, ring.length - 1]) // a ring starts and ends in the same point, so split it first
  for (let t; (t = todo.pop()); ) {
    const [a, b] = t, dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], long = dx * dx + dy * dy
    let worst = most, at = 0
    for (let i = a + 1; i < b; i++) { const k = long ? Math.min(1, Math.max(0, ((p[i][0] - p[a][0]) * dx + (p[i][1] - p[a][1]) * dy) / long)) : 0, d = Math.hypot(p[i][0] - p[a][0] - k * dx, p[i][1] - p[a][1] - k * dy); if (d > worst) { worst = d; at = i } }
    if (at) { keep.add(at); todo.push([a, at], [at, b]) }
  }
  return ring.filter((_, i) => keep.has(i)).slice(0, -1)
}
const area = (ring) => { const p = ring.map(flat); return Math.abs(p.reduce((s, b, i) => { const a = p.at(i - 1); return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2) }
/** [lat, lon, lat, lon, …] for every ring. Islets smaller than `least` km² are left out. */
const bake = (polygons, most, least, digits) => polygons.map((p) => p[0]).filter((r) => area(r) > least).map((r) => simple(r, most).flatMap(([lon, lat]) => [+lat.toFixed(digits), +lon.toFixed(digits)])).filter((r) => r.length > 5)

const all = {}
for (const { properties, geometry } of JSON.parse(await readFile(file, 'utf8')).features) {
  const folder = FOLDER[properties.name], polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  if (!folder) throw new Error(`Which folder is ${properties.name}?`)
  all[folder] = bake(polygons, 1.5, 40, 3)
  if (!existsSync(new URL(`${folder}/`, NORWAY))) continue
  const text = JSON.stringify(bake(polygons, 0.25, 2, 4))
  await writeFile(new URL(`${folder}/border.json`, NORWAY), text)
  console.log(`${folder}: ${(text.length / 1024).toFixed(0)} KB`)
}
await writeFile(new URL('counties.json', NORWAY), JSON.stringify(all))

// Neighbours have the very same corners along their border, so a run of shared corners is a border. The rest is coast, or the border with another country.
const features = JSON.parse(await readFile(file, 'utf8')).features, owners = new Map(), key = (p) => p.join()
const outlines = features.map(({ properties, geometry }) => ({ name: FOLDER[properties.name], rings: (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).map((p) => p[0].slice(0, -1)) }))
for (const { name, rings } of outlines) for (const ring of rings) for (const p of ring) owners.set(key(p), (owners.get(key(p)) ?? new Set()).add(name))
const world = JSON.parse(await readFile(new URL('../node_modules/world-atlas/countries-10m.json', import.meta.url), 'utf8'))
const abroad = feature(world, world.objects.countries).features.filter((c) => ['Sweden', 'Finland', 'Russia'].includes(c.properties.name)).flatMap(({ geometry: g }) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((p) => p[0])).flatMap((ring) => ring.slice(1).map((b, i) => [flat(ring[i]), flat(b)])).filter(([[x, y], [x2]]) => y > 58 * KM && Math.abs(x - x2) < 200) // Russia goes round the back of the globe
const foreign = (p) => { const [x, y] = flat(p); return abroad.some(([a, b]) => { const near = (q) => Math.abs(q[1] - y) < 80; if (!near(a) && !near(b)) return false; const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) < 5 }) }
const lines = []
for (const { name, rings } of outlines) for (const ring of rings) {
  const other = ring.map((p) => { const o = [...owners.get(key(p))].filter((n) => n !== name); return o.length ? o : foreign(p) ? ['abroad'] : [] })
  // The piece from corner i to the next one lies between us and whoever has both.
  const side = ring.map((_, i) => { const j = (i + 1) % ring.length; return other[i].find((n) => other[j].includes(n)) ?? (other[i].length && other[j].length && (other[i].includes('abroad') || other[j].includes('abroad')) ? 'abroad' : '') })
  const start = side.findIndex((s, i) => s !== side.at(i - 1)); if (start < 0) continue
  for (let i = 0; i < ring.length; ) {
    const who = side[(start + i) % ring.length], run = [ring[(start + i) % ring.length]]
    while (i < ring.length && side[(start + i) % ring.length] === who) run.push(ring[(start + ++i) % ring.length])
    if (who && (who === 'abroad' || name < who) && run.length > 2) lines.push([name, who, simple([...run, run[0]], 0.25).flatMap(([lon, lat]) => [+lat.toFixed(4), +lon.toFixed(4)])])
  }
}
const text = JSON.stringify(lines)
await writeFile(new URL('lines.json', NORWAY), text)
console.log(`lines: ${lines.length}, ${(text.length / 1024).toFixed(0)} KB`)
