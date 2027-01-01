// The land around the Ofotfjord: one shoreline, one function for the height of the ground, and the lines that people have cut into it.
import * as T from 'three'
import { known } from '@/engine/answers'
import { dice, lerp, ramp } from '@/engine/ease'
import type { Kit, P2, P3 } from '@/engine/kit'

export const R = 17
/** Street level. */
export const G = 0.2

// Traced from elevation data, with Narvik near the middle at about two units to the kilometre and everything beyond the
// town squeezed towards it. Directions are true: Rombaksfjorden runs east, Beisfjorden south-east, Skjomen south.
const coast: P2[] = [
  [-16.9, -4.7], [-13.6, -4.4], [-10.6, -4.6], [-8.8, -5], [-8.2, -6.6], [-6.9, -6.5], [-6.4, -4.9], [-4.4, -5.1], [-2.4, -6.6], [-0.6, -8.4], [0.8, -9.5], [1.9, -9.2], [2.15, -7.6], [2.15, -6.1], [2.35, -5.1], // the north shore, to Bjerkvik and back down to Øyjord
  [3.5, -4.9], [5.2, -5.1], [7, -4.3], [8.5, -2.8], [10, -1.8], [11.4, -1.7], [11.5, -0.9], [9.9, -0.8], [8.3, -1.3], [6.8, -2.4], [5.2, -3.1], [3.6, -3.05], [2.2, -2.95], // Rombaksfjorden
  [0.8, -2.8], [-0.9, -2.9], [-2.4, -2.3], [-3.25, -0.9], [-3.35, 0.7], [-2.7, 1.7], [-1.1, 2.15], [0.4, 2.5], [1.5, 3.3], // the town on its peninsula, and the harbour
  [2.9, 4.1], [4.8, 4.8], [6.2, 5.3], [6.2, 5.9], [4.4, 5.75], [2.6, 5.4], [1.1, 4.9], [-0.8, 4.5], [-3, 4.2], [-4.5, 4.6], // Beisfjorden and Ankenes
  [-4.3, 6.3], [-3.2, 8.1], [-2.6, 9.8], [-3.1, 10.5], [-4, 9.5], [-5.2, 7.7], [-6, 5.9], [-7.2, 5.2], [-9, 5.9], [-9.7, 4.8], [-11.4, 4.4], [-12.7, 5.2], [-12.5, 7], [-11.2, 8.5], [-10.1, 9.2], [-11, 9.8], [-11.6, 11.2], // Skjomen, Ballangen, Tysfjorden
  [-10.6, 12.5], [-8.6, 12.9], [-6.5, 13.1], [-6.6, 13.7], [-8, 14], [-9.6, 13.95], // Hellmofjorden, which nearly makes it to Sweden
]
const rim: P2[] = Array.from({ length: 34 }, (_, i) => { const a = 2.18 - (i / 33) * 5.03; return [Math.cos(a) * (R - 0.05), Math.sin(a) * (R - 0.05)] })
/** The whole edge of the land: rounded along the water, then back around the rim. */
export const shore: P2[] = [...new T.SplineCurve(coast.map(([x, z]) => new T.Vector2(x, z))).getPoints(coast.length * 6).map((v): P2 => [v.x, v.y]), ...rim]
const wet = coast.length * 6

/** Distance to the water: positive on land, negative at sea. */
export function inland(x: number, z: number) {
  let best = Infinity, land = false
  for (let i = 0, j = shore.length - 1; i < shore.length; j = i++) {
    const [ax, az] = shore[i], [bx, bz] = shore[j]
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) land = !land
    if (i > wet || i === 0) continue
    const dx = bx - ax, dz = bz - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    best = Math.min(best, (x - ax - k * dx) ** 2 + (z - az - k * dz) ** 2)
  }
  return Math.sqrt(best) * (land ? 1 : -1)
}

