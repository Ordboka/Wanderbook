import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { crab } from '@/locations/norway/finnmark/kirkenes/crab'

export default defineTouches({
  // Sideways, as crabs do. It came from the east by itself.
  wait(c) { const g = c.kit.live(c.root), k0 = crab(c.kit, g); k0.g.scale.setScalar(0.55); k0.g.rotation.y = 0; return stopBy(c, { g, walk: (k) => { k0.g.position.y = 0.03 * Math.abs(Math.sin(k * 2)); k0.g.rotation.z = 0.05 * Math.sin(k * 2) } }, { swims: true, from: 62, to: -62, turn: 0, pace: 9 }) },
})
