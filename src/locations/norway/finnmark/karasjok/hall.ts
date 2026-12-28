import * as T from 'three'
import type { Kit } from '@/engine/kit'

/** The plenary hall of the Sámi Parliament: a lavvu of larch, cut in two, with light in the gap. 3 high, 2.3 wide. */
export function hall(kit: Kit, p: T.Object3D, x = 0, y = 0, z = 0, turn = 0) {
  const g = kit.group(p, x, y, z)
  g.rotation.y = turn
  const half = (r: number, h: number, dx: number, side: number, c: string) => {
    const geo = new T.CylinderGeometry(r * 0.13, r, h, 14, 1, false, side > 0 ? 0 : Math.PI, Math.PI).translate(0, h / 2, 0)
    kit.mesh(g, geo, c, dx * side, 0, 0)
    // Upright laths, so that it reads as wood.
    for (let i = 0; i < 9; i++) { const a = side * ((i + 0.5) / 9) * Math.PI, s = Math.sin(a), k = Math.cos(a); kit.rod(g, i % 2 ? '#8f755a' : '#c2a580', [dx * side + s * (r + 0.01), 0, k * (r + 0.01)], [dx * side + s * (r * 0.13 + 0.01), h, k * (r * 0.13 + 0.01)], 0.018) }
  }
  half(1.08, 3.05, 0.09, 1, '#a98a68'); half(1.08, 2.7, 0.09, -1, '#9c7f60')
  kit.cut(g, kit.glow('#ffc766', '#e6d3a6', 1.5), [[-1.06, 0], [1.06, 0], [0.16, 2.72], [-0.16, 2.72]], 0.17).rotation.y = Math.PI / 2
  return g
}
