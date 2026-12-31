import type * as T from 'three'
import type { Kit, Paint } from '@/engine/kit'

type Tones = { wall: Paint; roof: Paint; ridge: Paint; gold?: Paint }

/** Four sloping sides around a box: the skirt roofs that make a stave church. */
export function skirt(kit: Kit, p: T.Object3D, c: Paint, [w, d]: [number, number], [w2, d2]: [number, number], h: number, y: number, z = 0) {
  const v = [[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d], [-w2, h, -d2], [w2, h, -d2], [w2, h, d2], [-w2, h, d2]].map(([a, b, e]) => [a / 2, b, e / 2])
  const pos: number[] = []
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; for (const k of [i, i + 4, j, j, i + 4, j + 4]) pos.push(...v[k]) }
  for (const k of [4, 7, 5, 5, 7, 6, 0, 1, 3, 1, 2, 3]) pos.push(...v[k])
  const g = kit.colored(pos, pos.map(() => 1))
  g.deleteAttribute('color')
  return kit.mesh(p, g, c, 0, y, z)
}

/** A dragon's head that leans out over the end of a roof, towards +z (or -z). */
function dragon(kit: Kit, p: T.Object3D, c: Paint, y: number, z: number, s: number, size = 1) {
  const g = kit.group(p, 0, y, z)
  g.scale.set(size, size, size * s)
  kit.tube(g, c, [[0, -0.04, -0.12], [0, 0.1, 0.04], [0, 0.3, 0.12], [0, 0.4, 0.26], [0, 0.35, 0.36]], 0.045)
  kit.cone(g, c, 0.07, 0.24, 0, 0.36, 0.3, 6).rotation.x = 1.75
  kit.rod(g, c, [0, 0.4, 0.22], [0, 0.55, 0.1], 0.022)
  kit.rod(g, c, [0, 0.27, 0.32], [0, 0.22, 0.46], 0.02)
}
const cross = (kit: Kit, p: T.Object3D, c: Paint, y: number, z: number) => { kit.box(p, c, 0.035, 0.24, 0.035, 0, y, z); kit.box(p, c, 0.15, 0.035, 0.035, 0, y + 0.13, z) }

/** Hopperstad: slim and tall, about 2.9 high and 1.5 wide, with a gallery all round. The west front faces +z. */
export function hopperstad(kit: Kit, p: T.Object3D, { wall, roof, ridge, gold = '#d9a53c' }: Tones) {
  const gable = (w: number, h: number, d: number, y: number, z: number) => {
    kit.cut(p, wall, [[-w / 2, 0], [w / 2, 0], [0, h]], d - 0.06, 0, y, z)
    const len = Math.hypot(w / 2, h) + 0.08, a = Math.atan2(h, w / 2)
    for (const s of [-1, 1]) kit.box(p, roof, len, 0.05, d + 0.08, (s * w) / 4 + s * 0.02, y + h / 2, z).rotation.z = -s * a
    kit.box(p, ridge, 0.045, 0.045, d + 0.12, 0, y + h + 0.02, z)
  }
  // The open gallery: a low wall, posts, and a skirt of a roof.
  kit.box(p, wall, 1.3, 0.17, 1.5); kit.box(p, '#17110f', 1.2, 0.3, 1.4); skirt(kit, p, roof, [1.5, 1.72], [0.92, 1.1], 0.26, 0.3)
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { kit.box(p, ridge, 0.03, 0.32, 0.03, -0.64 + i * 0.256, 0, s * 0.75); kit.box(p, ridge, 0.03, 0.32, 0.03, s * 0.65, 0, -0.74 + i * 0.296) }
  // Aisles, the high nave, and the turret on its ridge.
  kit.box(p, wall, 0.9, 0.36, 1.08, 0, 0.5, 0); skirt(kit, p, roof, [1.08, 1.26], [0.5, 0.74], 0.36, 0.84)
  kit.box(p, wall, 0.5, 0.4, 0.74, 0, 1.12, 0); gable(0.62, 0.62, 0.86, 1.5, 0)
  kit.box(p, wall, 0.22, 0.3, 0.22, 0, 2, 0); skirt(kit, p, roof, [0.36, 0.36], [0.02, 0.02], 0.62, 2.28); kit.rod(p, gold, [0, 2.88, 0], [0, 3.06, 0], 0.012)
  // The chancel with its round end.
  kit.box(p, wall, 0.62, 0.62, 0.62, 0, 0, -0.98); gable(0.72, 0.46, 0.66, 0.62, -0.98); kit.disk(p, wall, 0.25, 0.6, 0, 0, -1.32, 0.25, 10); kit.cone(p, roof, 0.33, 0.42, 0, 0.6, -1.32, 10)
  // The west door, under its own little roof.
  gable(0.46, 0.36, 0.3, 0.34, 0.78); kit.box(p, wall, 0.4, 0.36, 0.2, 0, 0, 0.8); kit.box(p, '#17110f', 0.18, 0.3, 0.03, 0, 0, 0.9)
  for (const s of [-1, 1]) dragon(kit, p, ridge, 2.06, s * 0.42, s, 0.75)
}

