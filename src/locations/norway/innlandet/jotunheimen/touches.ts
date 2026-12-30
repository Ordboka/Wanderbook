import { defineTouches } from '@/engine/touches'
import { hops, stopBy } from '@/engine/things'
import { scroll } from '@/ui/arrivals'
import { TAU, hold } from '@/engine/ease'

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
  // Small, and furious.
  wait(c) {
    const { kit } = c, g = kit.live(c.root), b = kit.live(g)
    kit.ball(b, '#c98a3f', 0.14, 0, 0.11, 0, 0.095, 0.095); kit.ball(b, '#2e2620', 0.11, 0.04, 0.155, 0, 0.065, 0.075); kit.ball(b, '#f1e4c8', 0.1, 0.05, 0.07, 0, 0.055, 0.085); for (const s of [-1, 1]) { kit.ball(b, '#0f0d10', 0.014, 0.145, 0.15, s * 0.045); kit.ball(b, '#8a5a2c', 0.022, 0.06, 0.215, s * 0.06) }
    g.scale.setScalar(1.7)
    return stopBy(c, { g, walk: (k) => { b.position.y = 0.05 * Math.abs(Math.sin(k)); b.rotation.set(0, 0, 0) }, act(t, k) { if (k > 0 && k < 1) { b.position.y = 0.22 * hops(t - 0.5, 9); b.rotation.z = 0.5 * hold(k, 0.05, 0.15, 0.85, 0.95); b.rotation.x = 0.2 * Math.sin(t * 22) * hold(k, 0.05, 0.15, 0.85, 0.95) } } }, { pace: 14, come: 4, turn: 1 })
  },
})
