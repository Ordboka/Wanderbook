import * as T from 'three'
import type { Landmark } from '@/engine/world'
import { hull, squareSail } from './models'

// A Nordland boat, on its way past a sun that has touched the sea and will not go under.
const landmark: Landmark = (kit, g) => {
  g.rotation.y = 0.2
  kit.disk(g, '#2f86ad', 0.68, 0.06, 0, 0, 0, 0.64, 26)
  const sun = kit.group(g, 0.02, 0.06, -0.3), half = new T.SphereGeometry(0.47, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2)
  kit.mesh(sun, half, kit.lit('#ffb23e')).scale.z = 0.35
  for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * Math.PI, long = i % 2 ? 0.13 : 0.2; kit.rod(sun, kit.lit('#ffd36b'), [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], [Math.cos(a) * (0.55 + long), Math.sin(a) * (0.55 + long), 0], 0.026) }
  for (const [z, w] of [[-0.12, 0.5], [0.02, 0.36], [0.3, 0.42], [0.42, 0.26]]) kit.box(g, kit.lit('#ffd98a'), w, 0.012, 0.03, 0.02, 0.057, z)
  const boat = kit.group(g, 0, 0.04, 0.16); hull(kit, boat, 0.86)
  const s = squareSail(kit, boat, 0.42, 0.4, 0.2); s.g.rotation.y = -0.95; s.g.position.x = 0.03; s.g.userData.live = s.sail.userData.live = s.yard.userData.live = false
}
export default landmark
