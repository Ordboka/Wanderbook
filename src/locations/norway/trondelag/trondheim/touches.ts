import { defineTouches } from '@/engine/touches'
import { hear, tiles } from '@/ui/arrivals'

export default defineTouches({
  arrival: hear('glass', tiles(96, (c, s, x, y) => {
    c.fillStyle = ['#2f4f9a', '#a3283a', '#d9a63a', '#2f7f6a', '#5a3a86', '#3f86c4'][(x * 2 + y * 3) % 6]; c.fillRect(0, 0, s, s)
    const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s * 0.7); g.addColorStop(0, '#ffffff66'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, s, s)
    c.strokeStyle = '#211d24'; c.lineWidth = s * 0.07; c.strokeRect(0, 0, s, s); c.beginPath(); c.arc(s / 2, s / 2, s * 0.28, 0, 7); c.moveTo(0, s / 2); c.lineTo(s * 0.22, s / 2); c.moveTo(s * 0.78, s / 2); c.lineTo(s, s / 2); c.stroke()
  })),
  found: 'church',
})
