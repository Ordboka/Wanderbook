// Rivers, railways and the big road as lines with a height of their own. Each one gets a level bed in the ground, goes over the next one on a bridge, and comes out of a hill at the edge of the county.
import * as T from 'three'
import type { Kit, P2, P3, Paint } from '@/engine/kit'
import { inReach, lerp, part, ramp } from '@/engine/ease'

type Height = (x: number, z: number) => number
interface Plan {
  sort: 'rail' | 'road' | 'river'
  /** Half as wide as it is drawn. */
  half: number
  line: P2[]
  /** How high it is there, if not as high as the ground. In between it finds its own way. */
  pins?: [x: number, z: number, y: number][]
  /** Where it is inside a hill: from one mouth to the next. No mouth means the end of the line. */
  tunnels?: [P2 | null, P2 | null][]
  /** Crosses that line on a bridge. Rivers are always crossed on one. */
  over?: string
}
/** Water on the big lakes: metres above the sea, as `land.ts` counts them. */
const MJOSA = 0.329, OYEREN = 0.292
/** Units from the middle of the map, as real as the room allows. Rivers first: the others build their bridges over them. */
const PLANS = {
  glomma: { sort: 'river', half: 0.1, line: [[16.95, -14.1], [17.2, -13.0], [17.55, -11.8], [17.8, -10.7], [18.25, -9.4], [18.2, -7.7], [17.6, -7.0], [16.6, -7.7], [15.4, -7.65], [14.6, -8.3], [12.6, -9.0], [11.75, -9.5], [11.4, -8.5], [10.3, -7.65], [9.65, -6.9], [9.1, -6.3], [8.1, -6.05], [7.6, -5.4], [7.3, -4.6], [6.65, -3.75], [6.0, -3.0], [5.6, -2.0], [5.05, -1.05], [4.35, -0.4], [3.6, -0.1], [3.05, 0.45], [2.8, 1.25], [2.6, 2.1], [2.5, 2.62]], pins: [[2.57, 2.25, OYEREN], [2.5, 2.62, OYEREN]] },
  vorma: { sort: 'river', half: 0.085, line: [[3.34, -14.95], [3.5, -14.6], [3.95, -14.05], [4.3, -13.2], [4.55, -12.2], [4.8, -11.1], [5.05, -10.0], [5.4, -8.95], [5.9, -7.9], [6.2, -6.9], [6.7, -6.05], [7.55, -5.35]], pins: [[3.34, -14.95, MJOSA], [7.55, -5.35, OYEREN + 0.02]] },
  leira: { sort: 'river', half: 0.055, line: [[-3.6, -10.1], [-2.9, -9.95], [-2.35, -9.35], [-2.2, -8.4], [-2.35, -7.4], [-2.1, -6.3], [-1.4, -5.5], [-0.55, -4.9], [-0.1, -4.1], [0.05, -3.2], [0.4, -2.4], [0.5, -1.5], [0.6, -0.8], [1.05, -0.3], [1.5, 0.3], [1.6, 1.0], [1.62, 1.7], [1.8, 2.4]], pins: [[1.8, 2.4, OYEREN]] },
  sandvik: { sort: 'river', half: 0.045, line: [[-11.95, 0.85], [-11.9, 1.3], [-11.75, 1.9], [-11.35, 2.7], [-11.2, 3.5], [-11.05, 4.3], [-10.7, 4.95], [-10.3, 5.5]], pins: [[-10.3, 5.5, 0.005]] },
  south: { sort: 'river', half: 0.1, line: [[3.35, 12.4], [2.6, 12.9], [1.9, 13.7], [1.0, 14.3], [0.85, 15.2], [1.3, 16.2], [2.1, 17.0], [2.6, 18.3], [2.2, 19.8], [1.7, 21.3], [2.0, 23.9]], pins: [[3.35, 12.4, OYEREN], [2.0, 23.9, 0.1]] },

  /** From Mjøsa past Eidsvoll and the airport to Lillestrøm, under the capital, and out along the fjord to Asker. */
  main: { sort: 'rail', half: 0.125, line: [[4.75, -19.6], [4.3, -18.6], [4.0, -17.6], [3.87, -16.6], [3.87, -15.6], [3.8, -14.8], [3.55, -13.9], [3.5, -13.0], [3.8, -12.1], [4.15, -11.2], [4.22, -10.3], [4.02, -9.4], [3.6, -8.5], [3.2, -7.7], [3.0, -6.8], [2.9, -5.8], [2.68, -4.6], [2.35, -3.65], [2.15, -2.8], [1.98, -2.0], [1.6, -1.3], [1.0, -0.65], [0.6, 0.15], [0.35, 0.95], [-0.2, 1.65], [-1.0, 2.15], [-1.9, 2.55], [-2.7, 2.85], [-3.6, 3.0], [-4.8, 3.05], [-6.2, 3.0], [-7.3, 3.12], [-8.3, 3.22], [-9.3, 3.12], [-10.1, 3.3], [-10.55, 3.95], [-10.72, 4.75], [-11.0, 5.55], [-11.6, 6.4], [-12.35, 7.15], [-13.2, 7.7], [-14.1, 7.85], [-15.0, 7.4]],
    pins: [[4.0, -17.6, 0.46], [-2.35, 2.72, 0.3], [-7.75, 3.17, 0.16], [-13.05, 7.62, 0.38]], tunnels: [[null, [4.0, -17.6]], [[-2.35, 2.72], [-7.75, 3.17]], [[-13.05, 7.62], null]] },
  /** From Lillestrøm over the Glomma and up along it to Kongsvinger. */
  east: { sort: 'rail', half: 0.125, line: [[-0.95, 2.62], [-0.35, 2.33], [0.25, 1.95], [0.95, 1.6], [1.75, 1.42], [2.6, 1.32], [3.4, 1.12], [4.15, 0.7], [4.85, 0.1], [5.5, -0.65], [6.1, -1.55], [6.6, -2.5], [7.2, -3.35], [7.9, -4.15], [8.75, -4.95], [9.6, -5.35], [10.5, -5.45], [11.6, -5.2], [12.4, -4.8]], pins: [[10.05, -5.42, 0.4]], tunnels: [[[10.05, -5.42], null]] },
  /** Out of the long tunnel from Oslo, through Ski and on to Moss. */
  ski: { sort: 'rail', half: 0.125, line: [[-2.15, 4.3], [-2.35, 5.3], [-2.6, 6.3], [-2.85, 7.3], [-2.98, 8.4], [-3.0, 9.5], [-3.03, 10.6], [-3.25, 11.8], [-3.65, 13.0], [-4.05, 14.3], [-4.4, 15.6], [-4.65, 17.0], [-4.75, 18.3], [-4.7, 19.6], [-4.6, 21.2]], pins: [[-2.7, 6.45, 0.35], [-4.72, 19.2, 0.15]], tunnels: [[null, [-2.7, 6.45]], [[-4.72, 19.2], null]] },
  e6: { sort: 'road', half: 0.14, line: [[5.5, -19.4], [5.05, -18.5], [4.72, -17.6], [4.6, -16.6], [4.6, -15.6], [4.68, -14.6], [4.95, -13.6], [5.2, -12.6], [5.4, -11.6], [5.55, -10.6], [5.35, -9.6], [4.85, -8.6], [4.3, -7.6], [3.95, -6.6], [3.8, -5.5], [3.68, -4.5], [3.55, -3.6], [3.15, -2.85], [2.5, -2.48], [1.7, -2.36], [0.95, -2.22], [0.2, -1.95], [-0.6, -1.65], [-1.5, -1.35], [-2.35, -0.75], [-2.95, 0.15], [-3.4, 1.2], [-3.65, 2.3], [-3.75, 3.5], [-3.78, 4.7], [-3.8, 6.0], [-3.68, 7.3], [-3.58, 8.5], [-3.55, 9.6], [-3.62, 10.7], [-3.9, 11.9], [-4.25, 13.1], [-4.68, 14.4], [-5.05, 15.7], [-5.3, 17.0], [-5.4, 18.3], [-5.35, 19.6], [-5.25, 21.2]], pins: [[4.72, -17.6, 0.6], [-3.71, 2.85, 0.6], [-5.38, 19.2, 0.15]], tunnels: [[null, [4.72, -17.6]], [[-5.38, 19.2], null]], over: 'main' },
} satisfies Record<string, Plan>
export type WayName = keyof typeof PLANS

