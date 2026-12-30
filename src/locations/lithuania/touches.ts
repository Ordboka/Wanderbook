import { defineTouches, lantern, orbit, strewn } from '@/engine/touches'
import { perch } from '@/engine/things'
import { misty } from '@/ui/arrivals'
import { dice } from '@/engine/ease'
import * as T from 'three'
import { balloon } from '@/locations/lithuania/models'
import { stork } from '@/locations/sweden/skane/models'

export default defineTouches({
  arrival: misty('#eef0e6', '#c9d3b8'), found: 'zither',
  // Amber: old resin, with somebody in it now and then.
  under: (c) => strewn(c, 24, (g, i) => {
    const r = 0.13 + 0.15 * dice(i, 6), amber = new T.MeshStandardMaterial({ color: ['#e8952a', '#f2b23a', '#c96f1c'][i % 3], roughness: 0.15, transparent: true, opacity: 0.78, emissive: '#c96a10', emissiveIntensity: 0.3 }); g.scale.setScalar(1.3)
    c.kit.mesh(g, new T.IcosahedronGeometry(r, 1), amber, 0, 0, 0.05).scale.set(1.15, 0.8, 0.6)
    if (!(i % 3)) { c.kit.ball(g, '#2f1d10', 0.03, 0, 0, 0.09, 0.02, 0.02); for (const s of [-1, 1]) { c.kit.rod(g, '#2f1d10', [0, 0, 0.09], [s * 0.05, 0.04, 0.1], 0.005); c.kit.rod(g, '#2f1d10', [0, 0, 0.09], [s * 0.055, -0.03, 0.1], 0.005) } }
    if (!(i % 4)) lantern(c, g, 0, 0, 0.02, { color: '#ffb03a', size: 1.1, strength: 0.4 })
  }, { top: 0.06, low: 0.6 }),
  build: (c) => { for (let i = 0; i < 3; i++) orbit(c, (g) => { const b = balloon(c.kit, g, [['#fdb913', '#006a44', '#c1272d'], ['#e9553a', '#fff3da'], ['#3f86c4', '#fff3da']][i], 2); return (t) => { b.fire.scale.setScalar(0.01 + 1.2 * Math.max(0, Math.sin(t * 0.7 + i * 2) - 0.6) * 2.5) } }, { seconds: 150, y: -3 - i, at: i / 3, bob: 0.6, far: 1.14 }) },
  wait: (c) => { const s = stork(c.kit, c.root, 0.95 * c.big); return perch(c, s, (t, still) => s.spread(1 - still, t * 5), { seconds: 21, leave: 16 }) },
})
