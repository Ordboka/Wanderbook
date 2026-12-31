import type { Landmark } from '@/engine/world'
import { fjordhorse } from './models'

/** A fjord horse on a green shelf, under a glacier that comes down between two mountains. */
const nordfjord: Landmark = (kit, g) => {
  kit.disk(g, '#7b828a', 0.62, 0.34, 0, -0.2, 0, 0.56, 9); kit.disk(g, '#84b661', 0.56, 0.05, 0, 0.14, 0, 0.54, 9)
  for (const [x, h, r] of [[-0.3, 0.72, 0.3], [0.33, 0.62, 0.27]]) { kit.cone(g, '#7b828a', r, h, x, 0.15, -0.25, 6); kit.cone(g, '#f5f9fb', r * 0.42, h * 0.4, x, 0.16 + h * 0.6, -0.25, 6) }
  for (let i = 0; i < 5; i++) kit.box(g, ['#f5fafc', '#cfe8f4', '#a9d6ea'][i % 3], 0.2 - i * 0.008, 0.1, 0.12, 0.02, 0.44 - i * 0.075, -0.3 + i * 0.055).rotation.y = i
  kit.disk(g, kit.water('#2fa79a', '#9be0d2'), 0.17, 0.02, 0.06, 0.185, 0.04)
  const h = fjordhorse(kit, g); h.scale.setScalar(1.05); h.position.set(-0.05, 0.18, 0.24)
}
export default nordfjord
