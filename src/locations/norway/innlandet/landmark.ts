import type { Landmark } from '@/engine/world'
import { elk } from './models'

// An elk, up to its knees in forest. There is no sea on this side of the country, but there is no lack of these.
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#8f7a4c', 0.56, 0.07, 0, -0.02, 0, 0.53, 14); kit.disk(g, '#a9ad52', 0.53, 0.04, 0, 0.05, 0, 0.5, 14)
  kit.area(g, '#4f9fc4', [[-0.36, 0.3], [-0.05, 0.22], [0.2, 0.3], [0.05, 0.43], [-0.22, 0.44]], { y: 0.09, h: 0.012 })
  const e = elk(kit, g, { size: 0.86, antler: '#ecd6ae' }); e.g.position.set(-0.02, 0.08, 0.02); e.g.rotation.y = -0.62; e.head.rotation.z = 0.06
  for (const [x, z, h] of [[-0.36, -0.2, 0.78], [0.33, -0.26, 0.86], [-0.02, -0.38, 0.95], [-0.45, 0.1, 0.45], [0.45, 0.02, 0.5]]) kit.spruce(g, x, z, h, 0.07, { color: '#2c5f45' })
}
export default landmark
