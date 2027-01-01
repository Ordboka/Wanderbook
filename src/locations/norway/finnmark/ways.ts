// The rivers and the roads of the county map, as lines with a height of their own. Each one gets a level bed in the ground, and a road goes over a river on a bridge.
import * as T from 'three'
import { inReach, lerp, part, ramp } from '@/engine/ease'
import type { Kit, P2, P3, Paint } from '@/engine/kit'

type Height = (x: number, z: number) => number
interface Plan {
  /** Half as wide as it is drawn. */
  half: number
  line: P2[]
  /** Rivers run down to this height; roads do not have one. */
  mouth?: number
  /** Where it comes out of the hill it starts in. */
  gate?: P2
  /** From where to where it runs under the sea. */
  under?: [P2, P2]
}
/** The cable bridge of the show at Tana: the E6 crosses there, on a deck that the show takes away and puts back. */
export const TANA = { x: 8.76, z: -2.54, y: 0.12, turn: 0.1, half: 1.05, deck: 0.178, foot: 0.1 }
/** Units from the middle of the map, as real as the room allows. Rivers first: the roads build their bridges over them. */
const PLANS = {
  tana: { half: 0.13, mouth: 0.008, line: [[-4.95, 16.9], [-4.72, 15.6], [-3.95, 14.35], [-2.5, 13.75], [-2.05, 12.6], [-1.75, 11], [-1.72, 9.4], [-1.6, 7.76], [-0.66, 5.6], [1.1, 3.56], [2.87, 1.78], [3.66, 1.14], [5.5, -0.2], [7.3, -0.72], [8.3, -0.98], [8.85, -1.6], [8.76, -2.54], [8.67, -3.5], [8.85, -4.4], [9.3, -5.7], [9.5, -6.35]] },
  karasjohka: { half: 0.06, mouth: 0, line: [[-7.3, 8.5], [-6.4, 7.75], [-5.5, 7.4], [-4.0, 6.74], [-2.95, 6.72], [-2.2, 7.15], [-1.62, 7.8]] },
  alta: { half: 0.08, mouth: 0.008, line: [[-12.95, 15.9], [-13.35, 14.4], [-13.5, 12.7], [-13.45, 11.6], [-12.95, 10.2], [-11.95, 8.6], [-11.2, 7.1], [-10.65, 5.4], [-10.65, 4], [-11.25, 2.75], [-11.75, 1.85], [-11.92, 1.05], [-11.95, 0.4], [-12.25, -0.02], [-12.8, -0.15]] },
  pasvik: { half: 0.08, mouth: 0.008, line: [[9.6, 14.3], [10.6, 13.6], [11.6, 12.6], [12.25, 11.8], [12.6, 10.7], [13.4, 9.5], [14.7, 8.2], [16.05, 7.0], [16.8, 5.9], [17.4, 4.85], [17.62, 3.9], [17.5, 3.1], [17.32, 2.4], [17.2, 1.55]] },

  /** From Troms, out of the hill, past Alta and Lakselv, through Karasjok, down along the Tana, over it, and on to Kirkenes. */
  e6: { half: 0.12, gate: [-20.3, 2.75], line: [[-22.2, 3.3], [-21.2, 3.15], [-20.3, 2.75], [-19.35, 2.2], [-18.4, 0.9], [-17.1, -0.4], [-15.6, -0.95], [-14.6, -0.75], [-14.2, 0.0], [-13.95, 0.95], [-13.4, 1.62], [-12.7, 1.8], [-11.95, 1.62], [-11.35, 1.1], [-11.15, 0.3], [-11.3, -0.7], [-11.25, -1.7], [-9.7, -3.5], [-8.2, -5.1], [-7.4, -5.55], [-6.3, -5.72], [-5.65, -5.5], [-5.75, -4.9], [-6.05, -4.2], [-6.15, -3.5], [-5.95, -2.6], [-5.7, -1.7], [-5.55, -0.5], [-5.3, 0.9], [-5.05, 1.7], [-4.7, 3.9], [-4.2, 5.1], [-3.55, 5.85], [-2.7, 6.1], [-1.85, 5.85], [-1.2, 5.2], [0.45, 3.3], [2.2, 1.55], [3.3, 0.6], [5.0, -0.85], [6.6, -1.7], [7.3, -2.25], [7.71, -2.435], [8.76, -2.54], [9.81, -2.645], [10.25, -2.4], [10.35, -1.7], [11.2, -0.62], [12.1, 0.9], [12.95, 2.5], [13.8, 3.65], [14.9, 4.25], [15.95, 4.3]] },
  e75: { half: 0.108, line: [[10.33, -2.0], [10.9, -2.45], [11.6, -2.45], [12.8, -2.16], [14.5, -1.42], [15.9, -1.27], [17.6, -2.0], [19.4, -3.05], [20.35, -3.95]] },
  /** To the island of Magerøya, through the North Cape Tunnel. */
  e69: { half: 0.108, under: [[-2.62, -10.75], [-2.74, -12.2]], line: [[-5.72, -5.55], [-5.15, -6.0], [-4.65, -6.7], [-4.15, -7.45], [-3.05, -9.3], [-2.62, -10.2], [-2.62, -11.0], [-2.75, -11.7], [-2.7, -12.55]] },
  r93: { half: 0.108, line: [[-12.7, 1.8], [-12.72, 2.6], [-12.4, 3.8], [-11.75, 5.3], [-11.8, 6.7], [-12.6, 8.4], [-13.55, 10.1], [-14.02, 11.6], [-14.05, 12.9], [-13.75, 14.1]] },
  r94: { half: 0.108, line: [[-7.85, -5.32], [-8.6, -5.85], [-9.35, -6.2], [-10.0, -6.85], [-10.45, -7.55]] },
  r98: { half: 0.108, line: [[-5.54, -0.35], [-4.85, -0.45], [-4.3, -0.95], [-3.75, -1.8], [-3.25, -2.75], [-2.6, -3.75], [-1.5, -4.3], [0, -4.72], [1.5, -5.0], [2.7, -5.4], [4, -5.55], [5.2, -5.0], [6.2, -4.2], [7.0, -3.3], [7.45, -2.32]] },
  r890: { half: 0.108, line: [[10.02, -2.58], [9.95, -3.4], [10.05, -4.9], [10.6, -6.4], [11.6, -7.75], [12.7, -8.45], [13.45, -8.5]] },
} satisfies Record<string, Plan>
export type WayName = keyof typeof PLANS

