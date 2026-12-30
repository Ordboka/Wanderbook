import { fish } from '@/engine/critters'
import { defineTouches } from '@/engine/touches'
import { flock } from '@/engine/things'
import { brush } from '@/ui/arrivals'

export default defineTouches({
  arrival: brush('#f7f2e6', ['#d8573c', '#e8b93c', '#3f86b0', '#4f9a6a', '#d98a9a', '#efe6d2']), found: 'bicycle',
  build: (c) => flock(c, 7, (g) => fish(c, g, '#8a8f63', '#e9e4cf', 1.8), { seconds: 60, y: -2, wide: 1.1 }),
})
