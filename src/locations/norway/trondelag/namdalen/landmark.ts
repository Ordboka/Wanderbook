import type { Landmark } from '@/engine/world'
import { guitar } from '../parts'
import { salmon } from './parts'

/** A salmon on its way up the Namsen, dressed for the evening in Namsos. */
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#3a86a8', 0.5, 0.05, 0, 0, 0, 0.5, 30); kit.ring(g, '#d8eff6', 0.3, 0.02, -0.12, 0.055, 0).rotation.x = Math.PI / 2; kit.ring(g, '#a5dbe4', 0.4, 0.012, -0.08, 0.052, 0).rotation.x = Math.PI / 2
  for (let i = 0; i < 9; i++) { const a = i * 0.7; kit.ball(g, '#ffffff', 0.045 + 0.02 * (i % 3), -0.14 + 0.17 * Math.cos(a), 0.06 + 0.03 * (i % 2), 0.13 * Math.sin(a)) }
  const fish = salmon(kit, g, { spots: 8 }); fish.scale.setScalar(1.15); fish.position.set(0.02, 0.52, 0); fish.rotation.z = 0.95; fish.tail.rotation.y = 0.35
  for (const s of [-1, 1]) kit.ball(fish, '#16151b', 0.04, 0.372, 0.036, s * 0.062, 0.034, 0.018); kit.box(fish, '#16151b', 0.014, 0.014, 0.14, 0.4, 0.045, 0)
  const axe = guitar(kit, g); axe.scale.setScalar(0.62); axe.position.set(-0.02, 0.42, 0.17); axe.rotation.set(0, 0, 0.35)
  kit.spruce(g, -0.36, -0.24, 0.55, 0.03); kit.spruce(g, 0.34, -0.28, 0.42, 0.03); for (const [x, z, r] of [[0.38, 0.12, 0.09], [0.3, 0.27, 0.06], [-0.4, 0.2, 0.07]]) kit.ball(g, '#8f9498', r, x, 0.05, z, r * 0.7)
}
export default landmark
