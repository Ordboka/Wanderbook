import type { Landmark } from '@/engine/world'
import { church } from './church'

const haugen: Landmark = (kit, g) => {
  g.scale.setScalar(1.25)
  kit.disk(g, '#86b767', 0.62, 0.16, 0, 0, 0, 0.5)
  const c = kit.group(g, 0.04, 0.15, -0.08)
  // Nave east-west, door to the west, as in real life.
  c.scale.setScalar(0.36)
  church(kit, c, false)
  kit.house(g, '#c8553d', -0.24, 0.32, { w: 0.24, d: 0.24, h: 0.17, y: 0.13, turn: 0.35, roof: '#6a4a40' })
  kit.tree(g, 0.36, 0.28, 0.38, 0.13)
}
export default haugen
