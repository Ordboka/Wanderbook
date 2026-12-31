// The ways of the ships and trains of the journeys on the map of a county or a place, and the everyday round on them.
import * as T from 'three'
import { ramp, smooth } from './ease'
import type { P2 } from './kit'

/** A way over water or rails: one leg from every node to the next. A node is a port, or the rim of the map, where it has no name. */
export interface Lane { legs: T.CatmullRomCurve3[]; nodes: (string | null)[]; /** Spots on the way that are inside a hill. */ dark?: T.Vector3[] }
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

/** Rails that a scene has laid: where they are `d` units from their start, and how far inside a hill, below zero in the open air. */
export interface Rail { long: number; at(d: number): { x: number; y: number; z: number; deep?: number } }
export const curved = (line: T.Curve<T.Vector3>, up = 0): Rail => { const long = line.getLength(), v = new T.Vector3(); return { long, at: (d) => { line.getPointAt(Math.min(1, Math.max(0, d / long)), v); return { x: v.x, y: v.y + up, z: v.z } } } }
/** The way of a train over rails that are there already: piece after piece, each from the spot nearest to `from` to the one nearest to `to`, or from end to end. A port is at the nearest spot on the way. The ends are the rim of the map unless a port is there. */
export function onRails(pieces: [rail: Rail, from?: P2, to?: P2][], ports: [x: number, z: number, port: string][] = []): Lane {
  const line: T.Vector3[] = [], dark: T.Vector3[] = [], STEP = 0.12, by = (all: { x: number; z: number }[], [x, z]: P2) => all.reduce((b, p, i) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(all[b].x - x, all[b].z - z) ? i : b), 0)
  for (const [rail, from, to] of pieces) {
    const n = Math.max(2, Math.ceil(rail.long / STEP)), all = Array.from({ length: n + 1 }, (_, i) => { const { x, y, z, deep = -1 } = rail.at((i / n) * rail.long), v = new T.Vector3(x, y, z); if (deep > 0) dark.push(v); return v }), a = from ? by(all, from) : 0, b = to ? by(all, to) : n
    for (const v of a <= b ? all.slice(a, b + 1) : all.slice(b, a + 1).reverse()) if (!line.length || line.at(-1)!.distanceTo(v) > STEP / 3) line.push(v)
  }
  const last = line.length - 1, near = last * 0.03, nodes: [number, string | null][] = ports.map(([x, z, port]): [number, string] => [by(line, [x, z]), port]).sort((a, b) => a[0] - b[0])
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
