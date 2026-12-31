import { defineTouches, gallery, strewn } from '@/engine/touches'
import { walker } from '@/engine/things'
import { brush, hear } from '@/ui/arrivals'
import { TAU, dice } from '@/engine/ease'
import * as T from 'three'

export default defineTouches({
  arrival: hear('pencil', brush('#f4f2ec', ['#4d5058', '#3b3d45', '#5d6069', '#474a52'], { rows: 9 })), found: 'stone',
  // There is so much graphite in the mountain that the pencils are half finished.
  under(c) {
    const way = gallery(c, { from: -48, to: 34, deep: 0.17, fall: 0.1 })
    walker(c, way, { coat: '#c98a3a' })
    strewn(c, 14, (g, i) => {
      const p = c.kit.group(g, 0, 0, 0.05); p.rotation.set(0.35, 0, dice(i, 9) * TAU); p.scale.setScalar(1.7 * Math.max(1, c.big * 0.6))
      if (i % 3) c.kit.mesh(p, new T.IcosahedronGeometry(0.16, 0), i % 2 ? '#3a3c44' : '#565963').scale.y = 0.6
      else { c.kit.rod(p, ['#e2b23b', '#c2402f', '#3f86b0'][(i / 3) % 3 | 0], [0, 0, 0], [0, 0.42, 0], 0.045); c.kit.cone(p, '#ead2a4', 0.045, 0.1, 0, 0.42, 0, 8); c.kit.cone(p, '#2f3138', 0.016, 0.04, 0, 0.49, 0, 8) }
    }, { top: 0.36, low: 0.7 })
  },
})
