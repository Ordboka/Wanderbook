import { defineTouches, flutter } from '@/engine/touches'
import { petals } from '@/ui/arrivals'

export default defineTouches({ arrival: petals(['#c9a6de', '#ffffff', '#b48fd0', '#ecdcf4']), found: 'organ', build: (c) => flutter(c, 50, ['#c9a6de', '#ffffff', '#b48fd0'], { seed: 8 }) })
