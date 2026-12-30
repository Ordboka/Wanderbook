// What stands in Lithuania: painted wooden houses, brick castles, baroque towers, iron suns on top of crosses, and the flag.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { railcar } from '@/locations/norway/vehicles'

type P = T.Object3D
export const GOLD = '#fdb913', GREEN = '#006a44', RED = '#c1272d', BRICK = '#b5533a', DARK = '#8f3f2e', TILE = '#b8553a', SAND = '#efe0b4'
export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

/** Three stripes, from the top of a pole and along +x. */
export function flag(kit: Kit, p: P, x: number, y: number, z: number, h = 1, stripes = [GOLD, GREEN, RED], parts = [1, 1, 1]) {
  const g = kit.group(p, x, y, z), w = 0.52, all = 0.32, sum = parts.reduce((a, b) => a + b); let top = h - 0.02
  kit.rod(g, '#f2efe8', [0, 0, 0], [0, h, 0], 0.014); kit.ball(g, '#e2b04a', 0.025, 0, h + 0.01, 0)
  stripes.forEach((c, i) => { const t = (all * parts[i]) / sum; top -= t; kit.box(g, c, w, t, 0.014, w / 2 + 0.012, top, 0) })
  return g
}

const WALLS = ['#e2b24a', '#6f8f5c', '#a8623e', '#d9c08a', '#7a5a44', '#c9974a', '#5f86a0']
/** A farmhouse of boards, painted in ochre, green or brown, with white frames and a lighter gable. */
export function farm(kit: Kit, p: P, x: number, z: number, { y = 0, turn = 0, i = 0, w = 0.24, d = 0.36, h = 0.18, wall = WALLS[i % 7] }: { y?: number; turn?: number; i?: number; w?: number; d?: number; h?: number; wall?: string } = {}) {
  const g = kit.house(p, wall, x, z, { w, d, h, y, turn, roof: ['#7d7f86', '#94503f', '#6a5a52', '#a5583f'][(i >> 1) % 4], trim: '#fbf7ec', pitch: 0.52, chimney: i % 3 === 0 })
  if (i % 2) for (const s of [-1, 1]) kit.cut(g, '#f3e6c4', [[-w * 0.44, h + 0.004], [w * 0.44, h + 0.004], [0, h + w * 0.48]], 0.006, 0, 0, s * (d / 2 + 0.003))
  return g
}
/** The fishermen's houses at Nida: brown-red boards, blue frames, and thatch or tiles with two crossed boards on the gable. */
export function fisher(kit: Kit, p: P, x: number, z: number, { y = 0, turn = 0, i = 0, w = 0.2, d = 0.3, h = 0.13 } = {}) {
  const g = kit.house(p, i % 3 === 2 ? '#3f78ab' : '#94402f', x, z, { w, d, h, y, turn, roof: i % 2 ? '#a8925f' : '#b0583e', trim: i % 3 === 2 ? '#ffffff' : '#7fb8dc', pitch: 0.62, chimney: false }), top = h + w * 0.62 + 0.05
  for (const s of [-1, 1]) kit.rod(g, '#f4efe3', [s * 0.03, top - 0.035, d / 2 + 0.06], [-s * 0.03, top + 0.045, d / 2 + 0.06], 0.007)
  return g
}
/** A baroque church, as in Vilnius: two towers in steps, pastel plaster. Faces +z. About 0.8 tall. */
export function baroque(kit: Kit, p: P, wall = '#f6efe0', roof = TILE) {
  const g = kit.group(p); kit.box(g, wall, 0.3, 0.3, 0.42, 0, 0, -0.05); kit.cut(g, roof, [[-0.18, 0], [0.18, 0], [0, 0.15]], 0.44, 0, 0.3, -0.05)
  kit.box(g, wall, 0.2, 0.42, 0.04, 0, 0, 0.17); kit.cut(g, wall, [[-0.1, 0], [0.1, 0], [0.05, 0.07], [0, 0.11], [-0.05, 0.07]], 0.04, 0, 0.42, 0.17); kit.box(g, '#6b4a35', 0.07, 0.12, 0.01, 0, 0, 0.195); kit.box(g, kit.window, 0.05, 0.09, 0.01, 0, 0.24, 0.195)
  for (const s of [-1, 1]) { const x = s * 0.14; kit.box(g, wall, 0.12, 0.42, 0.12, x, 0, 0.14); kit.box(g, '#d9c9a4', 0.135, 0.02, 0.135, x, 0.42, 0.14); kit.box(g, wall, 0.1, 0.15, 0.1, x, 0.44, 0.14); kit.box(g, '#4b443c', 0.035, 0.08, 0.104, x, 0.47, 0.14); kit.box(g, '#d9c9a4', 0.115, 0.015, 0.115, x, 0.59, 0.14); kit.lathe(g, '#4f7f6c', [[0.055, 0], [0.058, 0.03], [0.02, 0.07], [0.028, 0.1], [0.004, 0.16]], x, 0.6, 0.14, 10) }
  return g
}
/** A round tower of brick with a cone on it. */
export const round = (kit: Kit, p: P, r: number, h: number, x: number, z: number, cap = 0.2) => { const g = kit.group(p, x, 0, z); kit.disk(g, '#8d8378', r * 1.06, h * 0.22, 0, 0, 0, r * 1.03, 14); kit.disk(g, BRICK, r, h, 0, 0, 0, r, 14); kit.disk(g, DARK, r * 1.07, 0.03, 0, h - 0.03, 0, r * 1.07, 14); kit.cone(g, TILE, r * 1.22, cap, 0, h, 0, 14); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.box(g, '#3b2f2b', 0.022, 0.05, 0.022, Math.sin(a) * r, h * 0.62, Math.cos(a) * r).rotation.y = a } return g }

