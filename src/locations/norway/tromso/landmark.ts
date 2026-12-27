import type { Landmark } from '@/engine/world'

const tromso: Landmark = (kit, g) => {
  g.rotation.y = 0.5
  kit.disk(g, '#f4f9fc', 0.6, 0.05)
  // The Arctic Cathedral: white triangles, one inside the other.
  for (let i = 0; i < 5; i++) { const s = 1 - Math.abs(i - 1.2) * 0.13; kit.cut(g, i % 2 ? '#dfe8ee' : '#ffffff', [[-0.36 * s, 0], [0.36 * s, 0], [0, 0.78 * s]], 0.16, 0, 0.04, 0.34 - i * 0.17) }
  kit.cut(g, kit.glow('#ffc766', '#7fa8bd'), [[-0.24, 0], [0.24, 0], [0, 0.52]], 0.02, 0, 0.05, 0.43)
}
export default tromso
