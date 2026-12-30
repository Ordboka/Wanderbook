import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { duck } from '@/engine/critters'
import { curtain } from '@/ui/arrivals'

export default defineTouches({
  arrival: curtain('#7e2230', '#430d18'), found: 'rim',
  // The duck from the attic has got out.
  wait(c) { const d = duck(c.kit, c.root, { coat: '#f4f1e8', head: '#f4f1e8', size: 1.9 }); return stopBy(c, { g: d, walk: (k) => { d.rotation.x = 0.13 * Math.sin(k) } }, { swims: true, pace: 14, turn: 1 }) },
})
