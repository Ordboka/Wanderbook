// The mountains: one height function, and the mesh made from it.
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'
import { map } from '@/engine/geo'
import { TAU, dice, lerp, part, ramp } from '@/engine/ease'

export const R = 16, LOW = 0.3, GREEN = 0.15, BLUE = 1.12, SHELF = 1.24
/**
 * The real map, 50 kilometres of it. Besseggen in the south-east has the most room; the rest is pulled closer in its true direction.
 * Lakes and ridges are kilometres long and only hundreds of metres wide, so the widths north to south are stretched.
 */
export const at = map({ center: [61.5, 8.72], perKm: 0.8, near: 10, far: 0.28, shift: [4.5, 5] })
export const STOREN = at(61.4612, 7.8719), GALDHO = at(61.6364, 8.3125), DOME = at(61.6511, 8.5575) // the dome is Glittertind

/** The shelf that Vettisfossen falls from: x, z, height. */
export const MORKI = [-8.95, 8.75, 2.25] as const

/** The crest of the ridge, from Gjendesheim in the east over Veslefjellet, down Besseggen to Bandet, and on to Memurubu in the west: x, z, height. */
export const crest = new T.CatmullRomCurve3([[9.7, 5, 0.6], [8.6, 4.75, 1.95], [7.4, 4.6, 2.65], [6, 4.5, 2.75], [5, 4.6, 1.95], [4.1, 4.5, 1.42], [3, 4.55, 1.95], [1.8, 4.9, 1.5], [0.8, 5.5, 0.6]].map(([x, z, y]) => new T.Vector3(x, y, z)))
const spine = crest.getPoints(70)

export interface Lake { line: P2[]; half: number; level: number; bed: number }
/** Each lake is a line with a width. */
export const GJENDE: Lake = { line: [[8.7, 7], [6, 7.15], [3.5, 7.3], [1.2, 7.7], [-0.9, 8.7], [-3, 9.9]], half: 1.08, level: GREEN, bed: 0.03 }
export const BESSVATNET: Lake = { line: [[4.5, 2.7], [6, 1.9], [7.5, 1.35], [8.9, 1.1]], half: 1.3, level: BLUE, bed: 0.85 }
export const BYGDIN: Lake = { line: [[-7, 12.1], [-4.4, 12.9], [-1.4, 13.3], [1.4, 13.9], [3.6, 14]], half: 0.62, level: GREEN, bed: 0.03 }
export const VAGAVATNET: Lake = { line: [[3.6, -11.2], [5.2, -11.6], [7, -11.6], [8, -11.9]], half: 0.55, level: GREEN, bed: 0.03 }
/** The Bøvra comes down Bøverdalen, round the south and east of the church at Lom, and meets the Otta. */
export const BOVRA: P2[] = [[-9.6, -6.3], [-7.5, -8.2], [-4.9, -10], [-3, -9.8], [-1.6, -9], [-0.4, -7.95], [1, -7.4], [2.3, -7.25], [3.1, -7.9], [3.35, -9], [3.25, -10.2], [3.4, -11.2]]
/** How far it is from a point to a line. */
export const away = (x: number, z: number, line: P2[]) => {
  let best = 99
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1], [c, d] = line[i], k = part((x - a) * (c - a) + (z - b) * (d - b), 0, (c - a) ** 2 + (d - b) ** 2)
    best = Math.min(best, Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k)))
  }
  return best
}

