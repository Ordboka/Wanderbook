import type { Landmark } from '@/engine/world'
import { granite, lighthouse, sloop, tile, white } from './models'

/** White houses on a rock, a lighthouse, and a sail going past. */
const arendal: Landmark = (kit, g) => {
  g.rotation.y = 0.15
  kit.ball(g, granite, 0.5, -0.12, 0, -0.08, 0.12, 0.36); kit.ball(g, '#9cc777', 0.4, -0.14, 0.035, -0.14, 0.11, 0.25); kit.ball(g, granite, 0.17, 0.48, 0, 0.02, 0.1, 0.15)
  for (const [x, z, h, t] of [[-0.4, -0.06, 0.24, 0.25], [-0.13, -0.16, 0.32, 0], [0.13, -0.08, 0.25, -0.2]]) kit.house(g, white, x, z, { w: 0.24, d: 0.27, h, y: 0.09, roof: tile, turn: t })
  const l = kit.group(g, 0.48, 0.08, 0.02); lighthouse(kit, l, 0.55, 0.085)
  const s = sloop(kit, g, '#c98a4a', 0.42); s.userData.live = false; s.position.set(0.02, 0.05, 0.42); s.rotation.y = 0.2
}
export default arendal
