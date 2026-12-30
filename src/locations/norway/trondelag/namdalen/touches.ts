import { defineTouches, gallery } from '@/engine/touches'
import { flock, lights } from '@/engine/things'
import { surface } from '@/ui/arrivals'
import { salmon } from '@/locations/norway/trondelag/namdalen/parts'

export default defineTouches({
  arrival: surface('#8cc9b4', '#1d5a52'), found: 'guitar',
  // The pool in the mountain. Somebody is doing lengths.
  under(c) {
    const { kit } = c, way = gallery(c, { from: -46, to: 46, deep: 0.2, props: null, back: '#d6eef0', floor: '#3fb4cf', high: 0.85, wide: 0.6 }), g = kit.live(c.root), who = kit.group(g)
    lights(c, way, 7, '#fff0c8', 0.75)
    kit.ball(who, '#f0c09a', 0.1, 0.18, 0.06, 0); kit.ball(who, '#d8402f', 0.105, 0.17, 0.09, 0, 0.08); kit.ball(who, '#f0c09a', 0.2, -0.05, 0.02, 0, 0.05, 0.08)
    const arms = [-1, 1].map((s) => { const a = kit.live(g, 0.06, 0.04, s * 0.09); kit.rod(a, '#f0c09a', [0, 0, 0], [0.24, 0, s * 0.02], 0.028); return a })
    c.every((t) => { const u = (t / 44) % 1, back = u > 0.5; way.put(g, 0.06 + 0.88 * (back ? 2 - 2 * u : 2 * u)); if (back) g.rotation.y += Math.PI; arms.forEach((a, i) => (a.rotation.z = -t * 4 + i * Math.PI)); g.position.y += 0.015 * Math.sin(t * 4) })
  },
  build: (c) => flock(c, 5, (g) => { const s = salmon(c.kit, g); s.scale.setScalar(1.2); return (t) => { s.tail.rotation.y = 0.5 * Math.sin(t * 5) } }, { seconds: 58, y: -5.6, wide: 1 }),
})