const STEP = 0.06, TRAIN = 0.37
interface Point { x: number; y: number; z: number; dx: number; dz: number; /** On a bridge. */ open: boolean; /** How far inside a tunnel, below zero in the open air. */ deep: number; /** Already in a lake. */ wet?: boolean }
export interface Way {
  name: string; sort: Plan['sort']; half: number; pts: Point[]; long: number
  /** After `d` units. */
  at(d: number): Point
  /** How far along the point nearest to this one is. */
  near(x: number, z: number): number
  mouths: { x: number; y: number; z: number; /** Into the hill. */ dx: number; dz: number; d: number; sort: Plan['sort'] }[]
}
/** Puts something that points along +x on a line, `d` units from the start and `side` to the right. Not to be seen inside a hill. */
export function drive(o: T.Object3D, w: Way, d: number, up = 0, back = false, side = 0) {
  const p = w.at(d), a = w.at(d - 0.14), b = w.at(d + 0.14), s = back ? -1 : 1, dx = (b.x - a.x) * s, dz = (b.z - a.z) * s, run = Math.hypot(dx, dz) || 1
  o.position.set(p.x - (dz / run) * side, p.y + up, p.z + (dx / run) * side); o.rotation.set(0, Math.atan2(-dz, dx), Math.atan2((b.y - a.y) * s, run), 'YXZ'); o.visible = p.deep < 0.36
}

