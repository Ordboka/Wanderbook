// What is built only for Nordland: its boat, its birds and beasts, a building with hair and a head with two sides.
import * as T from 'three'
import { dice, lerp } from '@/engine/ease'
import type { Kit, P3 } from '@/engine/kit'

const inverse = new T.Matrix4(), side = new T.Vector3()
const curve = (pts: [number, number][], y: number) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < y) i++; const [a, p] = pts[i - 1], [b, q] = pts[i], k = Math.min(1, Math.max(0, (y - a) / (b - a))); return lerp(p, q, k * k * (3 - 2 * k)) }

/** The open hull of a Nordland boat, points along +x: overlapping planks, slim, high at both ends. `from` and `to` (-1 to 1) leave part of it out. */
export function hull(kit: Kit, p: T.Object3D, len: number, tones: [string, string, string] = ['#a8703f', '#c08a52', '#6b4630'], from = -1, to = 1) {
  const n = 22, m = 10, half = len / 2, pos: number[] = [], col: number[] = [], c = new T.Color()
  const at = (i: number, j: number, inner: number): P3 => { const u = lerp(from, to, i / n), a = Math.abs(u), v = (j / m) * 2 - 1, wide = len * 0.155 * (1 - a ** 2.3) * inner, low = len * (0.02 + 0.13 * a ** 7), high = len * (0.115 + 0.2 * a ** 3.6); return [u * half * (1 + 0.05 * a * Math.abs(v)), lerp(low, high, Math.abs(v) ** 1.7) + (1 - inner) * len * 0.03 * (1 - Math.abs(v)), wide * Math.sign(v) * Math.abs(v) ** 0.8] }
  for (const [inner, flip] of [[1, 0], [0.93, 1]]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const q = [at(i, j, inner), at(i + 1, j, inner), at(i, j + 1, inner), at(i + 1, j + 1, inner)], edge = j === 0 || j === m - 1
    c.set(flip ? tones[2] : edge ? tones[2] : tones[j % 2])
    for (const tri of flip ? [[0, 2, 1], [1, 2, 3]] : [[0, 1, 2], [1, 3, 2]]) for (const k of tri) { pos.push(...q[k]); col.push(c.r, c.g, c.b) }
  }
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
  for (const s of [-1, 1]) if ((s < 0 && from === -1) || (s > 0 && to === 1)) kit.tube(p, tones[2], [[s * half * 0.8, len * 0.05, 0], [s * half * 0.97, len * 0.16, 0], [s * half * 1.06, len * 0.38, 0]], len * 0.018)
  for (const x of [-0.45, -0.1, 0.3]) if (x > from + 0.1 && x < to - 0.1) kit.box(p, tones[1], len * 0.05, len * 0.012, len * 0.25 * (1 - Math.abs(x) ** 2), x * half, len * 0.085, 0)
}
/** One square sail that fills with wind towards +x. `hoist(k)` pulls it up, yard and all, `fill(k)` blows into it. */
export function squareSail(kit: Kit, p: T.Object3D, wide: number, tall: number, foot: number, cloth = '#f3ead6') {
  const g = kit.live(p), sail = kit.live(g), pos: number[] = [], n = 7, bulge = 0.24 * wide
  kit.rod(g, '#8a5f3c', [0, foot * 0.2, 0], [0, foot + tall + wide * 0.16, 0], wide * 0.022)
  const at = (i: number, j: number): P3 => { const u = (i / n) * 2 - 1, v = j / n; return [bulge * (1 - u * u * 0.8) * Math.sin(Math.PI * (0.12 + 0.8 * (1 - v))), v * tall - tall, (u * wide * lerp(1.12, 0.9, v)) / 2] }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) pos.push(...at(i + a, j + b))
  const shape = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)); shape.computeVertexNormals()
  kit.mesh(sail, shape, new T.MeshStandardMaterial({ color: cloth, roughness: 0.9, side: T.DoubleSide }))
  for (const v of [0.33, 0.62]) kit.tube(sail, '#c9b893', Array.from({ length: 5 }, (_, i): P3 => { const u = i / 2 - 1; return [bulge * (1 - u * u * 0.8) * Math.sin(Math.PI * (0.12 + 0.8 * (1 - v))) + 0.008, v * tall - tall, (u * wide * lerp(1.12, 0.9, v)) / 2] }), wide * 0.007)
  const yard = kit.live(g); kit.rod(yard, '#8a5f3c', [0, 0, -wide * 0.52], [0, 0, wide * 0.52], wide * 0.02)
  sail.position.y = yard.position.y = foot + tall
  return { g, sail, yard, hoist(k: number) { sail.scale.y = Math.max(0.05, k); sail.position.y = yard.position.y = foot + lerp(0.24 * tall, tall, k) }, fill(k: number) { sail.scale.x = Math.max(0.1, k) } }
}
/** Two oars that dip together. A `rower` with two arms holds on to them. Stowed (1) they lie along the side. */
export function oars(kit: Kit, p: T.Object3D, long: number, y: number, wide: number, rower?: T.Object3D, arms: T.Object3D[] = [], reach = 0.2) {
  const pair = [-1, 1].map((s) => { const o = kit.live(p, 0, y, s * wide); kit.rod(o, '#d8b98a', [0, 0, -s * long * 0.3], [0, 0, s * long * 0.7], long * 0.018); kit.box(o, '#d8b98a', long * 0.09, 0.012, long * 0.2, 0, 0, s * long * 0.72); return { o, s } }), grip = new T.Vector3(), down = new T.Vector3(0, -1, 0)
  return (t: number, stow = 0) => {
    pair.forEach(({ o, s }) => { o.rotation.set(s * lerp(0.28 + 0.2 * Math.sin(t), 0.02, stow), s * lerp(0.45 * Math.cos(t), -1.42, stow), 0, 'YXZ'); o.position.z = s * (wide + 0.03 * stow) })
    if (!rower) return
    rower.updateMatrix(); arms.forEach((arm) => {
      const { o, s } = pair[side.copy(arm.position).applyMatrix4(rower.matrix).z > 0 ? 1 : 0]; o.updateMatrix(); grip.set(0, 0, -s * long * 0.27).applyMatrix4(o.matrix).applyMatrix4(inverse.copy(rower.matrix).invert()).sub(arm.position)
      const far = grip.length(); arm.quaternion.setFromUnitVectors(down, grip.normalize()); arm.scale.y = lerp(far / reach, 1, stow); if (stow > 0.5) arm.rotation.set(-0.5, 0, 0)
    })
  }
}
/** Stretched out like a fish, points along +x. */
export function cod(kit: Kit, p: T.Object3D, size = 1, color = '#8d9a6b') {
  const g = kit.live(p); g.scale.setScalar(size)
  kit.ball(g, color, 0.2, 0, 0, 0, 0.075, 0.055); kit.ball(g, '#f2ecd2', 0.17, 0.02, -0.025, 0, 0.055, 0.05); kit.cone(g, color, 0.075, 0.13, -0.27, 0, 0, 4).rotation.z = -Math.PI / 2
  return g
}
/** A cormorant, bolt upright, faces +x. Black and a bit greasy. `spread(k)` opens the wings to dry. */
export function cormorant(kit: Kit, p: T.Object3D, size = 1) {
  const g = kit.live(p), black = '#23252f'; g.scale.setScalar(size)
  kit.ball(g, black, 0.1, 0, 0.17, 0, 0.16, 0.09).rotation.z = -0.25; kit.tube(g, black, [[0.02, 0.28, 0], [0.09, 0.38, 0], [0.04, 0.47, 0], [0.08, 0.54, 0]], 0.032); kit.ball(g, black, 0.05, 0.1, 0.555, 0, 0.042, 0.04)
  kit.cone(g, '#e8b34a', 0.022, 0.13, 0.13, 0.55, 0, 6).rotation.z = -Math.PI / 2; kit.box(g, black, 0.16, 0.02, 0.09, -0.13, 0.04, 0).rotation.z = 0.5
  for (const s of [-1, 1]) { kit.ball(g, '#3fae8a', 0.009, 0.115, 0.57, s * 0.036); kit.box(g, '#23252f', 0.07, 0.02, 0.035, 0.03, 0, s * 0.045) }
  const wings = [-1, 1].map((s) => { const w = kit.live(g, 0, 0.26, s * 0.07); kit.ball(w, '#2d303c', 0.07, -0.02, -0.1, s * 0.012, 0.13, 0.02); return { w, s } })
  return Object.assign(g, { spread(k: number, flap = 0) { wings.forEach(({ w, s }) => (w.rotation.x = -s * (k * 1.75 + flap))) } })
}
/** A dog or a fox, faces +x, about 0.45 tall. */
export function critter(kit: Kit, p: T.Object3D, { coat = '#b5713a', pale = '#f4ecdf', size = 1, bushy = false, spot = '' } = {}) {
  const g = kit.live(p), body = kit.live(g); g.scale.setScalar(size)
  kit.ball(body, coat, 0.19, 0, 0.25, 0, 0.095, 0.085); kit.ball(body, pale, 0.09, 0.12, 0.225, 0, 0.085, 0.07); if (spot) kit.ball(body, spot, 0.09, -0.06, 0.28, 0, 0.075, 0.078)
  const head = kit.live(body, 0.2, 0.34, 0); kit.ball(head, coat, 0.075, 0.02, 0.03, 0, 0.068, 0.068); kit.ball(head, pale, 0.05, 0.075, 0.01, 0, 0.036, 0.04); kit.ball(head, '#241d2b', 0.017, 0.125, 0.018, 0)
  const ears = [-1, 1].map((s) => { kit.ball(head, '#241d2b', 0.012, 0.075, 0.05, s * 0.035); const e = kit.live(head, 0, 0.075, s * 0.042); kit.cone(e, coat, 0.034, 0.09, 0, 0, 0, 5); return e })
  const tail = kit.live(body, -0.17, 0.29, 0); if (bushy) { kit.ball(tail, coat, 0.13, -0.11, 0.03, 0, 0.055, 0.055); kit.ball(tail, pale, 0.045, -0.22, 0.04, 0) } else kit.tube(tail, coat, [[0, 0, 0], [-0.08, 0.1, 0], [-0.03, 0.18, 0], [0.04, 0.15, 0]], 0.026)
  const legs = [[-0.12, -1], [-0.12, 1], [0.11, -1], [0.11, 1]].map(([x, s]) => { const l = kit.live(g, x, 0.2, s * 0.05); kit.rod(l, coat, [0, 0, 0], [0, -0.17, 0], 0.024); kit.ball(l, pale, 0.034, 0.012, -0.18, 0, 0.022, 0.032); return l })
  return Object.assign(g, { body, head, ears, tail, legs, trot(k: number, amount = 0.7) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * amount)) } })
}
/** The head by Markus Raetz: from the front a portrait that looks to the left, from the side the same portrait on its head. About 1 tall. */
export function twoWayHead(kit: Kit, p: T.Object3D, tall = 1) {
  const face: [number, number][] = [[0, 0.15], [0.12, 0.12], [0.2, 0.13], [0.25, 0.27], [0.31, 0.3], [0.37, 0.27], [0.41, 0.33], [0.445, 0.3], [0.48, 0.345], [0.52, 0.31], [0.55, 0.45], [0.6, 0.38], [0.68, 0.29], [0.73, 0.32], [0.85, 0.28], [0.94, 0.17], [1, 0.03]]
  const nape: [number, number][] = [[0, 0.15], [0.1, 0.14], [0.22, 0.17], [0.34, 0.26], [0.5, 0.35], [0.65, 0.38], [0.8, 0.34], [0.92, 0.2], [1, 0.03]]
  const n = 64, m = 32, pos: number[] = [], col: number[] = [], c = new T.Color()
  const at = (i: number, j: number): P3 => { const y = i / n, a = (j / m) * Math.PI * 2, u = Math.cos(a), v = Math.sin(a); return [u * curve(u < 0 ? face : nape, y) * tall, y * tall, v * curve(v < 0 ? face : nape, 1 - y) * tall] }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { c.set(dice(Math.floor(i / 5), Math.floor(j / 4)) > 0.5 ? '#6e4a3c' : '#7b5342'); pos.push(...at(i + a, j + b)); col.push(c.r, c.g, c.b) }
  for (let j = 0; j < m; j++) for (const q of [at(n, j), [0, tall, 0] as P3, at(n, j + 1)]) { pos.push(...q); col.push(c.r, c.g, c.b) }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}
