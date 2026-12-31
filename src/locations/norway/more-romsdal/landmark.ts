import * as T from 'three'
import type { Landmark } from '@/engine/world'
import { dice } from '@/engine/ease'

// A steep peak with snow on it, and the Atlantic Road jumping over the sea in front.
const landmark: Landmark = (kit, g) => {
  g.rotation.y = 0.15; g.scale.setScalar(1.2)
  kit.disk(g, '#8fc068', 0.64, 0.12, 0, -0.05, 0, 0.6, 11)
  kit.area(g, '#3f9fc4', [[-0.6, 0.16], [-0.3, 0.12], [0.1, 0.1], [0.6, 0.14], [0.52, 0.34], [0.3, 0.52], [0, 0.58], [-0.3, 0.52], [-0.52, 0.34]], { h: 0.02, y: 0.065 })
  const peak = (x: number, z: number, r: number, h: number, seed: number) => {
    const n = 7, at = [[r, 0], [r * 0.62, h * 0.4], [r * 0.24, h * 0.76], [0, h]], pos: number[] = [], col: number[] = [], c = new T.Color()
    const p = (i: number, j: number) => { const a = ((j % n) / n) * Math.PI * 2 + seed, k = i && i < 3 ? 0.78 + 0.44 * dice(i + seed, j % n) : 1; return [x + Math.cos(a) * at[i][0] * k, at[i][1], z + Math.sin(a) * at[i][0] * k] }
    for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) for (const t of [[p(i, j), p(i + 1, j), p(i, j + 1)], [p(i, j + 1), p(i + 1, j), p(i + 1, j + 1)]]) {
      c.set([dice(j, seed) > 0.4 ? '#7fae5c' : '#74806f', dice(j, seed + 9) > 0.5 ? '#7d858c' : '#69717a', '#f6f9fb'][i]); for (const q of t) { pos.push(...q); col.push(c.r, c.g, c.b) }
    }
    kit.mesh(g, kit.colored(pos, col), '#ffffff')
  }
  peak(-0.12, -0.24, 0.36, 1.12, 1); peak(0.24, -0.2, 0.26, 0.7, 3)
  for (const x of [-0.44, 0.42]) kit.disk(g, '#8fc068', 0.17, 0.09, x, 0, 0.27, 0.15, 8)
  const deck = Array.from({ length: 15 }, (_, i) => { const k = i / 14; return new T.Vector3(-0.52 + 1.04 * k, 0.1 + 0.3 * Math.exp(-(((k - 0.5) / 0.17) ** 2)), 0.28 + 0.07 * Math.sin(k * Math.PI * 2)) })
  for (let i = 0; i < 14; i++) { const a = deck[i], b = deck[i + 1], d = b.clone().sub(a), s = kit.group(g, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); s.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y / d.length()), 'YXZ'); kit.box(s, '#f4f1ea', d.length() + 0.03, 0.05, 0.17); kit.box(s, '#4c4f58', d.length() + 0.03, 0.02, 0.13, 0, 0.04, 0) }
  for (const i of [5, 9]) kit.box(g, '#e6e4dc', 0.05, deck[i].y, 0.1, deck[i].x, 0, deck[i].z)
  const car = kit.group(g, deck[7].x, deck[7].y + 0.05, deck[7].z); kit.box(car, '#e2453a', 0.15, 0.05, 0.09, 0, 0.01, 0); kit.box(car, '#ffffff', 0.08, 0.04, 0.08, -0.01, 0.06, 0)
}
export default landmark
