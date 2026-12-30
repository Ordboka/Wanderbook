import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { petals } from '@/ui/arrivals'
import { dog } from '@/locations/norway/troms/tromso/polar-harbour/parts'

export default defineTouches({
  arrival: petals(['#6fa653', '#8cbf62', '#578f46', '#a9cf7a'], { kind: 'leaf' }), found: 'stone',
  wait(c) { const d = dog(c.kit, c.root, '#e9dcc4'); d.g.scale.setScalar(1.2); return stopBy(c, { g: d.g, walk: (k) => d.run(k), act: (t) => { d.tail.rotation.x = 0.7 * Math.sin(t * 13) } }, { pace: 9, turn: 1 }) },
})
