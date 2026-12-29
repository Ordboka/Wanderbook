import type { Landmark } from '@/engine/world'

const sagene: Landmark = (kit, g) => {
  // Hjula, the brick mill with its chimney. It stands on the west bank, so the wheel is on the east side.
  const m = kit.group(g)
  m.rotation.y = -0.26; m.scale.setScalar(1.2)
  kit.box(m, '#b0543c', 0.95, 0.72, 0.5, 0, 0, -0.1)
  kit.box(m, '#5f4a48', 1, 0.07, 0.55, 0, 0.72, -0.1)
  for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) kit.box(m, (i + f) % 3 ? kit.window : kit.windowOff, 0.09, 0.12, 0.52, -0.34 + i * 0.17, 0.1 + f * 0.21, -0.1)
  kit.disk(m, '#b0543c', 0.09, 1.25, -0.6, 0, -0.1, 0.06)
  const wheel = kit.ring(m, '#8a6a4c', 0.2, 0.035, 0.62, 0.2, 0.1)
  wheel.rotation.y = -0.3
}
export default sagene
