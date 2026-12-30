import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { prowler } from '@/engine/critters'
import { passing } from '@/ui/arrivals'
import { dice } from '@/engine/ease'

export default defineTouches({
  arrival: passing((c, w, h, i) => {
    c.fillStyle = '#d7dee6'; c.fillRect(0, 0, w, h); c.fillStyle = '#4b4a50'; c.beginPath(); c.moveTo(0, h * 0.18); c.lineTo(w, h * 0.18); c.lineTo(w, h * 0.92); c.lineTo(0, h * 0.92); c.fill(); c.fillStyle = '#33323a'
    c.beginPath(); c.moveTo(0, h * 0.2); for (let k = 0; k <= 12; k++) c.lineTo((k / 12) * w, h * (0.02 + 0.11 * dice(k, i))); c.lineTo(w, h * 0.2); c.fill()
    for (let k = 1; k < 7; k++) { c.fillStyle = '#5f5e66'; c.fillRect((k / 7) * w - 6, h * 0.18, 12, h * 0.74) }
    c.fillStyle = '#232229'; c.fillRect(0, h * 0.9, w, h * 0.1); c.fillStyle = '#18171c'; c.fillRect(0, 0, w * 0.015, h); c.fillRect(w * 0.985, 0, w * 0.015, h)
  }),
  found: 'anvil',
  wait: (c) => stopBy(c, prowler(c, { coat: '#7d8088', belly: '#d9d8d4', size: 2, muzzle: 0.055, up: false }), { pace: 8 }),
})
