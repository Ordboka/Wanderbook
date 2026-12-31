import type { Landmark } from '@/engine/world'
import { barn, guitar, moustache } from './parts'

/** A red barn that is really an amplifier, a guitar, and the moustache they belong to. */
const landmark: Landmark = (kit, g) => {
  const b = kit.group(g, 0, 0, -0.12); barn(kit, b, 0, 0, 0.98, 0.52)
  kit.box(g, '#1d1a20', 0.7, 0.42, 0.04, -0.06, 0.02, 0.17)
  for (const x of [-0.22, 0.1]) { kit.disk(g, '#c9ccd2', 0.148, 0.03, x, 0.29, 0.18, 0.148, 24).rotation.x = Math.PI / 2; kit.disk(g, '#4a4650', 0.125, 0.035, x, 0.29, 0.18, 0.125, 24).rotation.x = Math.PI / 2; kit.ball(g, '#e2b04a', 0.045, x, 0.29, 0.215, 0.045, 0.03) }
  moustache(kit, g, 0.4, -0.06, 0.13, 0.27, '#6b4226', 0.3)
  const axe = guitar(kit, g); axe.scale.setScalar(0.86); axe.position.set(0.5, 0.42, 0.24); axe.rotation.set(-0.16, 0, 1.36)
}
export default landmark
