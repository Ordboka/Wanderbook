import type { Landmark } from '@/engine/world'
import { platform, sheep } from './parts'

// The two halves of the county: a platform in the sea, and a green field with a wall and a sheep.
const landmark: Landmark = (kit, g) => {
  g.scale.setScalar(1.05)
  kit.disk(g, '#3f9fc4', 0.62, 0.05, 0, 0, 0, 0.6, 24)
  const p = platform(kit, g); p.g.scale.setScalar(0.42); p.g.position.set(-0.1, 0.03, -0.12); p.g.rotation.y = -0.4
  kit.area(g, '#8cc05a', [[-0.2, 0.36], [0.1, 0.2], [0.42, 0.12], [0.58, 0.2], [0.44, 0.46], [0.1, 0.6], [-0.16, 0.54]], { h: 0.12 })
  for (let i = 0; i < 7; i++) kit.ball(g, i % 2 ? '#b5b0a8' : '#98938d', 0.04, 0.02 + i * 0.065, 0.135, 0.29 - i * 0.02, 0.035)
  const s = sheep(kit, g); s.scale.setScalar(0.62); s.position.set(0.18, 0.12, 0.42); s.rotation.y = -0.4
}
export default landmark
