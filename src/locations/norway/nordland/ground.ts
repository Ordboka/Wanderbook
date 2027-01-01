// The ground of the county map: the real one, turned so that the sea is in front, and its colours on a light summer night.
import type * as T from 'three'
import { dice, inReach, ramp } from '@/engine/ease'
import type { ReliefData, ReliefLook } from '@/engine/relief'
import { readRelief } from '@/engine/relief'
import { strait } from '@/engine/lane'
import data from './relief.json'
import { railway } from './ways'

/** East-south-east is away from the camera: north is on the left, Trøndelag on the right. */
export const AWAY = 112
export const RIM = { r: 28.5, squeeze: 0.6, turn: Math.PI / 2 }
/** Places that need a flat spot: latitude, longitude, how wide and how high. */
export type Site = readonly [lat: number, lon: number, r: number, y: number]

/** Specks of two or three triangles in the sea, which would look like litter: x, z, how wide. */
const SPECKS = [[-7.12, -1.19, 0.2], [-3.32, 0.22, 0.25], [-4.76, 7.35, 0.25], [-2.37, 8.78, 0.25], [-23.96, -4.04, 0.2], [2.91, 1.43, 0.4], [11.08, 2.13, 0.35], [8.73, 3.09, 0.4], [8, 4.74, 0.4], [-5.16, 7.13, 0.4], [-4.61, 1.05, 0.5], [6.29, 1.78, 0.45], [8.53, 2.06, 0.5], [6.15, 2.7, 0.5]]
/** Under the models of the pages in here: how wide and how high. Vesterålen lies in a bay, and Narvik on a hill of its own, because its model stands on a high rock. */
const PADS: Site[] = [[68.0, 13.2, 0.6, 0.04], [68.95, 15.15, 0.66, -0.06], [67.28, 14.5, 0.5, 0.1], [66.0, 13.0, 0.68, 0.55]], NARVIK = [68.4385, 17.4273] as const
/** The Raftsund, and the sounds from Stokmarknes past Sortland and Risøyhamn. The coastal ship goes this way, and they are too narrow for this map. */
const SOUNDS = [strait([[-14.4, -0.2], [-15.4, 0.05], [-16.4, 0.4], [-17.4, 0.9]]), strait([[-18.4, 0.8], [-19.3, 0.5], [-20.1, 0.55], [-21.2, 0.8], [-22.2, 0.75], [-23.1, 0.4], [-23.5, -0.5]]), strait([[13.2, 1.4], [12.4, 1.0], [11.6, 0.6]], 0.26)]
/** [latitude, longitude, how many houses] */
export type Village = readonly [lat: number, lon: number, n: number]
export interface Home { x: number; z: number; turn: number; i: number; village: number }

/** The land with the railway in it, level spots for the sights, and a small plot for every house. */
export function ground(sites: readonly Site[], villages: readonly Village[], keep: readonly [lat: number, lon: number, r: number][]) {
  const look: ReliefLook = { perKm: 0.1, rise: 1.35, rim: RIM.r - 0.05, squeeze: RIM.squeeze, turn: RIM.turn, center: [67.0, 13.75], away: AWAY, bank: 0.1, soft: 1 }, read = (shape?: ReliefLook['shape']) => readRelief(data as ReliefData, { ...look, shape })
  const raw = read(), spot = ([a, b, r, y]: Site) => { const [x, z] = raw.at(a, b); return { x, z, r, y } }
  const level = (spots: ReturnType<typeof spot>[], soft: number) => (y: number, x: number, z: number) => spots.reduce((v, l) => { if (!inReach(x - l.x, z - l.z, l.r + soft)) return v; const d = Math.hypot(x - l.x, z - l.z); return d < l.r + soft ? v + (l.y - v) * (1 - ramp(d, l.r, l.r + soft)) : v }, y)
  const [nx, nz] = raw.at(...NARVIK), knoll = (y: number, x: number, z: number) => { const d = Math.hypot(x - nx, z - nz); return d > 1.35 ? y : d < 0.16 ? 0.28 : Math.max(y, 0.72 * (1 - ramp(d, 0.5, 1.3))) }
  const pads = level([...sites, ...PADS].map(spot), 0.55), real = (y: number, x: number, z: number) => SOUNDS.reduce((v, open) => open(v, x, z), knoll(pads(y, x, z), x, z)), flat = (y: number, x: number, z: number) => (y > 0 && SPECKS.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.12) ? -0.2 : real(y, x, z)), rail = railway(read(flat).height), bedded: ReliefLook['shape'] = (y, x, z) => rail.bed(flat(y, x, z), x, z), first = read(bedded)
  const taken = [...keep, ...sites.map(([a, b, r]) => [a, b, r + 0.25] as const)].map(([a, b, r]) => [...raw.at(a, b), r])
  const free = (x: number, z: number, r: number) => taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && raw.out(x, z) < RIM.r - 0.7 && rail.free(x, z) > r
  const homes: Home[] = []
  villages.forEach(([lat, lon, n], village) => {
    const [x, z] = raw.at(lat, lon)
    for (let i = 0, built = 0; i < 190 && built < n; i++) {
      const a = i * 2.4, d = 0.18 * Math.sqrt(i * 1.6), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
      if (!first.level(u, v, 0.21, 0.13) || first.height(u, v) > 0.45 || !free(u, v, 0.3) || rail.free(u, v) < 0.4) continue
      homes.push({ x: u, z: v, turn: 0.5 * (dice(i, n) - 0.5) + (dice(i, lat) > 0.6 ? Math.PI / 2 : 0), i, village }); taken.push([u, v, 0.3]); built++
    }
  })
  const plots = level(homes.map((h) => ({ x: h.x, z: h.z, r: 0.24, y: Math.max(0.1, first.height(h.x, h.z)) })), 0.28)
  return { ...read((y, x, z) => rail.bed(plots(flat(y, x, z), x, z), x, z)), rail, homes, taken, free }
}
/** The ground as it is drawn, in big triangles: a little above or below `height`. 0 where there is only sea. */
export function surface(mesh: T.Mesh) {
  const a = mesh.geometry.attributes.position.array, C = 0.3, W = 200, bins: number[][] = Array.from({ length: W * W }), at = (v: number) => Math.floor(v / C) + W / 2
  for (let i = 0; i < a.length; i += 9) for (let u = at(Math.min(a[i], a[i + 3], a[i + 6])); u <= at(Math.max(a[i], a[i + 3], a[i + 6])); u++) for (let v = at(Math.min(a[i + 2], a[i + 5], a[i + 8])); v <= at(Math.max(a[i + 2], a[i + 5], a[i + 8])); v++) (bins[u * W + v] ??= []).push(i)
  return (x: number, z: number) => {
    for (const i of bins[at(x) * W + at(z)] ?? []) { const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) return u * a[i + 1] + v * a[i + 4] + (1 - u - v) * a[i + 7] }
    return 0
  }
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
