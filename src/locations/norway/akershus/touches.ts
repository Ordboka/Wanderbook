import { defineTouches, orbit } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { prowler } from '@/engine/critters'
import { scroll } from '@/ui/arrivals'
import { dice } from '@/engine/ease'
import { plane } from '@/locations/norway/akershus/models'

export default defineTouches({
  arrival: scroll('#f3ead2', '#c9ab78', (c, w, h) => {
    c.textAlign = 'center'; c.fillStyle = '#3a2c22'; const u = Math.min(w, h) / 14
    c.font = `italic 700 ${u * 1.5}px Georgia, serif`; c.fillText('Eidsvoll, 1814', w / 2, u * 3.2)
    for (let i = 0; i < 14; i++) { c.fillStyle = '#3a2c2266'; let x = w / 2 - u * 6; while (x < w / 2 + u * 5.6) { const d = u * (0.4 + dice(x, i)); c.fillRect(x, u * (4.4 + i * 0.52), d, u * 0.13); x += d + u * 0.22 } }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = w / 2 + s * u * (6.8 + (i % 2) * 1.2), y = u * (2.4 + i * 1.15); c.fillStyle = '#a8231f'; c.beginPath(); c.arc(x, y, u * 0.42, 0, 7); c.fill(); c.fillStyle = '#7f1512'; c.beginPath(); c.arc(x, y, u * 0.24, 0, 7); c.fill() }
  }),
  found: 'wood',
  build: (c) => { orbit(c, (g) => { const p = plane(c.kit, g); p.scale.setScalar(2.4) }, { seconds: 44, y: -2.6, bob: 0.4, far: 1.18 }) },
  // The new neighbours.
  wait: (c) => stopBy(c, prowler(c, { coat: '#8b8a86', belly: '#dedad2', size: 1.8, muzzle: 0.055, up: false }), { pace: 8 }),
})
