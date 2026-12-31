import { defineTouches, gallery } from '@/engine/touches'
import { lights, shuttle } from '@/engine/things'
import { mirrors } from '@/ui/arrivals'

export default defineTouches({
  arrival: mirrors(), found: 'trumpet',
  // The railway in the mountain that nobody mentioned.
  under(c) {
    const way = gallery(c, { from: -56, to: 46, deep: 0.44, fall: -0.24, props: null, back: '#4a453f' }), { kit } = c
    lights(c, way, 7)
    shuttle(c, way, [(g) => { kit.box(g, '#d8b13a', 0.95, 0.3, 0.28, 0, 0.08, 0); kit.box(g, '#b3322a', 0.96, 0.08, 0.29, 0, 0.08, 0); kit.box(g, kit.lit('#fff0c0'), 0.7, 0.1, 0.3, 0, 0.23, 0); kit.box(g, '#5a5248', 0.98, 0.04, 0.3, 0, 0.38, 0) }], { seconds: 22, rest: 4 })
  },
})
