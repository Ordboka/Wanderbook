import type * as T from 'three'
import type { Kit } from '@/engine/kit'

/** Skibladner, about 3.4 long, with her bow along +x. Gives back her two paddle wheels. */
export function steamer(kit: Kit, hull: T.Object3D) {
  kit.area(hull, '#f7f7f2', [[-1.6, 0], [-1.45, -0.24], [-0.8, -0.32], [0.6, -0.32], [1.35, -0.14], [1.75, 0], [1.35, 0.14], [0.6, 0.32], [-0.8, 0.32], [-1.45, 0.24]], { y: -0.1, h: 0.38 }); kit.area(hull, '#b23a2c', [[-1.6, 0], [-1.45, -0.25], [-0.8, -0.33], [0.6, -0.33], [1.35, -0.15], [1.76, 0], [1.35, 0.15], [0.6, 0.33], [-0.8, 0.33], [-1.45, 0.25]], { y: -0.6, h: 0.56 })
  kit.box(hull, '#c99a62', 2.4, 0.03, 0.5, -0.1, 0.28, 0); kit.box(hull, '#fbfaf4', 1.7, 0.26, 0.42, -0.35, 0.3, 0); kit.box(hull, '#c99a62', 1.85, 0.035, 0.56, -0.35, 0.56, 0)
  for (let i = 0; i < 7; i++) kit.box(hull, kit.window, 0.13, 0.11, 0.44, -1.05 + i * 0.235, 0.39, 0)
  kit.rod(hull, '#efe3c2', [0.12, 0.5, 0], [0.12, 1.12, 0], 0.085); kit.rod(hull, '#22242e', [0.12, 1.08, 0], [0.12, 1.27, 0], 0.09)
  kit.box(hull, '#fbfaf4', 0.3, 0.2, 0.3, 0.55, 0.56, 0); kit.box(hull, kit.window, 0.31, 0.08, 0.31, 0.55, 0.64, 0)
  for (const x of [-1.1, 1.15]) kit.rod(hull, '#c99a62', [x, 0.28, 0], [x, 1.2, 0], 0.018); kit.tube(hull, '#8b8f98', [[-1.55, 0.35, 0], [-1.1, 1.18, 0], [0.12, 1.22, 0], [1.15, 1.18, 0], [1.7, 0.32, 0]], 0.006); kit.flag(hull, -1.5, 0.25, 0, { h: 0.55 })
  for (const s of [-1, 1]) { const c = kit.disk(hull, '#f2c94c', 0.4, 0.06, 0.05, 0.16, s * 0.36 - 0.03, 0.4, 20); c.rotation.x = Math.PI / 2; const c2 = kit.disk(hull, '#fbfaf4', 0.33, 0.07, 0.05, 0.16, s * 0.37 - 0.035, 0.33, 20); c2.rotation.x = Math.PI / 2 }
  return [-1, 1].map((s) => { const g = kit.live(hull, 0.05, 0.16, s * 0.43); for (let i = 0; i < 4; i++) { const b = kit.box(g, '#b23a2c', 0.62, 0.07, 0.05, 0, -0.035, 0); b.rotation.z = (i * Math.PI) / 4; b.position.set(0.035 * Math.sin((i * Math.PI) / 4), -0.035 * Math.cos((i * Math.PI) / 4), 0) } kit.ball(g, '#f2c94c', 0.07, 0, 0, 0); return g })
}
/** The same as a ship to travel with. */
export const vessel = (kit: Kit, g: T.Object3D) => { const hull = kit.group(g); hull.scale.setScalar(0.155); steamer(kit, hull) }
