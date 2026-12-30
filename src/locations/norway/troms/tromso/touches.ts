import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { aurora } from '@/ui/arrivals'
import { reindeer } from '@/locations/norway/shared'

export default defineTouches({
  arrival: aurora(), found: 'organ',
  // The blue hour. In winter it is most of the day.
  dusk: { sky: ['#12399a', '#5b9be8'], seconds: 6 },
  // Late for the race in the main street.
  wait(c) { const r = reindeer(c.kit, c.root, 0, 0, 0, { size: 1.6 }); return stopBy(c, { g: r, walk: (k) => { r.trot(k, 0.85); r.rotation.z = 0.06 * Math.sin(k) } }, { come: 3.4, stay: 0, pace: 6 }) },
})
