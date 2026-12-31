// The ground of Vesterålen: the real one, turned so that the ocean and the whales are in front, and its colours.
import { CatmullRomCurve3, Vector3 } from 'three'
import { ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { ReliefData, ReliefLook } from '@/engine/relief'
import { readRelief } from '@/engine/relief'
import data from './relief.json'
import { bed, lay, type Span, type Spot } from './ways'

/** East-south-east is away from the camera, as on the map of the county: north is on the left. */
export const AWAY = 112
export const R = 17
/** Places that need a flat spot: where on the island, how wide and how high. */
export type Site = readonly [x: number, z: number, r: number, y: number]
/** The coastal express: up Hadselfjorden, past Stokmarknes and Sortland, through the narrow Risøyrenna and out into Andfjorden. */
export const LANE: P2[] = [[13.0, 5.0], [12.6, 3.6], [12.4, 2.3], [12.15, 1.25], [11.3, 0.55], [10.2, 0.3], [8.8, -0.1], [7.4, -0.6], [6.3, -1.1], [5.4, -1.4], [4.6, -1.42], [4.0, -1.35], [3.4, -1.05], [2.8, -0.6], [1.8, -0.2], [1, 0], [0, 0], [-1, -0.22], [-2.3, -0.22], [-3.2, -0.18], [-3.75, -0.4], [-4.05, -1.1], [-4.7, -1.9], [-5.5, -2.7]]
/** Where the ship lies at the quay of Stokmarknes. */
const BERTH: P2[] = [[9.0, 0.45], [9.3, 0.68], [9.7, 0.79], [10.1, 0.8], [10.5, 0.8], [10.9, 0.8], [11.2, 0.82], [11.5, 0.9]]
/** Bleik's sand: the strip of ground between these x and in front of this z. */
export const SAND = { from: -12.5, to: -9.6, z: 0.5 } as const

/** Leaves out rocks and ponds of a few cells: on the island they are crumbs that float in the sea. */
function tidy(d: ReliefData): ReliefData {
  const b = Uint8Array.from(atob(d.shore), (c) => c.charCodeAt(0)), seen = new Uint8Array(b.length)
  for (let k = 0; k < b.length; k++) {
    if (seen[k]) continue
    const dry = b[k] > 127, patch = [k]; seen[k] = 1
    for (let i = 0; i < patch.length; i++) { const m = patch[i], c = m % d.cols; for (const n of [c ? m - 1 : -1, c < d.cols - 1 ? m + 1 : -1, m - d.cols, m + d.cols]) if (n >= 0 && n < b.length && !seen[n] && b[n] > 127 === dry) { seen[n] = 1; patch.push(n) } }
    if (patch.length < (dry ? 20 : 8)) for (const m of patch) b[m] = dry ? 0 : 160
    else if (dry && patch.length < 40) for (const m of patch) b[m] = Math.min(255, b[m] + 30)
  }
  return { ...d, shore: btoa(Array.from(b, (v) => String.fromCharCode(v)).join('')) }
}
export function ground(sites: readonly Site[], line: P2[], spans: readonly Span[]) {
  const look: ReliefLook = { perKm: 0.25, rise: 1.45, rim: R - 0.05, center: [68.85, 15.48], away: AWAY, bank: 0.08, soft: 1 }, relief = tidy(data as ReliefData)
  const lane = new CatmullRomCurve3(LANE.map(([x, z]) => new Vector3(x, 0, z))).getSpacedPoints(150); lane.push(...BERTH.map(([x, z]) => new Vector3(x, 0, z)))
  const near = <P extends { x: number; z: number }>(list: P[], x: number, z: number) => { let d = 9, best = list[0]; for (const p of list) { const e = Math.hypot(p.x - x, p.z - z); if (e < d) { d = e; best = p } } return { d, best } }
  const shape = (road?: Spot[]) => (y: number, x: number, z: number) => {
    for (const [a, b, r, h] of sites) { const k = 1 - ramp(Math.hypot(x - a, z - b), r, r + 0.5); y += (h - y) * k }
    // The road cuts into the slope above it and rests on a bank below.
    if (road) { const { d, best } = near(road, x, z), on = best.y - 0.04; if (d < 0.6 && !best.open) y += (on - y) * (1 - ramp(d, 0.17, y > on ? 0.6 : 0.34)) }
    if (y > -0.2) y = Math.min(y, -0.2 + (y + 0.2) * ramp(near(lane, x, z).d, 0.24, 0.5)) // room for the ship
    return y
  }
  const road = lay(line, readRelief(relief, { ...look, shape: shape() }).height, spans)
  return { ...readRelief(relief, { ...look, shape: shape(bed(road)) }), road }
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
