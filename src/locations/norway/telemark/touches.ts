import type { P3 } from '@/engine/kit'
import { defineTouches, orbit } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { brush } from '@/ui/arrivals'
import { monster } from '@/locations/sweden/jamtland/models'
import { cow } from '@/locations/norway/rogaland/parts'

export default defineTouches({
  arrival: brush('#f3e6c8', ['#b5392b', '#2f5f7a', '#d99a35', '#3f7a52', '#b5392b', '#2f5f7a']), found: 'hardanger',
  // The volcano under the fields is quiet, and has been for a very long time. It is only warm in here.
  under(c) {
    const { kit } = c
    for (const [turn, deep, r] of [[-6, 0.3, 1], [-18, 0.6, 0.6], [14, 0.58, 0.55]]) {
      const g = c.flank(turn, deep, -0.05); kit.ball(g, '#5a2f28', r * 1.35, 0, 0, 0, r * 1.05, 0.16); kit.ball(g, kit.lit('#e8622c'), r, 0, 0, 0.09, r * 0.72, 0.1); kit.ball(g, kit.lit('#ffc44a'), r * 0.55, 0, -0.03, 0.15, r * 0.36, 0.07)
      const h = kit.halo(g, '#ff8a3a', r * 5, 0, 0, 0.25, { strength: 0.6, always: true }); c.every((t) => { h.material.opacity = 0.45 + 0.15 * Math.sin(t * 0.8 + deep * 9) })
    }
    const pipe = [0.02, 0.1, 0.2, 0.3].map((d, i): P3 => { const f = c.flank(-6 + (i % 2) * 3, d, 0.02); f.removeFromParent(); return f.position.toArray() }); kit.tube(c.root, kit.lit('#d9502a'), pipe, 0.09)
  },
  build: (c) => { orbit(c, (g) => { const m = monster(c.kit, g); m.scale.setScalar(1.6); return (t) => { m.humps.forEach((h, i) => (h.position.y = 0.09 * Math.sin(t * 2 - i))); m.head.rotation.z = 0.15 * Math.sin(t) } }, { seconds: 90, y: -4.8, bob: 0.4 }) },
  wait(c) { const o = cow(c.kit, c.root, 0, 0, 0); o.g.scale.setScalar(1.5); return stopBy(c, { g: o.g, walk: (k) => { o.g.rotation.z = 0.03 * Math.sin(k) }, act: (t, k) => { o.head.rotation.z = -0.4 * Math.sin(k * Math.PI) ** 2 } }, { pace: 8 }) },
})
