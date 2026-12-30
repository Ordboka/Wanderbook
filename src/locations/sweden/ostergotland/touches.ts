import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { roller } from '@/engine/critters'
import { boards, doors } from '@/ui/arrivals'

export default defineTouches({
  // The gates of a lock.
  arrival: doors((c, w, h, s) => { boards(c, w, h, '#4a4038', { n: 9 }); c.fillStyle = '#2f2823'; for (const y of [0.1, 0.36, 0.62]) c.fillRect(0, h * y, w, h * 0.055); c.fillStyle = '#e9e4d6'; c.fillRect(0, 0, w, h * 0.035); const g = c.createLinearGradient(0, h * 0.7, 0, h); g.addColorStop(0, '#3f7f8f00'); g.addColorStop(0.15, '#3f7f8fcc'); g.addColorStop(1, '#25586a'); c.fillStyle = g; c.fillRect(0, h * 0.7, w, h * 0.3); c.fillStyle = '#d9d2c0'; c.fillRect(s < 0 ? w - 10 : 0, 0, 10, h) }, { swing: true, seconds: 2 }),
  found: 'tram',
  wait: (c) => stopBy(c, roller(c, 0.2, (p) => { c.kit.ball(p, '#fbfaf5', 0.2); for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) c.kit.ball(p, '#25262d', 0.07, x * 0.145, y * 0.145, z * 0.145) }, 0.8), { swims: true, pace: 1, stay: 0, come: 5 }),
})
