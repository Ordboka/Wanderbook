// The real ground of Setesdal, 115 kilometres from Evje to the hills above Hovden. The valley floor is a few hundred metres
// wide in real life; here it is wide enough for farms, and the wall on the near side is lower, so that you can look in.
import { readRelief, type ReliefData } from '@/engine/relief'
import { lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import data from './relief.json'

export const R = 17.3, AWAY = -14, RIM = { squeeze: 0.5, turn: 0 }
const look = { perKm: 0.27, rise: 2.3, rim: R - 0.05, slope: 1.1, bank: 0.12, center: [59.07, 7.63] as [number, number], away: AWAY, ...RIM }
export const at = readRelief(data as ReliefData, look).at
/** The river Otra from north to south: [latitude, longitude, metres above the sea]. Below the lake it is lower than life, so that the waterfall can be seen. */
const RIVER: [number, number, number][] = [[59.66, 7.41, 900], [59.6, 7.395, 820], [59.555, 7.37, 760], [59.51, 7.395, 745], [59.45, 7.415, 710], [59.4, 7.405, 660], [59.353, 7.35, 560], [59.315, 7.33, 510], [59.28, 7.4, 420], [59.262, 7.47, 370], [59.21, 7.527, 305], [59.15, 7.527, 285], [59.09, 7.54, 255], [59.03, 7.56, 230], [58.99, 7.59, 212], [58.95, 7.7, 206], [58.9, 7.725, 203], [58.85, 7.775, 203], [58.79, 7.8, 203], [58.72, 7.805, 203], [58.665, 7.8, 203], [58.64, 7.805, 60], [58.585, 7.8, 55], [58.52, 7.785, 48], [58.45, 7.78, 45]]
export const river: P2[] = RIVER.map(([a, b]) => at(a, b))
const level = (m: number) => look.bank + (m / 1000) * look.rise
/** From here the river is a lake, 35 kilometres long, down to there. */
export const LAKE = [15, 20] as const, SURFACE = level(203) - 0.01
/** How far a spot is from the river, how far along it (0 at the top), and on which side: positive is east. */
export function along(x: number, z: number) {
  let best = Infinity, k = 0, side = 1
  for (let i = 1; i < river.length; i++) {
    const [a, b] = river[i - 1], [c, d] = river[i], s = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))), r = Math.hypot(x - lerp(a, c, s), z - lerp(b, d, s))
    if (r < best) { best = r; k = i - 1 + s; side = (x - a) * (d - b) - (z - b) * (c - a) > 0 ? 1 : -1 }
  }
  return { d: best, k, side }
}
/** The valley floor at a spot along the river. */
export const floor = (k: number) => { const i = Math.min(RIVER.length - 2, Math.floor(k)); return level(lerp(RIVER[i][2], RIVER[i + 1][2], k - i)) }

/** The lake pours over an edge from `LIP`, and lands at `POOL`. */
export const LIP = 20.2, POOL = 20.5

/** Level ground for the stories: middle, and how far it is flat. */
const place = (lat: number, lon: number, dx: number, dz: number, r: number) => { const [x, z] = at(lat, lon), p = { x: x + dx, z: z + dz, r }; return { ...p, y: floor(along(p.x, p.z).k) } }
export const spots = {
  hovden: place(59.505, 7.395, -1.0, 0, 0.7),
  bykle: place(59.353, 7.35, 1.05, 0.25, 0.85),
  rygnestad: place(59.27, 7.47, -1.15, 0.49, 0.8),
  valle: place(59.21, 7.527, 1.05, -0.1, 0.8),
  silver: place(59.09, 7.54, -0.95, 0.15, 0.8),
  lice: place(59.0, 7.58, 1.0, -0.25, 0.75),
  quay: place(58.725, 7.805, 1.0, 0, 0.7),
  gems: place(58.585, 7.8, -0.95, 0.15, 0.85),
}
/** The ski hill at Hovden, west of the village: foot, top and half its width. */
export const slope = { foot: [spots.hovden.x - 0.2, spots.hovden.z] as P2, top: [spots.hovden.x - 3.1, spots.hovden.z + 0.1] as P2, half: 1.05 }
export const onSlope = (x: number, z: number) => { const { foot: [a, b], top: [c, d] } = slope, l = Math.hypot(c - a, d - b); return { u: ((x - a) * (c - a) + (z - b) * (d - b)) / l / l, v: ((x - a) * (d - b) - (z - b) * (c - a)) / l, l } }

