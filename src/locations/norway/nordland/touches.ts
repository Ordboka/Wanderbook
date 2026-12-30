import { defineTouches } from '@/engine/touches'
import { flock, stopBy } from '@/engine/things'
import { fish } from '@/engine/critters'
import { misty } from '@/ui/arrivals'
import { dog } from '@/locations/norway/troms/tromso/polar-harbour/parts'

export default defineTouches({
  arrival: misty(), found: 'foghorn',
  build: (c) => flock(c, 7, (g) => fish(c, g, '#7f8a5f', '#e6e2cc', 2), { seconds: 70, y: -2.2, wide: 1.2 }),
  // The dog with too many toes, on its way to somebody's nest.
  wait(c) { const d = dog(c.kit, c.root, '#b9703c'); return stopBy(c, { g: d.g, walk: (k) => d.run(k), act: (t) => { d.tail.rotation.x = 0.7 * Math.sin(t * 12) } }, { pace: 9 }) },
})
