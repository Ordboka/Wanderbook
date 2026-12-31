// What stands on Senja. Everything is made at the size of a doll of 0.5 and scaled down by the scene.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { TAU, dice, lerp } from '@/engine/ease'
import { limb } from '../../more-romsdal/parts'

/** Segla: from the village a long slope, towards the fjord a wall. `slope(k)` is the way up, from 0 at the foot to 1 at the top. */
export function sail(kit: Kit, p: T.Object3D) {
  const N = 11, top = 2.55, W = 2.1, pos: number[] = [], col: number[] = [], c = new T.Color()
  // Across the mountain, from the front foot over the ridge to the back foot: how far to the side, and how much of the height.
  const over = [[1.2, 0], [0.86, 0.2], [0.6, 0.48], [0.3, 0.78], [0, 1], [-0.3, 0.78], [-0.6, 0.48], [-0.86, 0.2], [-1.2, 0]]
  const rise = (k: number) => top * (0.2 * k + 0.8 * k ** 1.75), deep = (k: number) => lerp(0.7, 0.62, k)
  const v = (i: number, j: number): number[] => {
    const k = i / N, foot = j % 8 === 0, r = foot || j === 4 || i === N ? 0 : 0.13 * (dice(i, j) - 0.5)
    return [-W * (1 - k) + r * 0.6, foot ? -0.35 : rise(k) * over[j][1] + r, over[j][0] * deep(k) + r]
  }
  const tri = (a: number[], b: number[], d: number[], color: string, seed: number) => { c.set(color).multiplyScalar(0.9 + 0.2 * dice(seed, a[1])); for (const q of [a, b, d, a, d, b]) { pos.push(...q); col.push(c.r, c.g, c.b) } }
  for (let i = 0; i < N; i++) for (let j = 0; j < 8; j++) {
    const k = i / N, side = Math.abs(j - 3.5), grass = side < 1 ? 0.9 : side < 2 ? 0.62 : side < 3 ? 0.4 : 0.3, tone = k < grass * 0.45 ? '#7fae5a' : k < grass * 0.75 ? '#8aa460' : k < grass ? '#8f9474' : (i + j) % 3 ? '#727a82' : '#828a91'
    tri(v(i, j), v(i + 1, j), v(i, j + 1), tone, i); tri(v(i + 1, j), v(i + 1, j + 1), v(i, j + 1), tone, i + 40)
  }
  // The wall, sewn to the edge of the slope. It bulges at the foot and is sheer at the top, which is what makes people so quiet up there.
  const M = 4, wall = (r: number, q: number): number[] => { const a = v(N, r), b = v(N, 8 - r), h = over[r][1], k = q / M; return [q % M ? (0.34 * (1 - h) ** 2 + (r && r < 4 ? 0.12 * (dice(r, q) - 0.4) : 0)) * Math.sin(k * Math.PI) : a[0], a[1], lerp(a[2], b[2], k)] }
  for (let r = 0; r < 4; r++) for (let q = 0; q < M; q++) { const tone = ['#59616b', '#6b737c', '#7c848b', '#646c76'][(r + q * 3) % 4]; tri(wall(r, q), wall(r, q + 1), wall(r + 1, q), tone, r * 9 + q); if (r < 3) tri(wall(r, q + 1), wall(r + 1, q + 1), wall(r + 1, q), tone, r * 9 + q + 50) }
  kit.mesh(p, kit.colored(pos, col), '#ffffff')
  return { top, slope: (k: number): [number, number, number] => [-W * (1 - k), rise(k) + 0.01, 0] }
}

/** One devil's tooth, with its root in the sea. */
export function tooth(r: number, h: number, seed: number) {
  const n = 7, pos: number[] = [], col: number[] = [], c = new T.Color(), at = [[1.12, -0.3], [0.8, 0.3], [0.42, 0.68], [0.17, 0.88], [0, 1]]
  const q = (i: number, j: number) => { const a = ((j % n) / n) * TAU + seed, k = i && i < 4 ? 0.75 + 0.5 * dice(i + seed, j % n) : 1; return [Math.cos(a) * at[i][0] * r * k * 0.8 + 0.12 * at[i][1] * h * 0.4, at[i][1] * h, Math.sin(a) * at[i][0] * r * k * 1.1] }
  for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) for (const t of [[q(i, j), q(i + 1, j), q(i, j + 1)], [q(i, j + 1), q(i + 1, j), q(i + 1, j + 1)]]) { c.set(['#666e70', '#6d757e', '#7f878f', '#8d959c'][i]).multiplyScalar(0.84 + 0.3 * dice(j + i * 3, seed)); for (const v of t) { pos.push(...v); col.push(c.r, c.g, c.b) } }
  return [pos, col] as const
}

