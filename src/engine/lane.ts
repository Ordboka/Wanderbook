// The ways of the ships and trains of the journeys on the map of a county or a place, and the everyday round on them.
import * as T from 'three'
import { ramp, smooth } from './ease'
import type { P2 } from './kit'

/** A way over water or rails: one leg from every node to the next. A node is a port, or the rim of the map, where it has no name. */
export interface Lane { legs: T.CatmullRomCurve3[]; nodes: (string | null)[]; /** Spots on the way that are inside a hill. */ dark?: T.Vector3[]; /** For every node the way from the quay to open water. */ off?: (T.Vector3 | null)[] }
/** What seaways.json says about a lane. `npm run seaways` finds the legs, and the rest is written by hand (see tools/seaways.mjs). */
export interface LaneData { marks: (string | number)[][]; keep?: number[][]; legs: number[][] }
export const fairway = ({ marks, legs }: LaneData, quay?: Quay): Lane => {
  const lane = { legs: legs.map((f) => new T.CatmullRomCurve3(Array.from({ length: f.length / 2 }, (_, i) => new T.Vector3(f[i * 2], 0, f[i * 2 + 1])), false, 'centripetal')), nodes: marks.filter((m, i) => !i || i === marks.length - 1 || m[2]).map((m) => (m[2] as string) ?? null) }
  return quay ? { ...lane, ...alongside(lane, quay) } : lane
}
/** How high the shore is, and how big the ship is there. */
export interface Quay { height: (x: number, z: number) => number; size: number }
/** Half the length and half the width of a ship of size 1, with a little air. */
const HULL = 0.25, BEAM = 0.058
/** The found way keeps to the middle of the water. Near a port it bends to the shore, so that she lies alongside, and leaves along it. */
function alongside({ legs, nodes }: Lane, { height, size }: Quay): Pick<Lane, 'legs' | 'off'> {
  const berths = nodes.map((port, i) => {
    if (!port) return
    const c = i ? legs[i - 1].getPointAt(1) : legs[0].getPointAt(0), ways = [i ? legs[i - 1].getTangentAt(1) : null, i < legs.length ? legs[i].getTangentAt(0) : null], half = HULL * size, wide = BEAM * size
    let best: { at: T.Vector3; axis: T.Vector3; off: T.Vector3 } | undefined, least = Infinity
    for (let q = 0; q < 36; q++) {
      const axis = new T.Vector3(Math.cos((q / 36) * Math.PI), 0, Math.sin((q / 36) * Math.PI)), skew = ways.reduce((sum, d) => sum + (d ? 1 - Math.abs(d.dot(axis)) : 0), 0)
      for (const s of [-1, 1]) {
        const side = new T.Vector3(-axis.z * s, 0, axis.x * s), land = (k: number, p: number) => height(c.x + axis.x * p + side.x * k, c.z + axis.z * p + side.z * k) > 0, along = [-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map((p) => p * half)
        let k = 0; while (k < 0.7 * size && !along.some((p) => land(k + 0.02 + wide * (Math.abs(p) < half ? 1 : 0.3), p))) k += 0.02
        if (k >= 0.7 * size || along.some((p) => land(k - wide, p) || land(k, p))) continue
        const gap = along.reduce((sum, p) => { let g = 0; while (g < 0.4 * size && !land(k + wide + g, p)) g += 0.03; return sum + g }, 0) / along.length, cost = k + 2.5 * gap + 0.4 * size * skew
        if (cost < least) { least = cost; best = { at: c.clone().addScaledVector(side, k), axis, off: side.negate() } }
      }
    }
    return best
  })
  return {
    off: berths.map((b) => b?.off ?? null),
    legs: legs.map((leg, i) => {
      const long = leg.getLength(), n = Math.ceil(long / 0.12), reach = Math.min(size, long / 2), line = Array.from({ length: n + 1 }, (_, k) => leg.getPointAt(k / n))
      const moor = (b: (typeof berths)[number], dist: (k: number) => number, mid: number) => { if (!b) return; const way = Math.sign(line[mid].clone().sub(b.at).dot(b.axis)) || 1; line.forEach((v, k) => { const d = dist(k); if (d < reach) v.lerp(b.at.clone().addScaledVector(b.axis, way * d), smooth(Math.min(1, 1.3 * (1 - d / reach)))) }) }
      moor(berths[i], (k) => (k / n) * long, Math.min(n, Math.round((reach / long) * n))); moor(berths[i + 1], (k) => (1 - k / n) * long, Math.max(0, n - Math.round((reach / long) * n)))
      // Between the quay and the middle of the water she keeps clear of the shore.
      const free = 0.12 * size + 0.05
      for (let turn = 0; turn < 40; turn++) {
        const push = line.map((v, k) => {
          const d = Math.min(berths[i] ? (k / n) * long : Infinity, berths[i + 1] ? (1 - k / n) * long : Infinity), away = new T.Vector3()
          if (d > 0.45 * size && d < 2.5 * size) for (let q = 0; q < 16; q++) { const a = (q * Math.PI) / 8, x = Math.cos(a), z = Math.sin(a); for (const e of [free, free / 2]) if (height(v.x + x * e, v.z + z * e) > 0) away.add(new T.Vector3(-x, 0, -z)) }
          return away.clampLength(0, 1).multiplyScalar(0.03)
        })
        if (push.every((v) => !v.lengthSq())) break
        for (const [k, v] of line.entries()) for (let e = -4; e <= 4; e++) { const near = Math.min(k, n - k); if (push[k + e] && near) v.addScaledVector(push[k + e], (1 - Math.abs(e) / 5) / 2.5 * Math.min(1, near / 6)) }
      }
      return new T.CatmullRomCurve3(line, false, 'centripetal')
    }),
  }
}
/** How far a ship moves off the quay while she turns, so that her bow and her stern do not touch it: `turned` is how far she has. */
export const clearing = (off: T.Vector3 | null | undefined, turned: number, size: number) => (off ? off.clone().multiplyScalar(1.15 * HULL * size * Math.abs(Math.sin(turned))) : new T.Vector3())

/** A short way that is drawn by hand: one leg from port to port, or to the rim at either end. `off` is the way from the quay to open water, where she has to turn. */
export const sketch = (marks: [x: number, z: number, port?: string, off?: P2][]): Lane => {
  const stops = marks.flatMap((m, i) => (!i || i === marks.length - 1 || m[2] ? [i] : []))
  return { legs: stops.slice(1).map((n, i) => new T.CatmullRomCurve3(marks.slice(stops[i], n + 1).map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal')), nodes: stops.map((i) => marks[i][2] ?? null), off: stops.map((i) => { const o = marks[i][3]; return o ? new T.Vector3(o[0], 0, o[1]).normalize() : null }) }
}

/** Rails that a scene has laid: where they are `d` units from their start, and how far inside a hill, below zero in the open air. */
export interface Rail { long: number; at(d: number): { x: number; y: number; z: number; deep?: number } }
export const curved = (line: T.Curve<T.Vector3>, up = 0): Rail => { const long = line.getLength(), v = new T.Vector3(); return { long, at: (d) => { line.getPointAt(Math.min(1, Math.max(0, d / long)), v); return { x: v.x, y: v.y + up, z: v.z } } } }
/** The way of a train over rails that are there already: piece after piece, each from the spot nearest to `from` to the one nearest to `to`, or from end to end. A port is at the nearest spot on the way. The ends are the rim of the map unless a port is there.
 * Where the train turns back, the way goes on past the port as far as the train is long and comes back on the same rails, and the port is given twice. */
export function onRails(pieces: [rail: Rail, from?: P2, to?: P2][], ports: [x: number, z: number, port: string][] = []): Lane {
  const line: T.Vector3[] = [], dark: T.Vector3[] = [], STEP = 0.12, by = (all: { x: number; z: number }[], [x, z]: P2) => all.reduce((b, p, i) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(all[b].x - x, all[b].z - z) ? i : b), 0)
  for (const [rail, from, to] of pieces) {
    const n = Math.max(2, Math.ceil(rail.long / STEP)), all = Array.from({ length: n + 1 }, (_, i) => { const { x, y, z, deep = -1 } = rail.at((i / n) * rail.long), v = new T.Vector3(x, y, z); if (deep > 0) dark.push(v); return v }), a = from ? by(all, from) : 0, b = to ? by(all, to) : n
    for (const v of a <= b ? all.slice(a, b + 1) : all.slice(b, a + 1).reverse()) if (!line.length || line.at(-1)!.distanceTo(v) > STEP / 3) line.push(v)
  }
  const last = line.length - 1, near = last * 0.03, nodes: [number, string | null][] = ports.map(([x, z, port], i): [number, string] => { const on = by(line, [x, z]); return [ports.findIndex((p) => p[2] === port) < i ? on + 4 + by(line.slice(on + 4), [x, z]) : on, port] }).sort((a, b) => a[0] - b[0])
  if (!nodes.length || nodes[0][0] > near) nodes.unshift([0, null]); else nodes[0][0] = 0
  if (nodes.length < 2 || nodes.at(-1)![0] < last - near) nodes.push([last, null]); else nodes.at(-1)![0] = last
  return { legs: nodes.slice(1).map(([end], i) => new T.CatmullRomCurve3(line.slice(nodes[i][0], end + 1), false, 'centripetal')), nodes: nodes.map(([, port]) => port), dark }
}

/** Opens a sound that is too narrow for the map, along a line: for `shape` in readRelief. It is `wide` to each side. */
export const strait = (line: P2[], wide = 0.2, shore = 0.3) => (y: number, x: number, z: number) => {
  let d = Infinity
  for (let i = 1; i < line.length; i++) { const [a, b] = line[i - 1], [u, v] = [line[i][0] - a, line[i][1] - b], k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a - u * k, z - b - v * k)) }
  return d > wide + shore || y < -0.1 ? y : -0.1 + (y + 0.1) * ramp(d, wide, wide + shore)
}

/** The everyday round of a ship: along her lane and back, with a while in every port. In the last port she turns round. At the rim she sails out of the map, and comes in again after a while. */
export function round(g: T.Object3D, { legs, nodes, off }: Lane, { speed = 0.4, wait = 5, size = 1, late = 0 } = {}) {
  const v = new T.Vector3(), d = new T.Vector3(), last = legs.length - 1, trips = [...legs.keys(), ...[...legs.keys()].reverse().map((i) => ~i)]
  const plan: { from: number; till: number; go: number }[] = []; let all = 0
  for (const go of trips) { const long = legs[go < 0 ? ~go : go].getLength() / speed + 2; plan.push({ from: all, till: all + long, go }); all += long + wait }
  return (t: number) => {
    const u = (t + late) % all, n = plan.findLastIndex((p) => u >= p.from), { from, till, go } = plan[n], back = go < 0, i = back ? ~go : go, leg = legs[i], long = leg.getLength(), T0 = till - from
    // Slow away from a quay and slow up to one, but at full speed over the rim.
    const a = nodes[back ? i + 1 : i], b = nodes[back ? i : i + 1], s = Math.min(1, (u - from) / T0), k = a && b ? s + (smooth(s) - s) * Math.min(1, 3 / long) : s, w = back ? 1 - k : k
    leg.getPointAt(w, v); leg.getTangentAt(w, d); if (back) d.negate()
    g.position.set(v.x, 0.012 * Math.sin(t * 1.7), v.z)
    let turn = Math.atan2(-d.z, d.x); const berth = turn
    const rest = ramp(u, till, till + wait), next = plan[(n + 1) % plan.length].go, to = next < 0 ? ~next : next
    if (rest) { legs[to].getTangentAt(next < 0 ? 1 : 0, d); if (next < 0) d.negate(); const dy = Math.atan2(-d.z, d.x) - turn; turn += (dy - Math.round(dy / (2 * Math.PI)) * 2 * Math.PI) * smooth(ramp(u, till + wait * 0.4, till + wait)) }
    if (rest) g.position.add(clearing(off?.[back ? i : i + 1], turn - berth, size))
    g.rotation.y = turn
    const far = k * long, near = (x: number) => Math.min(1, x / 0.9), show = Math.min(a ? 1 : near(far), b ? 1 : near(long - far))
    g.visible = show > 0.02 && !(rest && !b && (i === 0 || i === last))
    g.scale.setScalar(size * Math.max(0.02, show))
  }
}
