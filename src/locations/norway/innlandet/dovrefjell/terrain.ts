// Dovrefjell, Rondane and the valleys between them: one height function, and the mesh made from it.
import * as T from 'three'
import { known } from '@/engine/answers'
import type { Kit } from '@/engine/kit'
import { map } from '@/engine/geo'
import { TAU, dice, lerp, part, ramp } from '@/engine/ease'

export const R = 18
/** The real map, 80 kilometres from north to south, all at one scale. Only things that would stand on top of each other are nudged apart. */
export const at = map({ center: [62.09, 9.6], perKm: 0.45 })
export const SNOHETTA = at(62.3199, 9.2678), SLOTTET = at(61.9149, 9.8512)

type P = [x: number, z: number, y: number]
/** Everything that follows a valley, with its height: the rivers, the road (E6) and the Dovre railway. */
export const LAGEN: P[] = [[-18, -1.2, 0.36], [-14.5, -0.2, 0.36], [-12.2, 1.3, 0.36], [-11, 3.5, 0.36], [-9.65, 5.85, 0.36], [-7.2, 8.6, 0.36], [-5, 11, 0.36], [-3.4, 13.2, 0.36], [-2.8, 15.2, 0.36], [-2.4, 17.95, 0.36]]
/** The Otta comes from Lom in the west and meets the Lågen just south of the town. */
export const OTTA: P[] = [[-13.1, 12.3, 0.4], [-10.6, 12.6, 0.39], [-8, 13.9, 0.38], [-5.9, 14.55, 0.37], [-4.4, 14.4, 0.36], [-3.1, 14.5, 0.35]]
export const DRIVA: P[] = [[-1.05, -7.9, 0.94], [-0.9, -9.5, 0.78], [-0.72, -11.5, 0.62], [0, -14.5, 0.5], [0.3, -17.95, 0.42]]
export const FOLLA: P[] = [[1.2, -5.6, 0.95], [3.4, -4.6, 0.86], [6.4, -3.2, 0.72], [9, -1.1, 0.6], [12.4, -0.3, 0.5], [17.95, 0.8, 0.42]]
export const ROAD: P[] = [[-1.75, 17.9, 0.44], [-2.15, 15.1, 0.44], [-2.8, 12.9, 0.44], [-4.4, 10.6, 0.44], [-6.6, 8.2, 0.44], [-8.45, 5.6, 0.44], [-9.55, 3.35, 0.44], [-9.85, 1.7, 0.46], [-9.3, 0.55, 0.55], [-8.2, -0.25, 0.66], [-6.4, -0.75, 0.78], [-4.6, -2.2, 0.9], [-3, -4, 0.98], [-1.3, -5.1, 1.02], [-0.35, -6.4, 1.02], [-0.3, -8, 0.95], [-0.27, -9.6, 0.82], [-0.1, -11.5, 0.68], [0.6, -14.5, 0.54], [0.9, -17.9, 0.46]]
/** The railway runs west of the river past Otta, and crosses it south of Dovre. */
export const RAIL: P[] = [[-3.02, 17.72, 0.44], [-3.45, 15.3, 0.44], [-4, 13.5, 0.44], [-5.44, 11.4, 0.44], [-7.45, 9.2, 0.44], [-8.5, 7.95, 0.45], [-8.8, 6.1, 0.45], [-10, 3.7, 0.44], [-10.5, 1.7, 0.48], [-10.05, 0.2, 0.55], [-9, -0.95, 0.65], [-7.5, -1.35, 0.72], [-6, -1.75, 0.8], [-4.7, -3.2, 0.9], [-3.3, -4.9, 0.98], [-2.1, -6, 1.02], [-1.85, -7.1, 1.04], [-1.75, -8.4, 0.97], [-1.55, -9.7, 0.84], [-1.35, -11.5, 0.68], [-0.65, -14.5, 0.54], [-0.3, -17.9, 0.46]]
export const ROAD29: P[] = [[-0.35, -6.2, 1.02], [1, -6.2, 1], [3.4, -5.2, 0.93], [6.5, -3.85, 0.8], [9.2, -1.8, 0.68], [12.5, -1, 0.58], [17.9, 0.1, 0.5]]

