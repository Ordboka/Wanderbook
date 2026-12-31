// Where Østfold ends. This map is drawn by hand, so the border is too: Akershus in the north, Sweden in the east and south.
import type { P2 } from '@/engine/kit'
import { within } from '@/engine/border'

/** The rim of the island. Østfold itself reaches to about 26, and the neighbours get the rest. */
export const RIM = 29.5
/** From the fjord north of Moss to the corner where Akershus, Østfold and Sweden meet. */
export const NORTH: P2[] = [[-13.6, -22.3], [-11.2, -22.5], [-8.4, -23.4], [-5.6, -23.6], [-2.6, -24.6], [0.6, -24.4], [3.6, -24.9], [6.8, -24.3], [9.8, -23.6], [12.4, -22.3], [15.2, -21], [18.2, -18.6]]
/** Down through the forest from there, and round to the inner end of the Idefjord. */
export const EAST_LINE: P2[] = [[18.2, -18.6], [18.9, -16.8], [20.6, -13.6], [21.9, -10], [23.6, -6.4], [25.4, -2.8], [26.4, 0.6], [26.3, 4.4], [25.6, 8.2], [24.4, 11.6], [22.7, 14.8], [20.9, 17.6], [19, 19.9]]
const ours: P2[] = [...NORTH, ...EAST_LINE.slice(1), [17.5, 18.6], [16.7, 16], [15.6, 13.4], [15.1, 11.5], [13.6, 11.75], [11.8, 12.15], [9.6, 12.2], [7.6, 12.6], [5.4, 14.2], [4.6, 22], [4.6, 40], [-40, 40], [-40, -22.3]]
export const own = (x: number, z: number) => within(ours, x, z)

/** Real places and where they are drawn. Everything else follows the ones closest to it. */
const PINS = [[59.49, 10.69, -13.6, -22.3], [59.55, 10.78, -11.2, -22.5], [59.62, 10.88, -6.6, -23.5], [59.7, 11.13, 0.6, -24.4], [59.75, 11.34, 6.8, -24.3], [59.63, 11.5, 12.4, -22.3], [59.62, 11.72, 18.2, -18.6], [59.41, 11.77, 21.9, -10], [59.18, 11.78, 25.8, -1.5], [59.03, 11.71, 26.1, 6], [58.88, 11.54, 21.8, 16.2],
  [59.434, 10.657, -13, -14], [59.21, 10.94, -8.5, -2], [59.284, 11.11, 2.5, -13], [59.125, 11.387, 16.5, 6.5], [59.095, 11.25, 11, 12], [59.553, 11.325, 12, -16]]
const rough = (lat: number, lon: number): P2 => [(lon - 11.1) * 36.5, (59.27 - lat) * 57]
export const find = (lat: number, lon: number): P2 => {
  const [x, z] = rough(lat, lon); let dx = 0, dz = 0, sum = 0
  for (const [a, b, u, v] of PINS) { const [p, q] = rough(a, b), w = 1 / (Math.hypot(p - x, q - z) + 0.01) ** 3; dx += (u - p) * w; dz += (v - q) * w; sum += w }
  return [x + dx / sum, z + dz / sum]
}
