import type { Landmark } from '@/engine/world'
import { villa } from './villa'

const alesund: Landmark = (kit, g) => {
  g.rotation.y = 0.2
  const m = kit.group(g); m.scale.setScalar(0.43)
  kit.box(m, '#a9a294', 0.84, 0.12, 1, -0.53, -0.02, 0); kit.box(m, '#a9a294', 0.84, 0.12, 1, 0.53, -0.02, 0)
  kit.box(m, '#2f7fa6', 0.3, 0.05, 1.05, 0, 0, 0.02)
  for (const [x, c, t] of [[-0.55, '#f0c763', 1], [0.55, '#e79a86', -1]] as [number, string, 1 | -1][]) villa(kit, m, c, x, -0.02, { w: 0.72, d: 0.72, h: 1, y: 0.08, turret: t, floors: 2, plain: true, dome: '#4f9c86' }).userData.live = false
  kit.box(m, '#c8372d', 0.12, 0.07, 0.34, 0, 0.05, 0.3)
}
export default alesund
