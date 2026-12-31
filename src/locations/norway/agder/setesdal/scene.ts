import { defineScene } from '@/core/types'
import { AWAY, R, RIM } from './land'
import place from './location'
import { FAR, YAW } from './models'
import { nature } from './nature'
import { north } from './north'
import { south } from './south'

export default defineScene(place, {
  // From the east, a little above the hills: the south and its lake to the left, the snow of Hovden to the right.
  view: { yaw: YAW, pitch: 42, distance: FAR, target: [-0.8, -0.3, 1], portrait: { yaw: 14, pitch: 44, distance: 46, target: [0, 0.4, 0.6] } },
  outside: {},
  north: -AWAY,
  sky: { day: ['#58a9e0', '#e6f4f8'] },
  air: ['river', 'birds', 'bells'],
  nearby: { fiddle: 'fiddle', silver: 'silversmith', gems: 'troll', bjoren: 'steamer', hovden: 'skis', lice: 'loom' },
  build(world) {
    world.kit.island(world.root, { r: R, ...RIM, top: '#7fb35f', soil: '#7d5f47', rock: '#6f7378' })
    nature(world)
    north(world)
    south(world)
  },
})
