import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { plodder } from '@/engine/critters'
import { falls } from '@/ui/arrivals'
import { goat } from '@/locations/norway/more-romsdal/geiranger/models'

export default defineTouches({ arrival: falls(7), found: 'drop', clouds: '#eaf4f7', wait: (c) => stopBy(c, plodder(goat(c.kit, c.root, '#f4f0e6', 1.9), 0.09), { pace: 12 }) })
