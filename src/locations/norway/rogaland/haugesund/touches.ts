import { defineTouches } from '@/engine/touches'
import { flock } from '@/engine/things'
import { fish } from '@/engine/critters'
import { tide } from '@/ui/arrivals'

export default defineTouches({ arrival: tide('#4a8fa8', '#ffffff', '#9a958c'), found: 'trumpet', build: (c) => { for (const at of [0, 0.36, 0.7]) flock(c, 9, (g) => fish(c, g, '#4f7f9a', '#e3edf2', 1.4), { seconds: 50, y: -2 - at, at, wide: 0.8 }) } })