/** St Olaf's in Balestrand: a small English church dressed up as a Norwegian one. 1.5 tall, front faces +z. */
export function english(kit: Kit, p: T.Object3D) {
  const wall = '#6e4630', roof = '#4b3a34', ridge = '#c9a56a'
  const gable = (w: number, h: number, up: number, d: number, z: number, y = 0) => {
    kit.cut(p, wall, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + up], [-w / 2, h]], d, 0, y, z)
    const len = Math.hypot(w / 2, up) + 0.1, a = Math.atan2(up, w / 2)
    for (const s of [-1, 1]) kit.box(p, roof, len, 0.045, d + 0.1, (s * w) / 4 + s * 0.025, y + h + up / 2 - 0.02, z).rotation.z = -s * a
  }
  kit.box(p, '#9a9a92', 0.78, 0.06, 1.2)
  gable(0.68, 0.36, 0.52, 0.8, -0.05); gable(0.46, 0.34, 0.36, 0.3, -0.52); gable(0.34, 0.26, 0.26, 0.22, 0.45)
  kit.box(p, wall, 0.2, 0.34, 0.2, 0, 0.84, 0.1); skirt(kit, p, roof, [0.32, 0.32], [0.02, 0.02], 0.4, 1.16); cross(kit, p, ridge, 1.5, 0.1)
  for (const s of [-1, 1]) { dragon(kit, p, ridge, 0.86, s * 0.34 - 0.05, s, 0.4); for (const z of [-0.25, 0.02, 0.24]) kit.box(p, kit.window, 0.03, 0.17, 0.08, s * 0.34, 0.14, z - 0.05) }
  kit.box(p, ridge, 0.16, 0.25, 0.02, 0, 0, 0.56); kit.box(p, '#3a2418', 0.12, 0.22, 0.03, 0, 0, 0.565)
}

