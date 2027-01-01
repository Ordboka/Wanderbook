// Roads and rivers as lines with a height of their own. A road rolls over the ground as it is drawn, climbs gently, and crosses water on a bridge.
import * as T from 'three'
import type { Kit, P2, P3, Paint } from '@/engine/kit'
import { lerp, part, ramp } from '@/engine/ease'

type Height = (x: number, z: number) => number
export interface Plan {
  /** Half as wide as it is drawn. A river may grow on its way. */
  half: number | [from: number, to: number]
  line: P2[]
  river?: boolean
  /** A railway. It goes over the roads that it meets, so it comes after them in the list. */
  rail?: boolean
  /** No river lies lower than this. */
  least?: number
  /** A bridge that has to be this high. */
  deck?(x: number, z: number): number | undefined
  /** The scene builds that bridge itself. */
  bare?: boolean
  /** Pieces that belong to a bridge that may blow up, so they are not drawn here. */
  gap?(x: number, z: number): boolean
  /** A white line down the middle. */
  marked?: boolean
}
interface Point { x: number; y: number; z: number; dx: number; dz: number; half: number; /** The ground below, 0 at sea. */ floor: number; /** On a bridge. */ open: boolean; /** On a bridge with a height of its own. */ fixed: boolean; /** Built by the scene. */ own: boolean; gone: boolean }
export interface Way { name: string; river: boolean; rail: boolean; pts: Point[]; marked: boolean }

const STEP = 0.08, STEEP = 0.34
const ASPHALT = '#6d6a70', BALLAST = '#9b8f82', STONE = '#b9b2a6', RAIL = '#d9d5cb'

/** The ground as it is drawn, in triangles that are bigger than any formula. 0 where there is none. */
export function surface(meshes: T.Mesh[]): Height {
  const C = 0.4, tris: number[][] = [], bins = new Map<number, number[]>(), key = (i: number, j: number) => (i + 200) * 1000 + j + 200
  for (const m of meshes) {
    const a = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : a.count, { x: px, y: py, z: pz } = m.position
    for (let i = 0; i < n; i += 3) {
      const t: number[] = []; for (let k = 0; k < 3; k++) { const v = ix ? ix.getX(i + k) : i + k; t.push(a.getX(v) + px, a.getY(v) + py, a.getZ(v) + pz) }
      if (Math.abs((t[3] - t[0]) * (t[8] - t[2]) - (t[6] - t[0]) * (t[5] - t[2])) < 1e-6) continue // a wall
      const id = tris.push(t) - 1, x = [t[0], t[3], t[6]], z = [t[2], t[5], t[8]]
      for (let u = Math.floor(Math.min(...x) / C); u <= Math.floor(Math.max(...x) / C); u++) for (let v = Math.floor(Math.min(...z) / C); v <= Math.floor(Math.max(...z) / C); v++) { const k = key(u, v), l = bins.get(k); if (l) l.push(id); else bins.set(k, [id]) }
    }
  }
  return (x, z) => {
    let y = 0
    for (const id of bins.get(key(Math.floor(x / C), Math.floor(z / C))) ?? []) {
      const [ax, ay, az, bx, by, bz, cx, cy, cz] = tris[id], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d
      if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) y = Math.max(y, u * ay + v * by + (1 - u - v) * cy)
    }
    return y
  }
}

