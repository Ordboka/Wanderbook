import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { prowler } from '@/engine/critters'
import { tin } from '@/ui/arrivals'

export default defineTouches({ arrival: tin('#d7b04c', { inside: '#f0e2b0' }), found: 'tin', wait: (c) => stopBy(c, prowler(c, { coat: '#e59a45', stripes: '#b8662a', size: 1.7 }), { pace: 7, turn: 1 }) })
