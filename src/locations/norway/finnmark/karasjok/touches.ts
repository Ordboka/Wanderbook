import { defineTouches, lantern, strewn } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { frost } from '@/ui/arrivals'
import { dice, hold } from '@/engine/ease'
import * as T from 'three'
import { reindeer } from '@/locations/norway/shared'

export default defineTouches({
  arrival: frost({ x: 0.42, y: 0.42 }), found: 'icicle',
  under: (c) => strewn(c, 26, (g, i) => { const m = c.kit.mesh(g, new T.IcosahedronGeometry(0.17 + 0.2 * dice(i, 6), 0), c.kit.glow('#e9b93a', '#8a5a10', 0.35)); m.position.z = 0.04; m.scale.z = 0.6; if (!(i % 5)) lantern(c, g, 0, 0, 0.12, { color: '#ffd76a', size: 0.9, strength: 0.35 }) }, { top: 0.05, low: 0.62 }),
  wait(c) { const r = reindeer(c.kit, c.root, 0, 0, 0, { size: 1.5, coat: '#e9e2d6' }); return stopBy(c, { g: r, walk: (k) => r.trot(k), act: (t, k) => { r.head.rotation.z = -0.9 * hold(k, 0.1, 0.3, 0.75, 0.95) } }, { pace: 6 }) },
})
