import type { Landmark } from '@/engine/world'
import { hall } from './hall'

// The Sámi Parliament: the hall like a tent, and the half circle of offices that holds it.
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#f1f6fb', 0.46, 0.04)
  // Open to the east, with the hall near the southern arm, like the real one.
  const h = hall(kit, g, 0.02, 0.03, 0.14, -0.3)
  h.scale.setScalar(0.25)
  for (let i = 0; i < 9; i++) {
    const a = 1.02 + (i / 8) * 3.38, b = kit.group(g, Math.cos(a) * 0.38, 0.03, -Math.sin(a) * 0.38)
    b.rotation.y = a - Math.PI / 2
    kit.box(b, '#a58b6f', 0.17, 0.15, 0.12); kit.box(b, kit.window, 0.14, 0.07, 0.125, 0, 0.045, 0); kit.box(b, '#ffffff', 0.175, 0.025, 0.14, 0, 0.15, 0)
  }
}
export default landmark