const STEP = 0.06
interface Point { x: number; y: number; z: number; dx: number; dz: number; /** Half as wide as it is drawn here. */ half: number; /** On a bridge. */ open: boolean; /** On the bridge of the show, which is drawn there. */ stage: boolean; /** How far inside a hill, below zero in the open air. */ deep: number; /** So near the mouth that the sea comes in to meet it. */ sea?: boolean; /** Already in the sea. */ wet?: boolean }
export interface Way { name: WayName; river: boolean; half: number; pts: Point[]; long: number; at(d: number): Point; near(x: number, z: number): number }

/** `flat` is the ground without them. */
export function plan(flat: Height) {
  const ways = {} as Record<WayName, Way>, all: Way[] = []
  let gate = { x: 0, y: 0, z: 0, dx: 1, dz: 0 }; const mouths: { way: Way; i: number; to: 1 | -1 }[] = []
  for (const [name, { half, line, mouth, gate: door, under }] of Object.entries(PLANS as Record<WayName, Plan>) as [WayName, Plan][]) {
    const river = mouth !== undefined, c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), long = c.getLength(), n = Math.round(long / STEP), d = long / n
    const pts: Point[] = Array.from({ length: n + 1 }, (_, i) => { const v = c.getPointAt(i / n), t = c.getTangentAt(i / n); return { x: v.x, y: Math.max(river ? 0.01 : 0.12, flat(v.x, v.z)), z: v.z, dx: t.x, dz: t.z, half, open: false, stage: false, deep: -9 } })
    const near = (x: number, z: number) => { let best = 0, m = 1e9; pts.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < m) { m = q; best = i } }); return best }
    if (door) { const g = near(...door), high = pts[g].y; pts.forEach((p, i) => { p.deep = (g - i) * d; if (i < g) p.y = high }) }
    const [dive, rise] = (under ?? []).map((q) => near(...q)); if (under) pts.forEach((p, i) => (p.deep = Math.min(i - dive, rise - i) * d))
    // Water only runs down. The roads roll over the ground, but not over every bump.
    const smooth = (times: number, r: number, up = false) => { for (let k = 0; k < times; k++) { const y = pts.map((p) => p.y); pts.forEach((p, i) => { let sum = 0; for (let j = -r; j <= r; j++) sum += y[Math.min(n, Math.max(0, i + j))]; p.y = up ? Math.max(p.y, sum / (2 * r + 1)) : sum / (2 * r + 1) }) } }
    // At Tana the river is as wide as it feels.
    if (name === 'tana') for (const p of pts) p.half *= 1 + 2.6 * (1 - ramp(Math.hypot(p.x - TANA.x, p.z - TANA.z), 0.55, 1.35))
    if (river) { for (let i = 1; i <= n; i++) pts[i].y = Math.min(pts[i].y, pts[i - 1].y); smooth(3, 8); const low = !mouth ? ways.tana.at(ways.tana.near(pts[n].x, pts[n].z)).y : mouth; pts.forEach((p, i) => { p.sea = !!mouth && i > n - 9 }); pts.forEach((p, i) => (p.y = Math.max(low, lerp(p.y, low, ramp(i, n - 26, n - 11))))) }
    else {
      smooth(3, 10)
      // A side road starts at the height of the big one.
      if (all.some((w) => w.name === 'e6')) for (const e of [0, n]) { const s = ways.e6.near(pts[e].x, pts[e].z), q = ways.e6.at(s); if (Math.hypot(q.x - pts[e].x, q.z - pts[e].z) < 0.2) { const off = q.y - pts[e].y; pts.forEach((p, i) => (p.y += off * (1 - ramp(Math.abs(i - e), 3, 24)))) } }
      const steep = 0.24
      for (const o of all) if (o.river) for (const p of pts) { const q = o.at(o.near(p.x, p.z)), far = Math.hypot(p.x - q.x, p.z - q.z); if (far < half + o.half + 0.08) p.y = Math.max(p.y, q.y + 0.13); if (far < o.half + 0.17) p.open = true }
      if (name === 'e6') for (const p of pts) { const u = Math.abs((p.x - TANA.x) * Math.cos(TANA.turn) - (p.z - TANA.z) * Math.sin(TANA.turn)); if (Math.hypot(p.x - TANA.x, p.z - TANA.z) < 1.6 && u < TANA.half + 0.6) { p.stage = u < TANA.half; p.y = TANA.y + (p.stage ? lerp(TANA.deck, TANA.foot, part(u, 0.62, 1.07)) : TANA.foot - 0.022); p.open = u < 0.75 } }
      const fixed = (p: Point) => p.stage || p.deep > 0 || (name === 'e6' && Math.hypot(p.x - TANA.x, p.z - TANA.z) < 1.3)
      for (let i = 1; i <= n; i++) if (!fixed(pts[i])) pts[i].y = Math.max(pts[i].y, pts[i - 1].y - steep * d)
      for (let i = n - 1; i >= 0; i--) if (!fixed(pts[i])) pts[i].y = Math.max(pts[i].y, pts[i + 1].y - steep * d)
      const y = pts.map((p) => p.y); smooth(6, 3, true); pts.forEach((p, i) => { if (fixed(p)) p.y = y[i] })
      if (door) { const m = pts[near(...door)]; gate = { x: m.x, y: m.y, z: m.z, dx: -m.dx, dz: -m.dz } }
    }
    const w: Way = { name, river, half, pts, long, near: (x, z) => near(x, z) * d, at(s) { const q = part(s, 0, long) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i, a = pts[i], b = pts[i + 1]; return { ...a, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), dx: lerp(a.dx, b.dx, k), dz: lerp(a.dz, b.dz, k), deep: lerp(a.deep, b.deep, k) } } }
    ways[name] = w; all.push(w); if (under) mouths.push({ way: w, i: dive, to: 1 }, { way: w, i: rise, to: -1 })
  }
  /** Where a road ends people can turn: a round square with a stone in the middle. */
  const ends = (['e6', 'e75', 'e69', 'r93', 'r94', 'r890'] as const).map((id) => { const p = ways[id].pts.at(-1)!; return { way: ways[id], x: p.x + p.dx * TURN, z: p.z + p.dz * TURN, y: p.y } })
  // Which lines are near is looked up in squares.
  const CELL = 0.5, REACH = 1.2, cells = new Map<number, [Way, Point][]>(), key = (i: number, j: number) => i * 4096 + j, none: [Way, Point][] = []
  for (const w of all) for (const p of w.pts) for (let i = Math.floor((p.x - REACH) / CELL); i <= Math.floor((p.x + REACH) / CELL); i++) for (let j = Math.floor((p.z - REACH) / CELL); j <= Math.floor((p.z + REACH) / CELL); j++) { const k = key(i, j), l = cells.get(k); if (l) l.push([w, p]); else cells.set(k, [[w, p]]) }
  const around = (x: number, z: number) => cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? none
  /** The ground with the beds in it, and a hill over the tunnel. */
  function bed(y: number, x: number, z: number) {
    const best = new Map<Way, [number, Point]>(); for (const [w, p] of around(x, z)) { if (p.open || p.stage || p.deep > 0.3) continue; const o = best.get(w); if (o && !inReach(p.x - x, p.z - z, Math.max(0, o[0] + p.half))) continue; const d = Math.hypot(p.x - x, p.z - z) - p.half; if (!o || d < o[0]) best.set(w, [d, p]) }
    let most = 0, sum = 0, all = 0
    for (const [w, [d, p]] of best) { const k = 1 - ramp(d, 0.19, w.river ? 0.5 : 0.6); if (k <= 0) continue; const heavy = k ** 8 * (w.river ? 2 : 1); most = Math.max(most, k); sum += (p.sea ? -0.22 : p.y) * heavy; all += heavy }
    for (const e of ends) { const k = 1 - ramp(Math.hypot(x - e.x, z - e.z), TURN + 0.25, TURN + 0.65); if (k > 0) { const heavy = k ** 8; most = Math.max(most, k); sum += e.y * heavy; all += heavy } }
    if (all) y = lerp(y, sum / all, most)
    const a = (x - gate.x) * gate.dx + (z - gate.z) * gate.dz, b = Math.abs((x - gate.x) * gate.dz - (z - gate.z) * gate.dx)
    if (a > -0.6 && a < 0.42 && b < 0.5) return y // the way in stays clear
    return a > 0.42 && a < 2 && b < 1.3 ? Math.max(y, lerp(y, gate.y + 0.5, (1 - ramp(a, 0.95, 1.9)) * (1 - ramp(b, 0.36, 1.1)))) : y
  }
  /** Units to the edge of the nearest line. */
  const free = (x: number, z: number) => { let d = REACH; for (const [, p] of around(x, z)) if (p.deep < 0.7) d = Math.min(d, Math.hypot(p.x - x, p.z - z) - p.half); for (const e of ends) d = Math.min(d, Math.hypot(x - e.x, z - e.z) - TURN - 0.07); return d }
  return { ...ways, all, bed, free, gate, mouths, ends }
}
export type Ways = ReturnType<typeof plan>
const TURN = 0.17

