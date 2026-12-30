// Streets, rails and bridges as strips with a height of their own, on the ground as it is drawn, and lots for everything that stands beside them.
import * as T from 'three'
import type { Kit, P2, Paint } from '@/engine/kit'
import { lerp } from '@/engine/ease'

export type Floor = (x: number, z: number) => number
/** The ground as it is drawn: its triangles are bigger than any formula. */
export function surface({ geometry }: T.Mesh, step: number): Floor {
  const a = geometry.attributes.position, bins = new Map<number, number[]>(), key = (i: number, j: number) => (i + 200) * 1000 + j
  for (let i = 0; i < a.count; i += 3) {
    const xs = [0, 1, 2].map((k) => a.getX(i + k)), zs = [0, 1, 2].map((k) => a.getZ(i + k)); if (Math.abs((xs[1] - xs[0]) * (zs[2] - zs[0]) - (xs[2] - xs[0]) * (zs[1] - zs[0])) < 1e-6) continue
    for (let u = Math.floor(Math.min(...xs) / step); u <= Math.floor(Math.max(...xs) / step); u++) for (let v = Math.floor(Math.min(...zs) / step); v <= Math.floor(Math.max(...zs) / step); v++) { const k = key(u, v), l = bins.get(k); if (l) l.push(i); else bins.set(k, [i]) }
  }
  return (x, z) => {
    let y = -9
    for (const i of bins.get(key(Math.floor(x / step), Math.floor(z / step))) ?? []) {
      const [ax, az, bx, bz, cx, cz] = [a.getX(i), a.getZ(i), a.getX(i + 1), a.getZ(i + 1), a.getX(i + 2), a.getZ(i + 2)], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d
      if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) y = Math.max(y, u * a.getY(i) + v * a.getY(i + 1) + (1 - u - v) * a.getY(i + 2))
    }
    return Math.max(0, y)
  }
}

/** A bridge: from here to there at this height, and `rise` for every unit of the slopes up to it. */
export interface Span { from: P2; to: P2; y: number; rise?: number }
export interface Look { over?: number; sides?: Paint; spans?: Span[]; /** No pillar here. */ bare?: (x: number, z: number) => boolean; rail?: boolean; line?: boolean }

