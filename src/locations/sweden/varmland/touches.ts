import { defineTouches } from '@/engine/touches'
import { flock } from '@/engine/things'
import { petals } from '@/ui/arrivals'
import { goose } from '@/locations/sweden/varmland/models'

export default defineTouches({
  arrival: petals(['#8cbf62', '#6fa653', '#b4d27a', '#578f46'], { kind: 'birch' }), found: 'accordion',
  build: (c) => flock(c, 9, (g, i) => { const b = goose(c.kit, g, i ? undefined : { coat: '#f7f4ec', belly: '#ffffff', wing: '#e6e1d6' }); return (t) => b.flap(t * 7) }, { seconds: 58, y: -2, wide: 0.8, bob: 0.7 }),
})
