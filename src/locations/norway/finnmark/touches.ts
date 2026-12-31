import { defineTouches } from '@/engine/touches'
import { frost } from '@/ui/arrivals'

export default defineTouches({
  arrival: frost({ tint: '#e2dcf0' }), found: 'choir', dusk: { sky: ['#6a6fc0', '#f3a6c2'], seconds: 5 },
})
