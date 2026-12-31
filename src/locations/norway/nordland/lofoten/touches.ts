import { defineTouches, mist, orbit } from '@/engine/touches'
import { hear, misty } from '@/ui/arrivals'
import { dice } from '@/engine/ease'

export default defineTouches({
  arrival: hear('gulls', misty('#dde7ec', '#aebfc9')), found: 'choir',
  build(c) {
    mist(c)
    for (let i = 0; i < 6; i++) orbit(c, (g) => { const b = c.kit.gull(g, 0, 0, 0, 1.7); return (t) => b.flap(t * 5 + i) }, { seconds: 48 + 7 * i, y: -1.6 - 0.35 * i, at: dice(i, 2), bob: 0.7, far: 1.05 + 0.03 * i, back: i % 2 > 0 })
  },
})
