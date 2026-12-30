import { defineTouches, gallery, orbit } from '@/engine/touches'
import { lights } from '@/engine/things'
import { snowy } from '@/ui/arrivals'
import { monster } from '@/locations/sweden/jamtland/models'

export default defineTouches({
  arrival: snowy('#f4f8fb', '#bfd3e6'), found: 'steam',
  // The rink inside the mountain at Gjøvik.
  under(c) {
    const way = gallery(c, { from: -46, to: 44, deep: 0.2, props: null, back: '#4a525c', floor: '#eaf4f8', high: 0.85, wide: 0.7 })
    lights(c, way, 9, '#f2f7ff', 0.76)
    for (let i = 0; i < 4; i++) {
      const s = c.kit.live(c.root), who = c.kit.person(s, 0, 0, 0, { coat: i % 2 ? '#c2352a' : '#2f5fa8', hat: i % 2 ? '#c2352a' : '#2f5fa8', size: 1.25, turn: Math.PI / 2 })
      c.every((t) => { const u = (t / (19 + 3 * i) + i * 0.27) % 1, back = u > 0.5; way.put(s, 0.05 + 0.9 * (back ? 2 - 2 * u : 2 * u), { out: 0.12 * Math.sin(t + i * 2) }); if (back) s.rotation.y += Math.PI; who.walk(t * 2.6 + i, 0.5); who.g.rotation.x = 0.22 })
    }
  },
  build: (c) => { orbit(c, (g) => { const m = monster(c.kit, g); m.scale.setScalar(1.7); return (t) => { m.humps.forEach((h, i) => (h.position.y = 0.09 * Math.sin(t * 2 - i))); m.head.rotation.z = 0.15 * Math.sin(t) } }, { seconds: 95, y: -4.6, bob: 0.4 }) },
})
