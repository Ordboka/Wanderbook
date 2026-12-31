// Rivers, railways and roads as lines with a height of their own. Each one gets a level bed in the ground, goes over a river on a bridge, and comes out of a hill at the edge of the county.
import * as T from 'three'
import type { Kit, P2, P3, Paint } from '@/engine/kit'
import { lerp, part, ramp } from '@/engine/ease'

type Height = (x: number, z: number) => number
interface Plan {
  sort: 'rail' | 'road' | 'river'
  /** Half as wide as it is drawn. */
  half: number
  line: P2[]
  /** Where it goes into a hill, on its way to the end of the line. */
  mouth?: P2
  /** Lines it crosses, joins or leaves at the same height. Rivers are always crossed on a bridge. */
  meets?: string[]
}
/** Units from the middle of the map, as real as the room allows. Rivers first: the others build their bridges over them. */
const PLANS = {
  namsen: { sort: 'river', half: 0.065, line: [[21.6, -2.95], [20.4, -2.7], [19, -2.45], [17.4, -2.3], [16, -2.25], [14.8, -2.2], [13.9, -2.1], [13.35, -2.3], [13.0, -2.85], [12.55, -3.45], [11.8, -3.9], [11.05, -4.28], [10.5, -4.68], [9.95, -5.15], [9.5, -5.62]] },
  gaula: { sort: 'river', half: 0.05, line: [[-10.4, 9.6], [-10.35, 8.4], [-10.5, 7.2], [-10.95, 6.0], [-11.2, 5.0], [-11.05, 3.9], [-10.45, 2.9], [-9.75, 2.05], [-9.3, 1.2], [-9.05, 0.3], [-9.0, -0.3], [-9.0, -0.85]] },
  orkla: { sort: 'river', half: 0.05, line: [[-14.75, 2.6], [-14.1, 2.05], [-13.3, 1.75], [-12.6, 1.4], [-12.1, 0.75], [-11.8, 0.1], [-11.2, -0.4], [-10.6, -0.85], [-9.95, -1.05], [-9.2, -1.12]] },
  stjordal: { sort: 'river', half: 0.045, line: [[0.6, 7.9], [0.4, 7.0], [0.0, 6.1], [-0.5, 5.15], [-1.05, 4.2], [-1.5, 3.45], [-1.95, 2.75], [-2.25, 2.05], [-2.6, 1.45], [-3.1, 0.92], [-3.5, 0.6]] },
  verdal: { sort: 'river', half: 0.045, line: [[4.7, 5.1], [3.9, 4.85], [3.0, 4.65], [2.35, 4.15], [2.18, 3.4], [2.15, 2.7], [1.95, 2.1], [1.75, 1.55], [1.68, 1.0]] },

  /** From Trondheim past the platform in Hell, along the fjord to Steinkjer, past the reindeer at Bøla, through Grong and out of the county. */
  nord: { sort: 'rail', half: 0.09, mouth: [22.4, -2.55], line: [[-7.3, 1.24], [-6.5, 1.42], [-5.88, 1.86], [-5.58, 2.55], [-5.38, 3.2], [-4.98, 3.6], [-4.4, 3.66], [-3.7, 3.65], [-3.1, 3.65], [-2.6, 3.62], [-2.05, 3.4], [-1.6, 2.92], [-1.3, 2.35], [-0.9, 1.78], [-0.4, 1.32], [0.2, 1.13], [0.8, 1.08], [1.4, 1.25], [2.0, 1.5], [2.6, 1.62], [3.25, 1.52], [3.9, 1.2], [4.6, 0.95], [5.2, 0.75], [5.65, 0.35], [6.05, -0.1], [6.7, -0.4], [7.5, -0.48], [8.4, -0.45], [9.2, -0.12], [9.95, 0.5], [10.65, 1.05], [11.35, 1.18], [11.95, 0.7], [12.5, 0.0], [13.0, -0.7], [13.7, -1.25], [14.8, -1.5], [16.2, -1.62], [17.8, -1.68], [19.4, -1.85], [21, -2.2], [22.4, -2.55], [24, -3.0]] },
  /** Over the mountains to the south. */
  dovre: { sort: 'rail', half: 0.09, mouth: [-20.7, 7.5], meets: ['nord'], line: [[-6.9, 1.32], [-7.3, 1.24], [-8.0, 1.42], [-8.65, 1.85], [-9.3, 2.5], [-9.9, 3.15], [-10.6, 3.68], [-11.5, 4.05], [-12.7, 4.28], [-14.2, 4.36], [-15.7, 4.18], [-17.0, 4.5], [-18.2, 5.2], [-19.3, 6.05], [-20.7, 7.5], [-21.7, 8.7]] },
  roros: { sort: 'rail', half: 0.09, mouth: [-9.85, 14.7], meets: ['dovre'], line: [[-9.6, 2.82], [-9.9, 3.15], [-10.2, 3.6], [-10.35, 4.2], [-10.3, 5.0], [-10.0, 6.0], [-9.7, 7.0], [-9.55, 8.2], [-9.5, 9.5], [-9.35, 10.8], [-9.1, 11.9], [-9.05, 12.9], [-9.35, 13.9], [-9.85, 14.7], [-10.5, 15.7]] },
  meraker: { sort: 'rail', half: 0.09, mouth: [-0.95, 8.3], meets: ['nord'], line: [[-3.3, 3.65], [-2.85, 3.66], [-2.35, 3.8], [-1.9, 4.25], [-1.5, 4.95], [-1.05, 5.8], [-0.75, 6.7], [-0.75, 7.5], [-0.95, 8.3], [-1.2, 9.5]] },
  /** The old line from the mine at Løkken down to the fjord. */
  thams: { sort: 'rail', half: 0.075, line: [[-10.37, -0.52], [-10.55, -0.05], [-11.1, 0.3], [-11.7, 0.5], [-12.4, 0.75], [-13.0, 0.98], [-13.5, 1.22]] },
  /** The road from Trondheim to Namsos: along the fjord as far as Steinkjer, and then north through the forest. It changes sides with the railway twice. */
  e6: { sort: 'road', half: 0.07, meets: ['nord'], line: [[-6.3, 0.98], [-5.8, 1.3], [-5.35, 1.62], [-4.85, 1.86], [-4.4, 1.86], [-3.9, 1.74], [-3.4, 1.6], [-2.9, 1.46], [-2.4, 1.36], [-1.9, 1.3], [-1.4, 1.38], [-0.95, 1.6], [-0.5, 1.87], [0.1, 2.0], [0.8, 1.98], [1.4, 1.92], [1.95, 1.86], [2.4, 1.68], [2.72, 1.32], [2.98, 0.9], [3.25, 0.48], [3.65, 0.02], [4.2, -0.38], [4.85, -0.58], [5.45, -0.76], [5.95, -1.12], [6.4, -1.56], [6.95, -1.98], [7.47, -2.42], [7.98, -2.98], [8.23, -3.32], [8.52, -3.7], [8.82, -4.08], [9.15, -4.4], [9.55, -4.62], [10.12, -4.62]] },
  /** The golden detour: off the main road and back again. */
  omvei: { sort: 'road', half: 0.05, meets: ['e6'], line: [[2.98, 0.9], [2.72, 0.66], [2.56, 0.3], [2.44, -0.15], [2.3, -0.6], [2.42, -0.95], [2.8, -1.08], [3.25, -0.98], [3.75, -0.74], [4.3, -0.6], [4.85, -0.58]] },
} satisfies Record<string, Plan>
export type WayName = keyof typeof PLANS

