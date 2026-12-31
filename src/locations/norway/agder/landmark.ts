import type { Landmark } from '@/engine/world'
import { WHITE, snekke } from './parts'

/** A red and white lighthouse on a bare pink rock, the keeper's white house, and somebody going past in a small wooden boat. */
const agder: Landmark = (kit, g) => {
  g.rotation.y = 0.15
  const rock = kit.group(g, 0.02, 0, -0.12); rock.scale.set(1, 1, 0.68)
  kit.lathe(rock, '#cdb7a6', [[0.46, 0], [0.44, 0.05], [0.32, 0.1], [0, 0.12]], 0, 0, 0, 11)
  kit.lathe(g, WHITE, [[0.13, 0], [0.085, 0.62], [0, 0.62]], -0.16, 0.09, -0.12, 14)
  kit.disk(g, '#d2322c', 0.119, 0.15, -0.16, 0.28, -0.12, 0.108, 14)
  kit.disk(g, '#d2322c', 0.125, 0.03, -0.16, 0.7, -0.12, 0.125, 14)
  kit.disk(g, kit.glow('#ffd98a', '#fff1c9', 1.8), 0.066, 0.1, -0.16, 0.73, -0.12, 0.066, 10)
  kit.cone(g, '#d2322c', 0.1, 0.12, -0.16, 0.83, -0.12, 12)
  kit.halo(g, '#ffd98a', 0.8, -0.16, 0.78, -0.12)
  kit.house(g, WHITE, 0.17, -0.14, { w: 0.26, d: 0.28, h: 0.19, y: 0.08, roof: '#b5452f', pitch: 0.65, turn: 0.4, chimney: false })
  const boat = snekke(kit, g, '#b9783c', '#3b7ea1', { len: 0.52, hat: '#23356b' })
  boat.g.position.set(0.12, 0.03, 0.34); boat.g.rotation.y = -0.12
}
export default agder
