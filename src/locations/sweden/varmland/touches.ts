import { defineTouches } from '@/engine/touches'
import { flock, perch } from '@/engine/things'
import { petals } from '@/ui/arrivals'
import { goose } from '@/locations/sweden/varmland/models'

export default defineTouches({
  arrival: petals(['#8cbf62', '#6fa653', '#b4d27a', '#578f46'], { kind: 'birch' }), found: 'accordion',
  build: (c) => flock(c, 9, (g, i) => { const b = goose(c.kit, g, i ? undefined : { coat: '#f7f4ec', belly: '#ffffff', wing: '#e6e1d6' }); return (t) => b.flap(t * 7) }, { seconds: 58, y: -2, wide: 0.8, bob: 0.7 }),
  wait: (c) => { const b = goose(c.kit, c.root, { coat: '#f7f4ec', belly: '#ffffff', wing: '#e6e1d6' }); b.scale.setScalar(1.5 * c.big); return perch(c, b, (t, still) => { b.flap(t * 9); b.fold(still) }, { up: 0.12 * 1.5 * c.big }) },
})
