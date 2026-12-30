// What the celebrations of Kalmar county share: a clear view, people with arms, and where there is room for a name.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import { V, away, onLand } from '@/engine/stagecraft'
import { doll, limb } from '../shared'
import { YAW, ground } from './ground'

export const NAME = 'KALMAR', UP = V(0, 1, 0)
/** Yachts, the ferry, gulls, cranes and clouds stay away while the show is on. They would go right through it. Trains stay out of the pale land in the west, where two of the names are written. */
export function hush({ root }: Stagehand) { for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && (o.position.y < 0.03 || o.position.y > 0.85)) away(root, o); else if (o !== root && o.userData.live) away(root, o, () => o.position.x < -7.2) }
/** A piece of the map with its own directions: +x to the right and +z towards an audience that looks from `yaw`. `aim` is where something in it is on the map. */
export function plot({ kit, root }: Stagehand, x: number, y: number, z: number, yaw: number) {
  const g = kit.live(root, x, y, z); g.rotation.y = (yaw * Math.PI) / 180; g.updateMatrixWorld(true); const own = g.matrixWorld.clone()
  return { g, aim: (a: number, b: number, c: number) => V(a, b, c).applyMatrix4(own).toArray() as [number, number, number], out: (a: number, b: number, c: number) => V(a, b, c).applyMatrix4(own) }
}
/** What to turn the camera by to look from `yaw`. The map opens at 50. */
export const from = (yaw: number) => yaw - YAW
export function folk(kit: Kit, p: T.Object3D, coat: string, look: Parameters<typeof doll>[3] = {}, size = 0.7) { const g = doll(kit, p, coat, look), arms = [-1, 1].map((s) => limb(kit, g, coat, s, 0.17, look.skin)); g.scale.setScalar(size); return { g, arms } }
/** Letters made of things as big as a mill or a sofa need more air between them. */
export const WIDER: NonNullable<Parameters<typeof onLand>[3]['own']> = {
  A: [0.78, (p) => [p([0.04, 0], [0.39, 1], [0.74, 0]), p([0.21, 0.34], [0.57, 0.34])]],
  K: [0.72, (p) => [p([0.02, 0], [0.02, 1]), p([0.68, 1], [0.17, 0.48], [0.71, 0])]],
  M: [0.96, (p) => [p([0.02, 0], [0.02, 1], [0.48, 0.3], [0.94, 1], [0.94, 0])]],
}
/** Something to stand on, also where the map has a lake. */
export const footing = () => { const land = ground(); return (x: number, z: number) => Math.max(land.floor(x, z), 0.05) }
/** The same without its lakes: a lawn or a field does not dip into them. */
export const filled = () => { const y = footing(); return (x: number, z: number) => { let s = 0; for (let i = 0; i < 8; i++) s += y(x + 1.1 * Math.cos(i * 0.785), z + 1.1 * Math.sin(i * 0.785)); return Math.max(y(x, z), s / 8) } }
export const turnY = (q: T.Quaternion, a: number) => q.setFromAxisAngle(UP, a)
export { V }
