import type { Landmark } from '@/engine/world'
import { ypsilon } from './models'

// The white bridge with three ends, over a bit of river.
const landmark: Landmark = (kit, g) => {
  const b = kit.group(g, 0, 0.12, 0); b.scale.setScalar(0.32); b.rotation.y = -0.25; ypsilon(kit, b)
  const w = kit.disk(g, kit.water('#3a7f9f', '#a5d8dd'), 0.5, 0.05, 0, 0, 0, 0.5, 28); w.scale.set(1.15, 1, 0.75); kit.disk(g, '#8ab963', 0.52, 0.09, 0, 0, 0.62, 0.5, 20).scale.set(1, 1, 0.32); kit.disk(g, '#8ab963', 0.52, 0.09, 0, 0, -0.55, 0.5, 20).scale.set(1.05, 1, 0.34)
}
export default landmark
