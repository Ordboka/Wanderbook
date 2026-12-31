// Turns a country into a small terrain.json: real coastline, real mountains.
//
//   npm run terrain -- <location path> <country name> [--south --north --west --east] [--neighbours A,B] [--margin 150] [--cells 400]
//   npm run terrain -- norway Norway --south 57 --north 72 --west 4 --east 32 --neighbours Sweden,Finland,Russia
//
// Coastline: Natural Earth 1:10m (public domain), via the world-atlas package.
// Heights:   Terrain Tiles on AWS (Mapzen/Tilezen Joerd). See the attribution note in README.md.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { feature } from 'topojson-client'
import { PNG } from 'pngjs'

const args = process.argv.slice(2)
const flags = {}
const words = []
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (flags[args[i].slice(2)] = isNaN(args[++i]) ? args[i] : +args[i]) : words.push(args[i])
const [place, name] = words
if (!place || !name) throw new Error('Usage: npm run terrain -- <location path> <country name> [--south --north --west --east] [--neighbours A,B]')

const SIZE = 28 // longest side, in scene units
const ZOOM = flags.zoom ?? 6
const CELLS = flags.cells ?? 400 // grid cells along the longest side. A small country needs fewer.
const box = { south: -85, north: 85, west: -180, east: 180, ...flags }

const atlas = JSON.parse(await readFile(new URL('../node_modules/world-atlas/countries-10m.json', import.meta.url)))
const country = feature(atlas, atlas.objects.countries).features.find((f) => f.properties.name === name)
if (!country) throw new Error(`No country called ${name}`)
const polygons = (country.geometry.type === 'Polygon' ? [country.geometry.coordinates] : country.geometry.coordinates).filter(([ring]) =>
  ring.every(([lon, lat]) => lat > box.south && lat < box.north && lon > box.west && lon < box.east),
)

// Azimuthal equidistant around the middle of the country, in kilometres; +x east, +z south.
const all = polygons.flatMap(([ring]) => ring)
const span = (k) => all.reduce(([a, b], p) => [Math.min(a, p[k]), Math.max(b, p[k])], [Infinity, -Infinity])
const lon0 = span(0).reduce((a, b) => (a + b) / 2)
const lat0 = span(1).reduce((a, b) => (a + b) / 2)
const rad = Math.PI / 180
const EARTH = 6371
function project(lat, lon) {
  const p = lat * rad, p0 = lat0 * rad, l = (lon - lon0) * rad
  const c = Math.acos(Math.min(1, Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)))
  const k = c < 1e-9 ? 1 : c / Math.sin(c)
  return [EARTH * k * Math.cos(p) * Math.sin(l), -EARTH * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l))]
}
function unproject(x, z) {
  const p0 = lat0 * rad, r = Math.hypot(x, z), c = r / EARTH
  if (r < 1e-6) return [lat0, lon0]
  const y = -z
  const lat = Math.asin(Math.cos(c) * Math.sin(p0) + (y * Math.sin(c) * Math.cos(p0)) / r)
  const lon = Math.atan2(x * Math.sin(c), r * Math.cos(p0) * Math.cos(c) - y * Math.sin(p0) * Math.sin(c))
  return [lat / rad, lon0 + lon / rad]
}

const rings = polygons.flatMap((p) => p.map((ring) => ring.map(([lon, lat]) => project(lat, lon))))
const flat = rings.flat()
const x = flat.reduce(([a, b], p) => [Math.min(a, p[0]), Math.max(b, p[0])], [Infinity, -Infinity])
const z = flat.reduce(([a, b], p) => [Math.min(a, p[1]), Math.max(b, p[1])], [Infinity, -Infinity])
const longest = Math.max(x[1] - x[0], z[1] - z[0])
const cell = longest / CELLS
const pad = 4
const cols = Math.ceil((x[1] - x[0]) / cell) + pad * 2 + 1
const rows = Math.ceil((z[1] - z[0]) / cell) + pad * 2 + 1
const left = x[0] - pad * cell, top = z[0] - pad * cell
console.log(`${name}: ${cols}×${rows} grid, ${cell.toFixed(1)} km per cell`)

