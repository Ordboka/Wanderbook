import type { P3 } from '@/engine/kit'
import { defineTouches, lantern, orbit } from '@/engine/touches'
import { tide } from '@/ui/arrivals'
import { dice } from '@/engine/ease'
import { whale } from '@/locations/norway/vestfold/parts'

export default defineTouches({
  arrival: tide('#3f87a6', '#ffffff', '#c9a08a'), found: 'horn',
  under(c) {
    const { kit } = c, g = c.flank(4, 0.38, 0.6), wood = '#6b4a30'; g.scale.setScalar(2.2 * Math.max(1, c.reach / 13))
    const back = kit.ball(g, '#4a3c33', 1.75, 0, 0.12, -0.3, 0.74, 0.38); back.rotation.z = 0
    for (let i = 0; i < 5; i++) { const y = -0.36 + i * 0.085, a = 0.78 + i * 0.08; kit.tube(g, i % 2 ? wood : '#5b3e28', [[-a - 0.1, y + 0.24 + i * 0.03, 0.02], [-a * 0.7, y + 0.05, 0.12], [0, y, 0.18], [a * 0.7, y + 0.05, 0.12], [a + 0.1, y + 0.24 + i * 0.03, 0.02]], 0.048) }
    for (const s of [-1, 1]) kit.tube(g, '#7d5838', Array.from({ length: 14 }, (_, i): P3 => { const a = i * 0.55, r = 0.2 * (1 - i / 17); return i < 3 ? [s * (1.12 + 0.06 * i), 0.05 + i * 0.16, 0.05] : [s * (1.2 + r * Math.cos(a)), 0.55 + r * Math.sin(a), 0.05] }), 0.034)
    kit.cut(g, '#8a6038', [[-0.24, -0.02], [0.24, -0.02], [0, 0.4]], 0.1, 0, 0, 0.17); for (let i = 0; i < 9; i++) kit.ball(g, ['#d9b23a', '#5fae93', '#c9553f'][i % 3], 0.045, -0.75 + i * 0.19, 0.06 + 0.06 * dice(i), 0.2)
    lantern(c, g, 0, 0.5, 0.22, { size: 2, strength: 0.4 })
  },
  build: (c) => { orbit(c, (g) => { const w = whale(c.kit, g, '#3a5266', 2.8); return (t) => { w.tail.rotation.z = 0.4 * Math.sin(t) } }, { seconds: 95, y: -4.2, bob: 0.6, far: 1.16 }) },
})
