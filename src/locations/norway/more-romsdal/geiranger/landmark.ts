import type { Landmark } from '@/engine/world'

/** The Seven Sisters falling into the fjord, with a white ship in front. It stands on a rock, so that the mountains around it do not hide it. */
const geiranger: Landmark = (kit, g) => {
  const m = kit.group(g, 0, 0.62, 0), falls = kit.lit('#f2fafd')
  kit.cut(m, '#7b828a', [[-0.72, -0.9], [0.72, -0.9], [0.66, 0], [-0.66, 0]], 1.05)
  kit.box(m, kit.water('#1f6f8f', '#74c4cf'), 1.26, 0.05, 0.98, 0, 0, 0)
  const wall = kit.group(m, 0, 0.03, -0.32)
  kit.cut(wall, '#8d9290', [[-0.63, 0], [0.63, 0], [0.6, 0.5], [0.36, 0.62], [-0.4, 0.66], [-0.6, 0.45]], 0.34)
  const top = kit.group(m, 0, 0.6, -0.36)
  kit.cut(top, '#7f9d62', [[-0.61, -0.12], [0.61, -0.08], [0.46, 0.16], [0.16, 0.2], [-0.16, 0.4], [-0.44, 0.18]], 0.3)
  kit.cut(top, '#f5f9fb', [[-0.3, 0.29], [-0.16, 0.43], [0, 0.31], [-0.1, 0.27], [-0.18, 0.31]], 0.32)
  for (let i = 0; i < 7; i++) kit.rod(m, falls, [-0.36 + i * 0.12, 0.6 - 0.03 * (i % 2), -0.13], [-0.39 + i * 0.13, 0.05, -0.1], 0.024)
  for (let i = 0; i < 7; i++) kit.ball(m, '#ffffff', 0.05, -0.39 + i * 0.13, 0.05, -0.08, 0.03)
  const ship = kit.group(m, 0.05, 0.04, 0.24); ship.rotation.y = 0.12
  kit.box(ship, '#22406b', 0.62, 0.09, 0.17, 0, 0, 0); kit.box(ship, '#ffffff', 0.5, 0.09, 0.15, -0.03, 0.09, 0); kit.box(ship, kit.window, 0.44, 0.03, 0.155, -0.03, 0.125, 0); kit.box(ship, '#ffffff', 0.36, 0.07, 0.12, -0.05, 0.18, 0); kit.box(ship, '#e2b04a', 0.08, 0.1, 0.07, -0.14, 0.25, 0)
}
export default geiranger
