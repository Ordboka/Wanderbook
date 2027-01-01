// Lithuania: low, green and rolling. Hills in the west and the east, a plain full of fields between them, one great river, and a strip of sand in the sea.
import type * as T from 'three'
import { kept } from '@/engine/answers'
import { readBorder } from '@/engine/border'
import { dice } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import type { ReliefData } from '@/engine/relief'
import { pick, survey, type Coord, type Plan } from '../sweden/land'
import border from './border.json'
import flat from './relief.json'
import water from './water.json'

/** The Curonian Spit, from the Russian half to Klaipėda. It is so narrow that the map would lose it, so it is drawn wider than it is. */
const SPIT: Coord[] = [[54.96, 20.53], [55.08, 20.68], [55.18, 20.84], [55.28, 20.97], [55.37, 21.05], [55.47, 21.09], [55.6, 21.115], [55.69, 21.11]]
function widen(data: ReliefData, line: Coord[], km: number): ReliefData {
  const shore = atob(data.shore).split(''), high = atob(data.high).split(''), wide = 111.32 * Math.cos((data.lat0 * Math.PI) / 180), p = line.map(([a, b]) => [((b - data.lon0) * wide) / data.cell + (data.cols - 1) / 2, ((data.lat0 - a) * 110.57) / data.cell + (data.rows - 1) / 2])
  for (let r = 0; r < data.rows; r++) for (let c = 0; c < data.cols * 0.3; c++) for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], dx = p[i][0] - ax, dy = p[i][1] - ay, t = Math.min(1, Math.max(0, ((c - ax) * dx + (r - ay) * dy) / (dx * dx + dy * dy))), d = Math.hypot(c - ax - t * dx, r - ay - t * dy) * data.cell, k = r * data.cols + c
    if (d < km) { shore[k] = String.fromCharCode(Math.max(shore[k].charCodeAt(0), Math.round(255 * Math.min(1, (km - d) / data.cell + 0.35)))); high[k] = String.fromCharCode(Math.max(high[k].charCodeAt(0), Math.round(70 * (1 - d / km)))) }
  }
  return { ...data, shore: btoa(shore.join('')), high: btoa(high.join('')) }
}

const NIDA: Coord = [55.31, 20.98]
/** Room for the dune, which reaches further out than the real shore. */
const round = ([lat, lon]: Coord, km: number) => Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [lat + (Math.cos(a) * km) / 110.57, lon + (Math.sin(a) * km) / 63.4] }).flat()

