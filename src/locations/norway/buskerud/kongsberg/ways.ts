// Streets and railways as lines with a height of their own: a level bed in the ground, gentle slopes, and bridges.
import * as T from 'three'
import type { Kit, P2, P3, Paint } from '@/engine/kit'
import { lerp, part, ramp } from '@/engine/ease'

export type Height = (x: number, z: number) => number
/** Higher or lower than the ground: where, how much, how long that stays so (to each side), and how long the slopes are. */
export interface Lift { at: P2; up: number; open: number; slope: number; /** Something passes underneath. */ over?: boolean }
export interface Plan { line: P2[]; rail?: boolean; half?: number; lifts?: Lift[] }
interface Dot { x: number; y: number; z: number; dx: number; dz: number; /** On a bridge. */ open: boolean }
export interface Way { name: string; rail: boolean; half: number; curve: T.CatmullRomCurve3; len: number; dots: Dot[] }
/** The longest step from one point of a line to the next: whoever looks for the nearest one and is far away can pass over as many as it takes to get there. */
export const stride = (dots: { x: number; z: number }[]) => dots.reduce((m, q, i) => (i ? Math.max(m, Math.hypot(q.x - dots[i - 1].x, q.z - dots[i - 1].z)) : m), 1e-6)

const STEP = 0.1
/** A street that begins or ends on one that came earlier in the list meets it at its height. `wet` is where only a bridge gets across. */
export function chart(plans: Record<string, Plan>, land: Height, wet: (x: number, z: number, half: number) => boolean) {
  const all: Way[] = [], strides = new Map<Way, number>()
  for (const [name, { line, rail = false, half = rail ? 0.14 : 0.19, lifts = [] }] of Object.entries(plans)) {
    const ends: (number | undefined)[] = [undefined, undefined], pts = line.map(([x, z], i) => {
      const v = new T.Vector3(x, 0, z), e = i ? 1 : 0; if (rail || (i && i < line.length - 1)) return v
      let d = 0.4; for (const w of all) if (!w.rail) for (const q of w.dots) { const o = Math.hypot(q.x - x, q.z - z); if (o < d) { d = o; v.set(q.x, 0, q.z); ends[e] = q.y - 0.006 } } return v
    })
    const curve = new T.CatmullRomCurve3(pts, false, 'centripetal'); curve.arcLengthDivisions = 600
    const len = curve.getLength(), n = Math.round(len / STEP), dots = Array.from({ length: n + 1 }, (_, i): Dot => { const p = curve.getPointAt(i / n), d = curve.getTangentAt(i / n); return { x: p.x, y: land(p.x, p.z) + 0.03, z: p.z, dx: d.x, dz: d.z, open: wet(p.x, p.z, half) } })
    const even = (r: number) => { const y = dots.map((q) => q.y); dots.forEach((q, i) => { const m = Math.min(r, i, n - i); let s = 0; for (let k = -m; k <= m; k++) s += y[i + k]; q.y = s / (2 * m + 1) }) }
    for (let k = 0; k < 3; k++) even(rail ? 14 : 5)
    ends.forEach((y, e) => { if (y !== undefined) { const off = y - dots[e ? n : 0].y; dots.forEach((q, i) => (q.y += off * (1 - ramp((e ? n - i : i) * STEP, 0.1, 1.6)))) } })
    for (const l of lifts) { let at = 0, best = 9; dots.forEach((q, i) => { const d = Math.hypot(q.x - l.at[0], q.z - l.at[1]); if (d < best) { best = d; at = i } }); dots.forEach((q, i) => { const d = Math.abs(i - at) * STEP; q.y += l.up * (1 - ramp(d, l.open, l.open + l.slope)); if (l.over && d <= l.open) q.open = true }) }
    const way = { name, rail, half, curve, len, dots }; all.push(way); strides.set(way, stride(dots))
  }
  /** How far it is to the edge of the nearest one, and which way to look to see it. */
  const near = (x: number, z: number, only: (w: Way) => boolean = () => true) => { let d = 99, dir = 0; for (const w of all) if (only(w)) { const step = strides.get(w)!; for (let i = 0; i < w.dots.length; ) { const q = w.dots[i], e = Math.hypot(q.x - x, q.z - z) - w.half; if (e < d) { d = e; dir = Math.atan2(q.x - x, q.z - z) } i += Math.max(1, Math.floor((e - d) / step - 1e-6)) } } return { d, dir } }
  /** The ground with a level bed under everything that does not cross on a bridge. */
  const bed = (x: number, z: number, y: number) => {
    const pull: [number, number][] = []
    for (const w of all) { const step = strides.get(w)!; let d = w.half + 1.05, at = -1; for (let i = 0; i < w.dots.length; ) { const q = w.dots[i], e = Math.hypot(q.x - x, q.z - z); if (e < d && !q.open) { d = e; at = i } i += Math.max(1, Math.floor((e - d) / step - 1e-6)) } if (at >= 0) pull.push([d - w.half, w.dots[at].y]) }
    for (const [d, to] of pull.sort((a, b) => b[0] - a[0])) y = lerp(to - 0.05, y, ramp(d, 0.33, 1.05))
    return y
  }
  return { all, near, bed, way: (name: string) => all.find((w) => w.name === name)! }
}
export type Ways = ReturnType<typeof chart>

