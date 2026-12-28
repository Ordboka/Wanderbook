import type { Landmark } from '@/engine/world'

// A barrel of rakfisk with a trout on top, on a knoll with golden birches.
const valdres: Landmark = (kit, g) => {
  kit.disk(g, '#8a7a52', 0.5, 0.3, 0, -0.1, 0, 0.46, 12)
  kit.disk(g, '#b9ad55', 0.47, 0.05, 0, 0.19, 0, 0.43, 16)
  kit.lathe(g, '#a8703f', [[0, 0], [0.2, 0], [0.25, 0.2], [0.21, 0.42], [0, 0.42]], 0, 0.23, 0.05, 16)
  for (const [y, r] of [[0.31, 0.232], [0.55, 0.232]]) kit.ring(g, '#4a4a50', r, 0.018, 0, y, 0.05).rotation.x = Math.PI / 2
  const fish = kit.group(g, 0, 0.75, 0.05)
  fish.rotation.set(0, -0.35, 0.18)
  kit.ball(fish, '#c98a6a', 0.27, 0, 0, 0, 0.1, 0.07); kit.ball(fish, '#f0d9bd', 0.22, 0.02, -0.03, 0, 0.07, 0.065)
  kit.cut(fish, '#a8654a', [[-0.22, 0], [-0.4, 0.13], [-0.36, 0], [-0.4, -0.13]], 0.03); kit.cut(fish, '#a8654a', [[-0.06, 0.08], [0.08, 0.09], [-0.04, 0.17]], 0.02)
  for (const s of [-1, 1]) { kit.ball(fish, '#241d2b', 0.018, 0.19, 0.03, s * 0.052); for (const [x, y] of [[0.05, 0.05], [-0.05, 0.03], [-0.13, 0.02]]) kit.ball(fish, '#d8402f', 0.016, x, y, s * 0.066) }
  kit.tree(g, -0.34, -0.14, 0.62, 0.22, '#e8b93c'); kit.tree(g, 0.35, -0.12, 0.52, 0.22, '#dc9a35')
}
export default valdres
