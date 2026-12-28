import * as T from 'three'
import type { Landmark } from '@/engine/world'
import { church } from './models'

// The brick church, and a cart of silver that did not get any further.
const landmark: Landmark = (kit, g) => {
  const c = kit.group(g, -0.08, 0, -0.05); c.scale.setScalar(0.5); c.rotation.y = 0.2; church(kit, c)
  const w = kit.group(g, 0.5, 0, 0.5); w.rotation.y = -0.3; kit.box(w, '#6b4630', 0.34, 0.15, 0.22, 0, 0.07, 0); for (const x of [-0.1, 0.1]) for (const z of [-0.12, 0.12]) kit.ball(w, '#22262e', 0.05, x, 0.05, z, 0.05, 0.02)
  for (let i = 0; i < 9; i++) kit.mesh(w, new T.IcosahedronGeometry(0.06, 0), i % 3 ? '#dfe6ee' : '#b9c4d0', -0.11 + (i % 4) * 0.075, 0.24 + 0.04 * (i % 3 === 0 ? 1 : 0), (i % 3 - 1) * 0.06).rotation.set(i, i * 2, 0)
  for (const z of [-0.09, 0.09]) kit.box(g, '#59626b', 0.9, 0.02, 0.025, 0.42, 0, 0.5 + z)
}
export default landmark
