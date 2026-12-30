import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { roller } from '@/engine/critters'
import { match } from '@/ui/arrivals'
import { TAU } from '@/engine/ease'
import * as T from 'three'

export default defineTouches({
  arrival: match(), found: 'wood',
  // A polkagris that got away from the kitchen.
  wait: (c) => stopBy(c, roller(c, 0.2, (p) => { for (let i = 0; i < 8; i++) c.kit.mesh(p, new T.CylinderGeometry(0.2, 0.2, 0.62, 5, 1, false, (i / 8) * TAU, TAU / 8), i % 2 ? '#fffaf4' : '#d8283c').rotation.x = Math.PI / 2 }, 0.1), { swims: true, pace: 1, stay: 0, come: 5 }),
})
