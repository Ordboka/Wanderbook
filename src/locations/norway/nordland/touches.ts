import { defineTouches } from '@/engine/touches'
import { hear, misty } from '@/ui/arrivals'

export default defineTouches({
  arrival: hear('foghorn', misty()), found: 'foghorn',
})
