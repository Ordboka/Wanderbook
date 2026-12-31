// Small people in one piece, and rowing boats.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'

export interface Dress { trousers?: string; hair?: string; hat?: string; tall?: boolean; skirt?: string; skin?: string; scarf?: string }
/** A small person in one still piece, 0.5 tall, so that a crowd stays cheap. Faces +z. */
export function doll(kit: Kit, p: T.Object3D, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat, tall, skirt, skin = '#f0c09a', scarf }: Dress = {}) {
  const g = kit.live(p)
  if (skirt) kit.lathe(g, skirt, [[0, 0], [0.15, 0], [0.1, 0.17], [0, 0.2]], 0, 0.01, 0, 10)
  else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
  kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
  kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, scarf ?? hair, 0.095, 0, 0.455, -0.022, 0.08)
  for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
  if (hat) { kit.disk(g, hat, 0.085, tall ? 0.2 : 0.08, 0, 0.48, -0.005); kit.disk(g, hat, 0.13, 0.02, 0, 0.48, 0.01) }
  return g
}
/** An arm for a doll. Turn it with rotation.x. */
export function limb(kit: Kit, g: T.Object3D, coat: string, s: number, long = 0.17, skin = '#f0c09a') {
  const a = kit.live(g, s * 0.085, 0.325, 0)
  kit.rod(a, coat, [0, 0, 0], [s * 0.02, -long, 0], 0.03); kit.ball(a, skin, 0.032, s * 0.02, -long - 0.015, 0)
  return a
}
/** Points along +x. */
export function rowboat(kit: Kit, p: T.Object3D, color: string, len = 0.9) {
  const b = kit.boat(p, 0, 0, { color, len, cabin: '' })
  kit.box(b, '#8a6a4c', len * 0.1, 0.03, len * 0.3, 0, len * 0.11, 0)
  return b
}
/** Scales a thing in and out of a show. */
export const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * size)) }
/** Turns something that faces +z towards a direction. */
export const face = (o: T.Object3D, dx: number, dz: number) => { if (dx || dz) o.rotation.y = Math.atan2(dx, dz) }
