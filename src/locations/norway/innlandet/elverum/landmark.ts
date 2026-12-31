import type { Landmark } from '@/engine/world'

/** A log cabin without a chimney among tall pines, with smoke coming out of the roof. */
const elverum: Landmark = (kit, g) => {
  kit.disk(g, '#7fae58', 0.5, 0.05, 0, -0.03, 0, 0.47, 14)
  for (let i = 0; i < 5; i++) { for (const z of [-0.13, 0.13]) kit.rod(g, i % 2 ? '#8a5f3e' : '#7a5236', [-0.27, 0.06 + i * 0.055, z], [0.27, 0.06 + i * 0.055, z], 0.03); for (const x of [-0.22, 0.22]) kit.rod(g, i % 2 ? '#7a5236' : '#8a5f3e', [x, 0.07 + i * 0.055, -0.18], [x, 0.07 + i * 0.055, 0.18], 0.03) }
  kit.box(g, '#4a3226', 0.1, 0.19, 0.03, -0.06, 0.03, 0.155); kit.box(g, kit.window, 0.08, 0.07, 0.03, 0.1, 0.15, 0.155)
  const roof = kit.group(g, 0, 0.31, 0); roof.rotation.y = Math.PI / 2; kit.cut(roof, '#6f9a4a', [[-0.23, 0], [0.23, 0], [0, 0.2]], 0.6)
  for (const [x, y, r] of [[0.02, 0.6, 0.055], [0.08, 0.71, 0.075], [0.17, 0.85, 0.1]]) kit.ball(g, '#e9ebea', r, x, y, 0)
  for (const [x, z, h] of [[-0.35, -0.2, 0.95], [0.33, -0.24, 0.8], [-0.4, 0.16, 0.6]]) { kit.rod(g, '#b8764a', [x, 0, z], [x, h, z], 0.024); kit.ball(g, '#2f6b4a', 0.15, x, h, z, 0.1); kit.ball(g, '#397a54', 0.1, x + 0.06, h - 0.12, z, 0.06) }
  for (const [y, z] of [[0.06, 0.29], [0.06, 0.37], [0.12, 0.33]]) kit.rod(g, '#c08a56', [0.12, y, z], [0.44, y, z], 0.038)
}
export default elverum
