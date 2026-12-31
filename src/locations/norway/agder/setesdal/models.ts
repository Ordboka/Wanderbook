// What the stories in the valley share.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import type place from './location'

export type World = World3D<keyof typeof place.secrets>
export type Cue = [number, () => void]
export const FAR = 39, YAW = 52 // the opening view; close-ups are measured from it
export const silver = '#dfe7ee', log = ['#7d5534', '#8f633d'], black = '#23232b'
/** A small stage in the valley. Its +z faces the visitor, and dolls are 0.5 tall on it before scaling. */
export function stage(kit: Kit, root: T.Object3D, { x, y, z }: { x: number; y: number; z: number }, scale = 0.6, turn = YAW) {
  const g = kit.live(root, x, y, z); g.rotation.y = (turn * Math.PI) / 180; g.scale.setScalar(scale); return g
}
/** The old storehouse of the valley: thick round logs on stone pillars, the upper floor wider than the lower, grass on the roof. */
export function loft(kit: Kit, p: T.Object3D, { floors = 2, w = 1, d = 0.85, open = false } = {}) {
  const pile = (y: number, n: number, a: number, b: number, h = 0.13) => { for (let i = 0; i < n; i++) { const c = log[i % 2]; kit.box(p, c, a, h, b, 0, y + i * h, 0); for (const s of [-1, 1]) for (const [u, v] of [[a / 2, (s * b) / 2], [-a / 2, (s * b) / 2]]) kit.box(p, log[(i + 1) % 2], 0.12, h * 0.8, 0.14, u, y + i * h + h * 0.1, v) } return y + n * h }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { kit.disk(p, '#8f8a84', 0.09, 0.16, x * w * 0.4, 0, z * d * 0.36, 0.07, 8); kit.disk(p, '#a39e97', 0.13, 0.04, x * w * 0.4, 0.15, z * d * 0.36, 0.13, 8) }
  let y = pile(0.19, 4, w, d), a = w, b = d
  for (let f = 1; f < floors; f++) { a = w * 1.24; b = d * 1.2; kit.box(p, '#6d4a2e', a + 0.06, 0.05, b + 0.06, 0, y, 0); y = pile(y + 0.05, 3, a, b); for (const s of [-1, 1]) kit.box(p, '#5a3c25', 0.06, 0.4, 0.05, s * a * 0.48, y - 0.4, b / 2 + 0.05) }
  kit.cut(p, log[1], [[-a / 2, 0], [a / 2, 0], [0, a * 0.42]], b, 0, y, 0); kit.box(p, '#2f2320', 0.15, 0.15, 0.02, 0, y + a * 0.1, b / 2)
  for (const s of [-1, 1]) kit.box(p, '#7fae5f', Math.hypot(0.42, 0.5) * a + 0.1, 0.06, b + 0.14, s * (a / 4 + 0.03), y + a * 0.21 - 0.01, 0).rotation.z = -s * Math.atan2(0.42, 0.5)
  for (let i = 0; i < 9; i++) kit.cone(p, '#93c06c', 0.05, 0.14, (dice(i, 3) - 0.5) * a * 0.8, y + a * 0.42 * (1 - Math.abs(dice(i, 3) - 0.5) * 1.6), (dice(i, 4) - 0.5) * b, 5)
  if (!open) kit.box(p, '#2f2320', 0.24, 0.36, 0.05, 0, 0.2, d / 2)
  return y
}
/** Lets the hand of a `limb` reach a point, given in the space of its owner. */
export function reach(arm: T.Object3D, s: number, x: number, y: number, z: number, long = 0.17) {
  const from = new T.Vector3(s * 0.02, -long - 0.015, 0), to = new T.Vector3(x, y, z).sub(arm.position), far = to.length() / from.length()
  arm.quaternion.setFromUnitVectors(from.normalize(), to.normalize()); arm.scale.setScalar(Math.min(1.3, far))
}
/** A shy creature of the hills. Faces +z. */
export function imp(kit: Kit, p: T.Object3D, color = '#7d8a72') {
  const g = kit.live(p); kit.ball(g, color, 0.17, 0, 0.17, 0, 0.18, 0.14)
  for (const s of [-1, 1]) { kit.ball(g, '#fff2b8', 0.045, s * 0.065, 0.2, 0.12); kit.ball(g, '#1f181a', 0.02, s * 0.065, 0.2, 0.158); kit.cone(g, color, 0.05, 0.16, s * 0.15, 0.22, 0, 6).rotation.z = -s }
  kit.ball(g, '#94a086', 0.045, 0, 0.14, 0.14); return g
}
/** A round-topped lump of stone. */
export const stone = (kit: Kit, p: T.Object3D, x: number, z: number, r: number, color = '#8d9290') => { const m = kit.ball(p, color, r, x, 0, z, r * 0.7, r * 0.8); m.rotation.y = dice(x, z) * TAU; return m }
/** Something heavy lands. */
export const thump = (sound: World['sound'], vol = 0.2) => { sound.hiss({ from: 260, to: 70, dur: 0.5, vol }); sound.note(31, { voice: 'wood', vol: vol * 1.6, dur: 0.2 }) }
