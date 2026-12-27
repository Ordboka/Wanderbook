import type { Landmark } from '@/engine/world'
import { tongue } from './parts'

const hardanger: Landmark = (kit, g) => {
  g.scale.setScalar(0.85)
  kit.disk(g, '#8fbf6c', 0.5, 0.06)
  // A cliff with its tongue out, and somebody on the tip of it.
  kit.cut(g, '#7d7f86', [[-0.48, 0], [-0.02, 0], [-0.1, 0.3], [-0.06, 0.62], [-0.44, 0.66]], 0.42, 0, 0.04, -0.12)
  kit.cut(g, '#f6fafc', [[-0.45, 0], [-0.07, -0.03], [-0.14, 0.05], [-0.4, 0.07]], 0.43, 0, 0.7, -0.12)
  const slab = tongue(kit, g, 0.3)
  slab.position.set(-0.16, 0.66, -0.1)
  kit.box(g, '#2d3a55', 0.05, 0.09, 0.05, 0.33, 0.67, -0.1)
  kit.lathe(g, '#e0402f', [[0, 0], [0.05, 0], [0.035, 0.11], [0, 0.12]], 0.33, 0.75, -0.1, 8)
  kit.ball(g, '#f0c09a', 0.042, 0.33, 0.9, -0.1)
  for (const s of [-1, 1]) kit.rod(g, '#e0402f', [0.33 + s * 0.03, 0.84, -0.1], [0.33 + s * 0.11, 0.95, -0.1], 0.014)
  // An apple tree in May.
  kit.rod(g, '#6d4c39', [0.24, 0.05, 0.2], [0.24, 0.24, 0.2], 0.03)
  for (const [x, y, z, r, c] of [[0.24, 0.34, 0.2, 0.15, '#fbd3de'], [0.36, 0.28, 0.23, 0.1, '#fff3f5'], [0.13, 0.29, 0.24, 0.1, '#f6b9cb'], [0.27, 0.43, 0.22, 0.09, '#fff3f5']] as const) kit.ball(g, c, r, x, y, z, r * 0.85)
}
export default hardanger
