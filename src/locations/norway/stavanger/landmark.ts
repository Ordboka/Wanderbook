import type { Landmark } from '@/engine/world'

// The Pulpit Rock: a square top, a long drop, and one small visitor.
const stavanger: Landmark = (kit, g) => {
  g.rotation.y = 0.35
  kit.disk(g, '#3f8fae', 0.42, 0.03)
  const wall = kit.cut(g, '#8d8680', [[-0.4, 0], [0.36, 0], [0.33, 0.55], [0.12, 0.72], [-0.12, 0.66], [-0.34, 0.6]], 0.2, 0, 0, -0.22)
  wall.name = 'mountain'
  kit.cut(g, '#a8a097', [[-0.2, 0], [0.17, 0], [0.2, 0.62], [-0.2, 0.62]], 0.4, 0.02, 0, 0.04)
  for (const [x, w, h, y] of [[-0.12, 0.05, 0.4, 0.05], [0.0, 0.035, 0.5, 0.08], [0.12, 0.06, 0.3, 0.2]]) kit.box(g, '#7b746f', w, h, 0.02, x, y, 0.238)
  kit.box(g, '#d9d1c2', 0.42, 0.035, 0.42, 0.02, 0.61, 0.04)
  kit.disk(g, '#e8402f', 0.045, 0.13, 0.05, 0.645, 0.13, 0.03, 10)
  kit.ball(g, '#f0c09a', 0.036, 0.05, 0.8, 0.13)
  for (const s of [-1, 1]) kit.rod(g, '#e8402f', [0.05 + s * 0.02, 0.75, 0.13], [0.05 + s * 0.09, 0.85, 0.13], 0.013)
}
export default stavanger