const STEP = 0.06
interface Point { x: number; y: number; z: number; dx: number; dz: number; /** On a bridge. */ open: boolean; /** How far inside a tunnel, below zero in the open air. */ deep: number; /** Where it is on another line. */ meet?: [way: Way, d: number] }
export interface Way {
  name: string; sort: Plan['sort']; half: number; pts: Point[]; long: number
  /** After `d` units. */
  at(d: number): Point
  /** How far along the point nearest to this one is. */
  near(x: number, z: number): number
  mouth?: { x: number; y: number; z: number; /** Into the hill. */ dx: number; dz: number; d: number }
}
/** Puts something that points along +x on a line, `d` units from the start and `side` to the right. Not to be seen inside a hill. */
export function drive(o: T.Object3D, w: Way, d: number, up = 0, back = false, side = 0) {
  const p = w.at(d), a = w.at(d - 0.14), b = w.at(d + 0.14), s = back ? -1 : 1, dx = (b.x - a.x) * s, dz = (b.z - a.z) * s, run = Math.hypot(dx, dz) || 1
  o.position.set(p.x - (dz / run) * side, p.y + up, p.z + (dx / run) * side); o.rotation.set(0, Math.atan2(-dz, dx), Math.atan2((b.y - a.y) * s, run), 'YXZ'); o.visible = p.deep < 0.36
}
/** Where two lines meet they are equally high, and get there gently. */
function join(w: Way, lift: number) {
  const { pts } = w, on = pts.map((p, i) => (p.meet ? i : -1)).filter((i) => i >= 0); if (!on.length) return
  const off = pts.map((p) => (p.meet ? p.meet[0].at(p.meet[1]).y + lift - p.y : 0)), y = pts.map((p) => p.y)
  pts.forEach((p, i) => { let best = on[0]; for (const k of on) if (Math.abs(k - i) < Math.abs(best - i)) best = k; p.y = y[i] + off[best] * (1 - ramp(Math.abs(best - i), 0, 20)) })
}

