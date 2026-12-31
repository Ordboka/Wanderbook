import type { Landmark } from '@/engine/world'
import { pierced, puffin } from './models'

const helgeland: Landmark = (kit, g) => {
  // Torghatten, the mountain with a hole in it, on its island, and a puffin that has just come home.
  kit.disk(g, '#2f9cba', 0.62, 0.04, 0, 0, 0, 0.62, 28); kit.disk(g, '#d9d0b8', 0.55, 0.07, 0, 0, 0, 0.52, 22); kit.disk(g, '#93b562', 0.51, 0.12, 0, 0, 0, 0.47, 22)
  const hat = kit.group(g, 0, 0.1, -0.12)
  pierced(kit, hat, { w: 0.44, h: 0.8, d: 0.085, hole: [0, 0.4, 0.17, 0.2], colors: ['#7f9a5e', '#8d9792', '#9a9da0', '#b3b6b6'], seed: 3 })
  // A low brim, like any hat.
  kit.ball(g, '#7f9a5e', 0.2, -0.32, 0.1, -0.04, 0.09, 0.15); kit.ball(g, '#8aa566', 0.2, 0.32, 0.1, -0.04, 0.08, 0.14)
  const bird = puffin(kit, g, 1); bird.position.set(0.22, 0.13, 0.26); bird.rotation.y = -0.6; bird.fold()
  kit.house(g, '#c8553d', -0.32, 0.2, { w: 0.12, d: 0.15, h: 0.09, y: 0.11, turn: 0.4, roof: '#565b63', chimney: false })
}
export default helgeland
