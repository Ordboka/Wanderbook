import { defineTouches, flutter } from '@/engine/touches'
import { petals } from '@/ui/arrivals'

export default defineTouches({
  arrival: petals(['#f0b73a', '#e59a2c', '#f6d264', '#c9b13f'], { kind: 'birch' }), found: 'horn',
  build: (c) => flutter(c, 54, ['#f0b73a', '#e59a2c', '#f6d264'], { seed: 3 }),
})