/** The Hamsun Centre: a black tower that leans a little, with grass for hair and yellow balconies. Its parts can move, as in a body. */
export function hamsunTower(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), body = kit.live(g), black = '#2b2a2f', gold = '#e9b62f', white = '#f4f1ea'
  kit.cut(body, black, [[-0.42, 0], [0.42, 0], [0.5, 1.9], [-0.36, 2.02]], 0.8); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) kit.box(body, '#3b393f', 0.012, 1.85, 0.012, -0.33 + i * 0.12, 0.03, s * 0.404)
  const lights = Array.from({ length: 6 }, (_, i) => { const w = kit.live(body, -0.2 + 0.34 * dice(i, 3), 0.17 + i * 0.29, 0.405), off = kit.box(w, '#8fa7b8', 0.2, 0.15, 0.02); const on = kit.live(w); kit.box(on, kit.lit('#ffd873'), 0.2, 0.15, 0.03); void off; return on })
  const box = kit.live(body, 0.45, 1.2, 0.12); kit.box(box, gold, 0.3, 0.26, 0.34, 0.12, 0, 0); kit.box(box, black, 0.02, 0.18, 0.24, 0.275, 0.04, 0)
  const violin = kit.live(body, -0.4, 0.62, 0.1); kit.box(violin, gold, 0.24, 0.03, 0.42, -0.1, 0, 0); for (let i = 0; i < 6; i++) { kit.rod(violin, gold, [-0.21, 0.02, -0.19 + i * 0.076], [-0.21, 0.2, -0.19 + i * 0.076], 0.009) } kit.rod(violin, gold, [-0.21, 0.2, -0.2], [-0.21, 0.2, 0.2], 0.012)
  const hair = Array.from({ length: 34 }, (_, i) => [lerp(-0.32, 0.45, dice(i, 1)), 0.7 * (dice(i, 2) - 0.5), 0.3 + 0.16 * dice(i, 4)]), wig = kit.live(body, 0, 1.93, 0); for (const [x, z, h] of hair) kit.cone(wig, dice(x, z) > 0.5 ? '#c7b45e' : '#a9b25a', 0.03, h, x, 0.02 - x * 0.12, z, 5).rotation.z = 0.25 * (dice(z, x) - 0.5)
  kit.box(g, white, 0.75, 0.3, 0.55, -1.0, 0, 0.1); kit.box(g, black, 0.8, 0.05, 0.6, -1.0, 0.3, 0.1); kit.box(g, kit.window, 0.55, 0.13, 0.02, -1.0, 0.09, 0.385)
  return { g, body, wig, box, violin, lights }
}
