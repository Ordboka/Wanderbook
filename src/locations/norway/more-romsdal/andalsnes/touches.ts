import * as T from 'three'
import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { roller } from '@/engine/critters'
import { passing } from '@/ui/arrivals'

export default defineTouches({
  arrival: passing((c, w, h, i) => {
    c.fillStyle = i ? '#a8322b' : '#7e2420'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0e2c0'; c.fillRect(0, h * 0.62, w, h * 0.03)
    c.fillStyle = '#2c2a33'; c.fillRect(0, h * 0.9, w, h * 0.1); c.fillStyle = '#ffe3a1'
    for (let k = 0; k < 4; k++) c.fillRect(w * (0.07 + k * 0.23), h * 0.22, w * 0.16, h * 0.28)
    c.fillStyle = '#0004'; c.fillRect(0, 0, w * 0.012, h); c.fillRect(w * 0.988, 0, w * 0.012, h)
  }),
  found: 'steam',
  // Any minute now, they say about the mountain. Today it was only a small one.
  wait: (c) => stopBy(c, roller(c, 0.24, (p) => { const m = c.kit.mesh(p, new T.IcosahedronGeometry(0.27, 0), '#8b8a88'); m.scale.set(1, 0.92, 1.05); c.kit.ball(p, '#7fa05a', 0.13, 0.08, 0.15, 0.05, 0.07, 0.11) }, 0.45), { swims: true, pace: 1, stay: 0, come: 4.5 }),
})
