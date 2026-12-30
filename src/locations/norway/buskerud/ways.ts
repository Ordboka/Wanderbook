// The railways and the rivers as lines with a height of their own. Each gets a level bed in the ground, the railway crosses water on bridges, and trains come out of a hill and end in one.
import * as T from 'three'
import type { Kit, P2, P3, Paint } from '@/engine/kit'
import { lerp, part, ramp } from '@/engine/ease'

type Height = (x: number, z: number) => number
interface Plan {
  sort: 'rail' | 'river'
  /** Half as wide as it is drawn. */
  half: number
  line: P2[]
  /** Where it is inside a hill: from one mouth to the next. No mouth means the end of the line. */
  tunnels?: [P2 | null, P2 | null][]
  /** Begins or ends on that line, at the same height. */
  joins?: string
}
/**
 * Units from the middle of the map. The rivers and the rails are those of OpenStreetMap, but in the narrow valleys the two are moved apart until both fit.
 * The railway keeps to its real bank, and crosses where it changes sides for good. The small zigzags over the river by Ål and Åmot are left out.
 */
const PLANS = {
  hall: { sort: 'river', half: 0.075, line: [[-14.09, -0.46], [-13.84, -0.95], [-13.57, -1.43], [-13.29, -1.9], [-13.01, -2.37], [-12.75, -2.85], [-12.54, -3.37], [-12.39, -3.89], [-12.2, -4.4], [-11.77, -4.74], [-11.29, -5.02], [-10.96, -5.45], [-10.74, -5.95], [-10.53, -6.46], [-10.28, -6.95], [-9.99, -7.41], [-9.63, -7.84], [-9.28, -8.25], [-8.91, -8.67], [-8.52, -9.05], [-8.17, -9.47], [-7.82, -9.9], [-7.41, -10.27], [-7.06, -10.69], [-6.69, -11.09], [-6.18, -11.26], [-5.7, -11], [-5.25, -10.68], [-4.86, -10.3], [-4.49, -9.89], [-4.05, -9.56], [-3.57, -9.29], [-3.08, -9.04], [-2.59, -8.78], [-2.18, -8.42], [-1.79, -8.04], [-1.26, -7.91], [-0.73, -7.79], [-0.2, -7.65], [0.35, -7.61], [0.88, -7.46], [1.38, -7.65], [1.75, -8.06], [2.18, -8.33], [2.71, -8.18], [3.21, -7.95], [3.75, -7.93], [4.24, -8.07]] }, // Hallingdalselva
  lagen: { sort: 'river', half: 0.07, line: [[-2.45, -2.35], [-1.94, -2.14], [-1.46, -1.88], [-1, -1.57], [-0.57, -1.22], [-0.17, -0.86], [0.19, -0.44], [0.49, 0.02], [0.8, 0.48], [1.13, 0.92], [1.52, 1.3], [2, 1.58], [2.53, 1.72], [3.07, 1.82], [3.61, 1.93], [4.15, 2.03], [4.68, 2.15], [5.19, 2.37], [5.67, 2.63], [6.16, 2.89], [6.64, 3.15], [7.12, 3.42], [7.6, 3.7], [8.07, 3.98], [8.54, 4.26], [9.01, 4.55], [9.48, 4.83], [9.95, 5.12], [10.41, 5.42], [10.88, 5.71], [11.34, 6.01], [11.82, 6.27], [12.34, 6.45], [12.87, 6.6], [13.41, 6.68], [13.96, 6.67], [14.51, 6.71], [15.03, 6.9], [15.44, 7.25], [15.68, 7.75], [15.92, 8.24], [16.32, 8.61], [16.82, 8.83], [17.34, 9.02], [17.88, 9.13], [18.43, 9.18], [18.97, 9.23], [19.52, 9.3], [20.06, 9.39], [20.6, 9.5], [21.07, 9.78], [21.46, 10.16], [22.2, 10.9], [23.2, 11.8], [24.3, 12.8]] }, // Numedalslågen
  begna: { sort: 'river', half: 0.075, line: [[8.75, -12.6], [9.11, -12.18], [9.47, -11.77], [9.82, -11.34], [10.17, -10.92], [10.58, -10.56], [11.07, -10.31], [11.58, -10.1], [12.07, -9.86], [12.41, -9.43], [12.69, -8.97], [13.17, -8.7], [13.67, -8.47], [14.13, -8.17], [14.54, -7.81], [14.78, -7.33], [14.91, -6.79], [15.02, -6.25], [15.02, -5.7], [15.17, -4.8], [15.25, -4.3]] },
  drammen: { sort: 'river', half: 0.1, line: [[14.55, -1.5], [14.51, -0.95], [14.48, -0.4], [14.44, 0.15], [14.43, 0.7], [14.49, 1.24], [14.67, 1.76], [14.96, 2.22], [15.2, 2.72], [15.47, 3.19], [15.92, 3.5], [16.47, 3.48], [17.01, 3.43], [17.53, 3.25], [18.01, 2.99], [18.52, 2.77], [19.03, 2.56], [19.57, 2.48], [20.12, 2.46], [20.3, 2.45]] }, // Drammenselva
  hemsil: { sort: 'river', half: 0.055, line: [[-14.21, -11.93], [-13.68, -12.05], [-13.13, -12.14], [-12.59, -12.11], [-12.11, -11.85], [-11.59, -11.68], [-11.05, -11.57], [-10.5, -11.56], [-9.95, -11.55], [-9.4, -11.55], [-8.85, -11.54], [-8.3, -11.52], [-7.78, -11.35], [-7.28, -11.11], [-6.75, -11.1]], joins: 'hall' },
  snarum: { sort: 'river', half: 0.06, line: [[9.5, -3.45], [9.95, -3.2], [10.45, -2.97], [10.94, -2.73], [11.42, -2.45], [11.76, -2.03], [12.11, -1.62], [12.57, -1.33], [13.09, -1.16], [13.58, -0.92], [13.97, -0.53], [14.44, 0.02]], joins: 'drammen' },
  /** Out of the Lieråsen tunnel, past Drammen, Hokksund, Vikersund and Hønefoss, and up through Hallingdal to the mountains. */
  main: { sort: 'rail', half: 0.085, line: [[20.45, -0.6], [20.45, -0.05], [20.46, 0.5], [20.46, 1.05], [20.46, 1.6], [20.44, 2.15], [20.39, 2.7], [20.08, 3.13], [19.56, 3.28], [19.01, 3.24], [18.46, 3.24], [17.96, 3.47], [17.47, 3.71], [16.94, 3.85], [16.39, 3.9], [15.85, 3.88], [15.36, 3.63], [15, 3.22], [14.76, 2.72], [14.5, 2.24], [14.23, 1.76], [14.08, 1.23], [14.03, 0.68], [14.02, 0.13], [14.12, -0.4], [14.13, -0.95], [14.12, -1.5], [14.1, -2.05], [13.93, -2.57], [13.81, -3.1], [13.89, -3.64], [13.95, -4.19], [13.92, -4.74], [13.88, -5.28], [13.86, -5.83], [14.02, -6.35], [14.25, -6.84], [14.05, -7.28], [13.51, -7.39], [12.96, -7.39], [12.42, -7.29], [11.89, -7.13], [11.37, -6.98], [10.82, -6.94], [10.27, -6.98], [9.72, -6.98], [9.17, -6.97], [8.62, -6.92], [8.08, -6.86], [7.53, -6.85], [6.98, -6.91], [6.51, -7.17], [6.08, -7.51], [5.66, -7.86], [5.28, -8.25], [4.75, -8.4], [4.21, -8.47], [3.68, -8.35], [3.15, -8.43], [2.64, -8.63], [2.1, -8.72], [1.61, -8.51], [1.25, -8.09], [0.76, -7.94], [0.21, -8.01], [-0.33, -8.1], [-0.86, -8.25], [-1.4, -8.33], [-1.84, -8.65], [-2.24, -9.02], [-2.72, -9.29], [-3.2, -9.55], [-3.69, -9.81], [-4.14, -10.13], [-4.56, -10.47], [-5.11, -10.41], [-5.63, -10.47], [-6.09, -10.77], [-6.58, -10.63], [-6.93, -10.21], [-7.31, -9.81], [-7.7, -9.42], [-8.04, -8.99], [-8.42, -8.59], [-8.8, -8.19], [-9.15, -7.78], [-9.52, -7.36], [-9.84, -6.92], [-10.09, -6.43], [-10.31, -5.93], [-10.53, -5.42], [-10.8, -4.95], [-11.21, -4.58], [-11.68, -4.3], [-12.13, -4], [-12.65, -3.8], [-12.97, -3.38], [-13.19, -2.88], [-13.47, -2.4], [-13.76, -1.93], [-14.03, -1.46], [-14.32, -0.99], [-14.82, -0.78], [-15.32, -0.58], [-15.81, -0.34], [-16.31, -0.12], [-16.84, 0.03], [-17.35, 0.21], [-17.9, 0.28], [-18.45, 0.33], [-18.7, 0.35]], tunnels: [[null, [20.46, 0.75]], [[-17.75, 0.26], null]] },
  /** The Krøder Line, now a museum. */
  kroder: { sort: 'rail', half: 0.085, line: [[10.05, -3.75], [10.49, -3.42], [10.98, -3.17], [11.47, -2.91], [11.89, -2.56], [12.22, -2.12], [12.65, -1.79], [13.18, -1.65], [13.71, -1.77], [14.1, -2.01]], joins: 'main' },
  /** From Hokksund to Kongsberg, and on towards the south coast. */
  kongsberg: { sort: 'rail', half: 0.085, line: [[15.96, 3.9], [15.95, 4.45], [15.92, 5], [15.89, 5.55], [15.9, 6.1], [15.98, 6.64], [16.05, 7.19], [16.01, 7.73], [15.64, 8.14], [15.23, 8.51], [14.76, 8.79], [14.25, 8.98], [13.72, 9.12], [13.18, 9.24], [12.9, 9.3]], tunnels: [[[13.95, 9.06], null]], joins: 'main' },
} satisfies Record<string, Plan>
export type WayName = keyof typeof PLANS

