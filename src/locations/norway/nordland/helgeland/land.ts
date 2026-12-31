// The ground of Helgeland, from real heights, with level spots for whatever has to stand somewhere.
import { dice, inReach, lerp, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import data from './relief.json'

export const R = 27, AWAY = 118
const look = { perKm: 0.25, rise: 1.6, rim: R - 0.05, center: [66.07, 13.3] as [number, number], away: AWAY, bank: 0.1 }
const raw = readRelief(data as ReliefData, look), at = raw.at
const past = ([x, z]: P2, dx: number, dz: number): P2 => [x + dx, z + dz]

/** Where things stand. The outermost ones are moved a few kilometres inwards, so that they do not fall off the edge. */
export const SPOT = {
  torghatten: at(65.42, 12.13), vega: at(65.655, 11.98), traena: at(66.52, 11.98), lovund: at(66.365, 12.38), dass: past(at(65.985, 12.42), 0.15, 0.4), skier: at(65.8, 12.2),
  bronnoysund: at(65.56, 12.38), mosjoen: at(65.838, 13.2), mo: past(at(66.285, 14.26), 0, -0.45), circle: at(66.55, 15.05), lab: at(66.695, 13.66), sandnessjoen: [3.2, 6.4],
} satisfies Record<string, P2>

/** The Nordland railway: down the Vefsna, along the Ranfjord, up the Dunderland valley and over the mountain. It comes out of one tunnel and goes into another. */
export const RAIL: P2[] = [
  [24.3, -12.75], [21.4, -12.3], [18.4, -10.7], [15.8, -10.1], [13.5, -8.8], [12.2, -7.2], [11.5, -6], [10.7, -4.9], [9.5, -3.95], [8.2, -3.3], [6.19, -3.1], [3.89, -3.11], [-1.2, -3.4], [-3.2, -3.2], [-5, -3.25], [-6.3, -3.55],
  [-7.1, -4.35], [-8.2, -4.95], [-9.5, -5.2], [-11, -5.15], [-12.4, -5.35], [-13.6, -6.1], [-14.1, -7.2], [-14.4, -8.6], [-15.1, -9.5], [-16.5, -10.4], [-17.8, -10.75], [-18.95, -10.4], [-19.8, -9.6], [-20.99, -9.16], [-23.39, -9.71], [-25.2, -10.5],
]
/** The Vefsna, from a lake up by the railway to the fjord at Mosjøen, always on the same side of the railway. */
export const VEFSNA: P2[] = [[21.6, -11.35], [20.4, -10.9], [18.7, -9.8], [15.9, -9.25], [14.2, -8], [12.95, -6.7], [12.2, -5.5], [11.4, -4.2], [10.3, -3.1], [9.75, -2], [9.3, -1], [8.3, -0.45], [6.8, -0.3], [5.5, -0.2], [4.8, 0.1], [4.55, 0.6], [4.6, 1.3]]
/** Over the bridge from Sandnessjøen to the mainland. */
export const ROAD: P2[] = [[3.3, 7.05], [3.3, 6.4], [3.4, 5.6], [3.15, 4.95], [2.65, 4.5], [2.15, 4.1], [1.85, 3.7]]
const fine = (line: P2[]) => line.slice(1).flatMap(([x, z], i) => Array.from({ length: 12 }, (_, k): P2 => [lerp(line[i][0], x, k / 12), lerp(line[i][1], z, k / 12)]))

/** Level ground. `made` ones are laid out in the water as well. */
const level: [spot: P2, r: number, y: number, soft: number, made?: boolean][] = [
  [SPOT.mosjoen, 2.6, 0.16, 0.9, true], [SPOT.mo, 2.6, 0.2, 1], [[-10.95, -3.85], 1.15, 0.2, 0.4], [SPOT.circle, 2.3, 1, 1.1], [SPOT.bronnoysund, 1.6, 0.14, 0.5, true], [past(SPOT.lab, 0.05, 0.95), 0.95, 0.16, 0.35, true],
]
/** Islands that are built by hand, bigger than life. The real ones make room. */
const wet: [spot: P2, r: number][] = [[SPOT.torghatten, 2.9], [SPOT.vega, 2.9], [SPOT.traena, 2.9], [SPOT.lovund, 1.9], [SPOT.dass, 1.2], [SPOT.skier, 1.8],
  // … and so do a few scraps where the coastal express passes, and the salmon.
  [[-3.4, 10.9], 1.1], [[16.3, 11.5], 0.8], [[3.1, 10.8], 0.8], [[1.4, 12.6], 0.9],
  // These would be single green splinters in the water.
  ...([[-8.09, 9.32], [4.45, 9.7], [8.63, 9.05], [10.38, 7.85], [18.17, 10.59], [23.03, -0.9]] as P2[]).map((p): [P2, number] => [p, 0.6])]
/** The Seven Sisters stand on the seaward side of a long island, and the fjord behind them must be seen to be there. */
export const ROW: P2[] = Array.from({ length: 7 }, (_, i) => { const [a, b] = at(66.0, 12.67), [c, d] = at(65.905, 12.5); return [lerp(a - 0.6, c + 1.1, i / 6), lerp(b, d, i / 6) - 0.1] })
/** How far it is to the shore of that island: the mountains, the town at its northern end, and where the bridge lands. */
const alsten = (x: number, z: number) => { const [a, b] = ROW[0], [c, d] = ROW[6], k = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.min(Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k)) - 1.15, Math.hypot(x - SPOT.sandnessjoen[0], z - SPOT.sandnessjoen[1]) - 1.1, Math.hypot(x - 3.4, z - 5.2) - 0.55) }

