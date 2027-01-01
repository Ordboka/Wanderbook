import * as T from 'three'
import { known, shade } from './answers'
import { dice, lerp, ramp } from './ease'
import { colour, type Kit } from './kit'

/** The output of scripts/bake-relief.mjs: the real ground of one stretch of country. */
export interface ReliefData { lat0: number; lon0: number; cell: number; cols: number; rows: number; top: number; shore: string; high: string }
export interface ReliefLook {
  /** Scene units per kilometre, along the ground. */
  perKm: number
  /** Scene units per 1000 metres upwards. */
  rise: number
  /** The land ends at this distance from the middle, and slopes down to it over `slope` units. */
  rim: number
  /** For a long county: the island is an oval, with the same `squeeze` and `turn` as you give `kit.island`. `rim` is then the long way. */
  squeeze?: number
  turn?: number
  slope?: number
  /** How high the lowest shore is. */
  bank?: number
  /** Smooths the mountains this many times. */
  soft?: number
  /** Real position of the middle of the island. Default: the middle of the data. */
  center?: [lat: number, lon: number]
  /** Turns the map: this many degrees clockwise from north is away from the camera. Say so in `north` too: -away. */
  away?: number
  /** The last word on the height at a spot: for making a site flat, or widening a river. */
  shape?: (y: number, x: number, z: number) => number
}

