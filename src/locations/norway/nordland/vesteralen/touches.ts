import { defineTouches, orbit } from '@/engine/touches'
import { hear, porthole } from '@/ui/arrivals'
import { spermWhale } from '@/locations/norway/nordland/vesteralen/models'

export default defineTouches({
  arrival: hear('whale', porthole('#e8ecec', '#c79a3e')), found: 'sonar',
  build: (c) => { orbit(c, (g) => { const w = spermWhale(c.kit, g); w.scale.setScalar(1.2); return (t) => { w.tail.rotation.z = 0.35 * Math.sin(t * 0.9); w.rotation.z = 0.08 * Math.sin(t * 0.4) } }, { seconds: 100, y: -3.6, bob: 0.6, far: 1.16 }) },
})
