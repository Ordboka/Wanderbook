import type { Landmark } from '@/engine/world'

const bergen: Landmark = (kit, g) => {
  g.rotation.y = -0.72 // Bryggen looks south-west
  kit.box(g, '#a88560', 1.15, 0.06, 0.6, 0, 0, 0.06)
  ;['#b8402f', '#e2a63c', '#f3ead6', '#b8402f'].forEach((c, i) => kit.house(g, c, -0.4 + i * 0.27, 0, { w: 0.25, d: 0.36, h: 0.36, y: 0.05, pitch: 0.75, floors: 2, chimney: false, door: false }))
}
export default bergen
