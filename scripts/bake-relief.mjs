// Turns a stretch of country into a small relief.json: real fjords, islands and mountains, for one place.
//
//   npm run relief -- <location path> <south> <north> <west> <east> [--cells 240] [--zoom 12]
//   npm run relief -- norway/more-romsdal 61.9 63.6 5 9.4 --zoom 9
//
// Heights and shore: Terrain Tiles on AWS (Mapzen/Tilezen Joerd). See the attribution note in README.md.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { PNG } from 'pngjs'

const args = process.argv.slice(2), flags = { cells: 240, zoom: 12 }, words = []
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (flags[args[i].slice(2)] = +args[++i]) : words.push(args[i])
const [place, ...edges] = words, [south, north, west, east] = edges.map(Number)
if (!place || ![south, north, west, east].every(Number.isFinite)) throw new Error('Usage: npm run relief -- <location path> <south> <north> <west> <east> [--cells 240] [--zoom 12]')

const lat0 = (south + north) / 2, lon0 = (west + east) / 2, KM = 110.57, wide = 111.32 * Math.cos((lat0 * Math.PI) / 180) // the same sums as engine/geo.ts
const w = (east - west) * wide, h = (north - south) * KM, cell = Math.max(w, h) / flags.cells, cols = Math.round(w / cell) + 1, rows = Math.round(h / cell) + 1

const cache = new URL('../.cache/tiles/', import.meta.url), n = 256 * 2 ** flags.zoom, tiles = new Map()
await mkdir(cache, { recursive: true })
const px = (lon) => ((lon + 180) / 360) * n, py = (lat) => { const a = (lat * Math.PI) / 180; return ((1 - Math.log(Math.tan(a) + 1 / Math.cos(a)) / Math.PI) / 2) * n }
const todo = []
for (let x = px(west - 0.05) >> 8; x <= px(east + 0.05) >> 8; x++) for (let y = py(north + 0.03) >> 8; y <= py(south - 0.03) >> 8; y++) todo.push([x, y])
console.log(`${todo.length} tiles`)
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let t; (t = todo.pop()); ) {
    const key = `${flags.zoom}-${t[0]}-${t[1]}`, file = new URL(`${key}.png`, cache)
    if (!existsSync(file)) {
      const res = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${flags.zoom}/${t[0]}/${t[1]}.png`)
      if (!res.ok) throw new Error(`${res.status} for tile ${key}`)
      await writeFile(file, Buffer.from(await res.arrayBuffer()))
    }
    tiles.set(`${t[0]}/${t[1]}`, PNG.sync.read(await readFile(file)).data)
  }
}))
const metres = (lat, lon) => { const x = Math.floor(px(lon)), y = Math.floor(py(lat)), d = tiles.get(`${x >> 8}/${y >> 8}`), k = ((y & 255) * 256 + (x & 255)) * 4; return d[k] * 256 + d[k + 1] + d[k + 2] / 256 - 32768 }

// Per cell: how much of it is land, and how high that land is. A square root keeps the low ground precise.
const S = 5, shore = Buffer.alloc(cols * rows), up = new Float32Array(cols * rows)
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
  let dry = 0, sum = 0
  for (let i = 0; i < S * S; i++) {
    const m = metres(lat0 - ((r - (rows - 1) / 2 + ((i % S) + 0.5) / S - 0.5) * cell) / KM, lon0 + ((c - (cols - 1) / 2 + (Math.floor(i / S) + 0.5) / S - 0.5) * cell) / wide)
    if (m > 0.6) { dry++; sum += m }
  }
  shore[r * cols + c] = Math.round((dry / S / S) * 255)
  up[r * cols + c] = dry ? sum / dry : 0
}
const top = Math.ceil(up.reduce((a, b) => Math.max(a, b), 1)), high = Buffer.from(up.map((m) => Math.round(255 * Math.sqrt(m / top))))
const file = new URL(`../src/locations/${place}/relief.json`, import.meta.url)
await writeFile(file, JSON.stringify({ lat0, lon0, cell: +cell.toFixed(5), cols, rows, top, shore: shore.toString('base64'), high: high.toString('base64') }))
console.log(`${cols}×${rows}, ${(cell * 1000).toFixed(0)} m per cell, highest ${top} m → ${file.pathname}`)
