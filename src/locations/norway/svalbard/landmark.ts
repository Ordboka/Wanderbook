import type { Landmark } from '@/engine/world'
import { bearSign, polarBear } from './animals'

// The one road sign everybody comes home with a picture of, and the reason for it.
const svalbard: Landmark = (kit, g) => {
  g.rotation.y = 0.12
  const pole = kit.group(g, -0.24, 0, -0.04)
  pole.scale.setScalar(1.15)
  bearSign(kit, pole, false)
  kit.ball(g, '#ffffff', 0.16, -0.25, 0, 0, 0.05)
  const { g: bear } = polarBear(kit, g, 0.2, 0.01, 0.14, { size: 0.82, still: true })
  bear.rotation.y = -0.5
}
export default svalbard
