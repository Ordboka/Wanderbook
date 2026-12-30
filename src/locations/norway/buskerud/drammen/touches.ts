import { defineTouches, gallery } from '@/engine/touches'
import { lights, shuttle } from '@/engine/things'
import { lamp } from '@/ui/arrivals'
import * as T from 'three'

export default defineTouches({
  arrival: lamp('#2f2a2c', '#6d6468'), found: 'foghorn',
  // Round and round, in the hill. From outside you see one car come by again and again.
  under(c) {
    const a = gallery(c, { from: -58, to: 58, deep: 0.13, fall: 0.13, props: null, back: '#4a4038', floor: '#45454d' }), b = gallery(c, { from: 56, to: -52, deep: 0.36, fall: 0.13, props: null, back: '#4a4038', floor: '#45454d' })
    lights(c, a, 9); lights(c, b, 7)
    const cars = (paint: string[]) => paint.map((p) => (g: T.Group) => { c.kit.car(g, p).scale.setScalar(1.2) })
    shuttle(c, a, cars(['#d8402f', '#f0e9dc', '#2f7fc4']), { seconds: 16, rest: 3, gap: 2.2 }); shuttle(c, b, cars(['#e2b23b', '#5a4a8a', '#3f9a5a']), { seconds: 15, rest: 4, gap: 2.2 })
  },
})
