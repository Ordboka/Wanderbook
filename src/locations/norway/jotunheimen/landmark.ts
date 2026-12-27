import type { Landmark } from '@/engine/world'

// Besseggen from the south: the green lake below in front, the blue one above behind, and the knife of rock that climbs east between them.
const jotunheimen: Landmark = (kit, g) => {
  kit.disk(g, '#7d8a63', 0.44, 0.05, 0, 0, 0, 0.42)
  kit.area(g, '#35b08c', [[-0.38, 0.16], [-0.12, 0.1], [0.14, 0.09], [0.38, 0.1], [0.3, 0.27], [0, 0.35], [-0.26, 0.31]], { y: 0.05, h: 0.015 })
  kit.area(g, '#7b7f82', [[-0.34, 0.02], [-0.34, -0.2], [-0.14, -0.39], [0.2, -0.38], [0.37, -0.16], [0.34, 0.04]], { y: 0.03, h: 0.2 })
  kit.area(g, '#1f55b5', [[-0.27, -0.06], [-0.25, -0.22], [-0.08, -0.33], [0.16, -0.32], [0.28, -0.18], [0.1, -0.06]], { y: 0.23, h: 0.015 })
  for (const [x, h, w] of [[-0.24, 0.27, 0.11], [-0.12, 0.31, 0.11], [0.02, 0.45, 0.13], [0.2, 0.74, 0.2]]) kit.cone(g, x > 0.1 ? '#6a6c76' : '#777a80', w, h, x, 0.03, 0.02, 5)
  kit.cone(g, '#f6fafc', 0.079, 0.29, 0.2, 0.49, 0.02, 5)
  // The cairn with the walkers' red T.
  for (const [y, r] of [[0.05, 0.1], [0.12, 0.085], [0.18, 0.07]]) kit.ball(g, '#b9b6ad', r, -0.3, y + 0.03, 0.27, 0.05, r * 0.8)
  kit.box(g, '#c9c6bd', 0.2, 0.2, 0.05, -0.3, 0.24, 0.27)
  kit.box(g, '#d8202a', 0.15, 0.045, 0.03, -0.3, 0.375, 0.295); kit.box(g, '#d8202a', 0.045, 0.13, 0.03, -0.3, 0.25, 0.295)
}
export default jotunheimen
