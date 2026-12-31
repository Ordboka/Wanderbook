// The roads of Senja: along the shores, over the bridge from the mainland, through the mountains where there is no room beside them.
import * as T from 'three'
import { TAU, dice, lerp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'

const HALF = 0.1, LANE = 0.054, TURN = 0.15
export interface Way {
  line: P2[]
  /** How high the road has to be around a spot: [x, z, height, how far around]. Far above the ground it becomes a bridge. */
  tops?: readonly (readonly [x: number, z: number, y: number, r: number])[]
  /** Stones in the sea instead of a bridge. */
  dam?: boolean
  /** Under the mountain from one [x, z] to another. */
  tunnels?: readonly (readonly [from: P2, to: P2])[]
}
export interface Spot { x: number; y: number; z: number; dx: number; dz: number; /** On a bridge. */ open: boolean; /** In a tunnel. */ in: boolean; /** Just outside one: the mountain stays close. */ mouth?: boolean }
type Height = (x: number, z: number) => number

/** How high a road lies: it evens out the ground, and the land is then cut and filled to fit. */
export function lay({ line, dam, tops = [], tunnels = [] }: Way, height: Height, steep = 0.3): Spot[] {
  const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))); c.arcLengthDivisions = 900
  const n = Math.round(c.getLength() / 0.1), d = c.getLength() / n, low: number[] = []
  const near = ([x, z]: P2) => { let best = 0, far = 9; for (let i = 0; i <= n; i++) { const v = c.getPointAt(i / n), e = Math.hypot(v.x - x, v.z - z); if (e < far) { far = e; best = i } } return best }, under = tunnels.map((k) => k.map(near))
  const pts = Array.from({ length: n + 1 }, (_, i): Spot => { const v = c.getPointAt(i / n), t = c.getTangentAt(i / n); low.push(height(v.x, v.z)); return { x: v.x, y: Math.min(0.7, Math.max(0.1, low[i])), z: v.z, dx: t.x, dz: t.z, open: false, in: under.some(([a, b]) => i > a && i < b) } })
  for (let i = 0; i <= n; i++) if (pts[i].in) { let a = i, b = i; while (pts[a].in) a--; while (pts[b].in) b++; pts[i].y = lerp(pts[a].y, pts[b].y, (i - a) / (b - a)) }
  const even = (times: number) => { for (let k = 0; k < times; k++) { const y = pts.map((q) => q.y); pts.forEach((q, i) => { if (i && i < n) q.y = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4 }) } }
  even(60)
  for (const q of pts) for (const [x, z, top, r] of tops) if (Math.hypot(q.x - x, q.z - z) < r) q.y = Math.max(q.y, top)
  for (let i = 1; i <= n; i++) pts[i].y = Math.max(pts[i].y, pts[i - 1].y - steep * d)
  for (let i = n - 1; i >= 0; i--) pts[i].y = Math.max(pts[i].y, pts[i + 1].y - steep * d)
  even(8)
  pts.forEach((q, i) => (q.open = !dam && !q.in && q.y - low[i] > 0.24))
  pts.forEach((q, i) => (q.mouth = !q.in && [-4, -3, -2, -1, 1, 2, 3, 4].some((k) => pts[i + k]?.in)))
  // A dip of a few steps is filled in. Only a real gap gets a bridge.
  for (let i = 0; i <= n;) { let j = i; while (j <= n && pts[j].open === pts[i].open) j++; if (pts[i].open && j - i < 6) for (let k = i; k < j; k++) pts[k].open = false; i = j }
  return pts
}
/** The round places to turn at both ends: their middle, and which way the road came in. */
const turns = (pts: Spot[]) => [[pts.at(-1)!, 1], [pts[0], -1]].map((v) => { const [e, s] = v as [Spot, number], a = Math.atan2(e.dz * s, e.dx * s); return { x: e.x + Math.cos(a) * TURN, y: e.y, z: e.z + Math.sin(a) * TURN, a } })
/** Every spot that needs level ground: the road and where it ends. */
export const bed = (pts: Spot[]) => [...pts, ...turns(pts).flatMap(({ x, y, z }) => Array.from({ length: 7 }, (_, i): Spot => ({ x: x + (i ? 0.14 : 0) * Math.cos((i * TAU) / 6), y, z: z + (i ? 0.14 : 0) * Math.sin((i * TAU) / 6), dx: 1, dz: 0, open: false, in: false })))]
/** Draws the road. Cars go round it: out on the right, a turn at the end, and back. */
export function road(kit: Kit, p: T.Object3D, pts: Spot[], height: Height) {
  const n = pts.length - 1, d = Math.hypot(pts[1].x - pts[0].x, pts[1].z - pts[0].z)
  const pos: number[] = [], col: number[] = [], tone = new T.Color(), quad = (color: string, a: number[], b: number[], e: number[], f: number[]) => { tone.set(color); for (const v of [a, b, e, b, f, e]) { pos.push(...v); col.push(tone.r, tone.g, tone.b) } }
  const on = (i: number, s: number, up: number) => { const q = pts[i]; return [q.x - q.dz * s, q.y + up, q.z + q.dx * s] }
  /** The foot of the bank beside the road. */
  const foot = (i: number, s: number) => { const q = pts[i], w = s * (HALF + 0.03 + 0.4 * Math.max(0, q.y - height(q.x, q.z))), x = q.x - q.dz * w, z = q.z + q.dx * w; return [x, Math.min(q.y - 0.03, height(x, z) - 0.05), z] }
  for (let i = 0; i < n; i++) {
    const j = i + 1, b = pts[i].open || pts[j].open
    if (pts[i].in && pts[j].in) continue
    quad('#6d7177', on(i, -HALF, 0), on(i, HALF, 0), on(j, -HALF, 0), on(j, HALF, 0)) // the surface
    if (i % 4 < 2) quad('#efe9d8', on(i, -0.006, 0.004), on(i, 0.006, 0.004), on(j, -0.006, 0.004), on(j, 0.006, 0.004))
    for (const s of [-1, 1]) {
      const flip = (color: string, a: number[], e: number[], f: number[], g: number[]) => (s > 0 ? quad(color, a, e, f, g) : quad(color, e, a, g, f))
      if (b) { flip('#d6d3ca', on(i, s * HALF, 0.035), on(i, s * HALF, -0.06), on(j, s * HALF, 0.035), on(j, s * HALF, -0.06)); flip('#c3c0b7', on(i, s * (HALF - 0.012), 0), on(i, s * (HALF - 0.012), 0.035), on(j, s * (HALF - 0.012), 0), on(j, s * (HALF - 0.012), 0.035)); flip('#e4e1d8', on(i, s * (HALF - 0.012), 0.035), on(i, s * HALF, 0.035), on(j, s * (HALF - 0.012), 0.035), on(j, s * HALF, 0.035)) }
      else flip(dice(i, s) > 0.5 ? '#8a9088' : '#7f867e', on(i, s * HALF, 0), foot(i, s), on(j, s * HALF, 0), foot(j, s))
    }
    if (b) quad('#aeaba2', on(i, HALF, -0.06), on(i, -HALF, -0.06), on(j, HALF, -0.06), on(j, -HALF, -0.06))
  }
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
  let last = 0
  pts.forEach((q, i) => {
    if (!q.open || (i - last) * d < 0.32) return
    last = i; for (const s of [-1, 1]) kit.rod(p, '#c9c6bd', [q.x - q.dz * s * 0.055, Math.min(-0.05, height(q.x, q.z) - 0.05), q.z + q.dx * s * 0.055], [q.x - q.dz * s * 0.055, q.y - 0.05, q.z + q.dx * s * 0.055], 0.018)
  })
  // A tunnel mouth of concrete, with a black hole that the cars drive into.
  pts.forEach((q, i) => {
    if (q.in || !(pts[i + 1]?.in || pts[i - 1]?.in)) return
    const s = pts[i + 1]?.in ? 1 : -1, g = kit.group(p, q.x - q.dx * s * 0.07, q.y - 0.06, q.z - q.dz * s * 0.07); g.rotation.y = Math.atan2(-q.dx * s, -q.dz * s) // its front is +z
    kit.box(g, '#a9a79f', 0.34, 0.28, 0.3, 0, 0, -0.15); kit.box(g, '#c4c1b8', 0.38, 0.04, 0.33, 0, 0.26, -0.15); kit.box(g, '#17181d', 0.23, 0.19, 0.02, 0, 0.05, 0)
  })
  // At both ends a round place to turn.
  const loop: T.Vector3[] = []
  for (const back of [false, true]) {
    const s = back ? -1 : 1, list = back ? pts.slice().reverse() : pts, { x, y, z, a } = turns(pts)[back ? 1 : 0]
    kit.disk(p, '#6d7177', TURN + 0.05, 0.08, x, y - 0.075, z, TURN + 0.05, 28); kit.disk(p, '#8fae62', 0.05, 0.02, x, y, z, 0.045, 14)
    list.forEach((q, i) => { if (i % 3 === 0 && i > 2 && i < n - 2) loop.push(new T.Vector3(q.x - q.dz * s * LANE, q.y, q.z + q.dx * s * LANE)) })
    for (const w of [2.45, 1.6, 0.8, 0, -0.8, -1.6, -2.45]) loop.push(new T.Vector3(x + Math.cos(a + w) * 0.125, y + 0.004, z + Math.sin(a + w) * 0.125))
  }
  const way = new T.CatmullRomCurve3(loop, true); way.arcLengthDivisions = 1500
  const t = new T.Vector3(), dark = pts.filter((q, i) => q.in && pts[i - 1].in && pts[i + 1].in)
  return {
    length: way.getLength(),
    /** Puts something that faces +x on the road: 0 to 1 is once there and back. Deep in a tunnel it is gone, or it would show where the mountain is thin. */
    at(u: number, car: T.Object3D) { const k = ((u % 1) + 1) % 1; way.getPointAt(k, car.position); way.getTangentAt(k, t); car.rotation.set(0, Math.atan2(-t.z, t.x), Math.asin(t.y), 'YZX'); car.visible = !dark.some((q) => Math.hypot(q.x - car.position.x, q.z - car.position.z) < 0.09) },
  }
}
