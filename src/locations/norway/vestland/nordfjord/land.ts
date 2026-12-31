// The real ground from the Stad headland to the Jostedalsbreen glacier, 110 kilometres of it, on a long, slanted island.
// Helped a little: the fjord is wide enough for boats, and the lakes, which the height data knows nothing about, are dug out here.
import { readRelief, type ReliefData } from '@/engine/relief'
import { inReach, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import data from './relief.json'

export const R = 22.5, SQUEEZE = 0.51, TURN = (-22 * Math.PI) / 180 + Math.PI / 2
const look = { perKm: 0.365, rise: 1.75, rim: R - 0.05, squeeze: SQUEEZE, turn: TURN, slope: 1.3, center: [61.895, 5.99] as [number, number] }
export const at = readRelief(data as ReliefData, look).at

const line = (...pts: [number, number][]): P2[] => pts.map(([a, b]) => at(a, b))
const spot = (lat: number, lon: number, dx = 0, dz = 0): P2 => { const [x, z] = at(lat, lon); return [x + dx, z + dz] }
export const HOVEN = spot(61.8856, 6.834, -0.1, -0.85), LOEN = spot(61.8721, 6.8466, 0.5, 0.1), EID = spot(61.9077, 5.9891, 0.3, -0.35), KRAAK = spot(62.0348, 4.9856, 0.38, 0.12), HODD = spot(62.1195, 5.175, 0.1, 0), BRIKS = spot(61.68, 6.85), MALOY = spot(61.9335, 5.1, -0.15, 0), WRECK = spot(61.806, 7.005, 0.12, 0.05), SELJA = spot(62.0515, 5.2985, -0.12, 0.02), ALFOT = at(61.75, 5.66)

/** The middle of the fjord, from the open sea to the quay in Loen: the way the ships go. */
export const fairway = line([61.9, 4.98], [61.885, 5.1], [61.9, 5.3], [61.905, 5.5], [61.9, 5.7], [61.878, 5.88], [61.855, 6.08], [61.843, 6.28], [61.85, 6.45], [61.875, 6.6], [61.882, 6.7], [61.87, 6.8])
const eid: P2[] = [[EID[0] - 0.8, EID[1] + 0.28], ...line([61.893, 5.91], [61.88, 5.85])]
export const lovatnet = line([61.852, 6.901], [61.835, 6.938], [61.813, 6.973], [61.792, 6.989], [61.78, 7.0])
export const hornindal = line([61.911, 6.11], [61.913, 6.19], [61.92, 6.26], [61.935, 6.34], [61.952, 6.42], [61.965, 6.515])
const olden = line([61.8, 6.824], [61.77, 6.828], [61.745, 6.803], [61.71, 6.805]), stryn = line([61.925, 6.86], [61.925, 6.95], [61.915, 7.05]), breim = line([61.747, 6.34], [61.715, 6.387], [61.68, 6.39], [61.635, 6.437])

/** How far a spot is from a line. */
export function off(pts: P2[], x: number, z: number) {
  let best = Infinity
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], s = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); const ex = x - lerp(a, c, s), ez = z - lerp(b, d, s); if (inReach(ex, ez, best)) best = Math.min(best, Math.hypot(ex, ez)) }
  return best
}
const ulvesund = line([62.0, 5.165], [61.965, 5.155], [61.93, 5.122], [61.9, 5.1])
const wet: [P2[], number][] = [[fairway, 0.36], [lovatnet, 0.36], [hornindal, 0.36], [olden, 0.22], [stryn, 0.26], [breim, 0.24], [eid, 0.3], [ulvesund, 0.24],
  // Scraps of shore that the widened fjord left behind, right where the ships go.
  [[[-3.7, -0.02], [-1.9, -0.02]], 0.36], [[[-4.2, 0.72], [-2.75, 0.95], [-3.4, 1.35]], 0.36], [[[8.3, 2.35], [9.9, 2.5], [10.2, 1.95]], 0.46], [[[-16.45, -1.5], [-16.2, -0.4]], 0.24], [[[-11, -0.85], [-10.4, -0.85]], 0.25]]

