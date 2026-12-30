import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { prowler } from '@/engine/critters'
import { boards, doors } from '@/ui/arrivals'

const WOOD = '#8f3b2a'
export default defineTouches({
  arrival: doors((c, w, h, s) => {
    boards(c, w, h, WOOD, { n: 5 })
    c.fillStyle = '#2b211d'
    for (const y of [0.16, 0.78]) { c.fillRect(s < 0 ? 0 : w * 0.25, h * y, w * 0.75, h * 0.035); c.beginPath(); c.arc(s < 0 ? w * 0.75 : w * 0.25, h * (y + 0.0175), h * 0.032, 0, 7); c.fill() }
    c.lineWidth = h * 0.012; c.strokeStyle = '#2b211d'; c.beginPath(); c.arc(s < 0 ? w * 0.9 : w * 0.1, h * 0.52, h * 0.035, 0, 7); c.stroke()
  }, { swing: true, seconds: 1.9 }),
  found: 'wood',
  wait: (c) => stopBy(c, prowler(c, { coat: '#4b4a52', belly: '#e9e4da', size: 1.7 }), { pace: 7 }),
})
