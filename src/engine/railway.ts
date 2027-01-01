// The railways on the map of a country: rails along the way of a train, and the trains that go to and fro on them.
import * as T from 'three'
import { TAU } from './ease'
import type { Kit } from './kit'
import type { Route } from './journey'

/** Two lines that are nearer than this are the same one. */
const SHARED = 0.07
export interface Track { line: T.Curve<T.Vector3>; long: number }

/** Lays track, on posts where the ground is far below. Where several lines share the rails, they are laid once. */
export function layer(kit: Kit, root: T.Object3D, height: (x: number, z: number) => number, clear = (_x: number, _z: number) => true) {
  const laid = new Map<string, T.Vector3[]>(), cell = (v: number) => Math.floor(v / SHARED)
  const there = ({ x, z }: T.Vector3) => [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => laid.get(`${cell(x) + i},${cell(z) + j}`)?.some((v) => Math.hypot(v.x - x, v.z - z) < SHARED)))
  return (legs: Route): Track => {
    const line = new T.CatmullRomCurve3(legs.flatMap((l, i) => l.points.slice(i ? 1 : 0))), long = line.getLength()
    line.arcLengthDivisions = Math.ceil(long * 24); line.updateArcLengths()
    const all = Math.ceil(long / 0.075), spots = Array.from({ length: all + 1 }, (_, i) => ({ v: line.getPointAt(i / all), d: line.getTangentAt(i / all) })), runs: (typeof spots)[] = [[]]
    for (const s of spots) { if (!there(s.v)) runs.at(-1)!.push(s); else if (runs.at(-1)!.length) runs.push([]) }
    for (const run of runs) {
      for (const { v, d } of run) { const tie = kit.box(root, '#6a5248', 0.032, 0.016, 0.12, v.x, v.y - 0.012, v.z); tie.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y), 'YXZ') }
      if (run.length > 1) for (const s of [-0.036, 0.036]) kit.mesh(root, new T.TubeGeometry(new T.CatmullRomCurve3(run.map(({ v, d }) => { const k = s / Math.hypot(d.x, d.z); return new T.Vector3(v.x - d.z * k, v.y + 0.012, v.z + d.x * k) })), run.length * 2, 0.009, 4), '#c3c7c9')
      run.forEach(({ v }, i) => { if (i % 4 === 2 && height(v.x, v.z) < v.y - 0.09 && clear(v.x, v.z)) kit.rod(root, '#8c7a70', [v.x, v.y - 0.5, v.z], [v.x, v.y, v.z], 0.026) })
    }
    for (const { v } of spots) { const key = `${cell(v.x)},${cell(v.z)}`; if (!laid.has(key)) laid.set(key, []); laid.get(key)!.push(v) }
    return { line, long }
  }
}
/** Puts the carriages on the track, with the middle of the train at `base`, from 0 to 1. */
export const drive = (cars: T.Object3D[], { line, long }: Track, base: number) => cars.forEach((c, i) => { const k = base + (((cars.length - 1) / 2 - i) * 0.3) / long; line.getPointAt(k, c.position); const d = line.getTangentAt(k); c.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y), 'YXZ') })
/** To and fro between two points of the track. */
export const shuttle = (from: number, to: number, t: number) => from + (to - from) * (0.5 - 0.5 * Math.cos(t * TAU))
