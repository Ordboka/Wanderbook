import { defineTouches } from '@/engine/touches'
import { aurora } from '@/ui/arrivals'

export default defineTouches({
  arrival: aurora(), found: 'organ',
  // The blue hour. In winter it is most of the day.
  dusk: { sky: ['#12399a', '#5b9be8'], seconds: 6 },
})
