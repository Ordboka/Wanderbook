// The roads: each has a level bed in the ground, a bridge over the river, and two lanes for the cars.
import * as T from 'three'
import { lerp, ramp } from '@/engine/ease'
import type { Kit, P3, Paint } from '@/engine/kit'
import type { V2 } from './land'

type Height = (x: number, z: number) => number
interface Point { x: number; y: number; z: number; dx: number; dz: number; /** On a bridge. */ open: boolean }
export interface Road { pts: Point[]; long: number; half: number; curve: T.CatmullRomCurve3; from?: Road }
/** What a car follows: every point with how far it is from the start. */
export type Lane = { x: number; y: number; z: number; s: number }[]
const STEP = 0.08, CELL = 0.5, REACH = 1.2, LIFT = 0.035
/** Cars keep this far to the right of the middle. */
const KEEP = 0.066

/** `wet` is true where there is a river to cross, `low` the least height of a road. */
export function network(ground: Height, wet: (x: number, z: number) => boolean, low: number) {
  const roads: Road[] = [], cells = new Map<number, [Point, number][]>(), key = (x: number, z: number) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)
  /** `from` is the road it starts on, so that both are equally high there. */
  function lay(line: V2[], half: number, from?: Road) {
    const curve = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), long = curve.getLength(), n = Math.round(long / STEP)
    const pts = Array.from({ length: n + 1 }, (_, i): Point => { const v = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), open = !from && wet(v.x, v.z); return { x: v.x, y: Math.max(open ? low + 0.12 : low, ground(v.x, v.z)), z: v.z, dx: t.x, dz: t.z, open } })
    // It follows the ground, but not every bump.
    for (let k = 0; k < 4; k++) { const y = pts.map((p) => p.y), r = 9; pts.forEach((p, i) => { let sum = 0; for (let j = -r; j <= r; j++) sum += y[Math.min(n, Math.max(0, i + j))]; p.y = sum / (2 * r + 1) }) }
    if (from) { const y = nearest(from, line[0]).y; pts.forEach((p, i) => (p.y = lerp(y, p.y, ramp(i * STEP, 0.3, 1.3)))) }
    const road: Road = { pts, long, half, curve, from }; roads.push(road)
    for (const p of pts) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const k = key(p.x + i * CELL, p.z + j * CELL), l = cells.get(k); if (l) l.push([p, half]); else cells.set(k, [[p, half]]) }
    return road
  }
  const nearest = (r: Road, [x, z]: V2) => r.pts.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a))
  /** The ground with the roads in it. */
  function bed(y: number, x: number, z: number) {
    let best = REACH, at: Point | undefined
    for (const [p, half] of cells.get(key(x, z)) ?? []) { const q = Math.hypot(p.x - x, p.z - z) - half; if (q < best && !p.open) { best = q; at = p } }
    return at ? lerp(y, at.y, 1 - ramp(best, 0.24, 0.65)) : y
  }
  /** Units to the edge of the nearest road. */
  const free = (x: number, z: number) => { let q = REACH; for (const [p, half] of cells.get(key(x, z)) ?? []) q = Math.min(q, Math.hypot(p.x - x, p.z - z) - half); return q }
  /** Lifts them where the ground, which is drawn in big triangles, would stick out. */
  function settle(skin: Height) {
    for (const { pts, half } of roads) {
      for (const p of pts) { let y = p.y; for (const s of [-1, -0.5, 0, 0.5, 1]) y = Math.max(y, skin(p.x - p.dz * half * s, p.z + p.dx * half * s)); p.y = y + LIFT }
      for (let k = 0; k < 8; k++) { const y = pts.map((p) => p.y); pts.forEach((p, i) => { if (i && i < pts.length - 1) p.y = Math.max(p.y, (y[i - 1] + y[i + 1]) / 2) }) }
    }
    // Where one road joins another it lies a hair lower, or the two would flicker.
    for (const { pts, from } of roads) if (from) for (const p of pts) { const m = nearest(from, [p.x, p.z]), d = Math.hypot(m.x - p.x, m.z - p.z); if (d < from.half + 0.12) p.y = lerp(m.y - 0.008, p.y, ramp(d, from.half, from.half + 0.12)) }
  }
  function draw(kit: Kit, root: T.Object3D, road: Road, paint: Paint) {
    const { pts, half, curve } = road, on = (p: Point, s: number, y: number): P3 => [p.x - p.dz * s, y, p.z + p.dx * s]
    const ribbon = (a: number, b: number, up: number, deep: number, spread: number, c: Paint, some: (p: Point) => boolean = () => true) => {
      const pos: number[] = [], quad = (...q: P3[]) => { for (const k of [0, 1, 2, 1, 3, 2]) pos.push(...q[k]) }
      pts.forEach((p, i) => { const q = pts[i + 1]; if (!q || !some(p)) return; const t = p.y + up, u = q.y + up; quad(on(p, a, t), on(p, b, t), on(q, a, u), on(q, b, u)); quad(on(p, a - spread, t - deep), on(p, a, t), on(q, a - spread, u - deep), on(q, a, u)); quad(on(p, b, t), on(p, b + spread, t - deep), on(q, b, u), on(q, b + spread, u - deep)) })
      if (!pos.length) return
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return kit.mesh(root, g, c)
    }
    ribbon(-half, half, 0, 0.09, 0.05, paint)!.userData.way = { curve, width: half * 2 }
    for (const s of [-1, 1]) ribbon(s * (half + 0.02) - 0.02, s * (half + 0.02) + 0.02, 0.05, 0.17, 0, '#d8d4c9', (p) => p.open)
    const over = pts.filter((p) => p.open); for (const k of [0.27, 0.73]) { const p = over[Math.floor(over.length * k)]; if (p) kit.box(root, '#bdb8ab', half * 2 + 0.02, p.y + 0.26, 0.07, p.x, -0.3, p.z).rotation.y = Math.atan2(p.dx, p.dz) }
  }
  /** The right-hand lane over one road after the other. A piece is a road, where it starts and where it ends (0 to 1), or a turning place. */
  function lane(...parts: ([road: Road, a: number, b: number] | V2)[]): Lane {
    const out: Omit<Lane[number], 's'>[] = [], join = (q: Omit<Lane[number], 's'>, ux: number, uz: number) => {
      const p = out.at(-1), o = out.at(-2); if (!p || !o) return
      // A bend from one to the other, tangent to both.
      const l = Math.hypot(p.x - o.x, p.z - o.z), vx = (p.x - o.x) / l, vz = (p.z - o.z) / l, d = vx * uz - vz * ux, far = Math.hypot(q.x - p.x, q.z - p.z), k = Math.abs(d) > 0.15 ? Math.min(far, Math.max(0, ((q.x - p.x) * uz - (q.z - p.z) * ux) / d)) : far / 2, cx = p.x + vx * k, cz = p.z + vz * k, n = Math.ceil(far / 0.05)
      for (let i = 1; i < n; i++) { const t = i / n, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t; out.push({ x: a * p.x + b * cx + c * q.x, y: lerp(p.y, q.y, t), z: a * p.z + b * cz + c * q.z }) }
    }
    parts.forEach((part, i) => {
      if (typeof part[0] === 'number') { // round and round the end of the road, against the clock
        const [x, z] = part as V2, p = out.at(-1)!, a = Math.atan2(p.z - z, p.x - x) - 0.7, r = 0.2, first = { x: x + Math.cos(a) * r, y: p.y, z: z + Math.sin(a) * r }
        join(first, Math.sin(a), -Math.cos(a)); for (let k = 0; k <= 24; k++) { const b = a - (k / 24) * 4.9; out.push({ x: x + Math.cos(b) * r, y: p.y, z: z + Math.sin(b) * r }) }
        return
      }
      const [{ pts }, a, b] = part as [Road, number, number], n = pts.length - 1, s = b > a ? 1 : -1, trim = 4, first = Math.round(a * n) + (i ? s * trim : 0), last = Math.round(b * n) - (i < parts.length - 1 ? s * trim : 0)
      for (let k = first; s > 0 ? k <= last : k >= last; k += s) { const p = pts[k], q = { x: p.x - s * p.dz * KEEP, y: p.y, z: p.z + s * p.dx * KEEP }; if (k === first) join(q, s * p.dx, s * p.dz); out.push(q) }
    })
    let s = 0; return out.map((p, i) => { if (i) s += Math.hypot(p.x - out[i - 1].x, p.z - out[i - 1].z); return { ...p, s } })
  }
  /** How far along a road (0 to 1) this is. */
  const along = (r: Road, q: V2) => r.pts.indexOf(nearest(r, q)) / (r.pts.length - 1)
  return { lay, bed, free, settle, draw, lane, along, roads }
}
/** Somewhere on a lane. */
export function onLane(l: Lane, s: number) {
  let a = 0, b = l.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (l[m].s > s) b = m; else a = m }
  const p = l[a], q = l[b], k = Math.min(1, Math.max(0, (s - p.s) / (q.s - p.s || 1))); return { x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), z: lerp(p.z, q.z, k) }
}
/** Puts something that faces +x on a lane, with both axles on the road. */
export function drive(g: T.Object3D, l: Lane, s: number) {
  const p = onLane(l, s), a = onLane(l, s - 0.09), b = onLane(l, s + 0.09), run = Math.hypot(b.x - a.x, b.z - a.z) || 1
  g.position.set(p.x, (a.y + b.y) / 2, p.z); g.rotation.set(0, -Math.atan2(b.z - a.z, b.x - a.x), Math.atan2(b.y - a.y, run), 'YXZ')
}
