// The ground of the county map: the real one, turned so that the sea is in front, and its colours on a light summer night.
import { ramp } from '@/engine/ease'
import type { ReliefData, ReliefLook } from '@/engine/relief'
import { readRelief } from '@/engine/relief'
import data from './relief.json'

/** East-south-east is away from the camera: north is on the left, Trøndelag on the right. */
export const AWAY = 112
export const RIM = { r: 28.5, squeeze: 0.6, turn: Math.PI / 2 }
/** Places that need a flat spot: latitude, longitude, how wide and how high. */
export type Site = readonly [lat: number, lon: number, r: number, y: number]

export function ground(sites: readonly Site[]) {
  const look: ReliefLook = { perKm: 0.1, rise: 1.35, rim: RIM.r - 0.05, squeeze: RIM.squeeze, turn: RIM.turn, center: [67.0, 13.75], away: AWAY, bank: 0.1, soft: 1 }
  const raw = readRelief(data as ReliefData, look), flat = sites.map(([a, b, r, y]) => { const [x, z] = raw.at(a, b); return { x, z, r, y } })
  return readRelief(data as ReliefData, { ...look, shape: (y, x, z) => flat.reduce((v, l) => { const k = 1 - ramp(Math.hypot(x - l.x, z - l.z), l.r, l.r + 0.55); return v + (l.y - v) * k }, y) })
}
/** Birch and meadow by the sea, heather above, bare rock early, and snow that stays all summer. */
export function tint(own: boolean, metres: number, steep: number, wobble: number, ice: boolean) {
  if (!own) return metres > 1050 ? '#d3d9d2' : wobble > 0.5 ? '#b4bba6' : '#acb49d'
  if (ice) return wobble > 0.5 ? '#e9f6fb' : '#d6edf6'
  if (metres > 1130 + wobble * 260) return '#f7f6f2'
  if (metres > 720 + wobble * 150) return wobble > 0.45 ? '#8b8f95' : '#9a9a94'
  if (steep > 1.7 && metres > 60) return wobble > 0.5 ? '#7f8689' : '#8f9488'
  if (metres > 380 + wobble * 90) return wobble > 0.5 ? '#a79f63' : '#8ea05c'
  if (metres > 90) return wobble > 0.5 ? '#6ba255' : '#5f9a52'
  return wobble > 0.5 ? '#97c768' : '#8abf60'
}