export function way(kit: Kit, p: T.Object3D, floor: Floor, color: Paint, points: P2[], width: number, { over = 0.04, sides = '#b9b2a6', spans = [], bare = () => false, rail = false, line = false }: Look = {}) {
  const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); curve.arcLengthDivisions = 1200
  const len = curve.getLength(), n = Math.ceil(len / 0.08), step = len / n, pts = curve.getSpacedPoints(n), dirs = pts.map((_, i) => curve.getTangentAt(i / n))
  const near = ([x, z]: P2) => { let best = Infinity, k = 0; pts.forEach((v, i) => { const d = Math.hypot(v.x - x, v.z - z); if (d < best) { best = d; k = i } }); return k * step }
  const side = (i: number, o: number): P2 => [pts[i].x - dirs[i].z * o, pts[i].z + dirs[i].x * o], around = (l: number[], i: number, r: number) => l.slice(Math.max(0, i - r), i + r + 1), mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length
  const low = pts.map((_, i) => Math.max(...[-0.5, -0.25, 0, 0.25, 0.5].map((k) => floor(...side(i, k * width))))), top = low.map((_, i) => Math.max(...around(low, i, 2))), even = top.map((_, i) => Math.max(low[i], mean(around(top, i, 5))))
  const held = spans.map((s) => { const [a, b] = [near(s.from), near(s.to)]; return { a: Math.min(a, b), b: Math.max(a, b), y: s.y, rise: s.rise ?? 0.32 } })
  const raw = even.map((y, i) => { const s = i * step; return held.reduce((m, h) => Math.max(m, h.y - h.rise * Math.max(0, h.a - s, s - h.b)), y + over) }), ys = raw.map((y, i) => (around(raw, i, 4).some((v) => Math.abs(v - y) > 0.002) ? Math.max(low[i] + over * 0.7, mean(around(raw, i, 4))) : y))
  const open = ys.map((y, i) => y - Math.min(...[-0.5, 0, 0.5].map((k) => floor(...side(i, k * width)))) > 0.3)
  const y = (s: number) => { const k = Math.min(n, Math.max(0, s / step)), i = Math.min(n - 1, Math.floor(k)); return lerp(ys[i], ys[i + 1], k - i) }
  /** The spot `s` units along, `off` to the right. */
  const spot = (s: number, off = 0, up = 0, into = new T.Vector3()) => { const k = Math.min(n, Math.max(0, s / step)), i = Math.min(n - 1, Math.floor(k)), t = k - i, a = side(i, off), b = side(i + 1, off); return into.set(lerp(a[0], b[0], t), y(s) + up, lerp(a[1], b[1], t)) }
  const strip = (c: Paint, one: (i: number) => [number, number, number][] | undefined) => {
    const pos: number[] = []; let old: [number, number, number][] | undefined
    for (let i = 0; i <= n; i++) { const now = one(i); if (now && old) for (let k = 0; k < now.length - 1; k++) for (const v of [old[k], old[k + 1], now[k], old[k + 1], now[k + 1], now[k]]) pos.push(...v); old = now }
    if (!pos.length) return
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return kit.mesh(p, g, c)
  }
  const on = (i: number, o: number, up: number): [number, number, number] => { const [x, z] = side(i, o); return [x, ys[i] + up, z] }, h = width / 2
  const deck = strip(color, (i) => [on(i, -h, 0), on(i, h, 0)])!; deck.userData.way = { curve, width }
  // Stone down to the ground, or the edges and the underside of a bridge.
  const foot = (i: number, o: number): [number, number, number] => { const [x, z] = side(i, o); return [x, open[i] ? ys[i] - 0.08 : Math.min(ys[i] - 0.03, floor(x, z) - 0.05), z] }
  strip(sides, (i) => [on(i, h, 0), foot(i, h)]); strip(sides, (i) => [foot(i, -h), on(i, -h, 0)]); strip(sides, (i) => (open[i] ? [foot(i, h), foot(i, -h)] : undefined))
  if (line) strip('#f3ead2', (i) => [on(i, -0.012, 0.005), on(i, 0.012, 0.005)])
  if (rail) { for (const o of [-0.05, 0.05]) strip('#c9ccd0', (i) => [on(i, o - 0.012, 0), on(i, o - 0.009, 0.018), on(i, o + 0.009, 0.018), on(i, o + 0.012, 0)]); for (let s = 0.08; s < len; s += 0.16) { const v = spot(s), d = spot(s + 0.02).sub(v), b = kit.box(p, '#5d5148', 0.045, 0.012, 0.17, v.x, v.y - 0.003, v.z); b.rotation.y = Math.atan2(-d.z, d.x) } }
  let last = -9
  for (let i = 0; i <= n; i++) {
    if (!open[i]) continue
    const turn = Math.atan2(-dirs[i].z, dirs[i].x)
    if (i % 4 === 0) for (const s of [-1, 1]) kit.box(p, '#dfe2e4', 0.02, 0.08, 0.02, ...on(i, s * (h - 0.012), 0)).rotation.y = turn
    const under = floor(pts[i].x, pts[i].z); if (i * step - last < 0.85 || ys[i] - under < 0.34 || bare(pts[i].x, pts[i].z)) continue
    last = i * step; kit.box(p, '#a9a59b', 0.1, ys[i] - 0.08 - under + 0.3, width * 0.6, pts[i].x, under - 0.3, pts[i].z).rotation.y = turn
  }
  for (const s of [-1, 1]) for (const up of [[0.07, 0.085], [0.085, 0.07]]) strip('#dfe2e4', (i) => (open[i] ? [on(i, s * (h - 0.012), up[0]), on(i, s * (h - 0.012), up[1])] : undefined))
  /** Puts something that points along +x on the way. `dir` -1 turns it round. */
  const A = new T.Vector3(), B = new T.Vector3(), put = (o: T.Object3D, s: number, dir: 1 | -1 = 1, off = 0, up = 0, long = 0.12) => { spot(s - long, off, 0, A); spot(s + long, off, 0, B).sub(A).multiplyScalar(dir); spot(s, off, up, o.position); o.rotation.set(0, Math.atan2(-B.z, B.x), Math.atan2(B.y, Math.hypot(B.x, B.z)), 'YXZ') }
  return { deck, curve, len, width, pts, y, spot, near, put }
}
export type Way = ReturnType<typeof way>

/** Ground that is spoken for: `hw` and `hd` are half the width and the depth. */
export interface Lot { x: number; z: number; hw: number; hd: number; turn: number }
export function lots(ways: Way[]) {
  const all: Lot[] = [], axes = (l: Lot): [P2, P2] => { const c = Math.cos(l.turn), s = Math.sin(l.turn); return [[c, -s], [s, c]] }
  const reach = (l: Lot, [x, z]: P2) => { const [u, v] = axes(l); return l.hw * Math.abs(u[0] * x + u[1] * z) + l.hd * Math.abs(v[0] * x + v[1] * z) }
  const apart = (a: Lot, b: Lot, gap: number) => [...axes(a), ...axes(b)].some((k) => Math.abs((b.x - a.x) * k[0] + (b.z - a.z) * k[1]) > reach(a, k) + reach(b, k) + gap)
  const to = (l: Lot, x: number, z: number) => { const [u, v] = axes(l), dx = x - l.x, dz = z - l.z; return Math.hypot(Math.max(0, Math.abs(dx * u[0] + dz * u[1]) - l.hw), Math.max(0, Math.abs(dx * v[0] + dz * v[1]) - l.hd)) }
  return {
    add: (x: number, z: number, hw: number, hd: number, turn = 0) => void all.push({ x, z, hw, hd, turn }),
    free: (l: Lot, gap: number, road = 0.06) => all.every((o) => Math.hypot(o.x - l.x, o.z - l.z) > Math.hypot(o.hw, o.hd) + Math.hypot(l.hw, l.hd) + gap || apart(o, l, gap)) && ways.every((w) => w.pts.every((q) => Math.abs(q.x - l.x) + Math.abs(q.z - l.z) > 2.2 || to(l, q.x, q.z) > w.width / 2 + road)),
    corners: (l: Lot): P2[] => { const [u, v] = axes(l); return [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [0, 0]].map(([a, b]): P2 => [l.x + u[0] * l.hw * a + v[0] * l.hd * b, l.z + u[1] * l.hw * a + v[1] * l.hd * b]) },
  }
}
