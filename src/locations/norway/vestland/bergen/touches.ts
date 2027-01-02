import { defineTouches } from '@/engine/touches'
import { rain } from '@/ui/arrivals'

export default defineTouches({
  dusk: { sky: ['#485873', '#deb1a0'], seconds: 3 },
  arrival: rain(), found: 'fiddle',
})