export function plan(ground: Height) {
  const ways = {} as Record<WayName, Way>, all: Way[] = []
  for (const [name, { sort, half, line, pins = [], tunnels = [], over }] of Object.entries(PLANS as Record<string, Plan>)) {
    const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), long = c.getLength(), n = Math.round(long / STEP), d = long / n, pts: Point[] = Array.from({ length: n + 1 }, (_, i) => { const v = c.getPointAt(i / n), t = c.getTangentAt(i / n); return { x: v.x, y: Math.max(0.02, ground(v.x, v.z)), z: v.z, dx: t.x, dz: t.z, open: false, deep: -9 } })
    const near = (x: number, z: number) => { let best = 0, m = 1e9; pts.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < m) { m = q; best = i } }); return best }
    const mouths: Way['mouths'] = []
    for (const t of tunnels) {
      const [a, b] = t.map((p, i) => (p ? near(...p) : i ? n + 99 : -99)); for (let i = Math.max(0, a); i <= Math.min(n, b); i++) pts[i].deep = Math.min(i - a, b - i) * d
      if (t[0]) { const p = pts[a]; mouths.push({ x: p.x, y: 0, z: p.z, dx: p.dx, dz: p.dz, d: a * d, sort }) } if (t[1]) { const p = pts[b]; mouths.push({ x: p.x, y: 0, z: p.z, dx: -p.dx, dz: -p.dz, d: b * d, sort }) }
    }
    // Water only runs down. The others roll over the ground, but not over every bump.
    if (sort === 'river') for (let i = 1; i <= n; i++) pts[i].y = Math.min(pts[i].y, pts[i - 1].y)
    const smooth = (times: number, r: number, up = false) => { for (let k = 0; k < times; k++) { const y = pts.map((p) => p.y); let sum = 0; const get = (i: number) => y[Math.min(n, Math.max(0, i))]; for (let i = -r; i <= r; i++) sum += get(i); pts.forEach((p, i) => { p.y = up ? Math.max(p.y, sum / (2 * r + 1)) : sum / (2 * r + 1); sum += get(i + r + 1) - get(i - r) }) } }
    smooth(3, sort === 'river' ? 8 : 13)
    const fix = pins.map(([x, z, y]) => { const i = near(x, z); return { i, off: y - pts[i].y } }).sort((a, b) => a.i - b.i)
    if (sort === 'river' && fix.length) { const first = fix[0], last = fix.at(-1)!, high = fix.length > 1 ? first.off + pts[first.i].y : Infinity, low = last.off + pts[last.i].y; pts.forEach((p, i) => (p.y = Math.max(low, Math.min(high, i > last.i - 40 ? lerp(p.y, low, ramp(i, last.i - 40, last.i)) : p.y)))) }
    else { const y = pts.map((p) => p.y); for (const { i, off } of fix) pts.forEach((p, k) => (p.y += off * (1 - ramp(Math.abs(k - i), 4, 30)))); pts.forEach((p, i) => { if (p.deep > 0) { const a = fix.findLast((f) => f.i <= i), b = fix.find((f) => f.i >= i); p.y = a && b ? lerp(a.off + y[a.i], b.off + y[b.i], (i - a.i) / Math.max(1, b.i - a.i)) : (a ?? b)!.off + y[(a ?? b)!.i] } }) }
    // Bridges.
    if (sort !== 'river') {
      const steep = sort === 'rail' ? 0.12 : 0.2
      for (const o of all) if (o.sort === 'river' || o.name === over) for (const p of pts) { if (p.deep > -0.2) continue; const q = o.at(o.near(p.x, p.z)), far = Math.hypot(p.x - q.x, p.z - q.z), rail = o.sort === 'rail'; if (q.deep > 0) continue; if (far < half + o.half + (rail ? 0.16 : 0.08)) { p.y = Math.max(p.y, q.y + (rail ? TRAIN + 0.06 : 0.13)); if (rail) for (const r of pts) if (Math.hypot(r.x - p.x, r.z - p.z) < 0.5) r.open = true } if (!rail && far < o.half + 0.2) p.open = true }
      const lift = pts.map((p) => p.y)
      for (let i = 1; i <= n; i++) if (pts[i].deep < 0) pts[i].y = Math.max(pts[i].y, pts[i - 1].y - steep * d)
      for (let i = n - 1; i >= 0; i--) if (pts[i].deep < 0) pts[i].y = Math.max(pts[i].y, pts[i + 1].y - steep * d)
      if (lift.some((y, i) => y !== pts[i].y)) smooth(8, 3, true)
    }
    for (const m of mouths) m.y = pts[Math.round(m.d / d)].y
    const w: Way = { name, sort, half, pts, long, mouths, near: (x, z) => near(x, z) * d, at(s) { const q = part(s, 0, long) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i, a = pts[i], b = pts[i + 1]; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), dx: lerp(a.dx, b.dx, k), dz: lerp(a.dz, b.dz, k), open: a.open, deep: lerp(a.deep, b.deep, k) } } }
    ways[name as WayName] = w; all.push(w)
  }
  // Which lines are near is looked up in squares.
  const CELL = 0.5, REACH = 1.2, cells = new Map<number, [Way, Point][]>(), key = (i: number, j: number) => i * 4096 + j, none: [Way, Point][] = []
  for (const w of all) for (const p of w.pts) for (let i = Math.floor((p.x - REACH) / CELL); i <= Math.floor((p.x + REACH) / CELL); i++) for (let j = Math.floor((p.z - REACH) / CELL); j <= Math.floor((p.z + REACH) / CELL); j++) { const k = key(i, j), l = cells.get(k); if (l) l.push([w, p]); else cells.set(k, [[w, p]]) }
  const around = (x: number, z: number) => cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? none
  const mouths = all.flatMap((w) => w.mouths)
  /** The ground with the beds in it, and a hill over every tunnel. */
  function bed(y: number, x: number, z: number) {
    const best = new Map<Way, [number, Point]>(); for (const [w, p] of around(x, z)) { if (p.open || p.deep > 0.3) continue; const o = best.get(w); if (o && !inReach(p.x - x, p.z - z, Math.max(0, o[0] + w.half))) continue; const d = Math.hypot(p.x - x, p.z - z) - w.half; if (!o || d < o[0]) best.set(w, [d, p]) }
    let most = 0, sum = 0, all = 0
    for (const [w, [d, p]] of best) { const k = 1 - ramp(d, 0.2, w.sort === 'river' ? 0.5 : 0.62); if (k <= 0) continue; const heavy = k ** 8 * (w.sort === 'river' ? 2 : 1); most = Math.max(most, k); sum += p.y * heavy; all += heavy }
    if (all) y = lerp(y, sum / all, most)
    const inside = mouths.map((m) => ({ m, a: (x - m.x) * m.dx + (z - m.z) * m.dz, b: Math.abs((x - m.x) * m.dz - (z - m.z) * m.dx), road: m.sort === 'road' ? 0.1 : 0 }))
    if (inside.some(({ a, b, road }) => a > -0.6 && a < 0.32 + road * 1.6 && b < 0.4 + road)) return y // the way in stays clear, also of the hill next door
    for (const { m, a, b, road } of inside) if (a > 0.32 + road * 1.6 && a < 2 && b < 1.3) y = Math.max(y, lerp(y, m.y + 0.5, (1 - ramp(a, 0.95, 1.9)) * (1 - ramp(b, 0.28 + road, 1.05 + road))))
    return y
  }
  /** Units to the edge of the nearest line, on the ground or above it. */
  const free = (x: number, z: number) => { let d = REACH; for (const [w, p] of around(x, z)) if (p.deep < 0.7) d = Math.min(d, Math.hypot(p.x - x, p.z - z) - w.half); return d }
  return { ...ways, all, bed, free, mouths }
}

