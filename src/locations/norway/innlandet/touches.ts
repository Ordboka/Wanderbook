import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { snowy } from '@/ui/arrivals'
import { elk } from '@/locations/norway/innlandet/models'

export default defineTouches({ arrival: snowy(), found: 'cowbell', wait: (c) => stopBy(c, elk(c.kit, c.root, { size: 0.95 }), { pace: 4 }) })