/** Rivers have to come first in the list: the roads build their bridges over them. A road that begins or ends on another one meets it at its height. */
export function plan(plans: Record<string, Plan>, ground: Height) {
  const all: Way[] = []
  for (const [name, { half, line, river = false, rail = false, least = 0, deck, bare = false, gap, marked = false }] of Object.entries(plans)) {
    const ends = line.map(([x, z], i): P2 => { let b: P2 = [x, z], d = 0.45; if (!river && (!i || i === line.length - 1)) for (const o of all) if (!o.river) for (const q of o.pts) { const e = Math.hypot(q.x - x, q.z - z); if (e < d) { d = e; b = [q.x, q.z] } } return b })
    const c = new T.CatmullRomCurve3(ends.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), n = Math.round(c.getLength() / STEP), wide = (k: number) => (typeof half === 'number' ? half : lerp(half[0], half[1], ramp(k, 0, 0.6)))
    const pts = Array.from({ length: n + 1 }, (_, i): Point => {
      const { x, z } = c.getPointAt(i / n), { x: dx, z: dz } = c.getTangentAt(i / n), w = wide(i / n), hs = [-1, -0.5, 0, 0.5, 1].map((s) => ground(x - dz * w * s, z + dx * w * s)), own = deck?.(x, z)
      let y = Math.max(least, Math.max(...hs) + (river ? 0.045 : 0.05)), open = false
      if (!river) {
        if (Math.min(...hs) < 0.2) { open = true; y = Math.max(y, 0.46) }
        for (const o of all) if (o.river) for (const q of o.pts) if (Math.hypot(q.x - x, q.z - z) < q.half + w + 0.05) { open = true; y = Math.max(y, q.y + (q.half > 0.5 ? 0.36 : 0.14)) }
        if (rail) for (const o of all) if (!o.river) for (const q of o.pts) if (Math.hypot(q.x - x, q.z - z) < q.half + w + 0.04) { open = true; y = Math.max(y, q.y + 0.34) }
        if (own !== undefined) { open = true; y = own }
      }
      return { x, y, z, dx, dz, half: w, floor: hs[2], open, fixed: own !== undefined, own: own !== undefined && bare, gone: !!gap?.(x, z) }
    })
    if (river) for (let i = n - 1; i >= 0; i--) pts[i].y = Math.max(pts[i].y, pts[i + 1].y) // water only runs down
    else {
      for (const [i, p] of [[0, pts[0]], [n, pts[n]]] as const) for (const o of all) if (!o.river) for (const q of o.pts) if (Math.hypot(q.x - p.x, q.z - p.z) < 0.1) pts[i].y = Math.max(pts[i].y, q.y - 0.008)
      const d = c.getLength() / n
      for (let k = 0; k < 3; k++) {
        for (let i = 1; i <= n; i++) pts[i].y = Math.max(pts[i].y, pts[i - 1].y - STEEP * d)
        for (let i = n - 1; i >= 0; i--) pts[i].y = Math.max(pts[i].y, pts[i + 1].y - STEEP * d)
        for (let r = 0; r < 5; r++) { const y = pts.map((p) => p.y); for (let i = 3; i <= n - 3; i++) if (!pts[i].fixed) { let sum = 0; for (let q = -3; q <= 3; q++) sum += y[i + q]; pts[i].y = Math.max(y[i], sum / 7) } }
      }
      // On a ridge the ground falls away faster than an embankment does: a bridge there too.
      for (const p of pts) if (p.y - p.floor > 0.34 || [-1, 1].some((s) => p.y - ground(p.x - p.dz * s * (p.half + 0.2), p.z + p.dx * s * (p.half + 0.2)) > 0.36)) p.open = true
    }
    all.push({ name, river, rail, pts, marked })
  }
  /** Units to the edge of the nearest line. */
  const free = (x: number, z: number, only: (w: Way) => boolean = () => true) => { let d = 9; for (const w of all) if (only(w)) for (const p of w.pts) { const q = Math.abs(p.x - x) + Math.abs(p.z - z); if (q < d + 2) d = Math.min(d, Math.hypot(p.x - x, p.z - z) - p.half) } return d }
  const way = (name: string) => all.find((w) => w.name === name)!
  /** A whole journey over several roads, as points close together. Each leg says from where to where. */
  const trip = (...legs: [name: string, from: P2, to: P2][]) => {
    const line = legs.flatMap(([name, a, b]) => { const { pts } = way(name), at = ([x, z]: P2) => pts.reduce((v, p, i) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(pts[v].x - x, pts[v].z - z) ? i : v), 0), i = at(a), j = at(b); return (i <= j ? pts.slice(i, j + 1) : pts.slice(j, i + 1).reverse()).map((p) => new T.Vector3(p.x, p.y, p.z)) }).filter((p, i, l) => !i || p.distanceTo(l[i - 1]) > 0.02)
    // Nobody turns on the spot: at a junction the corner is cut.
    for (let k = 0; k < 14; k++) { const old = line.map((p) => p.clone()); for (let i = 1; i < line.length - 1; i++) line[i].addVectors(old[i - 1], old[i + 1]).multiplyScalar(0.25).addScaledVector(old[i], 0.5) }
    const run = [0]; for (let i = 1; i < line.length; i++) run.push(run[i - 1] + line[i].distanceTo(line[i - 1]))
    const long = run[run.length - 1], at = (d: number, into: T.Vector3) => { let a = 0, b = line.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (run[m] > d) b = m; else a = m } return into.lerpVectors(line[a], line[b], part(d, run[a], run[b])) }
    return { long, at }
  }
  return { all, way, free, trip }
}
export type Ways = ReturnType<typeof plan>

