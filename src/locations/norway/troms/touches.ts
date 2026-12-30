import { defineTouches, flutter } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { plodder } from '@/engine/critters'
import { petals } from '@/ui/arrivals'
import { goat } from '@/locations/norway/more-romsdal/geiranger/models'

export default defineTouches({
  arrival: petals(['#f0b73a', '#e59a2c', '#f6d264', '#c9b13f'], { kind: 'birch' }), found: 'horn',
  build: (c) => flutter(c, 54, ['#f0b73a', '#e59a2c', '#f6d264'], { seed: 3 }),
  wait: (c) => stopBy(c, plodder(goat(c.kit, c.root, '#cfc4b2', 1.8), 0.09), { pace: 12 }),
})
