// What the map of Vestland and Voss share: small people in one piece, things that follow the ground, waterfalls and sheep.
import * as T from 'three'
import type { Kit, P2, P3, Paint } from '@/engine/kit'
import { TAU, dice } from '@/engine/ease'

export interface Dress { trousers?: string; hair?: string; hat?: string; skirt?: string; skin?: string; helmet?: string }
/** A small person in one still piece, 0.5 tall, so that a crowd stays cheap. Faces +z. */
export function doll(kit: Kit, p: T.Object3D, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat, skirt, skin = '#f0c09a', helmet }: Dress = {}) {
  const g = kit.live(p)
  if (skirt) kit.lathe(g, skirt, [[0, 0], [0.14, 0], [0.09, 0.17], [0, 0.2]], 0, 0.01, 0, 10)
  else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
  kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
  kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, helmet ?? hair, 0.097, 0, 0.455, -0.02, 0.082)
  for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
  if (hat) { kit.ball(g, hat, 0.092, 0, 0.475, -0.01, 0.075); kit.ball(g, '#ffffff', 0.025, 0, 0.56, 0) }
  if (helmet === '#8d949c') kit.cone(g, helmet, 0.06, 0.09, 0, 0.51, -0.015, 8)
  return g
}
/** An arm for a doll. Turn it with rotation.x. */
export function limb(kit: Kit, g: T.Object3D, coat: string, s: number, long = 0.17, skin = '#f0c09a') {
  const a = kit.live(g, s * 0.085, 0.325, 0)
  kit.rod(a, coat, [0, 0, 0], [s * 0.02, -long, 0], 0.03); kit.ball(a, skin, 0.032, s * 0.02, -long - 0.015, 0)
  return a
}
/** Scales a thing in and out of a show. */
export const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * size)) }
/** Turns something that faces +z towards a direction. */
export const face = (o: T.Object3D, dx: number, dz: number) => { if (dx || dz) o.rotation.y = Math.atan2(dx, dz) }

