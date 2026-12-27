import type { Landmark } from '@/engine/world'

const gronland: Landmark = (kit, spot) => {
  const g = kit.group(spot, 0, 0, 0)
  g.rotation.y = -0.64 // the mosque looks south-south-west, down to Åkebergveien
  const tile = '#e8f0ee', blue = '#2f7fa6'
  kit.box(g, tile, 0.85, 0.5, 0.6); kit.box(g, blue, 0.87, 0.07, 0.62, 0, 0.42, 0)
  kit.lathe(g, blue, [[0.24, 0], [0.27, 0.1], [0.2, 0.26], [0, 0.4]], 0, 0.5, 0)
  for (const s of [-1, 1]) { kit.disk(g, tile, 0.08, 0.95, s * 0.47, 0, 0.25, 0.07); kit.cone(g, blue, 0.1, 0.22, s * 0.47, 0.95, 0.25) }
  kit.box(g, kit.window, 0.24, 0.3, 0.02, 0, 0.05, 0.3)
  ;['#6fae4a', '#e8402f', '#ffb52e'].forEach((c, i) => kit.ball(g, c, 0.1, -0.2 + i * 0.2, 0.08, 0.55))
}
export default gronland