export function draw(kit: Kit, root: T.Object3D, ways: Ways, ground: Height, blue: Paint, abroad: (x: number, z: number) => boolean) {
  const g = kit.group(root), on = (p: Point, s: number, y: number): P3 => [p.x - p.dz * s, y, p.z + p.dx * s]
  /** Strips along a line. `side` gives the two edges, or nothing where there is no such strip. */
  const strip = (w: Way, c: Paint, side: (p: Point, i: number) => [P3, P3] | undefined) => {
    const pos: number[] = []; let old: [P3, P3] | undefined
    w.pts.forEach((p, i) => { const now = p.gone ? undefined : side(p, i); if (now && old) for (const v of [old[0], now[0], old[1], old[1], now[0], now[1]]) pos.push(...v); old = now })
    if (!pos.length) return
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.computeVertexNormals(); return kit.mesh(g, b, c)
  }
  for (const w of ways.all) {
    if (w.river) { strip(w, '#b7a88c', (p) => [on(p, p.half + 0.09, p.y - 0.018), on(p, -p.half - 0.09, p.y - 0.018)]); strip(w, blue, (p) => [on(p, p.half, p.y), on(p, -p.half, p.y)]); continue }
    strip(w, w.rail ? BALLAST : ASPHALT, (p) => [on(p, p.half, p.y), on(p, -p.half, p.y)])
    if (w.rail) { for (const s of [-0.045, 0.045]) strip(w, '#55525a', (p) => [on(p, s + 0.011, p.y + 0.014), on(p, s - 0.011, p.y + 0.014)]); w.pts.forEach((p, i) => { if (i % 2) kit.box(g, '#6f5b4b', 0.03, 0.01, 0.15, p.x, p.y, p.z).rotation.y = Math.atan2(-p.dz, p.dx) }) }
    if (w.marked) strip(w, '#f3ead2', (p) => [on(p, 0.015, p.y + 0.006), on(p, -0.015, p.y + 0.006)])
    const span = (p: Point) => p.open && !p.own
    for (const s of [-1, 1]) {
      const two = (a: P3, b: P3): [P3, P3] => (s < 0 ? [b, a] : [a, b])
      // An embankment, down to the ground.
      for (const pale of [false, true]) strip(w, pale ? '#a9b395' : '#86ad5f', (p) => { if (p.open || abroad(p.x, p.z) !== pale) return; const h = Math.max(0, p.y - p.floor), out = p.half + 0.03 + 0.8 * Math.max(0, h - 0.05), [x, , z] = on(p, s * out, 0); return two(on(p, s * out, Math.min(p.y, ground(x, z)) - 0.01), on(p, s * p.half, p.y)) })
      strip(w, STONE, (p) => (span(p) ? two(on(p, s * (p.half + 0.03), p.y - 0.09), on(p, s * (p.half + 0.03), p.y + 0.02)) : undefined)); strip(w, STONE, (p) => (span(p) ? two(on(p, s * (p.half + 0.03), p.y + 0.02), on(p, s * p.half, p.y + 0.02)) : undefined))
      strip(w, RAIL, (p) => (span(p) ? [on(p, s * (p.half + 0.015), p.y + 0.1), on(p, s * (p.half + 0.015), p.y + 0.07)] : undefined)); strip(w, RAIL, (p) => (span(p) ? [on(p, s * (p.half + 0.015), p.y + 0.07), on(p, s * (p.half + 0.015), p.y + 0.1)] : undefined))
    }
    strip(w, STONE, (p) => (span(p) ? [on(p, -p.half - 0.03, p.y - 0.09), on(p, p.half + 0.03, p.y - 0.09)] : undefined))
    // Pillars, and posts for the railing.
    let last = 0; w.pts.forEach((p, i) => {
      if (!span(p)) { last = i; return }
      const turn = Math.atan2(-p.dz, p.dx)
      if (i % 4 === 0) for (const s of [-1, 1]) { const [x, y, z] = on(p, s * (p.half + 0.015), p.y); kit.box(g, RAIL, 0.02, 0.09, 0.02, x, y, z) }
      if ((i - last) * STEP < 0.62 || p.y - p.floor < 0.2 || p.fixed) return
      last = i; if (ways.all.some((o) => o !== w && !o.river && o.pts.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < q.half + 0.1 && q.y < p.y - 0.1)) || ways.all.some((o) => o.river && o.pts.some((q) => q.half < 0.5 && Math.hypot(q.x - p.x, q.z - p.z) < q.half))) return
      kit.box(g, '#c9c2b6', 0.1, p.y - 0.08 - p.floor + 0.1, p.half * 1.5, p.x, p.floor - 0.1, p.z).rotation.y = turn
    })
  }
  return g
}
/** Where a river leaps over the edge of the land into the sea. */
export function mouth(kit: Kit, root: T.Object3D, w: Way, blue: Paint) {
  const p = w.pts[w.pts.length - 1], g = kit.group(root, p.x, 0, p.z); g.rotation.y = Math.atan2(p.dx, p.dz) // +z is out to sea
  const sheet = (c: Paint, half: number, x: number, out: number) => { const prof: [number, number][] = [[-0.04, p.y], [0.1, p.y - 0.03], [0.2, p.y * 0.55], [0.3, 0.13], [0.42, 0.015]], pos: number[] = []; prof.forEach(([z, y], i) => { if (!i) return; const [a, b] = prof[i - 1]; for (const v of [[x - half, b + out, a], [x - half, y + out, z], [x + half, b + out, a], [x + half, b + out, a], [x - half, y + out, z], [x + half, y + out, z]]) pos.push(...v) }); const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.computeVertexNormals(); kit.mesh(g, b, c) }
  sheet(blue, p.half, 0, 0.004); for (let i = 0; i < 5; i++) sheet('#e9f7fa', 0.022, (i / 2 - 1) * p.half * 0.8, 0.014)
  for (let i = 0; i < 4; i++) kit.ball(g, '#ffffff', 0.08, (i / 1.5 - 1) * p.half * 0.8, 0.02, 0.42, 0.045)
}
