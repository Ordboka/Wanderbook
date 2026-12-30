import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { snowy } from '@/ui/arrivals'
import { reindeer } from '@/locations/norway/shared'

export default defineTouches({
  arrival: snowy('#e9ecfb', '#f0b9cf'), found: 'drop', dusk: { sky: ['#5a6fd0', '#f79ab8'], seconds: 6 },
  wait(c) { const r = reindeer(c.kit, c.root, 0, 0, 0, { size: 1.5, coat: '#9a7a5c' }); return stopBy(c, { g: r, walk: (k) => r.trot(k) }, { pace: 6 }) },
})