export const ISLE = { r: 25.5, squeeze: 0.82, turn: Math.PI / 2 }
const plan = {
  relief: widen(flat, SPIT, 2.6), border: [...border, round(NIDA, 8)], water, perKm: 0.118, rise: 3.6, rim: ISLE.r, squeeze: ISLE.squeeze, turn: ISLE.turn, center: [55.14, 23.86], bank: 0.1,
  spots: {
    vilnius: [54.687, 25.29, 1.6], trakai: [54.655, 24.86, 1.5], crosses: [56.015, 23.42, 1.2], dune: [...NIDA, 0.92, 0.12], hoops: [54.76, 23.76, 1.3], soup: [55.3, 25.52, 1.05],
    books: [54.8, 22.98, 1.1], masks: [56.05, 21.86, 1.15], amber: [55.95, 21.14, 1.0, 0.05], oak: [55.83, 26.17, 0.95],
    // Two spots that no text mentions.
    paddock: [54.79, 25.6, 0.72], cottage: [55.9, 25.34, 0.5],
  },
  routes: [
    { name: 'nemunas', kind: 'river', via: [13, 27, 10, 2], wide: 0.26 },
    { name: 'neris', kind: 'river', via: [1], wide: 0.19 },
    { name: 'sventoji', kind: 'river', via: [3], wide: 0.14 },
    { name: 'nevezis', kind: 'river', via: [4], wide: 0.12 },
    { name: 'venta', kind: 'river', via: [14], wide: 0.13 },
    { name: 'musa', kind: 'river', via: [16], wide: 0.13 },
    { name: 'sesupe', kind: 'river', via: [19], wide: 0.12 },
    { name: 'merkys', kind: 'river', via: [5], wide: 0.12 },
    { name: 'daugava', kind: 'river', via: [0], wide: 0.2 },
    // The line to the sea: Vilnius, Kaišiadorys, Jonava, Radviliškis, Šiauliai, Telšiai, Klaipėda.
    { name: 'sea', kind: 'rail', via: [[54.8, 25.0], [54.86, 24.45], [55.07, 24.28], [55.29, 23.98], [55.55, 23.75], [55.81, 23.54], [55.91, 23.3], [55.9, 22.9], [55.97, 22.27], [55.91, 21.85], [55.88, 21.4], [55.73, 21.2]] },
    { name: 'kaunas', kind: 'rail', via: [[54.86, 24.45], [54.84, 24.2], [54.88, 23.98]] },
    { name: 'a2', kind: 'road', via: [[54.8, 25.14], [55.045, 24.955], [55.24, 24.8], [55.48, 24.6], [55.72, 24.4], [56.06, 24.4], [56.41, 24.19], [56.75, 24.12]] },
    { name: 'a1', kind: 'road', via: [[54.74, 25.05], [54.79, 24.66], [54.94, 24.2], [54.96, 23.9], [55.24, 23.5], [55.42, 22.75], [55.6, 21.9], [55.7, 21.25]] },
    { name: 'a5', kind: 'road', via: [[54.87, 23.88], [54.72, 23.55], [54.56, 23.37], [54.4, 23.22], [54.1, 22.95], [53.85, 22.98]] },
    { name: 'a6', kind: 'road', via: [[54.94, 24.0], [55.08, 24.3], [55.24, 24.72], [55.42, 25.2], [55.5, 25.58], [55.72, 25.98], [55.87, 26.52], [56.1, 26.9]] },
    { name: 'a9', kind: 'road', via: [[55.72, 24.34], [55.8, 23.9], [55.9, 23.38]] },
    { name: 'a12', kind: 'road', via: [[54.98, 21.9], [55.24, 22.3], [55.55, 22.75], [55.9, 23.3], [56.24, 23.62], [56.65, 23.72]] },
    { name: 'a4', kind: 'road', via: [[54.54, 25.13], [54.38, 24.85], [54.22, 24.6], [54.05, 24.05], [53.75, 23.85]] },
    { name: 'a13', kind: 'road', via: [[55.75, 21.18], [55.86, 21.26], [56.0, 21.24], [56.15, 21.15], [56.5, 21.05]] },
    { name: 'spit', kind: 'road', via: [[55.41, 21.075], [55.5, 21.1], [55.6, 21.115], [55.68, 21.115]], wide: 0.09 },
  ],
  villages: [
    [54.9, 23.93, 10], [54.945, 23.85, 4], [55.7, 21.19, 7], [55.93, 23.31, 9], [55.735, 24.35, 9], [54.4, 24.05, 7], [54.56, 23.34, 6], [55.5, 25.6, 6], [55.29, 23.97, 5], [55.98, 22.25, 6], [56.31, 22.34, 5], [55.25, 22.29, 5], [55.25, 24.76, 5], [55.6, 26.43, 5], [54.02, 23.98, 5], [56.2, 24.75, 4], [55.95, 25.6, 4],
    [55.08, 24.28, 4], [55.08, 22.77, 4], [54.21, 24.57, 4], [55.53, 25.1, 4], [56.06, 24.4, 3], [55.84, 24.98, 3], [55.35, 21.47, 4], [55.68, 26.0, 3], [56.24, 23.61, 3], [55.38, 23.12, 4], [54.95, 23.05, 3], [55.04, 24.95, 3], [54.31, 25.38, 3], [55.14, 26.15, 4], [55.35, 26.17, 3], [54.23, 23.51, 3], [55.92, 21.85, 3], [55.98, 22.9, 3], [55.82, 23.54, 4], [55.63, 22.28, 3], [54.64, 24.6, 3], [54.5, 25.55, 3], [55.62, 24.05, 2], [55.68, 25.05, 2], [54.86, 24.45, 3], [55.13, 23.5, 3], [54.42, 23.25, 2], [55.49, 21.75, 3], [56.0, 22.6, 2], [55.2, 25.8, 2], [54.55, 24.3, 2], [54.4, 25.75, 2],
    [55.42, 21.075, 1], [55.52, 21.1, 1],
  ],
} satisfies Plan
export type Spots = keyof typeof plan.spots
export const ground = kept(() => {
  const land = survey<Spots>(plan as Plan<Spots>), real = readBorder(border, land)
  // The dashes follow the real border, not the room around the dune, and stay off the beach where the amber lies.
  const beach = land.spot('amber')
  return { ...land, draw: (kit: Kit, root: T.Object3D) => real.draw(kit, root, { color: '#fff3d6', inside: (x, z) => land.inside(x, z) && Math.hypot(x - beach.x, z - beach.z) > 1.05 }) }
})

/** Dunes and beaches: the spit, and the strand north of Klaipėda. */
export const sandy = (x: number, z: number) => { const g = ground(), [cx, cz] = g.at(55.6, 21.2); return x < cx + (z > cz ? 0 : -0.45) && z < g.at(54.9, 21)[1] }
const STEP = 0.3, FIELDS = ['#f0d42e', '#a3c95a', '#8fbd52', '#b9d168', '#7fb04c', '#c9b27c', '#ecd038', '#98c458']
/** Where people plough: the plain in the middle and the south-west, less in the hills. */
export const farmed = (x: number, z: number, m: number) => m < 105 + 25 * Math.sin(x * 0.7 + z * 0.4) && Math.sin(x * 0.85 + 1.4 * Math.sin(z * 0.7)) + Math.sin(z * 1.1 - x * 0.4) > -0.95
/** The last week of May: rape in flower, young corn, and new leaves. */
export const may = (m: number, _steep: number, wobble: number, x: number, z: number) => {
  if (sandy(x, z)) return pick(x * 2, z * 2, wobble, ['#efe0b4', '#e6d3a0', '#f4e8c4'])
  if (farmed(x, z, m)) { const row = Math.floor(z / (STEP * 1.7)), k = Math.floor((x + dice(row, 1) * 2) / (STEP * (2 + 2 * dice(row, 4)))); return FIELDS[Math.floor(dice(k, row) * FIELDS.length)] }
  return pick(x, z, 0.5 + (wobble - 0.5) * 0.5, ['#6fa04a', '#7fae54', '#659746', '#8ab85c'])
}
/** How high the Hill of Crosses is, seen from its middle. */
export const mound = (x: number, z: number) => Math.max(0, 0.4 * Math.exp(-(((x + 0.36) / 0.36) ** 2) - (z / 0.36) ** 2) + 0.36 * Math.exp(-(((x - 0.38) / 0.4) ** 2) - (z / 0.38) ** 2) + 0.1 * Math.exp(-((x / 0.8) ** 2) - (z / 0.5) ** 2) - 0.015)
