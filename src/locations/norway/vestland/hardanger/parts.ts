import * as T from 'three'
import type { Kit, Paint } from '@/engine/kit'
import { TAU, dice, lerp } from '@/engine/ease'

type Parent = T.Object3D

/** The rock: 2.3 long along +x from its root at `size` 1, with its walking surface at y = 0. */
export function tongue(kit: Kit, p: Parent, size = 1) {
  const g = kit.group(p)
  g.scale.setScalar(size)
  const taper = (m: T.Mesh) => {
    const a = m.geometry.attributes.position
    for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) * (1 - 0.13 * Math.max(0, a.getX(i))))
    m.geometry.computeVertexNormals()
  }
  taper(kit.cut(g, '#6d6a70', [[-0.8, -0.1], [2.18, 0], [1.75, -0.13], [1.1, -0.22], [0.45, -0.46], [-0.1, -0.95], [-0.8, -1.2]], 1))
  taper(kit.cut(g, '#c4bdb2', [[-0.8, 0], [1.2, 0], [2.24, 0.07], [2.26, 0], [1.2, -0.11], [-0.8, -0.11]], 1.08))
  return g
}

const puffy = new T.IcosahedronGeometry(1, 1)
export const BLOSSOM = ['#fbd3de', '#fff3f5', '#f6b9cb', '#fde4ea']
/** The round, low crown of an apple tree. */
export function crown(kit: Kit, p: Parent, colors: string[], size = 1) {
  for (const [i, [x, y, z, r]] of [[0, 0.62, 0, 0.3], [0.22, 0.5, 0.08, 0.2], [-0.2, 0.52, 0.1, 0.21], [0.02, 0.5, -0.2, 0.2]].entries()) {
    const m = kit.mesh(p, puffy, colors[i % colors.length], x, y, z)
    m.scale.set(r * size, r * 0.8 * size, r * size)
  }
}
export function trunk(kit: Kit, p: Parent) {
  kit.rod(p, '#6d4c39', [0, -0.05, 0], [0.02, 0.35, 0], 0.045)
  kit.rod(p, '#6d4c39', [0.01, 0.26, 0], [0.17, 0.46, 0.05], 0.028)
  kit.rod(p, '#6d4c39', [0.01, 0.24, 0], [-0.15, 0.46, 0.07], 0.028)
}
export function apple(kit: Kit, p: Parent, x: number, z: number, size = 1, y = 0) {
  const g = kit.group(p, x, y, z), k = Math.floor(dice(x, z) * 4)
  g.scale.setScalar(size)
  g.rotation.y = dice(z, x) * TAU
  trunk(kit, g)
  crown(kit, g, [...BLOSSOM.slice(k), ...BLOSSOM.slice(0, k)])
  return g
}

export interface Dress { trousers?: Paint; hair?: string; hat?: Paint; skin?: Paint; skirt?: string; pack?: string; apron?: string }
/** A person in one piece, 0.52 tall, facing +z: one draw, so a crowd stays cheap. */
export function doll(kit: Kit, p: Parent, coat: Paint, { trousers = '#3a4660', hair = '#6d4630', hat, skin = '#f0c09a', skirt, pack, apron }: Dress = {}) {
  const g = kit.live(p)
  if (skirt) kit.lathe(g, skirt, [[0, 0], [0.14, 0], [0.09, 0.17], [0, 0.2]], 0, 0.02, 0, 12)
  else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
  if (apron) { const a = kit.box(g, apron, 0.12, 0.17, 0.02, 0, 0.03, 0.115); a.rotation.x = -0.28 }
  kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
  kit.ball(g, skin, 0.09, 0, 0.43, 0)
  kit.ball(g, hair, 0.093, 0, 0.455, -0.022, 0.078)
  for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
  if (hat) kit.ball(g, hat, 0.098, 0, 0.475, -0.012, 0.07)
  if (pack) kit.box(g, pack, 0.15, 0.2, 0.09, 0, 0.17, -0.12)
  return g
}
/** An arm for a doll. Turn its rotation.z (s * 2.6 is straight up) or rotation.x (-1.5 is forwards). */
export function limb(kit: Kit, g: Parent, coat: Paint, s: number, long = 0.16) {
  const a = kit.live(g, s * 0.085, 0.325, 0)
  kit.rod(a, coat, [0, 0, 0], [s * 0.02, -long, 0], 0.03)
  kit.ball(a, '#f0c09a', 0.032, s * 0.02, -long - 0.015, 0)
  return a
}