/** Borgund: about 3.4 tall, 1.9 wide. The west front faces +z. */
export function borgund(kit: Kit, p: T.Object3D, { wall, roof, ridge, gold = '#d9a53c' }: Tones) {
  const gable = (w: number, h: number, d: number, y: number, z: number) => {
    kit.cut(p, wall, [[-w / 2, 0], [w / 2, 0], [0, h]], d - 0.06, 0, y, z)
    const len = Math.hypot(w / 2, h) + 0.09, a = Math.atan2(h, w / 2)
    for (const s of [-1, 1]) kit.box(p, roof, len, 0.055, d + 0.1, (s * w) / 4 + s * 0.02, y + h / 2 - 0.01, z).rotation.z = -s * a
    kit.box(p, ridge, 0.05, 0.05, d + 0.14, 0, y + h, z)
  }
  // Chancel and its round end, at the back.
  kit.box(p, wall, 0.95, 0.38, 0.8, 0, 0, -1.25); skirt(kit, p, roof, [1.15, 1], [0.6, 0.62], 0.26, 0.38, -1.25)
  kit.box(p, wall, 0.56, 0.4, 0.66, 0, 0.6, -1.18); gable(0.62, 0.55, 0.74, 0.98, -1.18)
  kit.disk(p, wall, 0.3, 0.85, 0, 0, -1.72, 0.3, 10); kit.cone(p, roof, 0.38, 0.5, 0, 0.85, -1.68, 10); cross(kit, p, ridge, 1.34, -1.68)
  // The covered walk all the way round.
  kit.box(p, wall, 1.56, 0.36, 1.75, 0, 0, 0); skirt(kit, p, roof, [1.86, 2.05], [1.2, 1.38], 0.32, 0.34)
  for (let i = 0; i < 7; i++) { for (const s of [-1, 1]) { kit.box(p, ridge, 0.03, 0.34, 0.03, -0.72 + i * 0.24, 0.01, s * 0.885); kit.box(p, ridge, 0.03, 0.34, 0.03, s * 0.79, 0.01, -0.72 + i * 0.24) } }
  // The aisles, then the tall nave.
  kit.box(p, wall, 1.18, 0.34, 1.36, 0, 0.62, 0); skirt(kit, p, roof, [1.42, 1.6], [0.76, 0.98], 0.34, 0.92)
  kit.box(p, wall, 0.74, 0.42, 0.96, 0, 1.22, 0); gable(0.84, 0.8, 1.06, 1.62, 0)
  for (const s of [-1, 1]) for (const z of [-0.28, 0, 0.28]) kit.disk(p, kit.glow('#ffc766', '#1d1613'), 0.045, 0.02, s * 0.365, 1.48, z, 0.045, 10).rotation.z = -s * Math.PI / 2
  // The little tower.
  kit.box(p, wall, 0.32, 0.36, 0.32, 0, 2.28, 0); skirt(kit, p, roof, [0.5, 0.5], [0.24, 0.24], 0.17, 2.62)
  kit.box(p, wall, 0.21, 0.16, 0.21, 0, 2.78, 0); skirt(kit, p, roof, [0.36, 0.36], [0.02, 0.02], 0.62, 2.92)
  kit.rod(p, gold, [0, 3.5, 0], [0, 3.72, 0], 0.012); kit.box(p, gold, 0.17, 0.07, 0.012, 0.07, 3.62, 0)
  // Porches with crosses; dragons on the top roof.
  for (const [w, h, y, z] of [[0.62, 0.46, 0.36, 0.86], [0.5, 0.36, 0.98, 0.68]]) { gable(w, h, 0.34, y, z); cross(kit, p, ridge, y + h, z + 0.12) }
  kit.box(p, wall, 0.5, 0.4, 0.2, 0, 0, 0.92); kit.box(p, ridge, 0.27, 0.36, 0.03, 0, 0, 1.03); kit.box(p, '#17110f', 0.2, 0.32, 0.03, 0, 0, 1.04)
  for (const s of [-1, 1]) dragon(kit, p, ridge, 2.36, s * 0.5, s, 1.15)
}

/** Urnes: a plain old church with one famous wall, the north one (-z). The nave runs along x, with the chancel in the east (+x). */
export function urnes(kit: Kit, p: T.Object3D) {
  const wall = '#8a5a38', roof = '#54392b', ridge = '#3f2a20'
  const gable = (w: number, h: number, d: number, x: number, y: number, up: number) => {
    const g = kit.group(p, x, 0, 0); g.rotation.y = Math.PI / 2
    kit.cut(g, wall, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + up], [-w / 2, h]], d, 0, y, 0)
    const len = Math.hypot(w / 2, up) + 0.14, a = Math.atan2(up, w / 2)
    for (const s of [-1, 1]) kit.box(g, roof, len, 0.06, d + 0.12, (s * w) / 4 + s * 0.03, y + h + up / 2 - 0.03, 0).rotation.z = -s * a
    kit.box(g, ridge, 0.05, 0.05, d + 0.14, 0, y + h + up, 0)
  }
  kit.box(p, '#8d8f88', 1.9, 0.08, 1.05, 0.1, -0.02, 0)
  gable(0.9, 0.95, 1.15, -0.15, 0.05, 0.75); gable(0.66, 0.7, 0.6, 0.72, 0.05, 0.52)
  kit.box(p, wall, 0.26, 0.4, 0.26, -0.15, 1.6, 0); skirt(kit, p, roof, [0.42, 0.42], [0.02, 0.02], 0.6, 1.98).position.x = -0.15; kit.rod(p, '#d9a53c', [-0.15, 2.5, 0], [-0.15, 2.72, 0], 0.012)
  for (const s of [-1, 1]) for (const x of [-0.7, 0.4]) kit.box(p, ridge, 0.05, 0.95, 0.03, x, 0.05, s * 0.45)
  for (const x of [-0.51, -0.33, -0.15, 0.03, 0.21]) kit.box(p, '#7a4e30', 0.02, 0.95, 0.02, x, 0.05, 0.45)
}