function shape(y: number, x: number, z: number) {
  const { d, k, side } = along(x, z), f = floor(k), lake = k >= LAKE[0] && k <= LAKE[1]
  const wide = 0.75, wall = side > 0 ? 0.62 : 1.12 // the side of the camera keeps its head down
  y = f + Math.max(0, y - f) * lerp(1, wall, ramp(d, wide, wide + 1.2))
  y = lerp(f, y, ramp(d, wide, wide + 1.35))
  // The near side rises gently, and more gently still in front of a story: the visitor is looking in from there.
  if (side > 0) y = lerp(Math.min(y, f + Math.max(0, d - wide) * 0.42), y, ramp(d, 2, 6))
  for (const [id, s] of Object.entries(spots)) { const a = ((id === 'rygnestad' ? 20 : 52) * Math.PI) / 180, u = (x - s.x) * Math.sin(a) + (z - s.z) * Math.cos(a), v = Math.abs((x - s.x) * Math.cos(a) - (z - s.z) * Math.sin(a)); if (u > -1.4) y = lerp(Math.min(y, s.y + Math.max(0, u - s.r) * 0.2), y, Math.max(ramp(v, 0.8 + Math.max(0, u) * 0.1, 3.2), ramp(u, 3, 6.5), 1 - ramp(u, -1.4, 0.2), 1 - ramp(d, 0.15, 0.6))) }
  for (const s of Object.values(spots)) y = lerp(s.y, y, ramp(Math.hypot(x - s.x, z - s.z), s.r, s.r + 0.75))
  { const { u, v } = onSlope(x, z), foot = spots.hovden.y; y = lerp(y, foot + 1.55 * part(u, 0, 1.03), (1 - ramp(Math.abs(v), slope.half, slope.half + 0.8)) * ramp(u, -0.15, 0) * (1 - ramp(u, 1.05, 1.4))) }
  if (lake) { const w = lakeWidth(k); y = d < w ? f - 0.25 : Math.max(y - 0.08 * (1 - ramp(d, w, w + 0.2)), f + 0.02) }
  else if (k > LAKE[1] && k < LAKE[1] + 1) { const s = level(lerp(203, 60, ramp(k, LIP, POOL))); y = d < 0.2 ? s - 0.06 : lerp(Math.max(s + 0.02, y), y, ramp(d, 0.25, 0.45)) }
  else if (d < 0.13) y = Math.min(y, f - 0.04)
  return y
}
/** Half the width of the lake. It is pinched at Storstraumen, where the lock is. */
export const lakeWidth = (k: number) => 0.52 * Math.sqrt(Math.min(1, Math.max(0.02, (k - LAKE[0]) * 1.2), Math.max(0.02, (LAKE[1] - k) * 2.5))) * (1 - 0.66 * Math.exp(-(((k - 17.25) / 0.16) ** 2)))
export const land = readRelief(data as ReliefData, { ...look, shape })
export const height = land.height

/** A point beside the river: `k` along it, `off` to the side (positive is east). */
export function beside(k: number, off: number): P2 {
  const p = (q: number) => { const u = Math.min(river.length - 1.001, Math.max(0, q)), i = Math.floor(u); return [lerp(river[i][0], river[i + 1][0], u - i), lerp(river[i][1], river[i + 1][1], u - i)] }
  const [x, z] = p(k), [a, b] = p(k - 0.3), [c, d] = p(k + 0.3), l = Math.hypot(c - a, d - b)
  return [x + ((d - b) / l) * off, z - ((c - a) / l) * off]
}
