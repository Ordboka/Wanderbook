import { defineTouches } from '@/engine/touches'
import { unravel } from '@/ui/arrivals'

export default defineTouches({
  arrival: unravel(['....a.a....', '.aa.a.a.aa.', '.aaaa.aaaa.', '..aaa.aaa..', 'aaa..a..aaa', '....aaa....', 'aaa..a..aaa', '..aaa.aaa..', '.aaaa.aaaa.', '.aa.a.a.aa.', '....a.a....', '...........'], { a: '#f3efe6' }, '#26272f'),
  found: 'accordion',
})
