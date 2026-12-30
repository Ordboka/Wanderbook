import { defineTouches, sink } from '@/engine/touches'
import { canopy } from '@/ui/arrivals'
import { chute } from '@/locations/norway/vestland/parts'

export default defineTouches({
  arrival: canopy(['#d8433a', '#f2c230', '#2f7fc4']),
  build: (c) => sink(c, 3, (g, i) => { const p = chute(c.kit, g, [['#d8433a', '#f2c230'], ['#2f7fc4', '#ffffff'], ['#3f9a5a', '#f5a13a']][i], ['#2f5f8a', '#c2402f', '#5a4a8a'][i]); p.scale.setScalar(1.5); return (t) => { p.who.rotation.x = 0.16 * Math.sin(t * 1.4) } }, { seconds: 52, sway: 0.7, spin: 0.03, seed: 4, wide: 95 }),
})
