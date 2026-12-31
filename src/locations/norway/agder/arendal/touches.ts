import { defineTouches } from '@/engine/touches'
import { boards, porthole } from '@/ui/arrivals'

export default defineTouches({ arrival: porthole((c, w, h) => boards(c, w, h, '#f1ede2', { n: 14, dark: '#8a8f9455' }), '#c79a3e') })
