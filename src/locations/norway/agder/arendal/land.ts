// The real coast from Grimstad to Risør, 56 kilometres, at half a unit to the kilometre and seen from the sea: north-west is
// away from the camera. The sounds and fjords are narrow, so they are dug here, wide enough for boats that can be seen.
import { readRelief, type ReliefData } from '@/engine/relief'
import { lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import data from './relief.json'

export const R = 17.2, AWAY = -45, RIM = { squeeze: 0.54, turn: Math.PI / 2 }
const look = { perKm: 0.5, rise: 4.2, rim: R - 0.05, slope: 1.2, bank: 0.13, center: [58.536, 8.896] as [number, number], away: AWAY, ...RIM }
/** Real places. Knows nothing about `shape`, so that `shape` can use it. */
export const at = readRelief(data as ReliefData, look).at
const line = (pts: P2[]) => pts.map(([a, b]) => at(a, b))

/** Middle of the water, and half its width. */
const sounds: [P2[], number][] = [
  [line([[58.418, 8.79], [58.438, 8.785], [58.455, 8.78], [58.468, 8.8], [58.477, 8.835], [58.49, 8.852], [58.499, 8.885], [58.507, 8.92], [58.519, 8.96]]), 0.27], // Galtesund and Tromøysund
  [line([[58.607, 8.944], [58.595, 8.95], [58.588, 8.968], [58.575, 8.985], [58.555, 8.997], [58.53, 9.01]]), 0.2], // the fjord to Tvedestrand
  [line([[58.594, 9.0], [58.6, 9.03], [58.612, 9.07], [58.628, 9.105], [58.645, 9.14], [58.655, 9.18]]), 0.25], // inside Lyngør
  [line([[58.69, 9.08], [58.697, 9.14], [58.702, 9.19], [58.7, 9.26]]), 0.2], // Sandnesfjord
  [line([[58.738, 9.085], [58.742, 9.13], [58.739, 9.17], [58.744, 9.22], [58.742, 9.29]]), 0.2], // inside Risør
  [[[-8.33, 1.3], [-8.2, 2]], 0.2], // where the river Nidelva meets the sea
  [line([[58.372, 8.616], [58.355, 8.607], [58.335, 8.602], [58.318, 8.6]]), 0.2], // Vikkilen, by Grimstad
]
/** How far a spot is from the line through `pts`. */
const from = (pts: P2[], x: number, z: number) => { let best = Infinity; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], s = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); best = Math.min(best, Math.hypot(x - lerp(a, c, s), z - lerp(b, d, s))) } return best }

/** Level ground for a town: middle, half width, half depth, height. Islands rise out of the sea the same way. */
export interface Site { x: number; z: number; w: number; d: number; y: number; soft: number }
const site = (lat: number, lon: number, dx: number, dz: number, w: number, d: number, y = 0.2, soft = 0.45): Site => { const [x, z] = at(lat, lon); return { x: x + dx, z: z + dz, w, d, y, soft } }
export const sites = {
  arendal: site(58.4625, 8.767, -0.15, -0.55, 1.7, 1.05),
  risor: site(58.72, 9.234, -0.35, -0.15, 1.55, 0.8),
  grimstad: site(58.341, 8.588, -0.5, -0.45, 1.05, 0.95),
  tvede: site(58.621, 8.935, 0.05, -0.75, 1.05, 0.75, 0.24, 0.7),
  lyngA: site(58.632, 9.13, -0.55, 0.62, 0.62, 0.3, 0.16, 0.2),
  lyngB: site(58.636, 9.15, 0.75, 0.62, 0.5, 0.3, 0.16, 0.2),
  flode: site(58.425, 8.755, -0.1, 0, 0.6, 0.4, 0.16, 0.3),
}
/** The bare rock above Risør. */
export const crag = { x: sites.risor.x + 1.2, z: sites.risor.z - 1.15, y: 1.0 }

function shape(y: number, x: number, z: number) {
  for (const [pts, wide] of sounds) { const d = from(pts, x, z); if (d < wide + 0.35) y = d < wide ? -0.3 : Math.min(y, lerp(0.1, 0.5, ramp(d, wide, wide + 0.35))) }
  // The islands in front of Arendal keep low, so that the town can be seen over them.
  if (y > 0.3 && z > sites.arendal.z + 0.4 && Math.abs(x + 3) < 4) y = lerp(0.3, y, 0.3)
  for (const s of Object.values(sites)) {
    const u = Math.abs(x - s.x) / s.w, v = Math.abs(z - s.z) / s.d, k = (u ** 4 + v ** 4) ** 0.25, e = (k - 1) * Math.min(s.w, s.d)
    if (e < s.soft) y = e < 0 ? s.y : y > 0 ? lerp(s.y, y, ramp(e, 0, s.soft)) : lerp(s.y, -0.3, Math.min(1, e / 0.12))
  }
  // Pollen, the harbour in the middle of Arendal.
  { const u = x - sites.arendal.x, v = z - sites.arendal.z; if (u > -0.2 && u < 0.62 && v > 0.03 && v < 1.6) y = -0.3; if (u > -0.1 && u < 1.05 && v > 1.15 && v < 2.3) y = -0.3; if (u > 0 && u < 2 && v > 1.7 && v < 2.7) y = -0.3 }
  if (Math.hypot(x + 12.45, z - 3.05) < 0.6) y = -0.3 // where Terje's boat lies
  // Single rocks that the digging left standing like teeth in the harbours.
  if (x > -6.7 && x < -5.2 && z > 1.8 && z < 2.8) y = -0.3
  for (const [a, b] of [[-14.63, 2.73], [9.52, 1.35], [15.83, 0.01], [11.88, -3.59], [3.06, 1.36], [-7.65, 3.15]]) if (Math.hypot(x - a, z - b) < 0.16) y = -0.3
  const c = Math.hypot((x - crag.x) / 1.15, z - crag.z); if (c < 0.85) y = Math.max(y, crag.y * (1 - ramp(c, 0.32, 0.85)))
  return y
}
export const land = readRelief(data as ReliefData, { ...look, shape })
export const height = land.height