export function plan(ground: Height) {
  const ways = {} as Record<WayName, Way>, all: Way[] = []
  for (const [name, { sort, half, line, mouth, meets = [] }] of Object.entries(PLANS as Record<string, Plan>)) {
    const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), long = c.getLength(), n = Math.round(long / STEP), d = long / n, pts: Point[] = Array.from({ length: n + 1 }, (_, i) => { const v = c.getPointAt(i / n), t = c.getTangentAt(i / n); return { x: v.x, y: Math.max(sort === 'river' ? 0.02 : 0.13, ground(v.x, v.z)), z: v.z, dx: t.x, dz: t.z, open: false, deep: -9 } })
    const near = (x: number, z: number) => { let best = 0, m = 1e9; pts.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < m) { m = q; best = i } }); return best }
    const gate = mouth ? near(...mouth) : n + 99; pts.forEach((p, i) => { if (mouth) { p.deep = (i - gate) * d; if (i > gate) p.y = pts[gate].y } })
    // Water only runs down. The others roll over the ground, but not over every bump.
    if (sort === 'river') for (let i = 1; i <= n; i++) pts[i].y = Math.min(pts[i].y, pts[i - 1].y)
    const smooth = (times: number, r: number, up = false) => { for (let k = 0; k < times; k++) { const y = pts.map((p) => p.y), get = (i: number) => y[Math.min(n, Math.max(0, i))]; let sum = 0; for (let i = -r; i <= r; i++) sum += get(i); pts.forEach((p, i) => { p.y = up ? Math.max(p.y, sum / (2 * r + 1)) : sum / (2 * r + 1); sum += get(i + r + 1) - get(i - r) }) } }
    smooth(3, sort === 'river' ? 8 : 9)
    if (sort === 'river') pts.forEach((p, i) => (p.y = lerp(p.y, 0.004, ramp(i, n - 14, n - 3))))
    const w: Way = { name, sort, half, pts, long, near: (x, z) => near(x, z) * d, at(s) { const q = part(s, 0, long) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i, a = pts[i], b = pts[i + 1]; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), dx: lerp(a.dx, b.dx, k), dz: lerp(a.dz, b.dz, k), open: a.open, deep: lerp(a.deep, b.deep, k) } } }
    for (const m of meets) { const o = ways[m as WayName]; for (const p of pts) { const s = o.near(p.x, p.z), q = o.at(s); if (Math.hypot(q.x - p.x, q.z - p.z) < half + o.half + 0.02) p.meet = [o, s] } }
    join(w, 0)
    // Bridges.
    if (sort !== 'river') {
      for (const o of all) if (o.sort === 'river') for (const p of pts) { if (p.deep > -0.2) continue; const q = o.at(o.near(p.x, p.z)), far = Math.hypot(p.x - q.x, p.z - q.z); if (far < half + o.half + 0.06) p.y = Math.max(p.y, q.y + 0.13); if (far < o.half + 0.13) p.open = true }
      const y = pts.map((p) => p.y), steep = 0.2; for (let i = 1; i <= n; i++) pts[i].y = Math.max(pts[i].y, pts[i - 1].y - steep * d); for (let i = n - 1; i >= 0; i--) pts[i].y = Math.max(pts[i].y, pts[i + 1].y - steep * d)
      if (y.some((v, i) => v !== pts[i].y)) smooth(6, 3, true)
      join(w, 0)
    }
    if (mouth) { const m = pts[gate]; w.mouth = { x: m.x, y: m.y, z: m.z, dx: m.dx, dz: m.dz, d: gate * d } }
    ways[name as WayName] = w; all.push(w)
  }
  // Which lines are near is looked up in squares.
  const CELL = 0.5, REACH = 1.2, cells = new Map<number, [Way, Point][]>(), key = (i: number, j: number) => i * 4096 + j, none: [Way, Point][] = []
  for (const w of all) for (const p of w.pts) for (let i = Math.floor((p.x - REACH) / CELL); i <= Math.floor((p.x + REACH) / CELL); i++) for (let j = Math.floor((p.z - REACH) / CELL); j <= Math.floor((p.z + REACH) / CELL); j++) { const k = key(i, j), l = cells.get(k); if (l) l.push([w, p]); else cells.set(k, [[w, p]]) }
  const around = (x: number, z: number) => cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? none, mouths = all.flatMap((w) => w.mouth ?? [])
  /** The ground with the beds in it, and a hill over every tunnel. */
  function bed(y: number, x: number, z: number) {
    const best = new Map<Way, [number, Point]>(); for (const [w, p] of around(x, z)) { if (p.open || p.deep > 0.3) continue; const d = Math.hypot(p.x - x, p.z - z) - w.half, o = best.get(w); if (!o || d < o[0]) best.set(w, [d, p]) }
    let most = 0, sum = 0, all = 0
    for (const [w, [d, p]] of best) { const k = 1 - ramp(d, w.sort === 'river' ? 0.12 : 0.17, w.sort === 'river' ? 0.42 : 0.55); if (k <= 0) continue; const heavy = k ** 8 * (w.sort === 'river' ? 2 : 1); most = Math.max(most, k); sum += p.y * heavy; all += heavy }
    if (all) y = lerp(y, sum / all, most)
    for (const m of mouths) { const a = (x - m.x) * m.dx + (z - m.z) * m.dz, b = Math.abs((x - m.x) * m.dz - (z - m.z) * m.dx); if (a > 0.46 && a < 2 && b < 1.3) y = Math.max(y, lerp(y, m.y + 0.5, (1 - ramp(a, 0.95, 1.9)) * (1 - ramp(b, 0.28, 1.05)))) }
    return y
  }
  /** Units to the edge of the nearest line. */
  const free = (x: number, z: number) => { let d = REACH; for (const [w, p] of around(x, z)) if (p.deep < 0.7) d = Math.min(d, Math.hypot(p.x - x, p.z - z) - w.half); return d }
  /** Lifts the lines where the ground, which is drawn in big triangles, would stick out of them. */
  const settle = (skin: Height) => {
    for (const w of all) {
      const n = w.pts.length - 1, over = w.sort === 'river' ? 0.018 : w.sort === 'rail' ? 0.035 : 0.028
      for (const p of w.pts) { if (p.deep > -0.2 || p.open) { p.y += over; continue } let y = p.y; for (const s of [-1, -0.5, 0, 0.5, 1]) y = Math.max(y, skin(p.x - p.dz * w.half * s, p.z + p.dx * w.half * s)); p.y = y + over }
      for (let k = 0; k < (w.sort === 'river' ? 4 : 8); k++) { const y = w.pts.map((p) => p.y); w.pts.forEach((p, i) => { if (i && i < n) p.y = Math.max(p.y, (y[i - 1] + y[i + 1]) / 2) }) }
      join(w, w.sort === 'road' ? (w.name === 'e6' ? 0.007 : -0.002) : -0.002); if (w.mouth) w.mouth.y = w.at(w.mouth.d).y
    }
  }
  return { ...ways, all, bed, free, settle }
}