const STEP = 0.06, DECK = 0.13
interface Point { x: number; y: number; z: number; dx: number; dz: number; /** On a bridge. */ open: boolean; /** How far inside a tunnel, below zero in the open air. */ deep: number; /** Already in a lake. */ wet?: boolean }
export interface Way {
  name: string; sort: Plan['sort']; half: number; pts: Point[]; long: number
  /** After `d` units. */
  at(d: number): Point
  /** How far along the point nearest to this one is. */
  near(x: number, z: number): number
  mouths: { x: number; y: number; z: number; /** Into the hill. */ dx: number; dz: number; d: number }[]
}
/** Puts something that points along +x on a line, `d` units from the start. Not to be seen inside a hill. */
export function drive(o: T.Object3D, w: Way, d: number, back = false) {
  const p = w.at(d), a = w.at(d - 0.14), b = w.at(d + 0.14), s = back ? -1 : 1, dx = (b.x - a.x) * s, dz = (b.z - a.z) * s, run = Math.hypot(dx, dz) || 1
  o.position.set(p.x, p.y + 0.012, p.z); o.rotation.set(0, Math.atan2(-dz, dx), Math.atan2((b.y - a.y) * s, run), 'YXZ'); o.visible = p.deep < 0.36
}

/** `lake` says how high the water is there, if there is any. */
export function plan(ground: Height, lake: (x: number, z: number) => number | undefined) {
  const ways = {} as Record<WayName, Way>, all: Way[] = []
  for (const [name, { sort, half, line, tunnels = [], joins }] of Object.entries(PLANS as Record<string, Plan>)) {
    const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), long = c.getLength(), n = Math.round(long / STEP), d = long / n, pts: Point[] = Array.from({ length: n + 1 }, (_, i) => { const v = c.getPointAt(i / n), t = c.getTangentAt(i / n); return { x: v.x, y: Math.max(0.02, ground(v.x, v.z)), z: v.z, dx: t.x, dz: t.z, open: false, deep: -9 } })
    const near = (x: number, z: number) => { let best = 0, m = 1e9; pts.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < m) { m = q; best = i } }); return best }
    const mouths: Way['mouths'] = []
    for (const t of tunnels) {
      const [a, b] = t.map((p, i) => (p ? near(...p) : i ? n + 99 : -99)); for (let i = Math.max(0, a); i <= Math.min(n, b); i++) pts[i].deep = Math.min(i - a, b - i) * d
      if (t[0]) { const p = pts[a]; mouths.push({ x: p.x, y: 0, z: p.z, dx: p.dx, dz: p.dz, d: a * d }) } if (t[1]) { const p = pts[b]; mouths.push({ x: p.x, y: 0, z: p.z, dx: -p.dx, dz: -p.dz, d: b * d }) }
    }
    // Water only runs down, and lies still in a lake. A train rolls over the ground, but not over every bump.
    const still = pts.map((p) => (sort === 'river' ? lake(p.x, p.z) : undefined)), run = () => { for (let i = 1; i <= n; i++) pts[i].y = still[i] ?? Math.min(pts[i].y, pts[i - 1].y); for (let i = n - 1; i >= 0; i--) pts[i].y = still[i] ?? Math.max(pts[i].y, pts[i + 1].y) }
    if (sort === 'river') run()
    const smooth = (times: number, r: number, up = false) => { for (let k = 0; k < times; k++) { const y = pts.map((p) => p.y); let sum = 0; const get = (i: number) => y[Math.min(n, Math.max(0, i))]; for (let i = -r; i <= r; i++) sum += get(i); pts.forEach((p, i) => { p.y = up ? Math.max(p.y, sum / (2 * r + 1)) : sum / (2 * r + 1); sum += get(i + r + 1) - get(i - r) }) } }
    smooth(3, sort === 'river' ? 8 : 13)
    if (sort === 'river') run()
    if (joins) for (const i of [0, n]) { const o = ways[joins as WayName], q = o.at(o.near(pts[i].x, pts[i].z)); if (Math.hypot(q.x - pts[i].x, q.z - pts[i].z) > 0.3) continue; const off = q.y - pts[i].y; pts.forEach((p, k) => (p.y += off * (1 - ramp(Math.abs(k - i), 3, 40)))) }
    // Bridges.
    if (sort !== 'river') {
      const steep = 0.13
      for (const p of pts) {
        if (p.deep > -0.2) continue
        const wet = [-1, 0, 1].map((s) => { const x = p.x - p.dz * s * (half + 0.05), z = p.z + p.dx * s * (half + 0.05); return lake(x, z) ?? (ground(x, z) < 0.03 ? 0 : undefined) }).filter((y) => y !== undefined); if (wet.length) { p.open = true; p.y = Math.max(p.y, Math.max(...wet) + DECK + 0.03) }
        for (const o of all) if (o.sort === 'river') { const q = o.at(o.near(p.x, p.z)), far = Math.hypot(p.x - q.x, p.z - q.z); if (far < half + o.half + 0.08) p.y = Math.max(p.y, q.y + DECK); if (far < o.half + 0.14) p.open = true }
      }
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
    const best = new Map<Way, [number, Point]>(); for (const [w, p] of around(x, z)) { if (p.open || p.deep > 0.3) continue; const d = Math.hypot(p.x - x, p.z - z) - w.half, o = best.get(w); if (!o || d < o[0]) best.set(w, [d, p]) }
    let most = 0, sum = 0, all = 0
    for (const [w, [d, p]] of best) { const k = 1 - ramp(d, 0.2, 0.55); if (k <= 0) continue; const heavy = k ** 8 * (w.sort === 'river' ? 2 : 1); most = Math.max(most, k); sum += p.y * heavy; all += heavy }
    if (all) y = lerp(y, sum / all, most)
    const inside = mouths.map((m) => ({ m, a: (x - m.x) * m.dx + (z - m.z) * m.dz, b: Math.abs((x - m.x) * m.dz - (z - m.z) * m.dx) }))
    if (inside.some(({ a, b }) => a > -0.6 && a < 0.2 && b < 0.4)) return y // the way in stays clear, also of the hill next door
    for (const { m, a, b } of inside) if (a > 0.2 && a < 2 && b < 1.4) y = Math.max(y, lerp(y, m.y + 0.58, (1 - ramp(a, 0.95, 1.9)) * (1 - ramp(b, 0.42, 1.2))))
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
    if (w.sort === 'river') { ribbon(kit, g, w, -w.half, w.half, 0, blue, { taper: w.name === 'hemsil' ? 1.6 : 0 }); continue }
    const span = (p: Point) => p.open
    ribbon(kit, g, w, -w.half, w.half, 0, '#8f867d', { thick: 0.07 })
    ribbon(kit, g, w, -0.07, 0.07, 0.004, '#5d4a3c', { only: (_, i) => i % 2 === 0 }) // sleepers
    for (const s of [-1, 1]) ribbon(kit, g, w, s * 0.048 - 0.007, s * 0.048 + 0.007, 0.012, '#4d4850', { thick: 0.012 })
    for (const s of [-1, 1]) ribbon(kit, g, w, s * (w.half + 0.006) - 0.01, s * (w.half + 0.006) + 0.01, 0.045, '#8a5546', { thick: 0.11, only: span })
  }
  for (const m of ways.mouths) {
    const a = 0.12, h = 0.29, p = kit.group(g, m.x, m.y, m.z); p.rotation.y = Math.atan2(m.dx, m.dz) // +z is into the hill
    const arch = (r: number, top: number): P2[] => [[r, 0], [r, top - r * 0.6], ...Array.from({ length: 9 }, (_, i): P2 => { const q = (i / 8) * Math.PI; return [Math.cos(q) * r, top - r * 0.6 + Math.sin(q) * r * 0.6] }), [-r, top - r * 0.6], [-r, 0]]
    const out = arch(a + 0.075, h + 0.075), hole = arch(a, h); out[0][1] = out[out.length - 1][1] = -0.12
    kit.cut(p, '#a9a49a', [...out, [-a, -0.12], ...hole.slice().reverse(), [a, -0.12]], 0.12, 0, 0, 0.02); kit.cut(p, '#8f8a80', [...out.slice(0, -1), [-a - 0.075, -0.12]].map(([x, y]): P2 => [x * 0.96, y - 0.012]), 0.56, 0, 0, 0.38); kit.cut(p, '#17181d', hole, 0.02, 0, 0, 0.09)
  }
  return g
}
