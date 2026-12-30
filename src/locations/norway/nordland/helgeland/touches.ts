import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { duck } from '@/engine/critters'
import { porthole } from '@/ui/arrivals'
import { dice } from '@/engine/ease'

// In through the hole in Torghatten.
export default defineTouches({
  arrival: porthole((c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#8d8780'); g.addColorStop(1, '#57534f'); c.fillStyle = g; c.fillRect(0, 0, w, h)
    for (let i = 0; i < 60; i++) { c.fillStyle = dice(i, 5) > 0.5 ? '#ffffff14' : '#00000018'; const x = dice(i, 1) * w, y = dice(i, 2) * h, s = (0.06 + 0.14 * dice(i, 3)) * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y + s * 0.3); c.lineTo(x + s * 0.5, y + s * 0.8); c.fill() }
  }, '#4a4642', { bolts: 0 }),
  found: 'stone',
  wait(c) {
    const g = c.kit.live(c.root), all = [1, 0.5, 0.5, 0.5, 0.5].map((size, i) => { const d = duck(c.kit, g, { coat: i ? '#7b6a55' : '#8c6d4c', head: i ? '#7b6a55' : '#7b5e40', bill: '#6f7a6a', size: size * 1.5 }); d.position.x = i ? -0.18 - i * 0.2 : 0; return d })
    return stopBy(c, { g, walk: (k) => all.forEach((d, i) => d.waddle(k + i)) }, { swims: true, pace: 12, turn: 0.35 })
  },
})
