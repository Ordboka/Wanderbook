import { defineTouches } from '@/engine/touches'
import { tiles } from '@/ui/arrivals'

export default defineTouches({
  arrival: tiles(110, (c, s, x) => {
    c.fillStyle = '#f3ecd8'; c.fillRect(0, 0, s, s); c.translate(s / 2, s / 2)
    for (const [r, paint] of [[0.5, '#1f6f86'], [0.36, '#f3ecd8'], [0.29, ['#d9983a', '#b8432f', '#2f8a6a'][x % 3]]] as [number, string][]) { c.fillStyle = paint; for (const a of [0, Math.PI / 4]) { c.save(); c.rotate(a); const d = r * s * 0.7071; c.fillRect(-d, -d, d * 2, d * 2); c.restore() } }
  }),
  found: 'zither',
})
