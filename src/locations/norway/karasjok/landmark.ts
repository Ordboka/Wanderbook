import type { Landmark } from '@/engine/world'
import { hall } from './hall'

// The Sámi Parliament: the hall like a tent, and the half circle of offices that holds it.
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#f1f6fb', 0.46, 0.04)
  const h = hall(kit, g, 0.06, 0.03, 0.08, 0.5)
  h.scale.setScalar(0.27)
  for (let i = 0; i < 9; i++) {
    const a = 0.25 + (i / 8) * (Math.PI - 0.1), b = kit.group(g, Math.cos(a) * 0.36, 0.03, -Math.sin(a) * 0.36 + 0.02)
    b.rotation.y = a - Math.PI / 2
    kit.box(b, '#a58b6f', 0.15, 0.15, 0.13); kit.box(b, kit.window, 0.13, 0.07, 0.135, 0, 0.045, 0); kit.box(b, '#ffffff', 0.155, 0.025, 0.15, 0, 0.15, 0)
  }
}
export default landmark