/** Smooth bumps, always the same. */
const noise = (x: number, z: number) => {
  const i = Math.floor(x), j = Math.floor(z), u = ramp(x - i, 0, 1), v = ramp(z - j, 0, 1)
  return lerp(lerp(dice(i, j), dice(i + 1, j), u), lerp(dice(i, j + 1), dice(i + 1, j + 1), u), v)
}
const PEAKS: [x: number, z: number, r: number, h: number, seed: number, arms: number][] = [
  [...STOREN, 3.7, 5.9, 0.3, 5], [STOREN[0] - 2, STOREN[1] - 1.6, 2.5, 3.4, 0.7, 4], [STOREN[0] - 1.8, STOREN[1] + 1.7, 2.4, 3, 0.1, 5], // Hurrungane
  [...GALDHO, 3.7, 6.3, 0.55, 5], [GALDHO[0] - 2.1, GALDHO[1] - 1.9, 2.8, 3.7, 0.2, 4], [GALDHO[0] - 0.3, GALDHO[1] + 2, 2.4, 2.8, 0.8, 4],
  [GALDHO[0] + 1.6, GALDHO[1] - 5.4, 3, 2, 0.4, 4], // Juvflye, with the old ice
  [3.2, -0.9, 2.6, 3.1, 0.15, 4], // Besshø
  [8, -3.4, 2.7, 3.2, 0.5, 5], [6.2, -4.7, 2.3, 2.2, 0.3, 4], // Nautgardstind
  [-3.4, 12.3 - 1.4, 1.7, 1.1, 0.6, 4], // a peak south of Gjende, kept low so that one can see over it
]

/** Places that need an even floor: x, z, radius. */
const LEVEL: [number, number, number][] = [[-8.6, 10.7, 0.8], [-10.2, 11.3, 0.9], [-9.9, 2.3, 2.1], [-7.2, 4.4, 1.3], [-4.6, 7.4, 1.5], [1.3, 11.2, 1.8], [5.6, 9.1, 1.6], [-2.9, -5.1, 1.5], [...at(61.8398, 8.5661), 2.4]]

export function ground(x: number, z: number) {
  let y = LOW + 0.1 * noise(x * 1.3, z * 1.3) * part(Math.hypot(x, z), R - 0.1, R - 2.5)
  // Rolling highland, but level where things stand; the valleys in the east and north stay low.
  const flat = Math.min(...LEVEL.map(([a, b, d]) => ramp(Math.hypot(x - a, z - b), d, d + 1.6)))
  y += 0.95 * noise(x * 0.55 + 9, z * 0.55 + 4) ** 1.6 * flat * (1 - ramp(Math.max(x - 9.4, -5.8 - z), -1.8, 0.4)) * ramp(Math.hypot(x, z), R, R - 2)
  // The high shelf with the blue lake.
  const blue = away(x, z, BESSVATNET.line), shelf = 1 - ramp(blue, 1.9, 2.8)
  y = lerp(y, SHELF + 0.12 * noise(x * 2, z * 2), shelf)
  const rim = 1 - ramp(Math.hypot(x, z), R - 1.7, R - 0.2)
  for (const [px, pz, r, h, seed, arms] of PEAKS) {
    const d = Math.max(0, Math.hypot(x - px, z - pz) - 0.18) / r
    if (d >= 1) continue
    const a = ((Math.atan2(z - pz, x - px) / TAU) * arms + seed + 9) % 1, blade = Math.abs(a * 2 - 1)
    y = Math.max(y, LOW + h * (1 - d) ** 1.55 * (1 - 0.42 * (1 - blade) * Math.min(1, d * 3)) * rim + 0.25 * (noise(x * 3, z * 3) - 0.5) * part(d, 0.05, 0.4) * rim)
  }
  y = lerp(y, 1.35, 1 - ramp(Math.hypot(x + 2.8, z + 5.3), 1.5, 2.6)) // the edge of the old ice, level
  const d = Math.max(0, Math.hypot(x - DOME[0], z - DOME[1]) - 0.3) / 3.1
  if (d < 1) y = Math.max(y, LOW + 4.4 * (0.55 * (1 - ramp(d, 0, 1)) + 0.45 * (1 - d) ** 1.4) * rim)
  // Vettismorki: a high shelf that ends in a cliff, above Utladalen.
  y = lerp(y, Math.max(y, MORKI[2] + 0.2 * noise(x * 2, z * 2)), 1 - ramp(Math.hypot((x - MORKI[0]) / 1.55, (z - MORKI[1]) / 1.35) + 0.12 * noise(x * 3, z * 3), 0.84, 1.02))
  // The ridge.
  let near = 99, top = 0
  for (const v of spine) { const e = Math.hypot(x - v.x, z - v.z); if (e < near) { near = e; top = v.y } }
  const side = Math.max(0, near - 0.09) / 1.05
  if (side < 1) y = Math.max(y, lerp(y, top, (1 - side) ** 1.75) - 0.12 * noise(x * 4, z * 4) * Math.min(1, side * 4))
  // The basins.
  for (const l of [GJENDE, BESSVATNET, BYGDIN, VAGAVATNET]) {
    const e = (l === BESSVATNET ? blue : away(x, z, l.line)) / l.half + 0.16 * (noise(x, z) - 0.5)
    if (e < 1.2) y = lerp(l.bed, y, ramp(e, 0.86, 1.2))
  }
  // The Bøvra has cut its way between the feet of the mountains.
  y = lerp(Math.min(y, LOW + 0.09), y, ramp(away(x, z, BOVRA), 0.2, 0.65))
  return y
}