/** The ground without railway and river. */
function plain(y: number, x: number, z: number) {
  // Scraps of a few steps across are lost in the sea.
  if (y > 0 && y < 0.35) { let near = 0; for (let i = 0; i < 8; i++) if (raw.height(x + 0.34 * Math.cos(i * 0.785), z + 0.34 * Math.sin(i * 0.785)) > 0) near++; if (near < 4) y = -0.2 }
  for (const [[a, b], r, h, soft, made] of level) if (made || y > 0) y = lerp(h, y, ramp(Math.hypot(x - a, z - b), r, r + soft))
  for (const [[a, b], r] of wet) y = Math.min(y, lerp(-0.35, y, ramp(Math.hypot(x - a, z - b), r - 0.4, r + 0.3)))
  const s = alsten(x, z); if (s < 0.75) y = s < 0 ? 0.15 : Math.min(lerp(y, 0.15, ramp(s, 0.15, 0)), lerp(-0.3, Math.max(y, -0.3), ramp(s, 0.5, 0.75)) + 0.45 * (1 - ramp(s, 0, 0.15)))
  return y
}
const smooth = (h: number[], n: number) => h.map((_, i) => { const near = h.slice(Math.max(0, i - n), i + n + 1); return near.reduce((a, b) => a + b, 0) / near.length })
const base = (x: number, z: number) => { const y = plain(raw.height(x, z), x, z); return lerp(Math.min(y, look.bank), y, ramp(look.rim - Math.hypot(x, z), 0, 1.4)) }
const rails = fine(RAIL), bed = smooth(rails.map(([x, z]) => Math.max(0.14, base(x, z))), 9)
/** A river only runs downhill, and here it ends in the fjord. */
export const RIVER = fine(VEFSNA), STREAM = RIVER.map(([x, z]) => Math.max(0.03, base(x, z) - 0.06))
for (let i = 1; i < STREAM.length; i++) STREAM[i] = Math.min(STREAM[i], STREAM[i - 1])
STREAM.splice(0, STREAM.length, ...smooth(STREAM, 8)); STREAM.forEach((h, i) => (STREAM[i] = lerp(0.012, Math.max(h, 0.05), ramp(STREAM.length - 1 - i, 4, 22))))
/** The nearest point of a line: how far, and which. Nobody asks about more than 1.1. */
const nearest = (x: number, z: number, line: P2[]) => { let best = 1.3, at = 0; for (let i = 0; i < line.length; i++) { const ex = x - line[i][0], ez = z - line[i][1]; if (!inReach(ex, ez, best)) continue; const d = Math.hypot(ex, ez); if (d < best) (best = d), (at = i) } return [best, at] as const }

