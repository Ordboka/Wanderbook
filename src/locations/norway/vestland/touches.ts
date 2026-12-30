import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { plodder } from '@/engine/critters'
import { misty } from '@/ui/arrivals'
import { sheep } from '@/locations/norway/vestland/parts'

export default defineTouches({
  arrival: misty('#dfe8ea', '#b9cbd0'), found: 'hardanger',
  wait: (c) => stopBy(c, plodder(sheep(c.kit, c.root), 0.08), { pace: 14 }),
})