const curve = (pts: P3[]) => new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)))
/** The Ofoten Line, from the quay (0) to the tunnel at the border (1). */
export const rail = curve([[-2.15, 0.24, 1.2], [-0.95, 0.24, 1.15], [-0.1, 0.24, 0.35], [0.45, 0.26, -0.8], [1.3, 0.3, -1.75], [2.5, 0.44, -2.05], [3.8, 0.66, -2.1], [5.2, 0.92, -2.15], [6.5, 1.2, -1.5], [7.6, 1.45, -0.5], [8.8, 1.7, 0.2], [10.2, 1.95, 0.45], [11.7, 2.2, 0.35], [13, 2.35, 0.05], [14.4, 2.4, -0.3]])
/** The old road round Rombaksfjorden, with its own bridge at the narrows. */
export const oldRoad = curve([[2.2, 0.24, -2.6], [3.6, 0.24, -2.72], [5.2, 0.24, -2.76], [6.4, 0.26, -2.2], [6.95, 0.36, -2.15], [7.4, 0.5, -2.75], [7.9, 0.36, -3.5], [7.75, 0.28, -4], [7.05, 0.24, -4.65], [5.3, 0.24, -5.45], [3.9, 0.24, -5.3], [2.75, 0.24, -5.35]])
/** From the new bridge to Bjerkvik, and over the hills to Polar Park. */
export const north = curve([[2.75, 0.24, -5.35], [2.6, 0.24, -6.4], [2.6, 0.24, -7.8], [2.5, 0.24, -9.2], [3.2, 0.3, -10.2], [5, 0.5, -10.7], [7, 0.62, -10.9], [8.6, 0.62, -10.9]])
/** Through the town: over the bridge from the south, past the centre, and out along the northern shore. */
export const street = curve([[1.35, 0.3, 4.95], [1.45, 0.4, 4.2], [1.5, 0.24, 3.1], [1.3, 0.24, 2.1], [1.05, 0.24, 1.1], [1.15, 0.24, 0.2], [1.1, 0.24, -0.7], [0.8, 0.28, -1.3], [0.55, 0.24, -1.9], [1.1, 0.24, -2.4], [2.2, 0.24, -2.6]])
/** From Bjerkvik along the north shore, through Bogen, to the airport at Evenes. */
export const shoreRoad = curve([[2.52, 0.24, -9.45], [1.8, 0.24, -9.72], [0.7, 0.24, -10.05], [-0.4, 0.24, -9.3], [-1.4, 0.24, -8.4], [-2.7, 0.24, -7.25], [-4.1, 0.24, -6.35], [-5.4, 0.24, -6.3], [-6.5, 0.24, -7.15], [-7.6, 0.24, -7.25], [-8.7, 0.24, -6.95], [-9.7, 0.24, -6.05], [-10.7, 0.24, -5.75], [-11.2, 0.24, -5.24], [-12.2, 0.24, -5.17], [-13.3, 0.24, -5.12]])
/** From Ankenes behind the houses, over the mouth of Skjomen on a bridge of its own, to Ballangen. */
export const south = curve([[1.35, 0.3, 4.95], [0.95, 0.24, 5.5], [-0.4, 0.24, 5.62], [-1.9, 0.24, 5.5], [-3.2, 0.24, 5.5], [-4.1, 0.28, 5.95], [-5.1, 0.5, 6.25], [-6.2, 0.28, 6.4], [-7.2, 0.24, 6.3], [-8, 0.24, 6.2]])
/** The piste, from high on Fagernesfjellet to the edge of the town. */
export const piste = curve([[3.4, 3.5, 0.5], [2.95, 2.75, 0.3], [2.55, 1.95, 0.6], [2.2, 1.2, 0.4], [1.85, 0.55, 0.65], [1.6, 0.24, 0.6]])
const cuts = [rail, oldRoad, north, piste, shoreRoad, south].map((c, i) => ({ pts: c.getSpacedPoints([110, 70, 60, 30, 120, 70][i]), wide: [0.24, 0.2, 0.2, 0.3, 0.2, 0.2][i] }))
/** How far it is to the nearest line, and how high that line is. */
const line = (x: number, z: number, { pts }: (typeof cuts)[0]) => { let d = Infinity, y = 0; for (const p of pts) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; y = p.y } } return [Math.sqrt(d), y] }
const town = street.getSpacedPoints(60)
/** Distance to the nearest road or railway. */
export const traffic = (x: number, z: number) => Math.min(...cuts.map((c) => line(x, z, c)[0]), ...town.map((p) => Math.hypot(p.x - x, p.z - z)))

