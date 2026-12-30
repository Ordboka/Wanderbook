import { defineTouches } from '@/engine/touches'
import { ashore, stopBy } from '@/engine/things'
import { roller } from '@/engine/critters'
import { part } from '@/engine/ease'

export default defineTouches({
  found: 'choir', dusk: { sky: ['#3a3a86', '#f2a05a'], seconds: 7 },
  // The last of April: one bonfire after the other, all the way round.
  build(c) {
    for (let i = 0; i < 11; i++) {
      const g = c.kit.live(c.root, ...ashore(c, -80 + i * 16)), on = 0.1 + 0.075 * i; g.scale.setScalar(c.big * 0.9)
      for (let k = 0; k < 6; k++) c.kit.rod(g, '#6b4a32', [0.17 * Math.cos(k * 1.05), 0, 0.17 * Math.sin(k * 1.05)], [0.02 * Math.cos(k), 0.3, 0.02 * Math.sin(k)], 0.02)
      const f = c.kit.live(g, 0, 0.04, 0), h = c.kit.halo(f, '#ff8a2e', 2.6, 0, 0.3, 0, { strength: 0.8, always: true }); c.kit.cone(f, c.kit.lit('#ff7a2a'), 0.15, 0.5, 0, 0, 0, 7); c.kit.cone(f, c.kit.lit('#ffd45a'), 0.085, 0.32, 0, 0, 0.05, 7)
      c.every((t) => { const k = part(c.night(), on, on + 0.12); f.visible = k > 0; f.scale.set(k, k * (1 + 0.16 * Math.sin(t * 9 + i * 2)), k); h.material.opacity = k * (0.7 + 0.1 * Math.sin(t * 11 + i)) })
    }
  },
  // Somebody has lost a white cap.
  wait: (c) => stopBy(c, roller(c, 0.18, (p) => { c.kit.disk(p, '#ffffff', 0.2, 0.09, 0, 0, 0, 0.25, 20); c.kit.disk(p, '#1d1d26', 0.19, 0.07, 0, -0.06, 0, 0.19, 20); c.kit.ball(p, '#1d1d26', 0.15, 0.13, -0.05, 0, 0.014, 0.12) }, 0.7), { swims: true, pace: 0.8, stay: 0, come: 5 }),
})
