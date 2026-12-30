import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { branches } from '@/ui/arrivals'
import { TAU } from '@/engine/ease'
import { elk } from '@/locations/norway/innlandet/models'

export default defineTouches({ arrival: branches(), found: 'willow', wait: (c) => { const e = elk(c.kit, c.root, { size: 1 }); return stopBy(c, { ...e, act: (t, k) => { e.head.rotation.y = 0.5 * Math.sin(k * TAU) } }, { pace: 4, come: 8 }) } })
