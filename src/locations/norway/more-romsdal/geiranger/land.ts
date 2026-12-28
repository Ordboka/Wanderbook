// The real ground around the Geirangerfjord, with a little help: the fjord is wide enough for boats that can be seen,
// the ledges are wide enough for farms, and the walls by the Seven Sisters are as high as they feel.
import { readRelief, type ReliefData } from '@/engine/relief'
import { lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import data from './relief.json'

export const R = 21.7
const look = { perKm: 1.7, rise: 2.2, rim: R - 0.05, slope: 1.6, center: [62.098, 7.09] as [number, number] }
/** Real places. Knows nothing about `shape`, so that `shape` can use it. */
export const at = readRelief(data as ReliefData, look).at

/** The middle of the fjord, from the bend by Blomberg to the quay in Geiranger: the route of the ferry. */
export const fairway: P2[] = [[62.088, 7.026], [62.0889, 7.0471], [62.0925, 7.0705], [62.0951, 7.0776], [62.1037, 7.0973], [62.1117, 7.1111], [62.1161, 7.119], [62.1195, 7.1285], [62.1207, 7.1393], [62.1195, 7.1515], [62.1151, 7.1696], [62.1121, 7.1794], [62.1068, 7.193], [62.104, 7.2005]].map(([a, b]) => at(a, b))
/** How far a spot is from the line through `pts`, and how far along it is (0 to the number of stretches). */
export function along(pts: P2[], x: number, z: number) {
  let best = Infinity, k = 0
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [c, d] = pts[i], s = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))), r = Math.hypot(x - lerp(a, c, s), z - lerp(b, d, s))
    if (r < best) { best = r; k = i - 1 + s }
  }
  return [best, k] as const
}
const spot = (lat: number, lon: number, dx = 0, dz = 0): P2 => { const [x, z] = at(lat, lon); return [x + dx, z + dz] }
export const sisters = spot(62.1074, 7.0938), suitor = spot(62.1016, 7.1106)
/** Shelves on the wall: middle, height, and how far they are flat. */
export const skage = { at: spot(62.1102, 7.1211, 0.6, 0.45), y: 1.75, r: 0.8 }, knivs = { at: spot(62.1115, 7.099, 0.15, -1.2), y: 1.7, r: 0.68 }, blom = { at: spot(62.0817, 7.0359), y: 1.35, r: 0.85 }
/** The village, spread out from the quay to the hotel on the hill. */
export const village: P2 = [11.2, 0.45], VY = 0.2
/** The slope with the hairpins: from the shore at Grande up to Ørnesvingen. */
export const eagle = { foot: spot(62.1165, 7.1836, 0.16, -0.32), top: spot(62.1275, 7.166, -0.25, -0.35), y: 2.15, half: 0.95 }
export const summit = spot(62.0479, 7.2713), hellesylt = spot(62.0866, 6.8652)

/** Storseterfossen: the river runs out over an edge, 1.2 high. */
export const stor = { at: [12.77, -1.55] as P2, y: 1.12, high: 1.2 }

function shape(y: number, x: number, z: number) {
  const [d, k] = along(fairway, x, z), wide = 0.95 + 0.1 * ramp(k, 11, 13)
  if (y > 0) {
    const near = 1 - ramp(Math.hypot(x - 1.1, z + 1.2), 2, 5), south = (x - 0.65) * 0.78 + (z + 1.07) * 0.63 > 0
    y *= 1 + (south ? -0.2 : 0.35) * near // taller behind the Sisters, lower where it would hide them
    y = lerp(y, VY + 0.1 * ramp(Math.hypot(x - village[0], z - village[1]), 0.8, 2.6), 1 - ramp(Math.hypot((x - village[0]) / 1.75, (z - village[1]) / 1.65), 1, 1.5))
    for (const s of [skage, knivs, blom]) y = lerp(y, s.y, 1 - ramp(Math.hypot(x - s.at[0], z - s.at[1]), s.r, s.r + 0.6))
    const { foot: [a, b], top: [c, e] } = eagle, l = Math.hypot(c - a, e - b), u = ((x - a) * (c - a) + (z - b) * (e - b)) / l, v = ((x - a) * (e - b) - (z - b) * (c - a)) / l
    y = lerp(y, 0.16 + (eagle.y - 0.16) * part(u, 0, l), (1 - ramp(Math.abs(v), eagle.half, eagle.half + 0.8)) * ramp(u, -0.5, 0) * (1 - ramp(u, l + 0.5, l + 1.3)))
    y = lerp(y, 3.35, 1 - ramp(Math.hypot(x - summit[0], z - summit[1]), 0.75, 1.5)) // room for the platform and a coach
    const sx = Math.abs(x - stor.at[0]), sz = z - stor.at[1]
    y = lerp(y, stor.y + stor.high * (1 - ramp(sz, -0.42, -0.2)), (1 - ramp(sx, 1, 1.8)) * ramp(sz, -1.5, -0.8) * (1 - ramp(sz, 0.55, 1.1)))
    y = Math.min(y, lerp(0.16, 9, ramp(Math.hypot((x - hellesylt[0]) / 1.2, z - hellesylt[1] - 0.5), 1.7, 7))) // the flat bit at Hellesylt
  }
  return d < wide ? -0.35 : lerp(Math.min(y, 0.14), y, y > 0 ? ramp(d, wide, wide + 0.4) : 1)
}
export const land = readRelief(data as ReliefData, { ...look, shape })
export const height = land.height
/** From the middle of the fjord towards the wall: how far out the shore is. */
export function shore([x, z]: P2, [dx, dz]: P2) { let d = 0; while (d < 6 && height(x + dx * d, z + dz * d) <= 0) d += 0.03; return d }
