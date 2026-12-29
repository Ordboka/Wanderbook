// What the stories on this coast share: sailing ships, ice-polished rocks, houses in white, and a few small tricks.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit, P2, Paint } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import type place from './location'

export type World = World3D<keyof typeof place.secrets>
export type Cue = [number, () => void]
export const white = '#fffdf6', tile = '#c4573d', slate = '#54525c', granite = '#dcc4b2'

/** A square-rigged ship. Points along +x. */
export function ship(kit: Kit, p: T.Object3D, hull: string, canvas: string, len = 1.7, yard = 0.55) {
  const g = kit.boat(p, 0, 0, { color: hull, len, cabin: '' })
  kit.box(g, '#e9d9a8', len * 0.7, 0.03 * len, len * 0.345, -len * 0.14, len * 0.075, 0)
  kit.box(g, hull, len * 0.2, len * 0.1, len * 0.3, -len * 0.4, len * 0.1, 0)
  for (const [i, x] of [[0, -0.3], [1, 0], [2, 0.26]]) {
    const h = len * (i === 1 ? 0.95 : 0.8)
    kit.rod(g, '#7a5238', [x * len, 0.03 * len, 0], [x * len, h, 0], 0.014 * len)
    for (const k of [0.32, 0.58, 0.82]) { const s = kit.box(g, canvas, 0.02 * len, h * 0.2, len * (0.42 - k * 0.24), x * len + 0.018 * len, h * k - 0.024 * len, 0); s.rotation.y = yard }
  }
  kit.rod(g, '#7a5238', [len * 0.45, len * 0.06, 0], [len * 0.7, len * 0.24, 0], 0.012 * len)
  return g
}
/** A sloop: one mast, two sails. Points along +x. */
export function sloop(kit: Kit, p: T.Object3D, hull: string, len = 0.7) {
  const g = kit.boat(p, 0, 0, { color: hull, len, cabin: '' })
  kit.rod(g, '#8a6a4a', [len * 0.1, 0, 0], [len * 0.1, len * 1.15, 0], 0.014 * len)
  kit.cut(g, '#fff8e6', [[len * 0.07, len * 0.2], [-len * 0.42, len * 0.22], [len * 0.07, len * 1.1]], 0.012); kit.cut(g, '#fff8e6', [[len * 0.13, len * 0.2], [len * 0.45, len * 0.18], [len * 0.13, len * 0.9]], 0.012)
  return g
}
/** A low, ice-polished rock with some heather on top. */
export function skerry(kit: Kit, p: T.Object3D, x: number, z: number, r: number, h = 0.12, green = 0.55, seed = 1) {
  const ringOf = (k: number, s: number): P2[] => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, q = r * k * (0.86 + 0.26 * dice(i, seed + s)); return [x + Math.cos(a) * q, z + Math.sin(a) * q * 0.86] })
  kit.area(p, '#c9ae9c', ringOf(1, 0), { y: -0.02, h: h * 0.6 }); kit.area(p, granite, ringOf(0.84, 0), { h })
  if (green) kit.area(p, '#9cc777', ringOf(green, 3), { h: h + 0.015 })
}
/** A house as small as they are here. `kit.house` has eaves for a bigger one, so it is built at double size. */
export function cottage(kit: Kit, p: T.Object3D, color: string, x: number, z: number, look: { w: number; d: number; h: number; roof?: string; turn?: number; y?: number; floors?: number; chimney?: boolean; door?: boolean }) {
  const g = kit.house(p, color, x, z, { ...look, w: look.w * 2, d: look.d * 2, h: look.h * 2 }); g.scale.setScalar(0.5)
  return g
}
/** A lighthouse on its rock, `h` high. Returns the lamp room's height. */
export function lighthouse(kit: Kit, p: T.Object3D, h: number, r = 0.11) {
  kit.lathe(p, white, [[r * 1.25, 0], [r, h * 0.12], [r * 0.72, h], [0, h]], 0, 0, 0, 14)
  kit.disk(p, '#c8372d', r * 1.05, 0.03, 0, h, 0); kit.disk(p, kit.glow('#ffe39a', '#fff1c9', 2), r * 0.55, 0.09, 0, h + 0.03, 0); kit.cone(p, '#c8372d', r * 0.85, 0.09, 0, h + 0.12, 0)
  for (const y of [0.35, 0.65]) kit.box(p, '#33405a', 0.03, 0.05, 0.02, 0, h * y, r * (1.03 - y * 0.3))
  return h + 0.075
}
/** One word in a bubble with a tail. Faces +z. */
export function bubble(kit: Kit, p: T.Object3D, color: Paint, text = '', size = 0.3, ink = '#2b2430') {
  const g = kit.live(p)
  kit.ball(g, color, size * Math.max(0.62, 0.26 * (0.7 + text.length * 0.5)), 0, size * 0.75, 0, size * 0.45, size * 0.13); const c = kit.cone(g, color, size * 0.13, size * 0.35, 0, 0.02, 0, 8); c.rotation.x = Math.PI; c.position.y = size * 0.42
  if (text) kit.sign(g, text, size * 0.42, 0, size * 0.75, size * 0.135, { bg: typeof color === 'string' ? color : '#ffffff', ink })
  else for (const k of [-1, 0, 1]) kit.box(g, '#ffffff', size * (0.6 - Math.abs(k) * 0.12), size * 0.06, size * 0.02, 0, size * (0.72 + k * 0.17), size * (0.125 - Math.abs(k) * 0.02))
  return g
}

export const curve = (pts: P2[], y = 0) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, y, z)))
/** Puts something that faces +x on a curve, nose first. */
export function sail(g: T.Object3D, c: T.CatmullRomCurve3, k: number, back = false) {
  const u = Math.min(1, Math.max(0, k)), d = c.getTangentAt(u)
  g.position.copy(c.getPointAt(u)); g.rotation.y = Math.atan2(-d.z, d.x) + (back ? Math.PI : 0)
}
export const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
export const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(new T.Vector3(x, y, z))
export const splasher = ({ sound, sparks }: Pick<World, 'sound' | 'sparks'>) => (at: T.Vector3, n = 20, big = 0.05) => { sound.hiss({ from: 1500, to: 400, dur: 0.5, vol: 0.14 }); sparks.burst(at, { n, colors: ['#ffffff', '#bfeaf5'], up: 1.5, speed: 0.5, gravity: 4, size: big }) }
