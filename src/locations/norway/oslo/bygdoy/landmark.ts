import type { Landmark } from '@/engine/world'
import { vikingShip } from './ship'

// The Oseberg ship on its green peninsula. The curls do the talking.
const bygdoy: Landmark = (kit, g) => {
  const ship = kit.group(g, 0, 0.03, 0)
  ship.rotation.y = -0.25
  vikingShip(kit, ship, 1.25, { thick: 1.6, curl: 1.45 })
  kit.rod(ship, '#6b4a35', [0, 0.1, 0], [0, 1.0, 0], 0.024)
  for (let i = 0; i < 5; i++) kit.box(ship, i % 2 ? '#fff6e4' : '#c5392c', 0.125, 0.46, 0.03, -0.25 + i * 0.125, 0.46, 0.03)
  kit.rod(ship, '#6b4a35', [-0.35, 0.94, 0.02], [0.35, 0.94, 0.02], 0.02)
}
export default bygdoy
