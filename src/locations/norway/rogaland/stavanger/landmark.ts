import type { Landmark } from '@/engine/world'

// White wooden houses with red roofs, one of them pink, and a ship that is taller than all of them.
const stavanger: Landmark = (kit, g) => {
  g.rotation.y = 0.2
  kit.disk(g, '#3f8fae', 0.56, 0.04, 0, 0, 0, 0.55, 24)
  kit.area(g, '#9cc070', [[-0.5, 0], [0.5, -0.02], [0.44, 0.3], [0.1, 0.5], [-0.36, 0.36]], { h: 0.09 })
  const ship = kit.group(g, 0.02, 0.03, -0.2)
  kit.area(ship, '#1d3a72', [[-0.52, -0.1], [0.36, -0.11], [0.62, 0], [0.36, 0.11], [-0.52, 0.1]], { h: 0.1, soft: false }); kit.area(ship, '#ffffff', [[-0.53, -0.105], [0.37, -0.115], [0.66, 0], [0.37, 0.115], [-0.53, 0.105]], { h: 0.15, soft: false, y: 0.08 })
  for (let i = 0; i < 4; i++) { kit.box(ship, '#ffffff', 0.86 - i * 0.09, 0.105, 0.19, -0.07 - i * 0.015, 0.22 + i * 0.105, 0); kit.box(ship, kit.window, 0.8 - i * 0.09, 0.045, 0.2, -0.07 - i * 0.015, 0.245 + i * 0.105, 0) }
  kit.disk(ship, '#e8402f', 0.06, 0.17, -0.34, 0.63, 0, 0.045, 12)
  for (const [x, z, c, r] of [[-0.3, 0.13, '#ffffff', '#c0593b'], [-0.02, 0.16, '#f07fae', '#3d4a63'], [0.26, 0.12, '#ffffff', '#b04c33'], [0.1, 0.36, '#fbf7ee', '#c0593b'], [-0.18, 0.33, '#ffffff', '#6d6a6a']] as const) kit.house(g, c, x, z, { w: 0.2, d: 0.23, h: 0.18, y: 0.08, roof: r, chimney: false, turn: 0.06 * (x > 0 ? 1 : -1) })
}
export default stavanger
