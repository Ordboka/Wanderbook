import type { Landmark } from '@/engine/world'
import { borgund } from './church'

// A black stave church on a green knoll. The country map is all peaks here, so the knoll lifts it clear of them.
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#7d8a80', 0.5, 0.45, 0, -0.1, 0, 0.45, 9)
  kit.disk(g, '#8fc068', 0.46, 0.06, 0, 0.33, 0, 0.42, 14)
  const c = kit.group(g, 0, 0.38, 0.06)
  c.scale.setScalar(0.29)
  c.rotation.y = 0.65
  borgund(kit, c, { wall: '#5a3a29', roof: '#2f211c', ridge: '#8f6040' })
}
export default landmark
