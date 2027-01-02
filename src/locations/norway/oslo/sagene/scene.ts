import { defineScene } from '@/core/types'
import place from './location'
import { terrain } from './terrain'
import { buildings } from './buildings'
import { inhabitants } from './inhabitants'
import { townShows } from './townShows'
import { riverShows } from './riverShows'

export default defineScene(place, {
  view: { yaw: -3, pitch: 36, distance: 56, target: [-0.4, 0.4, 0.5], portrait: { yaw: -6, pitch: 44, distance: 54, target: [-0.6, 1.6, -2] } },
  build(world) {
    const land = terrain(world)
    const town = buildings(world, land)
    const life = inhabitants(world, town)
    townShows(world, life)
    riverShows(world, life)
  },
})
