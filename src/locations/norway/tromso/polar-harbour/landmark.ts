import type { Landmark } from '@/engine/world'
import { ship } from './parts'

// The red customs wharf, and a polar ship poking her nose past it.
const polarHarbour: Landmark = (kit, g) => {
  // The gable looks south, over the harbour basin, as it does in town.
  kit.area(g, '#4f93b0', [[-0.42, 0.02], [0.42, 0.02], [0.44, 0.5], [-0.44, 0.52]], { h: 0.035 })
  kit.box(g, '#8a6a4c', 0.62, 0.06, 0.62, -0.08, 0, -0.16)
  kit.house(g, '#b8322a', -0.08, -0.2, { w: 0.46, d: 0.5, h: 0.36, roof: '#f4f9fc', y: 0.05, floors: 1, chimney: false, pitch: 0.6 })
  const s = kit.group(g, -0.02, 0.06, 0.33)
  s.rotation.y = 0.12
  ship(kit, s, { len: 0.72, tall: 0.72, nest: false, masts: 2, house: '', sails: false })
}
export default polarHarbour
