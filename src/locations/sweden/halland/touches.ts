import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { roller } from '@/engine/critters'
import { tide } from '@/ui/arrivals'
import { TAU } from '@/engine/ease'
import * as T from 'three'

export default defineTouches({
  arrival: tide('#4aa7c4', '#ffffff', '#ecd9ac'), found: 'radio',
  // The wind takes a beach ball.
  wait: (c) => stopBy(c, roller(c, 0.3, (p) => { for (let i = 0; i < 6; i++) c.kit.mesh(p, new T.SphereGeometry(0.3, 5, 14, (i / 6) * TAU, TAU / 6), ['#e0452f', '#ffffff', '#2f86c4', '#ffffff', '#f2c230', '#ffffff'][i]).rotation.x = 0.5 }, 0.9), { swims: true, pace: 1, stay: 0, come: 5 }),
})
