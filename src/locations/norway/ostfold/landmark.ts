import type { Landmark } from '@/engine/world'

/** The clock tower of Fredriksten on its wall, with the ship from the rock carvings on the slab below. */
const ostfold: Landmark = (kit, g) => {
  const stone = '#b7b0a5', red = '#b32a1e'
  kit.area(g, '#7fb05c', [[-0.5, -0.32], [-0.1, -0.5], [0.4, -0.36], [0.5, 0], [0.4, 0.34], [-0.1, 0.4], [-0.5, 0.26]], { y: -0.1, h: 0.16 })
  // A star of stone, as if the hill had points.
  kit.area(g, '#938c83', [[-0.38, -0.2], [-0.2, -0.24], [0, -0.4], [0.16, -0.24], [0.4, -0.26], [0.32, -0.04], [0.42, 0.16], [0.14, 0.12], [-0.02, 0.24], [-0.16, 0.1], [-0.4, 0.12], [-0.3, -0.04]], { soft: false, y: 0.04, h: 0.2 })
  kit.area(g, stone, [[-0.3, -0.16], [-0.16, -0.19], [0, -0.32], [0.13, -0.19], [0.32, -0.21], [0.26, -0.04], [0.33, 0.11], [0.11, 0.07], [-0.02, 0.17], [-0.13, 0.05], [-0.31, 0.08], [-0.24, -0.04]], { soft: false, y: 0.2, h: 0.12 })
  kit.house(g, '#f0c763', -0.12, -0.05, { w: 0.18, d: 0.3, h: 0.16, y: 0.31, turn: Math.PI / 2, roof: '#c4573d', pitch: 0.7, chimney: false, door: false })
  kit.box(g, '#fffdf6', 0.17, 0.5, 0.17, 0.12, 0.31, -0.07); kit.box(g, kit.lit('#33394a'), 0.09, 0.09, 0.18, 0.12, 0.66, -0.07); kit.cone(g, '#5f9a86', 0.15, 0.24, 0.12, 0.81, -0.07, 4).rotation.y = Math.PI / 4
  // The carved ship.
  const slab = kit.group(g, 0, 0.05, 0.36); slab.rotation.x = -0.55; kit.cut(slab, '#a49e97', [[-0.42, 0], [-0.36, 0.24], [0.02, 0.3], [0.38, 0.24], [0.42, 0]], 0.08)
  kit.tube(slab, red, [[-0.3, 0.19, 0.05], [-0.22, 0.09, 0.05], [0, 0.07, 0.05], [0.22, 0.09, 0.05], [0.32, 0.22, 0.05]], 0.019)
  for (let i = 0; i < 5; i++) kit.rod(slab, red, [-0.16 + i * 0.08, 0.08, 0.05], [-0.16 + i * 0.08, 0.19, 0.05], 0.014)
}
export default ostfold
