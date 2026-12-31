import type { Landmark } from '@/engine/world'
import { crab } from './crab'

/** The red king crab, on a snowy rock. */
const kirkenes: Landmark = (kit, g) => {
  kit.disk(g, '#7b828c', 0.44, 0.13, 0, 0, 0, 0.36, 9)
  kit.disk(g, '#f6fafc', 0.38, 0.05, 0, 0.12, 0, 0.32, 9)
  const beast = kit.group(g, 0, 0.17, 0)
  beast.rotation.y = 0.15
  beast.scale.setScalar(0.4)
  const { claws } = crab(kit, beast, true)
  for (const c of claws) c.rotation.x = -0.9
}
export default kirkenes