/** Half as wide as the river is at this point of it. */
export const wide = (i: number) => lerp(0.1, 0.34, ramp(i / RIVER.length, 0, 0.72))
/** A bed for water that lies `top` high, with a low bank. `d` is how far it is to the edge. */
const dig = (y: number, d: number, top: number) => (y <= 0 || d > 0.76 ? y : d < 0.28 ? lerp(top - 0.12, top + 0.06, ramp(d, 0, 0.24)) : lerp(Math.min(y, top + 0.06), y, ramp(d, 0.28, 0.76)))
/** Lakes: a line with water on both sides, and how high it lies. Majavatnet, Røssvatnet 374 metres up, and what melts off Svartisen. */
export const LAKES: { line: P2[]; y: number; wide: number }[] = [
  { line: [[21, -11.3], [22, -11.45]], y: STREAM[0], wide: 0.4 }, { line: [[1.9, -11.95], [2.9, -11.6], [4.7, -11.45], [3.7, -11.4], [3.6, -10.25]], y: 0.66, wide: 0.36 },
  { line: [[-18.05, 5.1], [-17.95, 5.8], [-17.6, 6.5]], y: 0.05, wide: 0.08 },
]
const shores = LAKES.map(({ line, y, wide }) => ({ line: fine(line), y, wide }))

export const land = readRelief(data as ReliefData, {
  ...look,
  shape(y, x, z) {
    y = plain(y, x, z)
    // Trains do not like steep hills, so the ground gives way a little.
    const [d, i] = nearest(x, z, rails); if (d < 1.1 && y > 0) y = lerp(bed[i], y, ramp(d, 0.3, 1.1))
    const [e, j] = nearest(x, z, RIVER); let edge = e - wide(j), top = STREAM[j]
    for (const lake of shores) { const d = nearest(x, z, lake.line)[0] - lake.wide; if (d < edge) (edge = d), (top = lake.y) }
    y = dig(y, edge, top)
    return y
  },
})
export const { height, metres } = land
export { at }

/** How high the ground is where it is drawn: in flat triangles, which is not quite what `height` says. Whatever lies on it has to follow this. */
const STEP = (data as ReliefData).cell * look.perKm, known = new Map<number, P3>()
const corner = (i: number, j: number) => {
  const k = i * 1000 + j; let v = known.get(k)
  if (!v) { const x = (i + 0.3 * (dice(i, j) - 0.5)) * STEP, z = (j + 0.3 * (dice(j, i) - 0.5)) * STEP; known.set(k, (v = [x, height(x, z), z])) }
  return v
}
const N = Math.ceil(look.rim / STEP)
export function drawn(x: number, z: number) {
  const a = Math.floor(x / STEP), b = Math.floor(z / STEP)
  for (const j of [b, b - 1, b + 1]) for (const i of [a, a - 1, a + 1]) for (const tri of (i + j + 2 * N) % 2 ? [[[0, 0], [0, 1], [1, 0]], [[1, 0], [0, 1], [1, 1]]] : [[[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 1], [1, 0]]]) {
    const [p, q, r] = tri.map(([u, v]) => corner(i + u, j + v)), det = (q[2] - r[2]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[2] - r[2]), e = ((q[2] - r[2]) * (x - r[0]) + (r[0] - q[0]) * (z - r[2])) / det, f = ((r[2] - p[2]) * (x - r[0]) + (p[0] - r[0]) * (z - r[2])) / det
    if (e > -1e-6 && f > -1e-6 && e + f < 1 + 1e-6) return e * p[1] + f * q[1] + (1 - e - f) * r[1]
  }
  return height(x, z)
}

/** The two halves of Svartisen, and Okstindan further south: middle, and how far the ice reaches. */
const ICE = ([[66.6, 13.72, 2.6], [66.55, 14.05, 2.2], [66.68, 13.85, 2], [66.02, 14.3, 1.5]] as const).map(([a, b, r]) => ({ c: at(a, b), r }))
export const icy = (x: number, z: number) => ICE.some(({ c: [a, b], r }) => Math.hypot(x - a, z - b) < r)
