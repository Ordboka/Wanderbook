import type { Landmark } from '@/engine/world'
import { dice } from '@/engine/ease'

// A red cabin on stilts under a needle of rock.
const lofoten: Landmark = (kit, g) => {
  g.scale.setScalar(0.9)
  const rock = (x: number, z: number, r: number, h: number, seed: number) => {
    const n = 7, at = [[r, 0], [r * 0.6, h * 0.36], [r * 0.24, h * 0.74], [0, h]], pos: number[] = [], col: number[] = []
    const p = (i: number, j: number) => { const a = ((j % n) / n) * Math.PI * 2 + seed, k = i && i < 3 ? 0.75 + 0.5 * dice(i + seed, j % n) : 1; return [x + Math.cos(a) * at[i][0] * k, at[i][1], z + Math.sin(a) * at[i][0] * k] }
    for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) for (const t of [[p(i, j), p(i + 1, j), p(i, j + 1)], [p(i, j + 1), p(i + 1, j), p(i + 1, j + 1)]]) {
      const v = (i === 2 ? 0.86 : i ? 0.46 : 0.36) * (0.85 + 0.3 * dice(j, i + seed))
      for (const q of t) { pos.push(...q); col.push(v * 0.92, v * 0.97, v * 1.04) }
    }
    kit.mesh(g, kit.colored(pos, col), '#ffffff')
  }
  rock(-0.06, -0.2, 0.36, 1.3, 1); rock(0.26, -0.16, 0.24, 0.74, 3); rock(-0.33, -0.12, 0.2, 0.6, 5)
  kit.disk(g, '#4fb9c4', 0.55, 0.03, 0, 0, 0.02)
  for (const x of [-0.16, 0.2]) for (const z of [0.12, 0.4]) kit.box(g, '#6b4a35', 0.045, 0.22, 0.045, x, 0, z)
  kit.box(g, '#8a6a4c', 0.5, 0.04, 0.42, 0.02, 0.19, 0.27)
  kit.house(g, '#c22f26', 0.02, 0.22, { w: 0.38, d: 0.3, h: 0.2, y: 0.22, roof: '#3b3f47', chimney: false })
}
export default lofoten
