import { defineTouches } from '@/engine/touches'
import { hear, porthole } from '@/ui/arrivals'

export default defineTouches({
  arrival: hear('whale', porthole('#e8ecec', '#c79a3e')), found: 'sonar',
})