/** A cross as people carve and forge them here: with a little roof, or with rays like a sun. `kind` picks one. `h` is its height. */
export function cross(kit: Kit, p: P, h: number, kind: number) {
  const g = kit.group(p), wood = ['#7a5236', '#8f6a48', '#5e4634', '#a48a68', '#c9c4b8'][kind % 5], r = h * 0.035, iron = kind % 4 === 3
  kit.box(g, wood, r * 2, h, r * 1.6, 0, 0, 0); kit.box(g, wood, h * 0.5, r * 2, r * 1.6, 0, h * 0.66, 0)
  if (kind % 4 === 1) { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + TAU / 16; kit.rod(g, iron ? '#3a3a42' : '#d8b45a', [Math.cos(a) * h * 0.05, h * 0.68 + Math.sin(a) * h * 0.05, 0], [Math.cos(a) * h * 0.17, h * 0.68 + Math.sin(a) * h * 0.17, 0], h * 0.01) } }
  if (kind % 4 === 2) for (const s of [-1, 1]) kit.rod(g, '#5b4636', [0, h * 1.06, 0], [s * h * 0.27, h * 0.8, 0], h * 0.022)
  if (iron) { kit.ring(g, '#3a3a42', h * 0.12, h * 0.014, 0, h * 0.68, 0); kit.tube(g, '#3a3a42', [[-h * 0.09, h * 1.05, 0], [0, h * 1.0, 0], [h * 0.09, h * 1.05, 0]], h * 0.012) }
  return g
}

/** A pine with a bare red trunk, as in the south and on the sand. */
export function pine(kit: Kit, p: P, x: number, y: number, z: number, h: number, i: number) {
  const g = kit.group(p, x, y, z), c = ['#3f7047', '#4a7d4e', '#356640'][i % 3]; g.scale.setScalar(h); g.rotation.y = i
  kit.disk(g, '#b5764c', 0.04, 0.6, 0, 0, 0, 0.028, 5); kit.ball(g, c, 0.24, 0, 0.72, 0, 0.13, 0.22); kit.ball(g, c, 0.17, 0.05, 0.86, 0.02, 0.1); kit.ball(g, c, 0.12, -0.13, 0.6, 0.06, 0.07)
  return g
}
export function birch(kit: Kit, p: P, x: number, y: number, z: number, h: number, i: number) {
  const g = kit.group(p, x, y, z), c = ['#a9cf58', '#97c24d', '#b8d86a'][i % 3]; g.scale.setScalar(h); g.rotation.y = i
  kit.disk(g, '#f4f1e8', 0.035, 0.5, 0, 0, 0, 0.022, 5); kit.ball(g, c, 0.18, 0, 0.68, 0, 0.3); kit.ball(g, c, 0.13, 0.1, 0.52, 0.04, 0.18)
  return g
}
/** Points along +x: the flat boat of the lagoon, with a square sail and the wooden vane of its village at the top of the mast. */
export function kurenas(kit: Kit, p: P, size = 1) {
  const g = kit.live(p), b = kit.group(g); b.scale.setScalar(size)
  kit.cut(b, '#4b3a2e', [[-0.3, 0.02], [-0.33, 0.12], [-0.24, 0.09], [0.24, 0.09], [0.36, 0.17], [0.28, 0.0], [-0.26, -0.02]], 0.15); kit.box(b, '#a88458', 0.44, 0.01, 0.12, 0, 0.088, 0)
  kit.rod(b, '#6b4a35', [0.05, 0.05, 0], [0.05, 0.78, 0], 0.012); kit.cut(b, '#efe6d0', [[-0.24, 0.2], [0.24, 0.2], [0.2, 0.62], [-0.18, 0.56]], 0.01, 0.03, 0, 0.02); kit.rod(b, '#6b4a35', [-0.17, 0.55, 0.015], [0.24, 0.64, 0.015], 0.008)
  const v = vane(kit, b, 0.5); v.position.set(0.05, 0.75, 0)
  return Object.assign(g, { vane: v })
}
/** Black and white: a boat from the villages on the spit. With a house, a tree and a pennant sawn out of a board. */
export function vane(kit: Kit, p: P, size = 1) {
  const g = kit.live(p), b = kit.group(g); b.scale.setScalar(size); kit.rod(b, '#5b4636', [0, 0, 0], [0, 0.34, 0], 0.012)
  kit.box(b, '#1d1c22', 0.24, 0.065, 0.014, -0.13, 0.175, 0); kit.box(b, '#ffffff', 0.24, 0.065, 0.014, -0.13, 0.11, 0); kit.box(b, '#8a5a3a', 0.28, 0.016, 0.018, -0.14, 0.24, 0); kit.box(b, '#8a5a3a', 0.28, 0.016, 0.018, -0.14, 0.095, 0)
  kit.box(b, '#c8402f', 0.06, 0.05, 0.014, -0.08, 0.256, 0); kit.cut(b, '#e8ddc4', [[-0.045, 0], [0.045, 0], [0, 0.045]], 0.014, -0.08, 0.306, 0); kit.cut(b, '#3f7f5a', [[-0.03, 0], [0.03, 0], [0, 0.08]], 0.014, -0.19, 0.256, 0); kit.cut(b, '#c8402f', [[0, 0], [0, 0.09], [-0.17, 0.045]], 0.008, -0.27, 0.12, 0)
  return g
}

