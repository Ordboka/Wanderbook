// The ways of the ships of the journeys on the map of a county or a place, and the everyday round on them.
import * as T from 'three'
import { ramp, smooth } from './ease'
import type { P2 } from './kit'

/** A way over water: one leg from every node to the next. A node is a port, or the rim of the map, where it has no name. */
export interface Lane { legs: T.CatmullRomCurve3[]; nodes: (string | null)[] }
/** What seaways.json says about a lane. `npm run seaways` finds the legs, and the rest is written by hand (see tools/seaways.mjs). */
export interface LaneData { marks: (string | number)[][]; keep?: number[][]; legs: number[][] }
export const fairway = ({ marks, legs }: LaneData): Lane => ({
  legs: legs.map((f) => new T.CatmullRomCurve3(Array.from({ length: f.length / 2 }, (_, i) => new T.Vector3(f[i * 2], 0, f[i * 2 + 1])), false, 'centripetal')),
  nodes: marks.filter((m, i) => !i || i === marks.length - 1 || m[2]).map((m) => (m[2] as string) ?? null),
})

/** A short way that is drawn by hand: one leg from port to port, or to the rim at either end. */
export const sketch = (marks: [x: number, z: number, port?: string][]): Lane => {
  const stops = marks.flatMap((m, i) => (!i || i === marks.length - 1 || m[2] ? [i] : []))
  return { legs: stops.slice(1).map((n, i) => new T.CatmullRomCurve3(marks.slice(stops[i], n + 1).map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal')), nodes: stops.map((i) => marks[i][2] ?? null) }
}

/** Opens a sound that is too narrow for the map, along a line: for `shape` in readRelief. It is `wide` to each side. */
export const strait = (line: P2[], wide = 0.2, shore = 0.3) => (y: number, x: number, z: number) => {
  let d = Infinity
  for (let i = 1; i < line.length; i++) { const [a, b] = line[i - 1], [u, v] = [line[i][0] - a, line[i][1] - b], k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a - u * k, z - b - v * k)) }
  return d > wide + shore || y < -0.1 ? y : -0.1 + (y + 0.1) * ramp(d, wide, wide + shore)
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
