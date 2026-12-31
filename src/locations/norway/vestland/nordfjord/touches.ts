import { defineTouches } from '@/engine/touches'
import { hear, tiles } from '@/ui/arrivals'

export default defineTouches({
  arrival: hear('ice', tiles(150, (c, s, x) => {
    const g = c.createLinearGradient(0, 0, s, s); g.addColorStop(0, ['#cdeaf2', '#b4dcea', '#d9f0f5'][x % 3]); g.addColorStop(1, '#8fc4da'); c.fillStyle = g; c.fillRect(0, 0, s, s)
    c.strokeStyle = '#ffffffb0'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, s * (0.3 + 0.1 * x)); c.lineTo(s * 0.45, s * 0.5); c.lineTo(s, s * (0.2 + 0.12 * x)); c.moveTo(s * 0.45, s * 0.5); c.lineTo(s * 0.6, s); c.stroke()
  }, { fall: true })),
})
