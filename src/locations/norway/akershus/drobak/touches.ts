import { defineTouches, lamplighter } from '@/engine/touches'
import { windows } from '@/engine/things'
import { parcel } from '@/ui/arrivals'

export default defineTouches({
  arrival: parcel(), found: 'icicle',
  build(c) {
    const lit = windows(c, 45), colours = ['#ff5a4a', '#ffd25a', '#5ad07a', '#5aa9ff']
    colours.forEach((color, i) => lamplighter(c, lit.filter((_, k) => k % 4 === i), { color, size: 0.75, from: 0.1 + i * 0.05 }))
  },
})
