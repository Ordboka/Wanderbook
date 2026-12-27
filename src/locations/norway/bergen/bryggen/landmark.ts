import type { Landmark } from '@/engine/world'

// One crooked wharf house, with a hoist under the gable and a golden unicorn over the door.
const bryggen: Landmark = (kit, g) => {
  // It stands in the row of the city's wharf: the front looks south-west over the harbour.
  g.rotation.y = -0.724; g.scale.setScalar(1.12)
  kit.box(g, '#a88560', 0.98, 0.06, 0.98)
  const h = kit.group(g, 0, 0.05, -0.06)
  h.rotation.z = -0.05
  kit.house(h, '#b8402f', 0, 0, { w: 0.68, d: 0.74, h: 0.92, pitch: 0.8, floors: 3, chimney: false, roof: '#6d4a3c' })
  kit.box(h, '#4a3428', 0.06, 0.06, 0.3, 0, 1.36, 0.5)
  kit.rod(h, '#efe2c0', [0, 1.36, 0.6], [0, 1.08, 0.6], 0.012)
  for (const s of [-1, 0, 1]) kit.ball(h, '#e6cf98', 0.035, s * 0.05, 1, 0.6, 0.12, 0.03).rotation.z = s * 0.3
  const u = kit.group(h, 0.12, 0.42, 0.43), gold = '#f2c14e'
  kit.ball(u, gold, 0.1, 0, 0, 0, 0.055, 0.045); kit.ball(u, gold, 0.05, 0.12, 0.09, 0, 0.04, 0.035)
  kit.rod(u, gold, [0.06, 0.02, 0], [0.11, 0.09, 0], 0.03); kit.rod(u, '#fffaf0', [0.14, 0.12, 0], [0.24, 0.24, 0], 0.012)
  for (const x of [-0.07, -0.04, 0.05, 0.08]) kit.rod(u, gold, [x, 0, 0], [x * 1.3, -0.12, 0], 0.013)
}
export default bryggen