/** The Senja troll, sitting: 1.5 tall, big nose, no hurry. */
export function troll(kit: Kit, p: T.Object3D, { wife = false, skin = '#b98d68', hair = '#7a5a3a' } = {}) {
  const g = kit.live(p), coat = wife ? '#a8483c' : '#5f7a4a'
  kit.ball(g, coat, 0.42, 0, 0.5, 0, 0.42, 0.36); for (const s of [-1, 1]) { kit.ball(g, wife ? coat : '#6b4d3a', 0.17, s * 0.2, 0.2, 0.32, 0.15, 0.3); kit.ball(g, skin, 0.14, s * 0.22, 0.09, 0.6, 0.09, 0.18); for (let i = 0; i < 4; i++) kit.ball(g, skin, 0.04, s * 0.22 - 0.09 + i * 0.06, 0.09, 0.78) }
  const head = kit.live(g, 0, 0.95, 0.06); kit.ball(head, skin, 0.3, 0, 0.16, 0, 0.29, 0.27); kit.ball(head, skin, 0.1, 0, 0.12, 0.31, 0.095, 0.17); kit.ball(head, '#5a3a30', 0.13, 0, -0.01, 0.235, 0.022, 0.04)
  for (const s of [-1, 1]) { kit.ball(head, '#ffffff', 0.055, s * 0.11, 0.24, 0.23); kit.ball(head, '#241d2b', 0.026, s * 0.105, 0.235, 0.28); kit.ball(head, skin, 0.05, s * 0.33, 0.16, 0, 0.12, 0.08); kit.ball(head, hair, 0.07, s * 0.11, 0.32, 0.23, 0.018, 0.02) }
  for (let i = 0; i < 16; i++) { const a = Math.PI * (0.95 + (i / 15) * 1.1), l = 0.3 + 0.16 * dice(i, 5); kit.cone(head, hair, 0.075, l, Math.cos(a) * 0.2, 0.3, Math.sin(a) * 0.17, 5).rotation.set(Math.sin(a) * 1.0, 0, -Math.cos(a) * 1.0) }
  if (wife) { for (const s of [-1, 1]) { kit.tube(head, hair, [[s * 0.28, 0.25, 0], [s * 0.38, 0, 0.12], [s * 0.34, -0.28, 0.24]], 0.06); kit.ball(head, '#e9b23b', 0.06, s * 0.34, -0.3, 0.24) } } else { for (let i = 0; i < 7; i++) kit.cone(head, hair, 0.06, 0.24, (i - 3) * 0.075, -0.02, 0.19 - Math.abs(i - 3) * 0.02, 5).rotation.x = Math.PI - 0.15 }
  const arms = [-1, 1].map((s) => { const a = kit.live(g, s * 0.36, 0.72, 0.02); kit.rod(a, coat, [0, 0, 0], [s * 0.12, -0.32, 0.12], 0.1); kit.ball(a, skin, 0.11, s * 0.13, -0.4, 0.18); return a })
  return { g, head, arms }
}

/** A small house with thin eaves, level on a foundation of stone. */
export function hut(kit: Kit, p: T.Object3D, color: string, x: number, z: number, y: number, turn: number, s = 1) {
  const g = kit.house(p, color, x, z, { w: 0.84, d: 1.03, h: 0.77, y, turn, chimney: dice(x, z) > 0.4, roof: ['#5a4a4a', '#6a5550', '#4f5966', '#8a4c3a'][Math.floor(dice(z, x) * 4)] })
  kit.box(g, '#8f8c86', 0.88, 0.8, 1.07, 0, -0.8, 0); g.scale.setScalar(0.31 * s); return g
}

/** A halibut, 1 long, flat, with both eyes on top. Swims along +x. */
export function halibut(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), tail = kit.live(g, -0.36, 0, 0), edge: [number, number][] = [[0.5, 0], [0.42, 0.1], [0.12, 0.27], [-0.1, 0.24], [-0.34, 0.05], [-0.34, -0.05], [-0.1, -0.24], [0.12, -0.27], [0.42, -0.1]]
  kit.area(g, '#55614c', edge, { y: 0, h: 0.06, soft: true }); kit.area(g, '#6d7a5e', edge.map(([a, b]) => [a * 0.82 + 0.02, b * 0.7]), { y: 0.05, h: 0.03 }); kit.area(g, '#f1ede2', edge.map(([a, b]) => [a * 0.96, b * 0.94]), { y: -0.025, h: 0.03 })
  for (let i = 0; i < 9; i++) kit.ball(g, i % 2 ? '#87936f' : '#47523f', 0.025 + 0.02 * dice(i, 2), -0.22 + 0.055 * i, 0.08, 0.13 * (dice(i, 4) * 2 - 1), 0.006)
  for (const s of [-1, 1]) { kit.ball(g, '#f7f2dd', 0.045, 0.31, 0.1, s * 0.055 - 0.02); kit.ball(g, '#1c1a20', 0.024, 0.335, 0.13, s * 0.055 - 0.02) }
  kit.ball(g, '#a07a6c', 0.05, 0.47, 0.045, 0, 0.016, 0.05); kit.area(tail, '#55614c', [[0.05, 0.03], [-0.16, 0.14], [-0.12, 0], [-0.16, -0.14], [0.05, -0.03]], { y: 0.01, h: 0.03, soft: false })
  return { g, tail }
}

