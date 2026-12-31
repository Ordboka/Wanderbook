import type { Landmark } from '@/engine/world'

// The parliament: a round hall between two wings, and a lion at each side.
const sentrum: Landmark = (kit, g) => {
  g.rotation.y = -2.09 // the round front looks west-north-west, up Karl Johans gate to the palace
  // It stands on its little hill, Løvebakken, so the round front clears the roofs before it.
  kit.box(g, '#cfc6b6', 1.66, 0.2, 1, 0, 0, 0.12); kit.box(g, '#ddd5c6', 1.56, 0.2, 0.9, 0, 0.2, 0.12)
  g = kit.group(g, 0, 0.4, 0)
  const brick = '#e3b765', stone = '#f3e3c0', slate = '#56616b'
  kit.box(g, stone, 1.5, 0.12, 0.62, 0, 0, -0.12); kit.box(g, brick, 1.4, 0.5, 0.42, 0, 0.1, -0.18)
  for (const s of [-1, 1]) { kit.box(g, brick, 0.32, 0.62, 0.54, s * 0.62, 0.1, -0.15); kit.box(g, slate, 0.36, 0.06, 0.58, s * 0.62, 0.72, -0.15); for (const y of [0.22, 0.48]) kit.box(g, kit.window, 0.13, 0.14, 0.02, s * 0.62, y, 0.125) }
  for (let i = 0; i < 6; i++) for (const y of [0.2, 0.44]) kit.box(g, kit.window, 0.1, 0.14, 0.02, -0.375 + i * 0.15, y, -0.39)
  for (const s of [-1, 1]) for (const y of [0.22, 0.48]) { kit.box(g, kit.window, 0.13, 0.14, 0.02, s * 0.62, y, -0.425); for (const z of [-0.3, -0.02]) kit.box(g, kit.window, 0.02, 0.14, 0.12, s * 0.785, y, z) }
  kit.box(g, slate, 0.95, 0.06, 0.46, 0, 0.6, -0.18)
  kit.disk(g, stone, 0.42, 0.14, 0, 0, 0.1); kit.disk(g, brick, 0.39, 0.6, 0, 0.12, 0.1); kit.disk(g, stone, 0.43, 0.05, 0, 0.7, 0.1); kit.cone(g, slate, 0.42, 0.2, 0, 0.75, 0.1, 24)
  for (let i = -2; i <= 2; i++) for (const [y, h] of [[0.14, 0.18], [0.42, 0.22]]) { const a = i * 0.5, w = kit.box(g, kit.window, 0.11, h, 0.03, Math.sin(a) * 0.39, y, 0.1 + Math.cos(a) * 0.39); w.rotation.y = a }
  kit.flag(g, 0, 0.93, 0.1, { h: 0.55 })
  for (const s of [-1, 1]) { kit.box(g, '#a8a49c', 0.16, 0.1, 0.24, s * 0.56, 0, 0.46); kit.ball(g, '#8f8b85', 0.06, s * 0.56, 0.16, 0.43, 0.06, 0.11); kit.ball(g, '#7d7973', 0.075, s * 0.56, 0.24, 0.52) }
}
export default sentrum