/** LTG Link's electric trains, new in October 2026: a pale front, red, and dark along the windows. Seen at https://www.railwaygazette.com/business/2024/11/05/ltg-link-unveils-appearance-of-flirt-multiple-units/ */
const LTG = { body: '#dc3a2c', roof: '#b9bdc2', nose: '#d5d8da', skirt: '#2b3036', doors: '#dc3a2c', rake: 0.65 }
export const train = (kit: Kit, root: P, n: number, { len = 0.44, h = 0.17, w = 0.16 } = {}) => Array.from({ length: n }, (_, i) => railcar(kit, kit.live(root), LTG, { len, h, w, nose: n === 1 ? 2 : i ? (i === n - 1 ? -1 : 0) : 1 }))

/** A hot-air balloon, 1 tall. */
export function balloon(kit: Kit, p: P, colors: string[], size = 1) {
  const g = kit.live(p), b = kit.group(g); b.scale.setScalar(size)
  const n = 10; for (let i = 0; i < n; i++) { const s = new T.SphereGeometry(0.34, 3, 14, (i / n) * TAU, TAU / n, 0, Math.PI * 0.86); const q = s.getAttribute('position'); for (let k = 0; k < q.count; k++) { const y = q.getY(k); if (y < 0) { const f = 1 - 0.32 * (y / 0.34) ** 2; q.setXYZ(k, q.getX(k) * f, y * 1.22, q.getZ(k) * f) } } s.computeVertexNormals(); kit.mesh(b, s, colors[i % colors.length], 0, 0.62, 0) }
  for (const u of [-1, 1]) for (const v of [-1, 1]) kit.rod(b, '#5b4636', [u * 0.045, 0.1, v * 0.045], [u * 0.08, 0.26, v * 0.08], 0.004)
  kit.box(b, '#9c6b3f', 0.11, 0.09, 0.11, 0, 0, 0); kit.box(b, '#7a5230', 0.12, 0.015, 0.12, 0, 0.085, 0); const f = kit.live(b, 0, 0.17, 0); kit.cone(f, kit.lit('#ffc04a'), 0.025, 0.09, 0, 0, 0, 7)
  return Object.assign(g, { fire: f })
}

/** A small heap of ground with trees that did not know where to go. */
export const bushes = (kit: Kit, p: P, at: P2[], h = 0.1) => at.forEach(([x, z], i) => { kit.ball(p, ['#6f9a48', '#7fae54', '#5f8c42'][i % 3], h * (0.8 + 0.4 * dice(i, 3)), x, h * 0.7, z, h) })
/** A stage: a round piece of ground a little brighter than the fields. */
export const lawn = (kit: Kit, p: P, r: number, c = '#8fbf5a') => kit.disk(p, c, r, 0.03, 0, -0.015, 0, r * 0.98, 36)
