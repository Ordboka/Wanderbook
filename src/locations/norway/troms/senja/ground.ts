// The real ground of Senja, turned so that the wild outer side faces us.
import { readRelief, type ReliefData, type ReliefLook } from '@/engine/relief'
import { lerp, ramp } from '@/engine/ease'
import data from './relief.json'
import { bed, lay, type Spot, type Way } from './ways'

export const R = 17, AWAY = 140
/** Level ground where things stand: [x, z, how wide, how high]. Some places sit a little beside their spot on the map, because the fjords are narrow. */
export const SITES = {
  husoy: [-8.95, 9.2, 0.82, 0.15], view: [-1.2, 8.1, 0.36, 0.13], toilet: [-1.75, 6.75, 0.6, 0.12], crows: [1.95, 8.9, 0.42, 0.13], mine: [0.35, 10.5, 0.6, 0.14], hamn: [3.95, 7.35, 0.85, 0.13], troll: [2.3, 5.5, 0.8, 0.16],
  pines: [9.3, -2.9, 1.35, 0.42], dog: [-7.4, -6.7, 0.95, 0.24], finnsnes: [-2.85, -11.45, 0.45, 0.17], fjordgard: [-6.55, 4.45, 0.45, 0.16], botnhamn: [-10.6, 2.5, 0.5, 0.2],
} as const satisfies Record<string, readonly [number, number, number, number]>
/** Where the road has a lay-by, for the viewpoint. */
export const VIEW = [-1.45, 2.48] as const
/** From the mainland over the bridge and through Svanelvdalen, up to the viewpoint, down along the fjord to the golden toilet, and through the mountain to Mefjordvær. */
const ROADS: Way[] = [
  { line: [[-3.05, -11.5], [-2.6, -11.3], [-2.2, -10.9], [-1.9, -10.4], [-1.65, -9.9], [-1.6, -9.3], [-1.9, -8.6], [-2.2, -7.9], [-2.3, -7.2], [-2.75, -6.5], [-3.5, -5.9], [-4.3, -5.2], [-4.7, -4.4], [-4.5, -3.6], [-3.8, -3], [-2.9, -2.45], [-1.9, -1.6], [-0.7, -0.45], [0.5, 0.65], [1.05, 1.35], [0.95, 1.95], [0.3, 2], [-0.4, 2.05], [-1, 2.3], [-1.5, 2.48], [-2, 2.65], [-2.28, 3.1], [-2.15, 3.75], [-1.75, 4.4], [-1.15, 4.95], [-0.75, 5.5], [-1.05, 5.95], [-1.65, 5.98], [-2.3, 6.0], [-2.75, 5.78], [-3.1, 5.75], [-3.35, 6.1], [-3.45, 6.7], [-3.5, 7.3], [-3.45, 7.9]], tops: [[-2.05, -10.65, 0.62, 0.3], [-1.5, 2.48, 0.6, 0.75]], tunnels: [[[-2.52, 5.9], [-3.2, 5.83]]] },
  // The causeway to Husøy, and the tunnel to Botnhamn.
  { line: [[-8.95, 8.42], [-8.98, 8.1], [-9.02, 7.7], [-9.1, 7.1], [-9.25, 6], [-9.3, 4.5], [-9.4, 3], [-9.65, 2.15], [-10.2, 2]], tops: [[-8.98, 8.1, 0.17, 0.3]], tunnels: [[[-9.12, 6.95], [-9.5, 2.6]]], dam: true },
  // To the troll and to Hamn.
  { line: [[1.42, 1.26], [1.95, 1.5], [2.32, 2.2], [2.35, 3], [2.4, 3.8], [2.75, 4.35], [3.2, 4.8], [3.3, 5.4], [3.32, 6], [3.4, 6.35]], tops: [[1.45, 1.28, 0.55, 0.3]] },
]
/** The two famous mountains are models of their own, so the real ground makes room, and what stands in front of a sight keeps its head down: [from x, z, to x, z, how wide, how high at most]. */
const ROOM = [[-2.75, 7.2, -2.75, 10.6, 0.7, 0.22], [-7.4, 5.6, -5.4, 5.6, 0.75, 0.3], [-6.1, 7, -6.3, 11, 0.9, 0.62], [-1.15, 6.9, -1.15, 7.6, 0.4, 0.16], [-1.95, 3.05, -1.85, 3.2, 0.2, 0.4]] as const
const room = (y: number, x: number, z: number) => { for (const [a, b, c, d, r, h] of ROOM) { const u = c - a, v = d - b, k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))), w = Math.hypot(x - a - k * u, z - b - k * v); if (y > h) y = lerp(h + 0.12 * (y - h), y, ramp(w, r, r + 0.5)) } return y }
/** Open water where the map has a corner of land too many: around Husøy, and at the rim. */
const SEA = [[-8.95, 9.2, 1.35], [-16.3, 4, 1.5]] as const

