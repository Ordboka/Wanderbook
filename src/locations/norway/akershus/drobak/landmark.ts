import type { Landmark } from '@/engine/world'
import { doll } from '../parts'
import { fir, yule } from './models'

/** The Christmas house in full summer, the tree beside it, and a nisse at the door. */
const landmark: Landmark = (kit, g) => {
  const house = kit.live(g, -0.12, 0, 0.05), tree = kit.live(g, 0.52, 0, 0.1), man = doll(kit, g, '#c8372d', { cap: '#c8372d', beard: '#f7f3ea', trousers: '#6a6470' })
  house.scale.setScalar(0.85); yule(kit, house); tree.scale.setScalar(0.85); fir(kit, tree)
  man.position.set(0.12, 0, 0.5); man.scale.setScalar(0.55); man.rotation.y = 0.2
  kit.halo(tree, '#ffd58a', 0.9, 0, 0.5, 0.2, { strength: 0.4 })
}
export default landmark
