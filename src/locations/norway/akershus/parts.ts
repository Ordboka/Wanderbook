// What the pages in Akershus share: small people in one piece, and ribbons that follow the ground.
import * as T from 'three'
import type { Kit, P2, Paint } from '@/engine/kit'

export interface Dress { trousers?: string; hair?: string; hat?: string; tall?: boolean; skirt?: string; skin?: string; beard?: string; cap?: string }
/** A small person in one still piece, 0.5 tall, so that a crowd stays cheap. Faces +z. `hat` has a brim, `cap` is pointed. */
export function doll(kit: Kit, p: T.Object3D, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat, tall, skirt, skin = '#f0c09a', beard, cap }: Dress = {}) {
  const g = kit.live(p)
  if (skirt) kit.lathe(g, skirt, [[0, 0], [0.15, 0], [0.1, 0.17], [0, 0.2]], 0, 0.01, 0, 10)
  else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
  kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
  kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, hair, 0.095, 0, 0.455, -0.022, 0.08)
  for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
  if (beard) kit.ball(g, beard, 0.075, 0, 0.375, 0.05, 0.085, 0.05)
  if (hat) { kit.disk(g, hat, 0.085, tall ? 0.2 : 0.08, 0, 0.48, -0.005); kit.disk(g, hat, 0.13, 0.02, 0, 0.48, 0.01) }
  if (cap) { kit.cone(g, cap, 0.1, 0.26, 0, 0.46, -0.02, 10).rotation.x = -0.25; kit.ball(g, cap, 0.03, 0, 0.7, -0.09) }
  return g
}
/** An arm for a doll. Turn it with rotation.x. */
export function limb(kit: Kit, g: T.Object3D, coat: string, s: number, long = 0.17, skin = '#f0c09a') {
  const a = kit.live(g, s * 0.085, 0.325, 0)
  kit.rod(a, coat, [0, 0, 0], [s * 0.02, -long, 0], 0.03); kit.ball(a, skin, 0.032, s * 0.02, -long - 0.015, 0)
  return a
}
/** Scales a thing in and out of a show. */
export const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * size)) }
/** Turns something that faces +z towards a direction. */
export const face = (o: T.Object3D, dx: number, dz: number) => { if (dx || dz) o.rotation.y = Math.atan2(dx, dz) }
type Height = (x: number, z: number) => number
/** A road, a railway or a river that follows the ground, through [x, z] points. `over` lifts it. */
export function trail(kit: Kit, p: T.Object3D, color: Paint, points: P2[], width: number, height: Height, over = 0.05) {
  const m = kit.path(p, color, points, width, { y: 0 }), at = m.geometry.attributes.position
  for (let i = 0; i < at.count; i += 2) { // both edges at one height, or it tilts on a slope
    const [a, b, c, d] = [at.getX(i), at.getZ(i), at.getX(i + 1), at.getZ(i + 1)], y = over + Math.max(0, height(a, b), height(c, d), height((a + c) / 2, (b + d) / 2))
    at.setY(i, y); at.setY(i + 1, y)
  }
  m.geometry.computeVertexNormals()
  return m // m.curve is flat: lift what drives on it with `height`
}
/** Puts something that points along +x on a flat curve, a part `k` of the way, up and down with the ground. */
export function ride(o: T.Object3D, curve: T.Curve<T.Vector3>, k: number, height: Height, over = 0.07, back = false) {
  const u = Math.min(0.999, Math.max(0.001, k)), p = curve.getPointAt(u), a = curve.getPointAt(Math.max(0, u - 0.004)), b = curve.getPointAt(Math.min(1, u + 0.004)), s = back ? -1 : 1
  const rise = Math.max(0, height(b.x, b.z)) - Math.max(0, height(a.x, a.z)), run = Math.hypot(b.x - a.x, b.z - a.z) || 1
  o.position.set(p.x, Math.max(0, height(p.x, p.z)) + over, p.z)
  o.rotation.set(0, Math.atan2(-(b.z - a.z) * s, (b.x - a.x) * s), s * Math.atan2(rise, run), 'YXZ')
}
