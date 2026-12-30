import { defineTouches, gallery, lantern, orbit } from '@/engine/touches'
import { cart, shuttle, stopBy, walker } from '@/engine/things'
import { frost } from '@/ui/arrivals'
import { dice } from '@/engine/ease'
import * as T from 'three'
import { polarBear } from '@/locations/norway/svalbard/animals'

export default defineTouches({
  arrival: frost({ tint: '#e4f1fa', x: 0.5, y: 0.55 }), found: 'icicle', clouds: '#eaf3fa',
  // Above: the seeds, behind a door with a light. Below: the coal, which is why anybody came at all.
  under(c) {
    const a = gallery(c, { from: -44, to: 30, deep: 0.13, props: null, back: '#dfe9ee', floor: '#b9c6cc', high: 0.8 }), b = gallery(c, { from: 40, to: -30, deep: 0.42, fall: 0.06 })
    for (let i = 0; i < 9; i++) {
      const g = c.kit.group(c.root); a.put(g, 0.06 + i * 0.11, { out: -0.08, ahead: false })
      for (const y of [0.05, 0.27, 0.49]) { c.kit.box(g, '#8b98a0', 0.66, 0.02, 0.16, 0, y, 0); for (let k = 0; k < 4; k++) c.kit.box(g, ['#2f7fc4', '#3f9a5a', '#e2b23b', '#c9553f', '#e9e4d6'][(i + k + Math.round(y * 9)) % 5], 0.13, 0.15, 0.13, -0.24 + k * 0.16, y + 0.02, 0) }
    }
    const door = c.kit.group(c.root); a.put(door, 0.985, { up: 0.4, ahead: false, out: 0.12 }); lantern(c, door, 0, 0, 0, { color: '#7fe3ff', size: 2.4, strength: 0.9 })
    walker(c, a, { coat: '#d8402f', hat: '#2f5f8a' }, { light: '' })
    shuttle(c, b, [cart(c, '#2a292e'), cart(c, '#2a292e'), cart(c, '#2a292e')], { seconds: 24, rest: 5 })
  },
  build: (c) => { for (let i = 0; i < 6; i++) orbit(c, (g) => { const f = c.kit.mesh(g, new T.CylinderGeometry(0.7 + 0.5 * dice(i, 1), 0.55, 0.22, 7), '#f4fafc'); f.rotation.y = i; c.kit.mesh(g, new T.CylinderGeometry(0.55, 0.3, 0.4, 7), '#9fd3e4', 0, -0.28, 0) }, { seconds: 240, y: -2.2 - dice(i, 4), at: i / 6 + 0.05, far: 1.14, bob: 0.12 }) },
  wait: (c) => stopBy(c, polarBear(c.kit, c.root, 0, 0, 0, { size: 1.05 }), { pace: 5, stay: 6 }),
})
