import { defineTouches, gallery } from '@/engine/touches'
import { lights, shuttle } from '@/engine/things'
import { bars } from '@/ui/arrivals'

export default defineTouches({
  arrival: bars(['#1f2229', '#ffffff', '#3a3f49', '#f2f2ef']), found: 'drop',
  under(c) {
    const way = gallery(c, { from: -64, to: 62, deep: 0.2, props: null, back: '#dfe3e4', floor: '#42454d' })
    lights(c, way, 10, '#fff0c4')
    shuttle(c, way, ['#d8402f', '#f0e9dc', '#2f7fc4', '#2b2d35', '#e2b23b'].map((paint) => (g) => { c.kit.car(g, paint).scale.setScalar(1.1) }), { seconds: 13, rest: 2, gap: 1.4 })
  },
})
