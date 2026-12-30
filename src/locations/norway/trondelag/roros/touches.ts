import { defineTouches, gallery, strewn } from '@/engine/touches'
import { cart, shuttle, stopBy, walker, windows } from '@/engine/things'
import { frost } from '@/ui/arrivals'
import { dice, ramp } from '@/engine/ease'
import * as T from 'three'
import { horse } from '@/locations/norway/trondelag/roros/parts'

export default defineTouches({
  arrival: frost(), found: 'anvil',
  under(c) {
    const a = gallery(c, { from: -50, to: 38, deep: 0.16, fall: 0.12 }), b = gallery(c, { from: 34, to: -36, deep: 0.42, fall: 0.08 })
    walker(c, a)
    shuttle(c, b, [cart(c, '#c98a4a'), cart(c, '#7fae8a')], { seconds: 26, rest: 5 })
    strewn(c, 12, (g, i) => { c.kit.mesh(g, new T.IcosahedronGeometry(0.11 + 0.08 * dice(i, 3), 0), i % 3 ? '#c0713a' : '#5fae93').scale.z = 0.5 }, { top: 0.5, low: 0.8 })
  },
  dusk: { sky: ['#2c4a86', '#e9a87c'], seconds: 4 },
  // Late in the evening the windows go dark. In one of them somebody is still writing.
  build(c) {
    const all = windows(c, 400)
    const mid = all.filter(([x, y, z]) => c.seen(x, y, z)).sort((p, q) => Math.hypot(p[0], p[2]) - Math.hypot(q[0], q[2]))[6] ?? all[0]
    let late = 0
    c.every((_, dt) => { late = c.night() > 0.95 ? late + dt : 0; if (late) c.kit.window.emissiveIntensity *= 1 - 0.93 * ramp(late, 14, 24) })
    if (mid) { const a = (c.front * Math.PI) / 180, s = c.kit.live(c.root, mid[0] + 0.3 * Math.sin(a), mid[1] + 0.05, mid[2] + 0.3 * Math.cos(a)), h = c.kit.halo(s, '#ffb85c', 2.6, 0, 0, 0, { strength: 0, always: true }); c.kit.box(s, c.kit.lit('#ffe2a0'), 0.14, 0.16, 0.02).rotation.y = a; c.every(() => { const k = ramp(late, 13, 20); s.visible = k > 0; h.material.opacity = 0.95 * k }) }
  },
  wait(c) { const h = horse(c.kit, c.root); h.scale.setScalar(1.5); return stopBy(c, { g: h, walk: (k) => h.trot(k), act: (t, k) => { h.head.rotation.z = -0.4 * Math.sin(k * Math.PI) ** 2 } }, { pace: 5 }) },
})
