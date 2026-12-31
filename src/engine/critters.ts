// Animals for `touches.ts` that live in more than one place, or would fill the file of theirs. All of them face +x.
import * as T from 'three'
import type { Kit } from './kit'
import type { Corner } from './touches'

export function penguin(kit: Kit, p: T.Object3D, size = 1) {
  const g = kit.live(p), b = kit.live(g), dark = '#26303d'
  g.scale.setScalar(size)
  kit.ball(b, dark, 0.1, 0, 0.17, 0, 0.16, 0.1); kit.ball(b, '#fbfaf4', 0.085, 0.03, 0.155, 0, 0.135, 0.082); kit.ball(b, dark, 0.07, 0.01, 0.35, 0, 0.065, 0.065)
  for (const s of [-1, 1]) { kit.ball(b, '#fbfaf4', 0.03, 0.045, 0.37, s * 0.032, 0.026, 0.024); kit.ball(b, '#15161b', 0.011, 0.072, 0.372, s * 0.036); kit.box(b, '#f2a33a', 0.08, 0.02, 0.05, 0.035, 0, s * 0.04) }
  kit.cone(b, '#ef7d3a', 0.018, 0.06, 0.07, 0.345, 0, 6).rotation.z = -Math.PI / 2
  const arms = [-1, 1].map((s) => { const a = kit.live(b, 0, 0.26, s * 0.09); kit.ball(a, dark, 0.035, 0, -0.07, 0, 0.09, 0.016); return a })
  return Object.assign(g, { waddle(k: number) { b.rotation.x = 0.16 * Math.sin(k); arms.forEach((a, i) => (a.rotation.x = (i ? -1 : 1) * (0.35 + 0.2 * Math.sin(k)))) } })
}
export function frog(kit: Kit, p: T.Object3D, coat = '#5f9a3c', size = 1) {
  const g = kit.live(p); g.scale.setScalar(size)
  kit.ball(g, coat, 0.1, 0, 0.065, 0, 0.055, 0.075); kit.ball(g, '#dbe6a8', 0.08, 0.02, 0.045, 0, 0.04, 0.062)
  for (const s of [-1, 1]) { kit.ball(g, coat, 0.028, 0.055, 0.12, s * 0.038); kit.ball(g, '#17151c', 0.013, 0.078, 0.126, s * 0.042); kit.ball(g, coat, 0.06, -0.05, 0.04, s * 0.07, 0.035, 0.024); kit.box(g, coat, 0.07, 0.014, 0.035, 0.06, 0, s * 0.065) }
  return g
}

/** A cod, or a herring in silver. */
export function fish(c: Corner, g: T.Object3D, back: string, side: string, size = 1) {
  const b = c.kit.group(g); b.scale.setScalar(size)
  c.kit.ball(b, side, 0.3, 0, 0, 0, 0.1, 0.07); c.kit.ball(b, back, 0.28, -0.01, 0.035, 0, 0.08, 0.06); c.kit.ball(b, back, 0.1, 0, 0.1, 0, 0.05, 0.012)
  for (const s of [-1, 1]) c.kit.ball(b, '#1b1a20', 0.016, 0.21, 0.03, s * 0.045)
  const tail = c.kit.live(b, -0.27, 0, 0); c.kit.cut(tail, back, [[0, 0], [-0.15, 0.1], [-0.11, 0], [-0.15, -0.1]], 0.02)
  return (t: number) => { tail.rotation.y = 0.5 * Math.sin(t * 5) }
}