/** The gravel path up to Viewpoint Snøhetta, from the railway to the door. */
export const GRAVEL: [x: number, z: number][] = [[-3.35, -5.45], [-4.05, -5.35], [-4.75, -5.6], [-5, -6.1], [-4.65, -6.55], [-4.35, -7.05]]

/** Even floors for the things that happen: x, z, radius, height. */
export const SITE = {
  range: [-9.1, -6, 1.6, 1], view: [-4.5, -7.9, 1.45, 1.6], oxen: [-3.4, -12.4, 1.5, 0.95], inn: [1.35, -11.2, 1.25, 0.72], garden: [3.3, -9.3, 0.9, 0.95],
  station: [-1.15, -6.75, 0.8, 1.03], fox: [5.2, -7.4, 1.35, 1.1], bog: [-7.3, -3.1, 1.25, 0.72], pits: [0.7, 0.6, 2, 1], oath: [-3.9, 4.6, 1.3, 1], trail: [2.7, 5, 1.7, 1.05],
  priests: [1.7, 13.5, 1.2, 0.75], guri: [-5.2, 16, 0.4, 2.2], painter: [13.1, 9.9, 1.1, 0.75], folldal: [9.7, -3.4, 1.3, 0.75], hut: [4.9, 11, 0.45, 0.85], dovre: [-7.9, 4, 0.9, 0.62], dombas: [-11.5, 0.05, 0.6, 0.5], otta: [-5.95, 12.7, 1.1, 0.5],
} as const satisfies Record<string, readonly [number, number, number, number]>

export const RONDVATNET: [number, number][] = [[4.75, 8.6], [4.8, 9.5], [4.9, 10.2]], ATNSJOEN: [number, number][] = [[10.6, 7.6], [10.9, 9.2], [11.3, 11.4]]
const LAKES = [{ line: RONDVATNET, half: 0.36, y: 0.85 }, { line: ATNSJOEN, half: 0.85, y: 0.55 }]

/** Distance to a line, and how high the line is at that spot. */
function near(x: number, z: number, line: readonly (readonly number[])[]): [d: number, y: number] {
  let best = 99, y = 0
  for (let i = 1; i < line.length; i++) {
    const [a, b, e = 0] = line[i - 1], [c, d, f = 0] = line[i], k = part((x - a) * (c - a) + (z - b) * (d - b), 0, (c - a) ** 2 + (d - b) ** 2), h = Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k))
    if (h < best) { best = h; y = lerp(e, f, k) }
  }
  return [best, y]
}
export const away = (x: number, z: number, line: readonly (readonly number[])[]) => near(x, z, line)[0]

const noise = (x: number, z: number) => {
  const i = Math.floor(x), j = Math.floor(z), u = ramp(x - i, 0, 1), v = ramp(z - j, 0, 1)
  return lerp(lerp(dice(i, j), dice(i + 1, j), u), lerp(dice(i, j + 1), dice(i + 1, j + 1), u), v)
}
/** x, z, radius, height, turn of the ridges, number of ridges. */
const PEAKS: [number, number, number, number, number, number][] = [
  [...SNOHETTA, 4.4, 6.1, 0.12, 5], [SNOHETTA[0] - 1.15, SNOHETTA[1] + 0.1, 3.6, 5.5, 0.4, 4], // Snøhetta has two tops
  [-10.6, -11, 2.8, 3.8, 0.2, 5], [-11.9, -9.2, 2.4, 2.8, 0.5, 4], // Svånåtindan
  [...SLOTTET, 2.7, 4.7, 0.1, 5], [6.5, 10.3, 2.4, 4.3, 0.6, 5], [7.6, 6.9, 2.5, 4.2, 0.4, 5], [5.3, 6.5, 2, 3.4, 0.8, 4], [3.2, 8.8, 1.9, 3.4, 0.2, 5], [2.4, 10.1, 1.7, 2.3, 0.5, 4], [8.4, 9.1, 1.8, 2.8, 0.3, 4], // Rondane
  [5.9, -10.8, 2.7, 2.7, 0.5, 4], [8.2, -11.6, 2.3, 1.9, 0.2, 4], // Knutshø
  [-5.2, 16, 2.3, 2, 0.3, 4], [-8, 15.5, 2.1, 1.7, 0.7, 4], // Pillarguri, across both rivers south of Otta
  [0, 14.1, 1.2, 0.8, 0.4, 4], [2.2, 12.2, 1.7, 1.3, 0.1, 4], // above Kringen and Uldalen
  [-13.6, 5.6, 2.5, 1.7, 0.2, 4], [-11.8, 9, 2.2, 1.5, 0.7, 5], [-15, -3.9, 2, 1.3, 0.4, 4],
]

