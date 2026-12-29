// The bigger toys of Nordfjord. They face +x (animals, boats, cars) or +z (houses, people), like the ones in the kit.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'
import { TAU, dice } from '@/engine/ease'

export const DUN = '#dcb981'
/** A fjord horse, 0.75 long: dun, with a dark stripe through a mane that stands on end. */
export function fjordhorse(kit: Kit, p: T.Object3D, coat = DUN) {
  const g = kit.live(p), dark = '#3a2c26', pale = '#f0dcb4'
  kit.ball(g, coat, 0.21, 0, 0.36, 0, 0.125, 0.115); kit.ball(g, coat, 0.125, 0.14, 0.39, 0, 0.13, 0.105); kit.ball(g, coat, 0.125, -0.15, 0.38, 0, 0.125, 0.11)
  kit.box(g, dark, 0.36, 0.012, 0.022, -0.04, 0.487, 0) // the stripe goes all the way
  const tail = kit.live(g, -0.26, 0.43, 0); kit.rod(tail, pale, [0, 0, 0], [-0.07, -0.26, 0], 0.035); kit.rod(tail, dark, [-0.01, 0.01, 0], [-0.085, -0.28, 0], 0.02)
  const neck = kit.live(g, 0.2, 0.44, 0)
  kit.rod(neck, coat, [-0.04, -0.03, 0], [0.1, 0.2, 0], 0.075); kit.ball(neck, coat, 0.075, 0.1, 0.2, 0)
  const nose = kit.ball(neck, coat, 0.115, 0.18, 0.16, 0, 0.055, 0.05); nose.rotation.z = -0.5; kit.ball(neck, '#8d7a66', 0.045, 0.255, 0.115, 0, 0.038, 0.042)
  for (const s of [-1, 1]) { kit.cone(neck, coat, 0.022, 0.065, 0.08, 0.255, s * 0.035, 5); kit.ball(neck, '#241d2b', 0.013, 0.155, 0.2, s * 0.05) }
  const mane = kit.live(neck), arc = (o: number): [number, number][] => [[0.13, 0.27], [0.1, 0.27 + o * 0.7], [0.03, 0.22 + o], [-0.05, 0.11 + o], [-0.11, 0.02 + o * 0.5], [-0.1, 0], [0, 0.12]]
  kit.cut(mane, pale, arc(0.05), 0.045); kit.cut(mane, dark, arc(0.07), 0.018)
  const legs = [[-0.17, -1], [-0.17, 1], [0.16, -1], [0.16, 1]].map(([x, s]) => { const l = kit.live(g, x, 0.31, s * 0.06); kit.rod(l, coat, [0, 0, 0], [0, -0.19, 0], 0.035); kit.rod(l, '#5a463a', [0, -0.17, 0], [0, -0.31, 0], 0.028); return l })
  return Object.assign(g, { neck, mane, tail, trot(k: number, amount = 0.55) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * amount)) } })
}
/** A Viking ship, 1.7 long, with room for oars and shields. */
export function longship(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), wood = '#a8713f'
  const half = (s: number): [number, number][] => [[-0.72, 0], [-0.5, s * 0.13], [0, s * 0.18], [0.5, s * 0.13], [0.72, 0]]
  kit.area(g, wood, [...half(1), ...half(-1).slice(1, -1).reverse()], { y: -0.06, h: 0.15 }); kit.area(g, '#7d5330', [...half(0.85), ...half(-0.85).slice(1, -1).reverse()].map(([x, z]) => [x * 0.94, z]), { y: 0.09, h: 0.01 })
  for (const e of [-1, 1]) kit.tube(g, wood, [[e * 0.66, -0.02, 0], [e * 0.8, 0.12, 0], [e * 0.86, 0.32, 0], [e * 0.8, 0.46, 0], [e * (e > 0 ? 0.9 : 0.72), 0.5, 0]], 0.035)
  kit.ball(g, '#d9a53c', 0.06, 0.92, 0.5, 0, 0.045, 0.04); kit.cone(g, '#d9a53c', 0.025, 0.07, 0.85, 0.52, 0, 5)
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = -0.5 + i * 0.125, z = s * (0.185 - 0.17 * x * x); const d = kit.disk(g, ['#e2b04a', '#2b2a33'][i % 2], 0.055, 0.02, x, 0.09, z - 0.01, 0.055, 10); d.rotation.x = Math.PI / 2; kit.ball(g, '#cfd6da', 0.018, x, 0.09, z + s * 0.02) }
  const oars = [-1, 1].map((s) => { const o = kit.live(g, 0, 0.12, s * 0.15); for (let i = 0; i < 6; i++) { const x = -0.35 + i * 0.14; kit.rod(o, '#d8b682', [x, 0.02, 0], [x - 0.04, -0.15, s * 0.38], 0.012) } return o })
  return Object.assign(g, { /** Oars in (0) or out (1). */ reach(k: number) { oars.forEach((o) => { o.visible = k > 0.02; o.scale.z = Math.max(0.02, k) }) }, /** Rows: feed it something that grows. */ row(k: number, amount = 1) { oars.forEach((o, i) => { o.rotation.y = Math.sin(k) * 0.28 * amount * (i ? -1 : 1); o.rotation.x = Math.max(0, Math.cos(k)) * 0.22 * amount * (i ? -1 : 1) }) } })
}
/** The Loen Skylift car. Hangs from the point it is put at. */
export function cabin(kit: Kit, p: T.Object3D) {
  const g = kit.live(p)
  kit.rod(g, '#5b636e', [0, 0.02, 0], [0, -0.2, 0], 0.014); kit.box(g, '#5b636e', 0.16, 0.03, 0.04, 0, -0.01, 0)
  kit.box(g, '#22282f', 0.3, 0.06, 0.2, 0, -0.48, 0); kit.box(g, kit.window, 0.29, 0.15, 0.19, 0, -0.42, 0); kit.box(g, '#22282f', 0.31, 0.05, 0.21, 0, -0.27, 0)
  for (const x of [-0.14, 0, 0.14]) for (const s of [-1, 1]) kit.box(g, '#22282f', 0.015, 0.15, 0.012, x, -0.42, s * 0.097)
  return g
}
/** The open car that climbs to the glacier, 0.6 long. */
export function trollcar(kit: Kit, p: T.Object3D) {
  const g = kit.live(p)
  kit.box(g, '#2f6b4a', 0.58, 0.09, 0.24, 0, 0.07, 0); kit.box(g, '#f2ead8', 0.6, 0.02, 0.27, 0, 0.42, 0)
  for (const x of [-0.27, 0.27]) for (const s of [-1, 1]) kit.rod(g, '#2b2f38', [x, 0.15, s * 0.11], [x, 0.42, s * 0.11], 0.01)
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const x = -0.17 + i * 0.17; kit.ball(g, ['#d8573c', '#3f7fb5', '#e8b23a', '#7a5aa6', '#e07a9a', '#4c9a72'][i * 2 + (s > 0 ? 1 : 0)], 0.05, x, 0.2, s * 0.06, 0.065); kit.ball(g, '#f0c09a', 0.036, x, 0.29, s * 0.06) }
  for (const x of [-0.18, 0.18]) for (const s of [-1, 1]) kit.disk(g, '#22202b', 0.06, 0.03, x, 0.06, s * 0.11 - 0.015, 0.06, 12).rotation.x = Math.PI / 2
  return g
}
/** A small steamer, 1.1 long: what the Lodalen looked like, more or less. */
export function steamer(kit: Kit, p: T.Object3D, { hull = '#2b3038', house = '#fbf7ec', funnel = '#c8553d' } = {}) {
  const g = kit.live(p)
  kit.area(g, hull, [[-0.48, -0.1], [0.3, -0.11], [0.55, 0], [0.3, 0.11], [-0.48, 0.1]], { y: -0.05, h: 0.14, soft: false }); kit.area(g, house, [[-0.48, -0.1], [0.3, -0.11], [0.53, 0], [0.3, 0.11], [-0.48, 0.1]], { y: 0.09, h: 0.03, soft: false })
  kit.box(g, house, 0.46, 0.11, 0.15, -0.12, 0.12, 0); kit.box(g, kit.window, 0.38, 0.045, 0.155, -0.12, 0.155, 0); kit.box(g, '#8a6a4c', 0.52, 0.02, 0.19, -0.12, 0.23, 0); kit.disk(g, funnel, 0.045, 0.2, -0.1, 0.25, 0); kit.disk(g, '#22202b', 0.047, 0.04, -0.1, 0.43, 0)
  return g
}
/** Kråkenes: a white house with a tower at the gable. Faces +z, 1 wide. */
export function kraakenes(kit: Kit, p: T.Object3D) {
  const g = kit.live(p)
  kit.box(g, '#8d9290', 1.1, 0.08, 0.6, 0, -0.03, 0)
  const h = kit.house(g, '#fbf9f2', -0.18, 0, { w: 0.42, d: 0.62, h: 0.36, roof: '#3f4650', turn: Math.PI / 2, y: 0.04 }); h.name = 'keeper'
  kit.box(g, '#fbf9f2', 0.27, 0.72, 0.27, 0.28, 0.04, 0); kit.box(g, '#3f4650', 0.33, 0.03, 0.33, 0.28, 0.76, 0); for (const y of [0.22, 0.48]) kit.box(g, kit.window, 0.08, 0.11, 0.28, 0.28, y, 0)
  kit.disk(g, '#c8372d', 0.115, 0.05, 0.28, 0.79, 0, 0.115, 8); kit.disk(g, kit.glow('#fff0b0', '#fff6d8'), 0.09, 0.14, 0.28, 0.84, 0, 0.09, 8); kit.cone(g, '#c8372d', 0.14, 0.12, 0.28, 0.98, 0, 8); kit.ball(g, '#c8372d', 0.022, 0.28, 1.11, 0)
  return g
}
/** An ice front: a crowd of leaning blocks, white on top and blue inside. Runs along -x, its lip at the origin. */
export function icefall(kit: Kit, p: T.Object3D, long: number, wide: number, tall: number, seed = 1) {
  const g = kit.live(p), blues = ['#e9f5fa', '#d3ebf5', '#b5dcee', '#f7fbfd', '#8fc8e4']
  for (let i = 0; i < long / 0.17; i++) for (let j = 0; j < wide / 0.17; j++) {
    const a = dice(i + seed, j), b = dice(j, i + seed * 3), x = i * 0.17 + 0.08 * (a - 0.5) + 0.12 * Math.abs(j / (wide / 0.17 - 1) - 0.5), h = tall * (0.7 + 0.5 * b) * (i ? 1 : 0.8)
    const c = kit.box(g, blues[Math.floor(a * 5)], 0.19, h, 0.19, x, -0.05, (j + 0.5) * 0.17 - wide / 2); c.rotation.set((a - 0.5) * 0.35, b * TAU, (b - 0.5) * 0.35)
  }
  return g
}
/** The Eiffel Tower, 330 metres of it, 2.2 high here. */
export function eiffel(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), c = '#8a6a4a'
  for (const x of [-1, 1]) for (const z of [-1, 1]) kit.tube(g, c, [[x * 0.38, 0, z * 0.38], [x * 0.24, 0.35, z * 0.24], [x * 0.14, 0.8, z * 0.14], [x * 0.05, 1.5, z * 0.05], [0, 2, 0]], 0.035)
  for (const [y, w] of [[0.36, 0.56], [0.8, 0.36], [1.75, 0.13]]) kit.box(g, '#a5825c', w, 0.05, w, 0, y, 0)
  for (let i = 0; i < 6; i++) { const y = 0.95 + i * 0.13, w = 0.11 - i * 0.013; for (const s of [-1, 1]) { kit.rod(g, c, [-w, y, s * w], [w, y + 0.12, s * w], 0.01); kit.rod(g, c, [s * w, y, w], [s * w, y + 0.12, -w], 0.01) } }
  kit.rod(g, c, [0, 1.95, 0], [0, 2.2, 0], 0.012)
  return g
}
/** The hall at Sagastad, open towards +x. The doors slide on z. */
export function hall(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), wood = '#c79a63', dark = '#4a4038'
  kit.box(g, '#b9b4a8', 1.9, 0.04, 0.86, 0, 0, 0)
  for (const s of [-1, 1]) { kit.box(g, wood, 1.8, 0.62, 0.05, 0, 0.02, s * 0.4); kit.box(g, kit.window, 1.5, 0.2, 0.06, 0, 0.3, s * 0.4); for (let i = 0; i < 6; i++) kit.box(g, dark, 0.03, 0.2, 0.07, -0.6 + i * 0.24, 0.3, s * 0.4) }
  kit.box(g, wood, 0.05, 0.62, 0.8, -0.88, 0.02, 0)
  // A roof like a hull turned upside down.
  for (const s of [-1, 1]) { const r = kit.box(g, dark, 1.95, 0.05, 0.52, 0, 0.72, s * 0.22); r.rotation.x = s * 0.42 }
  kit.box(g, dark, 1.98, 0.05, 0.06, 0, 0.83, 0); for (const x of [-0.9, 0.9]) kit.cut(g, wood, [[-0.4, 0.62], [0.4, 0.62], [0, 0.82]], 0.03, x, 0, 0).rotation.y = Math.PI / 2
  const doors = [-1, 1].map((s) => { const d = kit.live(g, 0.9, 0.02, s * 0.2); kit.box(d, '#8a5f38', 0.04, 0.6, 0.4); kit.box(d, '#e2b04a', 0.05, 0.02, 0.36, 0, 0.3, 0); return d })
  return Object.assign(g, { open(k: number) { doors.forEach((d, i) => (d.position.z = (i ? 1 : -1) * (0.2 + 0.38 * k))) } })
}
