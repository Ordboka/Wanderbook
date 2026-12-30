import { defineTouches, gallery } from '@/engine/touches'
import { lights, shuttle, stopBy } from '@/engine/things'
import { prowler } from '@/engine/critters'
import { doors } from '@/ui/arrivals'
import { railcar } from '@/locations/norway/vehicles'

export default defineTouches({
  arrival: doors((c, w, h, s) => {
    c.fillStyle = '#e4e2dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9c6be'; c.fillRect(0, h * 0.7, w, h * 0.3); c.fillStyle = '#c8402e'; c.fillRect(0, h * 0.655, w, h * 0.045)
    const x = w * (s < 0 ? 0.24 : 0.12), g = c.createLinearGradient(0, h * 0.1, w, h * 0.6); g.addColorStop(0, '#3a4a58'); g.addColorStop(0.5, '#5f7484'); g.addColorStop(1, '#2f3c48'); c.fillStyle = g
    c.beginPath(); c.roundRect(x, h * 0.1, w * 0.64, h * 0.5, h * 0.05); c.fill(); c.strokeStyle = '#8f8c86'; c.lineWidth = h * 0.012; c.stroke()
    c.fillStyle = '#26262b'; c.fillRect(s < 0 ? w - h * 0.018 : 0, 0, h * 0.018, h)
  }, { seconds: 1.7, wait: 0.2 }),
  found: 'tram',
  under(c) {
    const way = gallery(c, { from: -62, to: 60, deep: 0.17, bend: 0.06, props: null, back: '#d9d2c2', floor: '#4a4a52', high: 0.8 })
    lights(c, way, 9, '#fff2d0', 0.7)
    shuttle(c, way, [0, 0, 0].map(() => (g) => railcar(c.kit, g, 'metro', { len: 0.95, h: 0.36, w: 0.3 })), { seconds: 12, rest: 7, gap: 1 })
  },
  // They call it Tigerstaden, the city of tigers. Usually nobody sees one.
  wait: (c) => stopBy(c, prowler(c, { coat: '#ef8f2f', belly: '#fff3de', stripes: '#2b2126', size: 2.3, up: false }), { pace: 6, come: 8, stay: 6 }),
})
