// Ground for the two towns: a landscape out of one function, in flat facets, like the map of the county.
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'
import { dice } from '@/engine/ease'

/** Triangles over the whole island, `step` apart. `color` gets the height, how steep it is, a random number, and where it is. */
export function terrain(kit: Kit, p: T.Object3D, r: number, height: (x: number, z: number) => number, color: (y: number, steep: number, wobble: number, x: number, z: number) => string, step = 0.32) {
  const pos: number[] = [], col: number[] = [], c = new T.Color(), n = Math.ceil(r / step), spot = (i: number, j: number) => { let x = i * step, z = j * step; const d = Math.hypot(x, z), rim = r - 0.02; if (d > rim) { x *= rim / d; z *= rim / d } return [x, height(x, z), z] }
  for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) {
    const q = [spot(i, j), spot(i + 1, j), spot(i, j + 1), spot(i + 1, j + 1)]; if (Math.hypot((i + 0.5) * step, (j + 0.5) * step) > r + step) continue
    for (const tri of (i + j) % 2 ? [[0, 2, 1], [1, 2, 3]] : [[0, 2, 3], [0, 3, 1]]) {
      const [a, b, d] = tri.map((k) => q[k]), ys = [a[1], b[1], d[1]], x = (a[0] + b[0] + d[0]) / 3, z = (a[2] + b[2] + d[2]) / 3, area = Math.abs((b[0] - a[0]) * (d[2] - a[2]) - (d[0] - a[0]) * (b[2] - a[2])); if (area < 1e-5) continue
      c.set(color((ys[0] + ys[1] + ys[2]) / 3, (Math.max(...ys) - Math.min(...ys)) / step, dice(i * 2 + tri[1], j), x, z)); for (const v of [a, b, d]) { pos.push(...v); col.push(c.r, c.g, c.b) }
    }
  }
  // The cut edge, down to the rim of the island.
  for (let i = 0; i < 120; i++) { const v = [i, i + 1].map((k) => { const a = (k / 120) * Math.PI * 2, x = Math.cos(a) * (r - 0.02), z = Math.sin(a) * (r - 0.02); return [x, height(x, z), z] }), [a, b] = v; c.set('#8a6248').multiplyScalar(0.92 + 0.16 * dice(i, 7)); for (const q of [a, b, [a[0], -0.1, a[2]], b, [b[0], -0.1, b[2]], [a[0], -0.1, a[2]]]) { pos.push(...q); col.push(c.r, c.g, c.b) } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals()
  return kit.mesh(p, g, '#ffffff')
}
/** A river through these points: how far something is from the middle of it, and where it is after a part `k`. */
export function stream(points: P2[]) {
  const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))), dots = curve.getSpacedPoints(260)
  return { curve, points, off(x: number, z: number) { let d = 1e9; for (const v of dots) d = Math.min(d, (v.x - x) ** 2 + (v.z - z) ** 2); return Math.sqrt(d) } }
}