export const ground = known((x: number, z: number) => {
  const out = Math.hypot(x, z), rim = 1 - 0.75 * ramp(out, R - 2.4, R)
  let y = 0.72 + 0.62 * noise(x * 0.5 + 9, z * 0.5 + 4) ** 1.5 + 0.1 * noise(x * 1.4, z * 1.4)
  y = lerp(y, 0.62, 0.7 * ramp(x, 8, 12)) // the forests in the east lie lower
  for (const [px, pz, r, h, seed, arms] of PEAKS) {
    const d = Math.max(0, Math.hypot(x - px, z - pz) - 0.14) / r
    if (d >= 1) continue
    const a = ((Math.atan2(z - pz, x - px) / TAU) * arms + seed + 9) % 1, blade = Math.abs(a * 2 - 1)
    const old = x > 1.2 && z > 5.4 // Rondane is worn round, with steep hollows between the ridges
    y = Math.max(y, 0.6 + h * (old ? (1 - d ** 1.7) ** 1.7 : (1 - d) ** 1.4) * (1 - (old ? 0.3 : 0.4) * (1 - blade) * Math.min(1, d * (old ? 1.8 : 3))) * rim + 0.22 * (noise(x * 3, z * 3) - 0.5) * part(d, 0.05, 0.4))
  }
  // Valleys and floors, blended where they meet.
  let sum = 0, all = 0, most = 0
  const level = (d: number, half: number, soft: number, h: number) => { const w = 1 - ramp(d, half, half + soft); if (w > 0) { const v = w ** 3; sum += v * h; all += v; most = Math.max(most, w) } }
  const [dl] = near(x, z, LAGEN), [dd, yd] = near(x, z, DRIVA), [df, yf] = near(x, z, FOLLA), [dq, yq] = near(x, z, OTTA)
  level(dl, 0.6, 1.9, 0.42); level(dq, 0.35, 1.1, yq + 0.06); level(dd, 0.35, 1, yd + 0.06); level(df, 0.4, 1.4, yf + 0.06)
  for (const w of [ROAD, RAIL, ROAD29]) { const [d, h] = near(x, z, w); level(d, 0.24, 0.8, h) }
  for (const [a, b, r, h] of Object.values(SITE)) level(Math.hypot(x - a, z - b), r, 0.75, h)
  for (const l of LAKES) level(away(x, z, l.line), l.half, 0.45, l.y + 0.05)
  if (all) y = lerp(y, sum / all, most)
  y = lerp(y, Math.min(y, 0.42 + 0.35 * (y - 0.42)), ramp(out, R - 1.2, R))
  // Beds.
  y -= 0.17 * (1 - ramp(dl, 0.24, 0.36)) + 0.14 * (1 - ramp(dd, 0.1, 0.22)) + 0.14 * (1 - ramp(df, 0.1, 0.22)) + (dl > 0.36 ? 0.14 * (1 - ramp(dq, 0.12, 0.26)) : 0)
  for (const l of LAKES) y -= 0.22 * (1 - ramp(away(x, z, l.line), l.half - 0.14, l.half + 0.06))
  return y
})

