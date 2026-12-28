import type { Landmark } from '@/engine/world'

// The founder on his column, standing in the middle of his sundial.
const column: Landmark = (kit, g) => {
  const bronze = '#4f7f72'
  kit.disk(g, '#b9ad97', 0.5, 0.04, 0, 0, 0, 0.5, 32)
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; kit.box(g, i % 3 ? '#fff6e4' : '#c8553d', 0.07, 0.03, 0.07, Math.cos(a) * 0.42, 0.03, Math.sin(a) * 0.42) }
  kit.disk(g, '#cfc7b8', 0.2, 0.12, 0, 0.03, 0, 0.17, 8)
  kit.disk(g, '#e6dfd0', 0.105, 0.98, 0, 0.14, 0, 0.08, 8)
  kit.disk(g, '#cfc7b8', 0.13, 0.06, 0, 1.11, 0, 0.15, 8)
  kit.lathe(g, bronze, [[0, 0], [0.13, 0], [0.1, 0.16], [0.085, 0.3], [0, 0.34]], 0, 1.16, 0, 10)
  kit.ball(g, bronze, 0.065, 0, 1.55, 0)
  kit.cone(g, bronze, 0.07, 0.09, 0, 1.58, 0, 10)
  kit.rod(g, bronze, [0.08, 1.43, 0], [0.19, 1.6, 0.03], 0.026)
  kit.rod(g, bronze, [-0.13, 1.17, 0.05], [-0.1, 1.42, 0.02], 0.022)
}
export default column
