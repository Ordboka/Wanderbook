import { defineTouches } from '@/engine/touches'
import { boards, porthole } from '@/ui/arrivals'

export default defineTouches({ arrival: porthole((c, w, h) => boards(c, w, h, '#5f3d27', { n: 16 }), '#c79a3e'), found: 'ship' })
