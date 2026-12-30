import { defineTouches, orbit } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { clockwise } from '@/ui/arrivals'
import { elk } from '@/locations/norway/innlandet/models'
import { whale } from '@/locations/norway/vestfold/parts'

export default defineTouches({
  arrival: clockwise('#f6f1e4', '#22405a', true),
  build: (c) => { orbit(c, (g) => { const w = whale(c.kit, g, '#2f4152', 3); return (t) => { w.tail.rotation.z = 0.4 * Math.sin(t); w.rotation.z = 0.1 * Math.sin(t * 0.45) } }, { seconds: 90, y: -3.4, bob: 0.7, far: 1.16 }) },
  wait(c) { const e = elk(c.kit, c.root, { bull: false, size: 0.85 }); return stopBy(c, e, { pace: 4 }) },
})
