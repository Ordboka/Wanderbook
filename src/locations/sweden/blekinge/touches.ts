import { defineTouches, flutter, orbit } from '@/engine/touches'
import { petals } from '@/ui/arrivals'
import { submarine } from '@/locations/sweden/blekinge/models'

export default defineTouches({
  arrival: petals(['#f7b9cd', '#fbd6e1', '#f29dba', '#fff0f4'], { size: 0.95 }), found: 'sonar',
  build: (c) => { orbit(c, (g) => { submarine(c.kit, g, 3.4) }, { seconds: 120, y: -3.4, bob: 0.25, far: 1.18 }); flutter(c, 40, ['#f7b9cd', '#fbd6e1']) },
})
