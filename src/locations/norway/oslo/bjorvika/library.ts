import * as T from 'three'
import type { Kit, P2, Paint } from '@/engine/kit'

/** A solid between two outlines with the same number of corners, one above the other. */
export function loft(kit: Kit, p: T.Object3D, paint: Paint, low: P2[], y0: number, high: P2[], y1: number, cap = false) {
  const pos: number[] = [], n = low.length, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3()
  const mx = low.reduce((s, v) => s + v[0], 0) / n, mz = low.reduce((s, v) => s + v[1], 0) / n
  const tri = (p1: number[], p2: number[], p3: number[], up = false) => {
    a.fromArray(p1); b.fromArray(p2); c.fromArray(p3)
    const nor = b.clone().sub(a).cross(c.clone().sub(a)), out = up ? new T.Vector3(0, 1, 0) : a.clone().add(b).add(c).divideScalar(3).sub(new T.Vector3(mx, 0, mz)).setY(0)
    pos.push(...p1, ...(nor.dot(out) > 0 ? [...p2, ...p3] : [...p3, ...p2]))
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, q = [[low[i][0], y0, low[i][1]], [low[j][0], y0, low[j][1]], [high[i][0], y1, high[i][1]], [high[j][0], y1, high[j][1]]]
    tri(q[0], q[1], q[2]); tri(q[1], q[3], q[2])
    if (cap && i > 0 && j > 0) tri([high[0][0], y1, high[0][1]], q[2], q[3], true)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return kit.mesh(p, g, paint)
}
/** White uprights between two outlines, `n` on each wall. */
function ribs(kit: Kit, p: T.Object3D, low: P2[], y0: number, high: P2[], y1: number, n: number[], r: number) {
  low.forEach((v, i) => {
    const j = (i + 1) % low.length
    for (let k = 0; k < n[i]; k++) {
      const u = k / n[i], at = (o: P2[]): P2 => [o[i][0] + (o[j][0] - o[i][0]) * u, o[i][1] + (o[j][1] - o[i][1]) * u], [x, z] = at(low), [X, Z] = at(high)
      kit.rod(p, '#fbfcfb', [x, y0, z], [X, y1, Z], r)
    }
  })
}

/** The Deichman library: a glass body, and a folded top that leans out over the square. About 3.7 wide and 2.8 tall. */
export function library(kit: Kit, g: T.Object3D) {
  const foot: P2[] = [[-1.2, 0.2], [-0.7, 0.9], [1.1, 1], [1.35, -1], [-1.15, -1]]
  const neck: P2[] = [[-1.32, 0.25], [-0.78, 1.02], [1.2, 1.12], [1.42, -1.05], [-1.25, -1.05]]
  const wide: P2[] = [[-2.25, 0.5], [-0.8, 2.05], [1.5, 1.4], [1.52, -1.12], [-1.5, -1.1]]
  const lid: P2[] = [[-2.2, 0.5], [-0.8, 1.98], [1.46, 1.36], [1.48, -1.08], [-1.46, -1.06]]
  const pane = kit.glow('#ffcf8a', '#a4c8d6', 0.75)
  loft(kit, g, pane, foot, 0, neck, 1.5)
  ribs(kit, g, foot, 0, neck, 1.5, [5, 9, 9, 9, 6], 0.022)
  for (const y of [0.5, 1]) { const at = (o: number): P2[] => foot.map((v, i) => [(v[0] + (neck[i][0] - v[0]) * y / 1.5) * o, (v[1] + (neck[i][1] - v[1]) * y / 1.5) * o]); loft(kit, g, '#f4f7f6', at(1.02), y, at(1.02), y + 0.05, true) }
  loft(kit, g, '#eef3f3', neck, 1.48, wide, 1.98)
  loft(kit, g, pane, wide, 1.98, lid, 2.46)
  ribs(kit, g, wide, 1.98, lid, 2.46, [9, 10, 9, 10, 7], 0.02)
  loft(kit, g, '#ffffff', wide, 1.94, wide, 2, false)
  loft(kit, g, '#ffffff', wide, 2.44, wide, 2.54, true)
  // Zigzag skylights on the roof.
  for (let i = 0; i < 4; i++) { const m = kit.cut(g, i % 2 ? '#e3ebec' : '#f7faf9', [[-0.28, 0], [0.28, 0], [0.12, 0.26]], 1.75, -0.95 + i * 0.58, 2.54, 0); m.rotation.y = 0.08 }
  kit.box(g, '#2f4250', 0.5, 0.42, 0.06, 0.25, 0, 0.99)
}
