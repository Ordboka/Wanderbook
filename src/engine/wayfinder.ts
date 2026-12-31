// Finds ways over a height map: over land for roads and rails, and over water for ships.
import * as T from 'three'
import { ramp, smooth } from './ease'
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

/** A way over water: one leg from every node to the next. A node is a port, or the rim of the map, where it has no name. */
export interface Lane { legs: T.CatmullRomCurve3[]; nodes: (string | null)[] }
/** Somewhere to call at, or without a name only to pass. The last and the first may be at the rim. */
export type Mark = [x: number, z: number, port?: string]

/** Finds the way for a ship: clear of the shore by `room` where there is room, and round everything in `keep`. */
export function pilot(height: Ground, { reach = 24, step = 0.15, room = 0.26, inside = (x: number, z: number) => Math.hypot(x, z) < reach, keep = [] as [x: number, z: number, r: number][] } = {}) {
  const wet = (x: number, z: number) => height(x, z) < -0.01 && keep.every(([a, b, r]) => Math.hypot(x - a, z - b) > r)
  const clear = (x: number, z: number, r: number) => [0, 1, 2, 3, 4, 5, 6, 7].every((i) => wet(x + r * Math.cos(i * 0.785), z + r * Math.sin(i * 0.785)))
  const steer = wayfinder((x, z) => (!wet(x, z) ? 6 : !clear(x, z, room / 2) ? 1.2 : clear(x, z, room) ? 0 : 0.35), reach, step, { steep: 0, high: 9, wet: 0, inside })
  /** The nearest water to lie in. */
  const afloat = ([x, z]: Mark): P2 => { for (const r of [room, room / 2, 0]) for (let i = 0; i < 400; i++) { const a = i * 2.4, d = 0.045 * Math.sqrt(i), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (wet(u, v) && clear(u, v, r)) return [u, v] } return [x, z] }
  return (...marks: Mark[]): Lane => {
    const ends = marks.map((_, i) => i).filter((i) => !i || i === marks.length - 1 || marks[i][2]), at = marks.map((m, i) => (inside(m[0], m[1]) && (m[2] || (i && i < marks.length - 1)) ? afloat(m) : [m[0], m[1]] as P2))
    const legs = ends.slice(1).map((end, n) => {
      let way: P2[] = []
      for (let i = ends[n]; i < end; i++) way.push(...steer(at[i], at[i + 1]).slice(i > ends[n] ? 1 : 0))
      // The steps of the grid are smoothed out, as long as there is water under her.
      for (let k = 0; k < 14; k++) way = way.map((p, i) => { if (!i || i === way.length - 1) return p; const [a, b] = [way[i - 1], way[i + 1]], q: P2 = [(a[0] + b[0] + 2 * p[0]) / 4, (a[1] + b[1] + 2 * p[1]) / 4]; return clear(...q, room / 2) || !clear(...p, room / 2) ? q : p })
      return new T.CatmullRomCurve3(way.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal')
    })
    return { legs, nodes: ends.map((i) => marks[i][2] ?? null) }
  }
}

/** The everyday round of a ship: along her lane and back, with a while in every port. In the last port she turns round. At the rim she sails out of the map, and comes in again after a while. */
export function round(g: T.Object3D, { legs, nodes }: Lane, { speed = 0.4, wait = 5, size = 1, late = 0 } = {}) {
  const v = new T.Vector3(), d = new T.Vector3(), last = legs.length - 1, trips = [...legs.keys(), ...[...legs.keys()].reverse().map((i) => ~i)]
  const plan: { from: number; till: number; go: number }[] = []; let all = 0
  for (const go of trips) { const long = legs[go < 0 ? ~go : go].getLength() / speed + 2; plan.push({ from: all, till: all + long, go }); all += long + wait }
  return (t: number) => {
    const u = (t + late) % all, n = plan.findLastIndex((p) => u >= p.from), { from, till, go } = plan[n], back = go < 0, i = back ? ~go : go, leg = legs[i], long = leg.getLength(), T0 = till - from
    // Slow away from a quay and slow up to one, but at full speed over the rim.
    const a = nodes[back ? i + 1 : i], b = nodes[back ? i : i + 1], s = Math.min(1, (u - from) / T0), k = a && b ? s + (smooth(s) - s) * Math.min(1, 3 / long) : s, w = back ? 1 - k : k
    leg.getPointAt(w, v); leg.getTangentAt(w, d); if (back) d.negate()
    g.position.set(v.x, 0.012 * Math.sin(t * 1.7), v.z)
    let turn = Math.atan2(-d.z, d.x)
    const rest = ramp(u, till, till + wait), next = plan[(n + 1) % plan.length].go, to = next < 0 ? ~next : next
    if (rest) { legs[to].getTangentAt(next < 0 ? 1 : 0, d); if (next < 0) d.negate(); const dy = Math.atan2(-d.z, d.x) - turn; turn += (dy - Math.round(dy / (2 * Math.PI)) * 2 * Math.PI) * smooth(ramp(u, till + wait * 0.4, till + wait)) }
    g.rotation.y = turn
    const far = k * long, near = (x: number) => Math.min(1, x / 0.9), show = Math.min(a ? 1 : near(far), b ? 1 : near(long - far))
    g.visible = show > 0.02 && !(rest && !b && (i === 0 || i === last))
    g.scale.setScalar(size * Math.max(0.02, show))
  }
}
