import { defineTouches, mist } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { misty } from '@/ui/arrivals'
import { reindeer } from '@/locations/norway/shared'

export default defineTouches({
  arrival: misty('#e3e6ee', '#a9b2c6'), found: 'foghorn', dusk: { sky: ['#5a76c8', '#ffc27a'], seconds: 6 },
  build: (c) => mist(c),
  wait(c) { const r = reindeer(c.kit, c.root, 0, 0, 0, { size: 1.5 }); return stopBy(c, { g: r, walk: (k) => r.trot(k) }, { pace: 6, stay: 7 }) },
})