export function mountains(kit: Kit, root: T.Object3D) {
  const n = 146, pos: number[] = [], col: number[] = [], c = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3()
  const grid: T.Vector3[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => {
    const u = (i / n) * 2 - 1, v = (j / n) * 2 - 1, x = u * Math.sqrt(1 - (v * v) / 2) * R, z = v * Math.sqrt(1 - (u * u) / 2) * R
    return new T.Vector3(x, ground(x, z), z)
  }))
  const tone = (x: number, y: number, z: number, flat: number) => {
    const w = noise(x * 1.7, z * 1.7), storen = Math.hypot(x - STOREN[0], z - STOREN[1]) < 3.6 || x < -11.5
    const ice = Math.hypot((x + 3.2) / 1.7, (z + 6.6) / 1.5) + 0.3 * w
    if (ice < 1) return dice(Math.floor(z * 4), 3) > 0.7 ? '#b9dcea' : '#e8f3f8'
    if (Math.hypot(x - DOME[0], z - DOME[1]) < 3 && y > 1.7 + 0.8 * w) return '#f6fafc'
    if (y > (storen ? 2.9 : 2.5) + 1.1 * w && flat > (storen ? 0.52 : 0.45)) return '#f4f8fb'
    if (y > 1.7 + 0.5 * w || flat < 0.62) return storen ? (w > 0.5 ? '#5f606c' : '#6d6d77') : w > 0.55 ? '#80828a' : '#91918f'
    if (Math.max(x - 10.2, -6.6 - z) + 1.6 * (noise(x * 0.9 + 3, z * 0.9) - 0.5) > 0) return y > 0.75 ? '#8fa860' : w > 0.5 ? '#8cb765' : '#9cc270'
    return w > 0.62 ? '#b3a561' : w > 0.35 ? '#9ca963' : '#8a9d5c'
  }
  const face = (p: T.Vector3, q: T.Vector3, r: T.Vector3) => {
    up.crossVectors(a.subVectors(q, p), b.subVectors(r, p)).normalize()
    const x = (p.x + q.x + r.x) / 3, z = (p.z + q.z + r.z) / 3
    c.set(tone(x, (p.y + q.y + r.y) / 3, z, up.y)).multiplyScalar(0.95 + 0.1 * dice(x, z))
    for (const v of [p, q, r]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b) }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const p = grid[i][j], q = grid[i][j + 1], r = grid[i + 1][j], s = grid[i + 1][j + 1]
    if ((i + j) % 2) { face(p, q, r); face(r, q, s) } else { face(p, q, s); face(p, s, r) }
  }
  kit.mesh(root, kit.colored(pos, col), '#ffffff')
  // The cut edge of the turf.
  kit.mesh(root, new T.CylinderGeometry(R * 1.001, R * 1.001, LOW + 0.17, 96, 1, true).translate(0, LOW / 2 - 0.085, 0), '#8a9d5c')
}
