// What is built only for Vesterålen: a whale, two rockets, a ship in a glass house, an iron man and a sea dragon.
import * as T from 'three'
import { TAU, dice, lerp } from '@/engine/ease'
import type { Kit, P3, Paint } from '@/engine/kit'

/** Cuts through a sperm whale from nose to tail: where, how far down and up, how wide, and how square. A third of it is head. */
const WHALE = [[1.12, -0.1, 0.17, 0.13, 3], [1.15, -0.14, 0.23, 0.17, 3], [1.1, -0.17, 0.27, 0.2, 3.4], [0.8, -0.19, 0.3, 0.22, 3.4], [0.45, -0.23, 0.29, 0.25, 2.7], [0.15, -0.27, 0.28, 0.27, 2.2], [-0.2, -0.25, 0.27, 0.24, 2], [-0.42, -0.2, 0.28, 0.19, 1.8], [-0.5, -0.17, 0.24, 0.17, 1.8], [-0.62, -0.12, 0.235, 0.13, 1.8], [-0.68, -0.09, 0.205, 0.115, 1.8], [-0.78, -0.04, 0.2, 0.085, 1.8], [-0.84, -0.01, 0.175, 0.07, 1.8], [-1.02, 0.05, 0.15, 0.045, 1.8]] as const
/** A sperm whale, 2.3 long, points along +x with its square head. Its middle is at 0, the tail a little higher. */
export function spermWhale(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), skin = '#5b6470', m = 20, pos: number[] = [], col: number[] = [], c = new T.Color()
  const at = (i: number, j: number): P3 => { const [x, low, high, wide, square] = WHALE[i], a = (j / m) * TAU, u = Math.cos(a), v = Math.sin(a), k = (Math.abs(u) ** square + Math.abs(v) ** square) ** (-1 / square); return [x, (low + high) / 2 + (v * k * (high - low)) / 2, u * k * wide] }
  for (let i = 0; i + 1 < WHALE.length; i++) for (let j = 0; j < m; j++) { c.set(Math.sin(((j + 0.5) / m) * TAU) < -0.45 ? '#79838e' : dice(i, j) > 0.5 ? '#5b6470' : '#56606c'); for (const [a, b] of [[0, 0], [0, 1], [1, 0], [0, 1], [1, 1], [1, 0]]) { pos.push(...at(i + a, j + b)); col.push(c.r, c.g, c.b) } }
  for (let j = 0; j < m; j++) { c.set('#66707b'); for (const q of [[1.12, 0.03, 0] as P3, at(0, j + 1), at(0, j)]) { pos.push(...q); col.push(c.r, c.g, c.b) } }
  kit.mesh(g, kit.colored(pos, col), '#ffffff')
  const jaw = kit.cut(g, '#aab2b8', [[0.28, -0.2], [0.88, -0.2], [0.9, -0.225], [0.86, -0.24], [0.28, -0.29]], 0.09); jaw.rotation.z = -0.02
  for (const s of [-1, 1]) { kit.ball(g, '#1f232b', 0.024, 0.36, -0.12, s * 0.25); const f = kit.ball(g, '#4d5661', 0.17, 0.12, -0.22, s * 0.28, 0.03, 0.09); f.rotation.set(s * 0.5, s * 0.5, 0) }
  const hole = kit.ball(g, '#2f353e', 0.035, 1.06, 0.265, 0.07, 0.012, 0.018); hole.rotation.y = 0.5
  const tail = kit.live(g, -0.98, 0.1, 0); fluke(kit, tail, 0.85, skin)
  return Object.assign(g, { tail })
}
/** The tail of a whale, lies flat and points along -x, `wide` from tip to tip. */
export function fluke(kit: Kit, p: T.Object3D, wide: number, skin: Paint = '#5b6470') {
  const w = wide / 2, m = kit.area(p, skin, [[0.06, 0.04], [-w * 0.3, 0.1 * wide], [-w * 0.72, w * 0.72], [-w * 1.0, w * 1.05], [-w * 0.92, w * 0.5], [-w * 0.78, 0.02], [-w * 0.92, -w * 0.5], [-w * 1.0, -w * 1.05], [-w * 0.72, -w * 0.72], [-w * 0.3, -0.1 * wide], [0.06, -0.04]], { h: wide * 0.07, y: -wide * 0.035 })
  return m
}
/** An orbital rocket, 1.9 tall, white and black, with a flame that can be lit. */
export function bigRocket(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), turn = kit.live(g, 0, 0.95, 0), b = kit.group(turn, 0, -0.95, 0)
  kit.disk(b, '#f5f3ee', 0.13, 1.42, 0, 0.12, 0, 0.13, 18); kit.disk(b, '#23262e', 0.132, 0.24, 0, 0.12, 0, 0.132, 18); kit.disk(b, '#23262e', 0.132, 0.05, 0, 1.06, 0, 0.132, 18); kit.lathe(b, '#f5f3ee', [[0.13, 0], [0.145, 0.05], [0.145, 0.24], [0.1, 0.38], [0.04, 0.47], [0, 0.49]], 0, 1.52, 0, 18)
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.disk(b, '#4b4f58', 0.045, 0.12, Math.cos(a) * 0.075, 0, Math.sin(a) * 0.075, 0.026, 8) } kit.box(b, '#e4573d', 0.05, 0.42, 0.01, 0, 0.6, 0.13)
  const flame = kit.live(turn, 0, -0.93, 0); for (const [c, r, h] of [['#ffb43c', 0.15, 0.95], ['#fff3c0', 0.085, 0.55]] as const) kit.cone(flame, kit.lit(c), r, h, 0, 0, 0, 12).rotation.x = Math.PI
  flame.visible = false
  return { g, turn, flame }
}
/** A thin research rocket, 1.1 tall. */
export function thinRocket(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), b = kit.live(g)
  kit.disk(b, '#e4573d', 0.055, 0.34, 0, 0.05, 0, 0.055, 12); kit.disk(b, '#f5f3ee', 0.045, 0.45, 0, 0.39, 0, 0.045, 12); kit.cone(b, '#e4573d', 0.045, 0.22, 0, 0.84, 0, 12)
  for (let i = 0; i < 4; i++) { const f = kit.group(b); f.rotation.y = (i / 4) * TAU; kit.cut(f, '#33394a', [[0.04, 0.02], [0.15, 0], [0.15, 0.1], [0.04, 0.24]], 0.012) }
  const flame = kit.live(b, 0, 0.05, 0); kit.cone(flame, kit.lit('#ffb43c'), 0.055, 0.42, 0, 0, 0, 10).rotation.x = Math.PI; flame.visible = false
  return { g, body: b, flame }
}
/** A ship of the coastal express, 1.9 long, points along +x. */
export function coastalShip(kit: Kit, p: T.Object3D, s = 1) {
  const g = kit.live(p), b = kit.group(g); b.scale.setScalar(s)
  kit.area(b, '#1f222b', [[-0.92, -0.17], [-0.99, 0], [-0.92, 0.17], [0.45, 0.19], [0.8, 0.1], [0.99, 0], [0.8, -0.1], [0.45, -0.19]], { h: 0.25, soft: false }); kit.box(b, '#c8372d', 1.62, 0.035, 0.35, -0.1, 0.21, 0)
  kit.box(b, '#fbf9f2', 1.3, 0.13, 0.32, -0.12, 0.25, 0); kit.box(b, kit.window, 1.18, 0.045, 0.33, -0.12, 0.295, 0); kit.box(b, '#fbf9f2', 0.95, 0.12, 0.28, -0.08, 0.38, 0); kit.box(b, kit.window, 0.85, 0.04, 0.29, -0.08, 0.42, 0); kit.box(b, '#fbf9f2', 0.3, 0.1, 0.27, 0.24, 0.5, 0); kit.box(b, kit.window, 0.305, 0.04, 0.275, 0.24, 0.535, 0)
  kit.disk(b, '#1f222b', 0.075, 0.2, -0.14, 0.5, 0); kit.disk(b, '#c8372d', 0.077, 0.07, -0.14, 0.57, 0); for (const [x, h] of [[0.62, 0.5], [-0.6, 0.42]]) kit.rod(b, '#d9b46a', [x, 0.25, 0], [x, 0.25 + h, 0], 0.013); for (const x of [-0.45, -0.32]) for (const q of [-1, 1]) kit.ball(b, '#e9803a', 0.05, x, 0.53, q * 0.12, 0.028, 0.028)
  return g
}
/** The Man from the Sea: tall, narrow, rusty, as if shells had grown on him. 2 tall, faces +z. The gold woman sits on his back. */
export function seaMan(kit: Kit, p: T.Object3D) {
  const rust = ['#8a5a42', '#7a4e3c', '#96674a', '#6d4a3d'], outline: [number, number][] = [[0.2, 0], [0.19, 0.3], [0.21, 0.65], [0.26, 1.0], [0.3, 1.25], [0.27, 1.42], [0.12, 1.52], [0.1, 1.58], [0.155, 1.68], [0.17, 1.8], [0.14, 1.94], [0.05, 2.02], [0, 2.03]]
  const n = outline.length - 1, m = 18, pos: number[] = [], col: number[] = [], c = new T.Color()
  const at = (i: number, j: number): P3 => { const a = (j / m) * TAU, k = 1 + 0.09 * (dice(i, j % m) - 0.5) * (i > 0 && i < 11 ? 1 : 0); return [Math.cos(a) * outline[i][0] * k * (i > 2 && i < 6 ? 1.12 : 1), outline[i][1], Math.sin(a) * outline[i][0] * k * 0.78] }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { c.set(rust[Math.floor(dice(i * 3, j) * 4)]); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { pos.push(...at(i + a, j + b)); col.push(c.r, c.g, c.b) } }
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
  kit.box(p, rust[3], 0.012, 0.3, 0.03, 0, 0.1, 0.155); kit.cone(p, rust[2], 0.03, 0.11, 0, 1.7, 0.115, 5); for (const s of [-1, 1]) { kit.ball(p, '#2b211f', 0.022, s * 0.055, 1.8, 0.115); kit.tube(p, rust[1], [[s * 0.28, 1.3, 0], [s * 0.33, 1.05, 0.08], [s * 0.2, 0.95, 0.27], [s * 0.07, 1.0, 0.36]], 0.055) } kit.rod(p, '#2b211f', [-0.045, 1.655, 0.112], [0.045, 1.655, 0.112], 0.01)
  const gem = kit.live(p, 0, 1.12, 0.39), stone = new T.MeshStandardMaterial({ color: '#d5f4ff', roughness: 0.05, metalness: 0.1, emissive: '#7fd4f0', emissiveIntensity: 0.35, flatShading: true }); kit.mesh(gem, new T.OctahedronGeometry(0.12).scale(0.8, 1.35, 0.8), stone)
  const gold = kit.live(p, 0, 0.98, -0.235), g = new T.MeshStandardMaterial({ color: '#f5c93c', emissive: '#c98a10', emissiveIntensity: 0.55, roughness: 0.35 }); kit.ball(gold, g, 0.055, 0, 0.29, 0); kit.lathe(gold, g, [[0, 0], [0.065, 0.02], [0.05, 0.12], [0.06, 0.2], [0, 0.24]], 0, 0, 0, 10); const arm = kit.live(gold, 0.05, 0.19, 0); kit.rod(arm, g, [0, 0, 0], [0.03, 0.15, -0.02], 0.016); kit.rod(gold, g, [-0.05, 0.19, 0], [-0.1, 0.06, -0.02], 0.016); for (const s of [-1, 1]) kit.rod(gold, g, [s * 0.03, 0.03, 0], [s * 0.04, -0.13, -0.05], 0.019)
  return { gem, gold, arm }
}
/** An ichthyosaur as bones, about 1.5 long, points along +x. `skin(k)` puts it in its living shape. */
export function seaDragon(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), bones = kit.live(g), live = kit.live(g), b = '#f3ead2', hide = new T.MeshStandardMaterial({ color: '#3f8fb0', roughness: 0.6, transparent: true, opacity: 0.55, depthWrite: false })
  const spine: P3[] = [[0.42, 0.02, 0], [0.15, 0.07, 0], [-0.2, 0.05, 0], [-0.55, 0, 0], [-0.72, -0.1, 0]]; kit.tube(bones, b, spine, 0.022)
  for (let i = 0; i < 11; i++) { const x = 0.34 - i * 0.065, r = 0.14 * Math.sin(((i + 1.5) / 13) * Math.PI) + 0.03; for (const s of [-1, 1]) kit.tube(bones, b, [[x, 0.06, 0], [x - 0.02, 0.03, s * r], [x - 0.03, -0.12, s * r * 0.8]], 0.011) }
  kit.ball(bones, b, 0.12, 0.5, 0.03, 0, 0.09, 0.085); for (const s of [-0.02, -0.055]) kit.cone(bones, b, 0.04, 0.4, 0.55, s + 0.02, 0, 7).rotation.z = -Math.PI / 2; for (let i = 0; i < 7; i++) kit.cone(bones, '#ffffff', 0.009, 0.035, 0.62 + i * 0.04, -0.035, 0.02, 4)
  for (const s of [-1, 1]) { const eye = kit.group(bones, 0.52, 0.045, s * 0.075); kit.ring(eye, b, 0.05, 0.014); kit.ball(eye, '#241d2b', 0.035, 0, 0, 0, 0.035, 0.02); for (let i = 0; i < 5; i++) kit.ball(bones, b, 0.021, 0.25 - i * 0.035, -0.14 - i * 0.025, s * (0.12 + i * 0.03), 0.013) }
  for (const s of [-1, 1]) kit.rod(bones, b, [-0.7, -0.09, 0], [-0.88, s > 0 ? 0.13 : -0.24, 0], 0.016)
  const flesh = kit.mesh(live, new T.SphereGeometry(1, 18, 12).scale(0.62, 0.21, 0.19), hide, -0.02, 0, 0); flesh.renderOrder = 2; kit.cone(live, hide, 0.075, 0.5, 0.5, 0.01, 0, 9).rotation.z = -Math.PI / 2; kit.cut(live, hide, [[-0.05, 0.17], [-0.22, 0.38], [-0.3, 0.16]], 0.03); kit.cut(live, hide, [[-0.55, 0.03], [-0.95, 0.27], [-0.82, -0.04], [-0.95, -0.34], [-0.55, -0.08]], 0.04)
  return { g, bones, live }
}
/** A puffin, 0.27 tall, faces +x. `flap(1.35)` folds the wings along the body. */
export function puffin(kit: Kit, p: T.Object3D, size = 1) {
  const g = kit.live(p); g.scale.setScalar(size)
  kit.ball(g, '#22242e', 0.07, 0, 0.1, 0, 0.095, 0.065); kit.ball(g, '#ffffff', 0.055, 0.03, 0.09, 0, 0.08, 0.052); kit.ball(g, '#22242e', 0.05, 0.01, 0.21, 0); kit.ball(g, '#f4f4f0', 0.04, 0.026, 0.21, 0, 0.037, 0.045); kit.cone(g, '#ff7a2e', 0.03, 0.08, 0.05, 0.205, 0, 7).rotation.z = -Math.PI / 2
  const wings = [-1, 1].map((s) => { const w = kit.live(g, 0, 0.15, s * 0.05); kit.ball(w, '#22242e', 0.04, 0, 0, s * 0.07, 0.012, 0.075); return w })
  return Object.assign(g, { flap(k: number) { wings.forEach((w, i) => (w.rotation.x = (i ? 1 : -1) * k)) } })
}
/** A sheep, faces +x. */
export function sheep(kit: Kit, p: T.Object3D, x: number, y: number, z: number, turn: number, size = 0.8) {
  const s = kit.group(p, x, y, z), head = kit.live(s, 0.17, 0.24, 0); s.rotation.y = turn; s.scale.setScalar(size)
  kit.ball(s, '#f4f1ea', 0.15, 0, 0.2, 0, 0.12, 0.11); kit.ball(head, '#3a3230', 0.055, 0.04, 0, 0, 0.055, 0.045); for (const u of [-0.08, 0.08]) for (const w of [-1, 1]) kit.rod(s, '#3a3230', [u, 0.12, w * 0.05], [u, 0, w * 0.05], 0.014)
  return head
}
/** A wharf house on legs, with its gable to the harbour. */
export function wharf(kit: Kit, p: T.Object3D, color: Paint, { w = 0.42, d = 0.5, h = 0.42, roof = '#5f6b78', broken = false } = {}) {
  for (const x of [-1, 1]) for (const z of [-0.8, 0, 0.8]) kit.rod(p, '#6b5a4a', [x * w * 0.42, -0.12, z * d * 0.5], [x * w * 0.42, 0.16, z * d * 0.5], 0.018)
  kit.box(p, '#8a7a66', w + 0.08, 0.03, d + 0.22, 0, 0.15, 0.06)
  const a = w / 2, up = w * 0.42
  kit.cut(p, color, broken ? [[-a, 0], [a, 0], [a, h * 0.78], [a * 0.35, h * 0.92], [0.02, h + up * 0.6], [-a, h]] : [[-a, 0], [a, 0], [a, h], [0, h + up], [-a, h]], d, 0, 0.18, 0)
  for (const s of broken ? [-1] : [-1, 1]) { const r = kit.box(p, roof, Math.hypot(a, up) + 0.06, 0.03, d + 0.08, s * (a / 2 + 0.01), 0.18 + h + up / 2, 0); r.rotation.z = -s * Math.atan2(up, a) }
  kit.box(p, broken ? '#2c2a2c' : '#fbf7ec', 0.13, 0.2, 0.015, 0, 0.18, d / 2 + 0.005); for (const s of [-1, 1]) kit.box(p, broken ? '#2c2a2c' : kit.window, 0.08, 0.09, 0.015, s * a * 0.55, 0.18 + h * 0.62, d / 2 + 0.005)
  if (broken) for (let i = 0; i < 3; i++) kit.rod(p, '#7a736a', [lerp(-a, a, dice(i, 1)), 0.2 + 0.2 * i, d / 2 + 0.02], [lerp(-a, a, dice(i, 2)), 0.25 + 0.1 * i, d / 2 + 0.02], 0.014)
}
