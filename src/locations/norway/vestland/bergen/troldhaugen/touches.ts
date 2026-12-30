import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { frog, hoppers } from '@/engine/critters'
import { keys } from '@/ui/arrivals'

// The frog that Grieg kept in his pocket gets an evening off.
export default defineTouches({ arrival: keys(), found: 'piano', wait: (c) => stopBy(c, hoppers(c, [(p) => frog(c.kit, p, '#4f9a3a', 2)], { high: 0.4 }), { swims: true, pace: 5, turn: 1 }) })
