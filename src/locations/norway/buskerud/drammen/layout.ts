// Where Drammen lies: the river that parts round Holmen, the fjord, the two hills, and the lines of the streets and the railway, all from OpenStreetMap.
import { lerp, ramp } from '@/engine/ease'
import { within } from '@/engine/border'
import { map } from '@/engine/geo'
import type { P2 } from '@/engine/kit'
import { stream } from '../ground'

export const R = 12, LIFT = 0.42, at = map({ center: [59.7435, 10.2045], perKm: 8, near: 0.7, far: 0.45 })
const real = [59.7471, 10.1721, 59.7455, 10.1884, 59.7449, 10.193, 59.743, 10.2, 59.7413, 10.2055, 59.7403, 10.2086], main = real.reduce<P2[]>((a, v, i, all) => (i % 2 ? [...a, at(all[i - 1], v)] : a), [[-12.6, -3.2]])
/** The Drammenselva comes from the west and parts round Holmen, where the port is: Bragernesløpet north of it, Strømsøløpet south. */
export const north = stream([...main, [3.4, 3.35], [4.6, 3.3], [5.6, 3.05], [6.7, 2.65], [7.9, 2.35], [9, 2], [10.6, 1.9]]), south = stream([...main, [3.2, 3.7], [4, 4.6], [4.75, 5.4], [5.4, 6.2], [6.2, 6.85], [7.5, 7]])
const FJORD: P2[] = [[10, 1.4], [10.7, 0.6], [11.1, -0.4], [13, -0.9], [13, 7.1], [10, 7.45], [7.6, 7.5], [6.4, 7.3], [6.4, 6.5], [7.3, 6.2], [7.4, 5.7], [10.2, 5.7], [10.45, 5.4], [10.4, 2.8], [9.9, 2.45]]
const shore = (x: number, z: number) => { let d = 99; FJORD.forEach(([a, b], i) => { const [c, e] = FJORD[(i + 1) % FJORD.length], k = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = Math.min(d, Math.hypot(x - lerp(a, c, k), z - lerp(b, e, k))) }); return within(FJORD, x, z) ? -d : d }
/** Units to the water. Below 0 is in it. The river narrows where it parts. */
export const wet = (x: number, z: number) => { const half = lerp(0.8, 0.5, ramp(x, 2, 4)); return Math.min(north.off(x, z) - half, south.off(x, z) - half, shore(x, z)) }

export const HOLE: P2 = [-1.1, -7], TOP = 4.35
export const E18: P2[] = [[10.95, -4.8], [10.4, -3.6], [9, -1], [7.85, 0.75], [6.7, 2.6], [5.6, 4.2], [4.4, 6.1], [3.6, 7.8], [3.5, 9], [3.6, 10.9]], PORTAL = 9.75
/** Level ground for the big ones: x, z, how far, and how high if it is not as high as in the middle. */
const PADS: [number, number, number, number?][] = [[1.25, -3.6, 1.35], [-1.7, -1.75, 0.8], [3.3, 1.45, 1.1], [-0.25, 3.87, 0.55], [1.6, 6.2, 0.7], [-5.55, -2.65, 0.35, 0.44], [-3.3, -2.8, 0.35, 0.44]]
function bare(x: number, z: number) {
  const [hx, hz] = [x - HOLE[0], z - HOLE[1]], d = Math.hypot(hx, hz)
  let y = LIFT + 0.35 * ramp(-z, 1.5, 4.6) + 0.25 * ramp(z, 4.5, 9) * ramp(2 - x, 0, 6)
  // Bragernesåsen: steep towards the town, flat on top. East of it the ground is as flat as the fjord.
  const front = -5.35 - 0.3 * Math.sin(x * 0.7), hill = (TOP - 1.1 * ramp(Math.abs(x + 1.2), 4, 9.5) + 0.12 * Math.sin(x * 1.7) * Math.cos(z * 1.9)) * ramp(-z, -front, -front + 1.9) * (1 - ramp(x + 0.45 * (z + 5), 5, 8.4))
  y = Math.max(y, hill); if (d < 2.4 && hz < 0.3 && d > 1.5) y = Math.max(y, TOP)
  // Strømsåsen in the south, where the motorway goes into the hill.
  y += 1.75 * ramp(z, 8.7, 10.4) * ramp(x, -3, 1.4) * (1 - ramp(x, 5.6, 8.6)); if (z > 6 && z < PORTAL && Math.abs(x - 3.52) < 0.5) y = Math.min(y, 1)
  // The quarry: open towards the town.
  return d < 1.62 || (hz > 0 && hz < 4 && Math.abs(hx) < 1.62 + hz * 0.25) ? Math.min(y, 0.72) : y
}
const sites = PADS.map(([x, z, r, y]) => ({ x, z, r, y: y ?? bare(x, z) }))
export function height(x: number, z: number) {
  const y = sites.reduce((y, s) => lerp(s.y, y, ramp(Math.hypot(x - s.x, z - s.z), s.r, s.r + 0.6)), bare(x, z))
  return lerp(y, -0.25, 1 - ramp(wet(x, z), -0.12, 0.2))
}