/** A crow, 0.35 tall. Faces +x. */
export function crow(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), INK = '#23232c'
  const b = kit.ball(g, INK, 0.14, 0, 0.18, 0, 0.09, 0.08); b.rotation.z = 0.5; kit.ball(g, INK, 0.07, 0.12, 0.31, 0); kit.cone(g, '#3a3a44', 0.025, 0.11, 0.17, 0.31, 0, 5).rotation.z = -Math.PI / 2; const tail = kit.box(g, INK, 0.16, 0.02, 0.07, -0.16, 0.09, 0); tail.rotation.z = 0.5
  for (const s of [-1, 1]) { kit.ball(g, '#f4f1ea', 0.014, 0.16, 0.335, s * 0.05); kit.rod(g, '#3a3a44', [0, 0, s * 0.035], [0.01, 0.12, s * 0.035], 0.01) }
  const wings = [-1, 1].map((s) => { const w = kit.live(g, 0.02, 0.23, s * 0.07); kit.ball(w, '#2e2e3a', 0.12, -0.05, -0.05, s * 0.01, 0.06, 0.018); return w })
  return { g, wings }
}

/** The Crow Castle: a long old fish factory on poles. Its front looks along +z. */
export function castle(kit: Kit, p: T.Object3D) {
  for (let i = 0; i < 7; i++) for (const z of [-0.2, 0.25, 0.5]) kit.rod(p, '#7a6a58', [-0.66 + i * 0.22, -0.2, z], [-0.66 + i * 0.22, 0.24, z], 0.02)
  kit.box(p, '#a08d76', 1.6, 0.04, 0.95, 0, 0.22, 0.14); kit.box(p, '#e4e0d4', 1.3, 0.42, 0.5, 0, 0.26, -0.06)
  const roof = kit.cut(p, '#6f6a66', [[-0.34, 0], [0.34, 0], [0, 0.27]], 1.4, 0, 0.67, -0.06); roof.rotation.y = Math.PI / 2
  kit.box(p, '#e4e0d4', 0.34, 0.26, 0.24, 0.3, 0.72, 0.08); const dormer = kit.cut(p, '#6f6a66', [[-0.21, 0], [0.21, 0], [0, 0.15]], 0.3, 0.3, 0.97, 0.08); dormer.name = 'dormer'
  for (let i = 0; i < 6; i++) kit.box(p, kit.window, 0.1, 0.13, 0.02, -0.52 + i * 0.19 + (i > 2 ? 0.1 : 0), 0.4, 0.2); kit.box(p, '#8f4a3a', 0.14, 0.27, 0.02, 0.02, 0.26, 0.2); kit.box(p, kit.window, 0.13, 0.12, 0.02, 0.3, 0.8, 0.205)
}

/** An old pine that has had a lot of wind. */
export function pine(kit: Kit, p: T.Object3D, x: number, z: number, h: number, y = 0) {
  const s = dice(x, z), a = s * TAU, bend = (k: number): [number, number, number] => [x + Math.cos(a + k * 3) * 0.07 * h * Math.sin(k * 5), y + k * h, z + Math.sin(a + k * 3) * 0.07 * h * Math.sin(k * 5)]
  kit.tube(p, '#9a6a48', [bend(-0.05), bend(0.25), bend(0.5), bend(0.75), bend(0.95)], 0.035 * h + 0.008)
  for (let i = 0; i < 5; i++) { const k = 0.5 + i * 0.12, b = a + i * 2.3, r = (0.24 - 0.025 * i) * h, [u, v, w] = bend(k); kit.ball(p, i % 2 ? '#3f6a48' : '#4f7a4e', r, u + Math.cos(b) * r * 0.75, v, w + Math.sin(b) * r * 0.75, r * 0.42) ; kit.rod(p, '#9a6a48', [u, v - 0.06 * h, w], [u + Math.cos(b) * r * 0.7, v, w + Math.sin(b) * r * 0.7], 0.012 * h + 0.004) }
}

/** An elk with antlers like shovels. Its parts come from `beast`. */
export function antlers(kit: Kit, head: T.Object3D) { for (const s of [-1, 1]) { kit.rod(head, '#c9b48a', [0.19, 0.31, s * 0.03], [0.12, 0.41, s * 0.14], 0.018); kit.ball(head, '#c9b48a', 0.13, 0.1, 0.42, s * 0.2, 0.028, 0.09); for (let i = 0; i < 4; i++) kit.cone(head, '#c9b48a', 0.02, 0.09, 0.02 + i * 0.055, 0.43, s * (0.27 - Math.abs(i - 1.5) * 0.02), 5) } kit.ball(head, '#4a352a', 0.055, 0.33, 0.24, 0, 0.06, 0.055); kit.ball(head, '#4a352a', 0.03, 0.2, 0.08, 0, 0.08, 0.025) }

/** Two arms that swing apart, for people who are amazed. */
export const pair = (kit: Kit, d: T.Object3D, coat: string) => [-1, 1].map((s) => limb(kit, d, coat, s))
