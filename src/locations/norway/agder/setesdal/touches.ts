import { defineTouches } from '@/engine/touches'
import { unravel } from '@/ui/arrivals'

export default defineTouches({
  arrival: unravel(['.....a......', '....a.a.....', '...a...a....', '..a.....a...', '.a.......a..', 'a....a....a.', '.a.......a..', '..a.....a...', '...a...a....', '....a.a.....', '.....a......', '............', '..a...a...a.', '............'], { a: '#f4f0e6' }, '#1f1f26'),
  found: 'jawharp',
})
