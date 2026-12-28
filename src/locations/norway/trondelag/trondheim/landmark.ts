import type { Landmark } from '@/engine/world'

const trondheim: Landmark = (kit, g) => {
  const stone = '#aebbb6', green = '#5f9583'
  g.rotation.y = -Math.PI / 2 // the west front faces west
  kit.disk(g, '#dcd8ca', 0.6, 0.05)
  kit.box(g, stone, 0.34, 0.34, 0.8, 0, 0.04, -0.1)
  kit.cut(g, green, [[-0.2, 0], [0.2, 0], [0, 0.2]], 0.82, 0, 0.38, -0.1)
  for (const s of [-1, 1]) { kit.box(g, stone, 0.2, 0.6, 0.2, s * 0.25, 0.04, 0.3); kit.cone(g, green, 0.15, 0.2, s * 0.25, 0.64, 0.3, 4).rotation.y = Math.PI / 4 }
  kit.box(g, stone, 0.22, 0.6, 0.22, 0, 0.04, -0.15); kit.cone(g, green, 0.16, 0.52, 0, 0.64, -0.15, 8)
  kit.disk(g, kit.window, 0.1, 0.02, 0, 0.36, 0.3).rotation.x = Math.PI / 2
}
export default trondheim