/** [x, z, radius, height]. The mountain above the town is the first one. */
export const peaks: [number, number, number, number][] = [
  [3.7, 0.9, 3.1, 4.7], [5.5, 1.5, 2.6, 4.2], [5, 3, 2, 2.6], // Fagernesfjellet
  [8.4, 2.4, 2.2, 4.1], [11.2, 3, 2.6, 3.2], [13.7, 3.4, 2.5, 2.6], [9.6, 6, 3.2, 4.3], [6.8, 8.6, 2.8, 3.9], [12.4, 7.2, 2.6, 3], [15, -0.6, 2.1, 3.7], [13.4, 1.4, 2, 2.4], // Rombakstøtta and the high country towards Sweden
  [4.4, 12.2, 3, 3.2], [8.4, 11.6, 2.8, 3.1], [0.4, 13, 2.6, 2.8], [-3.1, 13.4, 2.2, 2.2], [-1.4, 6.6, 1.9, 1.7],
  [-6.6, 8.4, 2, 2.6], [-6.4, 10.9, 1.9, 2.4], [-9.5, 7.1, 1.7, 1.4],
  [-4.4, -8.7, 2.7, 2.6], [-8.6, -9.8, 2.6, 1.9], [-11.4, -9.9, 1.6, 1.2], [-1.4, -12.6, 2.8, 2.7], [3.6, -13.6, 2.6, 2.8], [8, -13.6, 1.8, 2.2], [13.2, -8.6, 2, 2.6],
  [4.8, -7, 1.7, 1.2], [9.6, -5.6, 2.4, 2.7], [12.6, -4.6, 2.8, 3.2], [9.3, -7.6, 1.7, 1.6],
]
export const lake = { x: 6.5, z: -8.4, r: 1.05, y: 0.5 }
/** Level ground: [x, z, where it stops being flat, where the mountain takes over, height]. */
const flats: [number, number, number, number, number][] = [
  [-1.2, -0.3, 2.6, 3.3, G], [0.9, 0.7, 0.75, 1.5, G], [1.2, 1.75, 0.8, 1.4, G], [6.75, 5.6, 0.4, 0.9, G], [lake.x, lake.z, 1.2, 1.9, lake.y - 0.04], [2.6, -10.1, 0.8, 1.5, G], [10.6, -11, 1.7, 2.6, 0.6], [12.2, -1.4, 0.75, 1.3, G],
  [1.6, 9.1, 1.1, 2.6, 1], [-8.9, 10.8, 0.9, 1.9, 0.5], [-5.6, 13.7, 0.9, 1.6, 0.28], [-12.6, -6.2, 2, 2.9, G], [-8.7, 6.7, 0.5, 1, G],
]
export const height = known((x: number, z: number) => {
  const r = Math.hypot(x, z), d = inland(x, z)
  if (r > R - 0.12 || d < 0) return 0
  let top = 0
  peaks.forEach(([px, pz, pr, h], i) => {
    const dx = x - px, dz = z - pz, a = Math.atan2(dz, dx), k = Math.hypot(dx, dz) / (pr * (1 + 0.13 * Math.sin(a * 3 + i * 2) + 0.09 * Math.sin(a * 7 + i * 5)))
    if (k < 1) top = Math.max(top, h * (1 - k) ** 1.25)
  })
  const low = 0.22 + 0.16 * Math.sin(x * 1.3 + z * 0.7) * Math.sin(z * 1.1 - x * 0.4), rough = top > 0.5 ? 0.16 * (Math.sin(x * 4.1 + z * 2.3) + Math.sin(z * 5.3 - x * 1.9)) : 0
  let y = G + ramp(d, 0.12, 1.25) * ramp(R - r, 0.1, 1.7) * (low + top + rough)
  for (const c of cuts) { const [q, h] = line(x, z, c); if (q < 2.6) y = lerp(Math.max(G, h - 0.05), y, ramp(q, c.wide, h > y ? 0.6 + 0.9 * (h - y) : 0.75)) }
  for (const [fx, fz, a, b, h] of flats) y = lerp(h, y, ramp(Math.hypot(x - fx, z - fz), a, b))
  return Math.max(G, y)
})

export function mountains(kit: Kit, root: T.Object3D) {
  kit.area(root, '#86b45f', shore, { h: G, soft: false })
  const S = 0.34, n = Math.ceil((2 * R) / S), pts: P3[] = [], pos: number[] = [], col: number[] = []
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const x = -R + i * S + (dice(i, j) - 0.5) * 0.12, z = -R + j * S + (dice(j, i) - 0.5) * 0.12, y = height(x, z)
    pts.push([x, y > G + 0.01 ? y : G - 0.06, z])
  }
  const tone = ['#7fae59', '#6f9f52', '#8d9d66', '#93979a', '#7f858d', '#f4f8fb'].map((c) => new T.Color(c))
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * (n + 1) + i, q = [k, k + n + 1, k + 1, k + n + 2].map((m) => pts[m])
    for (const tri of (i + j) % 2 ? [[0, 1, 2], [2, 1, 3]] : [[0, 1, 3], [0, 3, 2]]) {
      const v = tri.map((m) => q[m]), hi = Math.max(v[0][1], v[1][1], v[2][1]), lo = Math.min(v[0][1], v[1][1], v[2][1])
      if (hi < G || v.some((p) => height(p[0], p[2]) === 0)) continue
      const y = (v[0][1] + v[1][1] + v[2][1]) / 3, wild = dice(i * 2 + tri[1], j), steep = hi - lo
      const c = y > 2.35 + wild * 0.7 && steep < 0.95 ? tone[5] : y > 1.75 + wild * 0.4 || steep > 0.55 ? tone[wild > 0.5 ? 3 : 4] : y > 0.95 || steep > 0.34 ? tone[wild > 0.45 ? 2 : 1] : tone[wild > 0.5 ? 0 : 1], s = 0.93 + 0.14 * wild
      for (const p of v) { pos.push(...p); col.push(c.r * s, c.g * s, c.b * s) }
    }
  }
  kit.mesh(root, kit.colored(pos, col), '#ffffff')
}
