import { defineTouches, mist } from '@/engine/touches'
import { hear, misty } from '@/ui/arrivals'

export default defineTouches({
  arrival: hear('foghorn', misty('#e3e6ee', '#a9b2c6')), found: 'foghorn', dusk: { sky: ['#5a76c8', '#ffc27a'], seconds: 6 },
  build: (c) => mist(c),
})
