// The ground of Vesterålen: the real one, turned so that the ocean and the whales are in front, and its colours.
import { ramp } from '@/engine/ease'
import type { ReliefData, ReliefLook } from '@/engine/relief'
import { readRelief } from '@/engine/relief'
import data from './relief.json'

/** East-south-east is away from the camera, as on the map of the county: north is on the left. */
export const AWAY = 112
export const R = 17
/** Places that need a flat spot: latitude, longitude, how wide and how high. */
export type Site = readonly [lat: number, lon: number, r: number, y: number]

export function ground(sites: readonly Site[]) {
  const look: ReliefLook = { perKm: 0.25, rise: 1.45, rim: R - 0.05, center: [68.85, 15.48], away: AWAY, bank: 0.08, soft: 1 }
  const raw = readRelief(data as ReliefData, look), flat = sites.map(([a, b, r, y]) => { const [x, z] = raw.at(a, b); return { x, z, r, y } })
  return readRelief(data as ReliefData, { ...look, shape: (y, x, z) => flat.reduce((v, l) => { const k = 1 - ramp(Math.hypot(x - l.x, z - l.z), l.r, l.r + 0.5); return v + (l.y - v) * k }, y) })
}
/** Sugar-white shores, golden bog where the land is flat, and pointed grey tops with a little old snow. */
export function tint(metres: number, steep: number, wobble: number, bog: boolean) {
  if (metres > 760 + wobble * 160) return wobble > 0.4 ? '#f4f6f5' : '#dfe6e8'
  if (metres > 470 + wobble * 130 || (steep > 1.9 && metres > 110)) return wobble > 0.5 ? '#848b93' : '#959a9a'
  if (metres > 230 + wobble * 90) return wobble > 0.5 ? '#91a45c' : '#7f9a58'
  if (metres < 7 && steep < 0.5) return wobble > 0.42 ? '#efe6cf' : '#b9cf8b'
  if (bog && metres < 60) return wobble > 0.66 ? '#c9a04e' : wobble > 0.33 ? '#b2a653' : '#9bab58'
  return wobble > 0.5 ? '#7bb45f' : '#6da659'
}