type Ground = (x: number, z: number) => number
/** What the scene tells the celebration about the real ground, in `root.userData.country`. */
export interface Country { height: Ground; metres: Ground; own(x: number, z: number): boolean; tint(metres: number, steep: number, wobble: number, x: number, z: number): string; glaciers: { x: number; z: number }[]; /** The coastal ship, which sails right past the boat of the celebration. */ express: T.Object3D; /** What stays when everything that stands on the map is taken away. */ plate: T.Object3D }
/** The ground as it is drawn, triangle by triangle: `height` is a little above or below it on every slope. No ground is -0.3. */
export function surface(mesh: T.Mesh, size = 0.25): Ground {
  const p = mesh.geometry.attributes.position, squares = new Map<number, number[]>(), key = (i: number, j: number) => i * 4096 + j, cell = (v: number) => Math.floor(v / size)
  for (let k = 0; k < p.count; k += 3) { const xs = [0, 1, 2].map((i) => p.getX(k + i)), zs = [0, 1, 2].map((i) => p.getZ(k + i)); for (let i = cell(Math.min(...xs)); i <= cell(Math.max(...xs)); i++) for (let j = cell(Math.min(...zs)); j <= cell(Math.max(...zs)); j++) { const l = squares.get(key(i, j)); if (l) l.push(k); else squares.set(key(i, j), [k]) } }
  return (x, z) => {
    let y = -0.3
    for (const k of squares.get(key(cell(x), cell(z))) ?? []) { const ax = p.getX(k), az = p.getZ(k), ux = p.getX(k + 1) - ax, uz = p.getZ(k + 1) - az, vx = p.getX(k + 2) - ax, vz = p.getZ(k + 2) - az, d = ux * vz - uz * vx, a = ((x - ax) * vz - (z - az) * vx) / d, b = ((z - az) * ux - (x - ax) * uz) / d; if (a > -1e-6 && b > -1e-6 && a + b < 1 + 1e-6) y = Math.max(y, p.getY(k) * (1 - a - b) + p.getY(k + 1) * a + p.getY(k + 2) * b) }
    return y
  }
}
/** A road, a railway or a river that follows the ground, through [x, z] points. `over` lifts it, `height` is the ground. */
export function trail(kit: Kit, p: T.Object3D, color: Paint, points: P2[], width: number, height: Ground, over = 0.05) {
  const m = kit.path(p, color, points, width, { y: 0 }), at = m.geometry.attributes.position
  for (let i = 0; i < at.count; i += 2) { // both edges at one height, or it tilts on a slope
    const [a, b, c, d] = [at.getX(i), at.getZ(i), at.getX(i + 1), at.getZ(i + 1)], y = over + Math.max(0, height(a, b), height(c, d), height((a + c) / 2, (b + d) / 2))
    at.setY(i, y); at.setY(i + 1, y)
  }
  m.geometry.computeVertexNormals()
  return m // m.curve is flat: lift what drives on it with `height`
}
/** The easiest way over land from place to place: rather far than steep, and never through water. For roads and rails on real ground. */
export function wayfinder(height: Ground, reach: number, step: number, { steep = 14, high = 0.6, wet = 40, inside = (x: number, z: number) => Math.hypot(x, z) < reach } = {}) {
  const n = Math.ceil(reach / step), row = 2 * n + 1, ys = Float32Array.from({ length: row * row }, (_, k) => { const x = ((k % row) - n) * step, z = (Math.floor(k / row) - n) * step; return inside(x, z) ? height(x, z) : NaN })
  const near = (x: number, z: number) => (Math.round(z / step) + n) * row + Math.round(x / step) + n
  return (from: P2, to: P2): P2[] => {
    const start = near(...from), goal = near(...to), cost = new Float64Array(row * row).fill(Infinity), back = new Int32Array(row * row).fill(-1), heap: [number, number][] = [[0, start]]
    cost[start] = 0
    while (heap.length) {
      const [c, k] = heap[0], last = heap.pop()!
      if (heap.length) { let i = 0; for (;;) { let j = 2 * i + 1; if (j >= heap.length) break; if (j + 1 < heap.length && heap[j + 1][0] < heap[j][0]) j++; if (heap[j][0] >= last[0]) break; heap[i] = heap[j]; i = j } heap[i] = last }
      if (k === goal) break
      if (c > cost[k]) continue
      const x = k % row, z = Math.floor(k / row)
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const a = x + dx, b = z + dz, m = b * row + a
        if ((!dx && !dz) || a < 0 || b < 0 || a >= row || b >= row || Number.isNaN(ys[m])) continue
        const long = Math.hypot(dx, dz), up = Math.abs(ys[m] - ys[k]) / step, next = c + long * (1 + high * Math.max(0, ys[m]) + (ys[m] < 0.02 ? wet : 0)) + steep * up * up
        if (next < cost[m]) { cost[m] = next; back[m] = k; heap.push([next, m]); let i = heap.length - 1; while (i) { const h = (i - 1) >> 1; if (heap[h][0] <= heap[i][0]) break; [heap[h], heap[i]] = [heap[i], heap[h]]; i = h } }
      }
    }
    const way: P2[] = []
    for (let k = goal; k >= 0; k = back[k]) way.unshift([((k % row) - n) * step, (Math.floor(k / row) - n) * step])
    // Every third step is enough for a soft line.
    const some = way.filter((_, i) => i % 3 === 0 && i > 0 && i < way.length - 1)
    return [from, ...some, to]
  }
}
/** Water that comes down a slope from [x, z] to [x, z], with some foam at the foot. */
export function falls(kit: Kit, p: T.Object3D, from: P2, to: P2, height: Ground, wide = 0.06) {
  const line = (off: number) => Array.from({ length: 9 }, (_, i): P3 => { const k = i / 8, x = from[0] + (to[0] - from[0]) * k + off * k + 0.03 * Math.sin(i * 2.3), z = from[1] + (to[1] - from[1]) * k; return [x, Math.max(0.02, height(x, z)) + 0.045, z] })
  kit.tube(p, kit.lit('#f4fbfd'), line(0), wide); kit.tube(p, kit.lit('#cfe9f3'), line(wide * 1.5), wide * 0.6)
  for (let i = 0; i < 3; i++) kit.ball(p, '#ffffff', wide * 1.3, to[0] + (i - 1) * wide * 1.6, Math.max(0, height(...to)) + 0.02, to[1] + 0.03, wide * 0.6)
}
/** Faces +x. `horns` for the old Norse kind. */
export function sheep(kit: Kit, p: T.Object3D, { wool = '#f3eee2', skin = '#3a3238', horns = false } = {}) {
  const g = kit.live(p), head = kit.live(g, 0.2, 0.25, 0)
  kit.ball(g, wool, 0.2, 0, 0.22, 0, 0.14, 0.13); for (let i = 0; i < 6; i++) kit.ball(g, wool, 0.08, -0.13 + 0.05 * i, 0.3 + 0.03 * dice(i, 2), 0.06 * Math.cos(i * 2.2))
  for (const x of [-0.1, 0.1]) for (const z of [-0.06, 0.06]) kit.box(g, skin, 0.03, 0.12, 0.03, x, 0, z)
  kit.ball(head, skin, 0.075, 0.03, 0.02, 0, 0.06, 0.05); kit.ball(head, wool, 0.055, -0.03, 0.06, 0)
  for (const s of [-1, 1]) { kit.ball(head, skin, 0.03, -0.01, 0.045, s * 0.07, 0.015); kit.ball(head, '#ffffff', 0.012, 0.075, 0.045, s * 0.03); if (horns) for (let i = 0; i < 5; i++) kit.ball(head, '#c9b48a', 0.026 - i * 0.002, -0.02 - 0.045 * Math.sin(i * 0.8), 0.08 - 0.04 * i * 0.6, s * (0.06 + 0.018 * i)) }
  return Object.assign(g, { head })
}
/** Many of the same thing in one draw. They never count as scenery. */
export function many(parent: T.Object3D, shape: T.BufferGeometry, material: T.Material, count: number) {
  const mesh = new T.InstancedMesh(shape, material, count)
  mesh.userData.keep = mesh.userData.live = mesh.userData.ghost = true
  mesh.frustumCulled = false
  parent.add(mesh)
  return mesh
}
/** A parachute with somebody under it, hanging from the middle of its canopy. Faces +z. */
export function chute(kit: Kit, p: T.Object3D, colors: string[], coat: string, helmet = '#ffffff') {
  const g = kit.live(p), top = kit.live(g, 0, 0.95, 0), n = 7
  for (let i = 0; i < n; i++) { const a = ((i - 3) / 3) * 0.95; const s = kit.box(top, colors[i % colors.length], 0.2, 0.05, 0.42, Math.sin(a) * 0.62, Math.cos(a) * 0.3 - 0.3, 0); s.rotation.z = -a * 0.62 }
  for (const s of [-1, 1]) for (const z of [-0.15, 0.15]) kit.rod(top, '#e8e4da', [s * 0.5, -0.12, z], [s * 0.06, -0.55, 0], 0.008)
  const who = doll(kit, g, coat, { helmet, trousers: '#33405a' }), arms = [-1, 1].map((s) => { const a = limb(kit, who, coat, s); a.rotation.x = -2.7; return a })
  return Object.assign(g, { top, who, arms })
}
export const ring = (i: number, n: number, r: number): P2 => [Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r]
