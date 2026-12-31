import { defineTouches } from '@/engine/touches'
import { brush } from '@/ui/arrivals'

export default defineTouches({
  // The sky over the fjord, as somebody once saw it from up here.
  arrival: brush('#f3c37a', ['#d8482c', '#f09a3a', '#c9331f', '#f4bc55', '#2f5f8a', '#1f3f6a', '#d8482c'], { rows: 9 }),
  dusk: { sky: ['#c9331f', '#f4b04a'], seconds: 7 },
})
