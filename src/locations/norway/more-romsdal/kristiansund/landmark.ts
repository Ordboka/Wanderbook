import type { Landmark } from '@/engine/world'
import { ferry } from './models'

/** The harbour ferry between bright houses on their rocks. */
const kristiansund: Landmark = (kit, g) => {
  g.rotation.y = 0.15
  kit.disk(g, '#3f8fb5', 0.56, 0.04, 0, 0, 0)
  for (const [x, z, r] of [[-0.3, -0.24, 0.2], [0.27, -0.25, 0.22], [0.42, 0.12, 0.12]]) kit.ball(g, '#8f8c85', r, x, 0.02, z, 0.1)
  for (const [c, x, z, h, t] of [['#c8402f', -0.38, -0.2, 0.3, 0.3], ['#e8b23a', -0.18, -0.3, 0.36, 0.1], ['#3f86a8', 0.14, -0.3, 0.38, -0.1], ['#f4f1ea', 0.35, -0.23, 0.3, -0.3]] as [string, number, number, number, number][]) kit.house(g, c, x, z, { w: 0.19, d: 0.22, h, y: 0.07, turn: t, roof: '#8f4a38' })
  const boat = ferry(kit, g); boat.userData.live = false; boat.position.set(-0.02, 0.05, 0.2); boat.rotation.y = 0.2; boat.scale.setScalar(0.7)
}
export default kristiansund
