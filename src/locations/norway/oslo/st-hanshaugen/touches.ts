import { defineTouches } from '@/engine/touches'
import { petals } from '@/ui/arrivals'
import { dice } from '@/engine/ease'

export default defineTouches({
  arrival: petals(['#b79ad6', '#cbb3e4', '#9a7cc2', '#e4d6f2']), found: 'church',
  // What the church stands on. It is asleep, and has been since before the church.
  under(c) {
    const { kit } = c, g = c.flank(2, 0.36, 0.8), skin = '#4f7a4a', light = '#a9bf7a', m = kit.live(g); g.scale.setScalar(2.3 * Math.max(1, c.reach / 13))
    kit.ball(g, '#3a322d', 1.35, 0, 0, -0.35, 0.66, 0.44); for (let i = 0; i < 26; i++) kit.disk(g, '#e9b93a', 0.05, 0.015, -0.8 + 1.6 * dice(i, 1), -0.44 + 0.13 * dice(i, 2), 0.1 + 0.1 * dice(i, 3), 0.05, 10)
    kit.tube(m, skin, [[0.75, -0.18, 0.1], [0.35, -0.3, 0.2], [-0.2, -0.24, 0.22], [-0.5, 0.02, 0.18], [-0.15, 0.22, 0.12], [0.35, 0.12, 0.14], [0.6, -0.02, 0.14]], 0.13); kit.tube(m, skin, [[0.55, -0.02, 0.14], [0.85, 0.06, 0.12], [1.05, -0.12, 0.1], [0.98, -0.28, 0.12]], 0.06)
    kit.ball(m, skin, 0.2, -0.05, -0.28, 0.36, 0.12, 0.13); kit.ball(m, skin, 0.13, -0.24, -0.32, 0.38, 0.075, 0.1); kit.tube(m, '#26331f', [[-0.1, -0.24, 0.48], [-0.05, -0.265, 0.495], [0.01, -0.24, 0.485]], 0.012)
    for (let i = 0; i < 9; i++) kit.cone(m, light, 0.045, 0.12, -0.42 + i * 0.1, 0.12 + 0.13 * Math.sin(0.5 + i * 0.35), 0.2, 5); for (const s of [0, 1]) kit.cone(m, light, 0.03, 0.13, 0.05 + s * 0.07, -0.18, 0.36, 5)
    const smoke = [0, 1, 2].map(() => { const s = kit.live(g); kit.ball(s, '#cfcac4', 0.05); return s })
    c.every((t) => { m.scale.y = 1 + 0.03 * Math.sin(t * 1.1); smoke.forEach((s, i) => { const k = (t / 5 + i / 3) % 1; s.position.set(-0.36 - 0.18 * k, -0.28 + 0.5 * k, 0.42); s.scale.setScalar(Math.max(0.01, Math.sin(k * Math.PI)) * (0.5 + k)) }) })
  },
})
