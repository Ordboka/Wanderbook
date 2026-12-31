// Cuts land off at the edge of an island.
import type { P2 } from './kit'

/** `edge` is the rim, corner by corner, clockwise on the screen. What it returns keeps the part of an outline that is inside. */
export function clipper(edge: P2[]) {
  const cut = (ring: P2[]) => edge.reduce((out, a, i) => {
    const b = edge[(i + 1) % edge.length], side = (p: P2) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    return out.flatMap((q, k): P2[] => {
      const p = out.at(k - 1)!, s = side(p), t = side(q), hit: P2 = [p[0] + (s / (s - t)) * (q[0] - p[0]), p[1] + (s / (s - t)) * (q[1] - p[1])]
      return t >= 0 ? (s >= 0 ? [q] : [hit, q]) : s >= 0 ? [hit] : []
    })
  }, ring)
  // A bay beyond the edge leaves a line that runs along it and back again: those corners have to go.
  return (ring: P2[]) => {
    const out = cut(ring)
    for (let i = 0, calm = 0; out.length > 2 && calm < out.length; ) {
      i %= out.length
      const a = out.at(i - 1)!, b = out[i], c = out[(i + 1) % out.length], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]
      if (Math.hypot(...u) < 1e-5 || (Math.abs(u[0] * v[1] - u[1] * v[0]) < 0.01 * Math.hypot(...u) * Math.hypot(...v) && u[0] * v[0] + u[1] * v[1] < 0)) { out.splice(i, 1); i = Math.max(0, i - 1); calm = 0 } else { i++; calm++ }
    }
    // Where the shore touches itself at the edge, the smaller loop is a crumb.
    for (let i = 0; i < out.length; i++) for (let j = out.length - 1; j > i; j--) if (Math.hypot(out[i][0] - out[j][0], out[i][1] - out[j][1]) < 1e-3) { const loop = out.splice(i, j - i); if (loop.length > out.length) out.splice(0, out.length, ...loop); j = Math.min(j, out.length) }
    return out
  }
}