export function mountains(kit: Kit, root: T.Object3D) {
  const n = 168, pos: number[] = [], col: number[] = [], c = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3()
  const grid: T.Vector3[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => {
    const u = (i / n) * 2 - 1, v = (j / n) * 2 - 1, x = u * Math.sqrt(1 - (v * v) / 2) * R, z = v * Math.sqrt(1 - (u * u) / 2) * R
    return new T.Vector3(x, ground(x, z), z)
  }))
  const mix = new T.Color(), tint = new T.Color()
  const tone = (x: number, y: number, z: number, flat: number): string | T.Color => {
    const w = noise(x * 1.7, z * 1.7), v = noise(x * 0.8 + 20, z * 0.8 + 7), hood = Math.hypot(x - SNOHETTA[0] + 0.5, z - SNOHETTA[1]) < 4
    if (hood && y > 3.5 + 0.9 * w) return '#f6fafc'
    if (!hood && y > 3.3 + w && flat > 0.5) return '#eef3f5'
    if (y > 2 + 0.6 * w || (flat < 0.6 && y > 1.2)) return x > 1 && z > 4 ? (w > 0.5 ? '#8b8580' : '#9b958c') : w > 0.5 ? '#767a83' : '#868a8f' // Rondane is a warmer grey
    if (Math.hypot(x - SITE.bog[0], z - SITE.bog[1]) < 2.1 + 0.5 * w && y < 0.95) return w > 0.6 ? '#b9a14e' : '#93a354'
    if (away(x, z, LAGEN) < 1.7 + 0.9 * v || away(x, z, OTTA) < 0.7 + 0.5 * v) return w > 0.5 ? '#86b45c' : '#94bd66' // farmland
    if (x > 8.6 + 1.6 * v && y < 1.2) return w > 0.5 ? '#8aa453' : '#98ad5a'
    // September on the mountain: heath that runs into pale lichen and into red dwarf birch.
    const fine = noise(x * 3.1 + 5, z * 3.1), red = ramp(v + 0.25 * (fine - 0.5), 0.6, 0.85)
    return mix.set('#a3a052').lerp(tint.set('#c9bf83'), 0.85 * ramp(w + 0.3 * (fine - 0.5), 0.45, 0.85) * (1 - red)).lerp(tint.set(fine > 0.55 ? '#b4683c' : '#bd8145'), 0.85 * red)
  }
  const face = (p: T.Vector3, q: T.Vector3, r: T.Vector3, paint?: string) => {
    up.crossVectors(a.subVectors(q, p), b.subVectors(r, p)).normalize()
    const x = (p.x + q.x + r.x) / 3, z = (p.z + q.z + r.z) / 3
    c.set(paint ?? tone(x, (p.y + q.y + r.y) / 3, z, up.y)).multiplyScalar(0.95 + 0.1 * dice(x, z))
    for (const v of [p, q, r]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b) }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const p = grid[i][j], q = grid[i][j + 1], r = grid[i + 1][j], s = grid[i + 1][j + 1]
    if ((i + j) % 2) { face(p, q, r); face(r, q, s) } else { face(p, q, s); face(p, s, r) }
  }
  // The cut edge follows the hills.
  const edge = (k: number, low = false) => { const t = (k / 150) * TAU, x = Math.cos(t) * R, z = Math.sin(t) * R; return new T.Vector3(x, low ? -0.17 : ground(x, z), z) }
  for (let k = 0; k < 150; k++) { const p = edge(k), q = edge(k + 1), r = edge(k, true), s = edge(k + 1, true); face(p, q, r, '#8f8a4c'); face(q, s, r, '#8f8a4c') }
  kit.mesh(root, kit.colored(pos, col), '#ffffff')
}
