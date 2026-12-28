import type { Landmark } from '@/engine/world'
import { muskox } from './parts'

// Snøhetta with its hood of snow, and the neighbour everybody comes to see, a good deal larger than life.
const dovrefjell: Landmark = (kit, g) => {
  kit.disk(g, '#b3a558', 0.46, 0.05, 0, 0, 0, 0.43)
  for (const [x, z, r] of [[-0.3, 0.12, 0.09], [0.33, -0.05, 0.08], [-0.05, 0.34, 0.07]]) kit.disk(g, '#b8603a', r, 0.012, x, 0.05, z, r * 0.8, 9)
  for (const [x, z, r, h] of [[-0.09, -0.16, 0.27, 0.62], [0.12, -0.14, 0.25, 0.54]]) { kit.cone(g, '#767a83', r, h, x, 0.04, z, 7); kit.cone(g, '#f6fafc', r * 0.57, h * 0.57, x, 0.05 + h * 0.44, z, 7) }
  const ox = kit.group(g, 0.02, 0.05, 0.2)
  ox.rotation.y = -0.6
  muskox(kit, ox, 0, 0, 0.52)
}
export default dovrefjell
