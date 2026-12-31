// The animals and vehicles of Røros. All of them face +x.
import type * as T from 'three'
import type { Kit, P3 } from '@/engine/kit'

const four = (kit: Kit, g: T.Object3D, color: string, hoof: string, x: number, z: number, h: number, w: number) => {
  const legs = [[-x, -1], [-x, 1], [x, -1], [x, 1]].map(([u, s]) => {
    const l = kit.live(g, u, h, s * z)
    kit.box(l, color, w, h, w, 0, -h, 0); kit.box(l, hoof, w * 1.15, 0.05, w * 1.15, 0.005, -h, 0)
    return l
  })
  return (k: number, amount = 0.5) => legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i % 3 ? Math.PI : 0)) * amount))
}

/** About 0.85 tall. */
export function horse(kit: Kit, p: T.Object3D, x = 0, y = 0, z = 0, { coat = '#a8703c', mane = '#f1e2c2', spots = '', size = 1 } = {}) {
  const g = kit.live(p, x, y, z)
  g.scale.setScalar(size)
  kit.ball(g, coat, 0.29, 0, 0.48, 0, 0.16, 0.14)
  kit.rod(g, coat, [0.2, 0.52, 0], [0.36, 0.76, 0], 0.075)
  kit.tube(g, mane, [[0.12, 0.62, 0], [0.24, 0.78, 0], [0.34, 0.88, 0]], 0.04)
  kit.tube(g, mane, [[-0.27, 0.55, 0], [-0.37, 0.48, 0], [-0.38, 0.25, 0]], 0.035)
  if (spots) for (const [u, v, s] of [[-0.14, 0.56, 1], [0.02, 0.5, 1], [0.14, 0.58, 1], [-0.05, 0.4, 1], [-0.2, 0.45, 1], [-0.12, 0.55, -1], [0.06, 0.5, -1]] as P3[]) kit.ball(g, spots, 0.035, u, v, s * 0.125, 0.035, 0.03)
  const head = kit.live(g, 0.36, 0.8, 0)
  kit.ball(head, coat, 0.13, 0.08, -0.03, 0, 0.07, 0.06).rotation.z = -0.5
  kit.ball(head, mane, 0.045, 0.0, 0.07, 0)
  for (const s of [-1, 1]) { kit.cone(head, coat, 0.025, 0.08, -0.02, 0.04, s * 0.04, 6); kit.ball(head, '#1f1a22', 0.014, 0.05, 0.02, s * 0.055) }
  return Object.assign(g, { head, trot: four(kit, g, coat, mane, 0.18, 0.08, 0.36, 0.07) })
}

/** About 0.7 tall. */
export function cow(kit: Kit, p: T.Object3D, coat: string, patch: string, size = 1) {
  const g = kit.live(p)
  g.scale.setScalar(size)
  kit.box(g, coat, 0.56, 0.27, 0.26, 0, 0.27, 0); kit.ball(g, coat, 0.13, -0.27, 0.42, 0, 0.13, 0.13)
  kit.box(g, patch, 0.2, 0.2, 0.275, -0.1, 0.345, 0); kit.ball(g, '#f0b3a4', 0.07, -0.14, 0.26, 0)
  kit.tube(g, coat, [[-0.38, 0.48, 0], [-0.45, 0.4, 0], [-0.44, 0.2, 0]], 0.015)
  const head = kit.live(g, 0.32, 0.52, 0)
  kit.box(head, coat, 0.2, 0.17, 0.17, 0.06, -0.08, 0); kit.box(head, '#f0c4b4', 0.07, 0.12, 0.18, 0.17, -0.09, 0)
  for (const s of [-1, 1]) { kit.rod(head, '#efe3c8', [0, 0.07, s * 0.06], [0.03, 0.17, s * 0.12], 0.016); kit.ball(head, coat, 0.03, -0.01, 0.03, s * 0.13, 0.025, 0.05); kit.ball(head, '#1f1a22', 0.017, 0.12, 0.03, s * 0.085) }
  return Object.assign(g, { head, trot: four(kit, g, coat, '#3a2c28', 0.21, 0.09, 0.28, 0.07) })
}

/** One horse, one sledge with a load, one driver in fur. About 1.7 long. */
export function sledge(kit: Kit, p: T.Object3D, look: { coat: string; mane: string; load: string; hat: string }) {
  const g = kit.live(p), h = horse(kit, g, 0.5, 0, 0, { coat: look.coat, mane: look.mane, size: 0.95 })
  for (const s of [-1, 1]) {
    kit.tube(g, '#5a3d2a', [[-0.95, 0.04, s * 0.17], [-0.3, 0.04, s * 0.17], [-0.12, 0.2, s * 0.17]], 0.022)
    kit.rod(g, '#7a5a3c', [-0.3, 0.18, s * 0.17], [0.62, 0.42, s * 0.17], 0.016)
  }
  kit.box(g, '#8a5a36', 0.72, 0.07, 0.38, -0.58, 0.12, 0)
  kit.box(g, look.load, 0.4, 0.24, 0.34, -0.72, 0.19, 0); kit.ball(g, '#e9ddc6', 0.12, -0.66, 0.47, 0, 0.09, 0.13)
  kit.lathe(g, '#6b4c36', [[0, 0], [0.13, 0], [0.12, 0.15], [0.08, 0.27], [0, 0.29]], -0.36, 0.19, 0)
  kit.ball(g, '#f0c09a', 0.085, -0.35, 0.54, 0); kit.ball(g, look.hat, 0.1, -0.365, 0.58, 0, 0.075); kit.rod(g, '#33251d', [-0.27, 0.38, 0.05], [0.65, 0.68, 0.07], 0.008)
  return Object.assign(g, { horse: h })
}
/** A bystander in one piece, for crowds. Faces +z. */
export function doll(kit: Kit, p: T.Object3D, x: number, z: number, coat: string, hat: string, size = 1) {
  const g = kit.live(p, x, 0, z)
  g.scale.setScalar(size)
  kit.box(g, '#2f3444', 0.13, 0.17, 0.08); kit.lathe(g, coat, [[0, 0], [0.115, 0], [0.08, 0.2], [0, 0.23]], 0, 0.13, 0, 10)
  for (const s of [-1, 1]) kit.rod(g, coat, [s * 0.08, 0.31, 0], [s * 0.15, 0.45, 0.02], 0.027)
  kit.ball(g, '#f0c09a', 0.085, 0, 0.42, 0); kit.ball(g, hat, 0.092, 0, 0.455, -0.012, 0.07)
  for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.011, s * 0.032, 0.42, 0.08)
  return g
}
