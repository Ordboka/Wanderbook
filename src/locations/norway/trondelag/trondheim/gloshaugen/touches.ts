import { defineTouches } from '@/engine/touches'
import { scroll } from '@/ui/arrivals'

export default defineTouches({
  arrival: scroll('#1f4f8f', '#e9eef5', (c, w, h) => {
    const u = Math.min(w, h) / 12; c.strokeStyle = '#ffffff2e'; c.lineWidth = 1; for (let x = (w / 2) % u; x < w; x += u) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke() } for (let y = (h / 2) % u; y < h; y += u) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke() }
    c.translate(w / 2, h / 2 + 2 * u); c.strokeStyle = '#f2f6fb'; c.lineWidth = 2.5; c.beginPath()
    c.rect(-4.5 * u, -2.5 * u, 9 * u, 2.5 * u); c.rect(-1 * u, -5 * u, 2 * u, 5 * u); c.moveTo(-1 * u, -5 * u); c.lineTo(0, -6.6 * u); c.lineTo(u, -5 * u)
    for (const s of [-1, 1]) { c.moveTo(s * 4.5 * u, -2.5 * u); c.lineTo(s * 4 * u, -4 * u); c.lineTo(s * 3.5 * u, -2.5 * u) }
    for (const x of [-3.6, -2.6, -1.8, 1.4, 2.2, 3.2]) c.rect(x * u, -1.7 * u, 0.4 * u, 0.9 * u)
    c.stroke(); c.lineWidth = 1.3; c.beginPath(); c.moveTo(-4.5 * u, 0.8 * u); c.lineTo(4.5 * u, 0.8 * u); for (const x of [-4.5, 4.5]) { c.moveTo(x * u, 0.5 * u); c.lineTo(x * u, 1.1 * u) } c.stroke()
  }),
  found: 'radio',
})
