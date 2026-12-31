import { defineTouches } from '@/engine/touches'
import { scroll } from '@/ui/arrivals'
import { TAU } from '@/engine/ease'

export default defineTouches({
  arrival: scroll('#efe6c8', '#b98d5a', (c, w, h) => {
    const u = Math.max(w, h) / 10
    c.lineWidth = 1.4
    for (const [x, y, r, s] of [[0.28, 0.4, 3.1, 1], [0.7, 0.62, 3.6, 2], [0.62, 0.14, 2, 3], [0.08, 0.9, 2.2, 4]]) for (let i = 1; i < 12; i++) {
      c.strokeStyle = i % 4 ? '#b7793f88' : '#a0622f'; c.beginPath()
      for (let a = 0; a <= 60; a++) { const t = (a / 60) * TAU, d = r * u * (i / 12) * (1 + 0.16 * Math.sin(t * 3 + s) + 0.09 * Math.sin(t * 5 + s * 2)); c.lineTo(w * x + Math.cos(t) * d, h * y + Math.sin(t) * d * 0.75) }
      c.closePath(); c.stroke()
    }
    c.fillStyle = '#7fb6cf'; c.beginPath(); c.ellipse(w * 0.47, h * 0.5, u * 0.35, u * 1.9, 0.5, 0, 7); c.fill()
    c.strokeStyle = '#c2352a'; c.lineWidth = 4; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(0, h * 0.75); c.bezierCurveTo(w * 0.3, h * 0.9, w * 0.35, h * 0.2, w * 0.6, h * 0.35); c.bezierCurveTo(w * 0.75, h * 0.45, w * 0.8, h * 0.8, w, h * 0.7); c.stroke()
  }),
  found: 'icicle',
})
