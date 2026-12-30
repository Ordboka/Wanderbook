import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { boards, porthole } from '@/ui/arrivals'
import { polarBear } from '@/locations/norway/svalbard/animals'

export default defineTouches({
  arrival: porthole((c, w, h) => boards(c, w, h, '#7a4a2c', { n: 14 }), '#c79a3e'), found: 'ship',
  dusk: { sky: ['#12399a', '#5b9be8'], seconds: 6 },
  wait: (c) => stopBy(c, polarBear(c.kit, c.root, 0, 0, 0, { size: 0.95 }), { pace: 5 }),
})
