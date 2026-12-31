import type { Landmark } from '@/engine/world'
import { dancer, hat, hatGirl } from './models'

// A man from Hallingdal kicks a hat off a stick, as they do.
const landmark: Landmark = (kit, p) => {
  // On a stand, because the hills there are steeper than a dance floor should be.
  const g = kit.group(p, 0, 0.3, 0); g.rotation.y = -0.35; kit.disk(g, '#8d8678', 0.6, 0.7, 0, -0.7, 0, 0.6, 28)
  kit.disk(g, '#c8553d', 0.62, 0.05, 0, 0, 0, 0.62, 28); kit.disk(g, '#d9a765', 0.56, 0.05, 0, 0.01, 0, 0.56, 28)
  for (const s of [-0.3, -0.1, 0.1, 0.3]) kit.box(g, '#b98a4c', 0.012, 0.004, 1, s, 0.06, 0)
  const man = dancer(kit, g); man.g.position.set(-0.16, 0.06, 0.1); man.g.rotation.y = 1.1; man.g.scale.setScalar(1.05); man.pose({ lean: 0.95, kick: 1, up: 0.3, arms: 0.9 })
  const girl = hatGirl(kit, g); girl.g.position.set(0.36, 0.06, -0.2); girl.g.rotation.y = -0.9; girl.g.scale.setScalar(0.85); kit.rod(girl.stick, '#8a5f3a', [0, -0.1, 0], [0.02, 0.62, 0.1], 0.013)
  const top = hat(kit, g); top.position.set(0.12, 1.52, 0.14); top.rotation.set(0.3, 0, -0.55); top.scale.setScalar(1.25)
}
export default landmark
