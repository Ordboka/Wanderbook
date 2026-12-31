import { defineTouches, gallery, lantern, strewn } from '@/engine/touches'
import { lights, walker } from '@/engine/things'
import { lamp } from '@/ui/arrivals'
import { dice } from '@/engine/ease'
import { mineTrain } from '@/locations/norway/buskerud/kongsberg/models'

export default defineTouches({
  arrival: lamp('#26262c', '#dfe6ec'), found: 'coin',
  under(c) {
    const a = gallery(c, { from: -54, to: 50, deep: 0.16, fall: 0.05 }), b = gallery(c, { from: 30, to: -40, deep: 0.45, fall: 0.06 }), train = mineTrain(c.kit, c.root)
    lights(c, a, 5)
    c.every((t) => { const s = Math.min(1, (t % 28) / 22) * (a.long + 1.6); train.g.forEach((w, i) => { const k = (s - i * 0.52) / a.long; w.visible = k > 0.03 && k < 0.97; if (w.visible) a.put(w, k) }) })
    walker(c, b, { coat: '#4a5a6a' }, { seconds: 60 })
    strewn(c, 20, (g, i) => { for (let k = 0; k < 3; k++) c.kit.tube(g, c.kit.glow('#e6edf2', '#8fa3b5', 0.4), [[k * 0.06, 0, 0.02], [k * 0.06 + 0.05, 0.12, 0.09], [k * 0.06 - 0.04, 0.2 + 0.06 * dice(i, k), 0.06]], 0.018); if (!(i % 6)) lantern(c, g, 0.05, 0.1, 0.12, { color: '#dff1ff', size: 0.8, strength: 0.3 }) }, { top: 0.4, low: 0.72 })
  },
})
