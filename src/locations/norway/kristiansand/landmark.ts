import type { Landmark } from '@/engine/world'

// A white and red lighthouse on its rock, with the keeper's white house.
const kristiansand: Landmark = (kit, g) => {
  g.rotation.y = 0.2
  const rock = kit.group(g); rock.scale.set(1, 1, 0.72)
  kit.lathe(rock, '#cdb7a6', [[0.42, 0], [0.4, 0.05], [0.3, 0.1], [0, 0.12]], 0, 0, 0, 11)
  kit.lathe(g, '#fffdf6', [[0.13, 0], [0.085, 0.62], [0, 0.62]], -0.16, 0.09, 0, 14)
  kit.disk(g, '#d2322c', 0.119, 0.15, -0.16, 0.28, 0, 0.108, 14)
  kit.disk(g, '#d2322c', 0.125, 0.03, -0.16, 0.7, 0, 0.125, 14)
  kit.disk(g, kit.glow('#ffd98a', '#fff1c9', 1.8), 0.066, 0.1, -0.16, 0.73, 0, 0.066, 10)
  kit.cone(g, '#d2322c', 0.1, 0.12, -0.16, 0.83, 0, 12)
  kit.halo(g, '#ffd98a', 0.8, -0.16, 0.78, 0)
  kit.house(g, '#fffdf6', 0.16, 0.02, { w: 0.26, d: 0.3, h: 0.19, y: 0.08, roof: '#b5452f', pitch: 0.65, turn: 0.5, chimney: false })
}
export default kristiansand