/** A small fiddle that lies along +x, body at the origin. */
export function fiddle(kit: Kit, p: Parent, color = '#b5651d') {
  const g = kit.group(p)
  kit.ball(g, color, 0.07, 0, 0, 0, 0.025, 0.055)
  kit.ball(g, color, 0.055, 0.075, 0, 0, 0.025, 0.045)
  kit.rod(g, '#2a1a14', [0.05, 0.02, 0], [0.25, 0.03, 0], 0.012)
  kit.ball(g, '#e2b04a', 0.022, 0.26, 0.03, 0)
  return g
}

/** Puts a fiddle under a doll's chin, the neck out to the left, and the bow across the strings. `bow(k)` draws it, -1 to 1. */
export function fiddling(kit: Kit, g: Parent, coat: Paint, { color, skin = '#f0c09a', out = 0 }: { color?: string; skin?: Paint; out?: number } = {}) {
  const hold = kit.live(g), f = fiddle(kit, hold, color), stroke = kit.live(g), z = 0.13 + out
  f.position.set(0.03, 0.35, z); f.rotation.y = -0.8; f.scale.setScalar(1.4)
  kit.rod(hold, coat, [0.085, 0.32, 0], [0.18, 0.32, z + 0.15], 0.028); kit.ball(hold, skin, 0.03, 0.185, 0.33, z + 0.16)
  kit.rod(stroke, coat, [-0.085, 0.32, 0], [-0.11, 0.385, z + 0.13], 0.028); kit.ball(stroke, skin, 0.03, -0.115, 0.392, z + 0.14)
  kit.rod(stroke, '#f7f3ea', [-0.125, 0.398, z + 0.155], [0.12, 0.398, z - 0.09], 0.011)
  return { bow: (k: number) => stroke.position.set(-0.035 * k, 0, 0.035 * k), show: (on: boolean) => { hold.visible = stroke.visible = on } }
}

/** A mountain wall around `edge`, wider at the foot, with a flat top. Any outline will do. */
export function massif(kit: Kit, p: Parent, edge: [number, number][], top: number, foot: number, rim: number, cap: string) {
  const pts: [number, number][] = []
  edge.forEach(([x, z], i) => {
    const [u, v] = edge[(i + 1) % edge.length], n = Math.max(1, Math.round(Math.hypot(u - x, v - z) / 0.55))
    for (let k = 0; k < n; k++) pts.push([x + ((u - x) * k) / n, z + ((v - z) * k) / n])
  })
  const n = pts.length
  let turn = 0
  for (let i = 0; i < n; i++) { const [x, z] = pts[i], [u, v] = pts[(i + 1) % n]; turn += x * v - u * z }
  const out = pts.map((_, i) => {
    const [x, z] = pts[(i + n - 1) % n], [u, v] = pts[(i + 1) % n], len = Math.hypot(u - x, v - z)
    return [((v - z) / len) * Math.sign(turn), (-(u - x) / len) * Math.sign(turn)]
  })
  const H = top - foot
  const rings: [y: number, wide: number, color: string][] = [[top, 0.02, cap], [top - 0.1 * H, 0.05, cap], [top - 0.38 * H, 0.15, '#9b9896'], [top - 0.68 * H, 0.3, '#86848a'], [foot - 0.05, 0.55, '#7e8a6d']]
  const at = (i: number, j: number) => {
    const [y, wide] = rings[i], k = j % n, w = wide + (i > 1 ? 0.22 * (dice(k, i) - 0.5) : 0)
    let x = pts[k][0] + out[k][0] * w, z = pts[k][1] + out[k][1] * w
    const r = Math.hypot(x, z)
    if (r > rim) { x *= rim / r; z *= rim / r }
    return [x, y + (i > 0 && i < 4 ? 0.16 * (dice(k * 3, i) - 0.5) : 0), z]
  }
  const pos: number[] = [], col: number[] = [], c = new T.Color()
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const q = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]
      for (const tri of [[0, 1, 2], [1, 3, 2]]) {
        const [a, b, d] = tri.map((k) => q[k])
        // The normal's x and z, to see which way this triangle looks.
        const nx = (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), nz = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])
        const order = nx * out[j][0] + nz * out[j][1] < 0 ? [a, d, b] : [a, b, d]
        c.set(rings[i + 1][2]).multiplyScalar(0.9 + 0.2 * dice(j, i * 3 + tri[0]))
        for (const v of order) { pos.push(...v); col.push(c.r, c.g, c.b) }
      }
    }
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
  kit.area(p, cap, pts.map(([x, z], i) => [x + out[i][0] * 0.02, z + out[i][1] * 0.02]), { y: top - 0.05, h: 0.05, soft: false, rim })
}

