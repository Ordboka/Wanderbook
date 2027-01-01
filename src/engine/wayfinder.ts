// Finds ways over a height map.
import type { P2 } from './kit'

type Ground = (x: number, z: number) => number

/** The easiest way over land from place to place: rather far than steep, and never through water. For roads and rails on real ground. */
export function wayfinder(height: Ground, reach: number, step: number, { steep = 14, high = 0.6, wet = 40, inside = (x: number, z: number) => Math.hypot(x, z) < reach } = {}) {
  const n = Math.ceil(reach / step), row = 2 * n + 1, ys = Float32Array.from({ length: row * row }, (_, k) => { const x = ((k % row) - n) * step, z = (Math.floor(k / row) - n) * step; return inside(x, z) ? height(x, z) : NaN })
  const near = (x: number, z: number) => (Math.round(z / step) + n) * row + Math.round(x / step) + n
  return (from: P2, to: P2): P2[] => {
    const start = near(...from), goal = near(...to), cost = new Float64Array(row * row).fill(Infinity), back = new Int32Array(row * row).fill(-1), heap: [number, number][] = [[0, start]]
    cost[start] = 0
    while (heap.length) {
      const [c, k] = heap[0], last = heap.pop()!
      if (heap.length) { let i = 0; for (;;) { let j = 2 * i + 1; if (j >= heap.length) break; if (j + 1 < heap.length && heap[j + 1][0] < heap[j][0]) j++; if (heap[j][0] >= last[0]) break; heap[i] = heap[j]; i = j } heap[i] = last }
      if (k === goal) break
      if (c > cost[k]) continue
      const x = k % row, z = Math.floor(k / row)
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const a = x + dx, b = z + dz, m = b * row + a
        if ((!dx && !dz) || a < 0 || b < 0 || a >= row || b >= row || Number.isNaN(ys[m])) continue
        const long = Math.hypot(dx, dz), up = Math.abs(ys[m] - ys[k]) / step, next = c + long * (1 + high * Math.max(0, ys[m]) + (ys[m] < 0.02 ? wet : 0)) + steep * up * up
        if (next < cost[m]) { cost[m] = next; back[m] = k; heap.push([next, m]); let i = heap.length - 1; while (i) { const h = (i - 1) >> 1; if (heap[h][0] <= heap[i][0]) break; [heap[h], heap[i]] = [heap[i], heap[h]]; i = h } }
      }
    }
    const way: P2[] = []
    for (let k = goal; k >= 0; k = back[k]) way.unshift([((k % row) - n) * step, (Math.floor(k / row) - n) * step])
    // Every third step is enough for a soft line.
    const some = way.filter((_, i) => i % 3 === 0 && i > 0 && i < way.length - 1)
    return [from, ...some, to]
  }
}
