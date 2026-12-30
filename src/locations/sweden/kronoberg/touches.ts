import { defineTouches, sink } from '@/engine/touches'
import { branches } from '@/ui/arrivals'
import { dice } from '@/engine/ease'
import * as T from 'three'

const GLASS = ['#e0452f', '#2f86c4', '#3f9a5a', '#e9b23a', '#8a4aa0', '#3fb4b4']
export default defineTouches({
  arrival: branches('#1b4233', '#3f7f5a'), found: 'rim',
  // What they blow in the forest: some of it takes off.
  build: (c) => sink(c, 16, (g, i) => { const r = 0.18 + 0.16 * dice(i, 7); c.kit.mesh(g, new T.SphereGeometry(r, 18, 12), c.kit.glass(GLASS[i % 6], 0.6)); c.kit.ball(g, '#ffffff', r * 0.16, -r * 0.4, r * 0.5, r * 0.6) }, { seconds: 46, from: -10, to: 4, sway: 0.5 }),
})
