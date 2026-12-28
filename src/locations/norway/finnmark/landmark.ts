import type { Landmark } from '@/engine/world'
import { reindeer } from '../shared'
import { lavvu } from './shared'

// The high plain in September: a big reindeer on a red hill, a tent, and the sun going down behind them.
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#c9803f', 0.58, 0.06, 0, 0, 0, 0.55, 22)
  kit.ball(g, '#b5523a', 0.44, 0.12, 0.05, 0.02, 0.17, 0.34); kit.ball(g, '#d0a850', 0.26, -0.3, 0.05, 0.16, 0.08, 0.22); kit.ball(g, '#a3994a', 0.2, 0.36, 0.05, 0.28, 0.06, 0.16)
  const sun = kit.disk(g, kit.lit('#ffc24a'), 0.36, 0.035, 0.08, 0.58, -0.32, 0.36, 36); sun.rotation.x = Math.PI / 2
  lavvu(kit, g, -0.34, 0.1, 0.02, 0.78)
  reindeer(kit, g, 0.14, 0.2, 0.08, { coat: '#7a5642', size: 1.05 })
}
export default landmark
