// The real ground of Troms, shared by the scene and the finale: how it is cut out, and how it is turned.
import type { P2 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import { lerp, ramp } from '@/engine/ease'
import data from './relief.json'

/** The island is an oval, long from left to right. The map is turned: south-south-east is away from us, and we stand on the open sea. */
export const R = 26, SQUEEZE = 0.72, LEAN = Math.PI / 2, AWAY = 150
const LOOK = { perKm: 0.155, rise: 1.3, rim: R - 0.05, squeeze: SQUEEZE, turn: LEAN, center: [69.17, 19.06] as [number, number], away: AWAY, soft: 0, bank: 0.1, slope: 1.2 }
const raw = readRelief(data as ReliefData, LOOK)
/** Where things stand. Most of them need level ground, which the real map does not offer: [latitude, longitude, how wide, how high]. */
export const SITES = {
  airbase: [69.07, 18.42, 1.35, 0.26], church: [68.8222, 16.5647, 0.95, 0.2], salmon: [68.985, 18.98, 1, 0.34], cairn: [69.03, 20.52, 1.2, 0.75], mollis: [69.36, 21.83, 1.35, 0.42],
  horse: [69.575, 20.2, 0.7, 0.2], riddu: [69.45, 20.6, 0.85, 0.24], lake: [69.7, 20.12, 0.8, 0.42], settlers: [68.84, 18.3, 0.85, 0.4], goats: [70.0, 19.88, 0.85, 0.2], griffin: [69.0, 16.56, 0.6, 0.24],
} as const satisfies Record<string, readonly [number, number, number, number]>
const LAWNS = Object.values(SITES).map(([a, b, r, y]) => { const [x, z] = raw.at(a, b); return { x, z, r, y } })
/** The two rivers, from the hills to the sea. */
export const RIVERS: P2[][] = [
  [[68.985, 18.98], [69.03, 18.78], [69.085, 18.65], [69.12, 18.58], [69.17, 18.56], [69.225, 18.5]],
  [[69.36, 21.83], [69.45, 21.55], [69.55, 21.3], [69.65, 21.15], [69.78, 21.02]],
].map((r) => r.map(([a, b]) => raw.at(a, b)))
const bed = (x: number, z: number) => { let d = 9; for (const r of RIVERS) for (let i = 1; i < r.length; i++) { const [ax, az] = r[i - 1], u = r[i][0] - ax, v = r[i][1] - az, k = Math.min(1, Math.max(0, ((x - ax) * u + (z - az) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - ax - k * u, z - az - k * v)) } return d }
export const land = readRelief(data as ReliefData, { ...LOOK, shape: (y, x, z) => {
  const d = bed(x, z), h = d < 0.8 && y > 0 ? Math.min(y, lerp(0.16, y, ramp(d, 0.2, 0.8))) : y
  return LAWNS.reduce((v, l) => lerp(v, l.y, 1 - ramp(Math.hypot(x - l.x, z - l.z), l.r, l.r + 0.5)), h)
} })
