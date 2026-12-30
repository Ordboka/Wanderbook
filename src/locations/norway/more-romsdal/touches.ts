import { defineTouches, orbit } from '@/engine/touches'
import { tide } from '@/ui/arrivals'
import { eagle } from '@/locations/norway/nordland/bodo/parts'

export default defineTouches({
  arrival: tide('#3f7f96', '#ffffff', '#8d8a86'), found: 'ship',
  build: (c) => { for (const at of [0, 0.42]) orbit(c, (g) => { const e = eagle(c.kit, g, 1.5); return (t) => e.flap(0.12 + 0.3 * Math.max(0, Math.sin(t * 0.5)) * Math.sin(t * 5)) }, { seconds: 80, y: -2.2, at, bob: 0.7 }) },
})