/** Leaves out rocks and ponds of a few cells: on the island they are crumbs that float in the sea. */
function tidy(d: ReliefData): ReliefData {
  const b = Uint8Array.from(atob(d.shore), (c) => c.charCodeAt(0)), seen = new Uint8Array(b.length)
  for (let k = 0; k < b.length; k++) {
    if (seen[k]) continue
    const dry = b[k] > 127, patch = [k]; seen[k] = 1
    for (let i = 0; i < patch.length; i++) { const m = patch[i], c = m % d.cols; for (const n of [c ? m - 1 : -1, c < d.cols - 1 ? m + 1 : -1, m - d.cols, m + d.cols]) if (n >= 0 && n < b.length && !seen[n] && b[n] > 127 === dry) { seen[n] = 1; patch.push(n) } }
    if (patch.length < (dry ? 22 : 10)) for (const m of patch) b[m] = dry ? 0 : 160
  }
  return { ...d, shore: btoa(Array.from(b, (v) => String.fromCharCode(v)).join('')) }
}
const look: ReliefLook = { perKm: 0.5, rise: 2.1, rim: R - 0.05, center: [69.362, 17.547], away: AWAY, soft: 0, bank: 0.12, slope: 0.3 }, relief = tidy(data as ReliefData)
/** Which spots of a road are near: looked up by square, because the ground asks 60 000 times. */
function nearest(beds: Spot[]) {
  const squares = new Map<string, Spot[]>()
  for (const p of beds) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = `${Math.floor(p.x) + i} ${Math.floor(p.z) + j}`; (squares.get(k) ?? squares.set(k, []).get(k)!).push(p) }
  return (x: number, z: number) => { let d = 0.6, best: Spot | undefined; for (const p of squares.get(`${Math.floor(x)} ${Math.floor(z)}`) ?? []) { const e = Math.hypot(p.x - x, p.z - z); if (e < d) { d = e; best = p } } return { d, best } }
}
const shape = (near?: ReturnType<typeof nearest>) => (y: number, x: number, z: number) => {
  for (const [a, b, r] of SEA) if (y > -0.3) y = lerp(-0.3, y, ramp(Math.hypot(x - a, z - b), r - 0.15, r + 0.2))
  y = room(y, x, z)
  // Not round: a shore has bays.
  Object.values(SITES).forEach(([a, b, r, h], i) => { const w = Math.atan2(z - b, x - a), wild = 0.07 * Math.sin(w * 3 + i * 2) + 0.05 * Math.sin(w * 5 + i); y = lerp(y, h, 1 - ramp(Math.hypot(x - a, z - b), r * (1 + 0.4 * wild), r + 0.45 + 1.6 * wild)) })
  // A road cuts into the slope above it and rests on a bank below.
  if (near) { const { d, best } = near(x, z), on = best ? best.y - 0.04 : 0; if (best && !best.open && !best.in) y += (on - y) * (1 - ramp(d, best.mouth ? 0.12 : 0.17, best.mouth ? 0.26 : y > on ? 0.5 : 0.36)) }
  return y
}
const wild = readRelief(relief, { ...look, shape: shape() })
export const roads = ROADS.map((w) => lay(w, wild.height)), beds = [...roads.flatMap(bed), ...roads[0].filter((q) => Math.hypot(q.x - VIEW[0], q.z - VIEW[1]) < 0.75).flatMap((q) => [0.2, 0.36].map((k) => ({ ...q, x: q.x + q.dz * k, z: q.z - q.dx * k })))]
export const land = readRelief(relief, { ...look, shape: shape(nearest(beds)) })
