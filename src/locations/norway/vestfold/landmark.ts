import type { Landmark } from '@/engine/world'
import { longship } from './parts'

/** The Oseberg ship on its way out of the mound, bow first, with gold in both its curls. */
const vestfold: Landmark = (kit, g) => {
  const turf = '#79ab50', earth = '#6a4a34'
  kit.lathe(g, turf, [[0.66, -0.06], [0.62, 0.05], [0.5, 0.2], [0.36, 0.27], [0, 0.27]], 0, 0, 0, 20)
  // A tear in the grass, with the soil pushed up along it.
  const hole = kit.disk(g, earth, 0.36, 0.05, 0, 0.25, 0, 0.33, 14); hole.scale.z = 0.62
  for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2; kit.ball(g, i % 3 ? turf : earth, 0.075, Math.cos(a) * 0.36, 0.28, Math.sin(a) * 0.23, 0.055) }
  const ship = longship(kit, g, { wood: '#6b4227', light: '#c98f45', sail: '#c33b2e' })
  ship.position.set(0.03, 0.4, 0); ship.rotation.set(0, 0.25, 0.2); ship.scale.setScalar(0.62); ship.rig.rotation.y = 1.05 // the sail turned so that its stripes are seen
  for (const s of [-1, 1]) kit.tube(ship, kit.lit('#ffc84a'), [[s * 1, 0.62, 0.03], [s * 1.04, 0.82, 0.03], [s * 0.94, 1, 0.03], [s * 0.81, 0.94, 0.03], [s * 0.82, 0.81, 0.03], [s * 0.92, 0.84, 0.03]], 0.026)
}
export default vestfold
