import { defineTouches, mist, orbit } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { roller } from '@/engine/critters'
import { misty } from '@/ui/arrivals'
import { dice } from '@/engine/ease'

export default defineTouches({
  arrival: misty('#dde7ec', '#aebfc9'), found: 'choir',
  build(c) {
    mist(c)
    for (let i = 0; i < 6; i++) orbit(c, (g) => { const b = c.kit.gull(g, 0, 0, 0, 1.7); return (t) => b.flap(t * 5 + i) }, { seconds: 48 + 7 * i, y: -1.6 - 0.35 * i, at: dice(i, 2), bob: 0.7, far: 1.05 + 0.03 * i, back: i % 2 > 0 })
  },
  // A golf ball from the other side of the island.
  wait: (c) => stopBy(c, roller(c, 0.12, (p) => { c.kit.ball(p, '#ffffff', 0.13); for (let i = 0; i < 9; i++) c.kit.ball(p, '#cfd6da', 0.025, 0.115 * Math.cos(i * 2.4), 0.115 * Math.sin(i * 2.4), 0.05 * Math.sin(i * 1.7)) }, 1), { swims: true, pace: 0.8, stay: 0, come: 5 }),
})
