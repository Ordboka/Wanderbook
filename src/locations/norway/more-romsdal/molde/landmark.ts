import type { Landmark } from '@/engine/world'

/** The Sail, a white house or two, and the biggest rose in Norway. */
const molde: Landmark = (kit, g) => {
  g.rotation.y = 0.35
  const line = Array.from({ length: 12 }, (_, i): [number, number] => { const y = (i / 11) * 0.95; return [0.34 * Math.cos((y / 0.95) * 1.45) ** 0.7 - 0.02, y] })
  kit.cut(g, '#f3f6f7', [[-0.12, 0], ...line, [-0.1, 1.02]], 0.16, 0.16, 0, -0.12)
  for (let f = 0; f < 7; f++) { const y = 0.06 + f * 0.125, a = 0.34 * Math.cos(((y + 0.04) / 0.95) * 1.45) ** 0.7 - 0.02; kit.box(g, f % 3 === 1 ? kit.windowOff : kit.window, a + 0.07, 0.06, 0.175, 0.16 + (a - 0.09) / 2, y, -0.12) }
  kit.house(g, '#c8553d', -0.26, -0.14, { w: 0.3, d: 0.34, h: 0.24, chimney: false }); kit.house(g, '#f3d98a', 0.12, 0.26, { w: 0.24, d: 0.24, h: 0.18, chimney: false, turn: 0.4 })
  kit.rod(g, '#4f8f4a', [-0.2, 0, 0.26], [-0.2, 0.36, 0.26], 0.025); kit.ball(g, '#4f8f4a', 0.08, -0.12, 0.18, 0.26, 0.03, 0.05)
  kit.ball(g, '#e2304a', 0.11, -0.2, 0.44, 0.26, 0.1); for (let i = 0; i < 5; i++) kit.ball(g, i % 2 ? '#e2304a' : '#f0506a', 0.09, -0.2 + Math.cos(i * 1.257) * 0.1, 0.42, 0.26 + Math.sin(i * 1.257) * 0.1, 0.08)
}
export default molde
