import type { Landmark } from '@/engine/world'
import { villa } from './villa'

const landmark: Landmark = (kit, g) => {
  kit.disk(g, '#79a85c', 0.62, 0.1, 0, 0, 0, 0.55)
  kit.disk(g, '#86b568', 0.52, 0.14, 0, 0, 0, 0.47)
  const home = kit.group(g, 0, 0.14, 0)
  home.scale.setScalar(0.5)
  home.rotation.y = -Math.PI / 2 // the front faces west
  villa(kit, home)
}
export default landmark
