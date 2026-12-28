// The real ground of Senja, turned so that the wild outer side faces us.
import { readRelief, type ReliefData } from '@/engine/relief'
import { lerp, ramp } from '@/engine/ease'
import data from './relief.json'

export const R = 17, AWAY = 140
/** Level ground where things stand: [x, z, how wide, how high]. Some places sit a little beside their spot on the map, because the fjords are narrow. */
export const SITES = {
  husoy: [-8.95, 8.5, 0.85, 0.15], view: [-1.2, 8.1, 0.4, 0.13], toilet: [-1.75, 6.75, 0.6, 0.12], crows: [1.95, 8.9, 0.42, 0.13], mine: [0.35, 10.75, 0.6, 0.14], hamn: [3.95, 7.35, 0.85, 0.13], troll: [2.45, 5.55, 0.8, 0.16],
  pines: [9.3, -2.9, 1.35, 0.42], dog: [-7.4, -6.7, 0.9, 0.24], fjordgard: [-6.55, 4.5, 0.4, 0.16],
} as const satisfies Record<string, readonly [number, number, number, number]>
/** The two famous mountains are models of their own, so the real ground makes room, and the ridge in front of Segla keeps its head down: [from x, z, to x, z, how wide, how high at most]. */
const ROOM = [[-2.75, 7.2, -2.75, 10.6, 0.7, 0.22], [-7.4, 5.6, -5.4, 5.6, 0.75, 0.3], [-6.1, 7, -6.3, 11, 0.9, 0.62], [-1.2, 4, -0.5, 6.2, 0.45, 0.3], [-1.25, 2.2, -2.4, 3.45, 0.32, 0.44]] as const
const room = (y: number, x: number, z: number) => { for (const [a, b, c, d, r, h] of ROOM) { const u = c - a, v = d - b, k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))), w = Math.hypot(x - a - k * u, z - b - k * v); if (y > h) y = lerp(h + 0.12 * (y - h), y, ramp(w, r, r + 0.5)) } return y }
export const land = readRelief(data as ReliefData, { perKm: 0.5, rise: 2.1, rim: R - 0.05, center: [69.362, 17.547], away: AWAY, soft: 0, bank: 0.12, shape: (y, x, z) => Object.values(SITES).reduce((v, [a, b, r, h]) => lerp(v, h, 1 - ramp(Math.hypot(x - a, z - b), r, r + 0.45)), room(y, x, z)) })
