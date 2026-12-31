import type { Landmark } from '@/engine/world'
import { bigRocket, fluke } from './models'

// The tail of a whale going down, and behind it something going up.
const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#2f86ad', 0.62, 0.06, 0, 0, 0, 0.58, 24)
  const tail = kit.group(g, -0.12, 0.05, 0.12); tail.rotation.y = 0.25
  const stem = kit.lathe(tail, '#5b6470', [[0.17, 0], [0.12, 0.14], [0.075, 0.3], [0.05, 0.42]], 0, 0, 0, 14); stem.scale.z = 0.7
  const f = kit.group(tail, 0, 0.36, 0); f.rotation.set(0.15, Math.PI / 2, 0); const flat = kit.group(f); flat.rotation.z = -Math.PI / 2; fluke(kit, flat, 0.86)
  for (const [x, z] of [[-0.3, 0.24], [0.08, 0.32], [-0.12, 0.38]]) kit.ball(g, '#e4f4f8', 0.07, x, 0.06, z, 0.025, 0.05)
  kit.disk(g, '#8fbb63', 0.2, 0.1, 0.34, 0.02, -0.24, 0.17, 10); const pad = kit.group(g, 0.34, 0.12, -0.24); pad.scale.setScalar(0.42); const r = bigRocket(kit, pad); r.g.userData.live = r.turn.userData.live = false
  kit.rod(pad, '#c8553d', [-0.3, 0, 0], [-0.3, 1.5, 0], 0.04)
}
export default landmark