/** From Gulskogen in the west along the south bank to the station, over Holmen to Brakerøya, and on to Oslo. The line to Vestfold is in a tunnel. */
export const RAIL: P2[] = [[-11.95, -0.6], [-9, 0.3], [-6.7, 1.1], [-4.6, 1.6], [-2.6, 1.95], [-0.95, 2.75], [1.1, 4.1], [2.3, 4.95], [3.2, 5.15], [4.2, 4.85], [5.25, 4.4], [6.5, 3.5], [7.6, 2.4], [8.35, 1.15], [9.1, -0.1], [10.2, -1.3], [11.75, -2.4]]
/** Streets: the one along the river on the north side, the one behind it, up to the Spiral, and so on. Three of them have bridges. */
export const STREETS: Record<string, P2[]> = {
  storgata: [[-11.2, -4.3], [-8.6, -3.75], [-5.9, -3.05], [-4.4, -3.1], [-3.25, -2.95], [-2.88, -2.2], [-2.5, -1.2], [-1.6, -0.7], [-0.35, -0.15], [0.9, 0.2], [2.4, 0.6], [4.3, 1.05], [5.7, 1.35], [6.75, 0.95], [7.6, -0.4], [8.8, -2.2], [10, -4.3], [10.6, -5.6]],
  engene: [[-3.25, -2.95], [-2.4, -3.2], [-1, -2.75], [0, -2]], engeneEast: [[0.95, -1.4], [2.2, -1.3], [4, -0.75], [5.4, 0.2], [5.7, 1.35]], spiral: [[-2.4, -3.2], [-1.75, -4.2], [-1.2, -5.5]],
  frydenberg: [[2.2, -1.3], [2.7, -2.7], [4.2, -3.6], [6, -3.4], [7.6, -2], [8.2, -1.3]],
  oversund: [[-5.9, -3.05], [-6.2, -1.6], [-6.45, 0], [-6.5, 1.15], [-6.1, 2.5], [-4.7, 3.35], [-3.2, 3.75], [-1.75, 4.6], [-0.4, 5.75], [1.1, 6.95], [2.6, 7.6], [4.4, 7.75], [6, 8.05], [8.9, 7.98]],
  konnerud: [[-3.2, 3.75], [-4.6, 4.6], [-6.4, 4.95], [-9, 5.2], [-10.7, 5.3]], south: [[-6.4, 4.95], [-5.5, 6.7], [-3.4, 7.9], [-1, 8.2], [1.1, 6.95]], tollbod: [[-1.75, 4.6], [-0.5, 4.62], [0.7, 5.05], [1.7, 5.4], [2.85, 6]],
  elveparken: [[-11.85, -1.2], [-9, -0.35], [-6.4, 0.25], [-4.45, 1.12], [-2.9, 1.25], [-1.3, 1.98], [-0.1, 2.85], [0.2, 3.12]],
  bybrua: [[-0.12, 0], [-0.45, 1], [-0.95, 2.75], [-1.2, 3.5], [-1.45, 4.1], [-1.75, 4.6]],
  holmen: [[2.6, 7.6], [2.7, 6.7], [2.95, 6], [3.5, 5.62], [4.3, 5.38], [5.2, 5.02], [6.2, 5]],
}
/** The way of the boats: down the river, through Strømsøløpet, round Holmen, and back through Bragernesløpet. Never through the masts of Ypsilon. */
export const LANE: P2[] = (() => {
  const beside = (s: typeof north, a: number, b: number, n: number, off: number) => Array.from({ length: n }, (_, i): P2 => { const k = lerp(a, b, i / (n - 1)), v = s.curve.getPointAt(k), w = s.curve.getTangentAt(k); return [v.x - w.z * off, v.z + w.x * off] })
  return [...beside(south, 0.14, 0.62, 12, 0.52), ...beside(south, 0.7, 0.97, 7, 0.02), [9, 7], [10.7, 6.75], [11.45, 5.9], [11.5, 4.2], [11, 2.7], ...beside(north, 0.96, 0.68, 7, 0.15), ...beside(north, 0.58, 0.14, 11, 0.12)]
})()
