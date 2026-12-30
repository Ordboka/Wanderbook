import { defineTouches, flutter } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { petals } from '@/ui/arrivals'
import { reindeer } from '@/locations/norway/shared'

const BLOSSOM = ['#fff4f4', '#ffe1e6', '#fbd0da', '#ffffff']
export default defineTouches({
  arrival: petals(BLOSSOM), found: 'hardanger',
  build: (c) => flutter(c, 60, BLOSSOM),
  wait(c) { const r = reindeer(c.kit, c.root, 0, 0, 0, { size: 1.5 }); return stopBy(c, { g: r, walk: (k) => r.trot(k) }) },
})