/** Level ground for the things that stand here: middle, height, radius. A negative height is water. */
const flats: [P2, number, number][] = [
  [HOVEN, 2.55, 0.42], [LOEN, 0.16, 0.8], [spot(61.9043, 6.7236), 0.16, 0.55], [EID, 0.16, 1.15], [KRAAK, 1.3, 0.66], [HODD, 0.13, 0.6], [MALOY, 0.16, 0.85], [WRECK, 0.22, 0.45], [spot(62.0443, 5.3475), 0.16, 0.45],
  [spot(61.7771, 6.2156), 0.16, 0.45], [spot(61.8352, 6.8072), 0.16, 0.4], [spot(61.9666, 6.54), 0.2, 0.4], [BRIKS, 0.5, 0.75],
  [[HODD[0] - 0.85, HODD[1]], 0.13, 0.5], [[EID[0] + 0.85, EID[1] + 0.62], 0.16, 0.72], [[2.75, 2.7], 0.16, 0.28], [[0.38, 0.62], 0.16, 0.3], [[-11.3, -6.2], 0.2, 0.5],
]
function shape(y: number, x: number, z: number) {
  // Hoddevik lies between two mountains, and they reach into the sea.
  for (const s of [-1, 1]) { const m = (1 + 0.16 * Math.sin(x * 9 + s) + 0.12 * Math.sin(z * 11 + x * 4)) * (1 - ramp(Math.hypot((x - HODD[0] - 0.3) / 1.7, z - HODD[1] - s * 1.12), 0.05, 0.85)); if (m > 0.05) y = Math.max(y, m) }
  y = Math.max(y, lerp(-0.35, 1.3, 1 - ramp(Math.hypot(x - KRAAK[0], z - KRAAK[1]), 0.6, 0.85)))
  // Selja, big enough for its monastery.
  y = Math.max(y, lerp(-0.35, 0.18, 1 - ramp(Math.hypot((x - SELJA[0] + 0.06) / 1.15, z - SELJA[1]), 0.42, 0.72)))
  if (y > 0) {
    // The mountains south of the fjord would hide it from the visitor, so they bow a little. The ice cap in the east does not.
    const south = z - (0.5 + 0.045 * Math.max(0, x)), edge = z < 5 ? 17.2 + (z - 1.5) * 0.64 : lerp(19.4, 16.9, ramp(z, 5, 6.6)), low = ramp(south, 0.2, 1.2) * (1 - ramp(x - edge, -0.3, 0.5))
    y *= lerp(1, 0.36 - 0.14 * ramp(x, 15.6, 16.8) * (1 - ramp(z, 5, 6)), low)

    // So does the ridge between the fjord and the deep lake.
    y *= 1 - 0.62 * ramp(x, 3, 4.6) * (1 - ramp(x, 9, 10.5)) * ramp(z, -1.6, -0.9) * (1 - ramp(z, 0.8, 1.2))
    // Hoven, straight up from the water.
    const h = Math.hypot((x - HOVEN[0]) / 1.05, (z - HOVEN[1]) / 1.15); y = Math.max(y, 2.55 * (1 - ramp(h, 0.3, 1.5)))
    // Ålfotbreen: a low dome of ice, where the real one lies much higher.
    y += 0.42 * (1 - ramp(Math.hypot((x - ALFOT[0]) / 1.5, z - ALFOT[1]), 0.1, 1.35))
    for (const [[a, b], h, r] of flats) y = lerp(y, h, 1 - ramp(Math.hypot(x - a, z - b), r, r + 0.55))
  }
  for (const [pts, wide] of wet) { const d = off(pts, x, z); if (d < wide + 0.45) y = d < wide ? -0.35 : lerp(Math.min(y, 0.14), y, ramp(d, wide, wide + 0.45)) }
  return y
}
const rough = readRelief(data as ReliefData, { ...look, shape }).height
/** Splinters of land that stick up from the fjord on their own go under. */
const alone = (x: number, z: number) => [0, 1, 2, 3, 4, 5, 6, 7].every((k) => rough(x + 0.42 * Math.cos(k * 0.785), z + 0.42 * Math.sin(k * 0.785)) <= 0)
export const land = readRelief(data as ReliefData, { ...look, shape: (y, x, z) => { const v = shape(y, x, z); return v > 0 && v < 0.3 && alone(x, z) ? -0.35 : v } })
export const height = land.height, level = land.level
