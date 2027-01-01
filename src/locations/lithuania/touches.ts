import { defineTouches, lantern, strewn } from '@/engine/touches'
import { hear, misty } from '@/ui/arrivals'
import { dice } from '@/engine/ease'
import * as T from 'three'

export default defineTouches({
  arrival: hear('storks', misty('#eef0e6', '#c9d3b8')), found: 'zither',
  // Amber: old resin, with somebody in it now and then.
  under: (c) => strewn(c, 24, (g, i) => {
    const r = 0.13 + 0.15 * dice(i, 6), amber = new T.MeshStandardMaterial({ color: ['#e8952a', '#f2b23a', '#c96f1c'][i % 3], roughness: 0.15, transparent: true, opacity: 0.78, emissive: '#c96a10', emissiveIntensity: 0.3 }); g.scale.setScalar(1.3)
    c.kit.mesh(g, new T.IcosahedronGeometry(r, 1), amber, 0, 0, 0.05).scale.set(1.15, 0.8, 0.6)
    if (!(i % 3)) { c.kit.ball(g, '#2f1d10', 0.03, 0, 0, 0.09, 0.02, 0.02); for (const s of [-1, 1]) { c.kit.rod(g, '#2f1d10', [0, 0, 0.09], [s * 0.05, 0.04, 0.1], 0.005); c.kit.rod(g, '#2f1d10', [0, 0, 0.09], [s * 0.055, -0.03, 0.1], 0.005) } }
    if (!(i % 4)) lantern(c, g, 0, 0, 0.02, { color: '#ffb03a', size: 1.1, strength: 0.4 })
  }, { top: 0.06, low: 0.6 }),
})
