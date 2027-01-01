import * as T from 'three'
import { known, shade } from './answers'
import { dice, ramp } from './ease'
import { colour, type Kit } from './kit'

/** The output of scripts/bake-terrain.mjs. */
export interface TerrainData { lat0: number; lon0: number; unit: number; left: number; top: number; cell: number; cols: number; rows: number; near: number; runs: string[][] }

const rad = Math.PI / 180
/** How far every spot is from the coast, and how high it is. The same map is often read more than once, with other shapes. */
const unpacked = new WeakMap<TerrainData, { coast: Float32Array; metres: Float32Array }>()
function unpack(data: TerrainData) {
  const { cols, rows, near } = data, coast = new Float32Array(cols * rows).fill(-near), metres = new Float32Array(cols * rows)
  data.runs.forEach((runs, r) => {
    for (const run of runs) {
      const cut = run.indexOf(':'), bytes = atob(run.slice(cut + 1)), start = r * cols + +run.slice(0, cut)
      for (let i = 0; i < bytes.length; i += 2) {
        coast[start + i / 2] = ((bytes.charCodeAt(i) - 128) / 127) * near
        metres[start + i / 2] = bytes.charCodeAt(i + 1) * 10
      }
    }
  })
  // One light blur, or the peaks turn into needles.
  const raw = metres.slice()
  for (let k = cols + 1; k < metres.length - cols - 1; k++) if (coast[k] > 0) metres[k] = raw[k] * 0.4 + 0.1 * (raw[k - 1] + raw[k + 1] + raw[k - cols] + raw[k + cols]) + 0.05 * (raw[k - cols - 1] + raw[k - cols + 1] + raw[k + cols - 1] + raw[k + cols + 1])
  const both = { coast, metres }
  unpacked.set(data, both)
  return both
}

/** `rise` is scene units per 1000 metres. `size` 1.3 makes the whole country 30% bigger, so more fits on it. `shape` has the last word on the height at a spot, where there is land. */
export function readTerrain(data: TerrainData, { rise = 0.75, size = 1, shape }: { rise?: number; size?: number; shape?: (y: number, x: number, z: number) => number } = {}) {
  const { cols, rows, near, left, top, cell } = data, unit = data.unit * size
  const { coast, metres } = unpacked.get(data) ?? unpack(data)
  // Sea level is y = 0. The shore rises gently, then the real mountains take over.
  const real = (k: number) => (coast[k] <= 0 ? coast[k] * 0.12 : 0.05 * Math.min(1, coast[k] * 2) + (metres[k] / 1000) * rise * ramp(coast[k], 0, 1.6))
  const X = (c: number) => (left + c * cell) * unit, Z = (r: number) => (top + r * cell) * unit
  const ask = shape && known(shape), shaped = ask && Float32Array.from(coast, (d, k) => (d <= 0 ? real(k) : ask(real(k), X(k % cols), Z(Math.floor(k / cols))))), level = (k: number) => shaped?.[k] ?? real(k)

  function height(x: number, z: number) {
    const u = (x / unit - left) / cell, v = (z / unit - top) / cell, c = Math.floor(u), r = Math.floor(v)
    if (c < 0 || r < 0 || c >= cols - 1 || r >= rows - 1) return -near * 0.12
    const k = r * cols + c, a = u - c, b = v - r
    return (level(k) * (1 - a) + level(k + 1) * a) * (1 - b) + (level(k + cols) * (1 - a) + level(k + cols + 1) * a) * b
  }
  /** Real coordinates → a point on the ground. */
  function locate(lat: number, lon: number) {
    const p = lat * rad, p0 = data.lat0 * rad, l = (lon - data.lon0) * rad
    const c = Math.acos(Math.min(1, Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l))), k = c < 1e-9 ? 1 : c / Math.sin(c)
    const x = 6371 * k * Math.cos(p) * Math.sin(l) * unit
    const z = -6371 * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)) * unit
    return new T.Vector3(x, Math.max(0, height(x, z)), z)
  }
  /** `tint` picks a colour from metres above sea level, z (north is negative), a dice for variety, and x. */
  function build(kit: Kit, parent: T.Object3D, tint: (metres: number, z: number, wobble: number, x: number) => string) {
    const pos: number[] = [], col: number[] = [], ask = shade((m: number, z: number, wobble: number, x: number) => colour(tint(m, z, wobble, x)).getHex()), pots = new Map<number, T.Color>()
    for (let r = 0; r < rows - 1; r++)
      for (let q = 0; q < cols - 1; q++) {
        const k = r * cols + q, corner = [k, k + 1, k + cols, k + cols + 1]
        if (corner.every((n) => coast[n] < -1.5)) continue
        for (const tri of [[0, 2, 1], [1, 2, 3]]) {
          const m = tri.reduce((s, i) => s + metres[corner[i]], 0) / 3
          const hex = ask(m, Z(r), dice(q, r), X(q)); let c = pots.get(hex); if (!c) pots.set(hex, (c = new T.Color(hex)))
          for (const i of tri) { pos.push(X(q + (i & 1)), level(corner[i]), Z(r + (i >> 1))); col.push(c.r, c.g, c.b) }
        }
      }
    return kit.mesh(parent, kit.colored(pos, col), '#ffffff')
  }
  return { height, locate, build }
}
