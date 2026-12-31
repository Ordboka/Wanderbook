import { defineTouches } from '@/engine/touches'
import { boards, porthole } from '@/ui/arrivals'

export default defineTouches({
  arrival: porthole((c, w, h) => boards(c, w, h, '#7a4a2c', { n: 14 }), '#c79a3e'), found: 'ship',
  dusk: { sky: ['#12399a', '#5b9be8'], seconds: 6 },
})
