import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { snowy } from '@/ui/arrivals'
import { reindeer } from '@/locations/norway/shared'

export default defineTouches({
  arrival: snowy(), found: 'hardanger',
  wait(c) { const r = reindeer(c.kit, c.root, 0, 0, 0, { size: 1.4 }); return stopBy(c, { g: r, walk: (k) => r.trot(k) }, { pace: 6 }) },
})
