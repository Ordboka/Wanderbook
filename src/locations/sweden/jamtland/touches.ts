import { defineTouches, mist, orbit } from '@/engine/touches'
import { hear, misty } from '@/ui/arrivals'
import { monster } from '@/locations/sweden/jamtland/models'

export default defineTouches({
  arrival: hear('cows', misty('#dfe8e6', '#a9bcbc')), found: 'cowbell',
  build: (c) => { orbit(c, (g) => { const m = monster(c.kit, g); m.scale.setScalar(1.8); return (t) => { m.humps.forEach((h, i) => (h.position.y = 0.1 * Math.sin(t * 2 - i))); m.head.rotation.z = 0.15 * Math.sin(t) } }, { seconds: 90, y: -3.6, bob: 0.4 }); mist(c, { n: 14, strength: 0.45 }) },
})