/** A flat ribbon from `a` to `b` across, on top of `skin`, which is the ground as it is drawn. */
function ribbon(kit: Kit, p: T.Object3D, w: Way, a: number, b: number, up: number, paint: Paint, { thick = 0, only = () => true, taper = 0 }: { thick?: number; only?(p: Point, i: number): boolean; taper?: number } = {}) {
  const pos: number[] = [], quad = (...q: P3[]) => { for (const k of [0, 1, 2, 1, 3, 2]) pos.push(...q[k]) }, on = (q: Point, s: number, y: number): P3 => [q.x - q.dz * s, y, q.z + q.dx * s]
  w.pts.forEach((m, i) => {
    const n = w.pts[i + 1]; if (!n || !only(m, i) || m.deep > 0.3 || (m.wet && n.wet)) return
    const k = taper ? 0.25 + 0.75 * ramp(i * STEP, 0, taper) : 1, l = taper ? 0.25 + 0.75 * ramp((i + 1) * STEP, 0, taper) : 1, t = m.y + up, u = n.y + up
    quad(on(m, a * k, t), on(m, b * k, t), on(n, a * l, u), on(n, b * l, u))
    if (thick) { quad(on(m, a, t - thick), on(m, a, t), on(n, a, u - thick), on(n, a, u)); quad(on(m, b, t), on(m, b, t - thick), on(n, b, u), on(n, b, u - thick)); if (m.open || n.open) quad(on(m, b, t - thick), on(m, a, t - thick), on(n, b, u - thick), on(n, a, u - thick)) }
  })
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return kit.mesh(p, g, paint)
}
/** Lifts a line where the ground, which is drawn in big triangles, would stick out of it. */
export function settle(w: Way, skin: Height, over: number) {
  const n = w.pts.length - 1, water = w.sort === 'river'
  for (const p of w.pts) { if (p.deep > -0.2 || p.open) { p.y += over; continue } let y = p.y; for (const s of [-1, -0.5, 0, 0.5, 1]) y = Math.max(y, skin(p.x - p.dz * w.half * s, p.z + p.dx * w.half * s)); p.y = y + over }
  for (let k = 0; k < (water ? 4 : 8); k++) { const y = w.pts.map((p) => p.y); w.pts.forEach((p, i) => { if (i && i < n) p.y = Math.max(p.y, (y[i - 1] + y[i + 1]) / 2) }) }
}
export function draw(kit: Kit, root: T.Object3D, ways: ReturnType<typeof plan>, blue: Paint) {
  const g = kit.group(root)
  for (const w of ways.all) {
    if (w.sort === 'river') { ribbon(kit, g, w, -w.half, w.half, 0, blue, { taper: w.name === 'leira' || w.name === 'sandvik' ? 1.6 : 0 }); continue }
    const rail = w.sort === 'rail', span = (p: Point) => p.open
    ribbon(kit, g, w, -w.half, w.half, 0, rail ? '#978f86' : '#75757f', { thick: 0.07 })
    if (rail) for (const s of [-1, 1]) ribbon(kit, g, w, s * 0.08 - 0.01, s * 0.08 + 0.01, 0.012, '#4d4850', { thick: 0.012 })
    else { ribbon(kit, g, w, -0.007, 0.007, 0.004, '#f4f1ea', { only: (_, i) => i % 5 < 2 }); for (const s of [-1, 1]) ribbon(kit, g, w, s * 0.125 - 0.004, s * 0.125 + 0.004, 0.004, '#e4e2dc') }
    for (const s of [-1, 1]) ribbon(kit, g, w, s * (w.half + 0.006) - 0.01, s * (w.half + 0.006) + 0.01, rail ? 0.05 : 0.06, rail ? '#8a5546' : '#d9dad6', { thick: rail ? 0.12 : 0.13, only: span })
  }
  for (const m of ways.mouths) {
    const road = m.sort === 'road', a = road ? 0.18 : 0.14, h = road ? 0.27 : 0.33, p = kit.group(g, m.x, m.y, m.z); p.rotation.y = Math.atan2(m.dx, m.dz) // +z is into the hill
    const arch = (r: number, top: number): P2[] => [[r, 0], [r, top - r * 0.6], ...Array.from({ length: 9 }, (_, i): P2 => { const q = (i / 8) * Math.PI; return [Math.cos(q) * r, top - r * 0.6 + Math.sin(q) * r * 0.6] }), [-r, top - r * 0.6], [-r, 0]]
    const out = arch(a + 0.075, h + 0.075), hole = arch(a, h); out[0][1] = out[out.length - 1][1] = -0.12
    kit.cut(p, '#a9a49a', [...out, [-a, -0.12], ...hole.slice().reverse(), [a, -0.12]], 0.12, 0, 0, 0.02); kit.cut(p, '#8f8a80', [...out.slice(0, -1), [-a - 0.075, -0.12]].map(([x, y]): P2 => [x * 0.96, y - 0.012]), 0.72, 0, 0, 0.46); kit.cut(p, '#17181d', hole, 0.02, 0, 0, 0.09)
  }
  return g
}
