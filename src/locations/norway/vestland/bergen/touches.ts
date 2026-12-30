import * as T from 'three'
import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { roller } from '@/engine/critters'
import { rain } from '@/ui/arrivals'
import { TAU } from '@/engine/ease'

export default defineTouches({
  arrival: rain(), found: 'fiddle', clouds: '#c2ccd3',
  // Somebody has lost an umbrella. There is another one round the corner.
  wait: (c) => stopBy(c, roller(c, 0.34, (p) => {
    const g = c.kit.group(p); g.rotation.x = Math.PI / 2.3
    for (let i = 0; i < 8; i++) { const s = c.kit.cone(g, i % 2 ? '#d8402f' : '#f3efe4', 0.4, 0.2, 0, 0.08, 0, 8); s.geometry = new T.ConeGeometry(0.42, 0.22, 2, 1, true, (i / 8) * TAU, TAU / 8).translate(0, 0.11, 0) }
    c.kit.rod(g, '#4a3428', [0, 0.18, 0], [0, -0.32, 0], 0.014); c.kit.tube(g, '#4a3428', [[0, -0.3, 0], [0, -0.38, 0], [0.05, -0.41, 0], [0.09, -0.37, 0]], 0.016)
  }, 0.3), { swims: true, pace: 1, stay: 0, come: 5 }),
})
