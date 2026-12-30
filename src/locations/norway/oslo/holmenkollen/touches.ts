import { defineTouches, sink } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { snowy } from '@/ui/arrivals'

export default defineTouches({
  arrival: snowy(), found: 'cowbell',
  build(c) {
    const { kit } = c
    sink(c, 2, (g, i) => { const j = kit.live(g), who = kit.person(j, 0, 0, 0, { coat: i ? '#2f5fa8' : '#d8402f', hat: i ? '#f2c230' : '#ffffff', size: 1.5 }); who.g.rotation.x = 1.05; who.armL.rotation.x = who.armR.rotation.x = 0.35; for (const s of [-1, 1]) { const ski = kit.box(j, '#f2c230', 0.07, 0.02, 1.2, s * 0.12, -0.02, 0.3); ski.rotation.set(-0.12, s * 0.16, 0) } }, { seconds: 26, spin: 0.012, sway: 0.15, wide: 60, seed: 3 })
  },
  // One ski, without anybody on it.
  wait: (c) => { const g = c.kit.live(c.root); c.kit.box(g, '#d8402f', 1.1, 0.03, 0.09, 0, 0.03, 0); c.kit.tube(g, '#d8402f', [[0.53, 0.045, 0], [0.63, 0.07, 0], [0.7, 0.14, 0]], 0.04); c.kit.box(g, '#2b2d35', 0.18, 0.06, 0.08, 0, 0.05, 0); g.scale.setScalar(1.2); return stopBy(c, { g }, { come: 3, stay: 0, cues: [[0.2, () => c.sound.hiss({ from: 1800, to: 900, dur: 1.6, vol: 0.05 })]] }) },
})