/** Lifts a line where the ground, which is drawn in big triangles, would stick out of it. */
export function settle(ways: Ways, skin: Height) {
  for (const w of ways.all) {
    const n = w.pts.length - 1
    for (const p of w.pts) { if (p.stage) continue; if (p.deep > -0.1 || p.open) { p.y += 0.022; continue } let y = p.y; for (const s of [-1.1, -0.5, 0, 0.5, 1.1]) y = Math.max(y, skin(p.x - p.dz * p.half * s, p.z + p.dx * p.half * s)); p.y = p.sea ? 0.012 : y + (w.river ? 0.014 : 0.022); p.wet = w.river && [-1, 0, 1].every((s) => skin(p.x + p.dx * 0.1 - p.dz * w.half * s, p.z + p.dz * 0.1 + p.dx * w.half * s) <= 0.002) }
    for (let k = 0; k < (w.river ? 3 : 8); k++) { const y = w.pts.map((p) => p.y); w.pts.forEach((p, i) => { if (i && i < n && !p.stage && !p.sea) p.y = Math.max(p.y, (y[i - 1] + y[i + 1]) / 2) }) }
  }
  for (const e of ways.ends) { let y = e.way.pts.at(-1)!.y; for (let i = 0; i < 12; i++) for (const r of [0, 0.12, TURN + 0.07]) y = Math.max(y, skin(e.x + Math.cos(i * 0.524) * r, e.z + Math.sin(i * 0.524) * r) + 0.02); e.y = y; const l = e.way.pts.length - 1; e.way.pts.forEach((p, i) => (p.y = Math.max(p.y, lerp(p.y, y, ramp(i, l - 8, l))))) }
  ways.gate.y = ways.e6.at(ways.e6.near(ways.gate.x, ways.gate.z)).y
}
export function draw(kit: Kit, root: T.Object3D, ways: Ways, blue: Paint, seen: (x: number, z: number) => boolean) {
  const g = kit.group(root), on = (q: Point, s: number, y: number): P3 => [q.x - q.dz * s, y, q.z + q.dx * s]
  function ribbon(w: Way, a: number, b: number, up: number, paint: Paint, thick: number, spread = 0, only: (p: Point, i: number) => boolean = () => true, brook = 0) {
    const pos: number[] = [], quad = (...q: P3[]) => { for (const k of [0, 1, 2, 1, 3, 2]) pos.push(...q[k]) }
    w.pts.forEach((m, i) => {
      const n = w.pts[i + 1]; if (!n || m.stage || m.wet || m.deep > 0.3 || !only(m, i) || !seen(m.x, m.z) || !seen(n.x, n.z)) return
      const k = (brook ? 0.15 + 0.85 * ramp(i * STEP, 0, brook) : 1) * (m.half / w.half), l = (brook ? 0.15 + 0.85 * ramp((i + 1) * STEP, 0, brook) : 1) * (n.half / w.half), t = m.y + up, u = n.y + up
      quad(on(m, a * k, t), on(m, b * k, t), on(n, a * l, u), on(n, b * l, u))
      if (thick) { const s = m.open ? 0 : spread; quad(on(m, a * k - s, t - thick), on(m, a * k, t), on(n, a * l - s, u - thick), on(n, a * l, u)); quad(on(m, b * k, t), on(m, b * k + s, t - thick), on(n, b * l, u), on(n, b * l + s, u - thick)); if (m.open) quad(on(m, b, t - thick), on(m, a, t - thick), on(n, b, u - thick), on(n, a, u - thick)) }
    })
    const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.computeVertexNormals(); kit.mesh(g, m, paint)
  }
  for (const w of ways.all) {
    if (w.river) { ribbon(w, -w.half, w.half, 0, blue, 0.05, 0.02, undefined, w.name === 'pasvik' ? 0 : 3); continue }
    ribbon(w, -w.half, w.half, 0, '#6b6970', 0.06, 0.03); ribbon(w, -0.005, 0.005, 0.004, '#d9d5cc', 0, 0, (_, i) => i % 5 < 2)
    if (w.pts.some((p) => p.open && !p.stage)) for (const s of [-1, 1]) ribbon(w, s * (w.half + 0.004) - 0.009, s * (w.half + 0.004) + 0.009, 0.05, '#e4e2dc', 0.1, 0, (p) => p.open)
  }
  for (const e of ways.ends) { kit.disk(g, '#6b6970', TURN + 0.09, 0.05, e.x, e.y - 0.048, e.z, TURN + 0.07, 26); kit.disk(g, '#8a9a5f', 0.075, 0.02, e.x, e.y - 0.002, e.z, 0.065, 14); kit.ball(g, '#a8a49a', 0.035, e.x, e.y + 0.025, e.z, 0.03) }
  const a = 0.15, h = 0.24, arch = (r: number, top: number): P2[] => [[r, 0], [r, top - r * 0.6], ...Array.from({ length: 9 }, (_, i): P2 => { const q = (i / 8) * Math.PI; return [Math.cos(q) * r, top - r * 0.6 + Math.sin(q) * r * 0.6] }), [-r, top - r * 0.6], [-r, 0]]
  const out = arch(a + 0.07, h + 0.07), hole = arch(a, h); out[0][1] = out[out.length - 1][1] = -0.12
  const portal = ({ x, y, z, dx, dz }: typeof ways.gate, hill: number) => {
    const p = kit.group(g, x, y, z); p.rotation.y = Math.atan2(dx, dz) // +z is into the hill
    kit.cut(p, '#a9a49a', [...out, [-a, -0.12], ...hole.slice().reverse(), [a, -0.12]], 0.12, 0, 0, 0.02); kit.cut(p, '#8f8a80', out.map(([u, v]): P2 => [u * 0.96, v - 0.012]), hill, 0, 0, 0.1 + hill / 2); kit.cut(p, '#17181d', hole, 0.02, 0, 0, 0.09)
  }
  // The hill in the west, where the road comes from Troms, and both ends of the road under the sea.
  portal(ways.gate, 0.6)
  for (const { way, i, to } of ways.mouths) { const q = way.pts[i]; portal({ x: q.x, y: q.y, z: q.z, dx: q.dx * to, dz: q.dz * to }, 0.34) }
}

