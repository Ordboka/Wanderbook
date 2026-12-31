import { defineTouches } from '@/engine/touches'
import { flock } from '@/engine/things'
import { fish } from '@/engine/critters'
import { hear, misty } from '@/ui/arrivals'

export default defineTouches({
  arrival: hear('foghorn', misty()), found: 'foghorn',
  build: (c) => flock(c, 7, (g) => fish(c, g, '#7f8a5f', '#e6e2cc', 2), { seconds: 70, y: -2.2, wide: 1.2 }),
})
