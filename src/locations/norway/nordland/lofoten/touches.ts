import { defineTouches } from '@/engine/touches'
import { hear, misty } from '@/ui/arrivals'

export default defineTouches({
  arrival: hear('gulls', misty('#dde7ec', '#aebfc9')), found: 'choir',
})