/** One piece of a trip: a road from `from` to `to`, where 0 is its start and nothing its end. */
export type Leg = readonly [WayName, from?: P2 | null, to?: P2 | null]
export interface Tour { x: number; y: number; z: number; hidden: boolean; stage: boolean }
/** Where roads meet: x, z, how wide. */
const FORKS = [[10.2, -2.35, 0.75], [7.3, -2.3, 0.5], [-5.55, -0.4, 0.45], [-5.7, -5.55, 0.45], [-7.8, -5.35, 0.45], [-12.7, 1.8, 0.45]]
const LANE = 0.06, GAP = 0.05
/** There and back along these roads, always on the right, and round the turning places at the ends. */
export function tour(ways: Ways, legs: Leg[], tunnel = false) {
  const raw: Tour[] = [], side = (w: Way, i: number, s: number, dir: number): Tour => { const p = w.pts[i]; return { x: p.x - p.dz * s * dir, y: p.y, z: p.z + p.dx * s * dir, hidden: p.deep > 0.3, stage: p.stage } }
  const go = (list: Leg[], back: boolean) => list.forEach(([id, from, to], k) => {
    const w = ways[id], n = w.pts.length - 1, index = (q: P2 | null | undefined, none: number) => (q ? Math.round((w.near(...q) / w.long) * n) : none), a = index(from, from === null ? n : 0), b = index(to, to === null ? 0 : n), up = b > a, dir = (up ? 1 : -1) * (back ? -1 : 1), [s, e] = back ? [b, a] : [a, b]
    // Room for a bend where one road leaves another.
    const first = k ? 3 : 0, last = k < list.length - 1 ? 3 : 0
    for (let i = s + dir * first; dir > 0 ? i <= e - last : i >= e + last; i += dir) raw.push(side(w, i, LANE, dir))
  })
  const turn = (id: WayName) => { const e = ways.ends.find((q) => q.way.name === id)!, p = e.way.pts.at(-1)!, a0 = Math.atan2(-p.dz, -p.dx); for (let i = 0; i <= 14; i++) { const a = a0 - 0.62 - (i / 14) * (Math.PI * 2 - 1.24); raw.push({ x: e.x + Math.cos(a) * 0.145, y: e.y, z: e.z + Math.sin(a) * 0.145, hidden: false, stage: false }) } }
  go(legs, false); turn(legs.at(-1)![0]); go([...legs].reverse(), true); if (!tunnel) turn(legs[0][0])
  // Evenly spread, and a little rounder than the pieces it is made of.
  const c = new T.CatmullRomCurve3(raw.map((p) => new T.Vector3(p.x, p.y, p.z)), true, 'centripetal'), sum = [0]; for (let i = 0; i < raw.length; i++) { const a = raw[i], b = raw[(i + 1) % raw.length]; sum.push(sum[i] + Math.hypot(b.x - a.x, b.z - a.z)) }
  const long = sum[raw.length], n = Math.round(long / GAP), v = new T.Vector3(); let k = 0
  let pts = Array.from({ length: n }, (_, i): Tour => { const s = (i / n) * long; while (sum[k + 1] < s) k++; const q = raw[k]; c.getPoint((k + (s - sum[k]) / Math.max(1e-6, sum[k + 1] - sum[k])) / raw.length, v); return { ...q, x: v.x, y: v.y, z: v.z } })
  for (let r = 0; r < 6; r++) pts = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; return { ...p, x: (a.x + 2 * p.x + b.x) / 4, y: (a.y + 2 * p.y + b.y) / 4, z: (a.z + 2 * p.z + b.z) / 4 } })
  const at = (d: number) => { const q = ((((d / long) % 1) + 1) % 1) * n, i = Math.floor(q) % n, a = pts[i], b = pts[(i + 1) % n], f = q - Math.floor(q); return { ...a, x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), z: lerp(a.z, b.z, f) } }
  return { long, at }
}
/** Everyday cars, which keep their distance. `still` holds them back for a while, and `gone` takes them off the map. */
export function traffic(every: (f: (t: number, dt: number) => void) => void, trips: { on: ReturnType<typeof tour>; cars: T.Object3D[]; first?: number }[], still: () => boolean, gone: () => boolean) {
  const SPEED = 0.42, all = trips.flatMap(({ on, cars, first = 0 }) => cars.map((g, i) => ({ g, on, d: ((i + 0.5) / cars.length) * on.long + first, x: 0, z: 0, dx: 1, dz: 0, v: SPEED, size: g.scale.x, shy: 0, queue: false })))
  const place = (c: (typeof all)[number]) => { const p = c.on.at(c.d), a = c.on.at(c.d - 0.08), b = c.on.at(c.d + 0.08), run = Math.hypot(b.x - a.x, b.z - a.z) || 1; c.x = p.x; c.z = p.z; c.dx = (b.x - a.x) / run; c.dz = (b.z - a.z) / run; c.g.position.set(p.x, p.y, p.z); c.g.rotation.set(0, -Math.atan2(c.dz, c.dx), Math.atan2(b.y - a.y, run), 'YXZ'); c.shy = Math.max(0, Math.min(1, c.shy + (Math.hypot(p.x - TANA.x, p.z - TANA.z) < 1.7 && still() ? 0.12 : -0.12))); c.g.scale.setScalar(c.size * (1 - 0.999 * c.shy)); c.g.visible = !p.hidden && !gone() && c.shy < 0.98 }
  all.forEach(place)
  const inside = (c: (typeof all)[number], [x, z, r]: number[], more = 0) => Math.hypot(c.x - x, c.z - z) < r + more
  every((_, dt) => {
    const step = Math.min(dt, 0.1)
    all.forEach((c, i) => {
      // One at a time where roads meet, unless they go the same way.
      const gate = FORKS.find((f) => inside(c, f, 0.12)), entered = gate && inside(c, gate); c.queue = !!gate && !entered && (gate[0] - c.x) * c.dx + (gate[1] - c.z) * c.dz > 0 && all.some((o) => o !== c && inside(o, gate) && o.dx * c.dx + o.dz * c.dz < 0.8)
      // Whoever is close in front has the right of way. Two that wait for each other: the first on the list goes.
      const wait = still() || c.queue || all.some((o, j) => { if (o === c || (entered && o.queue)) return false; const x = o.x - c.x, z = o.z - c.z, a = x * c.dx + z * c.dz, b = Math.abs(x * c.dz - z * c.dx), same = o.dx * c.dx + o.dz * c.dz; if (a <= 0 || a > 0.42 || b > (same > 0.5 ? 0.1 : same < -0.5 ? 0.07 : 0.2)) return false; const his = -x * o.dx - z * o.dz; return his <= 0 || his > 0.42 || j < i })
      c.v += ((wait ? 0 : SPEED) - c.v) * Math.min(1, step * (wait ? 14 : 2)); c.d += c.v * step; place(c)
    })
  })
  return all
}
