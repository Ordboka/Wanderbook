import { defineTouches, orbit } from '@/engine/touches'
import { whirl } from '@/ui/arrivals'
import { eagle } from '@/locations/norway/nordland/bodo/parts'

export default defineTouches({
  arrival: whirl(),
  build: (c) => { orbit(c, (g) => { const e = eagle(c.kit, g, 1.7); return (t) => e.flap(0.12 + 0.35 * Math.max(0, Math.sin(t * 0.4)) * Math.sin(t * 5)) }, { seconds: 70, y: -2.4, bob: 0.8 }) },
})
