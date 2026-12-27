import type { Landmark } from '@/engine/world'
import { cathedral } from './church'

// The Northern Lights Cathedral in Alta, and a rock with red figures beside it.
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#8f9e5e', 0.56, 0.05)
  const c = cathedral(kit, g, 34)
  c.scale.setScalar(0.6); c.position.set(-0.12, 0.05, -0.14)
  const rock = kit.ball(g, '#8d9095', 0.3, 0.24, 0.06, 0.37, 0.15, 0.2)
  rock.rotation.y = 0.2
  // A reindeer, painted on the stone.
  const deer = kit.group(g, 0.24, 0.185, 0.45), red = '#b5341f'
  deer.rotation.x = -0.9; deer.scale.setScalar(0.9)
  kit.box(deer, red, 0.17, 0.06, 0.03)
  for (const x of [-0.07, 0.06]) kit.box(deer, red, 0.022, 0.09, 0.03, x, -0.07, 0)
  kit.rod(deer, red, [0.08, 0.04, 0], [0.13, 0.11, 0], 0.014)
  for (const x of [0.05, 0.12]) kit.rod(deer, red, [0.12, 0.1, 0], [x + 0.03, 0.18, 0], 0.008)
}
export default landmark
