import { defineTouches } from '@/engine/touches'
import { flock, stopBy } from '@/engine/things'
import { penguin } from '@/engine/critters'
import { surface } from '@/ui/arrivals'

export default defineTouches({
  arrival: surface(), found: 'drop',
  build: (c) => flock(c, 5, (g, i) => { const p = penguin(c.kit, g, 1.5); p.rotation.z = -Math.PI / 2.2; p.position.x = -0.3; return (t) => p.waddle(t * 5 + i) }, { seconds: 46, y: -3.4, wide: 0.9 }),
  wait(c) {
    const p = penguin(c.kit, c.root, 1.9)
    return stopBy(c, { g: p, walk: (k) => p.waddle(k), act: (t, k) => { if (k > 0 && k < 1) p.waddle(t * 9) } }, { swims: true, pace: 9, turn: 1 })
  },
})