export function pave(kit: Kit, root: T.Object3D, ways: Ways, ground: Height) {
  const g = kit.group(root), on = (p: Dot, s: number, up = 0): P3 => [p.x - p.dz * s, p.y + up, p.z + p.dx * s]
  const strip = (w: Way, c: Paint, side: (p: Dot) => [P3, P3] | undefined) => {
    const pos: number[] = []; let old: [P3, P3] | undefined
    for (const p of w.dots) { const now = side(p); if (now && old) for (const v of [old[0], now[0], old[1], old[1], now[0], now[1]]) pos.push(...v); old = now }
    if (!pos.length) return
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.computeVertexNormals(); return kit.mesh(g, b, c)
  }
  ways.all.forEach((w, nr) => {
    // Never under the ground, whose triangles are bigger than any formula.
    for (const p of w.dots) if (!p.open) p.y = Math.max(p.y, ...[-1, -0.5, 0, 0.5, 1].map((s) => ground(p.x - p.dz * w.half * s, p.z + p.dx * w.half * s) + 0.012))
    // Where two streets meet, the one that ends there lies just under the other.
    if (!w.rail) for (const p of w.dots) for (const o of ways.all.slice(0, nr)) if (!o.rail) for (const q of o.dots) if (!q.open && Math.hypot(q.x - p.x, q.z - p.z) < 0.16) p.y = Math.min(p.y, q.y - 0.006)
    const h = w.half, top = strip(w, w.rail ? '#8d857b' : '#a9a59d', (p) => [on(p, h), on(p, -h)])!; top.userData.way = { curve: w.curve, width: h * 2 }
    for (const s of [-1, 1]) {
      const two = (a: P3, b: P3): [P3, P3] => (s < 0 ? [b, a] : [a, b])
      strip(w, w.rail ? '#7d766c' : '#bdb6a8', (p) => { const [x, , z] = on(p, s * h); return two(p.open ? on(p, s * h, -0.08) : [x, Math.min(p.y - 0.01, ground(x, z) - 0.04), z], on(p, s * h)) })
      if (w.rail) strip(w, '#b9bec6', (p) => [on(p, s * 0.055 + 0.009, 0.032), on(p, s * 0.055 - 0.009, 0.032)])
    }
    strip(w, '#8f8a80', (p) => (p.open ? [on(p, -h, -0.08), on(p, h, -0.08)] : undefined))
    if (w.rail) w.dots.forEach((p, i) => { if (i % 2) { const b = kit.box(g, '#5d4a3c', 0.045, 0.016, 0.2, p.x, p.y, p.z); b.rotation.y = Math.atan2(-p.dz, p.dx) } })
  })
  return g
}
/** A journey along points close together. `lane` is how far to the right of the middle, `up` how high over it. */
export function journey(dots: { x: number; y: number; z: number }[], loop = false) {
  const line = dots.map((q) => new T.Vector3(q.x, q.y, q.z)).filter((p, i, l) => !i || p.distanceTo(l[i - 1]) > 0.02), n = line.length
  // Nobody turns on the spot: at a corner the line is rounded off.
  for (let k = 0; k < 12; k++) { const old = line.map((p) => p.clone()); for (let i = loop ? 0 : 1; i < n - (loop ? 0 : 1); i++) line[i].copy(old[i]).multiplyScalar(0.5).addScaledVector(old[(i + n - 1) % n], 0.25).addScaledVector(old[(i + 1) % n], 0.25) }
  if (loop) line.push(line[0].clone())
  const run = [0]; for (let i = 1; i < line.length; i++) run.push(run[i - 1] + line[i].distanceTo(line[i - 1]))
  const long = run[run.length - 1], a = new T.Vector3(), b = new T.Vector3()
  const at = (d: number, into: T.Vector3) => { d = loop ? ((d % long) + long) % long : Math.min(long, Math.max(0, d)); let lo = 0, hi = line.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (run[m] > d) hi = m; else lo = m } return into.lerpVectors(line[lo], line[hi], part(d, run[lo], run[hi])) }
  /** Puts something that looks along +x on its way. `axle` is half the distance between its wheels. */
  const put = (o: T.Object3D, d: number, lane = 0, up = 0, axle = 0.1) => { at(d - axle, a); at(d + axle, b); const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; o.position.set((a.x + b.x) / 2 - (dz / l) * lane, (a.y + b.y) / 2 + up, (a.z + b.z) / 2 + (dx / l) * lane); o.rotation.set(0, Math.atan2(-dz, dx), Math.atan2(b.y - a.y, l), 'YXZ') }
  return { long, at, put }
}
