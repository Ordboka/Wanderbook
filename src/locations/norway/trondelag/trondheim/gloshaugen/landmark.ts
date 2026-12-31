import type { Landmark } from '@/engine/world'

// The granite castle of the engineers: two towers, a gable between them, and wings.
const landmark: Landmark = (kit, g) => {
  g.rotation.y = -2.85 // the front looks north-north-west, straight at the cathedral, as its architect wanted
  const wall = '#c3beb3', slate = '#4c5a66', copper = '#7db39c'
  kit.box(g, '#a39d92', 1.12, 0.05, 0.5)
  for (const s of [-1, 1]) {
    kit.box(g, wall, 0.34, 0.27, 0.26, s * 0.36, 0.05, -0.03)
    kit.cut(g, slate, [[-0.17, 0], [0.17, 0], [0.1, 0.13], [-0.1, 0.13]], 0.28, s * 0.36, 0.32, -0.03)
    for (const k of [-0.09, 0, 0.09]) kit.box(g, kit.window, 0.05, 0.13, 0.02, s * 0.36 + k, 0.12, 0.1)
    kit.box(g, wall, 0.2, 0.58, 0.24, s * 0.17, 0.05, 0.05)
    kit.box(g, kit.window, 0.06, 0.11, 0.02, s * 0.17, 0.42, 0.17)
    const top = kit.cone(g, slate, 0.17, 0.26, s * 0.17, 0.63, 0.05, 4); top.rotation.y = Math.PI / 4
    kit.ball(g, copper, 0.03, s * 0.17, 0.9, 0.05)
  }
  kit.cut(g, wall, [[-0.1, 0], [0.1, 0], [0.1, 0.38], [0, 0.52], [-0.1, 0.38]], 0.26, 0, 0.05, 0.04)
  kit.box(g, '#5a3a2c', 0.1, 0.16, 0.03, 0, 0.05, 0.17)
}
export default landmark
