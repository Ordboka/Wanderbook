import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { plodder } from '@/engine/critters'
import { tin } from '@/ui/arrivals'
import { moose } from '@/locations/sweden/jamtland/models'

export default defineTouches({
  arrival: tin('#d9b23a', { inside: '#e9dfc4' }), found: 'tin',
  // Three weeks of television, and it comes when nobody is watching.
  wait: (c) => stopBy(c, plodder(moose(c.kit, c.root, 1.35), 0.035), { pace: 6, come: 9, stay: 6, turn: 1 }),
})
