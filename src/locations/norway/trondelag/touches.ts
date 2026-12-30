import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { unravel } from '@/ui/arrivals'
import { elk } from '@/locations/norway/innlandet/models'

export default defineTouches({
  arrival: unravel(['....a.a....', '.aa.a.a.aa.', '.aaaa.aaaa.', '..aaa.aaa..', 'aaa..a..aaa', '....aaa....', 'aaa..a..aaa', '..aaa.aaa..', '.aaaa.aaaa.', '.aa.a.a.aa.', '....a.a....', '...........'], { a: '#f3efe6' }, '#26272f'),
  found: 'accordion',
  wait: (c) => stopBy(c, elk(c.kit, c.root, { size: 0.9 }), { pace: 4 }),
})
