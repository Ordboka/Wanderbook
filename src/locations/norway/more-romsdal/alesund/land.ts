// What stands behind the town: the long island of Sula across the strait, and the first peaks of the Sunnmøre Alps beyond it.
// One function says how high the ground is, everywhere.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'
import { dice, lerp, ramp } from '@/engine/ease'

export const R = 16
/** Sula's north shore, which faces the town. */
const front = (x: number) => -5.1 + 0.35 * Math.sin(x * 0.55 + 1) + 0.16 * Math.sin(x * 1.7)
/** The fjord behind Sula, seen from above: its middle and half its width. */
const sound = (x: number) => -10.4 + 0.35 * Math.sin(x * 0.5)
const HALF = 0.55
/** Round old mountains on Sula, sharp young ones behind. */
const sula: [x: number, z: number, r: number, h: number][] = [[-6.4, -7.7, 2.6, 1.5], [-3.4, -8, 2.8, 2], [-0.3, -7.9, 2.7, 2.3], [2.9, -8.1, 2.7, 1.9], [5.8, -7.8, 2.5, 1.4]]
const alps: [x: number, z: number, r: number, h: number][] = [[-8.6, -13.1, 2.2, 2.9], [-6, -12.9, 1.9, 3.4], [-3.7, -13.6, 2.2, 4.1], [-1.3, -13, 1.9, 3.5], [0.9, -13.7, 2.1, 4.5], [3.3, -13, 1.9, 3.7], [5.6, -13.2, 2, 3.9], [7.9, -12.6, 1.9, 3], [9.9, -11.9, 1.7, 2.1]]
/** The flat ground at Langevåg, right across from the town. */
export const VILLAGE = { x: 1.6, z: -5.9, y: 0.24 }

export function height(x: number, z: number) {
  const edge = R - 0.35 - Math.hypot(x, z); if (edge <= 0 || z > -4) return -0.35
  const far = z < sound(x), shore = far ? sound(x) - HALF - z : Math.min(front(x) - 1.9 * (Math.abs(x + 0.4) / 9.6) ** 4 - z, z - sound(x) - HALF - 1.9 * (Math.abs(x + 0.4) / 9.6) ** 4, (9.6 - Math.abs(x + 0.4)) * 0.8)
  if (shore <= 0) return -0.35
  let up = 0
  for (const [a, b, c, h] of far ? alps : sula) up = Math.max(up, h * Math.max(0, 1 - (Math.hypot(x - a, z - b) / c) ** (far ? 1 : 1.7)) ** (far ? 1.1 : 1))
  const rough = (far ? 0.24 : 0.12) * (Math.sin(-x * 2.3 + z * 1.1) * Math.sin(z * 2.9 + x) + 0.6 * Math.sin(-x * 5.1 + z * 4.3))
  const y = 0.1 + ramp(shore, 0, far ? 1.4 : 2) * (far ? 0.5 : 0.35) + ramp(shore, 0.1, 1.5) * (up + rough) * ramp(edge, 0, 1.3)
  return lerp(y, VILLAGE.y, 1 - ramp(Math.hypot((x - VILLAGE.x) / 4.6, z - VILLAGE.z), 0.62, 1.05))
}

export function mountains(kit: Kit, root: T.Object3D) {
  const pos: number[] = [], col: number[] = [], S = 0.3, nx = Math.ceil(26 / S), nz = Math.ceil(11.6 / S)
  const at = (i: number, j: number) => { const x = -13 + i * S + (dice(i, j) - 0.5) * 0.11, z = -16 + j * S + (dice(j, i) - 0.5) * 0.11; return [x, height(x, z), z] as const }
  const tone = ['#86ba62', '#74a858', '#8b9a72', '#8d9290', '#7b828a', '#f5f9fb'].map((c) => (kit.paint(c) as T.MeshStandardMaterial).color)
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]
    for (const tri of [[0, 2, 1], [1, 2, 3]]) {
      const [a, b, c] = tri.map((k) => q[k]), top = Math.max(a[1], b[1], c[1])
      if (top < 0) continue
      const y = (a[1] + b[1] + c[1]) / 3, steep = top - Math.min(a[1], b[1], c[1]), wild = dice(i * 2 + tri[1], j), far = a[2] < sound(a[0])
      const t = far && y > 2.7 + wild * 0.5 ? tone[5] : steep > (far ? 0.4 : 0.55) ? tone[wild > 0.5 ? 3 : 4] : y > 1.7 ? tone[wild > 0.4 ? 3 : 2] : tone[wild > 0.5 ? 0 : 1], k = 0.93 + 0.14 * wild
      for (const v of [a, b, c]) { pos.push(...v); col.push(t.r * k, t.g * k, t.b * k) }
    }
  }
  kit.mesh(root, kit.colored(pos, col), '#ffffff')
}
