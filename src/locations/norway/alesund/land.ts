// The mountains and the fjord that splits them. One function says how high the ground is, everywhere.
// All of it in the mountains' own units: they stand in a group that is moved and enlarged (see `range`).
import type { Kit } from '@/engine/kit'
import { dice, lerp, part, ramp } from '@/engine/ease'
import type * as T from 'three'

export const R = 16
/** Where the group with the mountains stands, and how much bigger it is. */
export const range = { x: -0.4, z: -1.7, size: 1.25 }
/** The middle of the fjord, and half its width, at depth z. It opens like a V towards the town. */
export const mid = (z: number) => 0.2 + 0.9 * ramp(z, -7.5, -10.5)
export const half = (z: number) => (z > -7.4 ? lerp(0.5, 3.5, part(z, -7.4, -2)) : 0.5 * part(z, -10.3, -9.6))
/** The shore that faces the town. */
const front = (x: number) => -1.6 + 1.5 * ramp(x, -5, -6.6) - 0.7 * ramp(x, 6, 9)
const peaks: [x: number, z: number, r: number, h: number][] = [
  [5.7, -5.4, 2.6, 2.5], [3.5, -7.6, 2, 2.6], [8, -5.4, 2.2, 1.8], [5.4, -9, 2.2, 1.8], [2.6, -10.4, 1.5, 0.9], [11, -5, 2, 1.4],
  [-3.4, -5.7, 2.2, 2.4], [-1.7, -8.4, 1.9, 2.7], [-4.6, -8.8, 2.4, 2.2], [-10, -4.4, 1.8, 1.2], [-4.9, -4.1, 1.6, 0.9],
]
export const farm = { x: 4.15, z: -3.1, y: 1.75 }
export function height(x: number, z: number) {
  const f = Math.abs(x - mid(z)) - half(z), s = front(x) - z, r = (R - 0.35 - Math.hypot(x * range.size + range.x, z * range.size + range.z)) / range.size
  if (f <= 0 || s <= 0 || r <= 0) return -0.35
  const wall = ramp(f, -0.05, 0.95), rise = wall * ramp(s, -0.2, 2.6) * ramp(r, 0, 1.6)
  let up = 0
  for (const [a, b, c, h] of peaks) up = Math.max(up, h * Math.max(0, 1 - Math.hypot(x - a, z - b) / c) ** 1.15)
  const rough = 0.22 * (Math.sin(-x * 2.3 + z * 1.1) * Math.sin(z * 2.9 + x) + 0.6 * Math.sin(-x * 5.1 + z * 4.3))
  let y = 0.1 + rise * (2.2 + up + rough)
  // A shelf for the farm, and a smooth slope for the road with the bends.
  y = lerp(y, farm.y, 1 - ramp(Math.hypot((x - farm.x) / 1.25, z - farm.z), 0.5, 0.95))
  return lerp(y, 0.14 + 3 * part(z, -0.7, -5) ** 1.1, 1 - ramp(Math.abs(x + 7.4), 1.45, 2.3))
}

export function mountains(kit: Kit, root: T.Object3D) {
  const pos: number[] = [], col: number[] = [], S = 0.26, nx = Math.ceil(26.2 / S), nz = Math.ceil(13.2 / S)
  const at = (i: number, j: number) => {
    const x = -12.7 + i * S + (dice(i, j) - 0.5) * 0.1, z = -12.6 + j * S + (dice(j, i) - 0.5) * 0.1
    return [x, height(x, z), z] as const
  }
  const tone = ['#79ad5c', '#6a9d55', '#8b9a72', '#8d9290', '#7b828a', '#f5f9fb'].map((c) => kit.paint(c) as T.MeshStandardMaterial).map((m) => m.color)
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]
      for (const tri of [[0, 2, 1], [1, 2, 3]]) {
        const [a, b, c] = tri.map((k) => q[k]), top = Math.max(a[1], b[1], c[1])
        if (top < 0) continue
        const y = (a[1] + b[1] + c[1]) / 3, steep = top - Math.min(a[1], b[1], c[1]), wild = dice(i * 2 + tri[1], j)
        const t = y > 3.5 + wild * 0.5 ? tone[5] : steep > 0.42 ? tone[wild > 0.5 ? 3 : 4] : y > 2.6 ? tone[wild > 0.4 ? 3 : 2] : tone[wild > 0.5 ? 0 : 1], k = 0.93 + 0.14 * wild
        for (const v of [a, b, c]) { pos.push(...v); col.push(t.r * k, t.g * k, t.b * k) }
      }
    }
  kit.mesh(root, kit.colored(pos, col), '#ffffff')
}
