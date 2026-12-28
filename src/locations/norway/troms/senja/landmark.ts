import type { Landmark } from '@/engine/world'
import { sail } from './models'

// Segla: a mountain like a sail, standing in the sea, and one house that got the best view.
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#2f86ad', 0.62, 0.05, 0, 0, 0, 0.6, 28)
  kit.disk(g, '#7fae5a', 0.42, 0.06, -0.12, 0, 0, 0.36, 9)
  const rock = kit.group(g, 0.26, 0.05, -0.04); sail(kit, rock); rock.scale.set(0.36, 0.42, 0.42)
  for (const [x, z, c, t] of [[-0.3, 0.26, '#b8432f', 0.4], [-0.12, 0.31, '#f4efe2', -0.2], [-0.45, 0.13, '#e3bd62', 0.9]] as const) kit.house(g, c, x, z, { w: 0.12, d: 0.15, h: 0.11, y: 0.05, turn: t, chimney: false })
  const boat = kit.boat(g, 0.36, 0.34, { len: 0.24, y: 0.055, color: '#c8372d' }); boat.rotation.y = 0.5
}
export default landmark
