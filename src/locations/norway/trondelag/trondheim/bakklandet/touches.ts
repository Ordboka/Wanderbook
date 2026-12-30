import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { roller } from '@/engine/critters'

export default defineTouches({
  found: 'bicycle',
  // Some parts may come loose.
  wait: (c) => stopBy(c, roller(c, 0.24, (p) => { c.kit.ring(p, '#2b2a30', 0.23, 0.018); c.kit.ring(p, '#c9ced4', 0.2, 0.008); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI; c.kit.rod(p, '#d9dde2', [Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0], [-Math.cos(a) * 0.21, -Math.sin(a) * 0.21, 0], 0.005) } c.kit.ball(p, '#8b929b', 0.03) }, 0.12), { swims: true, pace: 1, stay: 0, come: 5 }),
})
