import type { Landmark } from '@/engine/world'

const nordnes: Landmark = (kit, g) => {
  g.scale.setScalar(0.95); g.rotation.y = -0.61 // along the peninsula, its back to Vågen
  // The aquarium, with one of its residents practising on the roof.
  kit.box(g, '#f7f3e8', 1, 0.36, 0.6); kit.box(g, '#2f86b5', 1.06, 0.07, 0.66, 0, 0.36, 0)
  for (const x of [-0.32, 0, 0.32]) kit.box(g, kit.window, 0.22, 0.2, 0.62, x, 0.1, 0)
  const skin = '#5b4037', y = 0.43
  kit.ball(g, skin, 0.27, -0.12, y + 0.15, 0, 0.14, 0.15); kit.rod(g, skin, [0.02, y + 0.16, 0], [0.16, y + 0.42, 0], 0.115)
  kit.ball(g, skin, 0.12, 0.17, y + 0.5, 0); kit.ball(g, '#7a5a4c', 0.065, 0.27, y + 0.53, 0)
  kit.ball(g, '#1c1518', 0.028, 0.325, y + 0.56, 0); for (const s of [-1, 1]) { kit.ball(g, '#1c1518', 0.021, 0.23, y + 0.57, s * 0.075); kit.ball(g, skin, 0.13, 0.02, y + 0.05, s * 0.18, 0.03, 0.07) }
  kit.ball(g, skin, 0.11, -0.4, y + 0.1, 0, 0.03, 0.13)
  kit.ball(g, '#e8402f', 0.15, 0.32, y + 0.73, 0); kit.ring(g, '#ffe08a', 0.15, 0.022, 0.32, y + 0.73, 0)
}
export default nordnes
