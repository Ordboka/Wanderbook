import type { Landmark } from '@/engine/world'
import type { P2 } from '@/engine/kit'

/** The harbour front: the tall white tubes of the grain silo that holds the art, and the oak wave of the concert hall beside it. */
const kristiansand: Landmark = (kit, g) => {
  g.rotation.y = 0.15
  const quay: P2[] = [[-0.56, -0.3], [0.56, -0.3], [0.56, 0.24], [-0.56, 0.24]]
  kit.area(g, '#d8d2c6', quay, { soft: false, h: 0.05 })
  // Kunstsilo
  for (let i = 0; i < 5; i++) kit.disk(g, i % 2 ? '#ffffff' : '#f1efe8', 0.052, 0.62, 0.14 + i * 0.09, 0.05, -0.04, 0.052, 14)
  kit.box(g, '#f1efe8', 0.46, 0.62, 0.16, 0.32, 0.05, -0.14); kit.box(g, '#e6e3da', 0.13, 0.82, 0.18, 0.16, 0.05, -0.14)
  kit.box(g, kit.glow('#ffe7b8', '#a9cbd6', 1.4), 0.3, 0.09, 0.18, 0.38, 0.67, -0.12); kit.box(g, '#f1efe8', 0.33, 0.02, 0.2, 0.38, 0.76, -0.12)
  kit.box(g, '#2f343d', 0.1, 0.1, 0.02, 0.32, 0.05, 0.01)
  // Kilden: planks, each a little further out than the last.
  const N = 11, lip = (u: number) => 0.075 * Math.sin(u * 7.2 + 0.4)
  for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, x = -0.54 + u * 0.6, z = lip(u) + 0.05; kit.rod(g, ['#c98f4e', '#dba764', '#b87d40'][i % 3], [x, 0.13, z - 0.03], [x, 0.4, z + 0.06], 0.03) }
  kit.area(g, '#2f343d', [...Array.from({ length: N + 1 }, (_, i): P2 => [-0.55 + (i / N) * 0.62, lip(i / N) + 0.15]), [0.07, -0.26], [-0.55, -0.26]], { soft: false, y: 0.4, h: 0.035 })
  kit.box(g, '#3b414c', 0.6, 0.36, 0.2, -0.24, 0.05, -0.15); kit.box(g, kit.glow('#ffd792', '#8fb4c4'), 0.56, 0.09, 0.02, -0.24, 0.05, -0.04)
}
export default kristiansand
