import { defineTouches, lamplighter, orbit } from '@/engine/touches'
import { stopBy, windows } from '@/engine/things'
import { passer } from '@/engine/critters'
import { parcel } from '@/ui/arrivals'
import { hold } from '@/engine/ease'
import { reindeer } from '@/locations/norway/shared'

export default defineTouches({
  arrival: parcel(), found: 'icicle',
  build(c) {
    // Father Christmas lives here. He has to practise.
    orbit(c, (g) => {
      const team = [0.95, 0.35].map((x) => reindeer(c.kit, g, x, 0, 0, { size: 1, nose: x > 0.9 ? '#e0322c' : undefined })), { kit } = c
      kit.cut(g, '#b3202c', [[-1.05, 0.1], [-0.35, 0.1], [-0.28, 0.28], [-0.7, 0.26], [-0.85, 0.52], [-1.1, 0.55]], 0.4); for (const z of [-0.17, 0.17]) kit.tube(g, '#e2b23b', [[-1.15, 0.03, z], [-0.4, 0.02, z], [-0.2, 0.08, z], [-0.16, 0.22, z]], 0.018)
      kit.person(g, -0.72, 0.18, 0, { coat: '#c2202c', hat: '#c2202c', size: 0.95, turn: Math.PI / 2 }); kit.ball(g, '#8a5a34', 0.2, -1, 0.5, 0, 0.24); kit.rod(g, '#5a3a28', [-0.3, 0.24, 0], [0.9, 0.32, 0], 0.012)
      g.scale.setScalar(1.3)
      return (t) => { team.forEach((r, i) => r.trot(t * 6 + i)); g.rotation.z = 0.08 * Math.sin(t * 0.9) }
    }, { seconds: 52, y: -2.4, bob: 0.8 })
    const lit = windows(c, 45), colours = ['#ff5a4a', '#ffd25a', '#5ad07a', '#5aa9ff']
    colours.forEach((color, i) => lamplighter(c, lit.filter((_, k) => k % 4 === i), { color, size: 0.75, from: 0.1 + i * 0.05 }))
  },
  wait(c) { return stopBy(c, passer(c, { coat: '#8d9098', trousers: '#5a5f6a', hat: '#c2202c', size: 1.1 }, (who, t, k) => { who.armR.rotation.x = -2.6 * hold(k, 0.15, 0.3, 0.7, 0.85); who.armR.rotation.z = 0.4 * Math.sin(t * 9) }), { pace: 9, turn: 1 }) },
})
