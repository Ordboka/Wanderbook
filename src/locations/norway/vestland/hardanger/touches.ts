import { defineTouches, flutter } from '@/engine/touches'
import { petals } from '@/ui/arrivals'

const BLOSSOM = ['#fff4f4', '#ffe1e6', '#fbd0da', '#ffffff']
export default defineTouches({
  arrival: petals(BLOSSOM), found: 'hardanger',
  build: (c) => flutter(c, 60, BLOSSOM),
})
