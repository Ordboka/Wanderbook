import type { Landmark } from '@/engine/world'
import { oreShip, stetind } from './parts'

// Stetind with an ore ship at its foot.
const narvik: Landmark = (kit, g) => {
  g.rotation.y = 0.35
  // The land here is all hills: the fjord gets a rock to stand on, or nobody would see it.
  const up = 0.5; kit.disk(g, '#7b7f78', 0.5, up + 0.3, 0, -0.3, 0, 0.58, 11).scale.z = 0.8
  const sea = kit.group(g, 0, up, 0); sea.scale.set(1, 1, 0.78)
  kit.disk(sea, '#2c7094', 0.56, 0.07, 0, 0, 0, 0.53, 26)
  const rock = kit.group(g, -0.04, up + 0.07, -0.16); rock.scale.setScalar(0.2)
  stetind(kit, rock)
  const { g: ship, holds } = oreShip(kit, g)
  ship.userData.live = false; for (const h of holds) h.userData.live = false
  ship.position.set(0.02, up + 0.1, 0.24); ship.scale.setScalar(0.36)
}
export default narvik
