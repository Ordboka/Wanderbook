// The road through Vesterålen: along the shores, over the high bridges, and the cars on it.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'

const HALF = 0.105, LANE = 0.052, TURN = 0.17
/** A bridge: where its middle is, how high the deck has to be there, and over what length. */
export type Span = readonly [x: number, z: number, top: number, r: number]
export interface Spot { x: number; y: number; z: number; dx: number; dz: number; /** The ground below it. */ low: number; /** On a bridge. */ open: boolean }
type Height = (x: number, z: number) => number

/** How high a road lies: it evens out the ground, climbs to its bridges, and `ground()` then cuts and fills the land to fit. */
export function lay(line: P2[], height: Height, spans: readonly Span[], steep = 0.28): Spot[] {
  const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))); c.arcLengthDivisions = 900
  const n = Math.round(c.getLength() / 0.1), d = c.getLength() / n
  const pts = Array.from({ length: n + 1 }, (_, i): Spot => { const v = c.getPointAt(i / n), t = c.getTangentAt(i / n), low = height(v.x, v.z); return { x: v.x, y: Math.min(0.6, Math.max(0.1, low)), z: v.z, dx: t.x, dz: t.z, low, open: false } })
  const even = (times: number) => { for (let k = 0; k < times; k++) { const y = pts.map((q) => q.y); pts.forEach((q, i) => { if (i && i < n) q.y = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4 }) } }
  even(60)
  for (const q of pts) for (const [x, z, top, r] of spans) if (Math.hypot(q.x - x, q.z - z) < r) q.y = Math.max(q.y, top)
  for (let i = 1; i <= n; i++) pts[i].y = Math.max(pts[i].y, pts[i - 1].y - steep * d)
  for (let i = n - 1; i >= 0; i--) pts[i].y = Math.max(pts[i].y, pts[i + 1].y - steep * d)
  even(8)
  for (const q of pts) q.open = q.y - q.low > 0.2 || spans.some(([x, z, , r]) => Math.hypot(q.x - x, q.z - z) < r)
  // A dip of a few steps is filled in. Only a real gap gets a bridge.
  for (let i = 0; i <= n;) { let j = i; while (j <= n && pts[j].open === pts[i].open) j++; if (pts[i].open && j - i < 7) for (let k = i; k < j; k++) pts[k].open = false; i = j }
  return pts
}
/** The round places to turn at both ends: their middle, and which way the road came in. */
const turns = (pts: Spot[]) => [[pts.at(-1)!, 1], [pts[0], -1]].map((v) => { const [e, s] = v as [Spot, number], a = Math.atan2(e.dz * s, e.dx * s); return { x: e.x + Math.cos(a) * TURN, y: e.y, z: e.z + Math.sin(a) * TURN, a } })
/** Every spot that needs level ground: the road and where it ends. */
export const bed = (pts: Spot[]) => [...pts, ...turns(pts).flatMap(({ x, y, z }) => Array.from({ length: 7 }, (_, i): Spot => ({ x: x + (i ? 0.16 : 0) * Math.cos((i * TAU) / 6), y, z: z + (i ? 0.16 : 0) * Math.sin((i * TAU) / 6), dx: 1, dz: 0, low: y, open: false })))]
/** Draws the road. Cars go round it: out on the right, a turn at the end, and back. */
export function road(kit: Kit, p: T.Object3D, pts: Spot[], height: Height, spans: readonly Span[]) {
  const n = pts.length - 1, d = Math.hypot(pts[1].x - pts[0].x, pts[1].z - pts[0].z), open = pts.map((q) => q.open)
  const pos: number[] = [], col: number[] = [], tone = new T.Color(), quad = (color: string, a: number[], b: number[], e: number[], f: number[]) => { tone.set(color); for (const v of [a, b, e, b, f, e]) { pos.push(...v); col.push(tone.r, tone.g, tone.b) } }
  const on = (i: number, s: number, up: number) => { const q = pts[i]; return [q.x - q.dz * s, q.y + up, q.z + q.dx * s] }
  /** The foot of the bank beside the road. */
  const foot = (i: number, s: number) => { const q = pts[i], w = s * (HALF + 0.03 + 0.4 * Math.max(0, q.y - height(q.x, q.z))), x = q.x - q.dz * w, z = q.z + q.dx * w; return [x, Math.min(q.y - 0.03, height(x, z) - 0.05), z] }
  for (let i = 0; i < n; i++) {
    const j = i + 1, b = open[i] || open[j]
    quad('#83878b', on(i, -HALF, 0), on(i, HALF, 0), on(j, -HALF, 0), on(j, HALF, 0)) // the surface
    if (i % 4 < 2) quad('#efe9d8', on(i, -0.006, 0.004), on(i, 0.006, 0.004), on(j, -0.006, 0.004), on(j, 0.006, 0.004))
    for (const s of [-1, 1]) {
      const flip = (color: string, a: number[], e: number[], f: number[], g: number[]) => (s > 0 ? quad(color, a, e, f, g) : quad(color, e, a, g, f))
      if (b) { flip('#d6d3ca', on(i, s * HALF, 0.035), on(i, s * HALF, -0.06), on(j, s * HALF, 0.035), on(j, s * HALF, -0.06)); flip('#c3c0b7', on(i, s * (HALF - 0.012), 0), on(i, s * (HALF - 0.012), 0.035), on(j, s * (HALF - 0.012), 0), on(j, s * (HALF - 0.012), 0.035)); flip('#e4e1d8', on(i, s * (HALF - 0.012), 0.035), on(i, s * HALF, 0.035), on(j, s * (HALF - 0.012), 0.035), on(j, s * HALF, 0.035)) }
      else flip(dice(i, s) > 0.5 ? '#86a05c' : '#8f9a6a', on(i, s * HALF, 0), foot(i, s), on(j, s * HALF, 0), foot(j, s))
    }
    if (b) quad('#aeaba2', on(i, HALF, -0.06), on(i, -HALF, -0.06), on(j, HALF, -0.06), on(j, -HALF, -0.06))
  }
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
  // Piers, but none where the ships go through.
  let last = 0
  pts.forEach((q, i) => {
    const mid = spans.find(([x, z, , r]) => Math.hypot(q.x - x, q.z - z) < r)
    if (!open[i] || (i - last) * d < 0.32 || (mid && mid[2] > 0.3 && Math.hypot(q.x - mid[0], q.z - mid[1]) < 0.28)) return
    last = i; for (const s of [-1, 1]) kit.rod(p, '#c9c6bd', [q.x - q.dz * s * 0.055, Math.min(-0.05, height(q.x, q.z) - 0.05), q.z + q.dx * s * 0.055], [q.x - q.dz * s * 0.055, q.y - 0.05, q.z + q.dx * s * 0.055], 0.018)
  })
  // At both ends a round place to turn.
  const loop: T.Vector3[] = []
  for (const back of [false, true]) {
    const s = back ? -1 : 1, list = back ? pts.slice().reverse() : pts, { x, y, z, a } = turns(pts)[back ? 1 : 0]
    kit.disk(p, '#83878b', TURN + 0.05, 0.08, x, y - 0.075, z, TURN + 0.05, 28); kit.disk(p, '#8fae62', 0.06, 0.03, x, y, z, 0.05, 14)
    list.forEach((q, i) => { if (i % 3 === 0 && i > 2 && i < n - 2) loop.push(new T.Vector3(q.x - q.dz * s * LANE, q.y, q.z + q.dx * s * LANE)) })
    for (const w of [2.45, 1.6, 0.8, 0, -0.8, -1.6, -2.45]) loop.push(new T.Vector3(x + Math.cos(a + w) * 0.14, y + 0.004, z + Math.sin(a + w) * 0.14))
  }
  const way = new T.CatmullRomCurve3(loop, true); way.arcLengthDivisions = 1500
  const t = new T.Vector3()
  return {
    length: way.getLength(),
    /** Puts something that faces +x on the road: 0 to 1 is once there and back. */
    at(u: number, car: T.Object3D) { const k = ((u % 1) + 1) % 1; way.getPointAt(k, car.position); way.getTangentAt(k, t); car.rotation.set(0, Math.atan2(-t.z, t.x), Math.asin(t.y), 'YZX') },
  }
}
