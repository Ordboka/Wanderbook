import type { Landmark } from '@/engine/world'
import { knarr } from './models'

/** The column of Haraldshaugen on its green mound, five leaning stones, and a Viking ship coming up the strait. */
const haugesund: Landmark = (kit, g) => {
  kit.disk(g, kit.water('#1f6684', '#6fbdcb'), 0.62, 0.05, 0, 0, 0.04, 0.6, 24)
  kit.disk(g, '#8d8a80', 0.42, 0.1, -0.1, 0, -0.14, 0.4, 14); kit.lathe(g, '#7fb05c', [[0.39, 0], [0.33, 0.1], [0.17, 0.2], [0, 0.22]], -0.1, 0.1, -0.14, 18)
  kit.box(g, '#a9a396', 0.2, 0.08, 0.2, -0.1, 0.3, -0.14); kit.disk(g, '#c9c3b4', 0.075, 0.66, -0.1, 0.37, -0.14, 0.05, 4).rotation.y = Math.PI / 4; kit.cone(g, '#c9c3b4', 0.052, 0.09, -0.1, 1.03, -0.14, 4).rotation.y = Math.PI / 4
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; kit.box(g, '#b7b2a6', 0.04, 0.12, 0.03, -0.1 + 0.33 * Math.cos(a), 0.13, -0.14 + 0.33 * Math.sin(a)) }
  const ship = knarr(kit, g); ship.scale.setScalar(0.72); ship.position.set(0.2, 0.07, 0.36); ship.rotation.y = 0.25
}
export default haugesund
