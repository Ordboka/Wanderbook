import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { hoppers, rabbit } from '@/engine/critters'
import { tide } from '@/ui/arrivals'

export default defineTouches({ arrival: tide('#4a9ab4', '#ffffff', '#b9b19c'), found: 'foghorn', wait: (c) => stopBy(c, hoppers(c, [0, 1, 2, 3].map((i) => (p) => rabbit(c.kit, p, ['#a68a6c', '#f3eee4', '#6b5a4c', '#c9ab84'][i], 1.9 - (i > 1 ? 0.5 : 0))), { gap: 0.55 }), { pace: 7, turn: 0.4 }) })
