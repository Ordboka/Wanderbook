import { defineTouches, mist } from '@/engine/touches'
import { cleft } from '@/ui/arrivals'

export default defineTouches({ arrival: cleft(), found: 'stone', build: (c) => mist(c) })