// Signed distance to the coast, in cells. Only computed near land.
const near = 3
const inside = new Uint8Array(cols * rows)
const dist = new Float32Array(cols * rows).fill(99)
for (let r = 0; r < rows; r++) {
  const pz = top + r * cell, hits = []
  for (const ring of rings)
    for (let i = 1; i < ring.length; i++) {
      const [ax, az] = ring[i - 1], [bx, bz] = ring[i]
      if (az > pz !== bz > pz) hits.push(ax + ((pz - az) / (bz - az)) * (bx - ax))
    }
  hits.sort((a, b) => a - b)
  for (let k = 0; k < hits.length; k += 2)
    for (let c = Math.max(0, Math.ceil((hits[k] - left) / cell)); c < cols && left + c * cell <= hits[k + 1]; c++) inside[r * cols + c] = 1
}
for (const ring of rings)
  for (let i = 1; i < ring.length; i++) {
    const a = [(ring[i - 1][0] - left) / cell, (ring[i - 1][1] - top) / cell], b = [(ring[i][0] - left) / cell, (ring[i][1] - top) / cell]
    const dx = b[0] - a[0], dz = b[1] - a[1], len = dx * dx + dz * dz || 1e-9
    for (let r = Math.max(0, Math.floor(Math.min(a[1], b[1]) - near)); r <= Math.min(rows - 1, Math.max(a[1], b[1]) + near); r++)
      for (let c = Math.max(0, Math.floor(Math.min(a[0], b[0]) - near)); c <= Math.min(cols - 1, Math.max(a[0], b[0]) + near); c++) {
        const t = Math.min(1, Math.max(0, ((c - a[0]) * dx + (r - a[1]) * dz) / len))
        const d = Math.hypot(c - a[0] - t * dx, r - a[1] - t * dz)
        if (d < dist[r * cols + c]) dist[r * cols + c] = d
      }
  }

