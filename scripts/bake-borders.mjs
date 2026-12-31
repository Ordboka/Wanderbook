// Writes where the counties of a country are: border.json in every county's folder, and a coarse counties.json for the map of the country.
// Also lines.json: every border over land just once, for the faint lines on the maps next door.
//
//   npm run borders              all countries
//   npm run borders -- sweden    only this one. Run it again when a county gets a folder.
//   npm run borders -- lithuania a country without counties: its own border, from Natural Earth
//
// Norway: Kartverket (CC BY 4.0), through github.com/robhop/fylker-og-kommuner. Sweden: Statistics Sweden (SCB), RegSO 2025 (CC0).
// See the attribution note in README.md.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { feature } from 'topojson-client'

const cache = new URL('../.cache/', import.meta.url)
/** A file from the net, once. */
async function download(name, url) {
  const file = new URL(name, cache)
  if (!existsSync(file)) {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${res.status} for ${url}`)
    await mkdir(cache, { recursive: true })
    await writeFile(file, await res.text())
  }
  return JSON.parse(await readFile(file, 'utf8')).features
}
const rings = ({ type, coordinates }) => (type === 'Polygon' ? [coordinates] : coordinates)
/** Makes one outline of many small areas that fit together exactly: what only one of them has is the outside. Holes are left out. */
function dissolve(polygons) {
  const edges = new Map(), key = (p) => p.join()
  for (const p of polygons) for (const ring of p) for (let i = 1; i < ring.length; i++) {
    const a = key(ring[i - 1]), b = key(ring[i]); if (a === b) continue
    if (!edges.delete(`${b} ${a}`)) edges.set(`${a} ${b}`, [ring[i - 1], ring[i]])
  }
  const from = new Map(), out = []
  for (const e of edges.values()) { const k = key(e[0]); from.set(k, [...(from.get(k) ?? []), e]) }
  for (const start of edges.values()) {
    if (start.used) continue
    const ring = [start[0]]
    for (let e = start; e && !e.used; e = from.get(key(e[1]))?.find((n) => !n.used)) { e.used = true; ring.push(e[1]) }
    if (ring.length > 3 && key(ring[0]) === key(ring.at(-1))) out.push(ring)
  }
  const turn = (ring) => Math.sign(ring.reduce((s, b, i) => { const a = ring.at(i - 1); return s + a[0] * b[1] - b[0] * a[1] }, 0)), way = turn(out.reduce((a, b) => (b.length > a.length ? b : a)))
  return out.filter((ring) => turn(ring) === way).map((ring) => [ring])
}

const FYLKER = { Buskerud: 'buskerud', Agder: 'agder', Akershus: 'akershus', Oslo: 'oslo', Finnmark: 'finnmark', Troms: 'troms', Østfold: 'ostfold', Vestland: 'vestland', 'Møre og Romsdal': 'more-romsdal', Telemark: 'telemark', Vestfold: 'vestfold', Rogaland: 'rogaland', Trøndelag: 'trondelag', Nordland: 'nordland', Innlandet: 'innlandet' }
/** By the official code of the county. */
const LAN = { '01': 'stockholm', '03': 'uppsala', '04': 'sodermanland', '05': 'ostergotland', '06': 'jonkoping', '07': 'kronoberg', '08': 'kalmar', '09': 'gotland', 10: 'blekinge', 12: 'skane', 13: 'halland', 14: 'vastra-gotaland', 17: 'varmland', 18: 'orebro', 19: 'vastmanland', 20: 'dalarna', 21: 'gavleborg', 22: 'vasternorrland', 23: 'jamtland', 24: 'vasterbotten', 25: 'norrbotten' }
/** `counties` gives the outline of each, by its folder. `abroad` is who else is next door by land, and `south` is where to start looking for them. */
const COUNTRIES = {
  norway: {
    abroad: ['Sweden', 'Finland', 'Russia'], south: 58,
    counties: async () => (await download('counties.geojson', 'https://raw.githubusercontent.com/robhop/fylker-og-kommuner/main/Fylker-M.geojson')).map(({ properties: { name }, geometry }) => { if (!FYLKER[name]) throw new Error(`Which folder is ${name}?`); return [FYLKER[name], rings(geometry)] }),
  },
  sweden: {
    abroad: ['Norway', 'Finland'], south: 58,
    counties: () => Promise.all(Object.keys(LAN).sort().map(async (code) => [LAN[code], dissolve((await download(`lan-${code}.geojson`, `https://geodata.scb.se/geoserver/stat/wfs?service=WFS&request=GetFeature&version=1.1.0&typeName=stat:RegSO_2025&outputFormat=application/json&srsName=EPSG:4326&CQL_FILTER=lanskod='${code}'`)).flatMap((f) => rings(f.geometry)))])),
  },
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

const world = JSON.parse(await readFile(new URL('../node_modules/world-atlas/countries-10m.json', import.meta.url), 'utf8'))
const wanted = process.argv.slice(2)
/** Countries with one page and no counties yet get a border.json of their own, from Natural Earth. */
const WHOLE = { lithuania: 'Lithuania' }
for (const [country, name] of Object.entries(WHOLE)) {
  if (wanted.length && !wanted.includes(country)) continue
  const text = JSON.stringify(bake(rings(feature(world, world.objects.countries).features.find((c) => c.properties.name === name).geometry), 0.25, 2, 4))
  await writeFile(new URL(`../src/locations/${country}/border.json`, import.meta.url), text)
  console.log(`${country}: ${(text.length / 1024).toFixed(0)} KB`)
}
for (const [country, { abroad: next, south, counties: load }] of Object.entries(COUNTRIES)) {
  if (wanted.length && !wanted.includes(country)) continue
  const HOME = new URL(`../src/locations/${country}/`, import.meta.url), counties = await load()
  const all = {}
  for (const [folder, polygons] of counties) {
    all[folder] = bake(polygons, 1.5, 40, 3)
    if (!existsSync(new URL(`${folder}/`, HOME))) continue
    const text = JSON.stringify(bake(polygons, 0.25, 2, 4))
    await writeFile(new URL(`${folder}/border.json`, HOME), text)
    console.log(`${folder}: ${(text.length / 1024).toFixed(0)} KB`)
  }
  await writeFile(new URL('counties.json', HOME), JSON.stringify(all))

  // Neighbours have the very same corners along their border, so a run of shared corners is a border. The rest is coast, or the border with another country.
  const owners = new Map(), key = (p) => p.join()
  const outlines = counties.map(([name, polygons]) => ({ name, rings: polygons.map((p) => p[0].slice(0, -1)) }))
  for (const { name, rings } of outlines) for (const ring of rings) for (const p of ring) owners.set(key(p), (owners.get(key(p)) ?? new Set()).add(name))
  const abroad = feature(world, world.objects.countries).features.filter((c) => next.includes(c.properties.name)).flatMap(({ geometry: g }) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((p) => p[0])).flatMap((ring) => ring.slice(1).map((b, i) => [flat(ring[i]), flat(b)])).filter(([[x, y], [x2]]) => y > south * KM && Math.abs(x - x2) < 200) // Russia goes round the back of the globe
  // Filed by how far north they are, because every bit of coast asks.
  const ROW = 20, rows = new Map()
  for (const e of abroad) for (let r = Math.floor((Math.min(e[0][1], e[1][1]) - 5) / ROW); r <= (Math.max(e[0][1], e[1][1]) + 5) / ROW; r++) rows.set(r, [...(rows.get(r) ?? []), e])
  const foreign = (p) => { const [x, y] = flat(p); return (rows.get(Math.floor(y / ROW)) ?? []).some(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) < 5 }) }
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
  await writeFile(new URL('lines.json', HOME), text)
  console.log(`${country} lines: ${lines.length}, ${(text.length / 1024).toFixed(0)} KB`)
}