/** A strip of falling water through points, `wide` across x. */
export function falls(kit: Kit, p: Parent, c: Parameters<Kit['mesh']>[2], points: [x: number, y: number, z: number][], wide: number) {
  const pos: number[] = [], ix: number[] = []
  points.forEach(([x, y, z], i) => { pos.push(x - wide / 2, y, z, x + wide / 2, y, z); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1) } })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return kit.mesh(p, g, c)
}

/** Mountains from a height function, wherever it is above `base`: green, then rock, then snow, with a clean cut at the rim. */
export function mountains(kit: Kit, p: Parent, height: (x: number, z: number) => number, base: number, rim: number) {
  const step = 0.32, n = Math.ceil(rim / step) + 1, pos: number[] = [], col: number[] = [], c = new T.Color(), seen = new Map<number, number[]>()
  const pick = (l: string[], k: number) => l[Math.floor(k * l.length)]
  const at = (i: number, j: number) => {
    const key = i * 1000 + j, old = seen.get(key)
    if (old) return old
    let x = i * step, z = j * step
    const r = Math.hypot(x, z)
    if (r > rim) { x *= rim / r; z *= rim / r }
    const h = height(x, z), v = [x, h > base + 0.02 ? h : base - 0.05, z]
    seen.set(key, v)
    return v
  }
  const a = new T.Vector3(), b = new T.Vector3(), o = new T.Vector3()
  for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) {
    if (Math.hypot(i + 0.5, j + 0.5) * step > rim + step) continue
    const q = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]
    if (q.every((v) => v[1] < base)) continue
    for (const tri of Math.abs(q[1][1] - q[2][1]) < Math.abs(q[0][1] - q[3][1]) ? [[0, 1, 2], [1, 3, 2]] : [[0, 1, 3], [0, 3, 2]]) {
      const [u, v, w] = tri.map((k) => q[k]), y = (u[1] + v[1] + w[1]) / 3, k = dice(i + tri[1], j)
      const flat = Math.abs(o.set(u[0], u[1], u[2]).sub(a.set(v[0], v[1], v[2])).cross(b.set(w[0], w[1], w[2]).sub(a)).normalize().y) || 0
      c.set(y > 2.15 + 0.35 * dice(j, i) && flat > 0.42 ? pick(['#f4f9fc', '#e6eff5', '#ffffff'], k) : flat < 0.5 && k > 0.35 ? pick(['#8b8f8a', '#7f8582', '#979a94'], k) : y > 1.75 ? pick(['#93a079', '#8b9872'], k) : pick(['#8fbf6c', '#86b566', '#7dab5f', '#97c673'], k)).multiplyScalar(0.95 + 0.1 * dice(i, j))
      for (const t of [u, v, w]) { pos.push(...t); col.push(c.r, c.g, c.b) }
    }
  }
  const seg = 180, edge = (k: number) => { const u = (k / seg) * TAU, x = Math.cos(u) * rim, z = Math.sin(u) * rim; return [x, height(x, z), z] }
  for (let k = 0; k < seg; k++) {
    const u = edge(k), v = edge(k + 1)
    if (u[1] < base + 0.03 && v[1] < base + 0.03) continue
    for (let l = 0; l < 3; l++) {
      const y = (w: number[], m: number) => lerp(w[1] + 0.03, 0, m / 3)
      c.set(['#7ea25f', '#857a68', '#7b6a57'][l]).multiplyScalar(0.93 + 0.14 * dice(k, l))
      for (const t of [[u[0], y(u, l), u[2]], [v[0], y(v, l), v[2]], [u[0], y(u, l + 1), u[2]], [v[0], y(v, l), v[2]], [v[0], y(v, l + 1), v[2]], [u[0], y(u, l + 1), u[2]]]) { pos.push(...t); col.push(c.r, c.g, c.b) }
    }
  }
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
}

/** A strip of stones and sand from the grass down into the water, along a coast with the land on its right. */
export function beach(kit: Kit, p: Parent, coast: T.Vector2[], top: number) {
  const pos: number[] = [], col: number[] = [], c = new T.Color()
  const rows = coast.map((v, i) => { const a = coast[Math.max(0, i - 1)], b = coast[Math.min(coast.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = 0.16 + 0.12 * dice(i, 3); return [[v.x, top - 0.012, v.y], [v.x + ((b.y - a.y) / l) * w, -0.02, v.y - ((b.x - a.x) / l) * w]] })
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = rows[i - 1], [d, e] = rows[i]
    c.set(['#cfc3a0', '#b9b1a0', '#c4b792', '#a7a49b'][Math.floor(dice(i, 1) * 4)])
    for (const t of [a, d, b, d, e, b]) { pos.push(...t); col.push(c.r, c.g, c.b) }
  }
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
}
