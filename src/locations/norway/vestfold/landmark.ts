import type { Landmark } from '@/engine/world'
import { lantern, whale } from './parts'

// The tipping lantern at the World's End on its rock, and a whale going down behind it.
const vestfold: Landmark = (kit, g) => {
  g.scale.setScalar(0.56)
  const rock = kit.group(g); rock.scale.set(1.25, 1, 0.9)
  kit.lathe(rock, '#c9ab98', [[0.7, 0], [0.66, 0.08], [0.5, 0.15], [0, 0.18]], 0, 0, 0, 11)
  const light = kit.group(g, -0.2, 0.12, 0.05)
  light.rotation.y = -0.25
  const { arm, basket } = lantern(kit, light)
  arm.rotation.z = 0.5
  basket.rotation.z = -0.5
  kit.ball(basket, kit.glow('#ff9a3c', '#e8762e', 2), 0.1, 0, -0.17, 0)
  kit.halo(basket, '#ff9a3c', 1.5, 0, -0.15, 0)
  const w = whale(kit, g, '#3f6f8f', 1.25)
  w.position.set(0.2, 0.02, 0.85); w.rotation.set(0, 0.4, -0.55)
  w.tail.rotation.z = -0.5
}
export default vestfold
