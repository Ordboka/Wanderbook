// The ground of Helgeland, from real heights, with level spots for whatever has to stand somewhere.
import { lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import data from './relief.json'

export const R = 27, AWAY = 118
const look = { perKm: 0.25, rise: 1.6, rim: R - 0.05, center: [66.07, 13.3] as [number, number], away: AWAY, bank: 0.1 }
const raw = readRelief(data as ReliefData, look), at = raw.at

/** Where things stand. The outermost ones are moved a few kilometres inwards, so that they do not fall off the edge. */
export const SPOT = {
  torghatten: at(65.42, 12.13), vega: at(65.655, 11.98), traena: at(66.52, 11.98), lovund: at(66.365, 12.38), dass: at(65.985, 12.42), skier: at(65.8, 12.2),
  bronnoysund: at(65.56, 12.38), mosjoen: at(65.838, 13.2), mo: at(66.285, 14.26), circle: at(66.55, 15.05), lab: at(66.695, 13.66), sandnessjoen: at(66.02, 12.64),
} satisfies Record<string, P2>

/** The Nordland railway: up the Vefsna, down to the Ranfjord, and over the mountain. */
const past = ([x, z]: P2, dx: number, dz: number): P2 => [x + dx, z + dz]
export const RAIL: P2[] = [
  at(65.3, 13.35), at(65.5, 13.4), at(65.7, 13.3), past(SPOT.mosjoen, 2.4, -0.95), past(SPOT.mosjoen, 0, -1.05), past(SPOT.mosjoen, -2.3, -1.1), at(66.05, 13.62), at(66.2, 13.9),
  past(SPOT.mo, 2.9, 1.3), past(SPOT.mo, 0, 2.1), past(SPOT.mo, -2.9, 0.9), at(66.42, 14.62), past(SPOT.circle, 2.8, 1.5), past(SPOT.circle, 0, 2.05), past(SPOT.circle, -2.4, 1.5), at(66.72, 15.3),
]
const steps = RAIL.slice(1).flatMap(([x, z], i) => Array.from({ length: 12 }, (_, k): P2 => [lerp(RAIL[i][0], x, k / 12), lerp(RAIL[i][1], z, k / 12)]))
const rough = steps.map(([x, z]) => Math.max(0.14, raw.height(x, z)))
/** Trains do not like steep hills, so the ground gives way a little. */
const bed = rough.map((_, i) => { const near = rough.slice(Math.max(0, i - 7), i + 8); return near.reduce((a, b) => a + b, 0) / near.length })

const level: [spot: P2, r: number, y: number, soft: number][] = [
  [SPOT.mosjoen, 1.9, 0.16, 0.9], [SPOT.mo, 2.1, 0.2, 1], [SPOT.circle, 2.3, 1, 1.1], [SPOT.bronnoysund, 0.85, 0.14, 0.4],
]
/** Islands that are built by hand, bigger than life. The real ones make room. */
const wet: [spot: P2, r: number][] = [[SPOT.torghatten, 2.9], [SPOT.vega, 2.9], [SPOT.traena, 2.9], [SPOT.lovund, 1.9], [SPOT.dass, 1.1], [SPOT.skier, 1.8]]
/** The Seven Sisters stand on the seaward side of a long island, and the fjord behind them must be seen to be there. */
export const ROW: P2[] = Array.from({ length: 7 }, (_, i) => { const [a, b] = at(66.0, 12.67), [c, d] = at(65.905, 12.5); return [lerp(a - 0.6, c + 1.1, i / 6), lerp(b, d, i / 6) - 0.1] })
const alsten = (x: number, z: number) => { const [a, b] = ROW[0], [c, d] = ROW[6], k = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k)) }

export const land = readRelief(data as ReliefData, {
  ...look,
  shape(y, x, z) {
    let best = 9, bedY = 0
    for (let i = 0; i < steps.length; i++) { const d = Math.hypot(x - steps[i][0], z - steps[i][1]); if (d < best) (best = d), (bedY = bed[i]) }
    if (best < 1) y = lerp(Math.max(bedY, 0.12), y, ramp(best, 0.24, 1))
    for (const [[a, b], r, h, soft] of level) y = lerp(h, y, ramp(Math.hypot(x - a, z - b), r, r + soft))
    for (const [[a, b], r] of wet) y = Math.min(y, lerp(-0.35, y, ramp(Math.hypot(x - a, z - b), r - 0.4, r + 0.3)))
    const s = alsten(x, z); if (s < 1.6) y = s < 1 ? 0.15 : lerp(0.15, Math.min(y, -0.05 + Math.max(0, y)), ramp(s, 1, 1.35))
    return y
  },
})
export const { height, metres } = land
export { at }

/** The two halves of Svartisen, and Okstindan further south: middle, and how far the ice reaches. */
const ICE = ([[66.6, 13.72, 2.6], [66.55, 14.05, 2.2], [66.68, 13.85, 2], [66.02, 14.3, 1.5]] as const).map(([a, b, r]) => ({ c: at(a, b), r }))
/** Røssvatnet, 374 metres up, is found by being perfectly flat. */
const LAKE = at(65.76, 14.1)
export const lake = (x: number, z: number, m: number) => Math.abs(m - 374) < 9 && Math.hypot(x - LAKE[0], z - LAKE[1]) < 4.5
export const icy = (x: number, z: number) => ICE.some(({ c: [a, b], r }) => Math.hypot(x - a, z - b) < r)