/** Real ground on a toy island. `height` for standing things on it, `at` and `locate` for real coordinates. */
export function readRelief(data: ReliefData, { perKm, rise, rim, squeeze = 1, turn: lean = 0, slope = 1.4, bank = 0.12, soft = 1, center = [data.lat0, data.lon0], away = 0, shape = (y) => y }: ReliefLook) {
  const { cols, rows, cell } = data, unit = cell * perKm, bytes = (s: string) => { const text = atob(s), list = new Uint8Array(text.length); for (let i = 0; i < list.length; i++) list[i] = text.charCodeAt(i); return list }
  const shore = Float32Array.from(bytes(data.shore), (v) => v / 255), wide = 111.32 * Math.cos((data.lat0 * Math.PI) / 180)
  let metres = Float32Array.from(bytes(data.high), (v) => (v / 255) ** 2 * data.top)
  for (let n = 0; n < soft; n++) { const was = metres; metres = was.slice(); for (let r = 1; r < rows - 1; r++) for (let k = r * cols + 1; k < (r + 1) * cols - 1; k++) metres[k] = was[k] * 0.5 + 0.125 * (was[k - 1] + was[k + 1] + was[k - cols] + was[k + cols]) }
  const turn = (away * Math.PI) / 180, cos = Math.cos(turn), sin = Math.sin(turn)
  // East and south of the middle, in units, before the map is turned.
  const mid = [(center[1] - data.lon0) * wide * perKm, (data.lat0 - center[0]) * 110.57 * perKm]
  const spin = (e: number, s: number): [number, number] => [e * cos + s * sin, s * cos - e * sin]
  const back = (x: number, z: number): [number, number] => [x * cos - z * sin, x * sin + z * cos]
  const level = (k: number) => { const s = shore[k]; return s < 0.5 ? (s - 0.5) * 0.7 : bank * Math.min(1, (s - 0.5) * 3) + (metres[k] / 1000) * rise * ramp(s, 0.5, 0.95) }
  const levels = Float32Array.from(shore, (_, k) => level(k))
  const sample = (from: Float32Array, x: number, z: number, none: number) => {
    const [e, s] = back(x, z), u = (e + mid[0]) / unit + (cols - 1) / 2, v = (s + mid[1]) / unit + (rows - 1) / 2, c = Math.floor(u), r = Math.floor(v)
    if (c < 0 || r < 0 || c >= cols - 1 || r >= rows - 1) return none
    const k = r * cols + c, a = u - c, b = v - r
    return lerp(lerp(from[k], from[k + 1], a), lerp(from[k + cols], from[k + cols + 1], a), b)
  }
  /** How far from the middle, measured so that the edge of an oval is as far away everywhere. */
  const out = (x: number, z: number) => (squeeze === 1 ? Math.hypot(x, z) : Math.hypot((x * Math.cos(lean) - z * Math.sin(lean)) / squeeze, x * Math.sin(lean) + z * Math.cos(lean)))
  /** Below zero is water. */
  const height = known((x: number, z: number) => {
    const y = shape(sample(levels, x, z, -0.35), x, z), d = out(x, z)
    return y <= bank ? y : d > rim ? bank : lerp(bank, y, ramp(rim - d, 0, slope))
  })
  const at = (lat: number, lon: number) => spin((lon - data.lon0) * wide * perKm - mid[0], (data.lat0 - lat) * 110.57 * perKm - mid[1])
  const locate = (lat: number, lon: number) => { const [x, z] = at(lat, lon); return new T.Vector3(x, Math.max(0, height(x, z)), z) }
  /** `tint` picks a colour from metres above sea level, how steep it is (0 flat, 1 is 45 degrees in the scene), and a dice for variety. `step` is the size of the triangles. */
  function build(kit: Kit, parent: T.Object3D, tint: (metres: number, steep: number, wobble: number, x: number, z: number) => string, step = unit) {
    const pos: number[] = [], col: number[] = [], ask = shade((m: number, steep: number, wobble: number, x: number, z: number) => colour(tint(m, steep, wobble, x, z)).getHex()), pots = new Map<number, T.Color>(), n = Math.ceil(rim / step), row = 2 * n + 1
    const spots = Array.from({ length: row * row }, (_, k) => {
      const i = (k % row) - n, j = Math.floor(k / row) - n
      let x = (i + 0.3 * (dice(i, j) - 0.5)) * step, z = (j + 0.3 * (dice(j, i) - 0.5)) * step
      const d = out(x, z); if (d > rim) { x *= rim / d; z *= rim / d }
      return [x, height(x, z), z] as const
    })
    for (let j = 0; j < row - 1; j++) for (let i = 0; i < row - 1; i++) {
      const k = j * row + i
      for (const tri of (i + j) % 2 ? [[k, k + row, k + 1], [k + 1, k + row, k + row + 1]] : [[k, k + row, k + row + 1], [k, k + row + 1, k + 1]]) {
        const [p, q, r] = tri.map((m) => spots[m]), high = Math.max(p[1], q[1], r[1])
        if (high <= 0) continue
        const ux = q[0] - p[0], uz = q[2] - p[2], vx = r[0] - p[0], vz = r[2] - p[2], flat = Math.abs(ux * vz - uz * vx)
        if (flat < 1e-6) continue // both ends pulled back to the rim
        const uy = q[1] - p[1], vy = r[1] - p[1], steep = Math.hypot(uy * vz - uz * vy, ux * vy - uy * vx) / flat, x = (p[0] + q[0] + r[0]) / 3, z = (p[2] + q[2] + r[2]) / 3
        const hex = ask(Math.max(0, sample(metres, x, z, 0)), steep, dice(i * 2 + tri[1], j), x, z); let c = pots.get(hex); if (!c) pots.set(hex, (c = new T.Color(hex)))
        for (const v of [p, q, r]) { pos.push(...v); col.push(c.r, c.g, c.b) }
      }
    }
    return kit.mesh(parent, kit.colored(pos, col), '#ffffff')
  }
  /** `at.turn(from, to)`: the rotation.y that makes something facing +z look from one real spot towards another. */
  const facing = (from: [number, number], to: [number, number]) => { const [a, b] = at(...from), [c, d] = at(...to); return Math.atan2(c - a, d - b) }
  return { height, /** Below `rim` is on the island. */ out, at: Object.assign(at, { turn: facing }), locate, build, /** Metres above the sea in real life. */ metres: (x: number, z: number) => sample(metres, x, z, 0), /** True where the ground is level enough for a house: `r` is half its width. */
    level: (x: number, z: number, r = 0.4, most = 0.2) => { const hs = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => height(x + a, z + b)); return Math.min(...hs) > 0.02 && Math.max(...hs) - Math.min(...hs) < most } }
}
