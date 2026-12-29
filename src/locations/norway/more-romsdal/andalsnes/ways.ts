// Roads, rails and rivers as strips that lie on the ground as it is drawn, with stone sides, and bridges where they are lifted.
import * as T from 'three'
import type { Kit, P2, Paint } from '@/engine/kit'
import { lerp, ramp } from '@/engine/ease'

export type Floor = (x: number, z: number) => number
/** A bridge: where, how much higher, how long the opening under it is (to each side), and how long the slopes up to it are. */
export interface Lift { at: P2; up: number; open: number; slope: number }
export interface Look { over?: number; sides?: Paint; lifts?: Lift[]; off?: number; calm?: number }

export function way(kit: Kit, p: T.Object3D, floor: Floor, color: Paint, line: P2[], width: number, { over = 0.05, sides, lifts = [], calm = 5 }: Look = {}) {
  const curve = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))), len = curve.getLength(), n = Math.ceil(len / 0.09), pts = curve.getSpacedPoints(n), dirs = pts.map((_, i) => curve.getTangentAt(i / n))
  const near = ([x, z]: P2) => { let best = Infinity, k = 0; pts.forEach((v, i) => { const d = Math.hypot(v.x - x, v.z - z); if (d < best) { best = d; k = i } }); return (k / n) * len }
  const side = (i: number, o: number): P2 => [pts[i].x - dirs[i].z * o, pts[i].z + dirs[i].x * o]
  const low = pts.map((_, i) => Math.max(0, ...[-0.5, -0.25, 0, 0.25, 0.5].map((k) => floor(...side(i, k * width))))), pick = (from: number[], i: number, r: number) => from.slice(Math.max(0, i - r), i + r + 1)
  // Over the bumps, not through them.
  const top = low.map((_, i) => Math.max(...pick(low, i, 2))), even = top.map((_, i) => { const s = pick(top, i, calm); return Math.max(low[i], s.reduce((a, b) => a + b, 0) / s.length) })
  const spans = lifts.map((l) => ({ ...l, s: near(l.at) })), lift = even.map((y, i) => y + over + spans.reduce((up, l) => up + l.up * (1 - ramp(Math.abs((i / n) * len - l.s), l.open, l.open + l.slope)), 0)), ys = lift.map((_, i) => { const s = pick(lift, i, calm >> 1); return s.reduce((a, b) => a + b, 0) / s.length })
  const open = (s: number) => spans.some((l) => Math.abs(s - l.s) < l.open)
  const y = (s: number) => { const k = Math.min(n, Math.max(0, (s / len) * n)), i = Math.min(n - 1, Math.floor(k)); return lerp(ys[i], ys[i + 1], k - i) }
  /** The spot `s` units along, `off` to the side. */
  const spot = (s: number, off = 0, up = 0) => { const k = Math.min(1, Math.max(0, s / len)), v = curve.getPointAt(k), d = curve.getTangentAt(k); return new T.Vector3(v.x - d.z * off, y(s) + up, v.z + d.x * off) }
  /** A strip of the way: the carriageway itself, or one rail. */
  function strip(c: Paint, wide: number, off = 0, up = 0, stone?: Paint, from = 0, to = len) {
    const pos: number[] = [], ix: number[] = [], wall: number[] = [], a = Math.round((from / len) * n), b = Math.round((to / len) * n)
    for (let i = a; i <= b; i++) {
      for (const s of [-1, 1]) { const [x, z] = side(i, off + (s * wide) / 2); pos.push(x, ys[i] + up, z) }
      if (i < b) { const k = (i - a) * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals()
    const m = kit.mesh(p, g, c)
    if (stone) {
      const foot = (i: number, s: number) => { const [x, z] = side(i, off + (s * wide) / 2), q = ys[i] + up; return open((i / n) * len) ? q - 0.07 : Math.min(q - 0.05, floor(x, z) - 0.06) }
      for (let i = a; i < b; i++) for (const s of [-1, 1]) {
        const [x0, z0] = side(i, off + (s * wide) / 2), [x1, z1] = side(i + 1, off + (s * wide) / 2), A = [x0, ys[i] + up, z0], B = [x1, ys[i + 1] + up, z1], C = [x0, foot(i, s), z0], D = [x1, foot(i + 1, s), z1]
        wall.push(...(s < 0 ? [...A, ...B, ...C, ...B, ...D, ...C] : [...A, ...C, ...B, ...B, ...C, ...D]))
      }
      const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute(wall, 3)); w.computeVertexNormals(); kit.mesh(p, w, stone)
    }
    return m
  }
  const mesh = strip(color, width, 0, 0, sides); mesh.userData.way = { curve, width }
  /** Puts something that points along +x on the way. `dir` -1 turns it round. */
  const put = (o: T.Object3D, s: number, dir: 1 | -1 = 1, off = 0, up = 0, long = 0.12) => { const a = spot(s - long, off), b = spot(s + long, off), d = b.sub(a).multiplyScalar(dir); o.position.copy(spot(s, off, up)); o.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)), 'YXZ') }
  return { curve, len, y, spot, near, strip, put, spans }
}
export type Way = ReturnType<typeof way>
