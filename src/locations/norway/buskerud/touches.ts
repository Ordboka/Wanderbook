import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { plodder } from '@/engine/critters'
import { branches } from '@/ui/arrivals'
import { bear } from '@/locations/sweden/jamtland/models'

export default defineTouches({ arrival: branches('#1c4030', '#3a7a52'), found: 'willow', wait: (c) => stopBy(c, plodder(bear(c.kit, c.root, 1.15), 0.06), { pace: 7, stay: 4 }) })
