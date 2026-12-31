import type { Landmark } from '@/engine/world'
import { crag, sheep } from './parts'

// Jæren: a green field with a stone wall and two sheep, and the three swords that stand in the rock by the Hafrsfjord.
const landmark: Landmark = (kit, g) => {
  g.scale.setScalar(1.1)
  kit.disk(g, '#8cc05a', 0.6, 0.12, 0, -0.04, 0, 0.55, 11)
  crag(kit, g, ['#98938d', '#a9a49c', '#87837e'], [0, 0.07, -0.2], [0.44, 0.14, 0.22], 1)
  for (const [x, z, tall, lean] of [[-0.2, -0.18, 0.72, 0.06], [0.02, -0.26, 1, -0.02], [0.23, -0.16, 0.66, -0.07]]) {
    const s = kit.group(g, x, 0.15, z), w = tall * 0.1; s.rotation.set(0, 0.25, lean)
    kit.cut(s, '#8f7a52', [[-w * 0.42, 0], [w * 0.42, 0], [w * 0.5, tall * 0.68], [-w * 0.5, tall * 0.68]], 0.045)
    kit.box(s, '#6f5c3a', w * 0.24, tall * 0.66, 0.056, 0, 0, 0)
    kit.box(s, '#b8955a', w * 2.5, 0.05, 0.075, 0, tall * 0.68, 0); kit.box(s, '#6b4a35', w * 0.5, tall * 0.18, 0.05, 0, tall * 0.68 + 0.05, 0)
    kit.ball(s, '#b8955a', w * 0.55, 0, tall * 0.88 + 0.06, 0, w * 0.45, 0.04)
  }
  for (let i = 0; i < 11; i++) kit.ball(g, i % 2 ? '#b5b0a8' : '#98938d', 0.045, -0.42 + i * 0.083, 0.1, 0.13 + 0.05 * Math.sin(i * 0.7), 0.04)
  for (const [x, z, turn] of [[-0.16, 0.34, 0.5], [0.22, 0.3, -2.4]]) { const s = sheep(kit, g); s.scale.setScalar(0.68); s.position.set(x, 0.08, z); s.rotation.y = turn }
}
export default landmark
