import type { Landmark } from '@/engine/world'

const oslo: Landmark = (kit, g) => {
  g.scale.setScalar(0.9)
  kit.disk(g, '#e9e2d2', 0.72, 0.06)
  // The town hall's two brick towers, the tiger's orange, and the white opera roof.
  for (const x of [-0.17, 0.17]) { kit.box(g, '#a4523c', 0.22, 0.86, 0.24, x, 0.05, -0.22); kit.box(g, kit.window, 0.1, 0.1, 0.25, x, 0.62, -0.22) }
  kit.box(g, '#a4523c', 0.3, 0.38, 0.22, 0, 0.05, -0.2)
  const roof = kit.cut(g, '#ffffff', [[-0.42, 0], [0.26, 0.26], [0.26, 0]], 0.62, 0.1, 0.05, 0.26)
  roof.rotation.y = 0.35
  kit.box(g, kit.window, 0.2, 0.2, 0.26, 0.18, 0.2, 0.22)
}
export default oslo
