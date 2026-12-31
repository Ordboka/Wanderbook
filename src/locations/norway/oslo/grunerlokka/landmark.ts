import type { Landmark } from '@/engine/world'

const lokka: Landmark = (kit, g) => {
  g.scale.setScalar(1.05)
  // The row of silos stands along the river, windows to the east-south-east.
  const silo = kit.group(g, -0.3, 0, -0.02); silo.rotation.y = 0.95
  for (let i = 0; i < 4; i++) { kit.disk(silo, i % 2 ? '#c9c4b8' : '#d8d3c6', 0.17, 1.15, -0.45 + i * 0.3, 0, 0, 0.17, 14); kit.box(silo, kit.window, 0.1, 0.1, 0.03, -0.45 + i * 0.3, 0.8 - i * 0.12, 0.17) }
  // A takeaway cup the size of a house. Priorities.
  kit.disk(g, '#fffaf0', 0.17, 0.5, 0.25, 0, 0.32, 0.23); kit.disk(g, '#b5713a', 0.215, 0.18, 0.25, 0.17, 0.32, 0.235); kit.disk(g, '#4a2c1e', 0.25, 0.07, 0.25, 0.5, 0.32)
  kit.block(g, '#e2a63c', 0.5, 0.5, 0.42, 0.32, -0.3)
}
export default lokka
