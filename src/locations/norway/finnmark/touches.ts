import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { frost } from '@/ui/arrivals'
import { hold } from '@/engine/ease'
import { reindeer } from '@/locations/norway/shared'

export default defineTouches({
  arrival: frost({ tint: '#e2dcf0' }), found: 'choir', dusk: { sky: ['#6a6fc0', '#f3a6c2'], seconds: 5 },
  wait(c) {
    const g = c.kit.live(c.root), herd = ['#8a6549', '#b9a48c', '#74533c'].map((coat, i) => reindeer(c.kit, g, -i * 0.62, 0, (i % 2) * 0.3, { size: 1.15 - 0.12 * i, coat }))
    return stopBy(c, { g, walk: (k) => herd.forEach((r, i) => r.trot(k + i * 1.3)), act: (t, k) => herd.forEach((r, i) => (r.head.rotation.z = -0.8 * hold(k, 0.15 + i * 0.1, 0.3 + i * 0.1, 0.7, 0.9))) }, { turn: 0.3, pace: 6 })
  },
})
