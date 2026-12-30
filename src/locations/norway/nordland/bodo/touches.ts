import { defineTouches, orbit } from '@/engine/touches'
import { perch } from '@/engine/things'
import { whirl } from '@/ui/arrivals'
import { eagle } from '@/locations/norway/nordland/bodo/parts'

export default defineTouches({
  arrival: whirl(),
  build: (c) => { orbit(c, (g) => { const e = eagle(c.kit, g, 1.7); return (t) => e.flap(0.12 + 0.35 * Math.max(0, Math.sin(t * 0.4)) * Math.sin(t * 5)) }, { seconds: 70, y: -2.4, bob: 0.8 }) },
  wait(c) { const e = eagle(c.kit, c.root, 1.1 * c.big); return perch(c, e, (t, still) => e.flap(still > 0.5 ? -1.15 * still : 0.1 + 0.4 * Math.sin(t * 6)), { up: 0.12 * c.big }) },
})