/** A flat ribbon from `a` to `b` across. */
export function ribbon(kit: Kit, p: T.Object3D, w: Way, a: number, b: number, up: number, paint: Paint, { thick = 0, only = () => true, taper = 0 }: { thick?: number; only?(p: Point, i: number): boolean; taper?: number } = {}) {
  const pos: number[] = [], quad = (...q: P3[]) => { for (const k of [0, 1, 2, 1, 3, 2]) pos.push(...q[k]) }, on = (q: Point, s: number, y: number): P3 => [q.x - q.dz * s, y, q.z + q.dx * s]
  w.pts.forEach((m, i) => {
    const n = w.pts[i + 1]; if (!n || !only(m, i) || m.deep > 0.3) return
    const k = taper ? 0.2 + 0.8 * ramp(i * STEP, 0, taper) : 1, l = taper ? 0.2 + 0.8 * ramp((i + 1) * STEP, 0, taper) : 1, t = m.y + up, u = n.y + up
    quad(on(m, a * k, t), on(m, b * k, t), on(n, a * l, u), on(n, b * l, u))
    if (thick) { quad(on(m, a, t - thick), on(m, a, t), on(n, a, u - thick), on(n, a, u)); quad(on(m, b, t), on(m, b, t - thick), on(n, b, u), on(n, b, u - thick)); if (m.open || n.open) quad(on(m, b, t - thick), on(m, a, t - thick), on(n, b, u - thick), on(n, a, u - thick)) }
  })
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return kit.mesh(p, g, paint)
}
export function draw(kit: Kit, root: T.Object3D, ways: ReturnType<typeof plan>, blue: Paint) {
  const g = kit.group(root)
  for (const w of ways.all) {
    if (w.sort === 'river') { ribbon(kit, g, w, -w.half, w.half, 0, blue, { taper: 2 }); continue }
    const rail = w.sort === 'rail', span = (p: Point) => p.open
    ribbon(kit, g, w, -w.half, w.half, 0, rail ? '#8f867c' : '#efe6d2', { thick: 0.07 })
    if (rail) for (const s of [-1, 1]) ribbon(kit, g, w, s * 0.05 - 0.008, s * 0.05 + 0.008, 0.012, '#4d4850', { thick: 0.012 })
    for (const s of [-1, 1]) ribbon(kit, g, w, s * (w.half + 0.004) - 0.008, s * (w.half + 0.004) + 0.008, rail ? 0.035 : 0.045, rail ? '#8a5546' : '#d9d2c2', { thick: rail ? 0.09 : 0.1, only: span })
  }
  for (const w of ways.all) if (w.mouth) {
    const m = w.mouth, p = kit.group(g, m.x, m.y, m.z), a = 0.13, h = 0.27; p.rotation.y = Math.atan2(m.dx, m.dz) // +z is into the hill
    const arch = (r: number, top: number): P2[] => [[r, -0.12], [r, top - r * 0.6], ...Array.from({ length: 9 }, (_, i): P2 => { const q = (i / 8) * Math.PI; return [Math.cos(q) * r, top - r * 0.6 + Math.sin(q) * r * 0.6] }), [-r, top - r * 0.6], [-r, -0.12]]
    const out = arch(a + 0.07, h + 0.07), hole = arch(a, h); kit.cut(p, '#a9a49a', [...out, ...hole.slice().reverse()], 0.12, 0, 0, 0.02); kit.cut(p, '#8f8a80', out.map(([x, y]): P2 => [x * 0.96, y - 0.012]), 0.4, 0, 0, 0.28); kit.cut(p, '#17181d', hole, 0.02, 0, 0, 0.065)
  }
  return g
}