const cache = new URL('../.cache/tiles/', import.meta.url)
await mkdir(cache, { recursive: true })
const tiles = new Map()
async function tile(tx, ty) {
  const key = `${ZOOM}-${tx}-${ty}`
  if (!tiles.has(key))
    tiles.set(key, (async () => {
      const file = new URL(`${key}.png`, cache)
      if (!existsSync(file)) {
        const res = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${ZOOM}/${tx}/${ty}.png`)
        if (!res.ok) throw new Error(`${res.status} for tile ${key}`)
        await writeFile(file, Buffer.from(await res.arrayBuffer()))
      }
      return PNG.sync.read(await readFile(file))
    })())
  return tiles.get(key)
}
async function height(lat, lon) {
  const n = 256 * 2 ** ZOOM
  const px = Math.floor(((lon + 180) / 360) * n)
  const py = Math.floor(((1 - Math.log(Math.tan(lat * rad) + 1 / Math.cos(lat * rad)) / Math.PI) / 2) * n)
  const png = await tile(px >> 8, py >> 8), k = ((py & 255) * 256 + (px & 255)) * 4
  return Math.max(0, png.data[k] * 256 + png.data[k + 1] + png.data[k + 2] / 256 - 32768)
}

// Each row is a list of runs, "startColumn:base64", two bytes per cell: distance, then height / 10 m.
const out = []
let kept = 0
for (let r = 0; r < rows; r++) {
  const runs = []
  let run = null
  for (let c = 0; c < cols; c++) {
    const k = r * cols + c, d = inside[k] ? Math.min(near, dist[k]) : -dist[k]
    if (d < -near) { run = null; continue }
    if (!run) runs.push((run = { c, bytes: [] }))
    let h = 0
    if (inside[k]) {
      const around = await Promise.all([[0, 0], [0.33, 0], [-0.33, 0], [0, 0.33], [0, -0.33]].map(([u, v]) => height(...unproject(left + (c + u) * cell, top + (r + v) * cell))))
      h = around.reduce((a, b) => a + b) / around.length
    }
    run.bytes.push(Math.round(128 + (d / near) * 127), Math.min(255, Math.round(h / 10)))
    kept++
  }
  out.push(runs.map((q) => `${q.c}:${Buffer.from(q.bytes).toString('base64')}`))
}

// The countries next door: only an outline, in km. Along a border they reach a little way in under this
// country, which is higher there, and over each other, so that no water shows through the seam.
const under = 5, margin = flags.margin ?? 150, small = 40
const cross = (ring, k, edge, keep) => ring.flatMap((b, i) => { // cuts a ring along one straight edge
  const a = ring.at(i - 1), t = (edge - a[k]) / (b[k] - a[k]), cut = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
  return keep(b[k]) ? (keep(a[k]) ? [b] : [cut, b]) : keep(a[k]) ? [cut] : []
})
function simplify(ring) { // Visvalingam: again and again the corner that matters least goes, so thin spikes go first
  const left = [...ring], size = (i) => { const [a, b, c] = [left.at(i - 1), left[i], left[(i + 1) % left.length]]; return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2 }
  const sizes = left.map((_, i) => size(i))
  while (left.length > 3) {
    const least = sizes.reduce((m, v, i) => (v < sizes[m] ? i : m), 0)
    if (sizes[least] > small) break
    left.splice(least, 1); sizes.splice(least, 1)
    for (const i of [(least - 1 + left.length) % left.length, least % left.length]) sizes[i] = size(i)
  }
  return left
}
const surface = (ring) => ring.reduce((s, b, i) => { const a = ring.at(i - 1); return s + (a[0] * b[1] - b[0] * a[1]) / 2 }, 0)
const outlines = (flags.neighbours ? String(flags.neighbours).split(',') : []).map((name) => {
  const { geometry } = feature(atlas, atlas.objects.countries).features.find((f) => f.properties.name === name)
  return { name, all: (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).map(([ring]) => ring.slice(0, -1)) }
})
const neighbours = outlines.map(({ name, all }) => {
  const shared = new Set([...polygons.flat(), ...outlines.filter((o) => o.name !== name).flatMap((o) => o.all)].flat().map(String))
  const rings = all.filter((ring) => ring.some(([lon, lat]) => lat > box.south && lat < box.north && lon > box.west && lon < box.east + 10))
  return { name, rings: rings.map((ring) => {
    const flat = ring.map(([lon, lat]) => project(lat, lon)), side = Math.sign(surface(flat))
    let out = flat.map((p, i) => {
      if (!shared.has(String(ring[i]))) return p
      const a = flat.at(i - 1), b = flat[(i + 1) % flat.length], d = [b[0] - a[0], b[1] - a[1]], len = Math.hypot(...d) || 1
      return [p[0] + (side * d[1] * under) / len, p[1] - (side * d[0] * under) / len]
    })
    for (const [k, edge, keep] of [[0, x[0] - margin, (v) => v > x[0] - margin], [0, x[1] + margin, (v) => v < x[1] + margin], [1, z[0] - margin, (v) => v > z[0] - margin], [1, z[1] + margin, (v) => v < z[1] + margin]]) out = cross(out, k, edge, keep)
    if (out.length < 4 || Math.abs(surface(out)) < 250) return []
    return simplify(out).map((p) => p.map(Math.round))
  }).filter((ring) => ring.length > 2) }
})
const unit = SIZE / longest // scene units per km
const file = new URL(`../src/locations/${place}/terrain.json`, import.meta.url)
await writeFile(file, JSON.stringify({ lat0, lon0, unit, left, top, cell, cols, rows, near, runs: out, ...(neighbours.length && { neighbours }) }))
console.log(`Kept ${kept} cells → ${file.pathname}`)
