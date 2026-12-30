import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { laces } from '@/ui/arrivals'
import { orlov } from '@/locations/sweden/orebro/models'

export default defineTouches({ arrival: laces(), found: 'drop', clouds: '#a9b2bf', wait: (c) => { const h = orlov(c.kit, c.root); return stopBy(c, h, { pace: 5 }) } })
