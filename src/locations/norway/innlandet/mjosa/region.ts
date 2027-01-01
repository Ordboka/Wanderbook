// Lake Mjøsa and its shores: where the water, the roads and the railways are, and how high the ground is.
import * as T from 'three'
import { inReach, lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { map } from '@/engine/geo'

/**
 * The lake is long and narrow and runs south, so it lies along the screen: we stand in the west and look east.
 * South is to the right (+x), east is away from the camera (-z).
 * Everything is measured in the units Lillehammer was once built in. `S` of them make one unit of the island, and Lillehammer lies `SHIFT` to the left.
 */
export const S = 0.78, SHIFT = -11.3, R = 26, OVAL = 0.72
/** From a point on the island to ours. */
export const own = (x: number, z: number): P2 => [(x - SHIFT) / S, z / S]
/** Shows stand closer to the camera than on a small island, or everybody would be a dot. */
export const NEAR = 0.47
/** Is it on the island, at least `rim` from the edge? */
export const inside = (x: number, z: number, rim = 0.35) => Math.hypot(x * S + SHIFT, (z * S) / OVAL) < R - rim

/** The slopes of Lillehammer, from the real map. */
const flat = map({ center: [61.1165, 10.47], perKm: 6, near: 1.6, far: 0.09 })
export const real = (lat: number, lon: number): P2 => { const [x, z] = flat(lat, lon); return [z + 1.5, 1.5 - x] }

/** Mjøsa: the eastern shore from Lillehammer past Moelv, round the Nes peninsula, up the Furnesfjord to Brumunddal and down past Hamar; then the western shore from Toten and Gjøvik back north. */
const LAKE: P2[] = [
  [-6.2, 5.3], [-4, 5.5], [0, 5.6], [4, 5.5], [7.4, 5.3],
  ...([[-4, 3.7], [-1.8, 2.9], [1, 2.4], [4, 2], [6.4, 2.2], [8.6, 2.7], [11, 3], [13.1, 2.5], [14.1, 1.1], [13.5, -0.5], [11.8, -1.5], [9.6, -2.2], [7.9, -3], [8.6, -4.3], [10.8, -4.3], [12.8, -4], [14.5, -3.3], [15.6, -3.3], [16.8, -4.4], [18.6, -4.7], [20.4, -3.5], [22.4, -1.8], [24.4, 0], [30, 1], [30, 5], [24.2, 5.7], [21.5, 6.1], [19, 6.3], [16.5, 6.5], [13.5, 6.8], [11, 7.4], [9, 7.8], [7, 7.5], [4, 7.3], [0, 7.7], [-2.5, 8.7], [-4.4, 9.6]] as P2[]).map(([x, z]) => own(x, z)),
  [7, 12.3], [3, 13.4], [-1, 12.8], [-4, 10.4], [-6, 7.3]]
/** Helgøya. */
export const ISLE: P2[] = ([[15.9, 0.3], [17.4, -0.9], [19.4, -0.7], [20.7, 0.7], [20.1, 2.3], [18.3, 3.1], [16.5, 2.8], [15.6, 1.6]] as P2[]).map(([x, z]) => own(x, z))
/** The Lågen comes down Gudbrandsdalen from the north and ends here. */
const LAGEN: P2[] = [[-17.4, -4], [-15, -1.7], [-12.6, -0.55], [-10.5, 0.98], [-8.5, 3.5], [-6, 6.3]]
export const toLine = (x: number, z: number, line: P2[], closed = false) => {
  let best = 99
  for (let i = closed ? 0 : 1; i < line.length; i++) {
    const [a, b] = line[(i || line.length) - 1], [c, d] = line[i], k = part((x - a) * (c - a) + (z - b) * (d - b), 0, (c - a) ** 2 + (d - b) ** 2)
    const ex = x - lerp(a, c, k), ez = z - lerp(b, d, k); if (inReach(ex, ez, best)) best = Math.min(best, Math.hypot(ex, ez))
  }
  return best
}
/** The Dovre line: on the western side of the valley down to Hunderfossen, over the road and the river there, along the water, and on past Brumunddal and Hamar. */
export const RAILS: P2[] = [[-18.05, -0.95], [-17, -0.85], [-15.9, -1.1], [-14.8, -1.75], [-13.7, -2.22], [-12.6, -2.1], [-11.4, -1.55], [-10, -0.75], [-7.6, 1.85], [-6, 3.7], [-3.6, 4.55], [0, 4.6], [4, 4.6], [7, 4.35], [9.6, 3.6], [12.6, 2.4], [16, 1.5], [19.2, 0.7], [21.3, -1.4], [22.1, -4.4], [22.6, -7.6], [24.4, -9.6], [27.4, -10.7], [31, -11.1], [35, -11.2], [38.6, -11.7], [42, -11.2], [43.6, -10.3], [44.75, -9.55]]
/** The other line comes up from Oslo through Toten, and ends by the lake in Gjøvik. */
export const GJOVIK: P2[] = [[37.6, 17.35], [37.3, 14.4], [36.2, 12.2], [33.6, 10.95], [30, 10.8], [27, 10.95], [23.4, 11.1]]
/** The main road: down the valley between the railway and the water, over the bridge at Lillehammer and down the western side, back over the lake on the Mjøsa Bridge, and south past Hamar behind the railway. */
export const E6: P2[] = [[-17.4, -5.6], [-15.7, -3.75], [-12.75, -1.75], [-10.2, -0.38], [-8, 2.05], [-6.3, 4.05], [-3.7, 4.98], [0, 5.04], [4, 5.04], [6, 5.04], [7.1, 5.25], [7.62, 6], [7.85, 7.6], [8.1, 11], [8.35, 12.5], [9.3, 13.1], [12, 12.7], [14.6, 11.7], [16.4, 10.7], [17.2, 9.2], [17.4, 7], [17.5, 4], [17.6, 2.6], [17.85, 1.1], [18.5, 0.1], [19.7, -0.85], [20.9, -2.1], [21.4, -4.4], [21.95, -7.7], [23.5, -10.1], [26.6, -11.5], [31, -11.95], [35, -12.05], [38.6, -12.5], [42.3, -11.95], [43.9, -10.95]]
/** From the western end of the Mjøsa Bridge through Gjøvik to Toten. */
export const RV4: P2[] = [[14.3, 11.82], [15.6, 11.35], [19, 11.2], [21.2, 12.8], [22.4, 15.4], [24.8, 17.1], [28, 17.6], [31.6, 17.6], [34.1, 16.5], [34.9, 14], [35.3, 11.7], [37, 10], [40.2, 9.35], [43, 9.35], [45.05, 9.75]]
/** Where the paddle steamer goes under the Mjøsa Bridge. */
export const CHANNEL: P2 = [17.47, 5.06]
/** How far it is to the water; less than nothing out on it. */
export const dry = (x: number, z: number) => {
  const within = (line: P2[]) => { let on = false; for (let i = 0, j = line.length - 1; i < line.length; j = i++) { const [a, b] = line[i], [c, d] = line[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) on = !on } return on }
  const shore = Math.min(toLine(x, z, LAKE, true) * (within(LAKE) ? -1 : 1), toLine(x, z, LAGEN) - 0.62)
  return x < 30 ? shore : Math.max(shore, toLine(x, z, ISLE, true) * (within(ISLE) ? 1 : -1))
}
/** West of the water: the side nearest to the camera. */
const across = (x: number, z: number) => { if (x > 12) return z > 5; let i = 1; while (i < LAGEN.length - 1 && x > LAGEN[i][0]) i++; const [a, b] = LAGEN[i - 1], [c, d] = LAGEN[i]; return x > -6 ? z > 8.5 : z > lerp(b, d, part(x, a, c)) }
/** Level ground: [x, z, radius, height]. */
export const PADS: [number, number, number, number][] = [
  ...[-1.6, -0.2, 1.2, 2.6, 4, 5.4, 6.8].map((x): [number, number, number, number] => [x, 2.1, 1.15, 0.95]),
  [-3.4, -4.2, 2.6, 2.1], [6.1, -2.3, 2.1, 1.55], [-4.9, 1.6, 1.5, 1.05], [-13.6, 4.1, 2, 0.8], [-11.3, -3.8, 2.5, 0.75], [-5.75, -1.75, 1.3, 1.35],
  // Rudshøgda, Brumunddal and Hamar: the tower, the railway museum, the ruin, the singer's house and the Viking Ship.
  [17.4, -1.2, 1, 0.55], [24.5, -7.3, 0.9, 0.34], [29.2, -8, 1.9, 0.32], [33.6, -6.4, 1.3, 0.3], [36.4, -8.2, 1.1, 0.34], [40.6, -8.2, 2, 0.32],
  // Gjøvik and Toten: the park by the station, the glassworks, the hook factory, the mountain hall and the potatoes. Helgøya's farm.
  [25.8, 13.4, 1.9, 0.36], [18.6, 13.9, 1.4, 0.4], [24.6, 19.2, 1.5, 0.75], [31.2, 16.85, 1.5, 0.42], [41.4, 12, 1.9, 0.5], [38, 1.4, 1.5, 0.45],
]
export const ground = (x: number, z: number) => {
  const d = dry(x, z)
  if (d < 0) return Math.max(-0.3, d * 0.5)
  // Lillehammer climbs a hillside. Further south the land is wide and gentle, with the best soil in the country.
  const south = ramp(x, 4, 17), rise = Math.min(Math.max(0, d - 1), lerp(15, 9, south))
  let h = 0.3 * ramp(d, 0, 0.6) + rise * (across(x, z) ? lerp(0.1, 0.07, south) : lerp(0.2, 0.06, south)) + 0.05 * Math.sin(x * 1.3 + z) * ramp(d, 0, 2)
  for (const [px, pz, r, y] of PADS) { const o = Math.hypot(x - px, z - pz); if (o < r + 1.1) h = lerp(h, y, 1 - ramp(o, r, r + 1.1)) }
  return h
}
/** The ground is drawn in rings of flat triangles: how many, and where their corners are. */
export const RINGS = 96, SEGS = 280
export const corner = (i: number, j: number): P2 => { const a = (j / SEGS) * Math.PI * 2, r = (i / RINGS) * (R + 0.03); return own(Math.cos(a) * r, Math.sin(a) * r * OVAL) }
const known = new Float32Array((RINGS + 2) * SEGS).fill(NaN)
export const cornerY = (i: number, j: number) => { const k = i * SEGS + (j % SEGS); return (known[k] = isNaN(known[k]) ? ground(...corner(i, j)) : known[k]) }
/** How high the ground is where it is drawn, which is not quite what `ground` says: things that lie flat on it have to follow this. */
export const land = (x: number, z: number) => {
  const u = x * S + SHIFT, v = (z * S) / OVAL, r = Math.min(RINGS, (Math.hypot(u, v) / (R + 0.03)) * RINGS), a = ((Math.atan2(v, u) / (Math.PI * 2) + 1) % 1) * SEGS
  const i = Math.floor(r), j = Math.floor(a), p = r - i, q = a - j, A = cornerY(i, j), B = cornerY(i, j + 1), C = cornerY(i + 1, j), D = cornerY(i + 1, j + 1)
  return p + q < 1 ? A + (C - A) * p + (B - A) * q : D + (B - D) * (1 - p) + (C - D) * (1 - q)
}
export const curve = (line: P2[]) => new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z)))
