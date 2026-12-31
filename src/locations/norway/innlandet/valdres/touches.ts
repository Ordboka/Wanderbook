import { defineTouches } from '@/engine/touches'
import { petals } from '@/ui/arrivals'

export default defineTouches({ found: 'cowbell', arrival: petals(['#7fae5f', '#9cc46a', '#5f9450', '#c4d77a'], { kind: 'leaf' }) })
