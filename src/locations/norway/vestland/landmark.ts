import * as T from 'three'
import type { Landmark } from '@/engine/world'
import { dice, lerp } from '@/engine/ease'

// A fjord: two walls of rock, blue water that bends in between them and out to us, a waterfall and a small ship.
const landmark: Landmark = (kit, g) => {
  g.scale.setScalar(1.12); g.rotation.y = 0.1
  const mid = (z: number) => 0.09 * Math.sin(z * 5.5 + 0.6), half = (z: number) => lerp(0.05, 0.19, (z + 0.5) / 1), n = 11, m = 6, pos: number[] = [], col: number[] = [], c = new T.Color()
  kit.area(g, '#7d858b', [[-0.62, -0.3], [-0.3, -0.62], [0.35, -0.62], [0.68, -0.25], [0.66, 0.4], [0.3, 0.6], [-0.3, 0.6], [-0.64, 0.35]], { h: 0.09, y: -0.06 }); kit.area(g, '#79b058', [[-0.58, -0.28], [-0.28, -0.57], [0.33, -0.57], [0.63, -0.23], [0.61, 0.37], [0.28, 0.55], [-0.28, 0.55], [-0.59, 0.32]], { h: 0.05, y: -0.01 })
  kit.cut(g, '#2f8fb8', Array.from({ length: 22 }, (_, i): [number, number] => { const z = i < 11 ? -0.5 + i * 0.1 : 0.5 - (i - 11) * 0.1, s = i < 11 ? 1 : -1; return [mid(z) + s * (half(z) + 0.06), -z] }), 0.05, 0, 0.03, 0).rotation.x = -Math.PI / 2
  for (const s of [-1, 1]) {
    const at = (i: number, j: number) => { const z = -0.5 + i / n, k = j / m, edge = Math.min(1, 1.25 * Math.sin(((i + 0.6) / (n + 1.2)) * Math.PI)), tall = (0.95 - 0.5 * (z + 0.5)) * edge * (0.78 + 0.4 * dice(i, s + 5)), x = mid(z) + s * (half(z) + (k < 0.5 ? 0.24 * k : 0.12 + (k - 0.5) * 0.66)), y = k < 0.5 ? tall * Math.sin(k * Math.PI) : tall * (1 - ((k - 0.5) * 2) ** 1.6); return [x, Math.max(0, y), z * 1.0] }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]; for (const t of s < 0 ? [[0, 2, 1], [1, 2, 3]] : [[0, 1, 2], [1, 3, 2]]) { const y = (q[t[0]][1] + q[t[1]][1] + q[t[2]][1]) / 3; c.set(y > 0.62 ? '#f6fafc' : j < 2 && y > 0.14 ? ['#6e757c', '#7f868c'][(i + j) % 2] : ['#6fa554', '#83b862'][(i + j) % 2]); for (const v of t) { pos.push(...q[v]); col.push(c.r, c.g, c.b) } } }
  }
  kit.mesh(g, kit.colored(pos, col), '#ffffff')
  kit.tube(g, kit.lit('#f4fbfd'), [[0.2, 0.42, 0.02], [0.17, 0.3, 0.03], [0.165, 0.15, 0.05], [0.15, 0.05, 0.06]], 0.017)
  const b = kit.group(g, 0.0, 0.06, 0.3); b.rotation.y = 1.25; kit.box(b, '#22262e', 0.2, 0.04, 0.075); kit.box(b, '#ffffff', 0.15, 0.05, 0.06, -0.015, 0.04, 0); kit.box(b, '#c8372d', 0.035, 0.05, 0.03, -0.03, 0.09, 0)
  for (const [x, z, h] of [[-0.27, 0.5, '#c8553d'], [-0.4, 0.46, '#f4efe2'], [0.33, 0.5, '#e6c36a']] as const) kit.house(g, h, x, z, { w: 0.085, d: 0.1, h: 0.075, y: 0.035, roof: '#b5563c', chimney: false, door: false })
}
export default landmark
