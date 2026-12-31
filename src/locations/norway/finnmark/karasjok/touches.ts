import { defineTouches, lantern, strewn } from '@/engine/touches'
import { frost } from '@/ui/arrivals'
import { dice } from '@/engine/ease'
import * as T from 'three'

export default defineTouches({
  arrival: frost({ x: 0.42, y: 0.42 }), found: 'icicle',
  under: (c) => strewn(c, 26, (g, i) => { const m = c.kit.mesh(g, new T.IcosahedronGeometry(0.17 + 0.2 * dice(i, 6), 0), c.kit.glow('#e9b93a', '#8a5a10', 0.35)); m.position.z = 0.04; m.scale.z = 0.6; if (!(i % 5)) lantern(c, g, 0, 0, 0.12, { color: '#ffd76a', size: 0.9, strength: 0.35 }) }, { top: 0.05, low: 0.62 }),
})
